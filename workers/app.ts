import { createRequestHandler } from "react-router";

export { LiveAttendanceDO } from "../app/.server/realtime/live-do";
export { RateLimiterDO } from "../app/.server/realtime/rate-limit-do";

const requestHandler = createRequestHandler(
  () => import("virtual:react-router/server-build"),
  import.meta.env.MODE,
);

export default {
  async fetch(request: Request, _env: Env, _ctx: ExecutionContext) {
    const response = await requestHandler(request);

    // WebSocket upgrades (101) carry a `webSocket` property that is lost when
    // the response is cloned, so hand those through untouched.
    if (response.status === 101 || response.webSocket) {
      return response;
    }

    const headers = new Headers(response.headers);
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    headers.set("X-Frame-Options", "DENY");
    headers.set(
      "Permissions-Policy",
      "camera=(), microphone=(), geolocation=(), payment=()",
    );
    if (new URL(request.url).protocol === "https:") {
      headers.set(
        "Strict-Transport-Security",
        "max-age=15552000; includeSubDomains",
      );
    }
    // Authenticated pages and the card-token page must never be stored by a
    // shared cache or restored from the back/forward cache after logout.
    if (/^\/(admin|me|pass)(\/|$)/.test(new URL(request.url).pathname)) {
      headers.set("Cache-Control", "no-store");
    }
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
} satisfies ExportedHandler<Env>;
