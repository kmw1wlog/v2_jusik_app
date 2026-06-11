# 환경변수 인벤토리

이 문서는 식톡 앱에서 사용할 API 키와 URL을 잊지 않기 위한 기준표다. 실제 키/시크릿 값은 이 문서나 Git 저장소에 기록하지 않는다.

## 운영 원칙

- 실제 값은 `.env.local`, 배포 플랫폼 Secret Manager, Supabase Vault 중 하나에만 둔다.
- `.env.example`에는 변수명과 기본 URL/placeholder만 둔다.
- `NEXT_PUBLIC_` 접두어는 브라우저에 노출되어도 되는 값에만 사용한다.
- 브로커 키, 뉴스 API 토큰, LLM 키, Supabase service role key는 서버 전용이다.
- 사용자가 제공한 Kiwoom 허용 IP는 `KIWOOM_ALLOWED_IP`에 기록한다. IP가 바뀌면 Kiwoom 콘솔과 `.env.local`을 같이 갱신한다.
- 고빈도 호출 키는 rate limit과 캐시 정책을 함께 문서화한다.

## 고빈도 핵심 변수

아래 변수는 앱 핵심 플로우에서 자주 쓰인다.

| 변수 | 용도 | 사용 위치 | 노출 |
| --- | --- | --- | --- |
| `KIWOOM_APP_KEY` | 국내 실시간/순위/조건검색 API 인증 | 후보 종목, 알림, 장중 시세 | 서버 전용 |
| `KIWOOM_APP_SECRET` | Kiwoom 인증 | 후보 종목, 알림, 장중 시세 | 서버 전용 |
| `KIWOOM_ALLOWED_IP` | Kiwoom REST API 허용 IP 운영 체크 | 배포/운영 체크리스트 | 서버 전용 |
| `KIS_APP_KEY` | KIS 국내 주식 REST/WebSocket 인증 | 국내 시세 보조, WebSocket | 서버 전용 |
| `KIS_APP_SECRET` | KIS 인증 | 국내 시세 보조, WebSocket | 서버 전용 |
| `NAVER_CLIENT_ID` | 국내 뉴스 검색 | 홈 피드, 종목 상세 뉴스 | 서버 전용 |
| `NAVER_CLIENT_SECRET` | 네이버 검색 인증 | 홈 피드, 종목 상세 뉴스 | 서버 전용 |
| `OPENDART_API_KEY` | 공시 조회 | 종목 상세 공시, 알림 근거 | 서버 전용 |
| `QWEN_API_KEY` | 브리핑/요약/차트 분석 LLM 호출 | AI 브리핑, 커뮤니티 요약, 차트 분석 | 서버 전용 |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 클라이언트 URL | 인증 없는 public read 또는 anon client | 공개 가능 |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key | 클라이언트 SDK | 공개 가능 |
| `SUPABASE_SERVICE_ROLE_KEY` | 서버 배치/알림/캐시 쓰기 | worker, server action, cron | 서버 전용 |

## 전체 변수 매핑

### 국내 주식

| 변수 | 공급자 | 용도 |
| --- | --- | --- |
| `KIS_APP_KEY` | 한국투자증권 | KIS REST 인증 |
| `KIS_APP_SECRET` | 한국투자증권 | KIS REST 인증 |
| `KIS_BASE_URL` | 한국투자증권 | KIS REST base URL |
| `KIS_WS_URL` | 한국투자증권 | KIS WebSocket URL |
| `KIS_HTS_ID` | 한국투자증권 | KIS WebSocket 실시간 시세용 HTS ID |
| `KIS_ACCOUNT_NO` | 한국투자증권 | 계좌 연동이 필요할 때만 사용 |
| `KIS_ACCOUNT_PRODUCT_CODE` | 한국투자증권 | 계좌 상품 코드 |
| `KIWOOM_APP_KEY` | 키움증권 | Kiwoom REST 인증 |
| `KIWOOM_APP_SECRET` | 키움증권 | Kiwoom REST 인증 |
| `KIWOOM_ACCOUNT_NO` | 키움증권 | 계좌 연동이 필요할 때만 사용 |
| `KIWOOM_ALLOWED_IP` | 키움증권 | IP whitelist 운영 체크 |
| `KIWOOM_BASE_URL` | 키움증권 | Kiwoom REST base URL |
| `KRX_API_KEY` | KRX | 상장 종목, 일별 공식 기준 데이터 |
| `KRX_BASE_URL` | KRX | KRX Open API base URL |
| `OPENDART_API_KEY` | OpenDART | 공시/보고서 API |
| `OPENDART_BASE_URL` | OpenDART | OpenDART base URL |

### 미국 주식

