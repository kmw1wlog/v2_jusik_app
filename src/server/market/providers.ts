import { env, providerEnabled } from "@/src/server/env";
import { candidateFixtures, communityFixture, stockDetailFixture } from "./fixtures";
import type { CandidateSnapshot, ChartEventMarker, CommunityLink, CommunityPayload, NormalizedCandle, StockDetailPayload } from "./types";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

let kisTokenCache: { token: string; expiresAt: number } | null = null;
let kisTokenPromise: Promise<string | null> | null = null;
const kisTokenPath = path.join(process.cwd(), ".cache", "kis-token.json");

function normalizeTemplate(template: string, params: Record<string, string>) {
  return Object.entries(params).reduce((url, [key, value]) => url.replace(`{${key}}`, encodeURIComponent(value)), template);
}

export function communityLinks(code: string, name: string): CommunityLink[] {
  const query = `${name} ${code}`;
  return [
    { label: "네이버 종목토론", url: normalizeTemplate(env.COMMUNITY_NAVER_FINANCE_BOARD_URL_TEMPLATE, { code, query }) },
    { label: "네이버 종목뉴스", url: normalizeTemplate(env.COMMUNITY_NAVER_FINANCE_NEWS_URL_TEMPLATE, { code, query }) },
    { label: "Reddit 검색", url: normalizeTemplate(env.COMMUNITY_REDDIT_SEARCH_URL_TEMPLATE, { code, query }) },
    { label: "X 실시간 검색", url: normalizeTemplate(env.COMMUNITY_X_SEARCH_URL_TEMPLATE, { code, query }) },
    { label: "Google 뉴스", url: normalizeTemplate(env.COMMUNITY_GOOGLE_NEWS_SEARCH_URL_TEMPLATE, { code, query }) }
  ];
}

async function getKisAccessToken() {
  if (!providerEnabled(["KIS_APP_KEY", "KIS_APP_SECRET", "KIS_BASE_URL"])) return null;
  if (kisTokenCache && kisTokenCache.expiresAt > Date.now() + 60_000) return kisTokenCache.token;
  const cachedToken = await readKisTokenFromDisk();
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) {
    kisTokenCache = cachedToken;
    return cachedToken.token;
  }
  if (kisTokenPromise) return kisTokenPromise;

  kisTokenPromise = requestKisAccessToken().finally(() => {
    kisTokenPromise = null;
  });
  return kisTokenPromise;
}

async function readKisTokenFromDisk() {
  try {
    const raw = await readFile(kisTokenPath, "utf8");
    const parsed = JSON.parse(raw) as { token?: string; expiresAt?: number };
    if (parsed.token && parsed.expiresAt) return { token: parsed.token, expiresAt: parsed.expiresAt };
  } catch {
    return null;
  }
  return null;
}

async function requestKisAccessToken() {
  const response = await fetch(`${env.KIS_BASE_URL}/oauth2/tokenP`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      grant_type: "client_credentials",
      appkey: env.KIS_APP_KEY,
      appsecret: env.KIS_APP_SECRET
    }),
    cache: "no-store"
  });
  if (!response.ok) return null;
  const data = await response.json() as { access_token?: string; expires_in?: number };
  if (!data.access_token) return null;

  kisTokenCache = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in ?? 3600) * 1000
  };
  await mkdir(path.dirname(kisTokenPath), { recursive: true });
  await writeFile(kisTokenPath, JSON.stringify(kisTokenCache), { mode: 0o600 });
  return kisTokenCache.token;
}

async function fetchKis(path: string, trId: string, query: URLSearchParams) {
  const token = await getKisAccessToken();
  if (!token || !env.KIS_BASE_URL || !env.KIS_APP_KEY || !env.KIS_APP_SECRET) return null;

  const response = await fetch(`${env.KIS_BASE_URL}${path}?${query.toString()}`, {
    headers: {
      authorization: `Bearer ${token}`,
      appkey: env.KIS_APP_KEY,
      appsecret: env.KIS_APP_SECRET,
      tr_id: trId,
      custtype: "P"
    },
    cache: "no-store"
  });
  if (!response.ok) return null;
  return response.json();
}

