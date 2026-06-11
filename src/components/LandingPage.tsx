"use client";

import Link from "next/link";
import {
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CirclePlay,
  FileText,
  Flame,
  Gift,
  Grid2X2,
  Headphones,
  ImageIcon,
  LineChart,
  Mic,
  Play,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Upload,
  Zap
} from "lucide-react";
import { CandlestickChart, MiniLineChart } from "./Charts";

type StockCard = [string, string, string, string, string, string[]];
type TableRow = [string, string, string, string, string, string, string, string, string];
type ReplayItem = [string, string, string, string, string, string];

const stocks: StockCard[] = [
  ["에코프로", "086520", "832,000", "+6.35%", "88", ["거래량", "수급", "뉴스"]],
  ["삼성전자", "005930", "322,000", "+8.97%", "82", ["뉴스 유입", "외국인 순매수", "공시"]],
  ["한화에어로스페이스", "012450", "235,500", "+4.18%", "79", ["테마 강세", "수주 모멘텀", "긍정"]]
];

const tableRows: TableRow[] = [
  ["🥇", "에코프로", "086520", "123,400", "+8.65%", "82", "중간", "거래량 급증", "매우 긍정적"],
  ["🥈", "한미반도체", "042700", "154,600", "+6.21%", "78", "중간", "신규 공시", "긍정적"],
  ["🥉", "LS ELECTRIC", "010120", "89,100", "+4.37%", "74", "낮음", "테마 강세", "긍정적"],
  ["4", "삼성전자", "005930", "322,000", "+8.97%", "68", "낮음", "수급 개선", "보통"],
  ["5", "HD현대일렉트릭", "267260", "208,500", "+2.73%", "64", "중간", "외국인 순매수", "긍정적"]
];

const replayItems: ReplayItem[] = [
  ["에이치엘비", "2024.05.20", "+16.82%", "FDA 승인 기대감 재부각", "외국인 대량 매수 유입", "높은 시가 갭 발생"],
  ["제이엘케이", "2024.04.11", "+13.47%", "AI 의료 솔루션 수요 증가", "대형 수주 계약 체결 공시", "단기 급등 차익 매물"],
  ["한미반도체", "2024.03.28", "+9.63%", "HBM 장비 수요 확대", "1분기 실적 서프라이즈", "기관 차익 실현 가능성"]
];

const mtsUrl = (code: string) => `https://m.stock.naver.com/domestic/stock/${code}/total`;

export function LandingPage() {
  return (
    <main className="landing">
      <LandingHeader />
      <HeroSection />
      <ProblemSection />
      <BriefingSection />
      <CandidatesSection />
      <ChartReasonSection />
      <CommunitySection />
      <AlertSection />
      <ReplaySection />
      <WatchlistSection />
      <ChartAiSection />
      <FinalCtaSection />
    </main>
  );
}

function LandingHeader() {
  return (
    <header className="landing-nav">
      <Link href="/" className="landing-brand"><span><LineChart size={25} /></span>식톡</Link>
      <nav>
        <a href="#candidates">오늘의 종목</a>
        <a href="#features">기능</a>
        <a href="#replay">리플레이</a>
        <a href="#chart-ai">내 차트 분석</a>
        <a href="#guide">이용 안내</a>
      </nav>
      <Link className="landing-primary" href="/candidates">오늘의 후보 종목 보기</Link>
    </header>
  );
}

