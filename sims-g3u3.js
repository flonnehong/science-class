/* 3학년 3단원 수권과 해수의 순환 움직이는 모형 (2026-12-06).
   2022 개정 교육과정 [9과18-01]~[9과18-03]와 비상교육 중학교 과학 3 차례(3단원 6개 소단원)에 맞추었다.
   친숙한 장면: 생수병에 담은 지구의 물, 나의 하루 물 사용량, 여름 바다에서 발끝이 차가운 까닭, 사해에서 둥둥 뜨는 몸,
   우리 바다 수온·염분 지도, 1992년 바다에 떨어진 장난감 오리.
   - 모형 이름은 다른 단원과 겹치지 않게 짓는다(lesson.js가 겹치면 오류로 알린다).
   - 지도와 수치는 이해를 돕기 위한 대략적인 값이다.
   각 함수는 box 안에 모형을 만들고, task(이름)을 부르면 할 일 하나를 해낸 것으로 친다 */
import { h } from "./fb.js";
import { stage, T, rr, ln, arrow, range, INK } from "./sims.js";
const SUB = "#58547a", OK = "#0b6b33", RD = "#d93a47", BL = "#2265c9", HI = "#ffb300";
const SEA = "#cfe8fb", SEA2 = "#9fd0f3", LAND = "#efe6cf", LST = "#bfae86";
const dot = (c, x, y, r, f, s, lw = 2) => { c.beginPath(); c.arc(x, y, Math.max(.1, r), 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
const side = (box, left, right) => box.append(h("div", { class: "side" }, left, right));
const note = () => h("div", { class: "why", "aria-live": "polite" });
const btn = (t, f, cls = "tg") => h("button", { type: "button", class: cls, onclick: f }, t);
const ctl = (...a) => h("div", { class: "controls" }, ...a);
const bin = (t, on, f) => btn(t, f, "bin" + (on ? " on" : ""));
const pickRow = (items, on, f) => { const row = ctl(); items.forEach(([v, t]) => row.append(bin(t, v === on, e => { [...row.children].forEach(b => b.classList.toggle("on", b === e.currentTarget)); f(v); }))); return row; };
const askRow = (lab, items, f) => { const row = ctl(h("b", { class: "qlab" }, lab)); items.forEach(([v, t]) => row.append(btn(t, e => { [...row.querySelectorAll("button")].forEach(b => b.classList.toggle("on", b === e.currentTarget)); f(v); }, "bin"))); return row; };
const quizRow = (qs, done, say) => {
  const wrap = h("div"); let i = 0;
  const show = () => { wrap.innerHTML = ""; if (i >= qs.length) { wrap.append(h("p", { class: "qlab" }, "✔ 모두 맞혔어요!")); return; } const [q, o, a, e] = qs[i]; wrap.append(askRow(`(${i + 1}/${qs.length}) ${q}`, o.map((t, k) => [k, t]), v => { if (v === a) { say(`<p>⭕ ${e}</p>`); i++; if (i >= qs.length) done(); setTimeout(show, 500); } else say("<p>❌ 다시 생각해 보세요.</p>"); })); };
  show(); return wrap;
};
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
const poly = (c, P, f, s, lw = 1.5) => { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
/* 수온 색: 0 °C 파랑 → 30 °C 빨강 */
const tcol = t => { const k = clamp(t / 30, 0, 1); return `hsl(${Math.round(mix(220, 0, k))},80%,${Math.round(mix(62, 58, k))}%)`; };

/* ---------- 우리나라 주변 바다 지도 (경도 119~135°E, 위도 31~43°N) ---------- */
const KX = lon => 20 + (lon - 119) * 35, KY = lat => 5 + (43 - lat) * 24;
const KP = a => a.map(([lo, la]) => [KX(lo), KY(la)]);
const MAINLAND = KP([[119, 43], [135, 43], [131.9, 43.1], [130.7, 42.3], [129.8, 41.6], [129.7, 40.8], [128.6, 40.1], [127.6, 39.8], [127.4, 39.2], [128.3, 38.6], [128.6, 38.2], [128.9, 37.7], [129.4, 36.9], [129.5, 36.1], [129.4, 35.5], [129.1, 35.1], [128.5, 34.9], [127.7, 34.7], [126.5, 34.3], [126.3, 34.8], [126.4, 35.4], [126.6, 36.0], [126.2, 36.8], [126.6, 37.4], [126.0, 37.8], [125.1, 38.0], [124.8, 38.4], [125.3, 38.8], [125.0, 39.5], [124.3, 39.9], [122.6, 39.4], [121.2, 38.8], [121.7, 39.8], [121.3, 40.8], [119, 40.0]]);
const CHINA = KP([[119, 37.3], [120.7, 37.8], [122.6, 37.4], [122.3, 36.9], [120.3, 36.0], [119.2, 34.9], [120.4, 33.4], [121.0, 32.4], [121.9, 31.7], [121.9, 31], [119, 31]]);
const JAPAN = KP([[129.6, 33.3], [130.3, 33.7], [131.0, 34.0], [131.2, 34.4], [132.2, 35.0], [133.1, 35.6], [134.3, 35.6], [135, 35.7], [135, 31], [130.6, 31.0], [130.2, 31.5], [129.8, 32.6]]);
function drawKorea(c, tint, few) {
  c.fillStyle = tint || SEA; c.fillRect(0, 0, 600, 300);
  [MAINLAND, CHINA, JAPAN].forEach(P => poly(c, P, LAND, LST));
  c.beginPath(); c.ellipse(KX(126.55), KY(33.38), 14, 5, 0, 0, 7); c.fillStyle = LAND; c.fill(); c.strokeStyle = LST; c.lineWidth = 1.5; c.stroke();
  c.beginPath(); c.ellipse(KX(129.3), KY(34.45), 3, 7, .3, 0, 7); c.fill(); c.stroke();
  dot(c, KX(130.87), KY(37.5), 3, LAND, LST, 1.2); dot(c, KX(131.87), KY(37.24), 2, LAND, LST, 1.2);
  if (!few) { T(c, "동해", KX(132.6), KY(39.2), 15, "#2a5a8a"); T(c, "황해", KX(122.9), KY(34.4), 15, "#2a5a8a"); T(c, "남해", KX(127.9), KY(33.9), 13, "#2a5a8a"); }
  T(c, "한국", KX(127.6), KY(36.6), 12, "#8a7a52"); T(c, "중국", KX(120.3), KY(41.6), 12, "#8a7a52"); T(c, "일본", KX(133.4), KY(33.6), 12, "#8a7a52");
}

/* ---------- 북태평양 지도 ---------- */
const NP_ASIA = [[0, 0], [70, 0], [78, 40], [60, 70], [82, 95], [70, 130], [92, 160], [80, 200], [96, 240], [86, 300], [0, 300]];
const NP_AMER = [[600, 0], [500, 0], [470, 30], [505, 70], [520, 120], [535, 170], [560, 230], [575, 300], [600, 300]];

export const SIMS_G3U3 = {
  /* 3-1 지구의 물을 1 L 생수병에 담으면 */
  waterbottle(box, task) {
    const PART = [["해수", 974.7, "#5aa3e0"], ["빙하", 17.6, "#e6f4ff"], ["지하수", 7.6, "#c9a86b"], ["호수·하천수", .1, "#4fc1c9"]];
    let k = 0, v = 0, msg = "", q1 = false, q2 = false; const info = note(), left = h("div");
    stage(left, 600, 300, (c, dt, tt) => {
      v += clamp(k - v, -dt * 1.5, dt * 1.5);
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 300);
      /* 생수병 (1 L = 높이 220) */
      const bx = 40, by = 50, bw = 80, bh = 220;
      const left1 = Math.max(0, 1000 - PART.reduce((s, [, m], i) => s + m * clamp(v - i, 0, 1), 0));
      const lv = bh * left1 / 1000;
      c.save(); rr(c, bx, by, bw, bh, 16, "rgba(220,238,255,.5)", "#7fa6d6", 2.5); c.beginPath(); c.rect(bx, by + bh - lv, bw, lv); c.clip(); rr(c, bx, by, bw, bh, 16, k >= 1 ? "#bfe0ff" : "#5aa3e0"); c.restore();
      rr(c, bx + 26, by - 22, 28, 22, 4, "#2a6fb8"); T(c, "지구의 물 1 L", bx + bw / 2, 286, 13, INK);
      T(c, left1 < .05 ? "0 mL" : `${left1 >= 1 ? Math.round(left1) : left1.toFixed(1)} mL`, bx + bw / 2, by + bh - Math.max(lv, 0) - 12, 13, BL);
      /* 나눠 담은 그릇 */
      const X = [215, 345, 445, 535];
      PART.forEach(([n, m, col], i) => {
        const f = clamp(v - i, 0, 1), x = X[i]; if (f <= 0) { rr(c, x - 38, 130, 76, 120, 10, null, "#e0dcef", 1.5); T(c, "?", x, 190, 22, "#c9c4dd"); return; }
        if (i === 0) { rr(c, x - 60, 60, 120, 190, 10, "rgba(220,238,255,.5)", "#7fa6d6", 2); const hh = 186 * f * m / 1000; rr(c, x - 58, 248 - hh, 116, hh, 8, col); }
        if (i === 1) { c.save(); c.translate(x, 214); c.rotate(-.1); rr(c, -22 * f, -22 * f, 44 * f, 44 * f, 6, col, "#9cc6e6", 2); ln(c, [[-12 * f, -10 * f], [8 * f, -16 * f]], "#fff", 3); c.restore(); }
        if (i === 2) { rr(c, x - 20, 206, 40, 44, 6, "rgba(255,255,255,.6)", "#b9a27a", 2); rr(c, x - 18, 236 - 14 * f + 14, 36, 12 * f, 4, col); dot(c, x - 6, 240, 2, "#8a6a3a"); dot(c, x + 7, 243, 2, "#8a6a3a"); }
        if (i === 3) { ln(c, [[x - 30, 246], [x + 8, 232]], "#a0a8b8", 4); c.beginPath(); c.ellipse(x + 20, 228, 14, 7, -.35, 0, 7); c.fillStyle = "#dfe4ee"; c.fill(); c.strokeStyle = "#a0a8b8"; c.lineWidth = 2; c.stroke(); [0, 1].forEach(j => { c.save(); c.globalAlpha = f; c.beginPath(); c.arc(x + 15 + j * 9, 228, 3.2, 0, 7); c.fillStyle = col; c.fill(); c.restore(); }); }
        T(c, n, x, 268, 14, INK); T(c, `${m} mL (${(m / 10).toFixed(m < 1 ? 2 : 1)} %)`, x, 288, 12, SUB);
        if (i === 3 && f > .9) T(c, "← 겨우 두 방울!", x, 196, 13, RD);
      });
      if (k >= 1) { c.save(); c.globalAlpha = .9; T(c, "짠물 (해수)", 215, 48, 13, BL); c.restore(); }
      if (k >= 2) T(c, "─── 담수 (짜지 않은 물) ───", 490, 112, 13, OK);
    });
    const NEXT = ["해수 따라 내기 🌊", "빙하 덜어 내기 🧊", "지하수 덜어 내기", "호수·하천수 덜어 내기 💧"];
    const b = btn(NEXT[0], () => { if (k >= 4) return; k++; b.textContent = k < 4 ? NEXT[k] : "다 나눴어요 ✔"; if (k === 4) task("split"); msg = ["", "<p>1 L 중 <b>약 975 mL가 해수</b>예요. 짜서 바로 마시거나 농사에 쓸 수 없어요.</p>", "<p>남은 담수 약 25 mL 중 대부분은 <b>빙하</b>예요. 극지방과 높은 산에 얼어 있어 쓰기 어려워요.</p>", "<p>땅속을 흐르는 <b>지하수</b>는 빙하 다음으로 많은 담수예요.</p>", "<p>우리가 쉽게 쓰는 <b>호수와 하천수</b>는 1 L 중 겨우 <b>0.1 mL</b>, 두 방울 정도예요!</p>"][k]; say(); });
    const say = () => { info.innerHTML = `<b class="t">지구의 물 1 L 나누기</b><p>지구에 있는 물 전체를 1 L 생수병에 담았다고 생각해 보세요. 단추를 눌러 종류별로 나눠 담아 봐요.</p>${msg}`; };
    left.append(ctl(b, btn("처음부터", () => { k = 0; v = 0; b.textContent = NEXT[0]; msg = ""; say(); })),
      askRow("담수 중 가장 많은 것은?", [[0, "지하수"], [1, "빙하"], [2, "호수·하천수"]], x => { msg = x === 1 ? (q1 = true, "<p>⭕ 담수의 약 70 %가 빙하예요.</p>") : "<p>❌ 그릇 크기를 비교해 보세요.</p>"; if (q1 && q2) task("q"); say(); }),
      askRow("우리가 가장 쉽게 쓰는 물은?", [[0, "해수"], [1, "빙하"], [2, "호수·하천수"]], x => { msg = x === 2 ? (q2 = true, "<p>⭕ 호수와 하천수는 아주 적어서 아껴 써야 해요.</p>") : "<p>❌ 마을 가까이 흐르는 물을 생각해 보세요.</p>"; if (q1 && q2) task("q"); say(); }));
    side(box, left, info); say();
  },

  /* 3-2 나의 하루 물 사용량 */
  wateruse(box, task) {
    let shower = 10, brush = 1, flush = 5, dish = 1, base = 0, changed = false, msg = ""; const info = note(), left = h("div");
    const total = () => ({ 샤워: shower * 12, 양치: brush ? 18 : 1.8, 변기: flush * 9, 설거지: dish ? 60 : 20 });
    base = Object.values(total()).reduce((a, b) => a + b, 0);
    stage(left, 600, 300, (c) => {
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 300);
      const t = total(), sum = Object.values(t).reduce((a, b) => a + b, 0), COL = { 샤워: "#5aa3e0", 양치: "#7fd0c2", 변기: "#b6a3e8", 설거지: "#f2b26b" };
      T(c, "나의 하루 물 사용량", 150, 22, 15, INK);
      let y = 50; Object.entries(t).forEach(([n, l]) => { T(c, n, 40, y + 14, 13, INK); rr(c, 70, y, Math.max(4, l * 1.6), 28, 6, COL[n]); T(c, `${Math.round(l)} L`, 70 + Math.max(4, l * 1.6) + 26, y + 14, 12, SUB); y += 44; });
      T(c, `합계 ${Math.round(sum)} L`, 150, 248, 20, sum < base * .7 ? OK : BL);
      T(c, `처음보다 ${Math.round((1 - sum / base) * 100)} % 줄었어요`, 150, 274, 13, sum < base ? OK : SUB);
      /* 2 L 생수병으로 몇 병? */
      const n = Math.round(sum / 2); T(c, "2 L 생수병으로 나타내면", 470, 22, 13, SUB);
      for (let i = 0; i < Math.min(n, 150); i++) { const x = 370 + (i % 15) * 14, yy = 40 + Math.floor(i / 15) * 22; rr(c, x, yy, 9, 18, 3, "#9fd0f3", "#5a8ac0", 1); }
      T(c, `약 ${n}병${n > 150 ? " (150병까지만 그림)" : ""}`, 470, 272, 14, BL);
    });
    const chk = () => { const s = Object.values(total()).reduce((a, b) => a + b, 0); if (changed) task("try"); if (s <= base * .7) { task("save"); msg = "<p>⭕ 처음보다 30 % 넘게 아꼈어요! 작은 습관이 모이면 큰 수자원을 지킬 수 있어요.</p>"; } say(); };
    const say = () => { info.innerHTML = `<b class="t">물, 얼마나 쓸까?</b><p>나의 생활 습관을 바꿔 보며 하루에 쓰는 물의 양을 비교해 보세요. 처음보다 <b>30 % 이상</b> 줄여 보세요.</p><p class="sm">샤워 1분 약 12 L, 물을 틀어 놓고 양치 약 18 L(컵 사용 약 2 L), 변기 1번 약 9 L로 어림했어요.</p>${msg}`; };
    left.append(range("샤워 시간", 3, 20, 1, 10, " 분", v => { shower = v; changed = true; chk(); }),
      range("변기 내리는 횟수", 2, 8, 1, 5, " 번", v => { flush = v; changed = true; chk(); }),
      ctl(h("b", { class: "qlab" }, "양치할 때"), ...[[1, "물 틀어 놓기"], [0, "컵에 받아 쓰기"]].map(([v, t]) => bin(t, v === 1, e => { [...e.currentTarget.parentNode.querySelectorAll("button")].forEach(b => b.classList.toggle("on", b === e.currentTarget)); brush = v; changed = true; chk(); }))),
      ctl(h("b", { class: "qlab" }, "설거지할 때"), ...[[1, "물 틀어 놓기"], [0, "설거지통에 받아 쓰기"]].map(([v, t]) => bin(t, v === 1, e => { [...e.currentTarget.parentNode.querySelectorAll("button")].forEach(b => b.classList.toggle("on", b === e.currentTarget)); dish = v; changed = true; chk(); }))));
    side(box, left, info); say();
  },

  /* 3-3 수조 실험: 전등(햇빛)과 바람으로 만드는 수온 층 */
  tankexp(box, task) {
    const D = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20];
    let lamp = false, fan = false, t = 0, msg = "", gotL = false, gotF = false; const info = note(), left = h("div");
    /* 바람이 없으면 표면 근처만 데워지고, 바람이 불면 위쪽 7 cm가 섞여 수온이 고르게 된다 */
    const temp = z => { const heat = 12 * (1 - Math.exp(-t / 6)); const raw = zz => 18 + heat * Math.exp(-Math.max(0, zz) / 3); if (!fan) return raw(z); const M = 7; let s = 0; for (let i = 0; i <= 14; i++) s += raw(i * M / 14); const avg = s / 15; return z <= M ? avg : Math.min(avg, 18 + (avg - 18) * Math.exp(-(z - M) / 2.2)); };
    stage(left, 600, 300, (c, dt, tt) => {
      if (lamp && t < 20) t = Math.min(20, t + dt * 2.5);
      if (lamp && t >= 19.9) { if (!fan && !gotL) { gotL = true; task("lamp"); msg = "<p>전등만 켰을 때는 <b>표면 근처만 따뜻하고</b> 깊어질수록 수온이 낮아져요.</p>"; say(); } if (fan && !gotF) { gotF = true; task("fan"); msg = "<p>바람을 불어 주니 위쪽 물이 섞여 <b>수온이 거의 같은 층</b>(혼합층)이 생겼어요!</p>"; say(); } }
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 300);
      const X0 = 70, X1 = 330, Y0 = 80, Y1 = 280, py = z => Y0 + (z / 20) * (Y1 - Y0);
      for (let i = 0; i < 40; i++) { const z = i / 2; c.fillStyle = tcol(temp(z)); c.fillRect(X0, py(z), X1 - X0, (Y1 - Y0) / 40 + 1); }
      rr(c, X0 - 4, Y0 - 16, X1 - X0 + 8, Y1 - Y0 + 20, 6, null, "#5a6a80", 3);
      /* 전등 */
      ln(c, [[200, 0], [200, 18]], "#666", 3); c.beginPath(); c.moveTo(165, 40); c.lineTo(235, 40); c.lineTo(215, 18); c.lineTo(185, 18); c.closePath(); c.fillStyle = "#666"; c.fill();
      if (lamp) { c.save(); c.globalAlpha = .25 + .05 * Math.sin(tt * 6); c.fillStyle = "#ffd84a"; c.beginPath(); c.moveTo(170, 40); c.lineTo(230, 40); c.lineTo(310, Y0); c.lineTo(90, Y0); c.fill(); c.restore(); dot(c, 200, 44, 8, "#ffe680"); }
      /* 선풍기 */
      dot(c, 30, 64, 16, "#eef", "#667", 2); ln(c, [[30, 80], [30, 120]], "#667", 4);
      if (fan) { c.save(); c.translate(30, 64); c.rotate(tt * 14); for (let i = 0; i < 3; i++) { c.rotate(2.1); c.beginPath(); c.ellipse(0, -8, 4, 8, 0, 0, 7); c.fillStyle = "#99a"; c.fill(); } c.restore(); for (let i = 0; i < 3; i++) { const x = 60 + ((tt * 120 + i * 90) % 260); ln(c, [[x, 66 + i * 5], [x + 24, 66 + i * 5]], "#8ab", 2); } for (let i = 0; i < 4; i++) { const a = tt * 2 + i * 1.6; dot(c, 110 + i * 60 + 18 * Math.cos(a), py(3.5) + 18 * Math.sin(a), 3, "rgba(255,255,255,.7)"); } }
      /* 온도계 */
      D.forEach(z => { dot(c, X1 - 12, py(z), 3, "#fff", "#334", 1.2); });
      T(c, `${t.toFixed(0)}분`, 290, 64, 14, INK);
      /* 그래프: 가로 수온, 세로 깊이 */
      const GX0 = 400, GX1 = 580, gx = v => GX0 + (v - 16) / 16 * (GX1 - GX0);
      ln(c, [[GX0, Y0], [GX1, Y0]], INK, 1.5); ln(c, [[GX0, Y0], [GX0, Y1]], INK, 1.5);
      [16, 20, 24, 28, 32].forEach(v => { T(c, String(v), gx(v), Y0 - 12, 11, SUB); ln(c, [[gx(v), Y0], [gx(v), Y1]], "#eee", 1); });
      [0, 5, 10, 15, 20].forEach(z => T(c, `${z}`, GX0 - 14, py(z), 11, SUB));
      T(c, "수온(°C)", 490, 50, 12, SUB); T(c, "깊이(cm)", GX0 - 18, Y1 + 12, 11, SUB);
      c.beginPath(); D.forEach((z, i) => { const x = gx(temp(z)), y = py(z); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.strokeStyle = RD; c.lineWidth = 3; c.stroke();
      D.forEach(z => dot(c, gx(temp(z)), py(z), 3.5, RD));
      if (gotF && fan) { c.save(); c.globalAlpha = .18; c.fillStyle = OK; c.fillRect(GX0 + 1, Y0, GX1 - GX0, py(7) - Y0); c.restore(); T(c, "혼합층", 548, py(3.5), 12, OK); }
    });
    const say = () => { info.innerHTML = `<b class="t">수온 측정 실험</b><p>수조 위 전등은 <b>햇빛</b>, 선풍기는 <b>바람</b>이에요. 전등을 켜고 20분이 지날 때까지 깊이별 수온을 관찰해 보세요. 그다음 <b>처음부터</b> 눌러 바람도 함께 불어 보세요.</p>${msg}`; };
    left.append(ctl(btn("전등 켜기/끄기 💡", () => { lamp = !lamp; say(); }), btn("바람 불기/멈추기 🌬", () => { fan = !fan; say(); }), btn("처음부터", () => { t = 0; lamp = false; msg = ""; say(); })),
      askRow("바람이 불 때 수온이 거의 같은 층은?", [[0, "혼합층"], [1, "수온 약층"], [2, "심해층"]], x => { msg = x === 0 ? (task("q"), "<p>⭕ 바람에 물이 섞여 수온이 거의 같은 층을 <b>혼합층</b>이라고 해요.</p>") : "<p>❌ 위쪽 물이 섞인 층이에요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 3-3 위도에 따른 해수의 연직 수온 분포 */
  seaprofile(box, task) {
    const P = { 저위도: [[0, 27], [60, 26.5], [200, 16], [600, 8], [1000, 5], [2000, 3], [3000, 2]], 중위도: [[0, 16], [150, 15.5], [300, 11], [700, 6], [1000, 4.5], [2000, 3], [3000, 2]], 고위도: [[0, 2], [500, 2], [1000, 1.8], [2000, 1.6], [3000, 1.5]] };
    const LAY = { 저위도: [60, 1000], 중위도: [150, 1000], 고위도: null };
    let lat = "저위도", seen = new Set(["저위도"]), lay = false, msg = ""; const info = note(), left = h("div");
    stage(left, 600, 300, (c) => {
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 300);
      const X0 = 90, X1 = 380, Y0 = 50, Y1 = 280, gx = v => X0 + v / 30 * (X1 - X0), gy = z => Y0 + z / 3000 * (Y1 - Y0);
      if (lay && LAY[lat]) { const [a, b] = LAY[lat]; [[0, a, "#ffe1b3", "혼합층"], [a, b, "#ffd0d6", "수온 약층"], [b, 3000, "#d6e6ff", "심해층"]].forEach(([z0, z1, col, n]) => { c.fillStyle = col; c.fillRect(X0 + 1, gy(z0), X1 - X0, gy(z1) - gy(z0)); T(c, n, X1 - 50, (gy(z0) + gy(z1)) / 2, 13, INK); }); }
      if (lay && !LAY[lat]) { c.fillStyle = "#d6e6ff"; c.fillRect(X0 + 1, Y0, X1 - X0, Y1 - Y0); T(c, "층이 거의 나타나지 않음", 235, 165, 14, INK); }
      ln(c, [[X0, Y0], [X1, Y0]], INK, 1.5); ln(c, [[X0, Y0], [X0, Y1]], INK, 1.5);
      [0, 10, 20, 30].forEach(v => { T(c, String(v), gx(v), Y0 - 12, 11, SUB); ln(c, [[gx(v), Y0], [gx(v), Y1]], "rgba(0,0,0,.06)", 1); });
      [0, 1000, 2000, 3000].forEach(z => T(c, String(z), X0 - 22, gy(z), 11, SUB));
      T(c, "수온(°C)", 235, 22, 12, SUB); T(c, "깊이(m)", 40, Y1 + 10, 11, SUB);
      Object.entries(P).forEach(([n, pts]) => { const on = n === lat; if (!on && !seen.has(n)) return; c.beginPath(); pts.forEach(([z, v], i) => i ? c.lineTo(gx(v), gy(z)) : c.moveTo(gx(v), gy(z))); c.strokeStyle = on ? RD : "rgba(90,90,120,.35)"; c.lineWidth = on ? 3.5 : 2; c.stroke(); if (!on) T(c, n, gx(pts[0][1]) + 6, Y0 + 12, 11, SUB); });
      /* 지구 그림 */
      dot(c, 500, 150, 80, "#cfe8fb", "#7fa6d6", 2);
      [["고위도", 88, "#e6f4ff"], ["중위도", 120, "#bfe0f6"], ["저위도", 150, "#ffd5a8"]].forEach(([n, y, col]) => { const w = Math.sqrt(80 * 80 - (y - 150) ** 2); c.fillStyle = n === lat ? HI : col; c.fillRect(500 - w + 2, y - 7, 2 * w - 4, 14); T(c, n, 500, y, 11, INK); });
      T(c, "☀", 560, 40, 26, "#e0a000"); for (let i = 0; i < 3; i++) arrow(c, 540, 60 + i * 20, 588 - 10, 90 + i * 30, "#e0a000", 2);
    });
    const say = () => { info.innerHTML = `<b class="t">위도에 따른 수온의 연직 분포</b><p>위도를 바꿔 깊이에 따른 수온 그래프를 비교하고, <b>층 보기</b>를 눌러 세 층을 찾아보세요.</p>${msg}`; };
    left.append(pickRow([["저위도", "저위도(적도 근처)"], ["중위도", "중위도(우리나라)"], ["고위도", "고위도(극지방)"]], "저위도", v => { lat = v; seen.add(v); if (seen.size === 3) task("all"); say(); }),
      ctl(btn("층 보기/숨기기", () => { lay = !lay; if (lay) task("layer"); say(); })),
      quizRow([["표층 수온이 가장 높은 곳은?", ["저위도", "중위도", "고위도"], 0, "저위도는 태양 에너지를 가장 많이 받아 표층 수온이 높아요."], ["혼합층이 가장 두꺼운 곳은?", ["저위도", "중위도", "고위도"], 1, "중위도는 바람이 강하게 불어 혼합층이 두꺼워요."], ["층이 거의 나타나지 않는 곳은?", ["저위도", "중위도", "고위도"], 2, "고위도는 표층 수온이 낮아 깊이에 따른 수온 차이가 거의 없어요."]], () => task("q"), s => { msg = s; say(); }));
    side(box, left, info); say();
  },

  /* 3-4 바닷물 1 kg을 증발시키면 */
  saltlab(box, task) {
    const SEAS = [["홍해", 40], ["지중해", 38], ["동해", 34], ["발트해", 7]];
    const MIX = [["염화 나트륨", 77.7, "#f4f4f4"], ["염화 마그네슘", 10.9, "#a6d8f0"], ["황산 마그네슘", 4.7, "#c9b6f0"], ["황산 칼슘", 3.6, "#f3c6a5"], ["기타", 3.1, "#c9c9c9"]];
    let sea = 2, k = 0, run = false, done = new Set(), msg = ""; const info = note(), left = h("div");
    stage(left, 600, 300, (c, dt, tt) => {
      if (run) { k = Math.min(1, k + dt / 2.5); if (k >= 1) { run = false; done.add(sea); if (done.size >= 2) task("two"); msg = `<p>${SEAS[sea][0]} 바닷물 1 kg에서 염류 <b>${SEAS[sea][1]} g</b>이 남았어요. → 염분 <b>${SEAS[sea][1]} psu</b></p>`; say(); } }
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 300);
      const S = SEAS[sea][1];
      /* 증발 접시 */
      c.beginPath(); c.moveTo(60, 170); c.quadraticCurveTo(150, 250, 240, 170); c.closePath(); c.fillStyle = "#eef2f7"; c.fill(); c.strokeStyle = "#8a93a8"; c.lineWidth = 3; c.stroke();
      const lv = 1 - k; if (lv > .02) { c.save(); c.beginPath(); c.moveTo(60, 170); c.quadraticCurveTo(150, 250, 240, 170); c.closePath(); c.clip(); c.fillStyle = "#7fbfee"; c.fillRect(60, 170 + (1 - lv) * 38, 180, 60); c.restore(); }
      if (k > .3) { const m = (k - .3) / .7; for (let i = 0; i < Math.round(S * 3 * m); i++) { const x = 100 + (i * 37) % 100, y = 204 - (i * 13) % 12 * m; dot(c, x, y, 2.2, "#fff", "#aab", .8); } }
      if (run) for (let i = 0; i < 6; i++) { const y = 160 - ((tt * 40 + i * 25) % 110); c.save(); c.globalAlpha = .5 * (y - 50) / 110; dot(c, 100 + i * 18 + Math.sin(tt * 3 + i) * 6, y, 6, "#cfe3f5"); c.restore(); }
      /* 가열 */
      ln(c, [[150, 236], [150, 262]], "#777", 4); if (run) { c.beginPath(); c.moveTo(140, 262); c.quadraticCurveTo(150, 236 - Math.sin(tt * 12) * 3, 160, 262); c.fillStyle = "#ff8a3a"; c.fill(); }
      T(c, `${SEAS[sea][0]} 바닷물 1 kg (1000 g)`, 150, 120, 14, INK);
      T(c, k >= 1 ? `남은 염류 ${S} g` : run ? "물이 증발하는 중…" : "가열하기를 눌러요", 150, 286, 14, k >= 1 ? RD : SUB);
      /* 염류 구성 원그래프 */
      if (k >= 1) {
        let a = -Math.PI / 2; const cx = 385, cy = 150, r = 58 + S * .45;
        MIX.forEach(([n, p, col]) => { const b = a + p / 100 * Math.PI * 2; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, r, a, b); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = "#889"; c.lineWidth = 1; c.stroke(); a = b; });
        MIX.forEach(([n, p, col], i) => { rr(c, 478, 92 + i * 26, 14, 14, 3, col, "#889", 1); T(c, `${n} ${p} %`, 498, 99 + i * 26, 11, INK, "left"); });
        T(c, "염류의 구성 비율", 430, 40, 14, SUB); T(c, `염류 ${S} g의 구성`, cx, cy + r + 18, 12, SUB);
      } else T(c, "증발시킨 뒤 남은 염류를 살펴봐요", 430, 150, 13, SUB);
    });
    const say = () => { info.innerHTML = `<b class="t">바닷물 속 염류</b><p>바다를 골라 바닷물 1 kg을 가열해 증발시켜 보세요. <b>두 곳 이상</b> 해 보고 남은 염류의 양과 구성 비율을 비교해요.</p>${msg}`; };
    left.append(pickRow(SEAS.map(([n], i) => [i, n]), 2, v => { sea = v; k = 0; run = false; msg = ""; say(); }),
      ctl(btn("가열하기 🔥", () => { if (!run && k < 1) run = true; })),
      askRow("염분이 달라도 염류의 구성 비율은?", [[0, "바다마다 다르다"], [1, "거의 일정하다"]], x => { msg = x === 1 ? (done.size >= 2 ? (task("ratio"), "<p>⭕ 염분은 달라도 염류의 구성 비율은 거의 일정해요. 이를 <b>염분비 일정 법칙</b>이라고 해요.</p>") : "<p>먼저 두 바다 이상 증발시켜 원그래프를 비교해 보세요.</p>") : "<p>❌ 두 바다의 원그래프를 비교해 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 3-4 염분을 바꾸는 요인 */
  salinity(box, task) {
    let ev = 50, rain = 50, river = 30, ice = 0, msg = "", up = false, dn = false; const info = note(), left = h("div");
    const S = () => clamp(35 + (ev - rain) * .06 - (river - 30) * .07 + ice * 1.5, 25, 42);
    stage(left, 600, 300, (c, dt, tt) => {
      const s = S(); if (s >= 37 && !up) { up = true; task("up"); } if (s <= 31 && !dn) { dn = true; task("down"); }
      c.fillStyle = "#eaf6ff"; c.fillRect(0, 0, 600, 300);
      c.fillStyle = SEA2; c.fillRect(0, 160, 420, 140); c.fillStyle = "#d9c79c"; c.beginPath(); c.moveTo(300, 160); c.lineTo(420, 140); c.lineTo(420, 300); c.lineTo(340, 300); c.fill();
      /* 해 · 증발 */
      dot(c, 60, 40, 18 + ev / 10, "#ffd84a"); for (let i = 0; i < Math.round(ev / 15); i++) { const y = 150 - ((tt * 30 + i * 30) % 100); c.save(); c.globalAlpha = .6; arrow(c, 70 + i * 26, y + 16, 70 + i * 26, y, "#9cc6e6", 2); c.restore(); }
      /* 구름 · 비 */
      [[200, 40], [230, 30], [260, 42]].forEach(([x, y]) => dot(c, x, y, 18 + rain / 12, rain > 60 ? "#8a93a8" : "#dfe4ee"));
      for (let i = 0; i < Math.round(rain / 8); i++) { const x = 180 + (i * 23) % 100, y = 60 + ((tt * 140 + i * 37) % 100); ln(c, [[x, y], [x - 3, y + 8]], "#5a8ac0", 2); }
      /* 강 */
      c.strokeStyle = "#6fb7e8"; c.lineWidth = 4 + river / 6; c.beginPath(); c.moveTo(420, 100); c.quadraticCurveTo(360, 120, 340, 160); c.stroke(); T(c, "강", 405, 86, 13, BL);
      /* 얼음 */
      if (ice) { for (let i = 0; i < 4; i++) { c.save(); c.globalAlpha = .95; rr(c, 20 + i * 60, 150 + (ice > 0 ? 0 : 4), 50, 14, 4, "#f4fbff", "#9cc6e6", 1.5); c.restore(); } T(c, ice > 0 ? "바닷물이 얼어요 (염류는 빠짐)" : "빙하·해빙이 녹아요", 140, 186, 12, INK); }
      /* 염분계 */
      rr(c, 460, 40, 110, 230, 14, "#fff", "#7fa6d6", 2); T(c, "염분", 515, 60, 14, INK);
      const gy = v => 250 - (v - 25) / 17 * 170; ln(c, [[515, 80], [515, 250]], "#e0e6f0", 14); ln(c, [[515, gy(s)], [515, 250]], s > 36 ? RD : s < 32 ? BL : OK, 14);
      [25, 30, 35, 40].forEach(v => T(c, String(v), 488, gy(v), 11, SUB)); T(c, `${s.toFixed(1)} psu`, 515, 285, 16, INK);
    });
    const say = () => { info.innerHTML = `<b class="t">염분은 왜 달라질까?</b><p>증발량, 강수량, 강물 유입량, 얼음을 바꿔 바다의 염분을 <b>37 psu 이상</b>, 또 <b>31 psu 이하</b>로 만들어 보세요.</p>${msg}`; };
    left.append(range("증발량", 0, 100, 5, 50, "", v => { ev = v; }), range("강수량", 0, 100, 5, 50, "", v => { rain = v; }), range("강물 유입량", 0, 100, 5, 30, "", v => { river = v; }),
      pickRow([[0, "얼음 없음"], [1, "바닷물이 얼 때"], [-1, "얼음이 녹을 때"]], 0, v => { ice = v; }),
      askRow("장마철 우리나라 바다의 염분은?", [[0, "높아진다"], [1, "낮아진다"]], x => { msg = x === 1 ? (task("q"), "<p>⭕ 비가 많이 오고 강물이 많이 흘러들어 염분이 낮아져요.</p>") : "<p>❌ 강수량과 강물 유입량을 늘려 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 3-5 우리나라 주변 바다의 수온과 염분 */
  koreasea(box, task) {
    const PTS = [["동해 북부", 131.2, 40.3], ["동해 남부", 130.2, 36.8], ["남해", 128.2, 34.0], ["제주 남쪽", 126.6, 32.3], ["황해 중부", 124.3, 36.2], ["서해 연안", 125.9, 35.4]];
    const V = { 겨울: { 수온: [3, 12, 14, 16, 7, 5], 염분: [34.0, 34.2, 34.4, 34.6, 32.8, 31.8] }, 여름: { 수온: [21, 25, 26, 28, 25, 26], 염분: [33.6, 33.0, 32.0, 32.5, 31.5, 29.5] } };
    let sea = "겨울", vr = "수온", seen = new Set(["겨울수온"]), msg = ""; const info = note(), left = h("div");
    stage(left, 600, 300, (c) => {
      drawKorea(c, undefined, c.ph);
      const vals = V[sea][vr];
      PTS.forEach(([n, lo, la], i) => { const x = KX(lo), y = KY(la), v = vals[i]; const col = vr === "수온" ? tcol(v) : `hsl(${Math.round(mix(50, 200, clamp((v - 29) / 6, 0, 1)))},70%,60%)`; dot(c, x, y, 22, col, "#fff", 2.5); T(c, vr === "수온" ? `${v}°C` : `${v}`, x, y, 13, INK); T(c, n, x, y + 32, 11, "#2a3a5a"); });
      rr(c, 450, 10, 140, 50, 10, "rgba(255,255,255,.85)", "#9aa3b8", 1.5); T(c, `${sea} 표층 ${vr}`, 520, 28, 14, INK); T(c, vr === "수온" ? "단위: °C" : "단위: psu", 520, 48, 11, SUB);
    }, { auto: 1, v: [[130, 4, 470, 296]] });
    const upd = () => { seen.add(sea + vr); if (seen.has("겨울수온") && seen.has("여름수온")) task("temp"); if (seen.has("겨울염분") && seen.has("여름염분")) task("sal"); say(); };
    const say = () => { info.innerHTML = `<b class="t">우리나라 주변 바다</b><p>계절과 자료를 바꿔 가며 수온과 염분을 비교해 보세요. (대략적인 값)</p>${msg}`; };
    left.append(pickRow([["겨울", "겨울 (2월)"], ["여름", "여름 (8월)"]], "겨울", v => { sea = v; upd(); }), pickRow([["수온", "수온"], ["염분", "염분"]], "수온", v => { vr = v; upd(); }),
      quizRow([["남북의 수온 차이가 더 큰 계절은?", ["여름", "겨울"], 1, "겨울에는 남쪽과 북쪽 바다의 수온 차이가 커요."], ["염분이 가장 낮은 바다는?", ["동해", "남해", "황해"], 2, "황해는 큰 강물이 많이 흘러들고 수심이 얕아 염분이 낮아요."], ["여름에 염분이 낮아지는 까닭은?", ["증발량이 많아서", "강수량과 강물 유입량이 많아서", "바닷물이 얼어서"], 1, "여름 장마철에는 비가 많이 오고 강물이 많이 흘러들어요."]], () => task("q"), s => { msg = s; say(); }));
    side(box, left, info); say();
  },

  /* 3-6 장난감 오리의 여행: 대기 대순환과 북태평양 아열대 순환 */
  rubberduck(box, task) {
    let wind = false, go = false, a = 0, loops = 0, msg = ""; const info = note(), left = h("div");
    const cx = 290, cy = 155, rx = 165, ry = 85;
    const pos = t => [cx + rx * Math.cos(t), cy + ry * Math.sin(t)];
    stage(left, 600, 300, (c, dt, tt) => {
      c.fillStyle = SEA; c.fillRect(0, 0, 600, 300);
      poly(c, NP_ASIA, LAND, LST); poly(c, NP_AMER, LAND, LST);
      T(c, "아시아", 35, 40, 13, "#8a7a52"); T(c, "북아메리카", 555, 40, 13, "#8a7a52"); T(c, "북태평양", 290, 155, 15, "#2a5a8a");
      T(c, "북위 45°", 130, 62, 11, SUB); T(c, "북위 15°", 130, 250, 11, SUB); ln(c, [[96, 70], [520, 70]], "rgba(0,0,0,.12)", 1, [4, 4]); ln(c, [[96, 240], [560, 240]], "rgba(0,0,0,.12)", 1, [4, 4]);
      /* 해류 (시계 방향) */
      const CUR = [["북태평양 해류", -1.9, -1.2, BL, "#8a3a6a", 0, -20], ["캘리포니아 해류", -.5, .5, "#2a7bd6", BL, 30, 0], ["북적도 해류", 1.2, 1.95, RD, "#8a3a6a", 0, 20], ["쿠로시오 해류", 2.6, 3.6, RD, RD, -30, 0]];
      CUR.forEach(([n, t0, t1, col, , ox, oy]) => { c.beginPath(); for (let t = t0; t <= t1; t += .05) { const [x, y] = pos(t); c.lineTo(x, y); } c.strokeStyle = n.includes("쿠로시오") ? RD : n.includes("캘리포니아") ? BL : "#6a5ad8"; c.lineWidth = 5; c.stroke(); const [x1, y1] = pos(t1 - .08), [x2, y2] = pos(t1); arrow(c, x1, y1, x2, y2, c.strokeStyle, 5); const [mx, my] = pos((t0 + t1) / 2); T(c, n, mx + ox, my + oy, 12, INK); });
      if (wind) { for (let i = 0; i < 4; i++) { const x = 175 + i * 80; arrow(c, x, 30, x + 45, 30, "#555", 3); arrow(c, x + 45, 280, x, 280, "#555", 3); } T(c, "편서풍", 135, 30, 13, "#444"); T(c, "무역풍", 135, 280, 13, "#444"); }
      if (go) { a += dt * .55; if (a >= Math.PI * 2 * (loops + 1)) { loops++; if (loops === 1) { task("loop"); msg = "<p>오리가 북태평양을 <b>시계 방향</b>으로 한 바퀴 돌았어요. 이 커다란 흐름이 <b>북태평양 아열대 순환</b>이에요.</p>"; say(); } } }
      const [dx, dy] = pos(a + 2.2); c.save(); c.translate(dx, dy); dot(c, 0, 0, 9, "#ffd400", "#b08a00", 1.5); dot(c, 6, -8, 6, "#ffd400", "#b08a00", 1.5); c.fillStyle = "#f08a00"; c.beginPath(); c.moveTo(11, -8); c.lineTo(17, -6); c.lineTo(11, -5); c.fill(); dot(c, 7, -10, 1.2, "#222"); c.restore();
    });
    const say = () => { info.innerHTML = `<b class="t">장난감 오리의 여행</b><p>1992년 북태평양에서 배가 폭풍을 만나 장난감 오리 수만 개가 바다에 떨어졌어요. 오리는 어디로 갔을까요? <b>바람 보기</b>로 대기 대순환을 확인하고 오리를 띄워 보세요.</p>${msg}`; };
    left.append(ctl(btn("바람 보기/숨기기 🌬", () => { wind = !wind; if (wind) task("wind"); say(); }), btn("오리 띄우기 🐤", () => { go = true; })),
      quizRow([["쿠로시오 해류는 어떤 해류일까?", ["난류", "한류"], 0, "저위도에서 고위도로 흐르는 따뜻한 해류(난류)예요."], ["캘리포니아 해류는 어떤 해류일까?", ["난류", "한류"], 1, "고위도에서 저위도로 흐르는 차가운 해류(한류)예요."], ["북적도 해류를 만드는 바람은?", ["무역풍", "편서풍"], 0, "무역풍이 동쪽에서 서쪽으로 불어 북적도 해류가 생겨요."]], () => task("q"), s => { msg = s; say(); }));
    side(box, left, info); say();
  },

  /* 3-6 우리나라 주변의 해류와 조경 수역 */
  koreacurrent(box, task) {
    const CUR = [
      ["쿠로시오 해류", RD, [[123.4, 31.0], [125.0, 31.4], [126.8, 31.8], [128.3, 31.5], [129.6, 31.1]]],
      ["동한 난류", RD, [[127.9, 32.6], [128.8, 34.1], [129.75, 35.2], [129.9, 36.3], [130.0, 37.4], [130.8, 38.3]]],
      ["황해 난류", RD, [[125.8, 32.4], [125.0, 33.6], [124.4, 35.0], [124.0, 36.6], [124.2, 38.0]]],
      ["북한 한류", BL, [[131.8, 42.0], [130.6, 41.0], [129.8, 39.9], [129.6, 39.0], [129.4, 38.2]]]];
    let cur = 0, named = new Set(), sum = false, found = false, msg = ""; const info = note(), left = h("div");
    const g = stage(left, 600, 300, (c, dt, tt) => {
      drawKorea(c);
      CUR.forEach(([n, col, P], i) => { const Q = KP(P); const on = i === cur && named.size < 4; c.save(); c.globalAlpha = named.has(i) || on ? 1 : .35; c.beginPath(); Q.forEach(([x, y], j) => j ? c.lineTo(x, y) : c.moveTo(x, y)); c.strokeStyle = col; c.lineWidth = on ? 7 : 5; c.lineCap = "round"; c.stroke(); arrow(c, Q[Q.length - 2][0], Q[Q.length - 2][1], Q[Q.length - 1][0], Q[Q.length - 1][1], col, on ? 7 : 5); c.restore();
        if (on) { c.save(); c.globalAlpha = .5 + .4 * Math.sin(tt * 5); const [x, y] = Q[2]; dot(c, x, y, 16, null, HI, 4); c.restore(); }
        if (named.has(i)) { const [x, y] = Q[2]; rr(c, x + 8, y - 11, n.length * 12 + 10, 22, 6, "#fff", col, 1.5); T(c, n, x + 13 + n.length * 6, y, 12, col); } });
      if (sum) { const y = KY(38.3); c.save(); c.globalAlpha = .45 + .25 * Math.sin(tt * 4); c.fillStyle = "#3ab06a"; c.beginPath(); c.ellipse(KX(130.2), y, 46, 14, -.15, 0, 7); c.fill(); c.restore(); if (found) T(c, "조경 수역", KX(131.9), y + 26, 14, OK); }
      T(c, "빨강 = 난류, 파랑 = 한류", 500, 290, 12, SUB);
    });
    g.cv.addEventListener("pointerdown", e => { if (named.size < 4) return; const { x, y } = g.at(e); if (Math.hypot(x - KX(130.2), (y - KY(38.3)) * 2.5) < 50) { sum = true; found = true; task("front"); msg = "<p>⭕ 동한 난류와 북한 한류가 만나는 곳, <b>조경 수역</b>이에요! 영양 염류와 플랑크톤이 많아 <b>좋은 어장</b>이 돼요.</p>"; say(); } else { msg = "<p>따뜻한 해류(빨강)와 차가운 해류(파랑)가 동해에서 만나는 곳을 눌러 보세요.</p>"; say(); } });
    const say = () => { info.innerHTML = `<b class="t">우리나라 주변의 해류</b><p>${named.size < 4 ? "깜빡이는 해류의 이름을 골라 보세요." : "이제 지도에서 <b>난류와 한류가 만나는 곳</b>을 눌러 보세요."}</p>${msg}`; };
    left.append(askRow("이 해류의 이름은?", CUR.map(([n], i) => [i, n]), x => { if (named.size >= 4) return; if (x === cur) { named.add(cur); msg = `<p>⭕ ${CUR[cur][0]}예요. ${["적도 부근에서 북쪽으로 흐르는 큰 난류로, 우리나라 난류의 근원이에요.", "남해에서 동해안을 따라 북쪽으로 흘러요.", "황해로 들어가는 난류예요.", "동해안을 따라 남쪽으로 내려오는 한류예요."][cur]}</p>`; cur = [0, 1, 2, 3].find(i => !named.has(i)) ?? 0; if (named.size === 4) task("name"); } else msg = "<p>❌ 흐르는 위치와 색(난류·한류)을 보세요.</p>"; say(); }),
      askRow("여름에 조경 수역은?", [[0, "북쪽으로 이동한다"], [1, "남쪽으로 이동한다"]], x => { msg = x === 0 ? (task("season"), "<p>⭕ 여름에는 동한 난류가 강해져 조경 수역이 <b>북쪽</b>으로, 겨울에는 북한 한류가 강해져 <b>남쪽</b>으로 이동해요.</p>") : "<p>❌ 여름에 더 강해지는 해류를 생각해 보세요.</p>"; say(); }));
    side(box, left, info); say();
  }
};
