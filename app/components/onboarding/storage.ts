import type { TourRole } from "./types";

/** Bump this to replay the tour for everyone after a big product change. */
const VERSION = 1;
const BASE = `camp.tour.v${VERSION}`;
const PROGRESS_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Private mode or blocked storage: the tour still works for this session.
  }
}

function safeRemove(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

function keys(role: TourRole, userId: string, tour?: string) {
  const suffix = tour ? `${role}.${userId}.${tour}` : `${role}.${userId}`;
  return {
    welcome: `${BASE}.welcome.${suffix}`,
    done: `${BASE}.done.${suffix}`,
    progress: `${BASE}.progress.${suffix}`,
  };
}

export function hasSeenWelcome(role: TourRole, userId: string): boolean {
  return safeGet(keys(role, userId).welcome) !== null;
}

export function markWelcomeSeen(role: TourRole, userId: string) {
  safeSet(keys(role, userId).welcome, new Date().toISOString());
}

export function isTourDone(
  role: TourRole,
  userId: string,
  tour?: string,
): boolean {
  return safeGet(keys(role, userId, tour).done) !== null;
}

export function markTourDone(role: TourRole, userId: string, tour?: string) {
  safeSet(keys(role, userId, tour).done, new Date().toISOString());
}

export function loadProgress(
  role: TourRole,
  userId: string,
  tour?: string,
): number | null {
  const raw = safeGet(keys(role, userId, tour).progress);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { index?: unknown; at?: unknown };
    const index = Number(parsed.index);
    const at = Number(parsed.at);
    if (!Number.isInteger(index) || index < 0) return null;
    if (!Number.isFinite(at) || Date.now() - at > PROGRESS_TTL_MS) {
      safeRemove(keys(role, userId, tour).progress);
      return null;
    }
    return index;
  } catch {
    return null;
  }
}

export function saveProgress(
  role: TourRole,
  userId: string,
  index: number,
  tour?: string,
) {
  safeSet(
    keys(role, userId, tour).progress,
    JSON.stringify({ index, at: Date.now() }),
  );
}

export function clearProgress(role: TourRole, userId: string, tour?: string) {
  safeRemove(keys(role, userId, tour).progress);
}
