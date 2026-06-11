import { NextResponse } from "next/server";
import { z } from "zod";
import { getStockDetail } from "@/src/server/market/providers";

export const runtime = "nodejs";

const chartTimeSchema = z.union([
  z.string(),
  z.number(),
  z.object({
    year: z.number(),
    month: z.number(),
    day: z.number()
  })
]);

const requestSchema = z.object({
  code: z.string().min(1),
  timeframe: z.string().default("1d"),
  visibleRange: z.object({
    from: chartTimeSchema.optional(),
    to: chartTimeSchema.optional()
  }).default({}),
  selectedChecks: z.array(z.string()).default([])
});

export async function POST(request: Request) {
  const body = requestSchema.parse(await request.json());
  const stock = await getStockDetail(body.code);
  const resultId = `analysis-${body.code}-${Date.now()}`;
  return NextResponse.json({
    id: resultId,
    status: "completed",
    source: stock.source,
    model: "server-adapter",
    code: body.code,
    timeframe: body.timeframe,
    visibleRange: body.visibleRange,
    selectedChecks: body.selectedChecks,
    summary: [
      "현재 보이는 구간 기준으로 추세와 거래량을 함께 분석했습니다.",
      "지지/저항 구간은 서버에서 받은 OHLCV와 화면 visible range를 기준으로 계산해야 합니다.",
      "뉴스/공시/커뮤니티 이벤트는 같은 구간의 보조 근거로 연결됩니다."
    ],
    updatedAt: new Date().toISOString()
  });
}
