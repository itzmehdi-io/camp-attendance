import type { Route } from "./+types/me.membership";
import { useEffect, useMemo, useRef, useState } from "react";
import { useFetcher } from "react-router";
import { requireStudent, mutationGuard, zodFieldErrors } from "~/.server/guards";
import { getSettings } from "~/.server/services/settings";
import {
  cancelRegistrationRequest,
  createRegistrationRequest,
  getMembership,
  getTakenSeats,
  listRegistrationRequests,
} from "~/.server/services/registrations";
import { parseReceiptFile } from "~/.server/services/receipts";
import { clientIp } from "~/.server/session";
import { consumeRateLimit } from "~/.server/realtime/rate-limit";
import { registrationRequestSchema } from "~/shared/schemas";
import { todayLocalDate, formatJalali } from "~/shared/date";
import { membershipRangeText, membershipState } from "~/shared/membership";
import {
  REQUEST_KIND_LABEL,
  REQUEST_STATUS_META,
} from "~/shared/registration";
import { toPersianDigits } from "~/shared/persian";
import { SEAT_SLOTS, hallForSeat } from "~/shared/seat-layout";
import { MAX_RECEIPT_BYTES, MAX_SEAT_NUMBER } from "~/shared/constants";
import type {
  ActionResult,
  RegistrationRequestListItem,
  RegistrationRequestStatus,
} from "~/shared/types";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  Field,
  Input,
  PageHeader,
  Toast,
} from "~/components/ui";
import { type SeatCell } from "~/components/seat-map";
import { SeatBoard } from "~/components/seat-board";

/**
 * Members may only request real seats in the three study halls. Olympiad seats
 * and numbers outside the workbook can only be assigned by an administrator.
 */
const MEMBER_SEAT_NUMBERS = SEAT_SLOTS.filter(
  (slot) => hallForSeat(slot.seatNo) !== "olympiad",
).map((slot) => slot.seatNo);

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireStudent(request);
  const settings = await getSettings();
  const [membership, takenSeats, requests] = await Promise.all([
    getMembership(user.studentId),
    getTakenSeats(user.studentId),
    listRegistrationRequests({ studentId: user.studentId }),
  ]);
  const today = todayLocalDate(settings.timezone);
  return {
    user,
    membership,
    takenSeats,
    requests,
    pending: requests.find((row) => row.status === "pending") ?? null,
    today,
    disabledHalls: settings.disabledSeatHalls,
    welcome: new URL(request.url).searchParams.get("welcome") === "1",
  };
}

export async function action({ request }: Route.ActionArgs) {
  const user = await requireStudent(request);
  const guard = mutationGuard(request);
  if (guard) return guard;

  const limit = await consumeRateLimit(
    `registration:${user.studentId}:${clientIp(request)}`,
    6,
    10 * 60 * 1000,
  );
  if (!limit.allowed) {
    return {
      ok: false,
      error: "تعداد درخواست‌ها زیاد است. چند دقیقه بعد دوباره تلاش کنید.",
    } satisfies ActionResult;
  }

  const form = await request.formData();
  const intent = String(form.get("intent") ?? "submit");

  if (intent === "cancel") {
    const id = String(form.get("id") ?? "");
    const result = await cancelRegistrationRequest(
      id,
      user.studentId,
      clientIp(request),
    );
    return result.ok
      ? ({ ok: true, message: "درخواست شما لغو شد." } satisfies ActionResult)
      : ({ ok: false, error: result.error } satisfies ActionResult);
  }

  const parsed = registrationRequestSchema.safeParse({
    seatNo: form.get("seatNo"),
    note: form.get("note") ?? "",
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: "شماره صندلی را درست وارد کنید.",
      fieldErrors: zodFieldErrors(parsed.error),
    } satisfies ActionResult;
  }

  const receipt = await parseReceiptFile(form.get("receipt"));
  if (!receipt.ok) {
    return {
      ok: false,
      error: receipt.error,
      fieldErrors: { receipt: receipt.error },
    } satisfies ActionResult;
  }

  const result = await createRegistrationRequest(
    {
      studentId: user.studentId,
      seatNo: parsed.data.seatNo,
      note: parsed.data.note,
      receipt: receipt.data,
    },
    clientIp(request),
  );

  return result.ok
    ? {
        ok: true,
        message:
          "درخواست شما ثبت شد. پس از بررسی و تایید مدیر، صندلی و اعتبار عضویت شما فعال می‌شود.",
      }
    : {
        ok: false,
        error: result.error,
        fieldErrors: result.field
          ? { [result.field]: result.error }
          : undefined,
      };
}

