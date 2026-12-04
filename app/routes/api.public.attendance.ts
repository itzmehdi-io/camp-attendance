import { getPublicPayload } from "~/.server/services/attendance";
import { consumeRateLimit } from "~/.server/realtime/rate-limit";
import { clientIp } from "~/.server/session";

export async function loader({ request }: { request: Request }) {
  const ip = clientIp(request);
  const limit = await consumeRateLimit(`public:attendance:${ip}`, 120, 60_000);
  if (!limit.allowed) {
    return Response.json(
      { ok: false, error: "تعداد درخواست‌ها زیاد است." },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)),
        },
      },
    );
  }

  const payload = await getPublicPayload();
  return Response.json(
    { ok: true, ...payload },
    {
      headers: {
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex",
      },
    },
  );
}
