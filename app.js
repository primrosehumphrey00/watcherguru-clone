/* Self-contained demo logic: no network calls, no real market data. */

const SEED = [
  { source: "Reuters", category: "Finance", headline: "Fed officials signal patience as inflation cools toward target", minutes: 2, importance: 92, sentiment: "neutral" },
  { source: "CoinDesk", category: "Crypto", headline: "Bitcoin reclaims $100K as spot ETF inflows accelerate", minutes: 5, importance: 95, sentiment: "positive" },
  { source: "Bloomberg", category: "Stocks", headline: "Tech giants lead Wall Street higher ahead of earnings wave", minutes: 9, importance: 84, sentiment: "positive" },
  { source: "AP", category: "Politics", headline: "Lawmakers advance stopgap funding bill, vote expected Thursday", minutes: 14, importance: 78, sentiment: "neutral" },
  { source: "The Verge", category: "Tech", headline: "New AI chips promise 40% faster inference at the edge", minutes: 18, importance: 71, sentiment: "positive" },
  { source: "Reuters", category: "Finance", headline: "Treasury yields slip as traders price in earlier rate cuts", minutes: 24, importance: 81, sentiment: "positive" },
  { source: "CoinDesk", category: "Crypto", headline: "Ether validators queue hits record as staking demand climbs", minutes: 31, importance: 64, sentiment: "positive" },
  { source: "CNBC", category: "Stocks", headline: "Chipmaker cuts guidance, shares slide in premarket trading", minutes: 38, importance: 76, sentiment: "negative" },
  { source: "Bloomberg", category: "Finance", headline: "Dollar softens against majors after soft jobs print", minutes: 46, importance: 69, sentiment: "neutral" },
  { source: "Reuters", category: "Politics", headline: "Trade talks resume with focus on critical mineral supply chains", minutes: 55, importance: 58, sentiment: "neutral" },
  { source: "TechCrunch", category: "Tech", headline: "Open-source model tops benchmark while running on consumer hardware", minutes: 67, importance: 61, sentiment: "positive" },
  { source: "CoinDesk", category: "Crypto", headline: "Liquidations spike as leveraged positions unwind in early trade", minutes: 82, importance: 73, sentiment: "negative" },
  { source: "WSJ", category: "Stocks", headline: "Small caps outperform as rate-cut hopes broaden", minutes: 96, importance: 55, sentiment: "positive" },
  { source: "AP", category: "Finance", headline: "Consumer confidence ticks up, spending intentions steady", minutes: 120, importance: 49, sentiment: "neutral" }
];

const STREAM = [
  { source: "Reuters", category: "Finance", headline: "Breaking: central bank holds rates, sticks to data-dependent guidance", importance: 96, sentiment: "neutral" },
  { source: "CoinDesk", category: "Crypto", headline: "Breaking: major exchange reports record daily spot volume", importance: 88, sentiment: "positive" },
  { source: "Bloomberg", category: "Stocks", headline: "Breaking: index futures jump after better-than-expected data", importance: 90, sentiment: "positive" },
  { source: "AP", category: "Politics", headline: "Breaking: committee schedules vote on spending package", importance: 72, sentiment: "neutral" },
  { source: "The Verge", category: "Tech", headline: "Breaking: chipmaker unveils next-generation accelerator", importance: 79, sentiment: "positive" },
  { source: "CNBC", category: "Stocks", headline: "Breaking: retailer warns on margins, trims full-year outlook", importance: 68, sentiment: "negative" },
  { source: "Reuters", category: "Finance", headline: "Breaking: oil prices extend gains on supply concerns", importance: 74, sentiment: "positive" },
  { source: "CoinDesk", category: "Crypto", headline: "Breaking: network upgrade goes live without incident", importance: 66, sentiment: "positive" }
];

