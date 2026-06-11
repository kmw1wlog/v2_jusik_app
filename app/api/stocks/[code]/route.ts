import { NextResponse } from "next/server";
import { getStockDetail } from "@/src/server/market/providers";

export const runtime = "nodejs";

export async function GET(_: Request, { params }: { params: { code: string } }) {
  const payload = await getStockDetail(params.code);
  return NextResponse.json(payload, {
    headers: { "cache-control": "s-maxage=10, stale-while-revalidate=60" }
  });
}
