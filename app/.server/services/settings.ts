import { env } from "cloudflare:workers";
import {
  DEFAULT_CAMP_NAME,
  DEFAULT_GRADES,
  DEFAULT_TIMEZONE,
  WORK_DAYS,
  defaultWorkHours,
} from "~/shared/constants";
import type { AppSettings, WorkHours } from "~/shared/types";
import { isHallId, type HallId } from "~/shared/seat-layout";

type Cache = { value: AppSettings; at: number };
let cache: Cache | null = null;
const TTL_MS = 20_000;

function parseGraders(value: string | undefined): string[] {
  if (!value) return DEFAULT_GRADES;
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed) && parsed.every((v) => typeof v === "string")) {
      return parsed.length ? parsed : DEFAULT_GRADES;
    }
  } catch {
    // ignore malformed value
  }
  return DEFAULT_GRADES;
}

function parseIntOr(value: string | undefined, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function parseWorkHours(value: string | undefined): WorkHours {
  const base = defaultWorkHours();
  if (!value) return base;
  try {
    const parsed = JSON.parse(value) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") return base;
    for (const day of WORK_DAYS) {
      const raw = parsed[day.key] as Partial<Record<string, unknown>> | undefined;
      if (!raw || typeof raw !== "object") continue;
      base[day.key] = {
        enabled: Boolean(raw.enabled),
        start:
          typeof raw.start === "string" && TIME_RE.test(raw.start)
            ? raw.start
            : base[day.key].start,
        end:
          typeof raw.end === "string" && TIME_RE.test(raw.end)
            ? raw.end
            : base[day.key].end,
      };
    }
  } catch {
    // ignore malformed value
  }
  return base;
}

function parseDisabledHalls(value: string | undefined): HallId[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return [...new Set(parsed.filter(isHallId))];
    }
  } catch {
    // ignore malformed value
  }
  return [];
}

export async function getSettings(force = false): Promise<AppSettings> {
  if (!force && cache && Date.now() - cache.at < TTL_MS) return cache.value;

  const result = await env.DB.prepare("SELECT key, value FROM settings").all<{
    key: string;
    value: string;
  }>();
  const map = new Map(result.results.map((row) => [row.key, row.value]));

  const value: AppSettings = {
    campName: map.get("camp_name")?.trim() || DEFAULT_CAMP_NAME,
    timezone: map.get("timezone")?.trim() || DEFAULT_TIMEZONE,
    grades: parseGraders(map.get("grades")),
    publicOnlyPresent: (map.get("public_only_present") ?? "true") !== "false",
    requireAttendanceApproval: map.get("require_attendance_approval") === "true",
    studentSessionDays: parseIntOr(map.get("student_session_days"), 7),
    adminSessionHours: parseIntOr(map.get("admin_session_hours"), 24),
    workHours: parseWorkHours(map.get("work_hours")),
    disabledSeatHalls: parseDisabledHalls(map.get("disabled_seat_halls")),
  };

  cache = { value, at: Date.now() };
  return value;
}

export function invalidateSettingsCache() {
  cache = null;
}

export async function setAttendanceApproval(
  enabled: boolean,
  updatedBy: string,
): Promise<void> {
  await env.DB.prepare(
    `INSERT INTO settings (key, value, updated_at, updated_by)
     VALUES ('require_attendance_approval', ?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value,
       updated_at = excluded.updated_at, updated_by = excluded.updated_by`,
  )
    .bind(String(enabled), new Date().toISOString(), updatedBy)
    .run();
  invalidateSettingsCache();
}

export async function saveSettings(
  input: Omit<AppSettings, "grades"> & { grades: string[] },
  updatedBy: string,
): Promise<void> {
  const now = new Date().toISOString();
  const rows: Array<[string, string]> = [
    ["camp_name", input.campName],
    ["timezone", input.timezone],
    ["grades", JSON.stringify(input.grades)],
    ["public_only_present", String(input.publicOnlyPresent)],
    ["require_attendance_approval", String(input.requireAttendanceApproval)],
    ["student_session_days", String(input.studentSessionDays)],
    ["admin_session_hours", String(input.adminSessionHours)],
    ["work_hours", JSON.stringify(input.workHours)],
    ["disabled_seat_halls", JSON.stringify(input.disabledSeatHalls)],
  ];
  await env.DB.batch(
    rows.map(([key, value]) =>
      env.DB.prepare(
        `INSERT INTO settings (key, value, updated_at, updated_by)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value,
           updated_at = excluded.updated_at, updated_by = excluded.updated_by`,
      ).bind(key, value, now, updatedBy),
    ),
  );
  invalidateSettingsCache();
}