const CALENDAR = [
  { time: "08:30", currency: "USD", title: "Nonfarm Payrolls", impact: 96, forecast: "185K", actual: "—", previous: "142K" },
  { time: "09:45", currency: "USD", title: "PMI Composite Flash", impact: 62, forecast: "53.1", actual: "—", previous: "52.7" },
  { time: "11:00", currency: "USD", title: "ISM Services PMI", impact: 84, forecast: "51.4", actual: "—", previous: "50.9" },
  { time: "13:00", currency: "EUR", title: "ECB Rate Decision", impact: 98, forecast: "3.25%", actual: "—", previous: "3.25%" },
  { time: "14:30", currency: "GBP", title: "BoE Governor Speech", impact: 57, forecast: "—", actual: "—", previous: "—" },
  { time: "16:00", currency: "USD", title: "Existing Home Sales", impact: 48, forecast: "4.12M", actual: "—", previous: "4.09M" },
  { time: "18:00", currency: "JPY", title: "BoJ Summary of Opinions", impact: 71, forecast: "—", actual: "—", previous: "—" },
  { time: "20:30", currency: "AUD", title: "Employment Change", impact: 66, forecast: "28.5K", actual: "—", previous: "24.1K" }
];

const MARKETS = [
  { symbol: "BTC", price: 100284.12, change: 2.41 },
  { symbol: "ETH", price: 3842.67, change: 1.86 },
  { symbol: "SPX", price: 5987.42, change: 0.54 },
  { symbol: "NDX", price: 21456.09, change: 0.91 },
  { symbol: "GOLD", price: 2672.31, change: -0.22 },
  { symbol: "DXY", price: 104.18, change: -0.14 },
  { symbol: "WTI", price: 71.62, change: 1.07 },
  { symbol: "SOL", price: 214.83, change: 3.12 }
];

const FOLLOWED_SOURCES = ["Reuters", "Bloomberg", "CoinDesk"];

const state = {
  category: "All",
  scope: "all",
  sort: "latest",
  query: "",
  importance: 60,
  calendarImportance: 60,
  live: true,
  seq: 0,
  news: SEED.map((item) => ({ ...item, id: ++state.seq, ts: Date.now() - item.minutes * 60000, isNew: false }))
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function timeAgo(ts) {
  const seconds = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (seconds < 60) return seconds + "s ago";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return minutes + "m ago";
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours + "h ago";
  return Math.floor(hours / 24) + "d ago";
}

function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 2600);
}

function visibleNews() {
  const query = state.query.toLowerCase().trim();
  return state.news
    .filter((item) => state.category === "All" || item.category === state.category)
    .filter((item) => state.scope === "all" || FOLLOWED_SOURCES.includes(item.source))
    .filter((item) => item.importance >= state.importance)
    .filter((item) => !query || item.headline.toLowerCase().includes(query) || item.source.toLowerCase().includes(query))
    .sort((a, b) => state.sort === "latest"
      ? b.ts - a.ts
      : b.importance - a.importance || b.ts - a.ts);
}

function renderNews() {
  const items = visibleNews();
  const list = $("#newsList");
  if (!items.length) {
    list.innerHTML = '<div class="empty-state">No headlines match these filters.<br />Try lowering the importance threshold.</div>';
  } else {
    list.innerHTML = items.map((item) => `
      <article class="news-item ${item.isNew ? "is-new" : ""}">
        <div class="news-meta">
          <span class="source">${escapeHtml(item.source)}</span>
          <span class="sep">·</span>
          <time data-ts="${item.ts}">${timeAgo(item.ts)}</time>
          <span class="tag tag-${escapeHtml(item.category)}">${escapeHtml(item.category)}</span>
        </div>
        <h3 class="headline">${escapeHtml(item.headline)}</h3>
        <div class="news-foot">
          <span class="importance-bar"><i style="width:${item.importance}%"></i></span>
          <span>Importance ${item.importance}%</span>
          <span class="sentiment ${item.sentiment}">${item.sentiment === "positive" ? "▲ Bullish" : item.sentiment === "negative" ? "▼ Bearish" : "— Neutral"}</span>
        </div>
      </article>`).join("");
  }
  $("#feedCount").textContent = `${items.length} of ${state.news.length} headlines`;
}

