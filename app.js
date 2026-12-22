/* AI 영수증 분석기 — Google AI Studio(Gemini API) 영수증 OCR + 지출 분석
 * 서버 없이 브라우저에서 Gemini REST API를 직접 호출합니다. */
const $ = (s) => document.querySelector(s);
const CATS = ["food", "cafe", "grocery", "transport", "shopping", "health", "culture", "living", "etc"];
const COLORS = { food: "#0f766e", cafe: "#b45309", grocery: "#2563eb", transport: "#7c3aed", shopping: "#db2777", health: "#16a34a", culture: "#ea580c", living: "#475569", etc: "#94a3b8" };
const API = "https://generativelanguage.googleapis.com/v1beta/models/";

const state = {
  lang: localStorage.getItem("era.lang") || "ko",
  key: localStorage.getItem("era.key") || "",
  model: localStorage.getItem("era.model") || "gemini-2.5-flash",
  receipts: JSON.parse(localStorage.getItem("era.receipts") || "[]"),
  filter: "all",
};
const t = (k) => I18N[state.lang][k] ?? k;
const catName = (c) => I18N[state.lang].cats[c] || c;
const save = () => localStorage.setItem("era.receipts", JSON.stringify(state.receipts));
const won = (n) => state.lang === "ko" ? Math.round(n).toLocaleString("ko-KR") + "원" : "₩" + Math.round(n).toLocaleString("en-US");
const esc = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function toast(msg) { const el = $("#toast"); el.textContent = msg; el.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove("on"), 2600); }

/* ---------- Gemini 호출 ---------- */
const RECEIPT_SCHEMA = {
  type: "OBJECT",
  properties: {
    merchant: { type: "STRING", description: "가게/상호명" },
    date: { type: "STRING", description: "YYYY-MM-DD" },
    category: { type: "STRING", enum: CATS },
    items: { type: "ARRAY", items: { type: "OBJECT", properties: { name: { type: "STRING" }, qty: { type: "NUMBER" }, price: { type: "NUMBER" } }, required: ["name", "price"] } },
    total: { type: "NUMBER", description: "최종 결제 금액(원 단위 숫자)" },
    payment: { type: "STRING", description: "카드/현금/간편결제 등" },
  },
  required: ["merchant", "date", "category", "total"],
};

async function gemini(parts, schema) {
  if (!state.key) throw new Error(t("needKey"));
  const body = { contents: [{ role: "user", parts }], generationConfig: { temperature: 0.1 } };
  if (schema) Object.assign(body.generationConfig, { responseMimeType: "application/json", responseSchema: schema });
  const r = await fetch(API + encodeURIComponent(state.model) + ":generateContent", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": state.key },
    body: JSON.stringify(body),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error?.message || r.statusText);
  const text = j.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
  return schema ? JSON.parse(text) : text;
}

const fileToB64 = (f) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(",")[1]); r.onerror = no; r.readAsDataURL(f); });

async function analyzeFile(file) {
  const row = document.createElement("div");
  row.className = "q"; row.innerHTML = `<span>${esc(file.name)}</span><i>${t("analyzing")}</i>`;
  $("#queue").prepend(row);
  try {
    const data = await fileToB64(file);
    const prompt = `이 영수증 이미지를 읽고 JSON으로 추출하세요.
- merchant: 상호명, date: YYYY-MM-DD (연도가 없으면 올해 ${new Date().getFullYear()}년)
- category: ${CATS.join(", ")} 중 하나 (food=식당, cafe=카페/베이커리, grocery=마트/편의점 장보기, transport=교통/주유/택시, shopping=의류/온라인/전자, health=병원/약국, culture=영화/공연/여가, living=공과금/통신/생활)
- items: 품목명, 수량, 금액 / total: 최종 결제 금액(숫자만) / payment: 결제수단`;
    const r = await gemini([{ inline_data: { mime_type: file.type || "image/jpeg", data } }, { text: prompt }], RECEIPT_SCHEMA);
    state.receipts.unshift({ id: crypto.randomUUID(), ...r, total: Number(r.total) || 0, source: file.name });
    save(); render();
    row.classList.add("ok"); row.querySelector("i").textContent = `${t("done")} · ${esc(r.merchant)} ${won(r.total)}`;
  } catch (e) {
    row.classList.add("err"); row.querySelector("i").textContent = `${t("fail")}: ${e.message}`;
  }
}

async function handleFiles(files) {
  if (!state.key) { toast(t("needKey")); openKey(); return; }
  for (const f of files) await analyzeFile(f); // 무료 티어 rate limit을 고려해 순차 처리
}

