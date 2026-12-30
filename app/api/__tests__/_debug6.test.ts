import { it, expect, vi, beforeEach } from "vitest";
import { writeFile as testWriteFile, mkdir as testMkdir } from "fs/promises";
import { requireAdmin as testRequireAdmin } from "@/lib/auth";
import { POST } from "../upload/route";
import * as fsPromises from "fs/promises";

vi.mock("@/lib/auth", () => ({ requireAdmin: vi.fn() }));
vi.mock("fs/promises", async (importOriginal) => {
  const actual = await importOriginal<typeof import("fs/promises")>();
  return {
    ...actual,
    writeFile: vi.fn().mockResolvedValue(undefined),
    mkdir: vi.fn().mockResolvedValue(undefined),
  };
});

const m = testWriteFile as unknown as ReturnType<typeof vi.fn>;
const ra = testRequireAdmin as unknown as ReturnType<typeof vi.fn>;
beforeEach(() => {
  vi.clearAllMocks();
  ra.mockReset();
  ra.mockResolvedValue({ id: "x", email: "a@b.c" });
});

it("debug identity", async () => {
  console.log("test writeFile === vi.fn?", (m as any).mock !== undefined);
  console.log("fsPromises.writeFile === testWriteFile?", fsPromises.writeFile === testWriteFile);
  const bytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47]);
  const boundary = "----b";
  const enc = (s: string) => new TextEncoder().encode(s);
  const head = enc(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="x.png"\r\nContent-Type: image/png\r\n\r\n`);
  const tail = enc(`\r\n--${boundary}--\r\n`);
  const body = new Uint8Array(head.length + bytes.length + tail.length);
  let off = 0;
  body.set(head, off); off += head.length;
  body.set(bytes, off); off += bytes.length;
  body.set(tail, off);
  const req = new Request("http://localhost/x", {
    method: "POST",
    body,
    headers: { "content-type": `multipart/form-data; boundary=${boundary}` },
  });
  const res = await POST(req);
  const json = await res.json();
  console.log("status", res.status, "url", json.url, "mockCalls", (m as any).mock.calls.length);
  // check if real file written
  const { readdirSync } = await import("fs");
  try {
    console.log("uploads dir:", readdirSync("public/uploads"));
  } catch (e) {
    console.log("no uploads dir or error:", (e as Error).message);
  }
});
