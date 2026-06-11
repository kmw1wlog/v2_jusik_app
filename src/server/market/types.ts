export type DataSourceStatus = "live" | "fallback";

export type NormalizedCandle = {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

export type ChartEventMarker = {
  id: string;
  time: string;
  type: "news" | "disclosure" | "supply" | "volume" | "community" | "risk";
  title: string;
  summary: string;
  sourceUrl?: string;
};

export type CandidateSnapshot = {
  id: string;
  code: string;
  name: string;
  market: "KOSPI" | "KOSDAQ";
  price: number;
  changeRate: number;
  aiScore: number;
  riskLevel: "낮음" | "중간" | "증가";
  reasons: string[];
  communitySignal: {
    label: string;
    mentionCount: number;
    positiveRate: number;
    overheatedScore: number;
    sourceUrls: CommunityLink[];
  };
  spark: number[];
  updatedAt: string;
  source: DataSourceStatus;
};

export type StockDetailPayload = {
  stock: CandidateSnapshot;
  chart: {
    candles: NormalizedCandle[];
    markers: ChartEventMarker[];
    supportResistanceLines: Array<{ title: string; price: number; color: string }>;
  };
  events: {
    news: ChartEventMarker[];
    disclosures: ChartEventMarker[];
    supply: ChartEventMarker[];
    community: ChartEventMarker[];
  };
  updatedAt: string;
  source: DataSourceStatus;
};

export type CommunityLink = {
  label: string;
  url: string;
};

export type CommunityPayload = {
  code: string;
  name: string;
  scores: Array<{ title: string; value: number; label: string; tone: "green" | "orange" | "red" }>;
  summary: string[];
  posts: Array<{
    source: string;
    author: string;
    title: string;
    body: string;
    positive: number;
    neutral: number;
    negative: number;
    mentions: string;
    url?: string;
  }>;
  links: CommunityLink[];
  updatedAt: string;
  source: DataSourceStatus;
};
