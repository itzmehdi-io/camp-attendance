import type {
  RegistrationRequestKind,
  RegistrationRequestStatus,
} from "./types";

export const REQUEST_STATUS_META: Record<
  RegistrationRequestStatus,
  { label: string; tone: "amber" | "green" | "red" | "slate" }
> = {
  pending: { label: "در انتظار بررسی", tone: "amber" },
  approved: { label: "تایید شده", tone: "green" },
  rejected: { label: "رد شده", tone: "red" },
  cancelled: { label: "لغو شده", tone: "slate" },
};

export const REQUEST_KIND_LABEL: Record<RegistrationRequestKind, string> = {
  new: "ثبت نام جدید",
  renew: "تمدید عضویت",
};