async function fetchKisQuote(code: string) {
  const data = await fetchKis(
    "/uapi/domestic-stock/v1/quotations/inquire-price",
    "FHKST01010100",
    new URLSearchParams({ FID_COND_MRKT_DIV_CODE: "J", FID_INPUT_ISCD: code })
  ) as { output?: Record<string, string> } | null;
  const output = data?.output;
  if (!output) return null;
  return {
    price: Number(output.stck_prpr ?? 0),
    changeRate: Number(output.prdy_ctrt ?? 0),
    volume: Number(output.acml_vol ?? 0)
  };
}

async function fetchKisDailyCandles(code: string): Promise<NormalizedCandle[] | null> {
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - 90);
  const format = (date: Date) => date.toISOString().slice(0, 10).replace(/-/g, "");
  const data = await fetchKis(
    "/uapi/domestic-stock/v1/quotations/inquire-daily-itemchartprice",
    "FHKST03010100",
    new URLSearchParams({
      FID_COND_MRKT_DIV_CODE: "J",
      FID_INPUT_ISCD: code,
      FID_INPUT_DATE_1: format(start),
      FID_INPUT_DATE_2: format(end),
      FID_PERIOD_DIV_CODE: "D",
      FID_ORG_ADJ_PRC: "0"
    })
  ) as { output2?: Array<Record<string, string>> } | null;

  if (!data?.output2?.length) return null;
  return data.output2
    .slice()
    .reverse()
    .map((row) => ({
      time: `${row.stck_bsop_date?.slice(0, 4)}-${row.stck_bsop_date?.slice(4, 6)}-${row.stck_bsop_date?.slice(6, 8)}`,
      open: Number(row.stck_oprc ?? 0),
      high: Number(row.stck_hgpr ?? 0),
      low: Number(row.stck_lwpr ?? 0),
      close: Number(row.stck_clpr ?? 0),
      volume: Number(row.acml_vol ?? 0)
    }))
    .filter((candle) => candle.open > 0 && candle.close > 0);
}

async function fetchNaverNews(query: string): Promise<ChartEventMarker[]> {
  if (!providerEnabled(["NAVER_CLIENT_ID", "NAVER_CLIENT_SECRET"])) return [];
  const url = `${env.NAVER_SEARCH_BASE_URL}/news.json?${new URLSearchParams({ query, display: "5", sort: "date" }).toString()}`;
  const response = await fetch(url, {
    headers: {
      "X-Naver-Client-Id": env.NAVER_CLIENT_ID ?? "",
      "X-Naver-Client-Secret": env.NAVER_CLIENT_SECRET ?? ""
    },
    next: { revalidate: 300 }
  });
  if (!response.ok) return [];
  const data = await response.json() as { items?: Array<{ title: string; description: string; link: string; pubDate: string }> };
  return (data.items ?? []).map((item, index) => ({
    id: `naver-${index}`,
    time: new Date(item.pubDate).toISOString(),
    type: "news",
    title: stripHtml(item.title),
    summary: stripHtml(item.description),
    sourceUrl: item.link
  }));
}

async function fetchOpenDartEvents(code: string): Promise<ChartEventMarker[]> {
  if (!providerEnabled(["OPENDART_API_KEY"])) return [];
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - 30);
  const date = (value: Date) => value.toISOString().slice(0, 10).replace(/-/g, "");
  const params = new URLSearchParams({
    crtfc_key: env.OPENDART_API_KEY ?? "",
    bgn_de: date(start),
    end_de: date(end),
    page_count: "5"
  });
  const response = await fetch(`${env.OPENDART_BASE_URL}/list.json?${params.toString()}`, { next: { revalidate: 600 } });
  if (!response.ok) return [];
  const data = await response.json() as { list?: Array<{ rcept_no: string; rcept_dt: string; stock_code?: string; report_nm: string }> };
  return (data.list ?? [])
    .filter((item) => !item.stock_code || item.stock_code === code)
    .slice(0, 5)
    .map((item) => ({
      id: `dart-${item.rcept_no}`,
      time: `${item.rcept_dt.slice(0, 4)}-${item.rcept_dt.slice(4, 6)}-${item.rcept_dt.slice(6, 8)}`,
      type: "disclosure",
      title: item.report_nm,
      summary: "OpenDART 최근 공시",
      sourceUrl: `https://dart.fss.or.kr/dsaf001/main.do?rcpNo=${item.rcept_no}`
    }));
}

