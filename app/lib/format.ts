import { formatDurationFa } from "~/shared/date";
import { toPersianDigits } from "~/shared/persian";

const moneyFormatter = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function parseMoney(value: string): number {
  const normalized = value.replace(/[٬,\s]/g, "").replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)));
  return Number(normalized);
}

export function formatMoneyInput(value: string): string {
  const digits = value
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/\D/g, "");
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function formatToman(value: number): string {
  if (!Number.isFinite(value)) return "—";
  return `${toPersianDigits(moneyFormatter.format(value))} تومان`;
}

export const formatMinutes = formatDurationFa;

export function formatHours(minutes: number): string {
  return toPersianDigits((minutes / 60).toFixed(1)).replace(".0", "");
}

export function formatPhone(phone: string | null | undefined): string {
  if (!phone) return "—";
  const digits = toPersianDigits(phone);
  if (digits.length === 11) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  }
  return digits;
}

export function formatNationalId(value: string | null | undefined): string {
  if (!value) return "—";
  return toPersianDigits(value);
}
