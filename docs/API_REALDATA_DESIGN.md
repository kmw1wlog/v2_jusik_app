# 실데이터/API 연동 설계

이 문서는 현재 목업 화면을 실제 데이터 기반으로 전환하기 위한 개발 설계다. 이번 단계에서는 구현보다 연결 구조와 우선순위를 확정한다.

## 1. 목표

- 후보 종목, 차트, 알림, 뉴스, 공시, 커뮤니티 요약, 차트 AI 분석을 실제 API 기반으로 대체한다.
- 브라우저에 API 키를 노출하지 않는다.
- 고빈도 시세 호출은 서버 캐시, DB 스냅샷, WebSocket fan-out 구조를 사용한다.
- 차트는 직접 SVG를 유지하지 않고 오픈소스 금융 차트 위젯을 사용한다.

## 2. 추천 오픈소스/외부 컴포넌트

### 차트

1순위: `lightweight-charts`

- TradingView가 유지하는 오픈소스 금융 차트 라이브러리다.
- 모바일에서 가볍고 캔들/라인/히스토그램 조합에 적합하다.
- 시장 데이터는 포함하지 않으므로, 식톡의 API adapter가 OHLCV를 공급해야 한다.
- 차트 위 이벤트 마커, 가격 라인, 구간 박스, visible range 추적을 구현하기 좋다.

보조: `echarts`

- 게이지, 커뮤니티 지수, 거래 점수, 매크로 대시보드에 적합하다.
- 캔들 차트도 가능하지만 앱의 핵심 차트는 Lightweight Charts로 통일한다.

### 데이터/작업 계층

- 서버 API route: Next.js Route Handler
- DB/cache: Supabase Postgres
- 실시간 fan-out: Supabase Realtime 또는 별도 Node worker + WebSocket/SSE
- 배치/스케줄: Supabase Edge Functions, GitHub Actions cron, 또는 별도 worker
- 런타임 검증: `zod`
- HTTP client: native `fetch` + provider-specific adapter

## 3. 화면별 실데이터 전환

| 화면 | 현재 목업 | 실데이터 소스 | 우선순위 |
| --- | --- | --- | --- |
| 홈 | 브리핑/일정/테마 목업 | FRED/BLS, Naver News, Marketaux, Qwen summary, Supabase cached briefing | P1 |
| 오늘 후보 종목 | 후보 5개 목업 | Kiwoom ranking/condition search, KIS price, KRX universe, OpenDART disclosure, Naver News | P0 |
| 종목 상세 | SVG 캔들/뉴스/공시/수급 목업 | Kiwoom/KIS OHLCV, OpenDART disclosure, Naver News, Kiwoom investor flow | P0 |
| 국내외 반응 | 커뮤니티 점수 목업 | Naver Search/Finance links, Reddit OAuth, Marketaux entity sentiment, Qwen summarization | P1 |
| 알림 상세 | 조건 충족 목업 | alert_rules, realtime_ticks, ohlcv_1m, news_events, disclosures, community_snapshots | P0 |
| 리플레이 | 과거 급등 카드 목업 | ohlcv_1m snapshots, event timeline, replay_events, Qwen explanation | P1 |
| 관심 종목 | watchlist 목업 | Supabase watchlist, latest quote cache, alert rules, news/community deltas | P0 |
| 내 차트 분석 | 업로드/현재 화면 목업 | Lightweight Charts visible range, screenshot, OHLCV, news/disclosure/supply context, Qwen | P0 |
| AI 분석 결과 | 분석 오버레이 목업 | Qwen output + deterministic technical indicator service + related data | P0 |
| 내 투자 분석 | CSV 목업 | Supabase uploads/trades, CSV parser, Qwen trade review | P2 |

## 4. Provider 역할 분담

### 국내 주식

- Kiwoom REST API: 국내 후보 발굴의 1차 소스. 조건검색, 순위 정보, 시세, 차트 정보, 투자자별 매매 데이터에 사용한다.
- KIS Open API: 국내 시세/호가/WebSocket 보조 소스. Kiwoom 장애 또는 rate limit 시 fallback으로 사용한다.
- KRX Open API: 상장 종목 universe, 시장 구분, EOD 기준 데이터, 공식 종목 메타데이터에 사용한다.
- OpenDART: 공시/보고서/공급계약 이벤트를 종목 상세와 알림 근거에 연결한다.

