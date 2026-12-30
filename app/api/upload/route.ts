import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join, basename, extname } from "path";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";

export const runtime = "nodejs";

const UPLOAD_DIR = join(process.cwd(), "public", "uploads");
const MAX_SIZE = 5 * 1024 * 1024;

const trustedOrigins = (process.env.TRUSTED_ORIGINS ?? "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

function isAllowedOrigin(originUrl: string, reqUrlOrigin: string): boolean {
  return originUrl === reqUrlOrigin || trustedOrigins.includes(originUrl);
}

const ALLOWED = new Map<string, (buf: Buffer) => boolean>([
  ["image/jpeg", (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff],
  ["image/png", (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47],
  ["image/gif", (b) => b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38],
  [
    "image/webp",
    (b) =>
      b[0] === 0x52 &&
      b[1] === 0x49 &&
      b[2] === 0x46 &&
      b[3] === 0x46 &&
      b[8] === 0x57 &&
      b[9] === 0x45 &&
      b[10] === 0x42 &&
      b[11] === 0x50,
  ],
]);

async function ensureDir() {
  await mkdir(UPLOAD_DIR, { recursive: true });
}

function detectType(buf: Buffer): string | null {
  for (const [type, check] of ALLOWED) {
    if (check(buf)) return type;
  }
  return null;
}

export async function POST(req: Request) {
  try {
    const secFetchSite = req.headers.get("sec-fetch-site");
    if (secFetchSite === "cross-site") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const origin = req.headers.get("origin");
    const reqUrlOrigin = new URL(req.url).origin;
    if (!origin) {
      return NextResponse.json({ error: "Origin required" }, { status: 403 });
    }
    let originUrl: string;
    try {
      originUrl = new URL(origin).origin;
    } catch {
      return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
    }
    if (!isAllowedOrigin(originUrl, reqUrlOrigin)) {
      return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
    }

    try {
      await requireAdmin();
    } catch {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await ensureDir();
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: "File too large" }, { status: 413 });
    }

    const declared = file.type;
    if (!ALLOWED.has(declared)) {
      return NextResponse.json({ error: "Unsupported file type" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const detected = detectType(buffer);
    if (!detected) {
      return NextResponse.json({ error: "Invalid file signature" }, { status: 400 });
    }
    if (detected !== declared) {
      return NextResponse.json({ error: "Type mismatch" }, { status: 400 });
    }

    const safeBase = basename(file.name).replace(/[^a-zA-Z0-9.-]/g, "_");
    const ext = extname(safeBase);
    const nameWithoutExt = safeBase.slice(0, safeBase.length - ext.length);
    const timestamp = Date.now();
    const filename = `${timestamp}-${nameWithoutExt}${ext}`;
    const filepath = join(UPLOAD_DIR, filename);

    await writeFile(filepath, buffer);

    const url = `/uploads/${filename}`;
    revalidatePath("/admin/settings");
    revalidatePath("/admin/media");

    return NextResponse.json({ url, filename, size: buffer.length });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
