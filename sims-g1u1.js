/* 1학년 1단원 과학과 인류의 지속가능한 삶: 움직이는 모형 (2026-12-28)
   비상교육 중학교 과학 1 교과서 10~37쪽, 교사용 지도서 66~113쪽에 맞추었다.
   - 모형 이름은 모두 g1 로 시작한다 (lesson.js가 이름이 겹치면 오류로 알린다)
   - 지도서 유의점: 조작 변인·통제 변인 같은 용어는 쓰지 않고 ‘같게 할 조건 / 다르게 할 조건’이라고 한다
   - 교과서에 없는 실험 값은 화면에 ‘가상’ 또는 ‘어림값’이라고 밝힌다
   각 함수는 box 안에 모형을 만들고, task(이름)을 부르면 할 일 하나를 해낸 것으로 친다 */
import { h } from "./fb.js";
import { stage, T, rr, ln, arrow, range, INK } from "./sims.js";
const SUB = "#58547a", OK = "#0b6b33", RD = "#d93a47", BL = "#2265c9", OR = "#e07a1f", GR = "#2f9e5b", PU = "#7a5ad8";
const dot = (c, x, y, r, f, s, lw = 2) => { c.beginPath(); c.arc(x, y, Math.max(.1, r), 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
const oval = (c, x, y, a, b, f, s, rot = 0, lw = 2) => { c.beginPath(); c.ellipse(x, y, a, b, rot, 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
const poly = (c, p, f, s, lw = 2) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.lineJoin = "round"; c.stroke(); } };
const side = (box, left, right) => box.append(h("div", { class: "side" }, left, right));
const note = () => h("div", { class: "why", "aria-live": "polite" });
const btn = (t, f, cls = "tg") => h("button", { type: "button", class: cls, onclick: f }, t);
const ctl = (...a) => h("div", { class: "controls" }, ...a);
const pick = (lab, items, on, f) => { const row = ctl(lab ? h("b", { class: "qlab" }, lab) : null); items.forEach(([v, t]) => row.append(btn(t, e => { [...row.querySelectorAll("button")].forEach(b => b.classList.toggle("on", b === e.currentTarget)); f(v); }, "bin" + (v === on ? " on" : "")))); return row; };
/* 차례로 나오는 짧은 물음: [물음, 보기, 정답 번호, 풀이] */
const ask = (qs, done, say) => {
  const wrap = h("div", { class: "askbox" }); let i = 0;
  const show = () => { wrap.textContent = ""; if (i >= qs.length) { wrap.append(h("p", { class: "qlab" }, "✔ 물음에 모두 답했어요!")); return; } const [q, o, a, e] = qs[i]; let ok = false; wrap.append(pick((qs.length > 1 ? `(${i + 1}/${qs.length}) ` : "") + q, o.map((t, k) => [k, t]), -1, v => { if (ok) return; if (v === a) { ok = true; say(`<p>⭕ ${e}</p>`); i++; if (i >= qs.length) done(); setTimeout(show, 700); } else say("<p>❌ 다시 생각해 보세요.</p>"); })); };
  show(); return wrap;
};
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
const hexmix = (a, b, t) => "#" + [1, 3, 5].map(i => Math.round(mix(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), clamp(t, 0, 1))).toString(16).padStart(2, "0")).join("");
/* 그래프 축: (x0, y0)이 원점. 값 → 화면 자리 함수 두 개를 돌려준다 */
const axes = (c, x0, y0, w, hh, xl, yl, x1, x2, y2, xt = [], yt = []) => {
  const gx = v => x0 + (v - x1) / (x2 - x1) * w, gy = v => y0 - v / y2 * hh;
  xt.forEach(v => { ln(c, [[gx(v), y0], [gx(v), y0 - hh]], "rgba(0,0,0,.07)", 1); T(c, String(v), gx(v), y0 + 12, 12, SUB); });
  yt.forEach(v => { ln(c, [[x0, gy(v)], [x0 + w, gy(v)]], "rgba(0,0,0,.07)", 1); T(c, String(v), x0 - 7, gy(v), 12, SUB, "right"); });
  ln(c, [[x0, y0], [x0 + w + 6, y0]], INK, 1.5); ln(c, [[x0, y0], [x0, y0 - hh - 6]], INK, 1.5);
  T(c, xl, x0 + w, y0 + 29, 12, SUB, "right"); T(c, yl, x0 - 14, y0 - hh - 16, 12, SUB, "left"); return [gx, gy];
};
const hen = (c, x, y, sick, t, dir = 1) => {
  c.save(); c.translate(x, y); c.scale(dir, 1); const b = sick ? 0 : Math.max(0, Math.sin(t * 3 + x)) * 9;
  ln(c, sick ? [[-5, 14], [-18, 22]] : [[-5, 16], [-5, 28]], "#e79a2c", 3); ln(c, sick ? [[6, 14], [20, 22]] : [[6, 16], [6, 28]], "#e79a2c", 3);
  oval(c, 0, 4, 24, 17, sick ? "#e6e0d2" : "#fff", "#8a7a5c"); poly(c, [[-20, 0], [-36, -14], [-30, 8]], sick ? "#d8d0bf" : "#f3ead5", "#8a7a5c"); oval(c, -3, 6, 11, 7, sick ? "#d8d0bf" : "#f3ead5", "#c9bb98");
  c.translate(21, sick ? 2 : -14 + b); dot(c, 0, 0, 10, sick ? "#e6e0d2" : "#fff", "#8a7a5c"); dot(c, -3, -11, 4, RD); dot(c, 3, -12, 4, RD); poly(c, [[9, -3], [18, 0], [9, 4]], "#ffb52e");
  if (sick) { ln(c, [[1, -4], [6, 1]], INK, 2); ln(c, [[6, -4], [1, 1]], INK, 2); } else dot(c, 4, -2, 2, INK); c.restore();
};
/* 종이 헬리콥터: L 날개 길이(cm), w 날개 너비, tl 꼬리 길이, n 클립 수 */
const bag = (c, x, y, col = "#ff9ab8") => { c.beginPath(); c.arc(x, y - 10, 9, Math.PI, 0); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); poly(c, [[x - 16, y - 10], [x + 16, y - 10], [x + 20, y + 20], [x - 20, y + 20]], col, INK, 2.5); };
const sat = (c, x, y, col) => { ln(c, [[x - 24, y], [x + 24, y]], INK, 3); [-1, 1].forEach(d => { rr(c, x + d * 21 - 11, y - 8, 22, 16, 2, "#5aa9ff", INK, 2); ln(c, [[x + d * 21, y - 8], [x + d * 21, y + 8]], INK, 1); }); rr(c, x - 9, y - 11, 18, 22, 4, col, INK, 2); };
const heli = (c, x, y, L, col, spin, w = 1, tl = 1, n = 1) => {
  const s = Math.cos(spin), len = L * 6; poly(c, [[x, y], [x + len * s, y - 12], [x + len * s, y - 12 + 9 * w], [x, y + 9 * w]], col, "rgba(0,0,0,.35)", 1.5); poly(c, [[x, y], [x - len * s, y - 12], [x - len * s, y - 12 + 9 * w], [x, y + 9 * w]], hexmix(col, "#ffffff", .35), "rgba(0,0,0,.35)", 1.5);
  rr(c, x - 5, y, 10, 30 * tl, 2, col, "rgba(0,0,0,.35)", 1.5); for (let i = 0; i < n; i++) rr(c, x - 3 + (i - (n - 1) / 2) * 7, y + 30 * tl - 7, 5, 15, 2.5, null, "#6a7280", 2);
};