### 미국 주식

- Alpaca: 미국 주식 historical bars/WebSocket/market data의 1차 소스.
- FMP: 미국 종목 검색, 재무, 뉴스, quote backup.
- Alpha Vantage: 보조 time series와 기술지표 fallback.
- Twelve Data: 글로벌 symbol/time series/WebSocket fallback.

### 뉴스/커뮤니티

- Naver Search API: 국내 뉴스 검색의 1차 소스.
- Naver Finance URL template: 종목 토론방/뉴스 원문으로 이동하는 커뮤니티 링크.
- Marketaux: 글로벌 금융 뉴스와 entity sentiment.
- Reddit OAuth API: Reddit/X 반응 탭에서 해외 반응 수집. Reddit은 OAuth 전제이며, X는 공식 API 키가 없으므로 이번 단계에서는 검색 URL 링크와 수동 외부 이동만 둔다.
- Qwen: 뉴스/공시/커뮤니티 텍스트를 요약하고, 긍정/중립/부정 비중을 설명 가능한 문장으로 변환한다.

### 매크로/코인

- FRED: 금리, 국채, CPI 관련 시장 배경 데이터.
- BLS: CPI, 고용 등 미국 공식 지표 원문.
- Coinalyze: 코인 선물 open interest/funding/liquidation. 국내 주식 MVP 이후 확장한다.

## 5. 데이터 흐름

### 후보 종목 생성

1. `market_universe`에서 국내 종목 universe를 로드한다.
2. Kiwoom 조건검색/순위 API로 후보 pool을 만든다.
3. KIS/Kiwoom quote로 가격, 등락률, 거래량을 보강한다.
4. OpenDART 최근 공시와 Naver News 최근 기사를 붙인다.
5. 커뮤니티 링크와 검색 결과 count를 붙인다.
6. scoring service가 점수와 위험도를 계산한다.
7. `candidate_snapshots`에 저장한다.
8. 앱은 Supabase/API route에서 최신 snapshot을 읽는다.

### 종목 상세/차트

1. client가 `/api/stocks/{code}/chart?timeframe=1d` 호출.
2. server adapter가 provider별 OHLCV를 정규화한다.
3. 응답은 `{ candles, volume, overlays, eventMarkers }` 형태로 반환한다.
4. client는 `lightweight-charts`로 캔들/거래량/가격선/마커를 렌더링한다.
5. 사용자가 차트를 이동하면 visible range를 local state에 저장한다.
6. `이 화면 AI 분석` 클릭 시 visible range, 종목코드, timeframe, 이벤트 marker, 화면 캡처 또는 chart image data를 서버로 보낸다.

### 알림

1. `alert_rules`에 사용자별 조건을 저장한다.
2. worker가 실시간 quote/tick/bar를 받아 rule engine에 전달한다.
3. 조건 충족 시 `alert_events`를 생성한다.
4. 이벤트 생성 시점 기준 직전 3~5분 OHLCV, 거래량, 뉴스, 공시, 커뮤니티 스냅샷을 묶어 저장한다.
5. 앱 알림 상세는 저장된 `alert_events`를 읽어 리플레이를 렌더링한다.

### 커뮤니티/뉴스 요약

1. 종목 상세 진입 또는 배치 작업에서 `news_events`와 `community_mentions`를 수집한다.
2. 동일 URL/문서 중복 제거 후 Supabase에 저장한다.
3. Qwen에 원문 일부와 메타데이터를 보내 요약/감성/핵심 주장 3줄을 생성한다.
4. 생성 결과는 `community_snapshots`에 저장하고 TTL을 둔다.

## 6. API Route 설계