async function genInsight() {
  if (state.receipts.length < 2) return toast(t("need2"));
  const box = $("#insight"); box.classList.add("muted"); box.textContent = t("thinking");
  try {
    const slim = state.receipts.map(({ merchant, date, category, total }) => ({ merchant, date, category, total }));
    const text = await gemini([{ text: `당신은 개인 재무 코치입니다. 아래 영수증 데이터(JSON)를 분석해 ${t("lang")}로 답하세요.
형식: 마크다운 없이 짧은 문단 3개 — ① 소비 패턴 요약(가장 큰 카테고리, 비중 %) ② 눈에 띄는 지출/이상치 ③ 다음 달 실천 가능한 절약 팁 3가지(구체적 금액 포함).
데이터: ${JSON.stringify(slim)}` }]);
    box.classList.remove("muted"); box.innerHTML = esc(text).replace(/\n/g, "<br>");
  } catch (e) { box.textContent = `${t("fail")}: ${e.message}`; }
}

/* ---------- 차트 (의존성 없는 SVG) ---------- */
function donut(sums) {
  const total = Object.values(sums).reduce((a, b) => a + b, 0);
  if (!total) return `<p class="muted">${t("noData")}</p>`;
  const R = 70, C = 2 * Math.PI * R; let off = 0;
  const arcs = Object.entries(sums).sort((a, b) => b[1] - a[1]).map(([c, v]) => {
    const len = (v / total) * C;
    const s = `<circle r="${R}" cx="100" cy="100" fill="none" stroke="${COLORS[c]}" stroke-width="34" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" transform="rotate(-90 100 100)"/>`;
    off += len; return s;
  }).join("");
  const legend = Object.entries(sums).sort((a, b) => b[1] - a[1]).map(([c, v]) =>
    `<li><i style="background:${COLORS[c]}"></i>${catName(c)}<b>${Math.round((v / total) * 100)}%</b><span>${won(v)}</span></li>`).join("");
  return `<div class="donut"><svg viewBox="0 0 200 200">${arcs}<text x="100" y="96" text-anchor="middle" class="dl">${t("total")}</text><text x="100" y="118" text-anchor="middle" class="dv">${won(total)}</text></svg><ul class="legend">${legend}</ul></div>`;
}
function bars(byMonth) {
  const ks = Object.keys(byMonth).sort().slice(-6);
  if (!ks.length) return `<p class="muted">${t("noData")}</p>`;
  const max = Math.max(...ks.map((k) => byMonth[k]));
  return `<div class="bars">${ks.map((k) => `<div class="bar"><span class="v">${won(byMonth[k])}</span><div class="b" style="height:${Math.max(4, (byMonth[k] / max) * 100)}%"></div><span class="k">${k.slice(2).replace("-", ".")}</span></div>`).join("")}</div>`;
}

/* ---------- 렌더링 ---------- */
function render() {
  document.documentElement.lang = state.lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.innerHTML = t(el.dataset.i18n); });
  $("#langBtn").textContent = state.lang === "ko" ? "EN" : "한국어";
  const R = state.receipts;
  const sums = {}, byMonth = {};
  R.forEach((r) => { sums[r.category] = (sums[r.category] || 0) + r.total; const m = (r.date || "").slice(0, 7); if (m) byMonth[m] = (byMonth[m] || 0) + r.total; });
  const total = R.reduce((a, r) => a + r.total, 0);
  const top = Object.entries(sums).sort((a, b) => b[1] - a[1])[0];
  $("#kpis").innerHTML = [
    [t("total"), won(total)], [t("count"), R.length + (state.lang === "ko" ? "장" : "")],
    [t("avg"), won(R.length ? total / R.length : 0)], [t("top"), top ? catName(top[0]) : "-"],
  ].map(([k, v]) => `<div class="kpi"><span>${k}</span><b>${v}</b></div>`).join("");
  $("#donut").innerHTML = donut(sums);
  $("#bars").innerHTML = bars(byMonth);
  $("#catFilter").innerHTML = `<option value="all">${t("all")}</option>` + CATS.map((c) => `<option value="${c}" ${state.filter === c ? "selected" : ""}>${catName(c)}</option>`).join("");
  const rows = R.filter((r) => state.filter === "all" || r.category === state.filter);
  $("#table").innerHTML = rows.length ? `<thead><tr><th>${t("date")}</th><th>${t("merchant")}</th><th>${t("cat")}</th><th>${t("items")}</th><th class="r">${t("amount")}</th><th>${t("pay")}</th><th></th></tr></thead><tbody>` +
    rows.map((r) => `<tr><td>${esc(r.date)}</td><td><b>${esc(r.merchant)}</b></td>
      <td><select data-id="${r.id}" class="catSel" style="--c:${COLORS[r.category]}">${CATS.map((c) => `<option value="${c}" ${c === r.category ? "selected" : ""}>${catName(c)}</option>`).join("")}</select></td>
      <td class="items">${esc((r.items || []).map((i) => i.name).join(", "))}</td><td class="r">${won(r.total)}</td><td>${esc(r.payment || "")}</td>
      <td><button class="x" data-del="${r.id}" title="${t("del")}">✕</button></td></tr>`).join("") + "</tbody>"
    : `<tbody><tr><td class="muted">${t("noData")}</td></tr></tbody>`;
}

