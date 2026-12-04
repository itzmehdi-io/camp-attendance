import type { Route } from "./+types/register";
import { Link, redirect } from "react-router";
import { registerSchema } from "~/shared/schemas";
import { DEFAULT_CAMP_NAME } from "~/shared/constants";
import { selfRegisterStudent } from "~/.server/services/students";
import { getSettings } from "~/.server/services/settings";
import {
  clientIp,
  createSession,
  getSessionUser,
} from "~/.server/session";
import { consumeRateLimit } from "~/.server/realtime/rate-limit";
import {
  fail,
  mutationGuard,
  readJson,
  zodFieldErrors,
} from "~/.server/guards";
import type { ActionResult } from "~/shared/types";
import { AuthLayout } from "~/components/auth-layout";
import { Alert, Button, Field, Input, Select } from "~/components/ui";
import { Icon } from "~/components/icons";
import { SchoolInput } from "~/components/school-input";
import { useJsonFetcher } from "~/lib/use-json";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await getSessionUser(request);
  if (user) throw redirect(user.role === "admin" ? "/admin" : "/me");
  const settings = await getSettings();
  return { grades: settings.grades };
}

export async function action({ request }: Route.ActionArgs) {
  const guard = mutationGuard(request);
  if (guard) return guard;

  const limit = await consumeRateLimit(
    `register:ip:${clientIp(request)}`,
    5,
    10 * 60 * 1000,
  );
  if (!limit.allowed) {
    return fail(
      "تعداد ثبت‌نام‌های ناموفق زیاد است. چند دقیقه بعد دوباره تلاش کنید.",
    );
  }

  const body = await readJson(request);
  if (!body) return fail("درخواست نامعتبر است.");

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return fail("اطلاعات ثبت‌نام کامل نیست.", zodFieldErrors(parsed.error));
  }

  const settings = await getSettings();
  if (!settings.grades.includes(parsed.data.grade)) {
    return fail("پایه تحصیلی نامعتبر است.", {
      grade: "پایه تحصیلی را از لیست تنظیمات انتخاب کنید.",
    });
  }

  const result = await selfRegisterStudent(
    { ...parsed.data },
    clientIp(request),
  );
  if (!result.ok) {
    return fail(
      result.error,
      result.field ? { [result.field]: result.error } : undefined,
    );
  }

  const session = await createSession("student", result.data.id, request);
  return redirect("/me/membership?welcome=1", {
    headers: { "Set-Cookie": session.cookie },
  });
}

export function meta() {
  return [{ title: `ثبت نام عضو جدید | ${DEFAULT_CAMP_NAME}` }];
}

export default function RegisterPage({ loaderData }: Route.ComponentProps) {
  const { grades } = loaderData;
  const { fetcher, submit } = useJsonFetcher<ActionResult>();
  const busy = fetcher.state !== "idle";
  const result = fetcher.data;
  const fieldError = (key: string) =>
    result && !result.ok ? result.fieldErrors?.[key] : undefined;

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    submit({
      nationalId: String(form.get("nationalId") ?? ""),
      firstName: String(form.get("firstName") ?? ""),
      lastName: String(form.get("lastName") ?? ""),
      phone: String(form.get("phone") ?? ""),
      grade: String(form.get("grade") ?? ""),
      school: String(form.get("school") ?? ""),
    });
  }

  return (
    <AuthLayout wide>
      <div className="mb-3 flex justify-start">
        <Link
          to="/"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-ink-200 bg-white px-3 text-xs font-bold text-ink-600 transition hover:border-brand-300 hover:text-brand-700"
        >
          <Icon name="arrow-left" className="h-3.5 w-3.5" />
          بازگشت به صفحه اصلی
        </Link>
      </div>

      <div className="mb-5 flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
          <Icon name="user" className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-xl font-black text-ink-900">ثبت نام عضو جدید</h1>
          <p className="mt-1 text-[11px] leading-5 text-ink-500">
            حساب خود را بسازید؛ پس از آن صندلی دلخواه را انتخاب کرده و تصویر
            رسید پرداخت را برای تایید مدیر ارسال کنید.
          </p>
        </div>
      </div>

      {result && !result.ok ? (
        <Alert tone="error" className="mb-4">
          {result.error}
        </Alert>
      ) : null}

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="نام"
            htmlFor="firstName"
            required
            error={fieldError("firstName")}
          >
            <Input id="firstName" name="firstName" required autoComplete="given-name" autoFocus />
          </Field>

          <Field
            label="نام خانوادگی"
            htmlFor="lastName"
            required
            error={fieldError("lastName")}
          >
            <Input id="lastName" name="lastName" required autoComplete="family-name" />
          </Field>

          <Field
            label="کد ملی"
            htmlFor="nationalId"
            required
            error={fieldError("nationalId")}
          >
            <Input
              id="nationalId"
              name="nationalId"
              dir="ltr"
              className="text-left tabular"
              placeholder="0012345678"
              inputMode="numeric"
              autoComplete="username"
              maxLength={10}
              required
            />
          </Field>

          <Field label="شماره تماس" htmlFor="phone" required error={fieldError("phone")}>
            <Input
              id="phone"
              name="phone"
              dir="ltr"
              className="text-left tabular"
              placeholder="09123456789"
              inputMode="tel"
              autoComplete="tel"
              maxLength={11}
              required
              invalid={Boolean(fieldError("phone"))}
            />
          </Field>

          <Field label="پایه تحصیلی" htmlFor="grade" required error={fieldError("grade")}>
            <Select
              id="grade"
              name="grade"
              defaultValue=""
              required
              invalid={Boolean(fieldError("grade"))}
            >
              <option value="">انتخاب کنید</option>
              {grades.map((grade) => (
                <option key={grade} value={grade}>
                  {grade}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="مدرسه" htmlFor="school" required error={fieldError("school")}>
            <SchoolInput required invalid={Boolean(fieldError("school"))} />
          </Field>

          <div className="rounded-lg border border-brand-200 bg-brand-50 px-3 py-2.5 text-[11px] leading-5 text-brand-800 sm:col-span-2">
            <p className="font-bold">نام کاربری و رمز عبور شما</p>
            <p className="mt-0.5">
              پس از ثبت نام، کد ملی شما هم نام کاربری و هم رمز عبور پیش‌فرض حساب
              خواهد بود. بعد از ورود می‌توانید رمز را تغییر دهید.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-ink-100 pt-4 sm:flex-row sm:items-center">
          <Button type="submit" size="lg" loading={busy} icon="check">
            ایجاد حساب و ادامه
          </Button>
          <Link
            to="/login"
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg border border-ink-200 bg-white px-4 text-sm font-bold text-ink-700 transition hover:border-brand-300 hover:text-brand-700"
          >
            <Icon name="arrow-left" className="h-4 w-4" />
            ورود با حساب قبلی
          </Link>
        </div>
      </form>

      <p className="mt-4 text-center text-[10px] leading-5 text-ink-400">
        با ثبت نام، اطلاعات شما فقط برای مدیریت حضور و عضویت کمپ استفاده می‌شود.
      </p>
    </AuthLayout>
  );
}
