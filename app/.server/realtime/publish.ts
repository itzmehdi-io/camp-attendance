import type { LiveEvent } from "~/shared/types";
import { env } from "cloudflare:workers";

type LiveStub = {
  publish(event: LiveEvent): Promise<void>;
};

export async function publishLive(event: LiveEvent): Promise<void> {
  try {
    const stub = env.LIVE.get(
      env.LIVE.idFromName("public"),
    ) as unknown as LiveStub;
    await stub.publish(event);
  } catch (error) {
    console.error("live publish failed", error);
  }
}