/* ---------- 내보내기 ---------- */
function download(name, text, type) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); }
function toCSV() {
  const head = ["date", "merchant", "category", "items", "total", "payment"];
  const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return "\uFEFF" + head.join(",") + "\n" + state.receipts.map((r) => [r.date, r.merchant, catName(r.category), (r.items || []).map((i) => i.name).join(" / "), r.total, r.payment].map(q).join(",")).join("\n");
}

/* ---------- 샘플 데이터 ---------- */
function demo() {
  const y = new Date().getFullYear(), m = new Date().getMonth();
  const d = (back, day) => { const dt = new Date(y, m - back, day); return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`; };
  const S = [
    ["스타벅스 강남역점", 0, 3, "cafe", [["아이스 아메리카노", 4700], ["치즈 케이크", 6900]], 11600, "카드"],
    ["이마트 성수점", 0, 5, "grocery", [["우유", 2980], ["계란 30구", 8990], ["삼겹살", 18900]], 30870, "카드"],
    ["김밥천국", 0, 8, "food", [["참치김밥", 4500], ["라면", 5000]], 9500, "간편결제"],
    ["카카오T 택시", 0, 9, "transport", [["택시 요금", 14200]], 14200, "간편결제"],
    ["올리브영", 0, 12, "health", [["선크림", 18000], ["비타민", 15900]], 33900, "카드"],
    ["CGV 용산", 1, 14, "culture", [["영화 관람권 2매", 30000], ["팝콘 콤보", 11000]], 41000, "카드"],
    ["한국전력공사", 1, 20, "living", [["전기요금", 48230]], 48230, "자동이체"],
    ["무신사", 1, 22, "shopping", [["후드티", 59000]], 59000, "카드"],
    ["교촌치킨", 1, 25, "food", [["허니콤보", 23000]], 23000, "간편결제"],
    ["GS25", 2, 2, "grocery", [["생수", 1600], ["삼각김밥", 1500], ["커피", 2500]], 5600, "카드"],
    ["SK에너지 주유소", 2, 10, "transport", [["휘발유 40L", 66800]], 66800, "카드"],
    ["블루보틀 성수", 2, 18, "cafe", [["라떼", 6800], ["스콘", 4500]], 11300, "카드"],
  ];
  state.receipts = S.map(([merchant, b, day, category, items, total, payment]) => ({ id: crypto.randomUUID(), merchant, date: d(b, day), category, items: items.map(([name, price]) => ({ name, qty: 1, price })), total, payment, source: "demo" }));
  save(); render(); toast(t("demoLoaded"));
}

/* ---------- 이벤트 ---------- */
function openKey() { $("#keyIn").value = state.key; $("#modelIn").value = state.model; $("#keyDlg").showModal(); }
$("#keyBtn").onclick = openKey;
$("#keySave").onclick = () => {
  state.key = $("#keyIn").value.trim(); state.model = $("#modelIn").value.trim() || "gemini-2.5-flash";
  localStorage.setItem("era.key", state.key); localStorage.setItem("era.model", state.model); toast(t("saved"));
};
$("#langBtn").onclick = () => { state.lang = state.lang === "ko" ? "en" : "ko"; localStorage.setItem("era.lang", state.lang); render(); };
$("#pickBtn").onclick = (e) => { e.stopPropagation(); $("#file").click(); };
$("#demoBtn").onclick = (e) => { e.stopPropagation(); demo(); };
$("#file").onchange = (e) => { handleFiles([...e.target.files]); e.target.value = ""; };
const drop = $("#drop");
drop.addEventListener("click", (e) => { if (e.target === drop || e.target.closest(".dropIn") && !e.target.closest("button")) $("#file").click(); });
["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("over"); }));
["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
drop.addEventListener("drop", (e) => handleFiles([...e.dataTransfer.files]));
$("#insightBtn").onclick = genInsight;
$("#catFilter").onchange = (e) => { state.filter = e.target.value; render(); };
$("#table").addEventListener("change", (e) => { if (e.target.classList.contains("catSel")) { const r = state.receipts.find((x) => x.id === e.target.dataset.id); r.category = e.target.value; save(); render(); } });
$("#table").addEventListener("click", (e) => { const id = e.target.dataset.del; if (id) { state.receipts = state.receipts.filter((r) => r.id !== id); save(); render(); } });
$("#csvBtn").onclick = () => download("receipts.csv", toCSV(), "text/csv");
$("#jsonBtn").onclick = () => download("receipts.json", JSON.stringify(state.receipts, null, 2), "application/json");
$("#clearBtn").onclick = () => { if (confirm(t("confirmClear"))) { state.receipts = []; save(); render(); } };

if (new URLSearchParams(location.search).has("demo") && !state.receipts.length) demo();
if (new URLSearchParams(location.search).get("lang")) state.lang = new URLSearchParams(location.search).get("lang");
render();
