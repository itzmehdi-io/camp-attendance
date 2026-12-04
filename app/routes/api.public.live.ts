import { env } from "cloudflare:workers";
import { consumeRateLimit } from "~/.server/realtime/rate-limit";
import { clientIp } from "~/.server/session";

/**
 * WebSocket endpoint for the public live attendance board.
 * React Router hands the upgrade request to the LiveAttendanceDO, which
 * accepts the socket and streams snapshot/upsert/remove/reset messages.
 */
export async function loader({ request }: { request: Request }) {
  if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
    return Response.json(
      { ok: false, error: "این مسیر فقط برای اتصال WebSocket است." },
      { status: 426, headers: { "Cache-Control": "no-store" } },
    );
  }

  const limit = await consumeRateLimit(
    `public:live:${clientIp(request)}`,
    60,
    60_000,
  );
  if (!limit.allowed) {
    return Response.json(
      { ok: false, error: "تعداد اتصال‌ها زیاد است." },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)),
        },
      },
    );
  }

  const stub = env.LIVE.get(env.LIVE.idFromName("public"));
  return stub.fetch(request);
}
