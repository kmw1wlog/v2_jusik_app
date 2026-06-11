import { NextResponse } from "next/server";
import { getCandidates } from "@/src/server/market/providers";

export const runtime = "nodejs";

export async function GET() {
  const payload = await getCandidates();
  return NextResponse.json(payload, {
    headers: { "cache-control": "s-maxage=30, stale-while-revalidate=120" }
  });
}
