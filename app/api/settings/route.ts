import { NextResponse } from "next/server";
import { getAllSettings } from "@/lib/settings";

export const runtime = "nodejs";

export async function GET() {
  const settings = await getAllSettings();
  return NextResponse.json(settings);
}
