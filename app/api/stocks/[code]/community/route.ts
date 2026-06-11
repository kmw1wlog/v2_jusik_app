import { NextResponse } from "next/server";
import { getCommunity } from "@/src/server/market/providers";

export const runtime = "nodejs";

export async function GET(_: Request, { params }: { params: { code: string } }) {
  const payload = await getCommunity(params.code);
  return NextResponse.json(payload, {
    headers: { "cache-control": "s-maxage=300, stale-while-revalidate=600" }
  });
}
