import { candidates, communityPosts } from "@/src/data/mock";
import type { CandidateSnapshot, CommunityPayload, NormalizedCandle, StockDetailPayload } from "./types";

const today = new Date().toISOString();

export const defaultCode = "005930";

export function candidateFixtures(): CandidateSnapshot[] {
  return candidates.map((item, index) => ({
    id: item.id,
    code: index === 0 ? defaultCode : item.code,
    name: index === 0 ? "삼성전자" : item.name,
    market: item.market,
    price: Number(item.price.replace(/,/g, "")),
    changeRate: Number(item.change.replace("%", "")),
    aiScore: item.score,
    riskLevel: item.risk,
    reasons: item.reasons,
    communitySignal: {
      label: item.community.label,
      mentionCount: Number(item.community.mentions.replace(/,/g, "")),
      positiveRate: Number(item.community.positive.replace("%", "")),
      overheatedScore: Math.min(100, 45 + index * 8),
      sourceUrls: []
    },
    spark: item.spark,
    updatedAt: today,
    source: "fallback"
  }));
}

export function candleFixtures(): NormalizedCandle[] {
  const base = 76000;
  return Array.from({ length: 60 }, (_, index) => {
    const drift = Math.sin(index / 5) * 1200 + index * 78;
    const open = Math.round(base + drift + Math.sin(index) * 320);
    const close = Math.round(open + Math.cos(index / 2) * 520);
    return {
      time: `2026-04-${String(1 + index).padStart(2, "0")}`,
      open,
      high: Math.max(open, close) + 700,
      low: Math.min(open, close) - 650,
      close,
      volume: 850000 + index * 18000 + Math.round(Math.abs(Math.sin(index)) * 420000)
    };
  });
}

export function stockDetailFixture(code = defaultCode): StockDetailPayload {
  const stock = candidateFixtures().find((item) => item.code === code) ?? candidateFixtures()[0];
  const candles = candleFixtures();
  return {
    stock,
    chart: {
      candles,
      markers: [
        {
          id: "volume-1",
          time: candles[18].time,
          type: "volume",
          title: "거래량 증가",
          summary: "최근 평균 대비 거래량이 증가했습니다."
        },
        {
          id: "news-1",
          time: candles[40].time,
          type: "news",
          title: "관련 뉴스",
          summary: "반도체 업황 회복 기대 뉴스가 유입됐습니다."
        }
      ],
      supportResistanceLines: [
        { title: "저항선", price: 85500, color: "#ef4444" },
        { title: "지지선", price: 76000, color: "#3478ff" }
      ]
    },
    events: {
      news: [
        { id: "news-a", time: today, type: "news", title: "HBM4 양산 준비 본격화", summary: "목표가 상향 전망" },
        { id: "news-b", time: today, type: "news", title: "반도체 업황 회복세 지속", summary: "수요 회복 기대" }
      ],
      disclosures: [{ id: "dart-a", time: today, type: "disclosure", title: "분기보고서", summary: "최근 공시 확인 필요" }],
      supply: [{ id: "supply-a", time: today, type: "supply", title: "외국인 순매수", summary: "+42.1억" }],
      community: [{ id: "community-a", time: today, type: "community", title: "커뮤니티 긍정", summary: "언급량 증가" }]
    },
    updatedAt: today,
    source: "fallback"
  };
}

export function communityFixture(code = defaultCode): CommunityPayload {
  return {
    code,
    name: code === defaultCode ? "삼성전자" : "에이비테크",
    scores: [
      { title: "관심도 지수", value: 72, label: "높음", tone: "green" },
      { title: "긍정도", value: 64, label: "긍정적", tone: "green" },
      { title: "과열도", value: 58, label: "주의", tone: "orange" },
      { title: "해외 관심도", value: 68, label: "높음", tone: "green" }
    ],
    summary: [
      "실적 기대와 AI 수요 지속 기대가 함께 언급되고 있습니다.",
      "단기 급등 구간에서는 밸류에이션 부담 의견도 확인됩니다.",
      "신제품과 가이던스 확인 전까지 수급 변화를 같이 봐야 합니다."
    ],
    posts: communityPosts,
    links: [],
    updatedAt: today,
    source: "fallback"
  };
}
