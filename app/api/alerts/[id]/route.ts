import { NextResponse } from "next/server";
import { alertEvent } from "@/src/data/mock";
import { communityLinks } from "@/src/server/market/providers";

export const runtime = "nodejs";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const payload = {
    id: params.id,
    stock: alertEvent.stock,
    code: "247540",
    time: alertEvent.time,
    reason: alertEvent.reason,
    frames: alertEvent.frames,
    triggers: [
      { title: "거래량 급증", value: "전일 대비 341%" },
      { title: "전고점 돌파", value: "245,000원 돌파" },
      { title: "강한 상승 모멘텀", value: "4분간 +3.2% 상승" }
    ],
    relatedNews: "[속보] 에코프로비엠, 북미 고객사와 4조원 규모 양극재 공급 계약 체결",
    community: "공시 떴네요! 장 시작부터 강하더니 ㄷㄷ",
    supply: "거래량 568,930주 · 외국인 +142,560주 · 기관 +68,230주",
    links: communityLinks("247540", alertEvent.stock),
    updatedAt: new Date().toISOString(),
    source: "fallback" as const
  };
  return NextResponse.json(payload, {
    headers: { "cache-control": "no-store" }
  });
}
