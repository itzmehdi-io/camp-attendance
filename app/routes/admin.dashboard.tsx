import type { Route } from "./+types/admin.dashboard";
import { useState } from "react";
import { Link, useRevalidator } from "react-router";
import { requireAdmin } from "~/.server/guards";
import {
  getAdminAttendance,
  getDashboardStats,
  loadPublicRows,
} from "~/.server/services/attendance";
import { getSettings } from "~/.server/services/settings";
import { listStudents } from "~/.server/services/students";
import { formatJalali, localTimeString, todayLocalDate } from "~/shared/date";
import { toPersianDigits } from "~/shared/persian";
import { Badge, Button, Card, CardHeader, EmptyState, LinkButton, PageHeader, Stat } from "~/components/ui";
import { Icon } from "~/components/icons";
import { PublicAttendanceTable } from "~/components/attendance";
import { QuickAttendanceModal } from "~/components/quick-attendance";

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const settings = await getSettings();
  const date = todayLocalDate(settings.timezone);
  const [stats, attendanceRows, recent, adminRows] = await Promise.all([
    getDashboardStats(date),
    loadPublicRows(date),
    listStudents({ page: 1, pageSize: 5, active: "active" }),
    getAdminAttendance(date),
  ]);
  // Open sessions are needed to record an exit without leaving the dashboard.
  const openByStudent: Record<string, { id: string; entryTime: string }> = {};
  for (const row of adminRows) {
    if (!row.exitAt && row.entryStatus !== "pending") {
      openByStudent[row.studentId] = {
        id: row.id,
        entryTime: localTimeString(row.entryAt, settings.timezone),
      };
    }
  }
  return {
    date,
    timeZone: settings.timezone,
    stats,
    // Everyone with an approved entry today, including members who have
    // already exited — with their entry/exit times, like the public board.
    attendanceRows,
    openByStudent,
    pendingStudents: [
      ...new Set(
        adminRows
          .filter(
            (row) =>
              row.entryStatus === "pending" || row.exitStatus === "pending",
          )
          .map((row) => row.studentId),
      ),
    ],
    totalStudents: recent.total,
  };
}

export function meta() {
  return [{ title: "داشبورد مدیریت | سامانه هوشمند حضور و غیاب" }];
}

export default function AdminDashboard({ loaderData }: Route.ComponentProps) {
  const { date, stats, attendanceRows, openByStudent, pendingStudents, timeZone } =
    loaderData;
  const revalidator = useRevalidator();
  const [punchTarget, setPunchTarget] = useState<{
    student: { id: string; firstName: string; lastName: string };
    openSession: { id: string; entryTime: string } | null;
  } | null>(null);

  function openPunch(row: { ref: string; firstName: string; lastName: string }) {
    setPunchTarget({
      student: { id: row.ref, firstName: row.firstName, lastName: row.lastName },
      openSession: openByStudent[row.ref] ?? null,
    });
  }

  return (
    <div>
      <PageHeader
        eyebrow={formatJalali(date, "weekday")}
        title="داشبورد مدیریت"
        description="نمای کلی حضور امروز و وضعیت اعضای کمپ"
        actions={
          <>
            <LinkButton to="/admin/attendance" variant="outline" size="sm" icon="clock">
              ثبت دستی حضور
            </LinkButton>
            <LinkButton to="/admin/reports" variant="secondary" size="sm" icon="download">
              گزارش‌ها و خروجی اکسل
            </LinkButton>
            <LinkButton to="/admin/students/new" size="sm" icon="plus">
              عضو جدید
            </LinkButton>
          </>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4" data-tour-id="admin-stats">
        <Stat label="اعضای فعال" value={toPersianDigits(stats.activeStudents)} hint={`از ${toPersianDigits(stats.totalStudents)} نفر`} icon="users" tone="brand" />
        <Stat label="حاضر امروز" value={toPersianDigits(attendanceRows.length)} hint={`${toPersianDigits(stats.todayEntries)} ثبت امروز`} icon="check-circle" tone="green" />
        <Stat label="حضور ناقص" value={toPersianDigits(stats.incomplete)} hint="بدون خروج" icon="clock" tone="amber" />
        <Stat label="غایب" value={toPersianDigits(stats.absent)} hint="بدون ورود امروز" icon="warning" tone="red" />
      </div>

      <div>
        <Card className="overflow-hidden" data-tour-id="admin-present-table">
          <CardHeader
            title="حاضران امروز"
            icon="users"
            action={
              <div className="flex items-center gap-2">
                <Badge tone="slate">
                  {toPersianDigits(attendanceRows.length)} نفر
                </Badge>
                <Link to="/admin/attendance" className="flex items-center gap-1 text-[11px] font-bold text-brand-700 hover:underline">
                  مدیریت حضور
                  <Icon name="chevron-left" className="h-3.5 w-3.5" />
                </Link>
              </div>
            }
          />
          {attendanceRows.length === 0 ? (
            <EmptyState
              title="امروز ورودی ثبت نشده است"
              description="با ثبت ورود، نام اعضا و ساعت ورود و خروج آن‌ها در این بخش نمایش داده می‌شود."
              icon="clock"
            />
          ) : (
            <PublicAttendanceTable
              rows={attendanceRows}
              timeZone={timeZone}
              nameHref={(row) => `/admin/students/${row.ref}`}
              actions={(row) => {
                const completed = Boolean(row.exit1 && row.exit2);
                const pending = pendingStudents.includes(row.ref);
                const inside = Boolean(openByStudent[row.ref]);
                if (completed || pending) {
                  return (
                    <span
                      title={
                        pending
                          ? "ثبت ورود یا خروج این عضو در انتظار تایید است."
                          : "تعداد دفعات ورود و خروج کاربر در این روز به اتمام رسیده است"
                      }
                      className="inline-flex cursor-not-allowed"
                    >
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        icon={pending ? "clock" : "check"}
                        disabled
                      >
                        ثبت حضور
                      </Button>
                    </span>
                  );
                }
                return (
                  <Button
                    type="button"
                    onClick={() => openPunch(row)}
                    variant={inside ? "danger" : "success"}
                    size="xs"
                    icon={inside ? "logout" : "plus"}
                  >
                    {inside ? "ثبت خروج" : "ثبت حضور"}
                  </Button>
                );
              }}
            />
          )}
        </Card>
      </div>

      <p className="mt-4 text-[10px] text-ink-400">
        منطقه زمانی کمپ: {timeZone} • تاریخ امروز: {formatJalali(date)}
      </p>

      <QuickAttendanceModal
        open={Boolean(punchTarget)}
        onClose={() => setPunchTarget(null)}
        student={punchTarget?.student ?? null}
        date={date}
        timeZone={timeZone}
        openSession={punchTarget?.openSession ?? null}
        onDone={() => revalidator.revalidate()}
      />
    </div>
  );
}


