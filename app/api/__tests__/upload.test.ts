import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST } from "../upload/route";
import { writeFile, mkdir } from "fs/promises";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";

vi.mock("@/lib/auth", () => ({
  requireAdmin: vi.fn(),
}));
vi.mock("fs/promises", async (importOriginal) => {
  const actual = await importOriginal<typeof import("fs/promises")>();
  return {
    ...actual,
    writeFile: vi.fn().mockResolvedValue(undefined),
    mkdir: vi.fn().mockResolvedValue(undefined),
  };
});

const mockedWriteFile = writeFile as unknown as ReturnType<typeof vi.fn>;
const mockedMkdir = mkdir as unknown as ReturnType<typeof vi.fn>;
const mockedRequireAdmin = requireAdmin as unknown as ReturnType<typeof vi.fn>;
const mockedRevalidatePath =
  revalidatePath as unknown as ReturnType<typeof vi.fn>;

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
      headers: { "content-type": contentType },
    }),
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  mockedRequireAdmin.mockReset();
  mockedRequireAdmin.mockResolvedValue({ id: "x", email: "a@b.c" });
});

describe("POST /api/upload", () => {
  it("returns 401 and does not write when requireAdmin rejects", async () => {
    mockedRequireAdmin.mockRejectedValue(new Error("no session"));
    const res = await postFile("image.png", "image/png", PNG_SIG);
    expect(res.status).toBe(401);
    expect(mockedWriteFile).not.toHaveBeenCalled();
    expect(mockedMkdir).not.toHaveBeenCalled();
  });

  it("writes file and returns url with /uploads/ prefix", async () => {
    const res = await postFile("image.png", "image/png", PNG_SIG);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.url).toMatch(/^\/uploads\//);
    expect(mockedWriteFile).toHaveBeenCalledTimes(1);
    const [filepath, content] = mockedWriteFile.mock.calls[0];
    expect(filepath).toBeTruthy();
    expect(Buffer.isBuffer(content)).toBe(true);
    expect(mockedRevalidatePath).toHaveBeenCalledWith("/admin/settings");
    expect(mockedRevalidatePath).toHaveBeenCalledWith("/admin/media");
  });

  it("rejects SVG declared type", async () => {
    const res = await postFile("image.svg", "image/svg+xml", new Uint8Array(10));
    expect(res.status).toBe(400);
    expect(mockedWriteFile).not.toHaveBeenCalled();
  });

  it("rejects mismatched signature vs declared type", async () => {
    const res = await postFile("x.png", "image/png", JPEG_SIG);
    expect(res.status).toBe(400);
    expect(mockedWriteFile).not.toHaveBeenCalled();
  });

  it("returns 413 for oversize file", async () => {
    const res = await postFile(
      "big.png",
      "image/png",
      new Uint8Array(6 * 1024 * 1024),
    );
    expect(res.status).toBe(413);
    expect(mockedWriteFile).not.toHaveBeenCalled();
  });

  it("returns 400 for empty file", async () => {
    const res = await postFile("empty.png", "image/png", new Uint8Array(0));
    expect(res.status).toBe(400);
    expect(mockedWriteFile).not.toHaveBeenCalled();
  });

  it("sanitizes dangerous filename", async () => {
    const res = await postFile("../../etc/passwd.png", "image/png", PNG_SIG);
    expect(res.status).toBe(200);
    const [filepath] = mockedWriteFile.mock.calls[0];
    expect(String(filepath)).toContain("-passwd.png");
    expect(String(filepath)).not.toContain("..");
    const json = await res.json();
    expect(json.url).toMatch(/^\/uploads\//);
    expect(json.url).not.toContain("..");
  });
});