function stripHtml(value: string) {
  return value.replace(/<[^>]+>/g, "").replace(/&quot;/g, "\"").replace(/&amp;/g, "&").trim();
}

export async function getCandidates(): Promise<{ items: CandidateSnapshot[]; source: "live" | "fallback"; updatedAt: string }> {
  const fixtures = candidateFixtures();
  const enriched = await Promise.all(fixtures.map(async (stock) => {
    const quote = await fetchKisQuote(stock.code).catch(() => null);
    const news = await fetchNaverNews(stock.name).catch(() => []);
    return {
      ...stock,
      price: quote?.price || stock.price,
      changeRate: quote?.changeRate || stock.changeRate,
      reasons: news.length ? ["뉴스 유입", ...stock.reasons.slice(0, 2)] : stock.reasons,
      communitySignal: {
        ...stock.communitySignal,
        sourceUrls: communityLinks(stock.code, stock.name)
      },
      source: quote || news.length ? "live" as const : "fallback" as const,
      updatedAt: new Date().toISOString()
    };
  }));
  const source = enriched.some((stock) => stock.source === "live") ? "live" : "fallback";
  return { items: enriched, source, updatedAt: new Date().toISOString() };
}

export async function getStockDetail(code: string): Promise<StockDetailPayload> {
  const fallback = stockDetailFixture(code);
  const [quote, candles, news, disclosures] = await Promise.all([
    fetchKisQuote(code).catch(() => null),
    fetchKisDailyCandles(code).catch(() => null),
    fetchNaverNews(`${fallback.stock.name} ${code}`).catch(() => []),
    fetchOpenDartEvents(code).catch(() => [])
  ]);

  const live = Boolean(quote || candles?.length || news.length || disclosures.length);
  const stock = {
    ...fallback.stock,
    price: quote?.price || fallback.stock.price,
    changeRate: quote?.changeRate || fallback.stock.changeRate,
    communitySignal: {
      ...fallback.stock.communitySignal,
      sourceUrls: communityLinks(code, fallback.stock.name)
    },
    source: live ? "live" as const : "fallback" as const
  };
  const chartCandles = candles?.length ? candles : fallback.chart.candles;
  return {
    ...fallback,
    stock,
    chart: {
      ...fallback.chart,
      candles: chartCandles,
      markers: [...fallback.chart.markers, ...news.slice(0, 2), ...disclosures.slice(0, 2)]
    },
    events: {
      ...fallback.events,
      news: news.length ? news : fallback.events.news,
      disclosures: disclosures.length ? disclosures : fallback.events.disclosures
    },
    updatedAt: new Date().toISOString(),
    source: live ? "live" : "fallback"
  };
}

export async function getCommunity(code: string): Promise<CommunityPayload> {
  const fallback = communityFixture(code);
  const news = await fetchNaverNews(`${fallback.name} ${code}`).catch(() => []);
  const links = communityLinks(code, fallback.name);
  return {
    ...fallback,
    posts: news.length ? news.map((item, index) => ({
      source: "네이버 뉴스",
      author: new Date(item.time).toLocaleString("ko-KR", { hour: "2-digit", minute: "2-digit" }),
      title: item.title,
      body: item.summary,
      positive: 60 + (index % 3) * 6,
      neutral: 24,
      negative: 16 - (index % 3) * 3,
      mentions: `${90 + index * 12}%`,
      url: item.sourceUrl
    })) : fallback.posts,
    links,
    updatedAt: new Date().toISOString(),
    source: news.length ? "live" : "fallback"
  };
}