| 변수 | 공급자 | 용도 |
| --- | --- | --- |
| `ALPACA_API_KEY` | Alpaca | 미국 주식/크립토 market data, paper trading |
| `ALPACA_API_SECRET` | Alpaca | Alpaca 인증 |
| `ALPACA_TRADING_BASE_URL` | Alpaca | paper/live trading endpoint |
| `ALPACA_MARKET_DATA_BASE_URL` | Alpaca | historical bars, snapshot, news |
| `ALPACA_MARKET_DATA_WS_URL` | Alpaca | 실시간 quote/trade/bar stream |
| `ALPHA_VANTAGE_API_KEY` | Alpha Vantage | 보조 OHLCV/기술지표/경제 데이터 |
| `ALPHA_VANTAGE_BASE_URL` | Alpha Vantage | REST endpoint |
| `FMP_API_KEY` | FMP | 미국 종목 검색, 재무, 뉴스, quote backup |
| `FMP_BASE_URL` | FMP | REST endpoint |
| `TWELVE_DATA_API_KEY` | Twelve Data | 글로벌 time series/WebSocket backup |
| `TWELVE_DATA_BASE_URL` | Twelve Data | REST endpoint |
| `TWELVE_DATA_WS_URL` | Twelve Data | WebSocket endpoint |

### 매크로/코인

| 변수 | 공급자 | 용도 |
| --- | --- | --- |
| `FRED_API_KEY` | FRED | 금리, CPI 보조 지표, 매크로 이벤트 |
| `FRED_BASE_URL` | FRED | REST endpoint |
| `BLS_API_KEY` | BLS | CPI/고용 등 미국 경제지표 |
| `BLS_BASE_URL` | BLS | REST endpoint |
| `COINALYZE_API_KEY` | Coinalyze | 코인 OI/funding/liquidation |
| `COINALYZE_BASE_URL` | Coinalyze | REST endpoint |

### 뉴스/커뮤니티/LLM/DB

| 변수 | 공급자 | 용도 |
| --- | --- | --- |
| `NAVER_CLIENT_ID` | Naver | 국내 뉴스/블로그 검색 |
| `NAVER_CLIENT_SECRET` | Naver | Naver API 인증 |
| `NAVER_SEARCH_BASE_URL` | Naver | 검색 API base URL |
| `MARKETAUX_API_TOKEN` | Marketaux | 글로벌 금융 뉴스/엔티티 감성 |
| `MARKETAUX_BASE_URL` | Marketaux | REST endpoint |
| `REDDIT_CLIENT_ID` | Reddit | Reddit OAuth |
| `REDDIT_CLIENT_SECRET` | Reddit | Reddit OAuth |
| `REDDIT_USER_AGENT` | Reddit | Reddit API 정책상 식별자 |
| `REDDIT_BASE_URL` | Reddit | OAuth API base URL |
| `REDDIT_TOKEN_URL` | Reddit | token endpoint |
| `COMMUNITY_NAVER_FINANCE_BOARD_URL_TEMPLATE` | Naver Finance | 종목 토론방 링크 |
| `COMMUNITY_NAVER_FINANCE_NEWS_URL_TEMPLATE` | Naver Finance | 종목 뉴스 링크 |
| `COMMUNITY_REDDIT_SEARCH_URL_TEMPLATE` | Reddit | 종목/테마 검색 링크 |
| `COMMUNITY_X_SEARCH_URL_TEMPLATE` | X | 실시간 검색 링크 |
| `COMMUNITY_GOOGLE_NEWS_SEARCH_URL_TEMPLATE` | Google News | 해외/국내 뉴스 검색 링크 |
| `QWEN_API_KEY` | Qwen | LLM 호출 |
| `QWEN_BASE_URL` | Qwen | OpenAI-compatible endpoint |
| `QWEN_MODEL` | Qwen | 기본 모델명 |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase | public URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase | browser-safe publishable key |
| `SUPABASE_SECRET_KEY` | Supabase | 서버 API 키 |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase | RLS 우회 서버 작업 |

## 기억 장치

1. 새 API를 추가하면 반드시 이 문서와 `.env.example`을 같이 수정한다.
2. 서버 코드에서는 `src/server/env.ts` 같은 단일 env loader를 만들고, 화면 코드에서 `process.env`를 직접 읽지 않는다.
3. `src/server/env.ts`는 필수 키 누락 시 앱 시작 단계에서 실패하도록 만든다.
4. `docs/API_REALDATA_DESIGN.md`의 화면별 데이터 소스 표와 이 문서의 변수명이 일치해야 한다.
5. 커밋 전 `git diff -- . ':!.env.local'`로 비밀값이 문서나 코드에 들어가지 않았는지 확인한다.
