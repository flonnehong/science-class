/* 8단원 추가 탐구 모형 (2026-12-05). 차시마다 탐구·참여 활동을 2~3개로 늘리며 만든 모형들.
   교과서(비상교육 중학교 과학 2, 269~294쪽)의 해 보기·탐구·더 해 보기를 화면에서 해 볼 수 있게 다시 만들었다.
   지도서에 따라 연주 시차–거리는 식 없이 비교로만, 등급으로 거리를 구하는 공식은 쓰지 않고, 별의 색은 자세한 온도 값 없이,
   우주 팽창은 적색 편이·허블 법칙 없이 다룬다.
   각 함수는 box 안에 모형을 만들고, task(이름)을 부르면 할 일 하나를 해낸 것으로 친다 */
import { h } from "./fb.js";
import { stage, T, rr, ln, arrow, seg, INK } from "./sims.js";
const SUB = "#58547a", OK = "#0b6b33", RD = "#d93a47", SKY = "#0e1230", PALE = "#cfd6ff", GOLD = "#ffd58a";
const dot = (c, x, y, r, f, s, lw = 2) => { c.beginPath(); c.arc(x, y, r, 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
const glow = (c, x, y, r, col, a = 1) => { const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(.25, col); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const side = (box, left, right) => box.append(h("div", { class: "side" }, left, right));
const note = () => h("div", { class: "why", "aria-live": "polite" });
const btn = (t, f, cls = "tg") => h("button", { type: "button", class: cls, onclick: f }, t);
/* 휴대폰에서는 그림을 키우고 옆으로 밀어 보게 한다 (눌러야 하는 그림용, lesson.css .scrollx) */
const wide = box => { const w = h("div", { class: "scrollx" }); box.append(w, h("p", { class: "hint onlyphone" }, "← 그림을 옆으로 밀어 보세요 →")); return w; };
const rnd = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; // 늘 같은 그림이 나오게
const sky = (c, W, H, n, seed, col = "#aab3e0") => { c.fillStyle = SKY; c.fillRect(0, 0, W, H); const R = rnd(seed); for (let i = 0; i < n; i++) dot(c, R() * W, R() * H, .4 + R() * 1.2, col); };

/* 성운·성단 그림 (그림으로 나타낸 모습). t: em 방출 성운, re 반사 성운, dk 암흑 성운, op 산개 성단, gl 구상 성단 */
function drawObj(c, t, cx, cy, s, seed) {
  const R = rnd(seed), cloud = (col, n, w, hh) => { for (let i = 0; i < n; i++) { const x = cx + (R() - .5) * w, y = cy + (R() - .5) * hh, g = c.createRadialGradient(x, y, 1, x, y, 30 * s); g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, 30 * s, 0, 7); c.fill(); } };
  if (t === "em") { cloud("rgba(255,80,110,.3)", 40, 140 * s, 90 * s); dot(c, cx, cy, 3 * s, "#fff"); }
  if (t === "re") { cloud("rgba(110,160,255,.28)", 34, 120 * s, 80 * s); dot(c, cx, cy, 5 * s, "#fff"); }
  if (t === "dk") { cloud("rgba(255,90,120,.28)", 40, 170 * s, 110 * s); c.fillStyle = "#070a1c"; c.beginPath(); c.moveTo(cx - 30 * s, cy + 60 * s); c.lineTo(cx - 22 * s, cy - 5 * s); c.quadraticCurveTo(cx - 5 * s, cy - 45 * s, cx + 30 * s, cy - 35 * s); c.lineTo(cx + 42 * s, cy - 15 * s); c.lineTo(cx + 18 * s, cy - 5 * s); c.lineTo(cx + 26 * s, cy + 15 * s); c.lineTo(cx + 48 * s, cy + 60 * s); c.fill(); }
  if (t === "op") for (let i = 0; i < 26; i++) dot(c, cx + (R() - .5) * 150 * s, cy + (R() - .5) * 100 * s, (1.5 + R() * 2.5) * s, "#cfe0ff");
  if (t === "gl") for (let i = 0; i < 900; i++) { const r = Math.abs(R() + R() + R() - 1.5) * 55 * s, a = R() * 7; dot(c, cx + Math.cos(a) * r, cy + Math.sin(a) * r, .8 * s, "#ffe9b0"); }
}

export const SIMS5 = {
  /* 8-1 탐구 1: 두 눈으로 번갈아 연필 보기 (시차 체험, 교과서 270쪽 꽃과 나무 그림) */
  eyes(box, task) {
    let eye = -1, d = 60; const seen = {}, info = note(), left = h("div");
    const wallX = e => e * 30 * (1 - 280 / d); // 눈(가운데에서 ±30)에서 연필(가운데)을 지나 벽에 닿는 곳
    stage(left, 720, 300, c => {
      c.fillStyle = "#fffdf5"; c.fillRect(0, 0, 720, 300); T(c, "위에서 본 모습", 170, 16, 15, SUB);
      rr(c, 20, 30, 300, 14, 4, "#d9d3f0"); T(c, "먼 배경(벽)", 170, 58, 13, SUB);
      const ey = 270, pz = 270 - d * 1.3, ex = 170 + eye * 30; [-1, 1].forEach(k => { dot(c, 170 + k * 30, ey, 11, k === eye ? "#fff" : "#e8e5f3", INK, 2.5); dot(c, 170 + k * 30, ey, 5, k === eye ? INK : "#bbb"); if (k !== eye) ln(c, [[170 + k * 30 - 12, ey], [170 + k * 30 + 12, ey]], INK, 3); });
      T(c, "왼쪽 눈", 120, 292, 13, SUB); T(c, "오른쪽 눈", 222, 292, 13, SUB);
      rr(c, 164, pz - 18, 12, 36, 3, "#f2b33d", INK, 2); const wx = ex + (170 - ex) * (ey - 44) / (ey - pz); ln(c, [[ex, ey], [wx, 44]], "#e0366b", 2.5, [6, 5]);
      /* 오른쪽: 눈에 보이는 모습 */
      rr(c, 350, 30, 350, 250, 14, "#eaf6ff", "#cfe3f5", 2); T(c, "눈에 보이는 모습", 525, c.ph ? 66 : 16, 15, SUB);
      ["🌳", "🏠", "🌳", "🌲", "🏠", "🌳", "🌲"].forEach((s, i) => T(c, s, 380 + i * 48, 110, 34));
      ln(c, [[350, 150], [700, 150]], "#b7d7a8", 4);
      const px = Math.max(370, Math.min(680, 525 + wallX(eye) * .9)); rr(c, px - 9, 120, 18, 130, 5, "#f2b33d", INK, 2.5); c.fillStyle = "#f6d7b0"; c.beginPath(); c.moveTo(px - 9, 120); c.lineTo(px, 98); c.lineTo(px + 9, 120); c.fill(); T(c, "연필", px, 268, 14);
    }, { bg: "#fffdf5", v: [[-50, 6, 395, 294], [345, 48, 360, 212]] });
    const say = () => { const ks = Object.keys(seen); info.innerHTML = `<b class="t">${eye < 0 ? "왼쪽" : "오른쪽"} 눈으로 볼 때</b><p>연필은 <b>움직이지 않았는데</b> 보는 눈을 바꾸면 배경에 대한 연필의 위치가 달라 보여요. 이것이 <b>시차</b>예요.</p>${ks.includes("60") && ks.includes("120") ? "<p>연필이 눈에서 <b>가까울수록</b> 위치 차이(시차)가 <b>커요</b>. 멀리 있을수록 작아요.</p>" : "<p class=\"hint\">연필의 거리도 바꾸어 비교해 보세요.</p>"}`; };
    const mark = () => { (seen[d] = seen[d] || new Set()).add(eye); if (seen[d].size === 2) task("both"); if (seen[60]?.size === 2 && seen[120]?.size === 2) task("dist"); say(); };
    left.append(seg([[-1, "왼쪽 눈으로 보기"], [1, "오른쪽 눈으로 보기"]], -1, v => { eye = v; mark(); }), seg([[60, "연필을 눈 가까이"], [120, "연필을 눈에서 멀리"]], 60, v => { d = v; mark(); }));
    side(box, left, info); mark();
  },
  /* 8-1 탐구 3 (해 보기 271쪽): 밤하늘에 보이는 위치로 별의 실제 위치를 작도하기 */
  plxdraw(box, task) {
    const E = { 1: [220, 380], 2: [500, 380] }, ST = { A: [330, 240], B: [380, 110] }, Y = 30;
    const seenAt = (s, e) => E[e][0] + (ST[s][0] - E[e][0]) * (E[e][1] - Y) / (E[e][1] - ST[s][1]);
    const P = []; ["A", "B"].forEach(s => [1, 2].forEach(e => P.push({ s, e, x: seenAt(s, e) })));
    const lines = new Set(), found = new Set(); const info = note();
    const st = stage(wide(box), 720, 450, c => {
      sky(c, 720, 450, 60, 4); ln(c, [[0, Y], [720, Y]], "#4a5280", 1, [3, 5]); T(c, "멀리 있는 별들(배경)", c.ph ? 530 : 714, c.ph ? 78 : 52, 13, "#9aa3d0", "right");
      c.strokeStyle = "#4a5280"; c.setLineDash([5, 6]); c.lineWidth = 2; c.beginPath(); c.ellipse(360, 380, 140, 22, 0, 0, 7); c.stroke(); c.setLineDash([]);
      dot(c, 360, 380, 14, "#ffc400"); T(c, "태양", 360, 408, 13, "#ffe08a"); [1, 2].forEach(e => { dot(c, E[e][0], E[e][1], 9, "#4aa3ff"); T(c, "E" + "₁₂"[e - 1], E[e][0], E[e][1] + 26, 15, "#bcd6ff"); });
      P.forEach(p => { const k = p.s + p.e; if (lines.has(k)) ln(c, [[E[p.e][0], E[p.e][1]], [p.x, Y]], p.s === "A" ? "#ff9fb8" : "#9ad1ff", 2.5); dot(c, p.x, Y, 7, GOLD, lines.has(k) ? "#fff" : null); T(c, p.s + "₁₂"[p.e - 1], p.x, Y + 20, 15, GOLD); });
      ["A", "B"].forEach(s => { if (!found.has(s)) return; const [x, y] = ST[s]; dot(c, x, y, 9, "#fff", GOLD, 3); T(c, "별 " + s, x + 16, y - 4, 16, "#fff", "left");
        const a1 = Math.atan2(E[1][1] - y, E[1][0] - x), a2 = Math.atan2(E[2][1] - y, E[2][0] - x); c.strokeStyle = GOLD; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 30, Math.min(a1, a2), Math.max(a1, a2)); c.stroke(); });
      if (c.ph) T(c, lines.size < 4 ? "A₁, A₂, B₁, B₂를 눌러 선을 그어요" : found.size < 2 ? "두 선이 만나는 곳을 눌러요" : "노란 호 = 별의 시차", 52, 436, 14, "#fff", "left");
      else T(c, lines.size < 4 ? "보이는 위치(A₁, A₂, B₁, B₂)를 눌러 지구에서 선을 그어요" : found.size < 2 ? "두 선이 만나는 곳을 눌러 별의 실제 위치를 표시해요" : "노란 호: 별에서 본 E₁과 E₂ 사이의 각 = 시차", 14, 436, 14, "#fff", "left");
    }, { bg: SKY, v: [[40, 0, 500, 452]] });
    st.cv.addEventListener("click", ev => {
      const q = st.at(ev);
      const hit = P.find(p => Math.hypot(p.x - q.x, Y - q.y) < 26); if (hit) { lines.add(hit.s + hit.e); if (lines.size === 4) task("lines"); say(); return; }
      const s = ["A", "B"].find(s => lines.has(s + 1) && lines.has(s + 2) && Math.hypot(ST[s][0] - q.x, ST[s][1] - q.y) < 28); if (s) { found.add(s); if (found.size === 2) task("mark"); say(); }
      else if (lines.size === 4) { info.innerHTML = `<b class="t">조금 더 정확하게!</b><p>같은 별(A₁과 A₂, B₁과 B₂)에서 그은 <b>두 선이 만나는 곳</b>을 눌러 보세요.</p>`; }
    });
    const say = () => { info.innerHTML = found.size === 2 ? `<b class="t">별 A와 별 B 비교</b><p>밤하늘에서 위치가 더 많이 달라진 별 <b>A의 시차가 더 커요</b>. 작도해 보니 별 A가 별 B보다 지구에 <b>더 가까이</b> 있어요.</p><p>→ 연주 시차는 가까운 별일수록 <b>크고</b>, 멀리 있는 별일수록 <b>작아요</b>.</p><p class="hint">연주 시차 = 시차의 절반. 실제 연주 시차는 1″(초)보다도 작을 만큼 아주 작아요. 모형에서는 크게 나타냈어요.</p>` : found.size ? `<b class="t">별 ${[...found][0]}의 위치를 찾았어요!</b><p>다른 별도 찾아 보세요.</p>` : `<b class="t">별의 실제 위치 찾기</b><p>지구가 E₁에 있을 때 별 A는 <b>A₁</b>에, E₂에 있을 때는 <b>A₂</b>에 있는 것처럼 보여요. 지구에서 보이는 위치로 선을 그으면 그 선 위 어딘가에 별이 있어요.</p><p>${lines.size}/4개의 선을 그었어요.</p>`; };
    box.append(info, h("div", { class: "controls" }, btn("선 모두 지우기", () => { lines.clear(); found.clear(); say(); }))); say();
  },
  /* 8-2 다르게 해 보기 (273쪽): 종이컵 구멍의 빛이 모눈종이 1칸, 4칸, 9칸을 비출 때 */
  grid(box, task) {
    let n = 1; const info = note(), left = h("div");
    stage(left, 720, 300, c => {
      c.fillStyle = "#24263a"; c.fillRect(0, 0, 720, 300); if (c.vi !== 1) { const sx = 70, sy = 150, cell = 22, x = sx + n * 115;
      rr(c, 20, 120, 50, 60, 6, "#cfd3de", INK, 2); T(c, "광원", 45, 196, 13, "#fff"); rr(c, 68, 136, 16, 28, 3, "#f6f0dc"); T(c, "종이컵", 76, 108, 12, "#cfd3de");
      const half = n * cell / 2; c.fillStyle = "rgba(255,230,120,.22)"; c.beginPath(); c.moveTo(84, sy); c.lineTo(x, sy - half); c.lineTo(x, sy + half); c.fill();
      for (let k = 1; k <= 3; k++) { const gx = sx + k * 115; ln(c, [[gx, 60], [gx, 240]], k === n ? "#fff" : "#55597a", k === n ? 4 : 2); T(c, `${k}배 거리`, gx, 262, 14, k === n ? "#ffe08a" : "#8a8fb0"); } }
      if (c.vi === 0) return;
      /* 오른쪽: 모눈종이 앞모습 */
      const ox = 590, oy = 150, g = 24; rr(c, ox - 80, oy - 80, 160, 160, 6, "#fff"); for (let i = -3; i <= 3; i++) { ln(c, [[ox - 80, oy + i * g], [ox + 80, oy + i * g]], "#cde5d6", 1); ln(c, [[ox + i * g, oy - 80], [ox + i * g, oy + 80]], "#cde5d6", 1); }
      const a = Math.min(.95, .95 / (n * n) + .04); c.fillStyle = `rgba(255,200,0,${a})`; c.fillRect(ox - n * g / 2, oy - n * g / 2, n * g, n * g); ln(c, [[ox - n * g / 2, oy - n * g / 2], [ox + n * g / 2, oy - n * g / 2], [ox + n * g / 2, oy + n * g / 2], [ox - n * g / 2, oy + n * g / 2], [ox - n * g / 2, oy - n * g / 2]], "#e08a00", 2);
      T(c, "모눈종이 (앞에서 본 모습)", ox, 22, 14, "#fff"); T(c, `빛이 비추는 칸: ${n * n}칸`, ox, 254, 16, "#ffe08a"); T(c, `1칸이 받는 빛: ${n === 1 ? "1" : "1/" + n * n}`, ox, 280, 16, "#fff");
    }, { bg: "#24263a", v: [[5, 50, 462, 226], [350, 8, 480, 286]] });
    const say = () => { info.innerHTML = `<b class="t">거리 ${n}배 → ${n * n}칸</b><p>같은 양의 빛이 <b>${n * n}칸</b>에 퍼져요. 그래서 1칸이 받는 빛의 밝기는 <b>${n === 1 ? "처음과 같아요" : `1/${n * n}배`}</b>${n === 1 ? "." : "가 돼요."}</p><table class="mt"><tr><th>거리</th><th>1배</th><th>2배</th><th>3배</th></tr><tr><th>비추는 칸</th><td>1칸</td><td>4칸</td><td>9칸</td></tr><tr><th>1칸의 밝기</th><td>1</td><td>1/4</td><td>1/9</td></tr></table><p class="hint">빛의 밝기는 거리의 제곱에 반비례해요.</p>`; };
    left.append(seg([[1, "모눈종이를 1배 거리에"], [2, "2배 거리에"], [3, "3배 거리에"]], 1, v => { n = v; if (v > 1) task("n" + v); say(); })); side(box, left, info); say();
  },
  /* 8-3 별의 등급과 밝기 (274쪽 그림 8-3): 등급 차이에 따른 밝기 비 */
  magstep(box, task) {
    const RAT = ["1", "약 2.5", "약 6.3", "약 16", "약 40", "약 100", "약 250", "약 630"]; let a = 1, b = 2; const info = note(), left = h("div");
    const size = m => 46 - m * 5.2;
    stage(left, 720, 300, c => {
      sky(c, 720, 300, 40, 7); [[a, 200, "별 ①"], [b, 520, "별 ②"]].forEach(([m, x, n]) => { glow(c, x, 120, size(m) * 2, "rgba(255,248,215,.9)"); T(c, n, x, 220, 18, "#fff"); T(c, `${m}등급`, x, 246, 20, GOLD); });
      const d = Math.abs(a - b); if (d) { T(c, a < b ? "별 ①이 더 밝아요" : "별 ②가 더 밝아요", 360, 30, 18, "#fff"); T(c, `${d}등급 차이 → ${RAT[d]}배`, 360, 284, 18, "#ffe08a"); } else T(c, "두 별의 밝기가 같아요", 360, 30, 18, "#fff");
    }, { bg: SKY, v: [[95, 0, 530, 300]] });
    const say = () => { const d = Math.abs(a - b); info.innerHTML = `<b class="t">등급이 작을수록 밝아요</b><p>1등급 차이는 밝기가 약 <b>2.5배</b> 차이 나요.</p>${d ? `<p>${Array(d).fill("2.5").join(" × ")} = <b>${RAT[d]}배</b></p>` : ""}<p class="hint">1등급 별은 6등급 별보다 약 100배 밝아요. 0등급, −1등급처럼 더 밝은 별도 있어요.</p>`; };
    const chk = () => { const d = Math.abs(a - b); if (d === 1) task("one"); if (d === 5) task("five"); say(); };
    const ms = [1, 2, 3, 4, 5, 6].map(m => [m, m + "등급"]);
    left.append(h("p", { class: "hint" }, "별 ①의 등급"), seg(ms, a, v => { a = v; chk(); }), h("p", { class: "hint" }, "별 ②의 등급"), seg(ms, b, v => { b = v; chk(); }));
    side(box, left, info); chk();
  },
  /* 8-4 금속을 가열할 때 빛의 색 (지도서: 전열기·쇳물·용암 예) */
  heat(box, task) {
    const L = [[20, "#6b6e78", "가열 전", "빛이 나지 않아요."], [600, "#9a1d10", "약 600 ℃", "어두운 <b>붉은색</b>으로 빛나기 시작해요."], [900, "#ff5a1f", "약 900 ℃", "밝은 <b>주황색</b>으로 빛나요."], [1100, "#ffd23f", "약 1100 ℃", "<b>노란색</b>으로 빛나요."], [1400, "#fffbe8", "약 1400 ℃", "<b>흰색에 가까운</b> 색으로 빛나요."]];
    let k = 0, t = 0; const info = note(), left = h("div");
    stage(left, 720, 280, (c, dt) => {
      t += dt; c.fillStyle = "#1b1d2b"; c.fillRect(0, 0, 720, 280); const [, col] = L[k];
      for (let i = 0; i < 6; i++) { const fx = 220 + i * 60; c.fillStyle = `rgba(80,140,255,${.5 + .3 * Math.sin(t * 9 + i)})`; c.beginPath(); c.moveTo(fx - 16, 250); c.quadraticCurveTo(fx, 180 + 12 * Math.sin(t * 7 + i), fx + 16, 250); c.fill(); }
      if (k) glow(c, 360, 150, 220, hexA(col, .35), .15);
      rr(c, 160, 130, 400, 40, 18, col, "#000", 2); rr(c, 40, 138, 130, 24, 8, "#5b4636"); T(c, "손잡이", 105, 186, 13, "#bbb");
      T(c, k ? "가열 단계 " + k : "금속 막대", 360, 30, 18, "#fff"); T(c, L[k][2], 360, 210, 20, k ? col : "#bbb");
    }, { bg: "#1b1d2b", v: [[25, 8, 550, 262]] });
    const say = () => { info.innerHTML = `<b class="t">${L[k][2]}</b><p>${L[k][3]}</p><p>빛을 내는 물체는 <b>온도가 높을수록</b> 붉은색 → 주황색 → 노란색 → 흰색에 가까운 색을 띠어요. 용광로의 쇳물, 전열기, 용암도 마찬가지예요.</p><p class="hint">별도 온도에 따라 색이 달라요. 다음 탐구에서 확인해요!</p>`; };
    left.append(seg(L.map((x, i) => [i, i ? "가열 " + i + "단계" : "가열 전"]), 0, v => { k = v; if (v === 1) task("red"); if (v === 3) task("yellow"); if (v === 4) task("white"); say(); })); side(box, left, info); say();
  },
  /* 8-4 해 보기 (276쪽): 밤하늘 별의 색 조사하기. 별을 누르고 색을 골라 표시한다 */
  skycolor(box, task) {
    const C = [["청색", "#7fa6ff"], ["청백색", "#b4ccff"], ["백색", "#ffffff"], ["황백색", "#fff0b8"], ["황색", "#ffd84d"], ["주황색", "#ff9a3d"], ["적색", "#ff5533"]];
    const S = [["베텔게우스", "오리온자리", 6, 120, 80], ["리겔", "오리온자리", 1, 230, 230], ["시리우스", "큰개자리", 2, 380, 170], ["프로키온", "작은개자리", 3, 470, 70], ["카펠라", "마차부자리", 4, 600, 120], ["아크투르스", "목동자리", 5, 640, 250]];
    const PP = [[75, 55], [200, 85], [325, 50], [72, 190], [200, 210], [325, 180]], at = i => st.ph ? PP[i] : [S[i][3], S[i][4]]; // 휴대폰에서는 별을 세 칸씩 두 줄로
    let sel = 0, lined = false; const got = {}, info = note(), msg = h("p", { class: "msg" });
    const st = stage(wide(box), 720, 320, c => {
      sky(c, 720, 320, 90, 11);
      S.forEach(([n, , ci], i) => { const [x, y] = c.ph ? PP[i] : [S[i][3], S[i][4]], X = lined ? c.ph ? 40 + (ci - 1) * 64 : 70 + (ci - 1) * 116 : x, Y = lined ? c.ph ? 130 : 160 : y, up = c.ph && lined && ci % 2; glow(c, X, Y, 34, C[ci][1]); if (i === sel && !lined) dot(c, X, Y, 26, null, "#fff", 2); T(c, n, X, up ? Y - 58 : Y + 40, 14, "#fff"); if (got[i]) T(c, C[ci][0], X, up ? Y - 38 : Y + 60, 13, C[ci][1]); });
      if (lined && c.ph) { arrow(c, 30, 240, 360, 240, "#9aa3d0", 3); T(c, "온도가 높다", 14, 268, 14, "#b4ccff", "left"); T(c, "온도가 낮다", 386, 268, 14, "#ff9a3d", "right"); }
      else if (lined) { arrow(c, 80, 270, 640, 270, "#9aa3d0", 3); T(c, "표면 온도가 높다", 80, 296, 14, "#b4ccff", "left"); T(c, "표면 온도가 낮다", 640, 296, 14, "#ff9a3d", "right"); }
      else T(c, "별을 누른 뒤 아래에서 색을 골라요", 14, c.ph ? 288 : 304, 14, "#9aa3d0", "left");
    }, { bg: SKY, v: [[0, 0, 400, 300]] });
    st.cv.addEventListener("click", e => { if (lined) return; const q = st.at(e), i = S.findIndex((s, i) => Math.hypot(at(i)[0] - q.x, at(i)[1] - q.y) < (st.ph ? 46 : 36)); if (i >= 0) { sel = i; msg.textContent = `${S[i][0]} (${S[i][1]})를 골랐어요. 무슨 색일까요?`; } });
    const say = () => { info.innerHTML = Object.keys(got).length < 6 ? `<b class="t">별의 다양한 색</b><p>별을 하나씩 눌러 무슨 색으로 보이는지 골라 보세요. (${Object.keys(got).length}/6)</p><p class="hint">별의 크기나 밝기는 생각하지 않고 색만 봐요.</p>` : `<b class="t">별의 색은 다양해요!</b><p>별의 색이 다양한 까닭은 별마다 <b>표면 온도</b>가 다르기 때문이에요.</p><p><b>청색</b>에 가까울수록 표면 온도가 <b>높고</b>, <b>적색</b>에 가까울수록 <b>낮아요</b>.</p>${lined ? "<p>가장 뜨거운 별: <b>리겔</b>, 가장 차가운 별: <b>베텔게우스</b></p>" : "<p>‘표면 온도 순서로 줄 세우기’를 눌러 보세요.</p>"}`; };
    const cb = C.map(([n, col], ci) => { const b = btn(n, () => { if (lined) return; const ok = S[sel][2] === ci; msg.textContent = ok ? `⭕ ${S[sel][0]}는 ${n}이에요!` : `❌ 다시 보세요. ${S[sel][0]}의 색과 비교해 봐요.`; if (ok) { got[sel] = 1; const nx = S.findIndex((s, i) => !got[i]); if (nx >= 0) sel = nx; if (Object.keys(got).length === 6) task("all"); } say(); }); const bc = col === "#ffffff" ? "#c9c6dc" : col; b.style.borderColor = bc; b.style.boxShadow = `inset 0 -6px 0 ${bc}`; return b; });
    box.append(h("div", { class: "controls" }, cb), msg, h("div", { class: "controls" }, btn("표면 온도 순서로 줄 세우기", () => { if (Object.keys(got).length < 6) { msg.textContent = "여섯 별의 색을 모두 먼저 찾아 보세요."; return; } lined = !lined; msg.textContent = lined ? "표면 온도가 높은 별부터 줄을 세웠어요." : ""; if (lined) task("sort"); say(); }, "tg pri")), info);
    msg.textContent = `${S[0][0]} (${S[0][1]})를 골랐어요. 무슨 색일까요?`; say();
  },
  /* 8-5 해 보기 과정 3 (281쪽): 우리은하 모형에서 태양계의 위치 표시하기 */
  placeSun(box, task) {
    let v = "top"; const pin = { top: null, side: null }, ok = {}, info = note(), left = h("div"), R = rnd(13);
    const arms = Array.from({ length: 1100 }, () => { const a = R(), arm = Math.floor(R() * 4), th = arm * Math.PI / 2 + a * 3.4, r = 28 + a * 122; return [th + (R() - .5) * .35, r + (R() - .5) * 14, R()]; }), cx = 320, cy = 165;
    const st = stage(left, 640, 340, c => {
      c.fillStyle = SKY; c.fillRect(0, 0, 640, 340);
      if (v === "top") { arms.forEach(([t, r, b]) => dot(c, cx + Math.cos(t) * r, cy + Math.sin(t) * r, 1 + b, `rgba(200,215,255,${.3 + b * .5})`)); c.save(); c.translate(cx, cy); c.rotate(.5); rr(c, -55, -14, 110, 28, 14, "rgba(255,230,170,.9)"); c.restore(); }
      else { glow(c, cx, cy, 70, "rgba(255,235,190,.9)"); c.fillStyle = "rgba(200,215,255,.5)"; c.beginPath(); c.ellipse(cx, cy, 150, 9, 0, 0, 7); c.fill(); }
      ln(c, [[cx - 150, 318], [cx + 150, 318]], "#9aa3d0", 2); ln(c, [[cx - 150, 312], [cx - 150, 324]], "#9aa3d0", 2); ln(c, [[cx + 150, 312], [cx + 150, 324]], "#9aa3d0", 2); T(c, "지름 약 30000 pc", cx, 302, 14, PALE);
      const p = pin[v]; if (p) { if (ok[v]) ln(c, [[cx, cy], [p[0], p[1]]], "#ffc400", 2, [4, 4]); dot(c, p[0], p[1], 7, "#ffc400", "#fff"); T(c, "태양계", p[0], p[1] - 16, 14, "#ffc400"); }
      if (c.ph) T(c, "태양계가 있는 곳을 눌러요", 130, 18, 15, "#fff", "left");
      else T(c, v === "top" ? "위에서 본 우리은하: 태양계가 있는 곳을 눌러요" : "옆에서 본 우리은하: 태양계가 있는 곳을 눌러요", 14, 20, 15, "#fff", "left");
    }, { bg: SKY, v: [[120, 0, 400, 336]] });
    st.cv.addEventListener("click", e => {
      const q = st.at(e), r = Math.hypot(q.x - cx, q.y - cy), pc = Math.round(r * 100 / 500) * 500; pin[v] = [q.x, q.y];
      let good, why;
      if (v === "top") { good = r > 65 && r < 105; why = r <= 65 ? "중심부에 너무 가까워요. 태양계는 중심부가 아니에요." : r >= 105 ? "중심에서 너무 멀어요." : ""; }
      else { good = Math.abs(q.y - cy) < 14 && Math.abs(q.x - cx) > 65 && Math.abs(q.x - cx) < 105; why = Math.abs(q.y - cy) >= 14 ? "태양계는 납작한 원반 안에 있어요." : Math.abs(q.x - cx) <= 65 ? "부풀어 있는 중심부가 아니에요." : Math.abs(q.x - cx) >= 105 ? "중심에서 너무 멀어요." : ""; }
      ok[v] = good; if (good) task(v);
      info.innerHTML = good ? `<b class="t">⭕ 잘 찾았어요!</b><p>중심에서 약 <b>${pc} pc</b>. 태양계는 우리은하 중심에서 약 <b>8500 pc</b> 떨어진 <b>나선팔</b>에 있어요.</p>${ok.top && ok.side ? "<p>우리는 원반 안쪽에서 우리은하를 보기 때문에 밤하늘에 <b>띠 모양의 은하수</b>로 보여요.</p>" : `<p>${v === "top" ? "‘옆에서 본 모습’" : "‘위에서 본 모습’"}에서도 표시해 보세요.</p>`}` : `<b class="t">❌ 다시 생각해 보세요</b><p>지금 누른 곳은 중심에서 약 ${pc} pc예요. ${why}</p><p class="hint">눈금: 지름 30000 pc → 반지름 15000 pc</p>`;
    });
    info.innerHTML = `<b class="t">우리은하 모형 완성하기</b><p>모형에 태양계의 위치를 표시해 보세요. 위에서 본 모습과 옆에서 본 모습 모두 해 보세요.</p>`;
    left.append(seg([["top", "위에서 본 모습"], ["side", "옆에서 본 모습"]], "top", x => { v = x; })); side(box, left, info);
  },
  /* 8-5 은하수 관측: 바라보는 방향에 따라 은하수의 밝기와 폭이 다르다 (281쪽 사고력, 지도서 보충) */
  milkyway(box, task) {
    let dir = "c"; const info = note(), left = h("div"), R = rnd(17), arms = Array.from({ length: 500 }, () => { const a = R(), arm = Math.floor(R() * 4), th = arm * Math.PI / 2 + a * 3.4, r = 12 + a * 95; return [th + (R() - .5) * .35, r + (R() - .5) * 9]; });
    const D = { c: ["우리은하 중심 방향 (궁수자리 쪽, 여름철)", 1, 70, 1400], a: ["중심의 반대 방향 (겨울철)", 0, 30, 500], u: ["원반의 바깥(위쪽) 방향", 0, 0, 120] };
    stage(left, 720, 320, c => {
      c.fillStyle = SKY; c.fillRect(0, 0, 720, 320); if (c.vi !== 1) { const gx = 150, gy = 160, sx = gx + 55, sy = gy + 10;
      arms.forEach(([t, r]) => dot(c, gx + Math.cos(t) * r, gy + Math.sin(t) * r, 1, "rgba(200,215,255,.6)")); glow(c, gx, gy, 30, "rgba(255,235,190,.9)");
      dot(c, sx, sy, 6, "#ffc400", "#fff"); T(c, "태양계", sx, sy + 18, 12, "#ffc400");
      if (dir === "u") { dot(c, sx, sy, 14, null, "#7fe0a0", 3); T(c, "화면 밖 방향을 봐요", gx, 300, 13, "#7fe0a0"); } else { const tx = dir === "c" ? gx : sx + (sx - gx) * 1.4, ty = dir === "c" ? gy : sy + (sy - gy) * 1.4; arrow(c, sx, sy, sx + (tx - sx) * .8, sy + (ty - sy) * .8, "#7fe0a0", 3); }
      T(c, "위에서 본 우리은하", gx, 22, 14, PALE); }
      if (c.vi === 0) return;
      /* 오른쪽: 밤하늘에 보이는 모습 */
      const [, , band, n] = D[dir], ox = 330, ow = 370, oy = 40, oh = 250; c.fillStyle = "#070a1c"; c.fillRect(ox, oy, ow, oh); const Q = rnd(31);
      if (band) { const g = c.createLinearGradient(0, oy + oh / 2 - band, 0, oy + oh / 2 + band); g.addColorStop(0, "rgba(200,210,255,0)"); g.addColorStop(.5, `rgba(220,225,255,${dir === "c" ? .45 : .16})`); g.addColorStop(1, "rgba(200,210,255,0)"); c.fillStyle = g; c.fillRect(ox, oy + oh / 2 - band, ow, band * 2); }
      for (let i = 0; i < n; i++) { const x = ox + Q() * ow, yy = band ? oy + oh / 2 + (Q() + Q() + Q() - 1.5) * band * .9 : oy + Q() * oh; if (yy > oy && yy < oy + oh) dot(c, x, yy, .5 + Q() * 1.1, "#e6ebff"); }
      for (let i = 0; i < 40; i++) dot(c, ox + Q() * ow, oy + Q() * oh, .6 + Q(), "#c9d2ff");
      T(c, "밤하늘에 보이는 모습", ox + ow / 2, 22, 14, PALE); T(c, D[dir][0], ox + ow / 2, 308, 14, "#7fe0a0");
    }, { bg: SKY, v: [[-150, 6, 475, 306], [250, 6, 530, 314]] });
    const say = () => { info.innerHTML = { c: `<b class="t">은하수가 넓고 밝아요</b><p>중심 방향에는 별이 많이 모인 <b>중심부</b>가 있어 은하수가 <b>넓고 밝게</b> 보여요. 여름철 남쪽 하늘의 궁수자리 쪽이에요.</p>`, a: `<b class="t">은하수가 좁고 희미해요</b><p>반대 방향에는 원반의 바깥쪽만 있어 별이 적어요. 그래서 은하수가 <b>좁고 희미하게</b> 보여요.</p>`, u: `<b class="t">은하수가 보이지 않아요</b><p>원반을 벗어난 방향에는 별이 적어 띠가 보이지 않아요. 은하수는 <b>원반 방향</b>으로만 보여요.</p>` }[dir] + `<p class="hint">은하수는 지구에서 본 <b>우리은하의 일부</b>예요. 태양계가 원반 안, 중심에서 벗어난 곳에 있기 때문이에요.</p>`; };
    left.append(seg([["c", "중심 방향 보기"], ["a", "반대 방향 보기"], ["u", "원반 밖 보기"]], "c", v => { dir = v; task(v); say(); })); task("c"); side(box, left, info); say();
  },
  /* 8-6 탐구 (282~283쪽): 천체 관측 프로그램처럼 별자리를 골라 천체를 관측하고 성운·성단으로 분류 */
  skyobs(box, task) {
    const CON = {
      tau: ["황소자리", [[180, 210], [240, 180], [290, 170], [330, 140], [400, 90], [290, 170], [330, 200], [420, 220]], [["플레이아데스성단", "op", 500, 90, "성단", "푸른빛의 별 수십 개가 모여 있다."]]],
      ori: ["오리온자리", [[220, 70], [330, 80], [300, 160], [270, 165], [240, 170], [210, 250], [340, 250], [300, 160]], [["오리온대성운", "em", 260, 215, "성운", "붉은색으로 밝게 빛난다."], ["말머리성운", "dk", 170, 175, "성운", "뒤쪽 별빛을 가려 어둡게 보인다."]]],
      sgr: ["궁수자리", [[220, 140], [300, 120], [350, 160], [330, 220], [250, 230], [220, 140], [280, 80], [300, 120]], [["석호성운", "em", 160, 110, "성운", "붉은빛의 구름처럼 빛난다."], ["M22 구상 성단", "gl", 400, 90, "성단", "아주 많은 별이 공 모양으로 빽빽하다."]]],
      sco: ["전갈자리", [[400, 60], [380, 100], [350, 140], [320, 190], [300, 240], [250, 260], [200, 240], [190, 200]], [["M4 구상 성단", "gl", 440, 160, "성단", "많은 별이 공 모양으로 모여 있다."]]]
    };
    let k = "tau", sel = null; const vis = new Set(["tau"]), rec = {}, info = note(), tb = h("table", { class: "mt" }), msg = h("p", { class: "msg" });
    const all = Object.values(CON).flatMap(x => x[2]);
    const st = stage(wide(box), 720, 300, c => {
      sky(c, 720, 300, 80, 3); const [n, L, O] = CON[k]; if (c.vi !== 1) {
      ln(c, L.map(p => [p[0] * .82, p[1]]), "rgba(140,160,230,.6)", 2); L.forEach(p => dot(c, p[0] * .82, p[1], 3.5, "#fff"));
      O.forEach(o => { dot(c, o[2] * .82, o[3], 16, null, sel === o ? GOLD : "#7fe0a0", 2); T(c, rec[o[0]] ? o[0] : "?", c.ph && rec[o[0]] ? Math.max(90, Math.min(374, o[2] * .82)) : o[2] * .82, o[3] + 28, 13, sel === o ? GOLD : "#7fe0a0"); });
      T(c, n, c.ph ? 24 : 14, 20, 17, "#fff", "left"); } if (c.vi === 0) return; rr(c, 450, 20, 255, 255, 12, "#070a1c", "#3a4170", 2);
      if (sel) { c.save(); c.beginPath(); c.rect(452, 22, 251, 251); c.clip(); drawObj(c, sel[1], 578, 148, 1.15, 5); c.restore(); T(c, "확대해서 본 모습 (그림)", 578, 262, 12, "#9aa3d0"); } else T(c, "초록 동그라미를 눌러요", 578, 148, 14, "#9aa3d0");
    }, { bg: SKY, v: [[14, 0, 430, 292], [320, 12, 515, 272]] });
    st.cv.addEventListener("click", e => { const q = st.at(e), o = CON[k][2].find(o => Math.hypot(o[2] * .82 - q.x, o[3] - q.y) < 26); if (o) { sel = o; msg.textContent = `${o[0]}: ${o[5]} 성운일까, 성단일까?`; } });
    const draw = () => { const n = Object.keys(rec).length; tb.innerHTML = `<tr><th>이름</th><th>위치</th><th>분류</th></tr>` + all.filter(o => rec[o[0]]).map(o => `<tr><td>${o[0]}</td><td>${Object.values(CON).find(x => x[2].includes(o))[0]}</td><td>${o[4]}</td></tr>`).join(""); info.innerHTML = n < all.length ? `<b class="t">관측 기록 (${n}/${all.length})</b><p class="hint">성운은 성간 물질의 <b>밝기</b>를, 성단은 별이 <b>모여 있는 정도</b>를 보며 기록해요.</p>` : `<b class="t">관측 끝!</b><p><b>성운</b>: 성간 물질이 모여 구름처럼 보여요. 밝게 빛나기도, 어둡게 보이기도 해요.</p><p><b>성단</b>: 수많은 별이 무리를 이뤄요. 엉성하게, 또는 공 모양으로 빽빽하게 모여 있어요.</p>`; info.append(tb); };
    const pick = ans => { if (!sel) { msg.textContent = "먼저 천체(초록 동그라미)를 눌러 보세요."; return; } if (sel[4] === ans) { rec[sel[0]] = 1; msg.textContent = `⭕ ${sel[0]}는 ${ans}이에요.`; if (Object.keys(rec).length === all.length) task("cls"); } else msg.textContent = ans === "성단" ? "❌ 별이 모여 있나요, 구름처럼 보이나요?" : "❌ 구름처럼 보이나요, 별이 모여 있나요?"; draw(); };
    box.append(seg(Object.entries(CON).map(([id, x]) => [id, x[0]]), k, v => { k = v; sel = null; vis.add(v); if (vis.size === 4) task("see"); msg.textContent = ""; }), msg, h("div", { class: "controls" }, btn("성운으로 기록", () => pick("성운"), "tg pri"), btn("성단으로 기록", () => pick("성단"), "tg pri")), info); draw();
  },
  /* 8-6 해 보기 (285쪽): 향 연기 상자로 성운 모형, 엘이디 전구로 성단 모형 만들기 */
  nebmodel(box, task) {
    let m = "neb", light = "side", cel = "none", led = "loose"; const did = new Set(), info = note(), left = h("div"), R = rnd(8), smoke = Array.from({ length: 60 }, () => [R(), R(), R()]);
    stage(left, 640, 300, (c, dt, t) => {
      c.fillStyle = "#1b1d2b"; c.fillRect(0, 0, 640, 300);
      if (m === "neb") {
        rr(c, 170, 60, 300, 190, 10, "#2a2d44", "#8a8fb0", 3); T(c, "향 연기를 가둔 상자", 320, 40, 15, "#fff");
        const lit = light === "side", col = cel === "red" ? "255,110,120" : cel === "blue" ? "120,160,255" : "235,235,235";
        if (!lit) { const g = c.createRadialGradient(320, 155, 5, 320, 155, 120); g.addColorStop(0, `rgba(${col},.95)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(175, 65, 290, 180); }
        smoke.forEach(([a, b, s]) => { const x = 220 + a * 200 + Math.sin(t + s * 6) * 8, y = 90 + b * 130; const g = c.createRadialGradient(x, y, 1, x, y, 26); g.addColorStop(0, lit ? `rgba(${col},.32)` : "rgba(10,10,20,.55)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, 26, 0, 7); c.fill(); });
        if (lit) { rr(c, 70, 140, 80, 30, 6, "#ffd23f", INK, 2); T(c, "손전등", 110, 186, 13, "#fff"); c.fillStyle = `rgba(${col},.18)`; c.beginPath(); c.moveTo(150, 155); c.lineTo(320, 90); c.lineTo(320, 220); c.fill(); T(c, c.ph ? "옆 구멍" : "옆 구멍으로 비춤", 110, 120, 12, "#cfd3de"); }
        else { T(c, "손전등을 상자 뒤에서 내 쪽으로 비춤", 320, 280, 13, "#cfd3de"); }
        dot(c, 590, 155, 16, "#fff", INK); dot(c, 584, 155, 6, INK); T(c, "보는 쪽", 590, 186, 12, "#fff");
      } else {
        T(c, "엘이디(LED) 전구 줄", 320, 30, 15, "#fff"); const N = 60, Q = rnd(4);
        for (let i = 0; i < N; i++) { let x, y; if (led === "loose") { x = 80 + (i % 12) * 42 + Q() * 20; y = 70 + Math.floor(i / 12) * 42 + Q() * 20; } else { const r = Math.abs(Q() + Q() + Q() - 1.5) * 70, a = Q() * 7; x = 320 + Math.cos(a) * r; y = 160 + Math.sin(a) * r; } glow(c, x, y, 12, "rgba(255,240,190,.9)"); dot(c, x, y, 2.5, "#fff"); }
      }
    }, { bg: "#1b1d2b", v: [[45, 18, 592, 278]] });
    const say = () => { info.innerHTML = m === "neb" ? (light === "side" ? `<b class="t">${cel === "red" ? "붉게 빛나는 성운" : "빛나는 성운"}처럼 보여요</b><p>연기(성간 물질)가 비춘 빛을 받아 구름처럼 밝게 보여요. 주변 별빛을 <b>반사</b>해 밝게 보이는 <b>반사 성운</b>과 닮았어요.</p>${cel === "red" ? "<p>붉게 빛나는 모습은 <b>방출 성운</b>을 나타낼 수 있어요. 실제 방출 성운은 주변 별빛을 흡수해 가열되어 <b>스스로</b> 빛을 내요.</p>" : ""}` : `<b class="t">어두운 성운처럼 보여요</b><p>연기가 뒤에서 오는 빛을 <b>가로막아</b> 어둡게 보여요. 뒤쪽 별빛을 가로막는 <b>암흑 성운</b>과 닮았어요.</p>`) : (led === "loose" ? `<b class="t">산개 성단 모형</b><p>별(전구)이 <b>일정한 모양 없이 엉성하게</b> 모여 있어요. 수십~수만 개의 별로 이루어져요.</p>` : `<b class="t">구상 성단 모형</b><p>별(전구)이 <b>공 모양으로 빽빽하게</b> 모여 있어요. 수만~수십만 개의 별로 이루어져요.</p>`); };
    const chk = () => { if (m === "neb") did.add("n_" + light); else did.add("c_" + led); if (did.has("n_side") && did.has("n_back")) task("neb"); if (did.has("c_loose") && did.has("c_ball")) task("clu"); say(); };
    const nebC = h("div", {}, seg([["side", "손전등을 옆에서 비추기"], ["back", "손전등을 뒤에서 비추기"]], "side", v => { light = v; chk(); }), seg([["none", "셀로판지 없음"], ["red", "빨간 셀로판지"], ["blue", "파란 셀로판지"]], "none", v => { cel = v; chk(); }));
    const cluC = seg([["loose", "전구를 엉성하게 펼치기"], ["ball", "전구를 공 모양으로 뭉치기"]], "loose", v => { led = v; chk(); }); cluC.hidden = true;
    left.append(seg([["neb", "성운 모형"], ["clu", "성단 모형"]], "neb", v => { m = v; nebC.hidden = v !== "neb"; cluC.hidden = v === "neb"; chk(); }), nebC, cluC); side(box, left, info); chk();
  },
  /* 8-7 어느 은하에서 보아도 다른 은하가 멀어진다 (오개념 지도: 우리은하는 우주의 중심이 아니다) */
  nocenter(box, task) {
    const R = rnd(23), G = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) G.push([-250 + i * 100 + (R() - .5) * 40, -120 + j * 80 + (R() - .5) * 30]);
    let ref = 8, s = 1, play = false; const refs = new Set(), info = note();
    const st = stage(wide(box), 720, 340, (c, dt) => {
      if (play) { s = Math.min(1.5, s + dt * .25); if (s >= 1.5) { play = false; task("play"); say(); } }
      c.fillStyle = SKY; c.fillRect(0, 0, 720, 340); const [rx, ry] = G[ref];
      G.forEach(([x, y], i) => { const X = 360 + (x - rx) * s * .85, Y = 170 + (y - ry) * s * .85, X0 = 360 + (x - rx) * .85, Y0 = 170 + (y - ry) * .85; if (i !== ref && s > 1.02) arrow(c, X0, Y0, X, Y, "rgba(127,224,160,.8)", 2); c.save(); c.translate(X, Y); c.rotate(i); c.fillStyle = i === ref ? "rgba(255,210,80,.9)" : "rgba(200,215,255,.8)"; c.beginPath(); c.ellipse(0, 0, 13, 6, 0, 0, 7); c.fill(); c.restore(); if (i === ref) T(c, "기준 은하", X, Y - 20, 14, GOLD); });
      if (c.ph) { T(c, "초록 화살표: 멀어진 거리", 122, 18, 14, "#7fe0a0", "left"); T(c, "은하를 눌러 기준을 바꿔요", 122, 352, 14, "#cfd6ff", "left"); }
      else T(c, "은하를 눌러 기준을 바꿔요 · 초록 화살표: 멀어진 거리", 14, 326, 14, "#9aa3d0", "left");
    }, { bg: SKY, v: [[110, 0, 500, 368]] });
    st.cv.addEventListener("click", e => { const q = st.at(e), [rx, ry] = G[ref]; const i = G.findIndex(([x, y]) => Math.hypot(360 + (x - rx) * s * .85 - q.x, 170 + (y - ry) * s * .85 - q.y) < (st.ph ? 32 : 22)); if (i >= 0) { ref = i; refs.add(i); s = 1; play = false; if (refs.size >= 3) task("three"); say(); } });
    const say = () => { const [rx, ry] = G[ref], ds = G.map(([x, y]) => Math.hypot(x - rx, y - ry) / 50).filter(d => d > 0).sort((a, b) => a - b), near = ds[0], far = ds[ds.length - 1], k = s > 1.02 ? s : 1.5;
      info.innerHTML = `<b class="t">기준 은하에서 본 다른 은하</b><table class="mt"><tr><th></th><th>처음 거리</th><th>팽창 후</th><th>멀어진 거리</th></tr><tr><th>가까운 은하</th><td>${near.toFixed(1)}</td><td>${(near * k).toFixed(1)}</td><td>${(near * (k - 1)).toFixed(1)}</td></tr><tr><th>먼 은하</th><td>${far.toFixed(1)}</td><td>${(far * k).toFixed(1)}</td><td>${(far * (k - 1)).toFixed(1)}</td></tr></table><p>어느 은하를 기준으로 해도 <b>모든 은하가 멀어지고</b>, <b>멀리 있는 은하일수록 더 많이</b> 멀어져요. → 우주 팽창에는 <b>특별한 중심이 없어요</b>. 우리은하도 우주의 중심이 아니에요.</p><p class="hint">거리는 모형의 눈금이에요. 기준 은하를 ${Math.min(3, refs.size)}/3개 바꿔 봤어요.</p>`; };
    box.append(h("div", { class: "controls" }, btn("우주 팽창시키기 ▶", () => { s = 1; play = true; }, "tg pri"), btn("처음으로", () => { s = 1; play = false; })), info); refs.add(ref); say();
  },
  /* 8-7 더 해 보기 (287쪽 사고력): 시간을 거슬러 과거의 우주 보기 */
  rewind(box, task) {
    let ago = 0; const R = rnd(41), G = Array.from({ length: 34 }, () => [(R() - .5) * 640, (R() - .5) * 280, R() * 7]), info = note(), left = h("div");
    stage(left, 700, 320, c => {
      c.fillStyle = SKY; c.fillRect(0, 0, 700, 320); const k = Math.max(.04, 1 - ago / 138 * .96), q = c.ph ? .64 : 1;
      if (ago >= 138) { glow(c, 350, 160, 60, "rgba(255,230,180,.95)"); T(c, "우주의 탄생 (약 138억 년 전)", 350, 270, 17, GOLD); }
      else { G.forEach(([x, y, a]) => { c.save(); c.translate(350 + x * k * q, 160 + y * k); c.rotate(a); c.fillStyle = "rgba(200,215,255,.85)"; c.beginPath(); c.ellipse(0, 0, 11 * Math.max(.4, k), 5 * Math.max(.4, k), 0, 0, 7); c.fill(); c.restore(); }); const w = 640 * k * q; ln(c, [[350 - w / 2, 300], [350 + w / 2, 300]], "#7fe0a0", 3); }
      T(c, ago ? `지금부터 약 ${ago}억 년 전` : "지금의 우주", c.ph ? 142 : 14, 22, 17, "#fff", "left"); T(c, "(모형: 크기는 실제 비율이 아니에요)", c.ph ? 560 : 686, c.ph ? 320 : 22, 12, "#9aa3d0", "right");
    }, { bg: SKY, v: [[130, 0, 440, 336]] });
    const say = () => { info.innerHTML = ago >= 138 ? `<b class="t">약 138억 년 전</b><p>과학자들은 우주가 약 <b>138억 년 전</b>에 탄생한 뒤 특별한 중심 없이 <b>모든 방향으로</b> 계속 팽창해 왔다고 추정해요.</p>` : ago ? `<b class="t">과거의 우주</b><p>시간을 거슬러 갈수록 우주의 크기가 <b>작아지고</b> 은하 사이의 거리가 <b>가까워져요</b>.</p>` : `<b class="t">지금의 우주</b><p>우주는 지금도 팽창하고 있어요. 시간을 거슬러 올라가 볼까요?</p>`; };
    const sl = h("input", { type: "range", min: 0, max: 138, step: 1, value: 0, oninput: e => { ago = +e.target.value; o.textContent = ago ? `약 ${ago}억 년 전` : "지금"; if (ago >= 100) task("past"); if (ago >= 138) task("birth"); say(); } }), o = h("b", {}, "지금");
    left.append(h("label", { class: "rg" }, "시간 거슬러 가기", sl, o)); side(box, left, info); say();
  },
  /* 8-8 사고력 (290쪽): 지상 망원경과 우주 망원경으로 관측하기 */
  scope(box, task) {
    let where = "ground", wx = "clear", time = "night"; const did = new Set(), info = note(), left = h("div"), R = rnd(19), S = Array.from({ length: 60 }, () => [R() * 640, R() * 260, .6 + R() * 1.8]);
    stage(left, 640, 300, (c, dt, t) => {
      const g = where === "ground", day = g && time === "day"; c.fillStyle = day ? "#8ec5ff" : "#050716"; c.fillRect(0, 0, 640, 300);
      if (!day) { S.forEach(([x, y, r], i) => { const j = g ? Math.sin(t * 13 + i) * 1.6 : 0, bl = g ? 2.4 : 1; glow(c, x + j, y + j * .6, r * 3 * bl, `rgba(230,235,255,${g ? .35 + .25 * Math.sin(t * 9 + i * 2) : .9})`); if (!g) dot(c, x, y, r * .7, "#fff"); }); c.save(); c.translate(470, 140); c.rotate(-.4); const gg = c.createRadialGradient(0, 0, 2, 0, 0, g ? 60 : 50); gg.addColorStop(0, `rgba(255,240,210,${g ? .5 : .95})`); gg.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = gg; c.scale(1.6, .6); c.beginPath(); c.arc(0, 0, g ? 60 : 50, 0, 7); c.fill(); c.restore(); T(c, "은하", 470, 196, 13, "#cfd6ff"); }
      if (g && wx === "cloud") for (let i = 0; i < 14; i++) { const x = (i * 97 + t * 15) % 760 - 60, y = 60 + (i % 4) * 60; const cg = c.createRadialGradient(x, y, 5, x, y, 90); cg.addColorStop(0, "rgba(160,165,180,.95)"); cg.addColorStop(1, "rgba(160,165,180,0)"); c.fillStyle = cg; c.beginPath(); c.arc(x, y, 90, 0, 7); c.fill(); }
      T(c, g ? "지상 천체 망원경으로 본 모습" : "우주 망원경으로 본 모습", c.ph ? 192 : 14, 20, 16, day ? INK : "#fff", "left");
    }, { bg: "#050716", v: [[180, 0, 420, 270]] });
    const say = () => { const g = where === "ground"; info.innerHTML = g ? `<b class="t">지상 망원경</b><p>빛이 <b>대기</b>를 지나며 흔들려 별이 반짝이고 흐릿하게 보여요.${wx === "cloud" ? " <b>구름</b>이 끼면 관측할 수 없어요." : ""}${time === "day" ? " <b>낮</b>에는 하늘이 밝아 별을 볼 수 없어요." : ""}</p>` : `<b class="t">우주 망원경</b><p>대기 밖 우주에 있어 대기의 방해를 받지 않아요. 날씨나 낮과 밤에 상관없이 <b>선명하게</b> 관측할 수 있어요.</p>`; info.innerHTML += `<p class="hint">우주 망원경: 우주에서 다양한 천체와 우주의 환경을 관측하며 우주를 탐사해요.</p>`; };
    const chk = () => { did.add(where); if (did.has("ground") && did.has("space")) task("both"); if (where === "ground" && (wx === "cloud" || time === "day")) task("cond"); say(); };
    left.append(seg([["ground", "지상 망원경"], ["space", "우주 망원경"]], "ground", v => { where = v; chk(); }), seg([["clear", "맑은 날"], ["cloud", "구름 낀 날"]], "clear", v => { wx = v; chk(); }), seg([["night", "밤"], ["day", "낮"]], "night", v => { time = v; chk(); })); side(box, left, info); chk();
  },
  /* 8-9 탐구 (292쪽): 탐사 대상에 알맞은 탐사 방법 고르기 */
  mission(box, task) {
    const TG = { moon: ["달", "#c9c9c9", "약 38만 km · 며칠~몇 달이면 도착"], mars: ["화성", "#c1440e", "가장 가까울 때 약 5600만 km · 약 7개월"], jup: ["목성의 위성", "#d9b38c", "약 6억 km 이상 · 몇 년"], gal: ["먼 은하", "#cfd6ff", "너무 멀어 탐사선이 갈 수 없어요"] };
    const MT = { orb: "탐사선 (궤도를 돌며 탐사)", land: "착륙선·탐사 차", tel: "우주 망원경" };
    const FIT = { moon: { orb: [2, "다누리처럼 달 주위를 돌며 자원 지도를 만들 수 있어요."], land: [2, "아폴로 11호처럼 직접 착륙해 암석을 조사할 수 있어요."], tel: [1, "볼 수는 있지만, 가까우므로 직접 가는 것이 더 자세해요."] }, mars: { orb: [2, "화성 주위를 돌며 표면 전체를 촬영할 수 있어요."], land: [2, "퍼서비어런스처럼 흙과 암석을 직접 채취할 수 있어요."], tel: [1, "볼 수는 있지만 자세히 조사하기 어려워요."] }, jup: { orb: [2, "탐사선이 몇 년 동안 날아가 위성 주위를 돌며 탐사할 수 있어요."], land: [1, "아주 멀고 환경이 혹독해 아직은 매우 어려워요."], tel: [1, "볼 수는 있지만 너무 작게 보여요."] }, gal: { orb: [0, "너무 멀어 탐사선이 갈 수 없어요."], land: [0, "은하에 착륙할 수 없어요."], tel: [2, "우주 망원경으로 대기의 방해 없이 관측해요. 예: 제임스 웹 우주 망원경"] } };
    let tg = "moon", mt = "orb"; const fits = new Set(), seen = new Set(["moon"]), info = note(), left = h("div");
    stage(left, 640, 260, (c, dt, t) => {
      sky(c, 640, 260, 70, 15); dot(c, 70, 200, 34, "#3d7bd9"); T(c, "지구", 70, 248, 13, PALE); const [n, col] = TG[tg];
      if (tg === "gal") { c.save(); c.translate(540, 90); c.rotate(-.4); c.scale(1.6, .6); glow(c, 0, 0, 50, "rgba(255,235,200,.9)"); c.restore(); } else dot(c, 540, 90, tg === "moon" ? 22 : tg === "mars" ? 26 : 18, col);
      T(c, n, 540, 140, 15, "#fff"); T(c, TG[tg][2], 320, 24, 14, GOLD);
      const f = (t * .25) % 1, [ok] = FIT[tg][mt];
      if (mt === "tel") { const x = 160, y = 120 + Math.sin(t) * 6; rr(c, x - 24, y - 8, 48, 16, 4, "#cfd3de"); ln(c, [[x + 24, y], [520, 90]], "rgba(255,230,140,.5)", 2, [4, 6]); T(c, "우주 망원경", x, y + 22, 12, "#cfd3de"); }
      else if (ok) { const x = 110 + f * 400, y = 190 - f * 100 - Math.sin(f * Math.PI) * 40; T(c, mt === "land" && f > .9 ? "🚙" : "🚀", x, y, 24); if (f > .9) T(c, mt === "orb" ? "궤도 진입!" : "착륙!", 540, 170, 15, "#7fe0a0"); }
      else T(c, "갈 수 없어요", 320, 150, 18, "#ff8a8a");
    }, { bg: SKY, v: [[15, 0, 590, 262]] });
    const say = () => { const [ok, w] = FIT[tg][mt]; info.innerHTML = `<b class="t">${TG[tg][0]} × ${MT[mt]}</b><p>${["❌ 알맞지 않아요.", "△ 가능하지만 가장 알맞지는 않아요.", "⭕ 알맞아요!"][ok]} ${w}</p><p class="hint">탐사 목표와 대상에 맞는 방법을 골라야 해요. 알맞은 짝 ${fits.size}개 찾음 · 대상 ${seen.size}/4곳 살펴봄</p>`; };
    const chk = () => { seen.add(tg); if (FIT[tg][mt][0] === 2) fits.add(tg + mt); if (fits.size >= 3) task("fit"); if (seen.size === 4) task("all"); say(); };
    left.append(seg(Object.entries(TG).map(([k, x]) => [k, x[0]]), tg, v => { tg = v; chk(); }), seg(Object.entries(MT).map(([k, x]) => [k, x]), mt, v => { mt = v; chk(); })); side(box, left, info); chk();
  }
};
function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