export const SIMS_G1U1 = {
  /* 1차시: 에이크만의 닭 실험 */
  g1hen(box, task) {
    let A = "", B = "", day = 0, run = false, ph = 0, msg = ""; const info = note(), left = h("div"), ctr = h("div"); // ph 0 설계, 1 결과, 2 나은 뒤
    const say = m => { if (m !== undefined) msg = m; info.innerHTML = `<b class="t">에이크만의 물음</b><p>“현미에 각기병을 낫게 하는 물질이 있을 것이다.”</p><p class="sm">각기병: 다리가 심하게 아프고 부어서 제대로 걸을 수 없는 병</p>${msg}`; };
    stage(left, 600, 290, (c, dt, t) => {
      if (run) { day = Math.min(30, day + dt * 12); if (day >= 30) { run = false; if (ph === 0) { ph = 1; task("split"); say("<p>백미만 먹은 닭은 각기병에 걸렸고, 현미만 먹은 닭은 <b>건강했어요</b>. 이제 병에 걸린 닭에게 현미를 줘 볼까요?</p>"); } else { ph = 2; task("heal"); say("<p>각기병에 걸린 닭이 현미를 먹고 <b>나았어요!</b> 에이크만의 예상과 같은 결과예요.</p>"); } draw(); } }
      c.fillStyle = "#eaf6ff"; c.fillRect(0, 0, 600, 290); c.fillStyle = "#cfe8b4"; c.fillRect(0, 150, 600, 140);
      [[A, 0], [B, 300]].forEach(([f, x], j) => {
        for (let i = 0; i < 7; i++) ln(c, [[x + 20 + i * 43, 60], [x + 20 + i * 43, 120]], "#c69b63", 5); ln(c, [[x + 14, 76], [x + 286, 76]], "#c69b63", 5); ln(c, [[x + 14, 104], [x + 286, 104]], "#c69b63", 5);
        const ill = f === "백미" && ph < 2 && (ph === 1 ? (run ? day < 18 : true) : day > 18);
        [[70, 170], [150, 190], [225, 165]].forEach(([a, b], i) => hen(c, x + a, b, ill, t + i, i % 2 ? -1 : 1));
        const now = ph === 1 && run && f === "백미" || ph === 2 && f === "백미" ? "현미" : f;
        rr(c, x + 105, 236, 90, 22, 8, "#a9743f", "#6f4a25", 2); if (now) for (let i = 0; i < 14; i++) oval(c, x + 114 + i * 5.6, 235 - (i % 3) * 2, 3.4, 2.2, now === "백미" ? "#fffdf6" : "#c08a4a", "rgba(0,0,0,.25)", .5, .8);
        T(c, `${j ? "나" : "가"} 무리`, x + 60, 28, 17); T(c, Math.round(day) + "일째", x + 255, 262, 14); T(c, now ? now + "만 먹이기" : "모이를 골라요", x + 185, 28, 15, now ? OR : SUB); T(c, now ? now : "", x + 150, 274, 13, SUB);
      });
      ln(c, [[300, 10], [300, 280]], "#fff", 5);
    });
    const draw = () => {
      ctr.textContent = "";
      if (ph === 0) ctr.append(pick("가 무리의 모이", [["백미", "백미"], ["현미", "현미"]], A, v => { if (!run) A = v; }), pick("나 무리의 모이", [["백미", "백미"], ["현미", "현미"]], B, v => { if (!run) B = v; }), ctl(btn("30일 동안 기르기 ▶", () => { if (run) return; if (!A || !B) return say("<p>두 무리의 모이를 모두 골라 보세요.</p>"); if (A === B) return say("<p>두 무리에 같은 모이를 주면 현미의 효과를 비교할 수 없어요. <b>모이만 다르게</b> 해 보세요.</p>"); day = 0; run = true; say("<p>건강한 닭을 두 무리로 나누고 모이만 다르게 했어요. 관찰해 볼까요?</p>"); }, "tg pri")));
      else if (ph === 1) ctr.append(ctl(btn("병에 걸린 닭에게 현미 주기 ▶", () => { if (!run) { day = 0; run = true; } }, "tg pri")));
      else ctr.append(ask([["에이크만이 ‘현미에 병을 낫게 하는 물질이 있을 것’이라고 생각한 것은?", ["문제 인식", "가설 설정", "결론 도출"], 1, "문제의 답을 미리 예상한 것이므로 <b>가설 설정</b>이에요."]], () => task("q"), say));
    };
    side(box, left, info); left.append(ctr); draw(); say();
  },

  /* 1차시: 모기는 누구를 좋아할까? (가설이 틀리면 고쳐서 다시) */
  g1mos(box, task) {
    const HY = { 과자: ["단 과자를 많이 먹어서일 것이다", "과자를 먹은 날 찼던 토시", "안 먹은 날 찼던 토시", 10, "🍪"], 숨: ["숨으로 내쉰 이산화 탄소 때문일 것이다", "이산화 탄소가 나오는 상자", "나오지 않는 상자", 17, "💨"], 땀: ["땀 냄새 때문일 것이다", "땀에 젖은 토시", "깨끗한 새 토시", 16, "💦"] };
    let hy = "", t0 = 0, run = false, miss = false, hit = false, msg = "", M = []; const res = {}, info = note(), left = h("div");
    const say = m => { if (m !== undefined) msg = m; const L = Object.keys(res); info.innerHTML = `<b class="t">캠핑장에서 지우만 모기에 물린 까닭은?</b>${hy ? `<p>내 가설: “${HY[hy][0]}.”</p><p class="sm">같게 할 조건: 상자 크기, 모기 20마리, 시간</p>` : "<p>아래에서 가설을 하나 골라 확인해 보세요.</p>"}${msg}${L.length ? `<p class="sm">시험한 가설: ${L.map(k => HY[k][4] + (res[k] ? "⭕" : "❌")).join("  ")}</p>` : ""}`; };
    stage(left, 600, 280, (c, dt, t) => {
      c.fillStyle = "#20264d"; c.fillRect(0, 0, 600, 280); for (let i = 0; i < 26; i++) dot(c, (i * 97) % 600, (i * 53) % 90, 1.2, "#cfd6ff");
      const H_ = HY[hy];
      [[40, 0], [400, 1]].forEach(([x, j]) => { rr(c, x, 90, 160, 130, 14, j ? "#d9e4f5" : "#ffe3c4", "#fff", 3); T(c, H_ ? (j ? "비교 상자" : H_[4]) : "?", x + 80, 200, j ? 15 : 26, INK); T(c, H_ ? H_[1 + j] : "상자 " + (j ? "나" : "가"), x + 80, 243, 14, "#fff"); });
      if (run) { t0 += dt; if (t0 > 4) { run = false; const ok = H_[3] > 13; res[hy] = ok; if (ok) hit = true; else miss = true; task("one"); if (Object.keys(res).length > 1 && hit && miss) task("fix"); say(ok ? `<p>${H_[3]} : ${20 - H_[3]}! 모기가 한쪽에 몰렸어요. 결과가 가설과 <b>일치</b>해요.${miss ? "" : " 다른 가설도 시험해 볼까요?"}</p>` : `<p>${H_[3]} : ${20 - H_[3]}, 거의 차이가 없어요. 결과가 가설과 <b>달라요</b>. 탐구 과정에 잘못이 없는지 살피고 <b>가설을 고쳐</b> 다시 시험해요.</p>`); } }
      M.forEach((m, i) => { const k = run ? clamp((t0 - i * .1) / 2, 0, 1) : m.go ? 1 : 0; if (k > 0) m.go = 1; const x = mix(300 + Math.sin(i * 2.1) * 45, m.x, k) + Math.sin(t * 7 + i) * 5, y = mix(60 + (i % 5) * 26, m.y, k) + Math.cos(t * 9 + i * 2) * 5; oval(c, x - 4, y - 4, 6, 2.4, "rgba(255,255,255,.7)", null, -.6); oval(c, x + 4, y - 4, 6, 2.4, "rgba(255,255,255,.7)", null, .6); oval(c, x, y, 2.6, 6, run || m.go ? "#ffd76a" : "#aab", null); });
      if (H_ && !run && M.length && M[0].go) { T(c, H_[3] + "마리", 120, 72, 22, "#ffe27a"); T(c, 20 - H_[3] + "마리", 480, 72, 22, "#ffe27a"); } T(c, "가상 실험", 300, 268, 13, "#cfd6ff");
    });
    const set = v => { if (run) return; hy = v; M = Array.from({ length: 20 }, (_, i) => { const j = (i * 7) % 20 < HY[v][3] ? 0 : 1; return { x: (j ? 400 : 40) + 22 + (i * 37) % 118, y: 106 + (i * 23) % 72, go: 0 }; }); say(""); };
    left.append(pick("가설 고르기", Object.keys(HY).map(k => [k, HY[k][4] + " " + { 과자: "단 과자", 숨: "내쉬는 숨", 땀: "땀 냄새" }[k]]), "", set), ctl(btn("모기 20마리 풀기 ▶", () => { if (run) return; if (!hy) return say("<p>먼저 가설을 골라 보세요.</p>"); set(hy); t0 = 0; run = true; }, "tg pri")));
    side(box, left, info); say();
  },

  /* 1차시: 가설 없이 오래 관찰하고 해석하기: 달 모양과 갯벌 */
  g1tide(box, task) {
    let d = 5, msg = ""; const rec = new Map(), info = note(), left = h("div"), R = n => 5.4 + 2.6 * Math.cos((n - 1) / 29.5 * 4 * Math.PI);
    const nm = n => n <= 1 || n >= 29 ? "그믐 무렵" : n < 6 ? "초승달" : n < 10 ? "상현달" : n < 14 ? "둥글어지는 달" : n < 18 ? "보름달" : n < 21 ? "기우는 달" : n < 25 ? "하현달" : "그믐달";
    const moon = (c, x, y, r, n) => { const p = ((n - 1) / 29.5) * 2 * Math.PI, k = Math.cos(p), wax = p < Math.PI; dot(c, x, y, r, "#3a4166"); c.beginPath(); c.arc(x, y, r, -Math.PI / 2, Math.PI / 2, !wax); c.ellipse(x, y, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, wax ? k > 0 : k < 0); c.fillStyle = "#ffeaa0"; c.fill(); dot(c, x, y, r, null, "rgba(255,255,255,.5)", 1.5); };
    stage(left, 600, 310, (c, dt, t) => {
      c.fillStyle = "#1d2550"; c.fillRect(0, 0, 250, 310); moon(c, 125, 62, 36, d); T(c, `음력 ${d}일`, 125, 114, 17, "#fff"); T(c, nm(d), 125, 134, 13, "#ffe9a8");
      const r = R(d), hi = 200 - r * 4, lo = 200 + r * 6; poly(c, [[0, 170], [40, 175], [250, 300], [250, 310], [0, 310]], "#8f7654"); c.fillStyle = "rgba(84,160,220,.45)"; c.fillRect(0, hi, 250, 310 - hi); poly(c, [[0, 170], [40, 175], [250, 300], [250, 310], [0, 310]], "#8f7654"); c.fillStyle = "#4b9bd8"; const sx = clamp(40 + (lo - 175) / 125 * 210, 40, 250); poly(c, [[sx, lo], [250, lo], [250, 300]], "#4b9bd8");
      ln(c, [[8, hi], [250, hi]], "#bfe4ff", 2, [6, 5]); arrow(c, 226, hi + 12, 226, lo - 14, "#ffd23f", 3); T(c, "밀물 때", 200, hi - 10, 12, "#dff1ff"); T(c, "썰물 때", 180, lo + 10, 12, "#fff"); T(c, "갯벌", 82, 232, 14, "#fff");
      c.fillStyle = "#fffdf5"; c.fillRect(250, 0, 350, 310); const [gx, gy] = axes(c, 300, 258, 280, 180, "음력 날짜(일)", "바닷물의 높이 차(m)", 1, 30, 10, [1, 8, 15, 23, 30], [0, 2, 4, 6, 8, 10]);
      [...rec.keys()].sort((a, b) => a - b).forEach((n, i, a) => { if (i) ln(c, [[gx(a[i - 1]), gy(rec.get(a[i - 1]))], [gx(n), gy(rec.get(n))]], "#9cc3ee", 2); }); rec.forEach((v, n) => dot(c, gx(n), gy(v), 5, BL, "#fff", 1.5)); [1, 8, 15, 23].forEach(n => moon(c, gx(n) + (n === 1 ? 6 : 0), 42, 9, n));
    }, { auto: 1, v: [[0, 0, 250, 310], [250, 0, 350, 310]] });
    const say = m => { if (m !== undefined) msg = m; info.innerHTML = `<b class="t">관찰 공책</b><p>날짜를 옮겨 가며 달 모양과 바닷물의 높이 차를 기록해요. <b>${rec.size}번</b> 기록했어요. (8번 넘게, 한 달에 고르게)</p>${msg}<p class="sm">어림한 모형이에요. 실제 값은 바다와 달마다 달라요.</p>`; };
    const sl = range("음력 날짜", 1, 30, 1, d, "일", v => { d = v; });
    left.append(sl, ctl(btn("오늘 관찰 기록하기 ✏️", () => { rec.set(d, R(d)); const k = [...rec.keys()], ok = rec.size >= 8 && Math.min(...k) <= 5 && Math.max(...k) >= 25 && k.some(x => x > 12 && x < 19); if (ok) task("rec"); say(ok ? "<p>자료가 충분히 모였어요. 규칙이 보이나요?</p>" : rec.size >= 8 ? "<p>월초·보름·월말도 골고루 기록해 보세요.</p>" : ""); }, "tg pri")), ask([["바닷물의 높이 차가 커서 갯벌이 가장 넓게 드러나는 때는?", ["상현달·하현달 무렵", "보름달과 그믐 무렵", "언제나 같다"], 1, "오래 <b>관찰</b>한 자료를 <b>해석</b>해서 규칙을 찾았어요. 이런 탐구에서는 가설을 먼저 세우지 않아도 돼요."]], () => task("q"), say));
    side(box, left, info); say();
  },

  /* 2차시: 종이 헬리콥터의 날개 길이 */
  g1heli(box, task) {
    const base = { 4: 0.92, 5: 1.1, 6: 1.33, 7: 1.67, 8.5: 2.18, 10: 2.41 }, off = [.0, -.07, .06], book = { 8.5: [2.24, 2.11, 2.18], 6: [1.33, 1.26, 1.39] };
    const time = (L, n, k) => (book[L] ? book[L][k] : base[L] + off[k]) * (n > 1 ? .78 : 1);
    let a = 8.5, b = 6, nb = 2, run = false, t0 = 0, rec = [], msg = "<p>파란 헬리콥터와 주황 헬리콥터의 조건을 살펴보고 날려 보세요.</p>"; const pts = new Map(), info = note(), left = h("div"), ctr = h("div"), avg = k => (rec.reduce((s, r) => s + r[k], 0) / rec.length).toFixed(2);
    const say = m => { if (m !== undefined) msg = m; info.innerHTML = `<b class="t">측정 기록</b><table class="mt"><tr><th></th><th>1회</th><th>2회</th><th>3회</th><th>평균</th></tr>${[["파랑", 0, a], ["주황", 1, b]].map(([n, k, L]) => `<tr><th>${n} ${L} cm</th>${[0, 1, 2].map(i => `<td>${rec[i] ? rec[i][k].toFixed(2) : ""}</td>`).join("")}<td><b>${rec.length === 3 ? avg(k) : ""}</b></td></tr>`).join("")}</table><p class="sm">떨어지는 데 걸린 시간(초). 6 cm와 8.5 cm는 교과서 값, 나머지는 가상 값</p>${msg}`; };
    stage(left, 600, 320, (c, dt, t) => {
      const ta = time(a, 1, rec.length % 3), tb = time(b, nb, rec.length % 3);
      if (run) { t0 += dt; if (t0 >= Math.max(ta, tb) + .3) { run = false; rec.push([ta, tb]); if (rec.length === 3) { task("drop"); if (nb === 1) { pts.set(a, +avg(0)); pts.set(b, +avg(1)); if (pts.size >= 4) task("graph"); } say(a === b ? "<p>날개 길이가 같으면 비교할 것이 없어요. 한쪽 길이를 바꿔 보세요.</p>" : nb > 1 ? "<p>⚠ 클립 수도 달라서, 날개 길이 때문인지 클립 때문인지 알 수 없어요. 그래프에 넣지 않았어요.</p>" : `<p>평균을 그래프에 찍었어요. ${pts.size < 4 ? "다른 길이로도 재어 점을 4개 넘게 모아 보세요." : "점들이 어떻게 놓였나요?"}</p>`); } else say(`<p>${rec.length}회 측정! 같은 높이에서 ${3 - rec.length}번 더 날려요.</p>`); } }
      c.fillStyle = "#eef8ff"; c.fillRect(0, 0, 320, 320); c.fillStyle = "#e3c796"; c.fillRect(0, 296, 320, 24); ln(c, [[14, 44], [306, 44]], "#9ab", 2, [6, 6]); T(c, "같은 높이에서", 160, 14, 13, SUB);
      [[92, a, ta, "#5b9bf0", 1], [228, b, tb, "#ff9a3d", nb]].forEach(([x, L, tt, col, n], i) => { const k = run || t0 ? clamp(t0 / tt, 0, 1) : 0, y = 50 + k * 205; heli(c, x, y, L, col, run && k < 1 ? t * 22 : .25, 1, 1, n); T(c, `${L} cm`, x, 309, 14); if (run || t0) T(c, Math.min(t0, tt).toFixed(2) + "초", x, 30, 15, k >= 1 ? RD : SUB); });
      c.fillStyle = "#fffdf5"; c.fillRect(320, 0, 280, 320); const [gx, gy] = axes(c, 368, 268, 205, 205, "날개 길이(cm)", "평균 시간(초)", 3, 11, 3, [4, 6, 8, 10], [0, 1, 2, 3]); const P = [...pts].sort((p, q) => p[0] - q[0]); P.forEach((p, i) => { if (i) ln(c, [[gx(P[i - 1][0]), gy(P[i - 1][1])], [gx(p[0]), gy(p[1])]], "#9cc3ee", 2.5); }); P.forEach(p => { dot(c, gx(p[0]), gy(p[1]), 6, BL, "#fff"); T(c, p[1].toFixed(2), gx(p[0]) - 4, gy(p[1]) - 14, 12, BL); });
    }, { auto: 1, v: [[0, 0, 320, 320], [320, 0, 280, 320]] });
    const reset = () => { rec = []; t0 = 0; run = false; if (a !== b && nb === 1) task("fair"); say(a !== b && nb === 1 ? "<p>⭕ 날개 길이만 다르고 나머지는 같아요. 공정한 실험이에요!</p>" : nb > 1 ? "<p>주황 헬리콥터에는 클립이 2개예요. 날개 길이의 영향을 알아보려면 어떻게 해야 할까요?</p>" : "<p>두 헬리콥터의 날개 길이가 같아요.</p>"); };
    const LS = Object.keys(base).map(Number).sort((x, y) => x - y).map(v => [v, v + ""]);
    ctr.append(pick("파랑 날개 길이(cm)", LS, a, v => { a = v; reset(); }), pick("주황 날개 길이(cm)", LS, b, v => { b = v; reset(); }), pick("주황 클립 수 (파랑은 1개)", [[1, "1개"], [2, "2개"]], nb, v => { nb = v; reset(); })); ctr.lastChild.append(btn("날리기 ▶", () => { if (run) return; if (rec.length === 3) rec = []; t0 = 0.001; run = true; }, "tg pri"));
    side(box, left, info); left.append(ctr); say();
  },

  /* 2차시: 다른 요인으로 가설 세우기 */
  g1heli2(box, task) {
    const F = { 너비: ["날개 너비", "3 cm", "4.5 cm", 1.78, 2.21, 0, "넓은"], 클립: ["클립 수", "1개", "3개", 2.18, 1.58, 1, "많은"], 꼬리: ["꼬리 길이", "6 cm", "9 cm", 2.18, 2.15, 2, "긴"] }, G = ["더 천천히 떨어진다", "더 빨리 떨어진다", "거의 차이가 없다"];
    let f = "", g = -1, run = false, t0 = 0, msg = ""; const done = new Set(), info = note(), left = h("div");
    const say = m => { if (m !== undefined) msg = m; info.innerHTML = `<b class="t">새 가설</b>${f && g >= 0 ? `<p>“${F[f][0]}만 바꾸면 종이 헬리콥터는 ${G[g].replace("떨어진다", "떨어질 것이다").replace("없다", "없을 것이다")}.”</p>` : "<p>바꿀 조건과 예상을 골라 가설을 완성해 보세요.</p>"}<p class="sm">나머지 조건과 떨어뜨리는 높이는 모두 같게 해요.</p>${msg}`; };
    stage(left, 600, 270, (c, dt, t) => {
      const x = F[f]; if (run) { t0 += dt; if (t0 > Math.max(x[3], x[4]) + .3) { run = false; done.add(f); if (done.size >= 2) task("two"); say(`<p>평균 ${x[3].toFixed(2)}초 → ${x[4].toFixed(2)}초: ${x[6]} 쪽이 ${["더 천천히 떨어졌어요", "더 빨리 떨어졌어요", "거의 같은 시간에 떨어졌어요"][x[5]]}. ${g === x[5] ? "⭕ 가설과 <b>일치</b>해요. 결론을 내릴 수 있어요." : "❗ 가설과 <b>달라요</b>. 과정을 점검한 뒤 가설을 고쳐요."}</p>`); } }
      c.fillStyle = "#eef8ff"; c.fillRect(0, 0, 600, 270); c.fillStyle = "#e3c796"; c.fillRect(0, 246, 600, 24); ln(c, [[60, 44], [540, 44]], "#9ab", 2, [6, 6]);
      [0, 1].forEach(j => { const X = j ? 420 : 180, tt = x ? x[3 + j] : 1, k = clamp(t0 / tt, 0, 1), big = j === 1; heli(c, X, 50 + k * 150, 8.5, j ? "#ff9a3d" : "#5b9bf0", run && k < 1 ? t * 22 : .25, f === "너비" && big ? 1.6 : 1, f === "꼬리" && big ? 1.5 : 1, f === "클립" && big ? 3 : 1); if (x) T(c, `${x[0]} ${x[1 + j]}`, X, 258, 14); if (t0) T(c, Math.min(t0, tt).toFixed(2) + "초", X, 24, 17, k >= 1 ? RD : SUB); }); T(c, "가상 실험", 300, 24, 13, SUB);
    });
    left.append(pick("바꿀 조건", Object.keys(F).map(k => [k, F[k][0]]), "", v => { if (!run) { f = v; t0 = 0; say(""); } }), pick("내 예상 (늘리면?)", G.map((x, i) => [i, x]), -1, v => { if (!run) { g = v; t0 = 0; say(""); } }), ctl(btn("가설 확인하기 ▶", () => { if (run) return; if (!f || g < 0) return say("<p>바꿀 조건과 예상을 모두 골라 보세요.</p>"); t0 = .001; run = true; }, "tg pri")),
      ask([["결과가 가설과 다를 때 과학자가 할 일은?", ["결과를 가설에 맞게 고친다", "과정을 점검하고 가설을 고쳐 다시 탐구한다", "탐구를 그만둔다"], 1, "결과를 고치면 조작이에요. <b>가설을 수정</b>하고 다시 탐구해요."]], () => task("q"), say));
    side(box, left, info); say();
  },

  /* 3차시: 우리 집 의문 사냥 */
  g1hunt(box, task) {
    const IT = [["🍎", "깎아 둔 사과", "왜 갈색으로 변했을까?", "갈색이 되는 것을 늦출 수는 없을까?"], ["🥔", "창가의 감자", "왜 초록색으로 변했을까?", "어두운 곳에 둔 감자는 어떨까?"], ["🥤", "얼음 담긴 컵", "컵 바깥에 물방울이 왜 생길까?", "미지근한 음료에서도 생길까?"], ["🍞", "식탁 위 식빵", "곰팡이는 어떤 곳에서 빨리 생길까?", "냉장고에 두면 얼마나 늦출 수 있을까?"], ["🍦", "녹는 아이스크림", "담요로 감싸면 더 빨리 녹을까?", "어떤 그릇에서 천천히 녹을까?"], ["📱", "휴대폰", "화면을 어둡게 하면 배터리가 오래갈까?", "영상과 음악 중 무엇이 배터리를 더 쓸까?"]];
    const seen = new Set(), info = note(); let pickd = false;
    const bs = IT.map((x, i) => h("button", { type: "button", class: "ap", onclick: () => { bs.forEach((b, k) => b.classList.toggle("on", k === i)); seen.add(i); if (seen.size >= 4) task("four"); info.innerHTML = `<b class="t">${x[0]} ${x[1]}</b><p>궁금한 점 1: ${x[2]}</p><p>궁금한 점 2: ${x[3]}</p><p class="sm">찾은 곳 ${seen.size} / 6</p>`; info.append(btn("이 의문을 탐구하고 싶어요 ★", e => { pickd = true; task("star"); e.currentTarget.classList.add("on"); e.currentTarget.textContent = "내가 고른 의문 ★"; })); } }, h("b", { style: "font-size:44px;line-height:1.2" }, x[0]), h("span", {}, x[1])));
    info.innerHTML = "<b class=\"t\">의문 사냥</b><p>집 안 물건을 눌러 숨은 의문을 찾아보세요. 4곳 넘게 살핀 뒤 가장 궁금한 것에 별을 주세요.</p>"; side(box, h("div", { class: "apps" }, bs), info);
  },

  /* 3차시: 초록 감자 실험 설계 */
  g1potato(box, task) {
    const S = { 빛: 0, 종류: 1, 온도: 1 }; let day = 0, run = false, msg = "", good = false; const info = note(), left = h("div");
    const say = m => { if (m !== undefined) msg = m; info.innerHTML = `<b class="t">가설</b><p>“감자가 빛을 받아 초록색으로 변했을 것이다.”</p>${msg}`; };
    stage(left, 600, 280, (c, dt) => {
      if (run) { day = Math.min(14, day + dt * 3.5); if (day >= 14) { run = false; if (good) { task("days"); say("<p>빛이 든 상자의 감자만 초록색으로 변했어요. 가설과 일치하네요.</p><p class='sm'>초록색으로 변하거나 싹이 난 감자에는 독성 물질이 있을 수 있으니 먹지 않아요.</p>"); } else say("<p>⚠ 빛 말고 다른 조건도 다르거나 빛이 같으면, 색이 변한 까닭이 빛 때문인지 알 수 없어요. 조건을 다시 정해 보세요.</p>"); } }
      c.fillStyle = "#eef6ff"; c.fillRect(0, 0, 600, 280); c.fillStyle = "#d9b98a"; c.fillRect(0, 236, 600, 44); dot(c, 300, 42, 22, "#ffcf3f"); for (let i = 0; i < 10; i++) { const a = i * .628; ln(c, [[300 + 28 * Math.cos(a), 42 + 28 * Math.sin(a)], [300 + 37 * Math.cos(a), 42 + 37 * Math.sin(a)]], "#ffcf3f", 3); }
      [[60, 0], [340, 1]].forEach(([x, j]) => { const lit = j === 1 || S.빛 === 1; if (lit) { c.fillStyle = "rgba(255,220,90,.3)"; c.beginPath(); c.moveTo(300, 60); c.lineTo(x + 16, 120); c.lineTo(x + 184, 120); c.fill(); }
        rr(c, x, 116, 200, 120, 6, lit ? "#e7c597" : "#8d6c45", "#6f4a25", 3); [[62, 0], [134, 1]].forEach(([dx, i]) => { const kind = j && !S.종류; const base = kind ? "#a8505c" : "#d9ab62", col = hexmix(base, "#7fae4a", lit ? day / 14 * (j && !S.온도 ? .6 : 1) : 0); oval(c, x + dx, 190 + i * 4, 34, 24, col, "rgba(0,0,0,.3)", i ? .2 : -.15); [[-10, -5], [8, 3], [14, -9]].forEach(([a, b]) => dot(c, x + dx + a, 190 + i * 4 + b, 1.8, "rgba(80,50,20,.55)")); });
        if (!lit) { rr(c, x - 8, 98, 216, 20, 5, "#a9804f", "#6f4a25", 3); } T(c, `${j ? "나" : "가"} 상자`, x + 100, 254, 15); T(c, `${lit ? "빛 있음" : "빛 없음"} · ${j && !S.온도 ? "5 ℃" : "20 ℃"}`, x + 100, 271, 13, SUB); });
      rr(c, 20, 12, 92, 28, 14, "#fff", INK, 2); T(c, `${Math.round(day)}일째`, 66, 27, 15);
    });
    const upd = () => { day = 0; run = false; good = !S.빛 && S.종류 && S.온도; if (good) task("design"); say(good ? "<p>⭕ 빛만 다르고 나머지는 같아요. 이제 결과를 기다려 볼까요?</p>" : "<p>가설을 확인하려면 무엇만 다르게 해야 할까요?</p>"); };
    const L = [[1, "같게"], [0, "다르게"]]; S.빛 = 1; S.종류 = 0;
    left.append(pick("상자에 드는 빛", L, 1, v => { S.빛 = v; upd(); }), pick("감자의 종류", L, 0, v => { S.종류 = v; upd(); }), pick("상자 안의 온도", L, 1, v => { S.온도 = v; upd(); }), ctl(btn("14일 기다리기 ▶", () => { day = 0; run = true; }, "tg pri"))); side(box, left, info); say("<p>가설을 확인하려면 무엇만 다르게 해야 할까요?</p>");
  },

  /* 3차시: 탐구 계획서 한 장 완성 */
  g1plan(box, task) {
    const P = [["탐구 문제", ["소금물에 담근 사과는 갈색으로 천천히 변할까?", "사과는 왜 맛있을까?", "세상의 모든 과일은 왜 색이 변할까?"], 0, "알아볼 내용이 분명하고 직접 해 볼 수 있어요."], ["탐구 동기", ["사과를 소금물에 담근다.", "도시락 속 사과가 갈색으로 변해 있어서 막을 방법이 궁금했다.", "결과는 사진으로 남긴다."], 1, "동기는 이 탐구를 하게 된 계기예요."], ["가설", ["사과의 색을 관찰한다.", "사과와 소금을 준비한다.", "소금물에 담근 사과는 갈색으로 더 천천히 변할 것이다."], 2, "문제의 답을 미리 예상한 문장이에요."], ["다르게 할 조건", ["담그는 물 (소금물 / 맹물)", "사과의 종류", "사과 조각의 크기"], 0, "가설에서 알아보려는 한 가지만 다르게 해요."], ["같게 할 조건", ["소금의 유무", "사과의 종류와 크기, 담그는 시간, 놓아두는 장소", "사과의 색 변화"], 1, "알아보려는 것 말고는 모두 같게 해요."], ["주의 및 안전", ["빨리 끝낸 모둠이 이긴다.", "결과가 예상과 다르면 고쳐 적는다.", "칼은 선생님과 함께 쓰고, 실험한 사과는 먹지 않는다."], 2, "안전을 미리 살펴야 좋은 계획이에요."]];
    let i = 0; const paper = h("div", { class: "concept", style: "background:#fffef2;border:3px solid #ffe48a;text-align:left;margin:0" }), info = note(), q = h("div"), say = m => { info.innerHTML = `<b class="t">계획서 도우미</b>${m}`; };
    const draw = () => { paper.innerHTML = `<b>탐구 계획서: 도시락 속 사과를 지켜라! 🍎</b>` + P.map((x, k) => `<p style="margin:5px 0"><b>${x[0]}</b>: ${k < i ? x[1][x[2]] : k === i ? "<span style='color:#e0366b'>✏️ 지금 채울 칸</span>" : "……"}</p>`).join(""); q.textContent = ""; if (i < P.length) { const x = P[i]; q.append(pick(`‘${x[0]}’에 들어갈 문장은?`, x[1].map((t, k) => [k, t]), -1, v => { if (v === x[2]) { say(`<p>⭕ ${x[3]}</p>`); i++; if (i === 3) task("half"); if (i === P.length) task("all"); draw(); } else say("<p>❌ 그 문장은 다른 칸에 어울려요. 다시 골라 보세요.</p>"); })); } else say("<p>🎉 계획서 완성! 이대로 따라 하면 누구나 똑같이 실험할 수 있어요.</p>"); };
    say("<p>빈칸에 알맞은 문장을 골라 계획서를 완성해 보세요.</p>"); draw(); side(box, paper, h("div", {}, info, q));
  },

  /* 4차시: 전화기에서 스마트폰까지 */
  g1phone(box, task) {
    const Y = [[1876, "전화기", "벨이 전화기 특허를 받았어요. 선으로 이어진 곳에서만 목소리를 주고받아요.", ["목소리"]], [1982, "무선 호출기(삐삐)", "우리나라에서 무선 호출 서비스가 시작됐어요. 1990년대에는 숫자 암호가 유행했어요.", ["숫자"]], [1988, "휴대 전화", "우리나라에서 휴대 전화 서비스가 시작됐어요. 걸어 다니면서 통화해요. 처음에는 벽돌만큼 컸어요.", ["목소리", "이동 중"]], [1996, "문자가 되는 휴대 전화", "디지털 방식 휴대 전화가 보급되며 문자도 주고받게 됐어요.", ["목소리", "이동 중", "문자"]], [2009, "스마트폰", "우리나라에 스마트폰이 널리 퍼지기 시작했어요. 전화기 속에 컴퓨터가 들어왔어요.", ["목소리", "이동 중", "문자", "사진", "영상 통화", "길 찾기"]]];
    const ALL = ["목소리", "숫자", "이동 중", "문자", "사진", "영상 통화", "길 찾기"]; let k = 0; const seen = new Set([0]), info = note(), left = h("div");
    const draw1 = (c, x, y, i, t) => { if (i === 0) { rr(c, x - 34, y - 60, 68, 130, 8, "#8a5a34", INK, 3); dot(c, x - 13, y - 36, 8, "#e6c15a", INK); dot(c, x + 13, y - 36, 8, "#e6c15a", INK); poly(c, [[x - 10, y - 4], [x + 10, y - 4], [x + 18, y + 16], [x - 18, y + 16]], "#333"); ln(c, [[x + 34, y - 6], [x + 58, y + 40], [x + 40, y + 66]], "#333", 3); rr(c, x + 46, y - 26, 16, 40, 6, "#333"); } else if (i === 1) { rr(c, x - 56, y - 28, 112, 62, 12, "#3b3f58", INK, 3); rr(c, x - 42, y - 16, 84, 26, 4, "#b7d9a8", "#222", 2); T(c, "8282", x, y - 3, 20, "#1c3016"); dot(c, x + 40, y + 22, 4, Math.sin(t * 6) > 0 ? RD : "#733"); } else { const w = [46, 40, 62][i - 2], H_ = [120, 96, 124][i - 2]; if (i < 4) ln(c, [[x + w / 2 - 8, y - H_ / 2], [x + w / 2 - 8, y - H_ / 2 - 30]], INK, 6); rr(c, x - w / 2, y - H_ / 2, w, H_, i === 4 ? 10 : 6, i === 4 ? "#1d2233" : "#6c7080", INK, 3); if (i === 4) { rr(c, x - 26, y - 52, 52, 104, 5, "#d8efff"); ["📷", "🗺", "💬", "🎵", "📹", "🎮"].forEach((e, n) => T(c, e, x - 13 + n % 2 * 26, y - 32 + (n >> 1) * 30, 17)); } else { rr(c, x - w / 2 + 6, y - H_ / 2 + 10, w - 12, 22, 3, "#b7d9a8"); if (i === 3) T(c, "안녕", x, y - H_ / 2 + 21, 12, "#1c3016"); for (let n = 0; n < 9; n++) rr(c, x - 14 + n % 3 * 11, y - 4 + (n / 3 | 0) * 12, 7, 7, 2, "#e9ebf2"); } } };
    stage(left, 600, 270, (c, dt, t) => { c.fillStyle = "#fff6e0"; c.fillRect(0, 0, 600, 270); rr(c, 20, 20, 210, 200, 18, "#fff", "#ffe08a", 3); draw1(c, 125, 122, k, t); T(c, Y[k][0] + "년", 125, 244, 22, OR); T(c, "할 수 있는 일", 420, 34, 16); ALL.forEach((a, i) => { const on = Y[k][3].includes(a), x = 260 + i % 2 * 165, y = 56 + (i >> 1) * 50; rr(c, x, y, 154, 40, 12, on ? "#d3f5d5" : "#f1eff8", on ? GR : "#d8d4e8", 2); T(c, (on ? "✔ " : "") + (a === "이동 중" ? "이동하며 쓰기" : a), x + 77, y + 21, 15, on ? OK : "#a5a1ba"); }); }, { auto: 1, v: [[10, 10, 230, 250], [250, 14, 340, 246]] });
    const say = () => { info.innerHTML = `<b class="t">${Y[k][1]}</b><p>${Y[k][2]}</p><p class="sm">살펴본 시대 ${seen.size} / 5</p>`; };
    left.append(pick("", Y.map((y, i) => [i, y[0] + "년"]), 0, v => { k = v; seen.add(v); if (seen.size === 5) task("all"); say(); }), ask([["전화기가 스마트폰이 되기까지 필요했던 것은?", ["우연히 떠오른 생각 하나", "소리·자석·전기의 원리와 정보 통신 기술의 발달", "더 큰 전화기"], 1, "여러 과학 원리와 기술이 <b>쌓이고 이어져</b> 지금의 스마트폰이 됐어요."]], () => task("q"), m => { info.innerHTML = `<b class="t">${Y[k][1]}</b>${m}`; }));
    side(box, left, info); say();
  },

  /* 4차시: 태양 중심설 · 암모니아 생산 · 전동기 */
  g1cases(box, task) {
    let k = "태양", on = false, gr = 0, an = 0, th = 0; const info = note(), left = h("div"), ctr = h("div"), seen = new Set();
    const C = { 태양: ["과학 원리 발견: 태양 중심설", ["지구를 가운데에", "태양을 가운데에"], "사람들은 오랫동안 지구가 우주의 중심이라고 믿었어요.", "지구가 태양 둘레를 돈다는 태양 중심설은 인류의 <b>생각을 바꾸는</b> 계기가 됐어요."], 비료: ["기술 발달: 암모니아 생산", ["비료 없이", "질소 비료 주기"], "인구는 늘어나는데 곡식이 모자랐어요.", "질소와 수소로 암모니아를 만드는 기술 덕분에 질소 비료가 나왔고, <b>식량 부족</b> 문제를 이겨 내는 데 큰 도움이 됐어요."], 전동기: ["기기 발명: 전동기", ["스위치 끄기", "스위치 켜기"], "빨래도 바람도 모두 사람 힘으로 했어요.", "전기 에너지를 회전하는 운동으로 바꾸는 전동기는 선풍기, 세탁기, 전기 자동차까지 <b>생활과 산업</b>을 바꿨어요."] };
    stage(left, 600, 270, (c, dt, t) => {
      if (k === "태양") { c.fillStyle = "#161b3d"; c.fillRect(0, 0, 600, 270); for (let i = 0; i < 40; i++) dot(c, (i * 137) % 600, (i * 71) % 270, 1.1, "#aab4e8"); th += dt * .7; const O = [[70, 1.6, "#d9c7a0", "금성"], [125, 1, on ? "#5aa9ff" : "#ffcf3f", on ? "지구" : "태양"], [185, .6, "#ff8a5c", "화성"]]; O.forEach(([r]) => oval(c, 300, 135, r * 1.4, r * .62, null, "rgba(255,255,255,.25)", 0, 1.5)); dot(c, 300, 135, on ? 24 : 15, on ? "#ffcf3f" : "#5aa9ff"); T(c, on ? "태양" : "지구", 300, on ? 172 : 164, 14, "#fff"); O.forEach(([r, s, f, n], i) => { const a = th * s + i * 2, x = 300 + r * 1.4 * Math.cos(a), y = 135 + r * .62 * Math.sin(a); dot(c, x, y, n === "태양" ? 17 : 9, f); T(c, n, x, y - (n === "태양" ? 27 : 18), 12, "#fff"); }); }
      else if (k === "비료") { gr = Math.min(1, gr + dt * .6); c.fillStyle = "#dff1ff"; c.fillRect(0, 0, 600, 270); c.fillStyle = "#a87a4c"; c.fillRect(0, 205, 600, 65); const H_ = on ? 105 : 50; for (let i = 0; i < 26; i++) { const x = 24 + i * 22, y = 205 - H_ * gr * (.88 + (i * 7 % 5) * .05), sw = Math.sin(t * 2 + i) * 3; ln(c, [[x, 206], [x + sw, y]], on ? "#6aa53a" : "#b8a94c", 3); if (gr > .6) for (let j = 0; j < (on ? 6 : 3); j++) oval(c, x + sw + (j % 2 ? 4 : -4), y + j * 5, 3.4, 4.6, "#eebd45"); } T(c, on ? "질소 비료를 준 밭" : "비료 없이 키운 밭", 300, 28, 17); T(c, "그림은 크기를 어림한 모형", 300, 250, 12, "#fff"); }
      else { if (on) an += dt * 12; c.fillStyle = "#f4f0ff"; c.fillRect(0, 0, 600, 270); [[120, "선풍기"], [300, "세탁기"], [480, "전기 자동차"]].forEach(([x, n], i) => { T(c, n, x, 246, 15); if (i === 0) { ln(c, [[x, 120], [x, 212]], "#88a", 8); ln(c, [[x - 34, 214], [x + 34, 214]], "#88a", 8); dot(c, x, 100, 58, "#fff", "#88a", 4); for (let j = 0; j < 4; j++) oval(c, x + 26 * Math.cos(an + j * 1.57), 100 + 26 * Math.sin(an + j * 1.57), 25, 11, "#8ec9ff", null, an + j * 1.57); dot(c, x, 100, 9, "#557"); } else if (i === 1) { rr(c, x - 56, 60, 112, 150, 12, "#fff", "#88a", 4); dot(c, x, 145, 42, "#cfe8ff", "#88a", 5); for (let j = 0; j < 5; j++) dot(c, x + 24 * Math.cos(an * .6 + j * 1.25), 145 + 24 * Math.sin(an * .6 + j * 1.25), 9, ["#ff8fb1", "#ffd23f", "#7fb2ff", "#4fd6be", "#ff9a3d"][j]); } else { const b = on ? Math.sin(t * 20) * 1 : 0; rr(c, x - 72, 140 + b, 144, 44, 14, "#4fd6be", INK, 3); poly(c, [[x - 44, 141 + b], [x - 26, 106 + b], [x + 26, 106 + b], [x + 48, 141 + b]], "#d8f3ff", INK, 3); [x - 42, x + 42].forEach(w => { dot(c, w, 188, 18, "#333"); ln(c, [[w - 11 * Math.cos(an), 188 - 11 * Math.sin(an)], [w + 11 * Math.cos(an), 188 + 11 * Math.sin(an)]], "#fff", 3); }); if (on) for (let j = 0; j < 3; j++) ln(c, [[x - 88 - j * 7, 140 + j * 16], [x - 106 - j * 7, 140 + j * 16]], "#9a96b8", 3); } }); }
    });
    const say = m => { const x = C[k]; info.innerHTML = `<b class="t">${x[0]}</b><p>${on ? x[3] : x[2]}</p>${m || `<p class="sm">살펴본 사례 ${seen.size} / 3</p>`}`; };
    const draw = () => { ctr.textContent = ""; ctr.append(pick("", C[k][1].map((t, i) => [i, t]), on ? 1 : 0, v => { on = !!v; gr = 0; if (on) { seen.add(k); if (seen.size === 3) task("three"); } say(); })); };
    left.append(pick("사례", Object.keys(C).map(x => [x, { 태양: "태양 중심설", 비료: "암모니아 생산", 전동기: "전동기" }[x]]), k, v => { k = v; on = false; gr = 0; draw(); say(); }), ctr, ask([["식량 부족 문제를 푸는 데 가장 직접 도움을 준 것은?", ["태양 중심설", "전동기", "암모니아 생산"], 2, "암모니아로 질소 비료를 만들어 곡식을 더 많이 거뒀어요."], ["인류의 우주에 대한 생각을 바꾼 것은?", ["태양 중심설", "암모니아 생산", "전동기"], 0, "과학은 생활뿐 아니라 <b>사고방식</b>도 바꿨어요."]], () => task("q"), say));
    side(box, left, info); draw(); say();
  },

  /* 4차시: 인공위성으로 친구 찾기 (GPS) */
  g1gps(box, task) {
    const S = [[60, 40], [540, 250], [300, 20]], P = [330, 210], D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const N = [["떡볶이집", [368, 123]], ["학교", [265, 284 - 6]], ["도서관", P], ["영화관", [433, 65]], ["놀이터", [120, 190]]], on = [0, 0, 0]; let ping = 0, msg = ""; const info = note(), left = h("div");
    const n = () => on.reduce((a, b) => a + b, 0), say = m => { if (m !== undefined) msg = m; info.innerHTML = `<b class="t">친구는 어디에?</b><p>인공위성 하나는 “친구까지의 <b>거리</b>”만 알려 줘요. 원 위 어딘가에 있다는 뜻이에요.</p>${msg}`; };
    stage(left, 600, 300, (c, dt, t) => {
      ping += dt; c.fillStyle = "#eaf7e4"; c.fillRect(0, 0, 600, 300); [[0, 150, 600, 150], [200, 0, 200, 300], [470, 0, 470, 300]].forEach(([a, b, d, e]) => ln(c, [[a, b], [d, e]], "#fff", 14)); 
      S.forEach((s, i) => { if (on[i]) { c.save(); c.beginPath(); c.rect(0, 0, 600, 300); c.clip(); dot(c, s[0], s[1], D(s, P), null, [RD, BL, PU][i], 4); const r = (ping * 120) % D(s, P); c.globalAlpha = .35; dot(c, s[0], s[1], r, null, [RD, BL, PU][i], 2); c.restore(); } });
      N.forEach(([nm, p]) => { const out = S.some((s, i) => on[i] && Math.abs(D(s, p) - D(s, P)) > 9); c.save(); c.globalAlpha = out ? .28 : 1; dot(c, p[0], p[1], 9, out ? "#99a" : "#ffb300", INK); T(c, nm, p[0], p[1] + (p[1] > 260 ? -20 : 20), 14); c.restore(); });
      S.forEach((s, i) => { sat(c, s[0], s[1], [RD, BL, PU][i]); T(c, `위성 ${i + 1}`, s[0], s[1] + 25, 13, [RD, BL, PU][i]); });
    });
    const bs = [0, 1, 2].map(i => btn(`위성 ${i + 1} 신호 받기`, () => { on[i] = 1; bs[i].classList.add("on"); if (n() === 3) task("three"); say([`<p>신호 1개: 아직 여러 곳이 원 위에 있어요.</p>`, `<p>신호 2개: 후보가 두 곳으로 줄었어요!</p>`, `<p>신호 3개: 세 원이 만나는 곳은 <b>한 곳</b>이에요.</p>`][n() - 1]); }));
    left.append(ctl(...bs), ask([["친구가 있는 곳은?", N.map(x => x[0]), 2, "찾았다! 실제 GPS는 위성을 4개 넘게 써서 더 정확하게 위치를 계산해요."]], () => task("find"), m => say(m))); side(box, left, info); say();
  },

  /* 5차시: 인공지능 가르치기 (가까운 예시 찾기) */
  g1ai(box, task) {
    const mk = (L, w, col, r) => ({ L, w, col, r }), TR = [mk(24, 15, "#f2b56b", 0), mk(28, 17, "#9aa0ad", 0), mk(74, 13, "#ffffff", 1), mk(22, 18, "#ffffff", 0), mk(66, 14, "#c79a6b", 1), mk(58, 12, "#9aa0ad", 1), mk(32, 16, "#4b4f5c", 0), mk(80, 15, "#f6dfc8", 1)], TE = [mk(26, 16, "#c79a6b", 0), mk(70, 13, "#9aa0ad", 1), mk(30, 15, "#ffffff", 0), mk(62, 14, "#f2b56b", 1), mk(20, 17, "#4b4f5c", 0), mk(76, 12, "#ffffff", 1)];
    const lab = []; let res = null, msg = "", first = false; const info = note(), left = h("div"), ctr = h("div");
    const face = (c, x, y, a, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); [-1, 1].forEach(d => { if (a.r) { oval(c, d * 14, -22 - a.L / 2, a.w * .62, a.L / 2 + 6, a.col, INK, d * .12); oval(c, d * 14, -22 - a.L / 2, a.w * .3, a.L / 2 - 4, "#ffc2cf", null, d * .12); } else { poly(c, [[d * 6, -24], [d * 30, -8], [d * 27, -20 - a.L]], a.col, INK); } }); dot(c, 0, 0, 32, a.col, INK); const e = a.col === "#4b4f5c" ? "#ffe27a" : INK; dot(c, -12, -4, 4, e); dot(c, 12, -4, 4, e); poly(c, [[-4, 6], [4, 6], [0, 11]], "#ff8fa3"); if (a.r) rr(c, -5, 14, 10, 9, 2, "#fff", INK, 1.5); else [-1, 1].forEach(d => { ln(c, [[d * 14, 8], [d * 40, 4]], e, 1.5); ln(c, [[d * 14, 12], [d * 40, 14]], e, 1.5); }); c.restore(); };
    const guess = a => { let b = null; lab.forEach((l, i) => { const d = Math.hypot(TR[i].L - a.L, (TR[i].w - a.w) * 2); if (!b || d < b[0]) b = [d, l]; }); return b[1]; };
    const say = m => { if (m !== undefined) msg = m; info.innerHTML = `<b class="t">인공지능 선생님이 되어 보자</b><p>사진을 보고 정답을 알려 주면 인공지능이 배워요. 가르친 예시: <b>${lab.length}개</b></p>${msg}`; };
    stage(left, 600, 290, c => {
      c.fillStyle = "#f3f6ff"; c.fillRect(0, 0, 600, 290); T(c, "가르칠 사진", 110, 20, 15); rr(c, 20, 36, 180, 170, 16, "#fff", "#c9d4f5", 3); if (lab.length < 8) face(c, 110, 150, TR[lab.length]); else T(c, "모두 가르쳤어요!", 110, 120, 16, OK); lab.forEach((l, i) => T(c, l ? "🐰" : "🐱", 32 + i * 22, 236, 18)); T(c, "내가 붙인 이름", 110, 266, 12, SUB);
      T(c, "시험: 처음 보는 사진 6장", 410, 20, 15); TE.forEach((a, i) => { const x = 280 + i % 3 * 130, y = 98 + (i / 3 | 0) * 128; rr(c, x - 58, y - 64, 116, 120, 12, res ? (res[i] === a.r ? "#dff7e3" : "#ffe1df") : "#fff", "#c9d4f5", 2); face(c, x, y + 14, a, .54); if (res) T(c, (res[i] ? "토끼" : "고양이") + (res[i] === a.r ? " ⭕" : " ❌"), x, y + 45, 14); });
    }, { auto: 1, v: [[0, 0, 220, 290], [210, 0, 390, 290]] });
    const teach = l => { if (lab.length < 8) { lab.push(l); res = null; say(""); } };
    ctr.append(ctl(btn("🐱 고양이야", () => teach(0)), btn("🐰 토끼야", () => teach(1)), btn("인공지능 시험 보기 ▶", () => { if (!lab.length) return say("<p>먼저 사진에 이름을 붙여 가르쳐 주세요.</p>"); res = TE.map(guess); const g = res.filter((v, i) => v === TE[i].r).length, wr = lab.some((l, i) => l !== TR[i].r); if (lab.length <= 3) { first = true; task("few"); } if (lab.length === 8) task("many"); say(`<p>6장 가운데 <b>${g}장</b> 정답!</p>${wr ? "<p>잘못 붙인 이름이 있네요. 인공지능은 <b>틀린 것도 그대로</b> 배워요.</p>" : lab.length < 8 ? "<p>본 적 없는 동물은 알 수가 없어요. 예시를 더 가르쳐 볼까요?</p>" : "<p>다양한 예시로 배우니 처음 보는 사진도 잘 맞혀요.</p>"}`); }, "tg pri"), btn("처음부터", () => { lab.length = 0; res = null; say("<p>이번에는 이름을 다르게 붙이거나 조금만 가르쳐 보세요.</p>"); })));
    left.append(ctr, ask([["인공지능이 더 잘 맞히게 하려면?", ["정확하고 다양한 자료로 가르친다", "한 가지 사진만 계속 보여 준다", "이름을 아무렇게나 붙인다"], 0, "사람의 <b>학습 능력</b>이 필요한 일을 기계가 하게 하는 기술이 <b>인공지능</b>이에요. 무엇을 배웠는지가 중요해요."]], () => task("q"), say)); side(box, left, info); say("<p>2개만 가르치고 시험해 본 뒤, 8개를 모두 가르치고 다시 시험해 보세요.</p>");
  },

  /* 5차시: 첨단 과학기술 네 가지 */
  g1tech(box, task) {
    const K = [["인공지능 로봇", "센서로 알아낸 정보로 상황에 맞는 행동을 스스로 배우거나 실행해요.", "🍛 급식을 나르는 로봇, 반려 로봇"], ["나노 백신", "백신을 나노 크기의 아주 작은 입자에 넣어 몸에 더 효과적으로 작용하게 해요. 1 nm는 10억분의 1 m예요.", "💉 감염병을 막는 백신"], ["양자 컴퓨터", "양자의 특성을 이용한 컴퓨터예요. 복잡한 암호도 아주 빨리 풀 것으로 기대돼요.", "🔐 암호, 새로운 약 연구"], ["자율주행 자동차", "인공지능이 주변 상황을 살펴 운전자가 조작하지 않아도 스스로 달려요.", "🚌 자율주행 버스, 배달 차"]];
    let k = 0; const seen = new Set([0]), info = note(), left = h("div");
    stage(left, 600, 250, (c, dt, t) => {
      if (k === 0) { c.fillStyle = "#fff4e2"; c.fillRect(0, 0, 600, 250); c.fillStyle = "#e9d2ab"; c.fillRect(0, 205, 600, 45); const p = (t * 70) % 760, stop = p > 250 && p < 330, x = stop ? 210 : p > 330 ? p - 120 : p - 40; [360].forEach(q => T(c, "🧍", q, 170, 60)); rr(c, x - 34, 90, 68, 96, 14, "#7fb2ff", INK, 3); rr(c, x - 24, 100, 48, 28, 8, "#1d2233"); dot(c, x - 10, 114, 4, "#8ff"); dot(c, x + 10, 114, 4, "#8ff"); rr(c, x - 44, 138, 88, 8, 3, "#fff", INK, 2); T(c, "🍛", x, 128 + 6, 24); dot(c, x - 20, 194, 10, "#333"); dot(c, x + 20, 194, 10, "#333"); for (let i = 1; i < 4; i++) { c.beginPath(); c.arc(x + 34, 114, i * 14, -.6, .6); c.strokeStyle = stop ? RD : "#5aa9ff"; c.lineWidth = 3; c.stroke(); } T(c, stop ? "앞에 사람! 잠깐 멈춤" : "센서로 앞을 살피는 중", x < 120 ? 160 : Math.min(x, 460), 50, 16, stop ? RD : SUB); }
      else if (k === 1) { c.fillStyle = "#ffecef"; c.fillRect(0, 0, 600, 250); for (let i = 0; i < 9; i++) { const x = (i * 83 + t * 26) % 660 - 30, y = 60 + (i * 47) % 140; dot(c, x, y, 17, "#fff", PU, 3); for (let j = 0; j < 8; j++) dot(c, x + 17 * Math.cos(j * .785 + t), y + 17 * Math.sin(j * .785 + t), 3, PU); T(c, "💊", x, y, 14); } T(c, "입자 속에 담긴 백신이 몸속을 이동해요", 300, 26, 16); T(c, "머리카락 굵기는 약 80,000 nm", 300, 230, 14, SUB); }
      else if (k === 2) { c.fillStyle = "#12163a"; c.fillRect(0, 0, 600, 250); T(c, "보통 컴퓨터", 150, 28, 16, "#fff"); T(c, "양자 컴퓨터(기대)", 450, 28, 16, "#ffe27a"); const n = Math.floor(t * 2) % 16; for (let i = 0; i < 16; i++) { const x = 90 + i % 4 * 40, y = 66 + (i >> 2) * 40; rr(c, x - 15, y - 15, 30, 30, 5, i === n ? "#7fb2ff" : "#2b3266", "#5a63a8", 1.5); const X = x + 300, g = .5 + .5 * Math.sin(t * 5 + i); rr(c, X - 15, y - 15, 30, 30, 5, hexmix("#2b3266", "#ffd23f", g), "#5a63a8", 1.5); } T(c, "하나씩 차례로 확인", 150, 230, 14, "#cfd6ff"); T(c, "여러 경우를 한꺼번에 다룸", 450, 230, 14, "#cfd6ff"); }
      else { c.fillStyle = "#dff1ff"; c.fillRect(0, 0, 600, 250); c.fillStyle = "#5c6070"; c.fillRect(0, 150, 600, 80); for (let i = 0; i < 9; i++) c.fillStyle = "#fff", c.fillRect(((i * 80 - t * 120) % 720 + 720) % 720 - 60, 187, 40, 5); const x = 220; poly(c, [[x + 60, 170], [560, 120], [560, 226]], "rgba(90,170,255,.25)"); rr(c, x - 62, 140, 124, 42, 14, "#ff8a5c", INK, 3); poly(c, [[x - 40, 141], [x - 24, 110], [x + 22, 110], [x + 42, 141]], "#d8f3ff", INK, 3); dot(c, x - 34, 186, 15, "#222"); dot(c, x + 34, 186, 15, "#222"); rr(c, x - 10, 98, 20, 12, 3, "#333"); T(c, "🚶", 470, 160, 40); rr(c, 446, 126, 48, 68, 4, null, RD, 3); T(c, "사람 감지", 470, 108, 15, RD); T(c, "카메라와 센서로 주변을 살펴요", 300, 28, 16); }
    });
    const say = m => { const x = K[k]; info.innerHTML = `<b class="t">${x[0]}</b><p>${x[1]}</p><p>${x[2]}</p>${m || `<p class="sm">살펴본 기술 ${seen.size} / 4</p>`}`; };
    left.append(pick("", K.map((x, i) => [i, x[0]]), 0, v => { k = v; seen.add(v); if (seen.size === 4) task("four"); say(); }), ask([["10억분의 1 m쯤 되는 아주 작은 크기를 이용한 기술은?", ["양자 컴퓨터", "나노 백신", "자율주행 자동차"], 1, "나노는 10억분의 1을 뜻해요."], ["인공지능이 활용된 것끼리 묶은 것은?", ["나노 백신, 종이컵", "인공지능 로봇, 자율주행 자동차"], 1, "둘 다 센서로 상황을 알아내고 스스로 판단해요."]], () => task("q"), say)); side(box, left, info); say();
  },

  /* 5차시: 내가 만드는 자율주행 규칙 */
  g1drive(box, task) {
    const EV = [["빨간 신호등", "🚦", 0], ["길을 건너는 사람", "🚶", 0], ["천천히 가는 앞차", "🚜", 1], ["도로 공사 표지", "🚧", 2]], A = ["멈추기", "속도 줄이기", "옆 차로로 비켜 가기", "그대로 가기"], R = [-1, -1, -1, -1]; let x = 0, run = false, hold = 0, at = -1, msg = "", bad = -1, ly = 0; const pass = new Set(), info = note(), left = h("div"), X = [150, 290, 420, 540];
    const say = m => { if (m !== undefined) msg = m; info.innerHTML = `<b class="t">가상 시험 도로</b><p>센서가 무엇을 알아냈을 때 차가 어떻게 할지 규칙을 정해 주세요.</p>${msg}`; };
    stage(left, 640, 230, (c, dt) => {
      if (run) { const v = hold > 0 ? 0 : 95; hold -= dt; x += v * dt; EV.forEach((e, i) => { if (!pass.has(i) && x > X[i] - 66) { pass.add(i); at = i; if (R[i] === e[2]) { if (R[i] === 0) hold = 1.3; if (R[i] === 1) hold = .5; } else { bad = i; run = false; say(`<p>🛑 시험 중지! ‘${e[0]}’에서 <b>${A[R[i]]}</b> 규칙은 안전하지 않아요. 규칙을 고쳐 다시 시험해요.</p>`); } } }); if (x > 660) { run = false; task("safe"); say("<p>🎉 안전하게 도착! 자율주행 자동차는 이런 판단을 1초에도 여러 번 해요.</p>"); } }
      const over = at === 3 && R[3] === 2 && x > X[3] - 66 && x < X[3] + 60; ly += ((over ? -38 : 0) - ly) * Math.min(1, dt * 5);
      c.fillStyle = "#dff1d8"; c.fillRect(0, 0, 640, 230); c.fillStyle = "#5c6070"; c.fillRect(0, 84, 640, 104); for (let i = 0; i < 9; i++) { c.fillStyle = "#fff"; c.fillRect(i * 76 + 10, 128, 40, 4); }
      EV.forEach((e, i) => { const gone = pass.has(i) && hold <= 0 && at !== i || (at === i && hold <= 0 && pass.has(i) && i < 2); if (i === 1) for (let j = 0; j < 5; j++) { c.fillStyle = "rgba(255,255,255,.8)"; c.fillRect(X[1] - 16, 90 + j * 20, 32, 10); } T(c, e[1], X[i], i === 0 ? 62 : i === 1 && gone ? 62 : i === 2 ? 158 - (x > X[2] - 66 ? 0 : 0) - (pass.has(2) ? 40 : 0) : 158, 34); T(c, String(i + 1), X[i], 208, 15, bad === i ? RD : SUB); });
      const y = 158 + ly; rr(c, x - 30, y - 16, 60, 30, 9, "#ff8a5c", INK, 2.5); rr(c, x - 14, y - 12, 26, 22, 5, "#d8f3ff", INK, 2); poly(c, [[x + 30, y], [x + 66, y - 20], [x + 66, y + 20]], "rgba(120,200,255,.45)"); if (hold > 0) T(c, "감지!", x, y - 34, 16, RD);
    }, { auto: 1, v: [[0, 40, 330, 180], [310, 40, 330, 180]] });
    const rules = h("div", { class: "g1rules" }); left.append(rules); EV.forEach((e, i) => { const s = h("select", { "aria-label": e[0], onchange: v => { R[i] = +v.target.value; bad = -1; } }, h("option", { value: -1 }, "선택"), A.map((a, j) => h("option", { value: j }, a))); rules.append(h("p", { class: "g1rule" }, `${i + 1}. ${e[0]} `, s)); });
    left.append(ctl(btn("시험 운행 ▶", () => { if (R.includes(-1)) return say("<p>규칙 네 가지를 모두 정해 주세요.</p>"); x = 0; pass.clear(); at = -1; bad = -1; hold = 0; run = true; say("<p>출발! 센서가 앞을 살펴요.</p>"); }, "tg pri")), ask([["자율주행의 좋은 점과 걱정되는 점은?", ["좋은 점: 바퀴가 없다 / 걱정: 색이 변한다", "좋은 점: 운전이 어려운 사람도 이동 / 걱정: 사고 책임"], 1, "기술이 좋아질수록 <b>안전과 책임</b>을 함께 고민해야 해요."]], () => task("q"), say)); side(box, left, info); say();
  },

  /* 6차시: 조선 시대에 버린 쓰레기 */
  g1rot(box, task) {
    const I = [["🍎", "사과 심", .17, "약 2달"], ["📰", "신문지", .12, "약 6주"], ["🛍", "비닐봉지", 20, "약 20년"], ["🥫", "알루미늄 캔", 200, "약 200년"], ["🍼", "페트병", 450, "약 450년"], ["🎣", "낚싯줄", 600, "약 600년"]]; let y = 0, msg = ""; const info = note(), left = h("div");
    const say = m => { if (m !== undefined) msg = m; const n = I.filter(i => i[2] > y); info.innerHTML = `<b class="t">바다에 버린 지 ${y}년 뒤</b><p>아직 남은 것: <b>${n.length ? n.map(i => i[1]).join(", ") : "없음"}</b></p>${msg}<p class="sm">썩는 데 걸리는 시간은 환경에 따라 다른 어림값이에요. 플라스틱은 사라지기보다 잘게 부서져 미세 플라스틱이 돼요.</p>`; };
    stage(left, 600, 270, (c, dt, t) => { const pet = (x, y) => { rr(c, x - 12, y - 12, 24, 36, 6, "#e6f7ff", "#6aaed6", 3); poly(c, [[x - 8, y - 13], [x - 4, y - 23], [x + 4, y - 23], [x + 8, y - 13]], "#e6f7ff", "#6aaed6", 3); rr(c, x - 6, y - 31, 12, 8, 2, "#ff5a5f"); rr(c, x - 12, y - 2, 24, 11, 0, "#7fb2ff"); }; const g = c.createLinearGradient(0, 0, 0, 270); g.addColorStop(0, "#8fd3f4"); g.addColorStop(1, "#2c6fa8"); c.fillStyle = g; c.fillRect(0, 0, 600, 270); I.forEach((i, k) => { const x = 105 + k % 3 * 195, Y = 70 + (k / 3 | 0) * 124, a = clamp(1 - y / i[2], 0, 1), bob = Math.sin(t * 1.5 + k) * 4; c.save(); c.globalAlpha = a > 0 ? .35 + a * .65 : .12; k === 4 ? pet(x, Y + bob) : k === 2 ? bag(c, x, Y + bob) : T(c, i[0], x, Y + bob, 46); c.restore(); if (a <= 0 && k > 1) for (let j = 0; j < 9; j++) dot(c, x + Math.sin(j * 2.3 + t * .5) * 34, Y + Math.cos(j * 1.7 + t * .6) * 18, 2.4, "#fff"); T(c, i[1], x, Y + 42, 15, "#fff"); T(c, i[3], x, Y + 61, 13, "#ffe9a8"); }); });
    left.append(range("지난 시간", 0, 650, 5, 0, "년", v => { y = v; if (v >= 420) task("lee"); if (v >= 600) task("end"); say(""); }), ask([["임진왜란(1592년) 때 바다에 페트병을 버렸다면 지금은?", ["벌써 흔적도 없이 썩었다", "아직 남아 있을 수 있다"], 1, "430년쯤 지났지만 페트병이 썩는 데는 수백 년이 걸려요."]], () => task("q"), say)); side(box, left, info); say();
  },

  /* 6차시: 30년 뒤 바다 */
  g1ocean(box, task) {
    const M = [["덜 쓰고 다시 쓰기", 4], ["잘 분해되는 새 소재", 2], ["재활용 기술", 2]], on = [0, 0, 0]; let net = 0, yr = 0, run = false, hist = [], msg = ""; const runs = [], info = note(), left = h("div"), st = {};
    const say = m => { if (m !== undefined) msg = m; const inn = 10 - on.reduce((a, b, i) => a + b * M[i][1], 0); info.innerHTML = `<b class="t">바다의 플라스틱</b><p>해마다 새로 들어오는 양: <b>${inn}</b><br>해마다 건져 내는 양: <b>${net ? "있는 양의 8 %" : "없음"}</b></p>${msg}<p class="sm">지금의 양을 100으로 놓은 가상 모형</p>`; };
    let amt = 100;
    stage(left, 600, 280, (c, dt, t) => {
      if (run) { yr += dt * 9; while (hist.length <= Math.min(30, yr)) { if (hist.length) { amt += 10 - on.reduce((a, b, i) => a + b * M[i][1], 0) - (net ? amt * .08 : 0); } hist.push(amt); } if (yr >= 30) { run = false; const any = on.some(Boolean); runs.push([hist.slice(), any && net ? GR : net ? BL : any ? OR : RD]); if (runs.length > 4) runs.shift(); if (!any && !net) task("none"); if (net && !any) task("net"); if (amt < 60) task("low"); say(`<p>30년 뒤: 100 → <b>${Math.round(amt)}</b>. ${!any && !net ? "아무것도 하지 않으면 4배가 돼요!" : amt < 60 ? "🎉 처음보다 크게 줄었어요. 들어오는 것도 줄이고 건지기도 했네요." : net && !any ? "열심히 건져도 계속 들어오니 줄지 않아요." : "늘어나는 속도가 달라졌어요. 다른 방법도 함께 켜 볼까요?"}</p>`); } }
      const g = c.createLinearGradient(0, 0, 0, 280); g.addColorStop(0, "#a8e0f7"); g.addColorStop(1, "#2c6fa8"); c.fillStyle = g; c.fillRect(0, 0, 300, 280); const n = Math.min(90, Math.round(amt / 5)); for (let i = 0; i < n; i++) { const x = (i * 61 + t * 8) % 300, y = 60 + (i * 37) % 200 + Math.sin(t + i) * 3; rr(c, x, y, i % 3 ? 7 : 11, i % 3 ? 4 : 5, 2, ["#fff", "#ff8fb1", "#ffd23f", "#4fd6be"][i % 4]); } T(c, "🐢", 80 + Math.sin(t * .4) * 40, 190, 34); T(c, "🐟", 210 - Math.sin(t * .5) * 50, 110, 26); if (net) { c.beginPath(); c.moveTo(20, 44); c.quadraticCurveTo(150, 96, 280, 44); c.strokeStyle = "#ffb300"; c.lineWidth = 7; c.stroke(); T(c, "플라스틱을 모으는 장벽", 150, 30, 13); }
      c.fillStyle = "#fffdf5"; c.fillRect(300, 0, 300, 280); const [gx, gy] = axes(c, 350, 230, 225, 170, "시간(년)", "플라스틱 양", 0, 30, 400, [0, 10, 20, 30], [0, 100, 200, 300, 400]); ln(c, [[gx(0), gy(100)], [gx(30), gy(100)]], "#aaa", 1.5, [5, 5]); const L = (H_, col, w) => { if (H_.length > 1) ln(c, H_.map((v, i) => [gx(i), gy(v)]), col, w); }; runs.forEach(([H_, col]) => L(H_, col, 2)); L(hist, INK, 4);
    }, { auto: 1, v: [[0, 0, 300, 280], [300, 0, 300, 280]] });
    const tg = (t, f) => btn(t, e => { if (run) return; e.currentTarget.classList.toggle("on", f()); yr = 0; hist = []; amt = 100; say(""); }, "bin");
    left.append(ctl(...M.map((m, i) => tg(m[0], () => (on[i] = on[i] ? 0 : 1))), tg("바다에서 건져 내기", () => (net = net ? 0 : 1))), ctl(btn("30년 뒤로 가기 ▶", () => { if (run) return; yr = 0; hist = []; amt = 100; run = true; }, "tg pri"))); side(box, left, info); say("<p>아무것도 켜지 않은 채로 먼저 30년 뒤를 보세요.</p>");
  },

  /* 6차시: 우리 도시 하루 전기 만들기 */
  g1power(box, task) {
    const D = i => 60 + (i >= 18 && i <= 23 ? 30 : i >= 8 ? 15 : 0), SUN = i => i > 5 && i < 19 ? Math.sin((i - 5) / 14 * Math.PI) : 0, WIND = [.7, .8, .6, .5, .7, .9, .6, .4, .3, .5, .6, .4, .3, .5, .7, .8, .6, .9, 1, .8, .6, .7, .9, .8];
    let f = 4, s = 0, w = 0, b = 0, msg = ""; const info = note(), left = h("div");
    const day = () => { let q = b ? 60 : 0; const r = []; for (let i = 0; i < 24; i++) { const su = SUN(i) * s * 30, wi = WIND[i] * w * 22, d = D(i); let left_ = d - su - wi, st = 0, fo = 0; if (left_ < 0) { if (b) q = Math.min(240, q - left_ * .9); left_ = 0; } if (left_ > 0 && b) { st = Math.min(q, left_); q -= st; left_ -= st; } fo = Math.min(left_, f * 25); left_ -= fo; r.push({ su: Math.min(su, d), wi: Math.min(wi, Math.max(0, d - su)), st, fo, no: left_ > .5 ? left_ : 0, d }); } return r; };
    const calc = () => { const r = day(), T0 = r.reduce((a, x) => a + x.d, 0); return { r, co: Math.round(r.reduce((a, x) => a + x.fo, 0) / T0 * 100), no: r.filter(x => x.no).length }; }; let R = calc();
    stage(left, 600, 300, (c, dt, t) => {
      c.fillStyle = "#fffdf5"; c.fillRect(0, 0, 600, 300); const [gx, gy] = axes(c, 54, 248, 520, 195, "시각(시)", "전기의 양", 0, 24, 120, [0, 6, 12, 18, 24], [0, 30, 60, 90]); const bw = 520 / 24;
      R.r.forEach((x, i) => { let y = 0; [[x.su, "#ffc93c"], [x.wi, "#6ec6ff"], [x.st, "#b79cf5"], [x.fo, "#8b8f9c"]].forEach(([v, col]) => { if (v > 0) { c.fillStyle = col; c.fillRect(gx(i) + 1, gy(y + v), bw - 2, gy(y) - gy(y + v)); y += v; } }); if (x.no) { c.fillStyle = `rgba(217,58,71,${.35 + .25 * Math.sin(t * 5)})`; c.fillRect(gx(i) + 1, gy(x.d), bw - 2, gy(y) - gy(x.d)); } }); ln(c, R.r.flatMap((x, i) => [[gx(i), gy(x.d)], [gx(i + 1), gy(x.d)]]), INK, 2.5);
      [["태양광", "#ffc93c"], ["풍력", "#6ec6ff"], ["저장", "#b79cf5"], ["화력", "#8b8f9c"], ["정전", "#e88"]].forEach(([n, col], i) => { rr(c, 80 + i * 102, 8, 14, 14, 3, col); T(c, n, 98 + i * 102, 16, 12, INK, "left"); });
    });
    const say = m => { if (m !== undefined) msg = m; info.innerHTML = `<b class="t">하루 성적표</b><p>이산화 탄소 배출: <b style="color:${R.co <= 20 ? OK : RD}">${R.co}</b> (모두 화력일 때 100)<br>전기가 모자란 시간: <b style="color:${R.no ? RD : OK}">${R.no}시간</b></p><p>목표: 배출 20 이하, 정전 0시간!</p>${msg}<p class="sm">가상 모형</p>`; };
    const upd = () => { R = calc(); let m = ""; if (f === 0 && w === 0 && s >= 3 && !b) { task("sun"); m = "<p>햇빛이 없는 밤에는 전기가 모자라요. 어떤 기술이 필요할까요?</p>"; } if (R.co <= 20 && !R.no) { task("goal"); m = b ? "<p>🎉 목표 달성! 재생 에너지와 <b>저장 기술</b>을 함께 쓰니 되네요.</p>" : "<p>🎉 목표 달성! 저장 장치도 설치하면 어떻게 달라지는지 살펴보세요.</p>"; } say(m); };
    left.append(range("화력", 0, 4, 1, f, "기", v => { f = v; upd(); }), range("태양광", 0, 6, 1, s, "묶음", v => { s = v; upd(); }), range("풍력", 0, 6, 1, w, "묶음", v => { w = v; upd(); }), pick("전기 저장 장치", [[0, "없음"], [1, "설치"]], 0, v => { b = v; upd(); })); side(box, left, info); say();
  },

  /* 7차시: 텀블러는 몇 번 써야 이득일까 */
  g1cup(box, task) {
    const K = { 플라스틱: 13.5, 스테인리스: 36 }; let m = "플라스틱", n = 1, msg = ""; const hit = new Set(), info = note(), left = h("div"), re = x => K[m] + x * .1;
    const say = t => { if (t !== undefined) msg = t; info.innerHTML = `<b class="t">${n}번 마셨을 때</b><p>일회용 컵 ${n}개: <b>${n}</b><br>${m} 다회용 컵 1개: <b>${re(n).toFixed(1)}</b></p><p>${re(n) <= n ? "🌱 이제 다회용 컵이 온실 가스를 더 적게 내보내요!" : "아직은 다회용 컵을 만들 때 나온 온실 가스가 더 많아요."}</p>${msg}<p class="sm">일회용 컵 1개를 1로 놓은 가상 모형. 교과서 지도서의 ‘15~40회 이상 써야 이득’에 맞췄어요.</p>`; };
    stage(left, 600, 270, c => { c.fillStyle = "#f2fbf1"; c.fillRect(0, 0, 600, 270); const [gx, gy] = axes(c, 62, 222, 500, 165, "사용한 횟수(번)", "온실 가스 배출량(누적)", 0, 60, 60, [0, 10, 20, 30, 40, 50, 60], [0, 20, 40, 60]); ln(c, [[gx(0), gy(0)], [gx(60), gy(60)]], "#f2c3b5", 3); ln(c, [[gx(0), gy(re(0))], [gx(60), gy(re(60))]], "#b9dfc3", 3); ln(c, [[gx(0), gy(0)], [gx(n), gy(n)]], RD, 5); ln(c, [[gx(0), gy(re(0))], [gx(n), gy(re(n))]], GR, 5); dot(c, gx(n), gy(n), 7, RD, "#fff"); dot(c, gx(n), gy(re(n)), 7, GR, "#fff"); T(c, "일회용 컵", gx(50), gy(57), 14, RD); T(c, "다회용 컵", gx(9), gy(re(0)) - 14, 14, GR); });
    left.append(pick("다회용 컵 소재", Object.keys(K).map(k => [k, k]), m, v => { m = v; say(""); }), range("사용 횟수", 1, 60, 1, 1, "번", v => { n = v; if (re(n) <= n) { hit.add(m); if (hit.size === 2) task("cross"); } say(""); }), ask([["예쁜 텀블러 10개를 사서 2번씩 쓰기와, 1개를 20번 쓰기. 지구에 더 좋은 것은?", ["10개를 2번씩", "1개를 20번", "똑같다"], 1, "만들 때 드는 자원과 에너지가 있으니 <b>적게 사서 오래 쓰는 것</b>이 핵심이에요."]], () => task("q"), say)); side(box, left, info); say("<p>두 소재 모두, 선이 만나는 곳까지 밀어 보세요.</p>");
  },

  /* 7차시: 우리 집 절약 탐정 */
  g1home(box, task) {
    const O = [[56, 84, "빈방 전등", "빈방의 불을 껐어요. 전기를 아껴요.", "💡"], [152, 84, "TV 대기 전력", "플러그를 뽑아 대기 전력을 막았어요.", "📺"], [246, 84, "창문 연 에어컨", "창문을 닫으니 냉방 에너지가 덜 들어요.", "❄"], [390, 84, "열린 냉장고", "냉장고 문을 닫았어요.", "🧊"], [520, 84, "남긴 음식", "먹을 만큼만 덜어 음식물 쓰레기를 줄여요.", "🍚"], [80, 232, "틀어 둔 물", "양치 컵을 쓰고 물을 잠갔어요.", "🚰"], [225, 236, "섞어 버린 재활용품", "종이·캔·플라스틱을 나누어 분리배출 해요.", "🗑"], [370, 234, "일회용 봉지", "장바구니로 바꿨어요.", "🛍"], [520, 234, "가까운 거리 자가용", "자전거로 바꿔 타요.", "🚗"]], ok = new Set(); let msg = "", hot = -1, tap = null; const info = note(), left = h("div");
    const say = m => { if (m !== undefined) msg = m; info.innerHTML = `<b class="t">찾은 낭비 ${ok.size} / 9</b>${msg || "<p>그림에서 낭비되는 곳을 눌러 바로잡아 보세요.</p>"}`; };
    const st = stage(left, 600, 300, (c, dt, t) => {
      [[0, 0, 300, 150, "#fff1d6"], [300, 0, 300, 150, "#e2f4ff"], [0, 150, 300, 150, "#e6f7ea"], [300, 150, 300, 150, "#f1ecff"]].forEach(([x, y, w, H_, f]) => { c.fillStyle = f; c.fillRect(x, y, w, H_); }); ln(c, [[300, 0], [300, 300]], "#b79b74", 6); ln(c, [[0, 150], [600, 150]], "#b79b74", 6); [["거실", 28, 18], ["부엌", 328, 18], ["욕실·베란다", 48, 168], ["현관 앞", 336, 168]].forEach(([n, x, y]) => T(c, n, x, y, 13, SUB));
      O.forEach((o, i) => { const d = ok.has(i), [x, y] = o; dot(c, x, y, 31, d ? "#d3f5d5" : "rgba(255,255,255,.75)", d ? GR : "#d8cdb8", d ? 3 : 2); T(c, d ? ["💡", "📺", "❄", "🧊", "🥣", "🚰", "♻", "", "🚲"][i] : i === 7 ? "" : o[4], x, y, 32); if (i === 7) bag(c, x, y - 2, d ? "#a8dcb5" : "#eee"); if (!d) { if (i === 0) { c.save(); c.globalAlpha = .25 + .1 * Math.sin(t * 3); dot(c, x, y, 44, "#ffd23f"); c.restore(); } if (i === 1) dot(c, x + 22, y + 22, 5, Math.sin(t * 5) > 0 ? RD : "#a66"); if (i === 5) for (let j = 0; j < 4; j++) dot(c, x + 36, y - 12 + (t * 40 + j * 9) % 34, 3, "#4b9bd8"); if (i === 3 || i === 2) for (let j = 0; j < 3; j++) ln(c, [[x + 24 + (t * 20 + j * 10) % 26, y - 8 + j * 9], [x + 32 + (t * 20 + j * 10) % 26, y - 8 + j * 9]], "#7cc4ef", 3); if (i === 8) for (let j = 0; j < 3; j++) dot(c, x + 30 + (t * 18 + j * 10) % 30, y + 12, 4 + j, "rgba(110,110,120,.4)"); } else T(c, "✔", x + 26, y - 24, 20, OK); T(c, o[2], x, y + 44, 12, d ? OK : INK); });
    }, { auto: 1, v: [[0, 0, 300, 300], [300, 0, 300, 300]] });
    st.cv.style.cursor = "pointer"; st.cv.onclick = e => { const p = st.at(e); let b = -1, bd = 46; O.forEach((o, i) => { const d = Math.hypot(o[0] - p.x, o[1] - p.y); if (d < bd) { bd = d; b = i; } }); if (b < 0) return; ok.add(b); if (ok.size === 9) task("all"); say(`<p>${O[b][4]} ${O[b][3]}</p>`); };
    left.append(h("p", { class: "hint" }, "그림 속 물건을 눌러요"), ask([["쓰레기 문제를 줄이는 데 가장 먼저 할 일은?", ["물건을 많이 사고 분리배출을 잘한다", "처음부터 필요한 만큼만 사고 쓴다"], 1, "만들 때 나오는 오염 물질과 에너지까지 줄어드니 <b>소비 줄이기</b>가 먼저예요."]], () => task("q"), say)); side(box, left, info); say();
  }
};
