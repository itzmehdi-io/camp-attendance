import { QRCodeSVG } from "qrcode.react";
import { formatJalali } from "~/shared/date";
import { toPersianDigits } from "~/shared/persian";
import { BrandMark } from "./brand-mark";
import { Barcode } from "./barcode";

export type MembershipCardData = {
  firstName: string;
  lastName: string;
  nationalId: string;
  seatNo: number;
  grade: string | null;
  school: string | null;
  membershipStart: string | null;
  membershipEnd: string | null;
  token: string;
};

export type CardCodeType = "barcode" | "qr";

/**
 * Printable membership card. On screen it uses the camp palette; when printed
 * the `print-bw` class turns the whole card into black & white while keeping
 * the exact same layout.
 *
 * The card can carry either a Code128 barcode or a square QR code. Because the
 * QR is 1:1, the QR variant uses a side-by-side layout so the square never gets
 * stretched while the rest of the card stays readable.
 */
export function MembershipCard({
  student,
  campName,
  passUrl,
  codeType = "barcode",
  className,
}: {
  student: MembershipCardData;
  campName: string;
  passUrl: string;
  codeType?: CardCodeType;
  className?: string;
}) {
  const isQr = codeType === "qr";
  const validityStart = student.membershipStart
    ? formatJalali(student.membershipStart, "numeric")
    : "—";
  const validityEnd = student.membershipEnd
    ? formatJalali(student.membershipEnd, "numeric")
    : "—";

  return (
    <div
      className={`membership-card print-bw relative overflow-hidden rounded-3xl border border-white/20 bg-gradient-to-br from-brand-700 via-brand-800 to-ink-900 text-white shadow-xl shadow-brand-950/25 ring-1 ring-white/10 ${className ?? ""}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-white/40 to-transparent"
      />
      <div className="pointer-events-none absolute -left-16 -top-20 h-52 w-52 rounded-full bg-brand-400/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-6 h-56 w-56 rounded-full bg-sky-400/10 blur-3xl" />

      <div className="relative p-4 sm:p-5">
        <div className="flex items-start gap-2.5">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-2 ring-white/25">
            <BrandMark className="h-9 w-9" />
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="break-words text-[10px] font-extrabold leading-4 sm:text-[11px]">
              {campName}
            </p>
            <p className="mt-0.5 text-[9px] font-semibold text-brand-200">
              کارت عضویت کمپ مطالعاتی
            </p>
          </div>
          <span className="mt-0.5 shrink-0 rounded-full bg-white/15 px-2 py-0.5 text-[9px] font-bold ring-1 ring-white/20">
            عضو فعال
          </span>
        </div>

        {isQr ? (
          <div className="mt-4 flex items-stretch gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-[9px] font-semibold text-brand-200">
                نام و نام خانوادگی
              </p>
              <p className="break-words text-lg font-black leading-7 sm:text-xl">
                {student.firstName} {student.lastName}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-semibold text-brand-100">
                <span>
                  کد ملی:{" "}
                  <span dir="ltr" className="tabular">
                    {toPersianDigits(student.nationalId)}
                  </span>
                </span>
                {student.grade ? <span>پایه {student.grade}</span> : null}
                {student.school ? (
                  <span className="break-words">{student.school}</span>
                ) : null}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-2.5 py-1.5 ring-1 ring-white/25">
                  <span className="text-[8px] font-bold text-brand-200">صندلی</span>
                  <span className="text-base font-black leading-5 tabular">
                    {toPersianDigits(student.seatNo)}
                  </span>
                </span>
                <span className="rounded-xl bg-white/10 px-2.5 py-1.5 text-[9px] font-semibold leading-4 text-brand-100">
                  اعتبار {validityStart} تا {validityEnd}
                </span>
              </div>
            </div>

            <div className="flex w-[7.5rem] shrink-0 flex-col items-center justify-center gap-1.5 rounded-2xl bg-white p-2 text-center shadow-sm">
              <QRCodeSVG
                value={passUrl}
                size={96}
                level="M"
                marginSize={0}
                bgColor="#ffffff"
                fgColor="#0b1220"
                title="کیوآر کد ثبت حضور"
              />
              <p className="text-[7px] font-bold leading-3 text-ink-500">
                برای ثبت حضور اسکن کنید
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-4 flex items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[9px] font-semibold text-brand-200">
                  نام و نام خانوادگی
                </p>
                <p className="truncate text-lg font-black leading-7 sm:text-xl">
                  {student.firstName} {student.lastName}
                </p>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] font-semibold text-brand-100">
                  <span>
                    کد ملی:{" "}
                    <span dir="ltr" className="tabular">
                      {toPersianDigits(student.nationalId)}
                    </span>
                  </span>
                  {student.grade ? <span>پایه {student.grade}</span> : null}
                  {student.school ? (
                    <span className="break-words leading-tight">
                      {student.school}
                    </span>
                  ) : null}
                </p>
              </div>

              <div className="shrink-0 rounded-2xl bg-white/15 px-3 py-2 text-center ring-1 ring-white/25">
                <p className="text-[8px] font-bold text-brand-200">صندلی</p>
                <p className="text-2xl font-black leading-8 tabular">
                  {toPersianDigits(student.seatNo)}
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl bg-white/10 px-2.5 py-1.5 text-[9px] font-semibold text-brand-100">
              <span>
                اعتبار از <span className="tabular">{validityStart}</span>
              </span>
              <span>
                تا <span className="tabular">{validityEnd}</span>
              </span>
            </div>

            <div className="mt-3 rounded-2xl bg-white p-2.5 text-center shadow-sm">
              <Barcode value={student.token} height={48} width={1.4} />
              <p
                dir="ltr"
                className="mt-1 truncate text-[8px] font-semibold tracking-tight text-ink-500"
              >
                {passUrl}
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