export function meta() {
  return [{ title: "ثبت نام / تمدید عضویت | سامانه هوشمند حضور و غیاب" }];
}

async function compressImage(file: File): Promise<File> {
  if (file.size <= 700_000) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const maxSide = 1600;
    const scale = Math.min(
      1,
      maxSide / Math.max(bitmap.width, bitmap.height),
    );
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) return file;
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.82),
    );
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", {
      type: "image/jpeg",
    });
  } catch {
    return file;
  }
}

export default function MembershipPage({ loaderData }: Route.ComponentProps) {
  const { membership, takenSeats, requests, pending, today, disabledHalls, welcome } =
    loaderData;
  const fetcher = useFetcher<ActionResult>();
  const cancelFetcher = useFetcher<ActionResult>();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const handled = useRef<ActionResult | null>(null);

  const taken = useMemo(() => new Set(takenSeats), [takenSeats]);
  const [seatNo, setSeatNo] = useState<number | null>(
    membership && membership.seatNo > 0 ? membership.seatNo : null,
  );
  const [note, setNote] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [compressing, setCompressing] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const busy = fetcher.state !== "idle";
  const data = fetcher.data;

  useEffect(() => {
    if (!data || data === handled.current) return;
    handled.current = data;
    if (data.ok) {
      setSuccess(data.message ?? "درخواست ثبت شد.");
      setNote("");
      setFile(null);
      setPreview(null);
      setClientError(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }, [data]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const membershipInfo = membership
    ? membershipState(membership.start, membership.end, today)
    : null;

  const seats = useMemo(() => {
    const map = new Map<number, SeatCell>();
    for (const slot of SEAT_SLOTS) {
      if (
        hallForSeat(slot.seatNo) === "olympiad" &&
        slot.seatNo !== membership?.seatNo
      ) {
        continue;
      }
      if (taken.has(slot.seatNo)) {
        map.set(slot.seatNo, {
          tone: "reserved",
          title: "رزرو شده",
          disabled: true,
        });
      } else {
        map.set(slot.seatNo, {
          tone: "empty",
          title: "آماده انتخاب",
          subtitle:
            membership?.seatNo === slot.seatNo ? "صندلی فعلی شما" : undefined,
        });
      }
    }
    return map;
  }, [taken, membership?.seatNo]);

  async function onFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null;
    setClientError(null);
    if (!selected) {
      setFile(null);
      setPreview(null);
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(selected.type)) {
      setClientError("فقط تصویر JPG، PNG یا WebP قابل قبول است.");
      setFile(null);
      setPreview(null);
      return;
    }
    setCompressing(true);
    const compressed = await compressImage(selected);
    setCompressing(false);
    if (compressed.size > MAX_RECEIPT_BYTES) {
      setClientError(
        "حجم تصویر بیش از حد مجاز است. تصویر کوچک‌تری انتخاب کنید.",
      );
      setFile(null);
      setPreview(null);
      return;
    }
    setFile(compressed);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(compressed));
  }

  function submitRequest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setClientError(null);
    if (!seatNo || seatNo < 1 || seatNo > MAX_SEAT_NUMBER) {
      setClientError("شماره صندلی را انتخاب یا وارد کنید.");
      return;
    }
    if (!MEMBER_SEAT_NUMBERS.includes(seatNo) && seatNo !== membership?.seatNo) {
      setClientError(
        "فقط صندلی‌های موجود در سالن‌ها قابل انتخاب هستند. صندلی سالن المپیاد و شماره‌های خارج از نقشه را مدیر اختصاص میدهد.",
      );
      return;
    }
    const seatHall = hallForSeat(seatNo);
    if (
      seatHall &&
      disabledHalls.includes(seatHall) &&
      seatNo !== membership?.seatNo
    ) {
      setClientError(
        "انتخاب صندلی در این سالن موقتاً توسط مدیر محدود شده است.",
      );
      return;
    }
    if (taken.has(seatNo)) {
      setClientError("این صندلی رزرو شده است. صندلی دیگری انتخاب کنید.");
      return;
    }
    if (!file) {
      setClientError("تصویر رسید پرداخت را انتخاب کنید.");
      return;
    }
    const form = new FormData();
    form.set("intent", "submit");
    form.set("seatNo", String(seatNo));
    form.set("note", note);
    form.set("receipt", file);
    fetcher.submit(form, { method: "post", encType: "multipart/form-data" });
  }

  const error =
    clientError ??
    (data && !data.ok ? data.error : null) ??
    (cancelFetcher.data && !cancelFetcher.data.ok
      ? cancelFetcher.data.error
      : null);

  return (
    <div>
      <PageHeader
        title={membership && membership.seatNo > 0 ? "تمدید عضویت" : "ثبت نام در کمپ"}
        description="صندلی خود را انتخاب کنید و تصویر رسید پرداخت را ارسال کنید. مدیر کمپ درخواست شما را بررسی می‌کند."
        actions={
          membershipInfo ? (
            <Badge
              tone={
                membershipInfo.state === "active"
                  ? "green"
                  : membershipInfo.state === "expired"
                    ? "red"
                    : "slate"
              }
              dot
            >
              {membershipInfo.state === "active"
                ? "عضویت فعال"
                : membershipInfo.state === "expired"
                  ? "اعتبار تمام شده"
                  : "در انتظار تعیین اعتبار"}
            </Badge>
          ) : null
        }
      />

      {welcome ? (
        <Alert tone="success" className="mb-4" dismissible>
          حساب شما ساخته شد. نام کاربری و رمز عبور پیش‌فرض شما کد ملی‌تان است؛
          برای امنیت بیشتر از بخش «پروفایل» رمز را عوض کنید. حالا صندلی و
          رسید پرداخت را ثبت کنید.
        </Alert>
      ) : null}

      {success ? (
        <Toast key={success} tone="success">{success}</Toast>
      ) : null}

      {error ? (
        <Alert tone="error" className="mb-4">
          {error}
        </Alert>
      ) : null}

      {membership && membership.seatNo > 0 ? (
        <Card className="mb-4 overflow-hidden">
          <CardHeader title="وضعیت عضویت فعلی" icon="ticket" />
          <div className="grid gap-3 p-4 sm:grid-cols-3 sm:p-5">
            <div className="rounded-xl border border-ink-200 bg-ink-50/60 px-3 py-2.5">
              <p className="text-[10px] text-ink-400">صندلی فعلی</p>
              <p className="text-lg font-extrabold text-ink-900 tabular">
                {toPersianDigits(membership.seatNo)}
              </p>
            </div>
            <div className="rounded-xl border border-ink-200 bg-ink-50/60 px-3 py-2.5">
              <p className="text-[10px] text-ink-400">بازه اعتبار</p>
              <p className="mt-0.5 text-[11px] font-bold text-ink-800">
                {membershipRangeText(membership.start, membership.end)}
              </p>
            </div>
            <div className="rounded-xl border border-ink-200 bg-ink-50/60 px-3 py-2.5">
              <p className="text-[10px] text-ink-400">وضعیت</p>
              <p className="mt-0.5 text-[11px] font-bold text-ink-800">
                {membershipInfo?.state === "active"
                  ? `${toPersianDigits(membershipInfo.daysLeft ?? 0)} روز باقی مانده`
                  : membershipInfo?.state === "expired"
                    ? "اعتبار تمام شده؛ برای تمدید درخواست دهید"
                    : "اعتبار تعیین نشده است"}
              </p>
            </div>
          </div>
        </Card>
      ) : null}

      {pending ? (
        <Card className="mb-4 overflow-hidden" data-tour-id="membership-main">
          <CardHeader
            title="درخواست در انتظار بررسی"
            description="پس از بررسی مدیر، نتیجه در همین صفحه نمایش داده می‌شود."
            icon="clock"
            action={<Badge tone="amber" dot>در انتظار</Badge>}
          />
          <div className="space-y-3 p-4 sm:p-5">
            <div className="grid gap-3 sm:grid-cols-3">
              <InfoItem label="صندلی درخواستی" value={toPersianDigits(pending.seatNo)} />
              <InfoItem
                label="نوع درخواست"
                value={pending.kind === "renew" ? "تمدید عضویت" : "ثبت نام جدید"}
              />
              <InfoItem label="تاریخ ثبت" value={formatJalali(pending.createdAt.slice(0, 10))} />
            </div>
            {pending.note ? (
              <p className="rounded-xl bg-ink-50 px-3 py-2 text-[11px] leading-5 text-ink-600">
                توضیحات شما: {pending.note}
              </p>
            ) : null}
            <Button
              type="button"
              variant="outline"
              size="sm"
              icon="x"
              loading={cancelFetcher.state !== "idle"}
              onClick={() =>
                cancelFetcher.submit(
                  { intent: "cancel", id: pending.id },
                  { method: "post" },
                )
              }
            >
              لغو درخواست
            </Button>
          </div>
        </Card>
      ) : (
        <Card className="mb-4 overflow-hidden" data-tour-id="membership-main">
          <CardHeader
            title="انتخاب صندلی و ارسال رسید"
            description="فقط صندلی‌های موجود در سالن‌های ۱ تا ۳ قابل انتخاب هستند. صندلی سالن المپیاد و شماره خارج از نقشه فقط توسط مدیر ثبت می‌شود."
            icon="seat"
          />
          <form onSubmit={submitRequest} className="space-y-4 p-4 sm:p-5">
            <div
              className="rounded-xl border border-ink-200 bg-white p-3 sm:p-4"
              data-tour-id="membership-seats"
            >
              <SeatBoard
                seats={seats}
                selected={seatNo}
                hiddenHalls={["olympiad"]}
                disabledHalls={disabledHalls}
                onSelect={(value) => {
                  setSeatNo((current) => (current === value ? null : value));
                  setClientError(null);
                }}
                legend={[
                  { tone: "empty", label: "آماده انتخاب" },
                  { tone: "reserved", label: "رزرو شده" },
                  { tone: "selected", label: "انتخاب شما" },
                ]}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field
                label="شماره صندلی"
                htmlFor="seatNo"
                required
                error={data && !data.ok ? data.fieldErrors?.seatNo : undefined}
                hint="فقط شماره‌های موجود در سالن‌های ۱ تا ۳ پذیرفته می‌شود."
              >
                <Input
                  id="seatNo"
                  name="seatNo"
                  type="number"
                  min={1}
                  max={MAX_SEAT_NUMBER}
                  dir="ltr"
                  className="text-left tabular"
                  value={seatNo ?? ""}
                  onChange={(event) => {
                    const value = Number(event.target.value);
                    setSeatNo(Number.isFinite(value) && value > 0 ? value : null);
                    setClientError(null);
                  }}
                  required
                />
              </Field>

              <Field label="توضیحات (اختیاری)" htmlFor="note">
                <Input
                  id="note"
                  name="note"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="مثلاً پرداخت علی‌الحساب"
                  maxLength={300}
                />
              </Field>
            </div>

            <div data-tour-id="membership-receipt">
              <Field
                label="تصویر رسید پرداخت"
                htmlFor="receipt"
                required
                error={
                  clientError?.includes("تصویر") || clientError?.includes("حجم")
                    ? clientError
                    : data && !data.ok
                      ? data.fieldErrors?.receipt
                      : undefined
                }
                hint="JPG، PNG یا WebP — حداکثر ۱ مگابایت (تصویرهای بزرگ در مرورگر فشرده می‌شوند)"
              >
                <input
                  ref={fileInputRef}
                  id="receipt"
                  name="receipt"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={onFileChange}
                  className="block w-full cursor-pointer rounded-xl border border-dashed border-ink-300 bg-ink-50/60 px-3 py-3 text-[11px] text-ink-600 file:me-3 file:rounded-lg file:border-0 file:bg-brand-600 file:px-3 file:py-2 file:text-xs file:font-bold file:text-white hover:file:bg-brand-700"
                />
              </Field>
            </div>

            {compressing ? (
              <p className="text-[11px] font-semibold text-brand-700">
                در حال فشرده‌سازی تصویر…
              </p>
            ) : null}

            {preview ? (
              <div className="flex items-start gap-3 rounded-xl border border-ink-200 bg-white p-2.5">
                <img
                  src={preview}
                  alt="پیش‌نمایش رسید پرداخت"
                  className="h-24 w-24 rounded-lg object-cover ring-1 ring-ink-200"
                />
                <div className="min-w-0 text-[11px] text-ink-600">
                  <p className="truncate font-bold text-ink-800">{file?.name}</p>
                  <p className="mt-1 tabular">
                    {toPersianDigits(Math.ceil((file?.size ?? 0) / 1024))} کیلوبایت
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setFile(null);
                      setPreview(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="mt-2 text-[10px] font-bold text-rose-600 hover:underline"
                  >
                    حذف تصویر
                  </button>
                </div>
              </div>
            ) : null}

            <div
              className="flex flex-wrap items-center gap-2 border-t border-ink-100 pt-4"
              data-tour-id="membership-submit"
            >
              <Button
                type="submit"
                size="lg"
                loading={busy || compressing}
                disabled={compressing}
                icon="check"
              >
                ارسال درخواست برای بررسی
              </Button>
              <p className="text-[10px] leading-5 text-ink-400">
                پس از تایید مدیر، صندلی شما فعال و کارت عضویت صادر می‌شود.
              </p>
            </div>
          </form>
        </Card>
      )}

      <Card className="overflow-hidden">
        <CardHeader
          title="سوابق درخواست‌ها"
          description="همه درخواست‌های ثبت نام و تمدید شما"
          icon="list"
        />
        {requests.length === 0 ? (
          <EmptyState
            title="درخواستی ثبت نشده است"
            description="با ارسال اولین درخواست، وضعیت آن در این بخش نمایش داده می‌شود."
            icon="ticket"
          />
        ) : (
          <ul className="divide-y divide-ink-100">
            {requests.map((row) => (
              <RequestRow key={row.id} request={row} />
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-ink-200 bg-ink-50/60 px-3 py-2.5">
      <p className="text-[10px] text-ink-400">{label}</p>
      <p className="mt-0.5 text-xs font-bold text-ink-800 tabular">{value}</p>
    </div>
  );
}

function RequestRow({ request }: { request: RegistrationRequestListItem }) {
  const meta = REQUEST_STATUS_META[request.status];
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5">
      <div>
        <p className="text-xs font-bold text-ink-800">
          {REQUEST_KIND_LABEL[request.kind]} — صندلی{" "}
          {toPersianDigits(request.seatNo)}
        </p>
        <p className="mt-0.5 text-[10px] text-ink-400">
          {formatJalali(request.createdAt.slice(0, 10), "weekday")}
          {request.membershipEnd
            ? ` • اعتبار تا ${formatJalali(request.membershipEnd, "numeric")}`
            : ""}
        </p>
        {request.adminNote ? (
          <p className="mt-1 text-[10px] leading-5 text-ink-500">
            یادداشت مدیر: {request.adminNote}
          </p>
        ) : null}
      </div>
      <Badge tone={meta.tone} dot>
        {meta.label}
      </Badge>
    </li>
  );
}