function HeroSection() {
  return (
    <section className="landing-section landing-hero" id="top">
      <div className="landing-copy">
        <h1>오늘 볼 종목과<br />그 이유를 <em>30초 안에</em><br />확인하세요.</h1>
        <p>거래량, 수급, 뉴스, 공시, 국내외 커뮤니티 반응을 AI가 한 번에 정리합니다.</p>
        <div className="landing-actions">
          <Link className="landing-primary big" href="/candidates">오늘의 후보 종목 무료로 보기 <ChevronRight size={22} /></Link>
          <Link className="landing-secondary big" href="#briefing">3분 AI 브리핑 들어보기 <CirclePlay size={22} /></Link>
        </div>
        <small><ShieldCheck size={16} /> 카드 등록 없이 시작 · 시장 탐색 정보 제공</small>
      </div>
      <div className="product-frame hero-product">
        <div className="product-tabs"><b>식톡</b><span>오늘의 종목</span><span>관심 종목</span><span>브리핑</span><span>알림</span><Search size={20} /></div>
        <div className="product-head"><h2>오늘의 후보 종목</h2><Link href="/candidates">새로고침</Link></div>
        <div className="hero-stock-grid">
          {stocks.map(([name, code, price, change, score, tags], index) => (
            <article className="hero-stock-card" key={code}>
              <b className="rank">{index + 1}</b>
              <h3>{name}<small>{code}</small></h3>
              <strong>{price}</strong>
              <p>{change} ▲</p>
              <MiniLineChart points={[8, 12, 10, 15, 13, 18, 17, 22]} />
              <div className="mini-metrics"><span>AI 종합 점수</span><b>{score}<small>/100</small></b></div>
              <div className="tag-row">{tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
              <Link href="/watchlist">+ 관심 종목 담기</Link>
            </article>
          ))}
        </div>
        <Link href="/candidates" className="wide-demo-link">더 많은 후보 종목 보기 <ChevronRight size={18} /></Link>
      </div>
      <div className="data-strip"><span>데이터 및 콘텐츠 제공</span><b>KRX</b><b>DART</b><b>연합뉴스</b><b>Investing.com</b><b>TradingView</b></div>
    </section>
  );
}

function ProblemSection() {
  const steps = [
    ["뉴스에서 종목 발견", "흥미로운 종목을 발견해도 바로 다음 단계로 넘어가기 어렵습니다."],
    ["증권 앱에서 차트 확인", "차트를 보지만 추세 외의 정보를 또 찾아야 합니다."],
    ["공시 사이트에서 사실 확인", "PDF와 공시 원문을 열어 해석해야 합니다."],
    ["커뮤니티에서 반응 검색", "다른 사람들의 의견과 분위기를 일일이 찾아봅니다."],
    ["결국 판단 보류", "정보가 흩어져 있어 확신이 서지 않습니다."]
  ];
  return (
    <section className="landing-section problem-section" id="features">
      <div className="section-title-block center">
        <span>왜 식톡인가요?</span>
        <h2>종목 하나를 보려는데 왜 <em>다섯 개의 앱</em>을 열어야 할까요?</h2>
        <p>뉴스, 차트, 공시, 커뮤니티, 알림이 따로 놀면 판단은 더 어려워집니다.</p>
      </div>
      <div className="problem-flow">
        {steps.map(([title, body], index) => (
          <article className="problem-card" key={title}>
            <b>{index + 1}</b>
            <h3>{title}</h3>
            <div className="fake-phone-card"><span /><span /><span /><strong>{index === 4 ? "아직 결정하기 어렵네요" : title}</strong><p>{body}</p></div>
          </article>
        ))}
        <article className="problem-solution">
          <h3>식톡</h3>
          <p>필요한 모든 정보를 하나의 화면에서 확인하세요.</p>
          <Link href="/candidates">더 빠르고 정확한 판단</Link>
        </article>
      </div>
      <div className="landing-note"><Sparkles size={22} /> 투자의 기회는 빠르게 오고 갑니다. 식톡은 찾는 시간을 줄이고 판단 근거를 연결합니다.</div>
    </section>
  );
}

function BriefingSection() {
  return (
    <section className="landing-section split-section briefing-landing" id="briefing">
      <div className="landing-copy">
        <span className="section-kicker">03 · AI 아침 브리핑</span>
        <h2>출근 준비를 하는 동안<br />오늘 시장은 <em>이미 정리됩니다.</em></h2>
        <p>미국 시장 요약, 오늘 일정, 장전 관심 종목을 3분 브리핑으로 확인하세요.</p>
        <div className="benefit-pills"><span><CalendarDays /> 매일 오전 8:00</span><span><CheckCircle2 /> 출석체크</span><span><Gift /> 포인트 혜택</span></div>
      </div>
      <div className="phone-demo purple-demo">
        <div className="phone-top">9:41 <b>AI 아침 브리핑</b><Bell size={20} /></div>
        <div className="audio-card"><Link href="/replay" aria-label="3분 브리핑 재생"><Play fill="white" /></Link><h3>오늘의 시장 한눈에 듣기</h3><p>3분 브리핑</p></div>
        <div className="brief-grid"><span>오늘 시장 한눈에 보기</span><span>장전 관심 종목 TOP 3</span><span>미국장 요약</span><span>오늘의 핵심 일정</span></div>
        <div className="phone-actions"><Link href="/replay">음성으로 듣기</Link><Link href="/watchlist">관심 종목에 담기</Link></div>
      </div>
    </section>
  );
}

function CandidatesSection() {
  return (
    <section className="landing-section split-section candidates-landing" id="candidates">
      <div className="landing-copy">
        <span className="section-kicker">04 · 오늘의 후보 종목</span>
        <h2>수백 개 종목 대신<br />오늘 확인할 종목부터 보여드립니다.</h2>
        <p>거래량, 뉴스, 수급, 시장 관심이 함께 변한 종목을 추려줍니다.</p>
      </div>
      <div className="table-demo">
        <div className="product-head"><h2>오늘의 후보 종목</h2><span>기준 시간 09:30</span></div>
        <div className="metric-row"><b>오늘 후보 수 <strong>28개</strong></b><b>평균 변동성 <strong>2.48%</strong></b><b>커뮤니티 과열 <strong>5개</strong></b></div>
        <div className="stock-table">
          {tableRows.map(([rank, name, code, price, change, score, risk, reason, community]) => (
            <div className="stock-table-row" key={code}>
              <b>{rank}</b>
              <span>{name}<small>{code}</small></span>
              <strong>{price}</strong>
              <em>{change}</em>
              <i>{score}</i>
              <mark>{risk}</mark>
              <span>{reason}</span>
              <span className="green-cell">{community}</span>
              <div className="stock-table-actions">
                <Link href="/watchlist">관심 담기</Link>
                <Link href={`/stocks/${code}`}>상세 보기</Link>
              </div>
            </div>
          ))}
        </div>
        <Link href="/candidates" className="wide-demo-link">더 많은 종목 보기 <ChevronRight size={18} /></Link>
      </div>
    </section>
  );
}

function ChartReasonSection() {
  const reasons = ["거래량 급증", "외국인 순매수 전환", "2차전지 테마 강세", "기관 순매수 유입", "저항선 돌파 실패"];
  return (
    <section className="landing-section split-section chart-reason-section">
      <div className="landing-copy">
        <span className="section-kicker">05 · 차트 위 원인 주석</span>
        <h2>가격이 움직인 이유를<br />차트 위에서 바로 확인하세요.</h2>
        <p>결과만 보여주는 차트가 아니라, 당시 확인할 수 있었던 근거를 함께 보여줍니다.</p>
        <div className="reason-list">{reasons.map((r, i) => <span key={r}><b>{String.fromCharCode(65 + i)}</b>{r}</span>)}</div>
      </div>
      <div className="chart-wall">
        <div className="chart-title"><Star fill="#1769ff" color="#1769ff" /> 미래에너지 <b>98,500</b><em>▲ 5.13%</em></div>
        <CandlestickChart />
        <div className="chart-panel-grid"><InfoMini title="뉴스" lines={["2차전지 시장 회복 기대감", "소재 기술 개발 본격화"]} /><InfoMini title="공시" lines={["기업설명회 개최 안내", "분기보고서"]} /><InfoMini title="수급" lines={["+125,341 외국인", "+63,217 기관"]} /><InfoMini title="커뮤니티" lines={["오늘 2차전지 왜 이렇게 좋나요?", "기관 순매수 지속 중"]} /></div>
      </div>
    </section>
  );
}

function CommunitySection() {
  return (
    <section className="landing-section community-landing">
      <div className="section-title-block center">
        <span>06 · 뉴스와 커뮤니티를 하나로</span>
        <h2>뉴스의 내용과 사람들이 받아들이는 방식은 다를 수 있습니다.</h2>
        <p>국내 커뮤니티와 Reddit·X 반응을 번역하고 요약해 하나의 흐름으로 보여드립니다.</p>
      </div>
      <div className="community-layout">
        <div className="news-list">
          <div className="landing-card-head"><h3>핵심 뉴스</h3><Link href="/stocks/086520/community">더보기 <ChevronRight size={16} /></Link></div>
          {["2분기 매출 전년比 28% 증가", "북미 시장 공략 가속", "자기주식 소각 결정", "원자재 가격 상승에 일부 제품 가격 인상 검토", "목표주가 상향"].map((n, i) => <p key={n}><b>{["09:12", "08:45", "07:30", "06:10", "05:20"][i]}</b>{n}<em>{i === 3 ? "-1.37%" : `+${(4.32 - i * 0.72).toFixed(2)}%`}</em></p>)}
          <Link className="inline-demo-action" href="/watchlist"><Bell size={18} /> 알림 설정</Link>
        </div>
        <div className="sentiment-demo">
          <h3>국내외 반응</h3>
          <div className="sentiment-metrics"><b>관심도 86</b><b>긍정도 62%</b><b>과열도 72</b><b>해외 관심도 68</b></div>
          <div className="comment-tabs"><b>국내 커뮤니티</b><span>뉴스 댓글</span><span>Reddit·X 반응</span></div>
          {["2분기 실적 시장 예상은 상회했네요.", "원전 가격도 오르는데 마진 유지될지 지켜봐야 할 듯.", "가격 인상 검토 기사 보고 실망..."].map((c, i) => <p className="comment-row" key={c}><span>{["네이버 인베스트", "디시인사이드", "MLB파크"][i]}</span>{c}<b>{["긍정", "중립", "부정"][i]}</b></p>)}
          <div className="summary-box"><b>핵심 주장 3줄 요약</b><ol><li>실적 개선 기대가 우세합니다.</li><li>원자재 가격 우려가 있습니다.</li><li>하반기 실적 지속성이 관전 포인트입니다.</li></ol></div>
        </div>
      </div>
    </section>
  );
}

function AlertSection() {
  return (
    <section className="landing-section split-section alert-landing">
      <div className="landing-copy">
        <span className="section-kicker">07 · 알림 상세</span>
        <h2>알림이 울렸다면<br /><em>이유부터 10초 안에</em> 확인하세요.</h2>
        <p>단순한 조건 충족 알림이 아니라, 알림 직전의 가격·거래량·뉴스·커뮤니티 반응을 함께 제공합니다.</p>
        <div className="notification-card"><b>식톡</b><strong>에코프로비엠</strong><span>전고점 돌파 + 거래량 급증</span><i>1</i></div>
      </div>
      <div className="phone-demo alert-phone">
        <div className="phone-top">‹ <b>에코프로비엠</b><Share2 size={20} /></div>
        <h3>249,500 <em>▲ 6.17%</em></h3>
        <div className="replay-bar"><MiniLineChart points={[10, 9, 11, 10, 13, 12, 18, 22]} /><Link href="/alerts/eco-alert" aria-label="알림 리플레이 보기"><Play fill="white" /></Link></div>
        <div className="alert-grid"><InfoMini title="알림 발생 이유" lines={["전고점 248,000원 돌파", "거래량 전일대비 342%"]} /><InfoMini title="관련 속보" lines={["양극재 출하 확대 소식", "외국인 순매수 확대"]} /><InfoMini title="커뮤니티 반응" lines={["급상승", "언급량 3.2배 증가"]} /><InfoMini title="핵심 수급 데이터" lines={["+128,456주 외국인", "+95,321주 기관"]} /></div>
        <div className="phone-actions alert-actions">
          <Link href="/watchlist">관심 종목 저장</Link>
          <a href={mtsUrl("247540")} target="_blank" rel="noreferrer">MTS 열기</a>
          <Link href="/alerts/eco-alert">더 자세히 보기</Link>
        </div>
      </div>
    </section>
  );
}

function ReplaySection() {
  return (
    <section className="landing-section replay-landing" id="replay">
      <div className="landing-copy">
        <span className="section-kicker dark-kicker">08 · 10초 / 30초 리플레이 피드</span>
        <h2>놓친 급등의 시작을<br /><em>10초로 다시 보세요.</em></h2>
        <p>과거 급등 장면을 빠르게 이해하고 현재 유사한 움직임의 종목으로 연결합니다.</p>
      </div>
      <div className="replay-feed">
        <h3>급등 리플레이 피드 <span>실시간 업데이트</span></h3>
        {replayItems.map(([name, date, change, e1, e2, risk], index) => (
          <article className="replay-demo-card" key={name}>
            <div><b>{name}</b><small>{date}</small><strong>{change}</strong><Link href="/replay">{index === 1 ? "30초" : "10초"} 리플레이</Link></div>
            <MiniLineChart points={[6, 7, 9, 11, 10, 15, 18, 22]} tone={index === 1 ? "blue" : "purple"} />
            <p>당시 왜 올랐나?</p>
            <span>핵심 근거 1 · {e1}</span><span>핵심 근거 2 · {e2}</span><em>위험 신호 · {risk}</em>
            <Link href="/candidates">현재 유사 종목 보기 <ChevronRight size={18} /></Link>
          </article>
        ))}
        <Link href="/replay" className="wide-demo-link replay-more-link">더 많은 리플레이 보기 <ChevronRight size={18} /></Link>
      </div>
    </section>
  );
}

function WatchlistSection() {
  return (
    <section className="landing-section split-section watchlist-landing">
      <div className="landing-copy">
        <span className="section-kicker">09 · 관심 종목</span>
        <h2>한 번 찾은 종목은<br /><em>AI가 계속 관찰합니다.</em></h2>
        <p>관심 종목 저장, 알림 수정, 최근 뉴스, 커뮤니티 변화까지 한 화면에서 관리하세요.</p>
        <div className="feature-stack"><span><Mic /> 음성 명령</span><span><LineChart /> 관심 변화 추적</span><span><Grid2X2 /> 카테고리 필터</span></div>
      </div>
      <div className="watchlist-demo">
        <div className="product-head"><h2>관심 종목</h2><span>총 7개 종목</span></div>
        <div className="ask-bar">
          <Link href="/watchlist" className="ask-label"><Sparkles /> AI에게 물어보기</Link>
          <input placeholder="궁금한 종목이나 시장 상황을 질문해보세요." />
          <Link href="/watchlist" className="ask-submit">질문하기</Link>
        </div>
        {["삼성전자", "LG에너지솔루션", "포스코퓨처엠"].map((name, index) => {
          const codes = ["005930", "373220", "003670"];
          return (
            <div className="watch-row" key={name}>
              <b>{name}<small>{codes[index]}</small></b>
              <strong>{["322,000원", "372,500원", "241,000원"][index]}</strong>
              <span>최근 주요 이유<br />{["HBM 수요 증가 기대감", "미국 ESS 수주 계약", "양극재 출하량 증가"][index]}</span>
              <MiniLineChart points={index === 1 ? [18, 16, 12, 14, 13, 12, 11] : [8, 11, 10, 15, 14, 19, 18]} tone={index === 1 ? "blue" : "red"} />
              <em>{index === 1 ? "OFF" : "ON"}</em>
              <div className="watch-actions">
                <Link href="/watchlist">상세 보기</Link>
                <Link href="/watchlist">알림 수정</Link>
                <a href={mtsUrl(codes[index])} target="_blank" rel="noreferrer">MTS 열기</a>
              </div>
            </div>
          );
        })}
        <Link className="wide-demo-link" href="/watchlist">+ 종목 추가하기</Link>
      </div>
    </section>
  );
}

function ChartAiSection() {
  return (
    <section className="landing-section chart-ai-landing" id="chart-ai">
      <div className="section-title-block center">
        <span>10 · 내 차트 AI 분석</span>
        <h2>이제 내가 보고 있는 차트도<br /><em>같은 방식으로 분석하세요.</em></h2>
        <p>이미지 업로드뿐 아니라, 앱 안에서 현재 보이는 차트 구간 그대로 AI 분석에 넘깁니다.</p>
      </div>
      <div className="chart-ai-flow">
        <article><b>1</b><h3>차트 이미지 업로드</h3><div className="upload-preview"><Upload /><p>JPG, PNG 최대 10MB</p></div><Link className="step-action" href="/chart-analysis"><ImageIcon size={18} /> 차트 이미지 업로드</Link></article>
        <article><b>2</b><h3>분석 항목 선택</h3><div className="check-list">{["추세 분석", "지지·저항", "거래량", "위험 구간", "뉴스 연결", "수급 연결"].map((item) => <span key={item}>{item}<CheckCircle2 size={16} /></span>)}</div><Link className="step-action" href="/chart-analysis"><CheckCircle2 size={18} /> 분석 항목 선택</Link></article>
        <article className="ai-result-card"><b>3</b><h3>AI 분석 결과 확인</h3><CandlestickChart /><div className="result-notes"><span>현재 추세</span><span>관찰 포인트</span><span>위험 신호</span><span>추가 확인 필요</span></div><Link className="step-action" href="/chart-analysis/result"><Sparkles size={18} /> AI 분석 결과 확인</Link></article>
      </div>
      <div className="landing-actions center-actions"><Link className="landing-primary big" href="/chart-analysis"><Sparkles /> 내 차트 무료 분석 <ChevronRight /></Link></div>
    </section>
  );
}

function FinalCtaSection() {
  return (
    <section className="landing-section final-cta" id="guide">
      <div className="final-inner">
        <div className="final-logo"><span><LineChart /></span>식톡</div>
        <h2>내일 아침, 무엇을 먼저 봐야 할지<br />식톡에서 <em>3분 안에</em> 정리하세요.</h2>
        <p>오늘의 후보 종목, 선정 근거, 국내외 반응과 알림을 무료로 확인할 수 있습니다.</p>
        <div className="final-panels">
          <article><h3>오늘의 후보 종목</h3><p>상승 모멘텀 · 정책/이슈 · 실적/수급</p></article>
          <article><h3>알림 리플레이</h3><p>직전 움직임과 조건 충족 이유 확인</p></article>
          <article><h3>내 차트 AI 분석</h3><p>현재 보이는 구간 그대로 분석</p></article>
        </div>
        <div className="landing-actions center-actions">
          <Link className="landing-primary big" href="/candidates"><Gift /> 오늘의 후보 종목 무료로 보기 <ChevronRight /></Link>
          <Link className="landing-secondary big glass" href="/chart-analysis"><Sparkles /> 내 차트 AI 분석해보기 <ChevronRight /></Link>
        </div>
        <small>카드 등록 없음 · 기본 기능 무료 · 알림은 사용자가 직접 설정</small>
      </div>
    </section>
  );
}

function InfoMini({ title, lines }: { title: string; lines: string[] }) {
  return <div className="info-mini"><b>{title}</b>{lines.map((line) => <span key={line}>{line}</span>)}</div>;
}