function updateTimes() {
  $$("#newsList time[data-ts]").forEach((el) => {
    el.textContent = timeAgo(Number(el.dataset.ts));
  });
}

function renderCalendar() {
  const events = CALENDAR.filter((event) => event.impact >= state.calendarImportance);
  const dots = (impact) => {
    const count = impact >= 80 ? 3 : impact >= 50 ? 2 : 1;
    const type = impact >= 80 ? "high" : impact >= 50 ? "medium" : "low";
    return [0, 1, 2].map((i) => `<i class="dot ${i < count ? "on " + type : ""}"></i>`).join("");
  };
  $("#calendarList").innerHTML = events.length
    ? events.map((event) => `
        <div class="cal-event">
          <span class="cal-time">${event.time}</span>
          <div class="cal-name">
            <div class="cal-title">${escapeHtml(event.title)}</div>
            <div class="cal-currency">${event.currency}</div>
            <div class="cal-values"><span>F: <b>${escapeHtml(event.forecast)}</b></span><span>A: <b class="actual">${escapeHtml(event.actual)}</b></span><span>P: <b>${escapeHtml(event.previous)}</b></span></div>
          </div>
          <div class="cal-impact" title="Impact ${event.impact}%">${dots(event.impact)}</div>
        </div>`).join("")
    : '<div class="empty-state">No events at this importance level.</div>';
}

function renderTicker() {
  const row = MARKETS.map((market) => `
    <span class="ticker-item">
      <span class="ticker-symbol">${market.symbol}</span>
      <span class="ticker-price">${market.price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
      <span class="ticker-change ${market.change >= 0 ? "up" : "down"}">${market.change >= 0 ? "▲" : "▼"} ${Math.abs(market.change).toFixed(2)}%</span>
    </span>`).join("");
  $("#tickerTrack").innerHTML = row + row;
}