| Route | 설명 | 인증 | Cache |
| --- | --- | --- | --- |
| `GET /api/market/domestic/candidates` | 오늘 후보 종목 snapshot | optional user | 30~60초 |
| `GET /api/stocks/[code]/quote` | 최신 가격/등락/거래량 | optional user | 3~10초 |
| `GET /api/stocks/[code]/chart` | OHLCV + overlay | optional user | 10초~1일 |
| `GET /api/stocks/[code]/events` | 뉴스/공시/수급/커뮤니티 이벤트 | optional user | 1~10분 |
| `GET /api/stocks/[code]/community` | 커뮤니티 지수/요약 | optional user | 5~15분 |
| `POST /api/alerts/rules` | 알림 조건 생성/수정 | user required | no-store |
| `GET /api/alerts/[id]` | 알림 상세 + 리플레이 payload | user required | no-store |
| `POST /api/chart-analysis/visible` | 현재 보이는 차트 분석 | user required | no-store |
| `POST /api/chart-analysis/upload` | 이미지 업로드 분석 | user required | no-store |
| `GET /api/replay` | 리플레이 피드 | optional user | 5~30분 |
| `POST /api/llm/briefing` | 브리핑 생성 | server/cron | persisted |

## 7. 정규화 타입 초안

```ts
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
  code: string;
  name: string;
  market: "KOSPI" | "KOSDAQ";
  price: number;
  changeRate: number;
  volumeChangeRate?: number;
  aiScore: number;
  riskLevel: "low" | "medium" | "high";
  reasons: ChartEventMarker[];
  communitySignal: {
    mentionCount: number;
    mentionDeltaRate: number;
    positiveRate: number;
    overheatedScore: number;
  };
  updatedAt: string;
};
```

## 8. Supabase 테이블 설계 초안

| 테이블 | 목적 |
| --- | --- |
| `market_symbols` | KRX/미장/코인 종목 universe |
| `ohlcv_bars` | 정규화 OHLCV cache |
| `quote_snapshots` | 최신 quote cache |
| `candidate_snapshots` | 일자/시각별 후보 종목 |
| `stock_events` | 뉴스/공시/수급/커뮤니티 이벤트 통합 timeline |
| `community_mentions` | 원본 커뮤니티/뉴스 mention |
| `community_snapshots` | 요약/지수 결과 |
| `watchlists` | 사용자 관심 종목 |
| `alert_rules` | 알림 조건 |
| `alert_events` | 알림 발생 이벤트와 리플레이 payload |
| `chart_analysis_requests` | 업로드/현재 화면 분석 요청 |
| `chart_analysis_results` | AI 차트 분석 결과 |
| `trade_uploads` | CSV/직접입력 업로드 |
| `trade_reviews` | AI 매매 복기 결과 |
| `provider_rate_limits` | provider별 rate limit/오류 상태 |

## 9. 차트 구현 상세

### Lightweight Charts 컴포넌트

- `src/components/charts/StockChart.tsx`
- dynamic import 또는 client component로만 로드한다.
- props:
  - `candles`
  - `volume`
  - `markers`
  - `supportResistanceLines`
  - `riskZones`
  - `onVisibleRangeChange`
- `timeScale().subscribeVisibleTimeRangeChange`로 현재 보이는 구간을 저장한다.
- 분석 CTA는 이 visible range를 사용한다.

### 오버레이 표현

- 이벤트 마커: Lightweight Charts marker API
- 지지/저항: price line
- 위험/관찰 구간: custom overlay layer 또는 lightweight-charts plugin 검토
- 거래량: 별도 histogram series
- 리플레이: 동일 chart에 time cursor/progress state를 입힌다.

## 10. 우선순위

### P0

- `.env.example`과 env loader
- Kiwoom/KIS 국내 quote/chart adapter
- OpenDART 공시 adapter
- Naver News adapter
- Lightweight Charts 교체
- 후보 종목 API route
- 종목 상세 chart/events API route
- 알림 rule/event schema
- 현재 화면 차트 분석 payload 설계

### P1

- Marketaux 글로벌 뉴스/감성
- Reddit OAuth 연동
- Qwen 요약/브리핑/차트 분석
- Supabase cache schema와 batch worker
- 리플레이 피드 생성

### P2

