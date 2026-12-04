import { describe, expect, it } from "vitest";
import { parseReceiptFile } from "./receipts";
import { MAX_RECEIPT_BYTES } from "~/shared/constants";

const PNG_HEADER = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
]);
const JPEG_HEADER = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
const WEBP_HEADER = new Uint8Array([
  0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
]);

function fileOf(bytes: Uint8Array, type: string, name = "receipt"): File {
  return new File([bytes as unknown as BlobPart], name, { type });
}

describe("parseReceiptFile", () => {
  it("accepts a real PNG and reports its sniffed type", async () => {
    const result = await parseReceiptFile(fileOf(PNG_HEADER, "image/png"));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.mime).toBe("image/png");
      expect(result.data.size).toBe(PNG_HEADER.byteLength);
    }
  });

  it("accepts JPEG and WebP magic bytes", async () => {
    await expect(
      parseReceiptFile(fileOf(JPEG_HEADER, "image/jpeg")),
    ).resolves.toMatchObject({ ok: true, data: { mime: "image/jpeg" } });
    await expect(
      parseReceiptFile(fileOf(WEBP_HEADER, "image/webp")),
    ).resolves.toMatchObject({ ok: true, data: { mime: "image/webp" } });
  });

  it("rejects a file whose bytes are not an image", async () => {
    const fake = fileOf(new TextEncoder().encode("<script>alert(1)</script>"), "image/png");
    const result = await parseReceiptFile(fake);
    expect(result.ok).toBe(false);
  });

  it("rejects a declared type outside the allow-list", async () => {
    const result = await parseReceiptFile(fileOf(PNG_HEADER, "image/gif"));
    expect(result.ok).toBe(false);
  });

  it("rejects empty and oversized uploads", async () => {
    await expect(parseReceiptFile(fileOf(new Uint8Array(), "image/png"))).resolves.toMatchObject({
      ok: false,
    });
    const tooBig = new Uint8Array(MAX_RECEIPT_BYTES + 1);
    tooBig.set(PNG_HEADER);
    await expect(
      parseReceiptFile(fileOf(tooBig, "image/png")),
    ).resolves.toMatchObject({ ok: false });
  });
});