function updateCountdown() {
  const remaining = Math.max(0, countdownTarget - Date.now());
  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining % 86400000) / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);
  const pad = (n) => String(n).padStart(2, "0");
  $("#countdown").textContent = `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
}

const countdownTarget = Date.now() + (37 * 60 * 60 + 1000) * 1000;

/* ---------- Live simulation ---------- */
function injectHeadline() {
  if (!state.live) return;
  const template = STREAM[Math.floor(Math.random() * STREAM.length)];
  state.news.unshift({ ...template, id: ++state.seq, ts: Date.now(), isNew: true });
  if (state.news.length > 40) state.news.pop();
  renderNews();
  toast("New headline received");
  setTimeout(() => {
    const item = state.news.find((entry) => entry.headline === template.headline && entry.isNew);
    if (item) item.isNew = false;
    renderNews();
  }, 4000);
}

function walkMarkets() {
  MARKETS.forEach((market) => {
    const drift = (Math.random() - 0.48) * 0.0012;
    market.price = Math.max(0.01, market.price * (1 + drift));
    market.change = Math.max(-9.99, Math.min(9.99, market.change + drift * 100));
  });
  renderTicker();
}

/* ---------- Wiring ---------- */
function setLive(live) {
  state.live = live;
  const button = $("#liveToggle");
  button.classList.toggle("paused", !live);
  button.setAttribute("aria-pressed", String(live));
  $("#liveLabel").textContent = live ? "Live" : "Paused";
  $("#pauseToggle").checked = !live;
  const refresh = $(".auto-refresh");
  refresh.classList.toggle("off", !live);
  refresh.lastChild.textContent = live ? "Auto-refresh on" : "Auto-refresh paused";
}

$("#categoryChips").addEventListener("click", (event) => {
  const chip = event.target.closest(".chip");
  if (!chip) return;
  state.category = chip.dataset.category;
  $$(".chip").forEach((el) => el.classList.toggle("active", el === chip));
  renderNews();
});

$$(".feed-tab").forEach((tab) => tab.addEventListener("click", () => {
  state.scope = tab.dataset.scope;
  $$(".feed-tab").forEach((el) => {
    const active = el === tab;
    el.classList.toggle("active", active);
    el.setAttribute("aria-selected", String(active));
  });
  renderNews();
}));

$$(".segment").forEach((segment) => segment.addEventListener("click", () => {
  state.sort = segment.dataset.sort;
  $$(".segment").forEach((el) => el.classList.toggle("active", el === segment));
  renderNews();
}));

$("#importanceSlider").addEventListener("input", (event) => {
  state.importance = Number(event.target.value);
  $("#importanceValue").textContent = state.importance + "%";
  renderNews();
});

$("#calendarImportanceSlider").addEventListener("input", (event) => {
  state.calendarImportance = Number(event.target.value);
  $("#calendarImportanceValue").textContent = state.calendarImportance + "%";
  renderCalendar();
});

$("#searchInput").addEventListener("input", (event) => {
  state.query = event.target.value;
  renderNews();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    $("#searchInput").focus();
  }
  if (event.key === "Escape") {
    $("#settingsPopover").hidden = true;
    $("#authModal").hidden = true;
    $("#sidebar").classList.remove("open");
  }
});

$("#liveToggle").addEventListener("click", () => setLive(!state.live));
$("#pauseToggle").addEventListener("change", (event) => setLive(!event.target.checked));
$("#compactToggle").addEventListener("change", (event) => document.body.classList.toggle("compact", event.target.checked));
$("#themeToggle").addEventListener("change", (event) => document.documentElement.dataset.theme = event.target.checked ? "light" : "dark");

$("#settingsButton").addEventListener("click", () => { $("#settingsPopover").hidden = !$("#settingsPopover").hidden; });
$("#settingsClose").addEventListener("click", () => { $("#settingsPopover").hidden = true; });
document.addEventListener("click", (event) => {
  const popover = $("#settingsPopover");
  if (!popover.hidden && !popover.contains(event.target) && !$("#settingsButton").contains(event.target)) popover.hidden = true;
});

$("#menuButton").addEventListener("click", () => $("#sidebar").classList.add("open"));
$("#sidebarClose").addEventListener("click", () => $("#sidebar").classList.remove("open"));
$("#promoClose").addEventListener("click", () => { $("#promo").hidden = true; });
$("#fullCalendar").addEventListener("click", (event) => { event.preventDefault(); toast("Full calendar view is not part of this demo"); });

$$(".nav-item").forEach((item) => item.addEventListener("click", (event) => {
  event.preventDefault();
  $$(".nav-item").forEach((el) => el.classList.toggle("active", el === item));
  const view = item.dataset.view;
  $("#pageTitle").textContent = view;
  if (view !== "News Terminal") toast(view + " view is not included in this UI clone");
}));

$$(".day").forEach((day) => day.addEventListener("click", () => {
  $$(".day").forEach((el) => el.classList.toggle("active", el === day));
  $(".calendar-header .panel-subtitle").textContent = day.textContent === "Today" ? "Today, Thu, Dec 3" : day.textContent;
}));

function openAuth(title) {
  $("#modalTitle").textContent = title;
  $("#authModal").hidden = false;
}
$$('[data-auth]').forEach((button) => button.addEventListener("click", () => openAuth(button.dataset.auth)));
$("#modalClose").addEventListener("click", () => { $("#authModal").hidden = true; });
$("#modalDemo").addEventListener("click", () => { $("#authModal").hidden = true; });
$("#authForm").addEventListener("submit", (event) => {
  event.preventDefault();
  $("#authModal").hidden = true;
  event.target.reset();
  toast("Demo only — no account was created");
});

/* ---------- Init ---------- */
renderNews();
renderCalendar();
renderTicker();
updateCountdown();
setInterval(updateTimes, 1000);
setInterval(updateCountdown, 1000);
setInterval(injectHeadline, 11000);
setInterval(walkMarkets, 4500);
