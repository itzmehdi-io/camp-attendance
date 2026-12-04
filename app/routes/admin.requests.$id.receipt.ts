import type { Route } from "./+types/admin.requests.$id.receipt";
import { requireAdmin } from "~/.server/guards";
import { getReceipt } from "~/.server/services/registrations";
import { base64ToBytes } from "~/.server/services/receipts";

export async function loader({ request, params }: Route.LoaderArgs) {
  await requireAdmin(request);
  const receipt = await getReceipt(params.id);
  if (!receipt) {
    throw new Response("رسید پیدا نشد", { status: 404 });
  }
  const bytes = base64ToBytes(receipt.data);
  const body = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(body).set(bytes);
  const safeName = (receipt.name ?? "receipt").replace(/[^\w.\-]+/g, "_");
  return new Response(body, {
    headers: {
      "Content-Type": receipt.mime,
      "Content-Length": String(bytes.byteLength),
      "Content-Disposition": `inline; filename="${safeName}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
