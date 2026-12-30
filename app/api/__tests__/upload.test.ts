import { describe, it, expect, vi, beforeEach, afterAll } from "vitest";
import { revalidatePath } from "next/cache";
import { requireAdmin as testRequireAdmin } from "@/lib/auth";
import { POST } from "../upload/route";
import { readdirSync, readFileSync, unlinkSync, rmdirSync } from "fs";
import { join } from "path";

vi.mock("@/lib/auth", () => ({
  requireAdmin: vi.fn(),
}));

const mockedRequireAdmin = testRequireAdmin as unknown as ReturnType<typeof vi.fn>;
const mockedRevalidatePath = revalidatePath as unknown as ReturnType<typeof vi.fn>;

const UPLOAD_DIR = join(process.cwd(), "public", "uploads");
const PNG_SIG = new Uint8Array([0x89, 0x50, 0x4e, 0x47]);
const JPEG_SIG = new Uint8Array([0xff, 0xd8, 0xff]);
const BOUNDARY = "----uploadtestboundary";
const ENC = (s: string) => new TextEncoder().encode(s);

function multipartBody(name: string, type: string, bytes: Uint8Array) {
  const head = ENC(
    `--${BOUNDARY}\r\nContent-Disposition: form-data; name="file"; filename="${name}"\r\nContent-Type: ${type}\r\n\r\n`
  );
  const tail = ENC(`\r\n--${BOUNDARY}--\r\n`);
  const body = new Uint8Array(head.length + bytes.byteLength + tail.length);
  let off = 0;
  body.set(head, off);
  off += head.length;
  body.set(bytes, off);
  off += bytes.byteLength;
  body.set(tail, off);
  return [body, `multipart/form-data; boundary=${BOUNDARY}`] as const;
}

async function postFile(name: string, type: string, bytes: Uint8Array) {
  const [body, contentType] = multipartBody(name, type, bytes);
  return POST(
    new Request("http://localhost/api/upload", {
      method: "POST",
      body,
      headers: { "content-type": contentType, origin: "http://localhost" },
    }),
  );
}

function cleanupUploads() {
  try {
    for (const entry of readdirSync(UPLOAD_DIR)) {
      unlinkSync(join(UPLOAD_DIR, entry));
    }
    rmdirSync(UPLOAD_DIR);
  } catch {
    // ignore if absent
  }
}

beforeEach(() => {
  vi.clearAllMocks();
  mockedRequireAdmin.mockReset();
  mockedRequireAdmin.mockResolvedValue({ id: "x", email: "a@b.c" });
});

afterAll(() => {
  cleanupUploads();
});

describe("POST /api/upload", () => {
  it("returns 401 and does not write when requireAdmin rejects", async () => {
    mockedRequireAdmin.mockRejectedValue(new Error("no session"));
    const res = await postFile("image.png", "image/png", PNG_SIG);
    expect(res.status).toBe(401);
    expect(mockedRevalidatePath).not.toHaveBeenCalled();
    cleanupUploads();
  });

  it("writes file and returns url with /uploads/ prefix", async () => {
    const res = await postFile("image.png", "image/png", PNG_SIG);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.url).toMatch(/^\/uploads\//);
    expect(json.filename).toMatch(/^(\d+)-image\.png$/);
    const written = readFileSync(join(UPLOAD_DIR, json.filename));
    expect(written).toEqual(Buffer.from(PNG_SIG));
    expect(mockedRevalidatePath).toHaveBeenCalledWith("/admin/settings");
    expect(mockedRevalidatePath).toHaveBeenCalledWith("/admin/media");
  });

  it("rejects SVG declared type", async () => {
    const res = await postFile("image.svg", "image/svg+xml", new Uint8Array(10));
    expect(res.status).toBe(400);
    expect(mockedRevalidatePath).not.toHaveBeenCalled();
    cleanupUploads();
  });

  it("rejects mismatched signature vs declared type", async () => {
    const res = await postFile("x.png", "image/png", JPEG_SIG);
    expect(res.status).toBe(400);
    expect(mockedRevalidatePath).not.toHaveBeenCalled();
    cleanupUploads();
  });

  it("returns 413 for oversize file", async () => {
    const res = await postFile(
      "big.png",
      "image/png",
      new Uint8Array(6 * 1024 * 1024),
    );
    expect(res.status).toBe(413);
    expect(mockedRevalidatePath).not.toHaveBeenCalled();
    cleanupUploads();
  });

  it("returns 400 for empty file", async () => {
    const res = await postFile("empty.png", "image/png", new Uint8Array(0));
    expect(res.status).toBe(400);
    expect(mockedRevalidatePath).not.toHaveBeenCalled();
    cleanupUploads();
  });

  it("sanitizes dangerous filename", async () => {
    const res = await postFile("../../etc/passwd.png", "image/png", PNG_SIG);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.url).toMatch(/^\/uploads\//);
    expect(json.filename).toMatch(/^(\d+)-passwd\.png$/);
    expect(json.filename).not.toContain("..");
    expect(json.filename).not.toContain("/");
    const written = readFileSync(join(UPLOAD_DIR, json.filename));
    expect(written).toEqual(Buffer.from(PNG_SIG));
    expect(json.url).not.toContain("..");
  });
});