- 미국 주식 Alpaca/FMP/Alpha Vantage/Twelve Data 통합
- FRED/BLS 매크로 calendar
- Coinalyze 코인 확장
- CSV 매매 복기

## 11. 단계별 개발 계획과 검증 기준

### Step 1. Env/Provider 기반

- 구현: `src/server/env.ts`, provider adapter interface, 서버 전용 fetch wrapper, rate limit/error logging.
- 검증: env 누락 시 서버 route가 명확히 실패하고, client bundle에 server-only env 이름이 포함되지 않는지 빌드 산출물에서 확인한다.

### Step 2. 국내 후보/상세 실데이터

- 구현: Kiwoom/KIS quote/chart adapter, KRX symbol sync, OpenDART/Naver News adapter, Supabase cache table.
- 검증: `/api/market/domestic/candidates`, `/api/stocks/[code]/quote`, `/api/stocks/[code]/chart`, `/api/stocks/[code]/events`를 실제 종목 코드로 호출해 정규화 타입이 통과하는지 확인한다.

### Step 3. 차트 렌더링 교체

- 구현: `lightweight-charts` 기반 `StockChart`, 거래량 histogram, 이벤트 marker, 지지/저항 price line, visible range callback.
- 검증: Playwright/Puppeteer로 종목 상세 화면에서 캔버스가 비어 있지 않은지, 모바일 폭에서 overflow가 없는지, 차트 이동 후 visible range payload가 갱신되는지 확인한다.

### Step 4. 알림/리플레이

- 구현: `alert_rules`, `alert_events`, 1분봉 snapshot, 이벤트 근거 payload, 리플레이 화면 chart cursor.
- 검증: fixture tick/bar 입력으로 rule engine을 실행해 알림 이벤트가 생성되고, 알림 상세에서 같은 기준 시각의 리플레이가 재현되는지 확인한다.

### Step 5. 커뮤니티/요약/AI 분석

- 구현: Naver/Marketaux/Reddit 수집, 커뮤니티 URL template, Qwen 요약, `POST /api/chart-analysis/visible`.
- 검증: 외부 URL이 종목 코드/검색어로 정확히 생성되고, 같은 visible range를 재분석하면 저장된 요청/결과 idempotency가 유지되는지 확인한다.

## 12. 공식 문서 참고

- Lightweight Charts: https://tradingview.github.io/lightweight-charts/
- Apache ECharts: https://echarts.apache.org/
- KIS Open API: https://apiportal.koreainvestment.com/
- KIS 예제 저장소: https://github.com/koreainvestment/open-trading-api
- Kiwoom OpenAPI/REST: https://openapi.kiwoom.com/
- KRX 정보데이터시스템: https://data.krx.co.kr/
- OpenDART: https://opendart.fss.or.kr/
- Naver Developers 검색 API: https://developers.naver.com/docs/serviceapi/search/news/news.md
- Alpaca Market Data API: https://docs.alpaca.markets/docs/market-data-faq
- Alpha Vantage: https://www.alphavantage.co/documentation/
- FMP API: https://site.financialmodelingprep.com/developer/docs
- Twelve Data: https://twelvedata.com/docs
- Marketaux: https://www.marketaux.com/documentation
- Reddit API: https://www.reddit.com/dev/api/
- FRED API: https://fred.stlouisfed.org/docs/api/fred/
- BLS Public Data API: https://www.bls.gov/developers/
- Coinalyze API: https://api.coinalyze.net/v1/doc/
- Supabase API: https://supabase.com/docs/guides/api

## 13. 보안/운영 체크

- 브로커/LLM/Supabase service role key는 Route Handler/worker에서만 사용한다.
- client component에서 `process.env`를 직접 참조하지 않는다.
- Kiwoom IP whitelist는 배포 환경 변경 시 가장 먼저 확인한다.
- API rate limit 초과 시 provider별 circuit breaker를 둔다.
- 후보/상세/알림 화면은 stale data timestamp를 항상 표시한다.
- 알림은 “매수 신호”가 아니라 “조건 충족 판단 자료”로 문구를 제한한다.
