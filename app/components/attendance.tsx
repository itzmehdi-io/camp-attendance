import type { ReactNode } from "react";
import { formatClockFa } from "~/shared/date";
import type { AttendanceState, PublicAttendanceRow } from "~/shared/types";
import { attendanceStatusLabel } from "~/shared/attendance";
import { Badge, cn } from "./ui";
import { Icon } from "./icons";
import { toPersianDigits } from "~/shared/persian";

export function PublicAttendanceTable({
  rows,
  timeZone,
  seatHref,
  nameHref,
  actions,
}: {
  rows: PublicAttendanceRow[];
  timeZone: string;
  seatHref?: (seatNo: number) => string;
  /** When provided, member names link here instead of to the seat map. */
  nameHref?: (row: PublicAttendanceRow) => string | null;
  /** Optional per-row controls (admin quick punch buttons). */
  actions?: (row: PublicAttendanceRow) => ReactNode;
}) {
  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
        <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-ink-100 text-ink-400">
          <Icon name="clock" className="h-6 w-6" />
        </span>
        <p className="text-sm font-bold text-ink-700">
          هنوز کسی ورود ثبت نکرده است
        </p>
        <p className="mt-1 text-[11px] text-ink-400">
          با ثبت ورود، نام عضو در این فهرست نمایش داده می‌شود.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[42rem] border-separate border-spacing-0 text-sm">
          <thead>
            <tr className="bg-ink-50/80 text-[11px] text-ink-500">
              <th className="rounded-tr-xl border-b border-ink-200 px-3 py-3 text-right font-semibold">
                #
              </th>
              <th className="border-b border-ink-200 px-3 py-3 text-right font-semibold">
                نام و نام خانوادگی
              </th>
              <th className="border-b border-ink-200 px-3 py-3 text-center font-semibold">
                صندلی
              </th>
              <th className="border-b border-ink-200 px-3 py-3 text-center font-semibold">
                ورود
              </th>
              <th className="border-b border-ink-200 px-3 py-3 text-center font-semibold">
                خروج
              </th>
              <th className="border-b border-ink-200 px-3 py-3 text-center font-semibold">
                ورود
              </th>
              <th
                className={cn(
                  "border-b border-ink-200 px-3 py-3 text-center font-semibold",
                  !actions && "rounded-tl-xl",
                )}
              >
                خروج
              </th>
              {actions ? (
                <th className="rounded-tl-xl border-b border-ink-200 px-3 py-3 text-center font-semibold">
                  اقدام
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr
                key={row.ref}
                className="text-ink-700 odd:bg-white even:bg-ink-50/40 hover:bg-brand-50/40"
              >
                <td className="border-b border-ink-100 px-3 py-3 text-[11px] text-ink-400 tabular">
                  {toPersianDigits(index + 1)}
                </td>
                <td className="border-b border-ink-100 px-3 py-3">
                  {nameHref?.(row) || seatHref ? (
                    <a
                      href={nameHref?.(row) ?? seatHref?.(row.seatNo)}
                      className="font-semibold text-ink-900 hover:text-brand-700 hover:underline"
                      title={nameHref ? "نمایش پروفایل عضو" : "نمایش صندلی در نقشه سالن"}
                    >
                      {row.firstName} {row.lastName}
                    </a>
                  ) : (
                    <span className="font-semibold text-ink-900">
                      {row.firstName} {row.lastName}
                    </span>
                  )}
                </td>
                <td className="border-b border-ink-100 px-3 py-3 text-center">
                  <span className="inline-flex min-w-8 items-center justify-center rounded-lg bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-700">
                    {toPersianDigits(row.seatNo)}
                  </span>
                </td>
                <TimeCell value={row.entry1} timeZone={timeZone} />
                <TimeCell value={row.exit1} timeZone={timeZone} />
                <TimeCell value={row.entry2} timeZone={timeZone} />
                <TimeCell value={row.exit2} timeZone={timeZone} />
                {actions ? (
                  <td className="border-b border-ink-100 px-3 py-3 text-center">
                    {actions(row)}
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-2 p-3 md:hidden">
        {rows.map((row, index) => (
          <div
            key={row.ref}
            className="rounded-xl border border-ink-200 bg-white p-3"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-[10px] font-bold text-brand-700">
                  {toPersianDigits(index + 1)}
                </span>
                <span className="text-sm font-bold text-ink-900">
                  {nameHref?.(row) || seatHref ? (
                    <a
                      href={nameHref?.(row) ?? seatHref?.(row.seatNo)}
                      className="hover:text-brand-700 hover:underline"
                      title={nameHref ? "نمایش پروفایل عضو" : "نمایش صندلی در نقشه سالن"}
                    >
                      {row.firstName} {row.lastName}
                    </a>
                  ) : (
                    `${row.firstName} ${row.lastName}`
                  )}
                </span>
              </div>
              <span className="rounded-lg bg-ink-100 px-2 py-0.5 text-[10px] font-semibold text-ink-600">
                صندلی {toPersianDigits(row.seatNo)}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              <MiniTime label="ورود" value={row.entry1} timeZone={timeZone} />
              <MiniTime label="خروج" value={row.exit1} timeZone={timeZone} />
              <MiniTime label="ورود" value={row.entry2} timeZone={timeZone} />
              <MiniTime label="خروج" value={row.exit2} timeZone={timeZone} />
            </div>
            {actions ? <div className="mt-2 flex justify-end">{actions(row)}</div> : null}
          </div>
        ))}
      </div>
    </>
  );
}

function TimeCell({
  value,
  timeZone,
}: {
  value: string | null;
  timeZone: string;
}) {
  return (
    <td className="border-b border-ink-100 px-3 py-3 text-center text-xs tabular">
      {value ? (
        <span className="font-semibold text-ink-700">
          {formatClockFa(value, timeZone)}
        </span>
      ) : (
        <span className="text-ink-300">—</span>
      )}
    </td>
  );
}

function MiniTime({
  label,
  value,
  timeZone,
}: {
  label: string;
  value: string | null;
  timeZone: string;
}) {
  return (
    <div className="rounded-lg bg-ink-50 px-1.5 py-1.5 text-center">
      <p className="text-[9px] font-medium text-ink-400">{label}</p>
      <p className="text-[11px] font-bold text-ink-700 tabular">
        {value ? formatClockFa(value, timeZone) : "—"}
      </p>
    </div>
  );
}

export function StatusBadge({ state }: { state: AttendanceState }) {
  const status = attendanceStatusLabel(state);
  const tone =
    status.tone === "complete"
      ? "green"
      : status.tone === "progress"
        ? "amber"
        : "slate";
  return (
    <Badge tone={tone} dot>
      {status.label}
    </Badge>
  );
}

const STEPS = [
  { key: "entry1", label: "ورود" },
  { key: "exit1", label: "خروج" },
  { key: "entry2", label: "ورود" },
  { key: "exit2", label: "خروج" },
] as const;

export function TodayTimeline({
  state,
  timeZone,
}: {
  state: AttendanceState;
  timeZone: string;
}) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {STEPS.map((step) => {
        const value = state[step.key];
        const isNext = state.nextAction === step.key;
        const isPending = state.pendingAction === step.key;
        return (
          <div
            key={step.key}
            className={
              isPending
                ? "rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5"
                : isNext
                  ? "rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5"
                  : value
                    ? "rounded-xl border border-emerald-200 bg-emerald-50/60 px-3 py-2.5"
                    : "rounded-xl border border-ink-200 bg-white px-3 py-2.5"
            }
          >
            <div className="flex items-center justify-between gap-1">
              <p className="text-[10px] font-semibold text-ink-500">
                {step.label}
              </p>
              {value ? (
                <Icon
                  name={isPending ? "warning" : "check"}
                  className={
                    isPending
                      ? "h-3.5 w-3.5 text-amber-600"
                      : "h-3.5 w-3.5 text-emerald-600"
                  }
                />
              ) : null}
            </div>
            <p
              className={
                value
                  ? "mt-1 text-sm font-extrabold text-ink-800 tabular"
                  : isNext
                    ? "mt-1 text-[11px] font-semibold text-amber-700"
                    : "mt-1 text-sm font-extrabold text-ink-300"
              }
            >
              {value
                ? formatClockFa(value, timeZone)
                : isPending
                  ? "در انتظار تایید"
                  : isNext
                    ? "در انتظار ثبت"
                    : "—"}
            </p>
            {isPending ? (
              <p className="mt-1 text-[9px] font-semibold text-amber-700">
                در انتظار تایید مدیر
              </p>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
