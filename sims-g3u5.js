/* 3학년 5단원 자극과 반응 움직이는 모형 (2026-12-06).
   2022 개정 교육과정 [9과20-01]~[9과20-03]와 비상교육 중학교 과학 3 차례(5단원 8개 소단원)에 맞추었다.
   학생들이 직접 해 볼 수 있는 활동(맹점 찾기, 자 잡기 반응 시간)과 친숙한 장면(터널 속 귀 먹먹함, 코 막고 먹기, 밥 먹은 뒤 혈당)으로 만들었다.
   - 모형 이름은 다른 단원과 겹치지 않게 짓는다(lesson.js가 겹치면 오류로 알린다).
   각 함수는 box 안에 모형을 만들고, task(이름)을 부르면 할 일 하나를 해낸 것으로 친다 */
import { h } from "./fb.js";
import { stage, T, rr, ln, arrow, range, INK } from "./sims.js";
const SUB = "#58547a", OK = "#0b6b33", RD = "#d93a47", BL = "#2265c9", OR = "#e07a1f", HI = "#ffb300";
const dot = (c, x, y, r, f, s, lw = 2) => { c.beginPath(); c.arc(x, y, Math.max(.1, r), 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
const ell = (c, x, y, rx, ry, f, s, lw = 2) => { c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
const side = (box, left, right) => box.append(h("div", { class: "side" }, left, right));
const note = () => h("div", { class: "why", "aria-live": "polite" });
const btn = (t, f, cls = "tg") => h("button", { type: "button", class: cls, onclick: f }, t);
const ctl = (...a) => h("div", { class: "controls" }, ...a);
const bin = (t, on, f) => btn(t, f, "bin" + (on ? " on" : ""));
const pickRow = (items, on, f) => { const row = ctl(); items.forEach(([v, t]) => row.append(bin(t, v === on, e => { [...row.children].forEach(b => b.classList.toggle("on", b === e.currentTarget)); f(v); }))); return row; };
/* 질문 한 줄: 보기 단추를 누르면 f(값) */
const askRow = (lab, items, f) => { const row = ctl(h("b", { class: "qlab" }, lab)); items.forEach(([v, t]) => row.append(btn(t, e => { [...row.querySelectorAll("button")].forEach(b => b.classList.toggle("on", b === e.currentTarget)); f(v); }, "bin"))); return row; };
/* 문제 여러 개를 하나씩: qs = [[질문, 보기들, 정답 번호, 풀이]] */
const quizRow = (qs, done, say) => {
  const wrap = h("div"); let i = 0;
  const show = () => { wrap.innerHTML = ""; if (i >= qs.length) { wrap.append(h("p", { class: "qlab" }, "✔ 모두 맞혔어요!")); return; } const [q, o, a, e] = qs[i]; wrap.append(askRow(`(${i + 1}/${qs.length}) ${q}`, o.map((t, k) => [k, t]), v => { if (v === a) { say(`<p>⭕ ${e}</p>`); i++; if (i >= qs.length) done(); setTimeout(show, 500); } else say("<p>❌ 다시 생각해 보세요.</p>"); })); };
  show(); return wrap;
};
const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const mix = (a, b, t) => a + (b - a) * t;
/* 꺾은선 위의 위치 (s: 0~1) */
const along = (P, s) => { const L = []; let tot = 0; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(d); tot += d; } let r = clamp(s, 0, 1) * tot; for (let i = 0; i < L.length; i++) { if (r <= L[i] || i === L.length - 1) { const k = L[i] ? Math.min(1, r / L[i]) : 0; return [mix(P[i][0], P[i + 1][0], k), mix(P[i][1], P[i + 1][1], k), i]; } r -= L[i]; } return [...P[P.length - 1], L.length - 1]; };
/* 이름표: (x,y)에서 (tx,ty)로 선을 긋고 둥근 상자에 글자 */
const tag = (c, x, y, tx, ty, s, col = INK) => { ln(c, [[x, y], [tx, ty]], col, 1.5); const z = Math.max(13, c.tz || 0), w = s.length * z + (c.ph ? 6 : 16), th = c.ph ? z * 1.4 : 24; if (c.ph) { tx = Math.max(w / 2 + 3, Math.min(597 - w / 2, tx)); ty = Math.max(th / 2 + 1, Math.min(299 - th / 2, ty)); } rr(c, tx - w / 2, ty - th / 2, w, th, 8, "#fff", col, 1.5); T(c, s, tx, ty, 13, col); };
const glow = (c, x, y, r, tt) => { c.save(); c.globalAlpha = .55 + .35 * Math.sin(tt * 5); dot(c, x, y, r, null, HI, 5); c.restore(); };
const box2 = (c, x, y, w, hh, s, f, st, z = 14) => { rr(c, x - w / 2, y - hh / 2, w, hh, 10, f, st, 2); T(c, s, x, y, z); };

/* ---------- 눈 단면 그리기 ---------- */
const EYE = { cx: 300, cy: 150, R: 105 };
function drawEye(c, o) {
  const { cx, cy, R } = o, pu = o.pupil ?? 14, lx = o.lens ?? 11, fx = cx - R;
  ln(c, [[cx + (R - 12) * Math.cos(.35), cy + (R - 12) * Math.sin(.35)], [cx + R + 60, cy + 58]], "#e0b440", 18);
  ln(c, [[cx + (R - 12) * Math.cos(.35), cy + (R - 12) * Math.sin(.35)], [cx + R + 60, cy + 58]], "#f6d36b", 12);
  dot(c, cx, cy, R - 2, "#eef6ff");
  c.lineCap = "butt";
  [[R, "#e8e1d2", 9], [R - 8, "#6e4536", 6], [R - 13, "#f39ab0", 5]].forEach(([r, col, w]) => { c.beginPath(); c.arc(cx, cy, r, -2.42, 2.42); c.strokeStyle = col; c.lineWidth = w; c.stroke(); });
  c.beginPath(); c.arc(cx, cy, R + 4.5, -2.42, 2.42); c.strokeStyle = "#a99f8a"; c.lineWidth = 1.5; c.stroke();
  /* 각막 */
  c.beginPath(); c.arc(fx + 52, cy, 64, Math.PI - 1.02, Math.PI + 1.02); c.strokeStyle = "#7fb6e0"; c.lineWidth = 4; c.stroke();
  /* 섬모체와 진대 */
  const cs = o.ciliary ?? 1;
  [-1, 1].forEach(sg => { ell(c, fx + 30, cy + sg * 66, 8 * cs, 12, "#d77a8a", "#9c4a5a", 1.5); ln(c, [[fx + 33, cy + sg * 56], [fx + 40, cy + sg * 36]], "#b9a0a8", 1.2); ln(c, [[fx + 28, cy + sg * 56], [fx + 38, cy + sg * 34]], "#b9a0a8", 1.2); });
  /* 홍채 */
  [-1, 1].forEach(sg => rr(c, fx + 18, sg < 0 ? cy - 62 : cy + pu, 7, 62 - pu, 3, o.irisCol || "#7a5a3a"));
  /* 수정체 */
  ell(c, fx + 40, cy, lx, 37, "rgba(233,243,255,.95)", "#7fa6d6", 3);
}
/* 눈의 각 부분: [이름, 설명, 가리킬 곳(x,y), 이름표 자리] */
const EYEPART = {
  cornea: ["각막", "눈의 가장 앞쪽을 덮는 투명한 막이에요. 빛이 가장 먼저 지나가요.", [EYE.cx - EYE.R - 10, 112], [110, 60]],
  iris: ["홍채", "동공의 크기를 바꿔 눈으로 들어오는 <b>빛의 양</b>을 조절해요. 눈동자 색을 띠는 부분이에요.", [EYE.cx - EYE.R + 21, 108], [110, 250]],
  pupil: ["동공", "홍채 가운데에 빛이 들어가는 구멍이에요. 검게 보여요.", [EYE.cx - EYE.R + 21, 150], [90, 150]],
  lens: ["수정체", "볼록 렌즈처럼 빛을 굴절시켜 망막에 <b>상</b>이 맺히게 해요. 두께가 변해요.", [EYE.cx - EYE.R + 40, 150], [210, 280]],
  ciliary: ["섬모체", "수축하고 이완하여 <b>수정체의 두께</b>를 조절해요.", [EYE.cx - EYE.R + 30, 84], [190, 22]],
  vitreous: ["유리체", "눈 속을 채운 투명한 물질이에요. 눈의 모양을 유지해요.", [320, 130], [470, 40]],
  retina: ["망막", "<b>상이 맺히는 곳</b>이에요. 빛을 받아들이는 <b>시각 세포</b>가 있어요.", [EYE.cx + 92 * Math.cos(-.6), EYE.cy + 92 * Math.sin(-.6)], [480, 70]],
  choroid: ["맥락막", "검은 색소가 있어 눈 속을 어둡게 해요(사진기의 어둠상자 역할).", [EYE.cx + 97 * Math.cos(-1.25), EYE.cy + 97 * Math.sin(-1.25)], [420, 22]],
  sclera: ["공막", "눈의 가장 바깥을 둘러싼 희고 질긴 막이에요. 눈을 보호해요.", [EYE.cx + 105 * Math.cos(1.3), EYE.cy + 105 * Math.sin(1.3)], [420, 285]],
  nerve: ["시각 신경", "시각 세포가 받은 자극을 <b>뇌</b>로 전달해요.", [EYE.cx + EYE.R + 40, EYE.cy + 46], [530, 150]],
  blind: ["맹점", "시각 신경이 나가는 곳이에요. <b>시각 세포가 없어</b> 상이 맺혀도 보이지 않아요.", [EYE.cx + 93 * Math.cos(.35), EYE.cy + 93 * Math.sin(.35)], [520, 230]]
};
/* 물체와 망막에 맺힌 상 (빛의 경로) */
function drawRays(c, o, k, ox = 60, near = 0) {
  const { cx, cy, R } = o, lx = cx - R + 40, rx = cx + R - 14, hgt = 46;
  ln(c, [[ox, cy], [ox, cy - hgt]], OK, 5); c.fillStyle = OK; c.beginPath(); c.moveTo(ox, cy - hgt - 12); c.lineTo(ox - 8, cy - hgt + 2); c.lineTo(ox + 8, cy - hgt + 2); c.fill();
  if (k <= 0) return;
  const iy = cy + hgt * (rx - lx) / (lx - ox) * .55, tip = [ox, cy - hgt];
  const A = [[tip, [lx, cy - hgt * .55]], [tip, [lx, cy]], [tip, [lx, cy + 24]]];
  c.save(); c.globalAlpha = .9;
  A.forEach(([p, q]) => { const s1 = Math.min(1, k * 2), s2 = clamp(k * 2 - 1, 0, 1); ln(c, [p, [mix(p[0], q[0], s1), mix(p[1], q[1], s1)]], "#f5a400", 2.5); if (s2 > 0) ln(c, [q, [mix(q[0], rx, s2), mix(q[1], iy, s2)]], "#f5a400", 2.5); });
  c.restore();
  if (k >= 1) { ln(c, [[rx, cy], [rx, iy]], RD, 5); c.fillStyle = RD; c.beginPath(); c.moveTo(rx, iy + 10); c.lineTo(rx - 7, iy - 2); c.lineTo(rx + 7, iy - 2); c.fill(); }
}

/* ---------- 귀 단면 ---------- */
/* 소리 경로: 귓바퀴 → 외이도 → 고막 → 귓속뼈(망치·모루·등자) → 달팽이관 → 청각 신경 → 뇌 */
const EARPATH = [[10, 150], [92, 150], [200, 150], [250, 150], [266, 132], [286, 126], [314, 150], [346, 170], [400, 200], [448, 168], [500, 156], [548, 150]];
const EARSEG = ["귓바퀴", "외이도", "고막", "귓속뼈", "귓속뼈", "귓속뼈", "달팽이관", "달팽이관", "청각 신경", "청각 신경", "뇌"];
/* 관 모양(바깥선 + 속) */
const tube = (c, draw, out, inn, w) => { c.save(); c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); draw(); c.strokeStyle = out; c.lineWidth = w; c.stroke(); c.beginPath(); draw(); c.strokeStyle = inn; c.lineWidth = w * .45; c.stroke(); c.restore(); };
/* 교과서식 귀 단면(오른쪽이 머리 안쪽) */
function drawEar(c, hi, tt, swirl = 0, tilt = 0) {
  c.lineCap = "round";
  /* 머리(피부)와 측두골 */
  c.fillStyle = "#fde6d6"; c.fillRect(94, 0, 506, 300); ln(c, [[94, 0], [94, 300]], "#e3b598", 2);
  c.beginPath(); c.moveTo(222, 300); c.bezierCurveTo(206, 220, 206, 70, 236, 18); c.quadraticCurveTo(420, 4, 600, 14); c.lineTo(600, 300); c.closePath(); c.fillStyle = "#f2e4c4"; c.fill(); c.strokeStyle = "#d9c493"; c.lineWidth = 2; c.stroke();
  c.save(); c.fillStyle = "#e4d1a4"; for (let i = 0; i < 70; i++) { const x = 236 + (i * 97) % 360, y = 26 + (i * 53) % 268; c.beginPath(); c.arc(x, y, 1.6, 0, 7); c.fill(); } c.restore();
  /* 귓바퀴 */
  c.beginPath(); c.moveTo(95, 102); c.bezierCurveTo(62, 26, 8, 36, 12, 126); c.bezierCurveTo(14, 206, 36, 282, 78, 274); c.bezierCurveTo(94, 268, 96, 244, 95, 214); c.closePath();
  c.fillStyle = "#f9d6c0"; c.fill(); c.strokeStyle = "#d39a7c"; c.lineWidth = 2.5; c.stroke();
  c.beginPath(); c.moveTo(86, 108); c.bezierCurveTo(60, 50, 28, 58, 28, 128); c.bezierCurveTo(30, 196, 46, 254, 76, 256); c.strokeStyle = "#e7ad8f"; c.lineWidth = 4; c.stroke();
  /* 외이도 (입구는 깔때기 모양) */
  c.beginPath(); c.moveTo(56, 118); c.quadraticCurveTo(90, 132, 120, 136); c.bezierCurveTo(170, 134, 210, 126, 248, 122); c.lineTo(258, 178); c.bezierCurveTo(210, 172, 170, 166, 120, 164); c.quadraticCurveTo(90, 168, 56, 184); c.closePath();
  c.fillStyle = "#fffaf5"; c.fill(); c.strokeStyle = "#d39a7c"; c.lineWidth = 2; c.stroke();
  /* 귀인두관 (가운데귀 → 목) */
  tube(c, () => { c.moveTo(300, 196); c.bezierCurveTo(306, 236, 296, 266, 312, 300); }, "#d9a98c", "#fffaf5", 18);
  /* 가운데귀 공간 */
  rr(c, 254, 100, 66, 102, 20, "#eaf4ff", "#cdb98a", 2);
  /* 고막 */
  ln(c, [[248, 120], [258, 180]], "#c0506a", 5);
  /* 귓속뼈: 망치뼈 · 모루뼈 · 등자뼈 */
  const BN = "#fbf1d2", BS = "#8a7448";
  ln(c, [[256, 164], [268, 126]], BS, 10); ln(c, [[256, 164], [268, 126]], BN, 6); dot(c, 269, 116, 11, BN, BS, 2);
  dot(c, 288, 116, 11, BN, BS, 2); ln(c, [[290, 124], [295, 148]], BS, 10); ln(c, [[290, 124], [295, 148]], BN, 6);
  c.beginPath(); c.moveTo(294, 150); c.lineTo(318, 140); c.moveTo(294, 150); c.lineTo(318, 160); c.strokeStyle = BS; c.lineWidth = 4.5; c.stroke();
  rr(c, 315, 136, 7, 28, 2, BN, BS, 2);
  /* 반고리관 (세 개의 고리) */
  const P1 = "#8f73dd", P2 = "#e9e1ff";
  tube(c, () => c.ellipse(350, 80, 16, 34, -.2, 0, 7), P1, P2, 10);
  tube(c, () => c.ellipse(382, 68, 32, 17, .3, 0, 7), P1, P2, 10);
  tube(c, () => c.ellipse(394, 104, 25, 13, -.1, 0, 7), P1, P2, 10);
  tube(c, () => { c.moveTo(344, 134); c.lineTo(352, 112); }, P1, P2, 10);
  /* 달팽이관 */
  tube(c, () => { c.moveTo(352, 162); c.quadraticCurveTo(360, 196, 368, 200); for (let t = 0; t <= Math.PI * 5; t += .08) { const r = 32 - t * 1.75; c.lineTo(400 + r * Math.cos(Math.PI + t), 200 + r * Math.sin(Math.PI + t)); } }, "#cf5f84", "#ffe3ec", 11);
  /* 전정 기관 */
  ell(c, 342, 150, 21, 17, "#ddd2ff", P1, 2.5);
  /* 청각 신경(전정 신경과 함께 뇌로) */
  c.save(); c.lineCap = "round"; c.strokeStyle = "#e0b440";
  c.lineWidth = 6; c.beginPath(); c.moveTo(360, 146); c.quadraticCurveTo(420, 150, 450, 166); c.stroke();
  c.lineWidth = 9; c.beginPath(); c.moveTo(400, 200); c.quadraticCurveTo(430, 176, 452, 168); c.lineTo(500, 156); c.lineTo(532, 152); c.stroke(); c.restore();
  rr(c, 532, 120, 62, 62, 22, "#ffd9e4", "#d887a0", 2); T(c, "뇌", 563, 151, 18);
  T(c, "바깥", 46, 290, 12, SUB); T(c, "머리 안쪽 →", 560, 290, 12, SUB);
  if (swirl) { c.save(); c.translate(372, 82); for (let i = 0; i < 3; i++) { const a = tt * 4 + i * 2.1; arrow(c, 26 * Math.cos(a), 20 * Math.sin(a), 26 * Math.cos(a + .5), 20 * Math.sin(a + .5), BL, 2.5); } c.restore(); }
  if (tilt) { c.save(); c.translate(342, 150); c.rotate(Math.sin(tt * 3) * .35); rr(c, -10, -4, 20, 8, 3, "#fff", INK, 1.5); c.restore(); }
  const P = { "귓바퀴": [40, 96], "외이도": [170, 150], "고막": [253, 150], "귓속뼈": [284, 132], "달팽이관": [400, 200], "청각 신경": [470, 162], "뇌": [563, 151], "반고리관": [372, 80], "전정 기관": [342, 150], "귀인두관": [304, 250] };
  if (hi && P[hi]) { glow(c, P[hi][0], P[hi][1], hi === "반고리관" || hi === "달팽이관" ? 40 : 22, tt); }
  return P;
}

/* ---------- 뇌 옆모습 ---------- */
const BRAIN = { 대뇌: [250, 92], 간뇌: [298, 172], 중간뇌: [318, 196], 소뇌: [416, 214], 연수: [330, 232], 척수: [331, 276] };
function drawBrain(c, hi, tt) {
  rr(c, 320, 236, 22, 64, 10, hi === "척수" ? "#ffe08a" : "#f7e6c8", "#b99a6a", 2);
  ell(c, 330, 228, 15, 22, hi === "연수" ? "#ffe08a" : "#f3d2b4", "#b98a6a", 2);
  ell(c, 412, 206, 58, 34, hi === "소뇌" ? "#ffe08a" : "#f0b9a8", "#b96a5a", 2);
  for (let i = -1; i <= 3; i++) ln(c, [[366, 206 + i * 8], [462, 206 + i * 8]], "#d89484", 1);
  ell(c, 285, 122, 168, 92, hi === "대뇌" ? "#ffe08a" : "#f7c3cf", "#c46a84", 2.5);
  c.save(); c.strokeStyle = "#de8ea4"; c.lineWidth = 2; [[150, 100, 210, 64], [200, 140, 260, 100], [300, 56, 360, 86], [340, 130, 410, 110], [170, 170, 230, 160], [390, 70, 430, 104], [250, 70, 290, 50]].forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + d) / 2, b - 18, d, e); c.stroke(); }); c.restore();
  ell(c, 298, 172, 28, 16, hi === "간뇌" ? "#ffe08a" : "#f9d7a8", "#c49058", 2);
  ell(c, 318, 196, 18, 12, hi === "중간뇌" ? "#ffe08a" : "#f6c9a0", "#c49058", 2);
  if (hi) { const [x, y] = BRAIN[hi]; glow(c, x, y, hi === "대뇌" ? 34 : 20, tt); }
}

/* ---------- 사람 몸 윤곽 ---------- */
function drawBody(c, x, sk = "#fbe3d3", st = "#d9a98c") {
  dot(c, x, 46, 34, sk, st, 2);
  rr(c, x - 14, 76, 28, 18, 6, sk, st, 2);
  rr(c, x - 58, 92, 116, 150, 30, sk, st, 2);
  rr(c, x - 84, 100, 24, 120, 12, sk, st, 2); rr(c, x + 60, 100, 24, 120, 12, sk, st, 2);
  rr(c, x - 50, 232, 40, 92, 14, sk, st, 2); rr(c, x + 10, 232, 40, 92, 14, sk, st, 2);
}

export const SIMS_G3U5 = {
  /* 5-1 눈의 구조: 부분을 골라 이름과 하는 일 알아보기, 빛이 망막에 상을 맺는 과정 */
  eyeparts(box, task) {
    let hi = "", seen = new Set(), ray = 0, rayOn = false, msg = ""; const info = note(), left = h("div");
    stage(left, 600, 300, (c, dt, tt) => {
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 300);
      if (rayOn) ray = Math.min(1, ray + dt * .5);
      drawEye(c, EYE); drawRays(c, EYE, rayOn ? ray : 0);
      if (hi) { const [n, , [x, y], [tx, ty]] = EYEPART[hi]; glow(c, x, y, 13, tt); tag(c, x, y, tx, ty, n, BL); }
      if (rayOn && ray >= 1) T(c, "거꾸로 선 상이 망막에 맺혀요", 300, 290, 13, RD);
    });
    const say = () => { info.innerHTML = `<b class="t">눈의 구조</b>${hi ? `<p><b>${EYEPART[hi][0]}</b>: ${EYEPART[hi][1]}</p>` : "<p>아래 이름을 눌러 눈의 각 부분이 어디에 있고 어떤 일을 하는지 알아보세요.</p>"}<p class="sub">살펴본 부분 ${seen.size} / ${Object.keys(EYEPART).length}</p>${msg}`; };
    left.append(pickRow(Object.entries(EYEPART).map(([k, [n]]) => [k, n]), "", v => { hi = v; seen.add(v); msg = ""; if (seen.size === Object.keys(EYEPART).length) task("all"); say(); }),
      ctl(btn("빛 보내기 💡", () => { rayOn = true; ray = 0; msg = "<p>빛은 <b>각막 → 수정체 → 유리체</b>를 지나 <b>망막</b>에 상을 맺어요. 망막의 시각 세포가 받은 자극은 <b>시각 신경</b>을 거쳐 뇌로 가요.</p>"; setTimeout(() => task("ray"), 2100); say(); })),
      askRow("상이 맺히는 곳은?", [[0, "수정체"], [1, "망막"], [2, "홍채"], [3, "맹점"]], v => { msg = v === 1 ? (task("q"), "<p>⭕ 망막에 상이 맺히고, 시각 세포가 빛 자극을 받아들여요.</p>") : "<p>❌ 빛을 보내 상이 맺히는 곳을 확인해 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 5-1 밝기와 거리에 따라 동공과 수정체가 조절되는 모습 */
  eyefocus(box, task) {
    let lux = 60, dist = 300, dark = false, bright = false, near = false, far = false, q1 = false, q2 = false, msg = ""; const info = note(), left = h("div");
    const E = { cx: 270, cy: 150, R: 100 };
    stage(left, 600, 300, (c, dt, tt) => {
      const d = 1 - lux / 100; c.fillStyle = `rgb(${Math.round(mix(252, 70, d))},${Math.round(mix(252, 72, d))},${Math.round(mix(255, 110, d))})`; c.fillRect(0, 0, 600, 300);
      const nf = clamp((300 - dist) / 260, 0, 1), pu = 6 + 17 * d;
      drawEye(c, { ...E, pupil: pu, lens: 9 + 11 * nf, ciliary: 1 + .45 * nf });
      /* 거리가 가까울수록 물체를 눈 쪽(오른쪽)에 그린다 */
      const ox = 140 - 120 * clamp((Math.log10(dist) - 1.3) / 1.7, 0, 1);
      drawRays(c, E, 1, ox); T(c, `${dist} cm`, Math.max(ox, 34), E.cy + 22, 13, d > .5 ? "#fff" : SUB);
      dot(c, 520, 110, 52, "#fff", "#c9c4dd", 2); dot(c, 520, 110, 38, "#7a5a3a"); dot(c, 520, 110, 8 + 20 * d, "#111"); dot(c, 510, 98, 5, "rgba(255,255,255,.8)");
      T(c, "앞에서 본 눈", 520, 182, 13, d > .5 ? "#fff" : SUB);
      T(c, `동공 ${d > .6 ? "커짐" : d < .3 ? "작아짐" : "보통"}`, 520, 206, 14, d > .5 ? "#fff" : INK);
      T(c, `수정체 ${nf > .6 ? "두꺼워짐" : nf < .2 ? "얇아짐" : "보통"}`, 520, 232, 14, d > .5 ? "#fff" : INK);
    });
    const say = () => { info.innerHTML = `<b class="t">밝기와 거리에 따른 눈의 조절</b><p>주변 밝기와 물체까지의 거리를 바꿔 보세요.</p><p>· 밝기 → <b>홍채</b>가 <b>동공</b> 크기를 조절해요.<br>· 거리 → <b>섬모체</b>가 <b>수정체</b> 두께를 조절해요.</p>${msg}`; };
    const chk = () => { if (dark && bright) task("light"); if (near && far) task("focus"); if (q1 && q2) task("q"); };
    left.append(range("주변 밝기", 0, 100, 5, 60, "%", v => { lux = v; if (v <= 20) dark = true; if (v >= 80) bright = true; chk(); }),
      range("물체까지 거리", 20, 1000, 10, 300, " cm", v => { dist = v; if (v <= 50) near = true; if (v >= 600) far = true; chk(); }),
      askRow("어두운 곳에서 동공은?", [[0, "커진다"], [1, "작아진다"]], v => { msg = v === 0 ? (q1 = true, "<p>⭕ 홍채가 줄어들어 동공이 커져요. 빛을 더 많이 받아들여요.</p>") : "<p>❌ 밝기를 0 %로 낮춰 확인해 보세요.</p>"; chk(); say(); }),
      askRow("가까운 것을 볼 때 수정체는?", [[0, "얇아진다"], [1, "두꺼워진다"]], v => { msg = v === 1 ? (q2 = true, "<p>⭕ 섬모체가 수축하여 수정체가 두꺼워져요. 빛을 더 많이 굴절시켜요.</p>") : "<p>❌ 거리를 20 cm로 줄여 수정체를 보세요.</p>"; chk(); say(); }));
    side(box, left, info); say();
  },

  /* 5-1 맹점 찾기: 화면으로 직접 해 보는 실험 */
  blindspot(box, task) {
    let gap = 300, tried = false, ans = false, msg = ""; const info = note(), left = h("div");
    stage(left, 600, 200, (c) => {
      c.fillStyle = "#fff"; c.fillRect(0, 0, 600, 200);
      const x0 = 300 - gap / 2;
      T(c, "+", x0, 100, 46, INK); dot(c, x0 + gap, 100, 14, INK);
      if (ans) { T(c, "● 의 상이 맹점에 맺히는 순간 보이지 않아요", 300, 180, 13, RD); }
    });
    const say = () => { info.innerHTML = `<b class="t">맹점 찾기 (직접 해 보기)</b><p>① <b>왼쪽 눈</b>을 손으로 가려요.<br>② <b>오른쪽 눈</b>으로 <b>+</b>만 바라봐요.<br>③ 화면과 얼굴 사이를 천천히 가까이 했다가 멀리 해 보세요.<br>④ 어느 거리에서 오른쪽 <b>●</b>이 사라지나요?</p>${msg}`; };
    left.append(range("+와 ● 사이 거리", 160, 440, 10, 300, "", v => { gap = v; }),
      ctl(btn("● 이 사라졌어요 😮", () => { tried = true; task("try"); msg = "<p>신기하죠? 이제 그 까닭을 골라 보세요.</p>"; say(); }), btn("끝까지 사라지지 않아요", () => { tried = true; task("try"); msg = "<p>사이 거리를 바꾸고, 얼굴을 아주 천천히 움직여 보세요. +에서 눈을 떼면 안 돼요. 그래도 어려우면 친구와 함께 해 봐요.</p>"; say(); })),
      askRow("● 이 사라진 까닭은?", [[0, "● 의 상이 맹점에 맺혀서"], [1, "눈을 깜빡여서"], [2, "● 이 너무 작아서"]], v => { if (v === 0) { ans = true; task("why"); msg = "<p>⭕ 맹점은 시각 신경이 나가는 곳이라 <b>시각 세포가 없어요</b>. 그래서 상이 맺혀도 자극을 받아들이지 못해요. 평소에는 두 눈이 서로 보완하고 뇌가 빈 곳을 채워 맹점을 느끼지 못해요.</p>"; } else msg = "<p>❌ 눈에서 시각 세포가 없는 곳을 생각해 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 5-2 소리가 전달되는 경로, 회전과 기울기를 느끼는 곳 */
  earpath(box, task) {
    let mode = "", t0 = 0, now = 0, hi = "", msg = "", cap = ""; const info = note(), left = h("div");
    stage(left, 600, 300, (c, dt, tt) => {
      now = tt; c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 300);
      const k = (tt - t0);
      if (mode === "sound") { const s = k / 6; const [x, y, i] = along(EARPATH, s); hi = EARSEG[Math.min(i, EARSEG.length - 1)]; drawEar(c, hi, tt);
        for (let j = 0; j < 3; j++) { const r = ((k * 40 + j * 14) % 42); if (s < .2) { c.save(); c.globalAlpha = 1 - r / 42; c.beginPath(); c.arc(4, 150, 10 + r, -.6, .6); c.strokeStyle = BL; c.lineWidth = 3; c.stroke(); c.restore(); } }
        dot(c, x, y, 8, BL, "#fff", 2); cap = hi; if (s >= 1) { mode = ""; task("sound"); msg = "<p>소리 → <b>귓바퀴 → 외이도 → 고막 → 귓속뼈 → 달팽이관(청각 세포) → 청각 신경 → 뇌</b></p>"; say(); } }
      else if (mode === "spin") { drawEar(c, "반고리관", tt, 1); cap = "반고리관"; if (k > 3) { mode = ""; task("spin"); msg = "<p>몸이 <b>회전</b>하면 <b>반고리관</b> 속 림프가 움직여 회전을 느껴요. 빙글빙글 돈 뒤 멈춰도 어지러운 까닭이에요.</p>"; say(); } }
      else if (mode === "tilt") { drawEar(c, "전정 기관", tt, 0, 1); cap = "전정 기관"; if (k > 3) { mode = ""; task("tilt"); msg = "<p>몸이 <b>기울어지면</b> <b>전정 기관</b>이 느껴요. 눈을 감고도 몸이 기울어진 것을 알 수 있어요.</p>"; say(); } }
      else drawEar(c, hi, tt);
      const P = { 귓바퀴: [56, 20], 외이도: [160, 96], 고막: [196, 222], 귓속뼈: [262, 40], 달팽이관: [450, 264], "청각 신경": [496, 214], 반고리관: [470, 26], "전정 기관": [470, 94], 귀인두관: [390, 282] };
      const loc = { 귓바퀴: [40, 70], 외이도: [160, 146], 고막: [256, 172], 귓속뼈: [270, 112], 달팽이관: [418, 222], "청각 신경": [480, 160], 반고리관: [404, 60], "전정 기관": [360, 146], 귀인두관: [310, 272] };
      Object.keys(P).forEach(n => { const on = n === cap; c.save(); c.globalAlpha = on || !mode ? 1 : .45; tag(c, loc[n][0], loc[n][1], P[n][0], P[n][1], n, on ? BL : SUB); c.restore(); });
    });
    const go = m => { if (mode) return; mode = m; t0 = now; hi = ""; msg = ""; say(); };
    const say = () => { info.innerHTML = `<b class="t">귀의 구조와 하는 일</b><p>단추를 눌러 귀가 소리, 회전, 기울기를 어떻게 느끼는지 살펴보세요.</p>${msg}`; };
    left.append(ctl(btn("소리 들려주기 🔔", () => go("sound")), btn("몸 회전하기 🔄", () => go("spin")), btn("몸 기울이기 ↘", () => go("tilt"))));
    side(box, left, info); say();
  },

  /* 5-2 터널·비행기에서 귀가 먹먹해지는 까닭: 고막 안팎의 압력과 귀인두관 */
  earpress(box, task) {
    let alt = 0, pin = 1013, open = 0, msg = "", wentUp = false, wentDown = false; const info = note(), left = h("div");
    const pout = () => Math.round(1013 - alt * .11);
    stage(left, 600, 280, (c, dt, tt) => {
      c.fillStyle = "#eef6ff"; c.fillRect(0, 0, 600, 280);
      if (open > 0) { open -= dt; pin += (pout() - pin) * Math.min(1, dt * 4); if (open <= 0) pin = pout(); }
      const diff = pin - pout(), b = clamp(diff * .1, -30, 30);
      c.fillStyle = "#fff"; c.fillRect(0, 0, 250, 280);
      T(c, "바깥 (외이도)", 125, 24, 14, SUB); T(c, `${pout()} hPa`, 125, 50, 18, BL);
      for (let i = 0; i < 18; i++) { const x = 20 + (i * 53) % 220, y = 80 + (i * 37) % 170; dot(c, x + Math.sin(tt + i) * 3, y, 3, "#9fb8e6"); }
      rr(c, 252, 40, 170, 200, 16, "#fff4e0", "#d8b98c", 2);
      T(c, "가운데귀", 337, 62, 14, SUB); T(c, `${Math.round(pin)} hPa`, 337, 86, 18, OR);
      const n = Math.round(clamp(18 * pin / 1013, 8, 26)); for (let i = 0; i < n; i++) { const x = 300 + (i * 41) % 110, y = 110 + (i * 29) % 110; dot(c, x + Math.cos(tt + i) * 3, y, 3, "#e8b070"); }
      c.beginPath(); c.moveTo(252, 60); c.quadraticCurveTo(252 - b * 2, 140, 252, 220); c.strokeStyle = "#c0506a"; c.lineWidth = 6; c.stroke();
      T(c, "고막", 230, 236, 14, "#c0506a");
      const tw = open > 0 ? 18 : 3; rr(c, 380, 240, 30, 40, 6, "#f8dccb", "#d8a88c", 2); rr(c, 395 - tw / 2, 238, tw, 42, 3, open > 0 ? "#fff4e0" : "#d8a88c");
      T(c, "귀인두관", 470, 252, 14, SUB); T(c, open > 0 ? "열림 → 목구멍으로" : "닫힘", 470, 270, 12, open > 0 ? OK : SUB);
      if (Math.abs(diff) >= 40) { rr(c, 440, 110, 150, 60, 12, "#fff", RD, 2); T(c, "귀가 먹먹해요 😣", 515, 130, 14, RD); T(c, diff > 0 ? "고막이 바깥으로 밀림" : "고막이 안으로 밀림", 515, 152, 12, RD); }
      else { rr(c, 440, 110, 150, 60, 12, "#fff", OK, 2); T(c, "편안해요 🙂", 515, 140, 15, OK); }
    });
    const say = () => { info.innerHTML = `<b class="t">귀가 먹먹해지는 까닭</b><p>높은 산이나 비행기에 오르면 바깥 기압이 낮아져요. 높이를 바꿔 보고, 귀가 먹먹하면 <b>침을 삼켜</b> 보세요.</p>${msg}`; };
    left.append(range("높이 (산·비행기)", 0, 3000, 100, 0, " m", v => { alt = v; const d = pin - pout(); if (d >= 60) { wentUp = true; task("up"); msg = "<p>바깥 기압이 낮아져 가운데귀의 공기가 고막을 <b>바깥쪽으로</b> 밀어요.</p>"; } if (d <= -60) { wentDown = true; task("down"); msg = "<p>내려오면 바깥 기압이 더 높아져 고막이 <b>안쪽으로</b> 밀려요. 이때도 침을 삼키면 돼요.</p>"; } say(); }),
      ctl(btn("침 삼키기·하품하기 😮", () => { const d = Math.abs(pin - pout()); open = 1.2; if (d >= 40) { task("swallow"); msg = "<p>⭕ 침을 삼키면 <b>귀인두관</b>이 열려 가운데귀와 바깥의 <b>압력이 같아져요</b>. 고막이 제자리로 돌아와 먹먹함이 사라져요.</p>"; } else msg = "<p>지금은 압력 차이가 거의 없어요. 먼저 높이를 크게 바꿔 보세요.</p>"; say(); })));
    side(box, left, info); say();
  },

  /* 5-3 코를 막고 먹으면? 맛과 냄새가 함께 만드는 음식 맛 */
  flavor(box, task) {
    const F = { apple: ["사과 조각 🍎", "단맛", "사과 향", "사과다!"], onion: ["생양파 조각 🧅", "단맛 조금", "양파 향", "양파잖아!"], jelly: ["딸기 맛 젤리 🍓", "단맛", "딸기 향", "딸기 맛!"] };
    let food = "apple", clip = true, t0 = -9, now = 0, didBlock = false, didOpen = false, msg = ""; const info = note(), left = h("div");
    const NOSE = [130, 74], TONGUE = [130, 226], BR = [470, 150];
    stage(left, 600, 300, (c, dt, tt) => {
      now = tt; const k = tt - t0; c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 300);
      ln(c, [[210, 210], [230, 150], [210, 90]], "#f3c9b5", 26); T(c, "목 뒤 통로", 262, 150, 12, SUB);
      box2(c, NOSE[0], NOSE[1], 170, 54, "코 (후각 세포)", "#e8f4ff", BL); box2(c, TONGUE[0], TONGUE[1], 170, 54, "혀 (맛세포)", "#ffe9ef", RD);
      if (clip) { T(c, "📎 코 막음", NOSE[0], NOSE[1] - 40, 15, RD); }
      rr(c, 390, 90, 160, 120, 40, "#fde3ef", "#c46a84", 2); T(c, "뇌", 470, 108, 18);
      T(c, F[food][0], TONGUE[0], TONGUE[1] + 46, 15);
      if (k >= 0 && k < 9) {
        const s = clamp(k / 1.6, 0, 1); const [x, y] = along([[TONGUE[0] + 85, TONGUE[1]], [BR[0] - 60, BR[1] + 30]], s); ln(c, [[TONGUE[0] + 85, TONGUE[1]], [x, y]], RD, 4); dot(c, x, y, 6, RD);
        for (let i = 0; i < 9; i++) { const ph = clamp((k - i * .12) / 2, 0, 1); if (ph <= 0) continue; const lim = clip ? .42 : 1; const p = Math.min(ph, lim); const [px, py] = along([[200, 220], [232, 150], [206, 84], [NOSE[0] + 70, NOSE[1]]], p); dot(c, px + Math.sin(tt * 3 + i) * 5, py, 4, "#9a6ad8"); }
        if (clip && k > 1) { T(c, "✖ 공기가 흐르지 않아", 470, 34, 13, RD); T(c, "냄새가 코에 닿지 못해요", 470, 56, 13, RD); }
        if (!clip && k > 2) { const s2 = clamp((k - 2) / 1.2, 0, 1); const [x2, y2] = along([[NOSE[0] + 85, NOSE[1]], [BR[0] - 60, BR[1] - 30]], s2); ln(c, [[NOSE[0] + 85, NOSE[1]], [x2, y2]], BL, 4); dot(c, x2, y2, 6, BL); }
        if (k > 3.4) { const res = clip ? `${F[food][1]}… 뭔지 모르겠어요 🤔` : `${F[food][1]} + ${F[food][2]} → ${F[food][3]} 😋`; rr(c, 330, 222, 262, 50, 14, "#fff", clip ? OR : OK, 2); T(c, res, 461, 247, 14, clip ? OR : OK); }
      }
    });
    const say = () => { info.innerHTML = `<b class="t">코를 막고 먹어 보기</b><p>눈을 감고 음식을 먹는다고 생각해 보세요. 코를 막았을 때와 막지 않았을 때 맛을 비교해 보세요.</p>${msg}`; };
    left.append(pickRow(Object.entries(F).map(([k, v]) => [k, v[0]]), food, v => { food = v; t0 = -9; }),
      pickRow([[true, "코 막기 📎"], [false, "코 열기 👃"]], clip, v => { clip = v; t0 = -9; }),
      ctl(btn("먹어 보기 😋", () => { t0 = now; const was = clip; setTimeout(() => { if (was) { didBlock = true; task("block"); msg = "<p>코를 막으면 혀가 느끼는 <b>기본 맛</b>(단맛 등)만 느껴서 무슨 음식인지 구별하기 어려워요.</p>"; } else { didOpen = true; task("open"); msg = "<p>음식의 냄새가 목 뒤 통로로 코에 전달되어 <b>맛과 냄새를 함께</b> 느끼면 음식의 맛을 제대로 구별해요.</p>"; } say(); }, 3500); })),
      askRow("감기에 걸리면 음식 맛을 잘 모르는 까닭은?", [[0, "혀가 맛을 못 느껴서"], [1, "냄새를 잘 맡지 못해서"], [2, "침이 안 나와서"]], v => { msg = v === 1 ? (task("why"), "<p>⭕ 우리가 느끼는 음식 맛은 <b>혀의 맛(미각)</b>과 <b>코의 냄새(후각)</b>가 합쳐진 것이에요. 코가 막히면 냄새를 잘 맡지 못해 맛이 밍밍하게 느껴져요.</p>") : "<p>❌ 코를 막았을 때의 결과를 다시 떠올려 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 5-3 냄새에 금방 익숙해지는 까닭 (후각의 피로) */
  nosetire(box, task) {
    let t = 0, fresh = 0, msg = ""; const info = note(), left = h("div");
    const S = x => 100 * Math.exp(-x / 2.2) + 6;
    stage(left, 600, 240, (c) => {
      c.fillStyle = "#fffaf3"; c.fillRect(0, 0, 600, 240);
      const X = m => 60 + m * 32, Y = v => 200 - v * 1.6;
      ln(c, [[60, 30], [60, 200], [400, 200]], INK, 2); T(c, "느끼는 냄새 세기", 64, 18, 12, SUB, "left"); T(c, "빵집에 있던 시간(분)", 400, 220, 12, SUB, "right");
      for (let m = 0; m <= 10; m += 2) T(c, m + "", X(m), 212, 11, SUB);
      const pts = []; for (let m = 0; m <= t; m += .1) pts.push([X(m), Y(S(m))]); if (pts.length > 1) ln(c, pts, OR, 4);
      dot(c, X(t), Y(S(t)), 7, OR, INK, 1.5);
      T(c, "🥐 빵 냄새", 500, 50, 16); rr(c, 450, 66, 100, 20, 6, "#f1e6d8"); rr(c, 450, 66, S(t), 20, 6, OR);
      T(c, "🌸 꽃 냄새", 500, 120, 16); rr(c, 450, 136, 100, 20, 6, "#f1e6d8"); if (fresh) rr(c, 450, 136, 100, 20, 6, "#d46ad8");
    });
    const say = () => { info.innerHTML = `<b class="t">빵집 냄새는 왜 금방 안 날까?</b><p>빵집에 들어간 뒤 시간이 지나면 빵 냄새를 느끼는 세기가 어떻게 변할까요? 시간을 늘려 보세요.</p>${msg}`; };
    left.append(range("빵집에 있던 시간", 0, 10, .5, 0, " 분", v => { t = v; if (v >= 6) { task("tire"); msg = "<p>같은 냄새를 오래 맡으면 <b>후각 세포가 쉽게 피로해져</b> 그 냄새를 잘 느끼지 못해요. 후각은 감각 중에서 가장 쉽게 피로해져요.</p>"; } say(); }),
      ctl(btn("빵집을 나와 꽃집 앞을 지나요 🌸", () => { fresh = 1; if (t >= 6) { task("new"); msg = "<p>빵 냄새에는 익숙해졌지만 <b>새로운 냄새</b>는 바로 잘 느껴요. 냄새마다 따로 피로해지기 때문이에요.</p>"; } else msg = "<p>먼저 빵집에 6분 이상 있어 보세요.</p>"; say(); })));
    side(box, left, info); say();
  },

  /* 5-4 두 점 구별 실험: 부위마다 감각점이 퍼져 있는 정도가 다르다 */
  twopoint(box, task) {
    const PART = { finger: ["손끝", 3], lip: ["입술", 5], palm: ["손바닥", 11], fore: ["이마", 16], arm: ["팔뚝", 38], back: ["등", 44] };
    let part = "finger", d = 10, poke = -9, now = 0, rec = {}, last = "", msg = "", qa = false, qb = false; const info = note(), left = h("div");
    stage(left, 600, 290, (c, dt, tt) => {
      now = tt; c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 290);
      const th = PART[part][1], pxmm = 7, x0 = 300 - 30 * pxmm;
      T(c, `${PART[part][0]} 피부 확대 (감각점 분포)`, 300, 18, 14, SUB);
      rr(c, x0, 120, 60 * pxmm, 60, 8, "#fbe0d0", "#d9a98c", 2);
      /* 감각점 하나가 맡는 범위를 띠로 번갈아 칠한다 */
      c.save(); c.beginPath(); c.rect(x0, 120, 60 * pxmm, 60); c.clip(); for (let j = 0, x = x0; x < x0 + 60 * pxmm; j++, x += th * pxmm) { c.fillStyle = j % 2 ? "#f6cdb8" : "#fbe0d0"; c.fillRect(x, 121, th * pxmm, 58); dot(c, x + th * pxmm / 2, 150, 5, RD); } c.restore(); rr(c, x0, 120, 60 * pxmm, 60, 8, null, "#d9a98c", 2);
      const k = clamp((tt - poke) / .5, 0, 1), dn = poke > 0 && tt - poke < 3 ? 30 * Math.sin(Math.PI * Math.min(1, k)) * (k < 1 ? 1 : 0) + (k >= 1 ? 30 : 0) : 0;
      [-1, 1].forEach(sg => { const x = 300 + sg * d * pxmm / 2; ln(c, [[x, 40], [x, 84 + dn]], "#888", 3); c.fillStyle = "#555"; c.beginPath(); c.moveTo(x - 6, 84 + dn); c.lineTo(x + 6, 84 + dn); c.lineTo(x, 96 + dn); c.fill(); });
      ln(c, [[300 - d * pxmm / 2, 52], [300 + d * pxmm / 2, 52]], BL, 1.5); T(c, `${d} mm`, 300, 38, 13, BL);
      if (last && tt - poke > .4) { rr(c, 170, 196, 260, 34, 10, "#fff", last === "2" ? OK : OR, 2); T(c, last === "2" ? "✌ 두 점으로 느껴요" : "☝ 한 점으로 느껴요", 300, 213, 15, last === "2" ? OK : OR); }
      T(c, "기록: 두 점으로 느낀 가장 짧은 거리", 300, 248, 12, SUB);
      T(c, Object.entries(PART).map(([k, [n]]) => `${n} ${rec[k] ? rec[k] + "mm" : "-"}`).join("   "), 300, 272, 12, INK);
    });
    const say = () => { info.innerHTML = `<b class="t">두 점 구별 실험</b><p>부위를 고르고, 두 핀 사이 거리를 바꿔 가며 <b>콕 찔러</b> 보세요. 두 점으로 느껴지는 가장 짧은 거리를 3곳 이상 찾아 기록해요.</p><p class="sub">빨간 점 = 감각점(압점)</p>${msg}`; };
    left.append(pickRow(Object.entries(PART).map(([k, [n]]) => [k, n]), part, v => { part = v; last = ""; }),
      range("두 핀 사이 거리", 1, 60, 1, 10, " mm", v => { d = v; last = ""; }),
      ctl(btn("콕 찌르기 👉", () => { poke = now; const two = d >= PART[part][1]; last = two ? "2" : "1"; if (two) { rec[part] = Math.min(rec[part] || 99, d); } if (Object.keys(rec).length >= 3) task("rec"); msg = two ? "<p>두 핀이 <b>서로 다른 감각점</b>을 자극해 두 점으로 느껴요.</p>" : "<p>두 핀이 <b>같은 감각점 범위</b>에 닿아 한 점으로 느껴요.</p>"; say(); })),
      askRow("두 점을 가장 잘 구별하는 곳은?", [["arm", "팔뚝"], ["finger", "손끝"], ["back", "등"]], v => { if (v === "finger") { qa = true; msg = "<p>⭕ 손끝은 감각점이 <b>촘촘하게</b> 많이 분포해서 예민해요.</p>"; } else msg = "<p>❌ 기록한 거리를 비교해 보세요.</p>"; if (qa && qb) task("q"); say(); }),
      askRow("부위마다 차이가 나는 까닭은?", [[0, "감각점의 분포 정도가 달라서"], [1, "피부 색깔이 달라서"], [2, "뼈가 있어서"]], v => { if (v === 0) { qb = true; msg = "<p>⭕ 감각점이 많이 분포한 곳일수록 예민해요.</p>"; } else msg = "<p>❌ 빨간 점의 간격을 비교해 보세요.</p>"; if (qa && qb) task("q"); say(); }));
    side(box, left, info); say();
  },

  /* 5-4 같은 물이 손마다 다르게 느껴지는 실험 (온도 감각) */
  warmcold(box, task) {
    let ph = 0, t0 = -9, now = 0, msg = ""; const info = note(), left = h("div");
    const BOWL = [[110, "#7fb6f0", "찬물 10 °C"], [300, "#c6dceb", "미지근한 물 25 °C"], [490, "#f4a37a", "따뜻한 물 40 °C"]];
    const hand = (c, x, y, col, lab) => { rr(c, x - 22, y - 40, 44, 70, 18, "#fbe3d3", "#d9a98c", 2); [-14, -5, 4, 13].forEach(dx => rr(c, x + dx - 4, y + 22, 9, 22, 4, "#fbe3d3", "#d9a98c", 1.5)); rr(c, x - 22, y - 90, 44, 54, 10, col); T(c, lab, x, y - 63, 12, "#fff"); };
    stage(left, 600, 290, (c, dt, tt) => {
      now = tt; c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 290);
      BOWL.forEach(([x, col, n]) => { c.beginPath(); c.moveTo(x - 80, 190); c.lineTo(x - 62, 270); c.lineTo(x + 62, 270); c.lineTo(x + 80, 190); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); T(c, n, x, 284, 13); });
      const k = ease((tt - t0) / 1.2);
      let L = [200, 90], R = [400, 90];
      if (ph >= 1) { L = [mix(200, 90, ph === 1 ? k : 1), mix(90, 200, ph === 1 ? k : 1)]; R = [mix(400, 510, ph === 1 ? k : 1), mix(90, 200, ph === 1 ? k : 1)]; }
      if (ph === 2) { L = [mix(90, 270, k), 200]; R = [mix(510, 330, k), 200]; }
      hand(c, L[0], L[1], "#2265c9", "왼손"); hand(c, R[0], R[1], "#d93a47", "오른손");
      if (ph === 2 && k >= 1) { rr(c, 120, 60, 150, 40, 12, "#fff", OR, 2); T(c, "왼손: 따뜻해! 🔥", 195, 80, 14, OR); rr(c, 330, 60, 150, 40, 12, "#fff", BL, 2); T(c, "오른손: 차가워! 🧊", 405, 80, 14, BL); }
      if (ph === 1 && k >= 1) T(c, "1분 동안 담가 두는 중…", 300, 40, 14, SUB);
    });
    const say = () => { info.innerHTML = `<b class="t">같은 물, 다른 느낌?</b><p>① 왼손은 찬물, 오른손은 따뜻한 물에 담가요.<br>② 두 손을 동시에 미지근한 물에 넣어요.</p>${msg}`; };
    left.append(ctl(btn("① 두 손 담그기", () => { ph = 1; t0 = now; setTimeout(() => { task("soak"); }, 1300); msg = ""; say(); }),
      btn("② 미지근한 물에 함께 넣기", () => { if (ph < 1) { msg = "<p>먼저 ①을 해 보세요.</p>"; say(); return; } ph = 2; t0 = now; setTimeout(() => { task("both"); msg = "<p>같은 25 °C 물인데 왼손은 따뜻하게, 오른손은 차갑게 느껴요!</p>"; say(); }, 1300); }),
      btn("처음으로", () => { ph = 0; msg = ""; say(); })),
      askRow("이렇게 느끼는 까닭은?", [[0, "피부는 온도의 변화를 느끼기 때문"], [1, "두 손의 크기가 달라서"], [2, "물의 온도가 실제로 달라서"]], v => { msg = v === 0 ? (task("why"), "<p>⭕ 피부의 <b>온점·냉점</b>은 정확한 온도보다 <b>처음보다 따뜻해졌는지, 차가워졌는지</b>를 느껴요. 찬물에 있던 왼손은 25 °C 물이 더 따뜻하게, 따뜻한 물에 있던 오른손은 더 차갑게 느껴요.</p>") : "<p>❌ 두 손이 미지근한 물에 넣기 전에 어디에 있었는지 생각해 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 5-5 뉴런의 구조와 종류: 자극이 감각 뉴런 → 연합 뉴런 → 운동 뉴런으로 */
  neuron(box, task) {
    let hi = "", seen = new Set(), t0 = -9, now = 0, msg = ""; const info = note(), left = h("div");
    const PATH = [[30, 150], [128, 150], [250, 150], [270, 150], [300, 150], [356, 150], [384, 150], [400, 150], [540, 150], [565, 150]];
    const dend = (c, x, y, n, len, dir = -1, col = "#9b7fd4") => { for (let i = 0; i < n; i++) { const a = Math.PI + (i - (n - 1) / 2) * .5 * (dir < 0 ? 1 : -1); const x2 = x + Math.cos(a) * len * (dir < 0 ? 1 : -1), y2 = y + Math.sin(a) * len; ln(c, [[x, y], [x2, y2]], col, 3); ln(c, [[x2, y2], [x2 - 8 * (dir < 0 ? 1 : -1), y2 - 6]], col, 2); ln(c, [[x2, y2], [x2 - 8 * (dir < 0 ? 1 : -1), y2 + 6]], col, 2); } };
    stage(left, 600, 290, (c, dt, tt) => {
      now = tt; c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 290);
      const k = (tt - t0) / 3.2, run = k >= 0 && k <= 1.15;
      rr(c, 6, 120, 30, 60, 8, "#fbe3d3", "#d9a98c", 2); T(c, "피부", 21, 196, 12, SUB);
      dend(c, 40, 150, 3, 16, -1, "#7fa6d6"); ln(c, [[40, 150], [250, 150]], "#7fa6d6", 5); ln(c, [[128, 150], [128, 118]], "#7fa6d6", 4); dot(c, 128, 108, 13, "#cfe0ff", "#5a86c8", 2.5); dot(c, 128, 108, 4, "#5a86c8");
      dend(c, 250, 150, 3, 10, 1, "#7fa6d6");
      dot(c, 300, 150, 15, "#efe2ff", "#9b7fd4", 2.5); dot(c, 300, 150, 5, "#9b7fd4"); dend(c, 285, 150, 4, 16, -1); ln(c, [[315, 150], [356, 150]], "#9b7fd4", 5); dend(c, 356, 150, 3, 10, 1, "#9b7fd4");
      const mhi = n => hi === n ? HI : null;
      dend(c, 386, 150, 5, 20, -1, mhi("dend") || "#e08a5a"); dot(c, 400, 150, 16, mhi("body") ? "#ffe9a8" : "#ffe3d3", mhi("body") || "#d0703a", 2.5); dot(c, 400, 150, 5, "#d0703a");
      ln(c, [[416, 150], [540, 150]], mhi("axon") || "#e08a5a", 6); for (let x = 430; x < 540; x += 22) rr(c, x, 144, 16, 12, 6, "#fff", mhi("axon") || "#e08a5a", 1.5);
      dend(c, 540, 150, 3, 10, 1, mhi("axon") || "#e08a5a");
      const sq = run && k > .92 ? 1 : 0; ell(c, 572, 150, 18 - 4 * sq, 46 + 4 * sq, "#f08a8a", "#b84a4a", 2); T(c, "근육", 572, 214, 12, SUB);
      T(c, "감각 뉴런", 140, 210, 15, "#3a6ab0"); T(c, "연합 뉴런", 310, 210, 15, "#6a4ab0"); T(c, "운동 뉴런", 470, 210, 15, "#b0602a");
      T(c, "(감각기 → 연합 뉴런)", 140, 232, 11, SUB); T(c, "(뇌·척수)", 310, 232, 11, SUB); T(c, "(연합 뉴런 → 반응기)", 470, 232, 11, SUB);
      ln(c, [[40, 260], [560, 260]], "#c9c4dd", 2); arrow(c, 530, 260, 566, 260, "#c9c4dd", 2); T(c, "자극이 전달되는 방향", 300, 274, 12, SUB);
      if (hi) { const P = { dend: [370, 132, 360, 60, "가지 돌기"], body: [400, 150, 430, 60, "신경 세포체"], axon: [480, 150, 500, 90, "축삭 돌기"] }[hi]; tag(c, P[0], P[1], P[2], P[3], P[4], BL); }
      if (run) { const [x, y] = along(PATH, k); dot(c, x, y, 8, HI, INK, 2); }
    });
    const D = { dend: ["가지 돌기", "다른 뉴런이나 감각기에서 오는 <b>자극을 받아들이는</b> 짧은 돌기"], body: ["신경 세포체", "<b>핵</b>과 세포질이 있어 뉴런의 생명 활동을 조절하는 곳"], axon: ["축삭 돌기", "받은 자극을 <b>다른 뉴런이나 반응기로 전달</b>하는 긴 돌기"] };
    const say = () => { info.innerHTML = `<b class="t">뉴런 (신경 세포)</b><p>신경계를 이루는 기본 단위는 <b>뉴런</b>이에요.</p>${hi ? `<p><b>${D[hi][0]}</b>: ${D[hi][1]}</p>` : ""}${msg}`; };
    left.append(pickRow(Object.entries(D).map(([k, [n]]) => [k, n]), "", v => { hi = v; seen.add(v); if (seen.size === 3) task("parts"); msg = ""; say(); }),
      ctl(btn("피부에 자극 주기 ⚡", () => { t0 = now; setTimeout(() => { task("send"); msg = "<p>자극 → <b>감각 뉴런 → 연합 뉴런 → 운동 뉴런</b> → 근육이 반응해요.</p>"; say(); }, 3300); })),
      askRow("뇌와 척수를 이루고, 판단하여 명령을 내리는 뉴런은?", [[0, "감각 뉴런"], [1, "연합 뉴런"], [2, "운동 뉴런"]], v => { msg = v === 1 ? (task("types"), "<p>⭕ <b>연합 뉴런</b>은 뇌와 척수 같은 중추 신경계를 이루어 감각 뉴런에서 온 자극을 판단하고 운동 뉴런으로 명령을 보내요.</p>") : "<p>❌ 가운데에 있는 뉴런의 역할을 생각해 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 5-5 뇌의 각 부분이 하는 일 */
  brainmap(box, task) {
    const QS = [["수학 문제를 풀고, 내일 할 일을 기억해요", "대뇌", "대뇌는 기억, 추리, 판단, 감정 등 <b>복잡한 정신 활동</b>을 담당해요."], ["자전거를 타며 넘어지지 않게 균형을 잡아요", "소뇌", "소뇌는 <b>몸의 균형</b>을 유지하고 근육 운동을 조절해요."], ["더운 날에도 체온을 일정하게 유지해요", "간뇌", "간뇌는 <b>체온, 혈당량</b> 등 몸속 상태를 일정하게 조절해요."], ["밝은 곳에 가면 동공이 작아져요", "중간뇌", "중간뇌는 <b>눈의 움직임</b>과 동공 크기를 조절해요."], ["잠잘 때도 심장이 뛰고 숨을 쉬어요", "연수", "연수는 <b>심장 박동, 호흡, 소화 운동</b>을 조절해요. 기침·재채기도 연수가 관여해요."], ["뇌와 몸 사이에 신호를 전달해요", "척수", "척수는 뇌와 몸의 각 부분 사이에서 <b>자극과 명령을 전달하는 통로</b>예요."]];
    let i = 0, hi = "", ok = 0, msg = ""; const info = note(), left = h("div");
    stage(left, 600, 300, (c, dt, tt) => {
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 300); drawBrain(c, hi, tt);
      if (hi) { const [x, y] = BRAIN[hi]; tag(c, x, y, x < 340 ? 90 : 520, y < 150 ? 40 : 270, hi, BL); }
      T(c, "뇌를 옆에서 자른 모습 (앞쪽 ←)", 150, 290, 12, SUB);
    });
    const say = () => { info.innerHTML = `<b class="t">뇌의 어느 부분일까?</b>${i < QS.length ? `<p class="qlab">(${i + 1}/${QS.length}) ${QS[i][0]}</p><p>알맞은 부분을 아래에서 골라 보세요.</p>` : "<p>✔ 모두 맞혔어요!</p>"}${msg}`; };
    left.append(askRow("뇌의 부분", Object.keys(BRAIN).map(n => [n, n]), v => {
      hi = v; if (i >= QS.length) { msg = ""; say(); return; }
      if (v === QS[i][1]) { ok++; msg = `<p>⭕ ${QS[i][2]}</p>`; i++; if (ok >= 3) task("three"); if (i >= QS.length) task("all"); }
      else msg = `<p>❌ ${v}은(는) 이 일을 하지 않아요. 다시 골라 보세요.</p>`; say();
    }));
    side(box, left, info); say();
  },

  /* 5-6 떨어지는 자 잡기로 반응 시간 재기 (직접 해 보기) */
  ruler(box, task) {
    let st = "idle", t0 = 0, now = 0, fall = 0, tries = [], msg = "", timer = 0; const info = note(), left = h("div");
    const PX = 7.5, TOP = 24;
    const g = stage(left, 600, 300, (c, dt, tt) => {
      now = tt; c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 300);
      if (st === "fall") { const t = tt - t0; fall = 490 * t * t; if (fall > 32) { st = "miss"; fall = 32; msg = "<p>놓쳤어요! 다시 해 보세요.</p>"; say(); } }
      const y0 = TOP + fall * PX;
      rr(c, 170, y0, 46, 30 * PX, 4, "#fff6c9", "#b99a2a", 2);
      for (let cm = 0; cm <= 30; cm++) { const y = y0 + (30 - cm) * PX; ln(c, [[170, y], [170 + (cm % 5 ? 8 : 16), y]], INK, 1); if (cm % 5 === 0) T(c, cm + "", 200, y, 11); }
      const hy = TOP + 30 * PX; rr(c, 110, hy - 10, 50, 22, 10, "#fbe3d3", "#d9a98c", 2); rr(c, 226, hy - 10, 50, 22, 10, "#fbe3d3", "#d9a98c", 2);
      if (st === "caught") { rr(c, 160, hy - 12, 66, 26, 10, "rgba(251,227,211,.9)", "#d9a98c", 2); }
      T(c, st === "wait" ? "준비… 자를 보고 있다가 떨어지면 잡아요!" : st === "fall" ? "지금!" : "", 300, 14, 13, RD);
      T(c, "기록", 470, 30, 15); tries.slice(-5).forEach((r, k) => T(c, `${k + 1}회: ${r.toFixed(1)} cm → ${(Math.sqrt(2 * r / 980) * 1000).toFixed(0)} ms`, 470, 58 + k * 26, 13, SUB));
      if (tries.length) { const a = tries.reduce((s, x) => s + x, 0) / tries.length; T(c, `평균 ${a.toFixed(1)} cm ≈ ${(Math.sqrt(2 * a / 980) * 1000).toFixed(0)} ms`, 470, 200, 14, OK); }
    });
    box.dataset.st = "idle";
    const set = s => { st = s; box.dataset.st = s; };
    const catchIt = () => {
      if (st === "wait") { clearTimeout(timer); set("idle"); msg = "<p>너무 일러요! 자가 <b>떨어지는 것을 보고</b> 잡아야 해요.</p>"; say(); return; }
      if (st !== "fall") return;
      set("caught"); fall = 490 * (now - t0) ** 2; if (fall > 30) { set("miss"); msg = "<p>놓쳤어요! 다시 해 보세요.</p>"; say(); return; }
      tries.push(fall); msg = `<p>${fall.toFixed(1)} cm에서 잡았어요. 자가 떨어진 거리로 반응 시간을 구해요.</p>`; if (tries.length >= 3) task("three"); say();
    };
    g.cv.addEventListener("pointerdown", catchIt);
    const say = () => { info.innerHTML = `<b class="t">떨어지는 자 잡기</b><p>‘자 놓기’를 누르고 기다리다가, 자가 떨어지기 시작하면 <b>‘잡기!’</b>(또는 그림)를 눌러요. 3번 이상 해 보세요.</p><p class="sub">자가 떨어진 거리가 짧을수록 반응 시간이 짧아요. (반응 시간 = √(2 × 거리 ÷ 980))</p>${msg}`; };
    left.append(ctl(btn("자 놓기 준비 ⏳", () => { if (st === "wait" || st === "fall") return; fall = 0; set("wait"); msg = ""; say(); timer = setTimeout(() => { set("fall"); t0 = now; }, 900 + Math.random() * 1600); }), btn("잡기! ✊", catchIt, "tg big")),
      askRow("자를 보고 잡을 때 자극이 전달되는 경로는?", [[0, "눈 → 감각 신경 → 척수 → 운동 신경 → 손"], [1, "눈 → 감각 신경 → 대뇌 → 척수 → 운동 신경 → 손"], [2, "손 → 운동 신경 → 대뇌 → 감각 신경 → 눈"]], v => { msg = v === 1 ? (task("path"), "<p>⭕ 떨어지는 자를 <b>보고 판단하여</b> 잡는 것은 <b>대뇌</b>가 명령하는 <b>의식적 반응</b>이에요.</p>") : "<p>❌ 떨어지는 것을 보고 ‘잡아야지’ 하고 판단하는 곳이 어디일지 생각해 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 5-6 의식적 반응과 무조건 반사의 경로 비교 */
  reflex(box, task) {
    let mode = "", t0 = -9, now = 0, done = {}, msg = ""; const info = note(), left = h("div");
    const N = { 대뇌: [140, 56], 척수: [140, 190], 눈: [470, 40], 피부: [470, 250], 근육: [470, 160] };
    const PATHS = { ball: [[440, 40], [170, 56], [140, 80], [140, 168], [170, 182], [440, 160]], hot: [[440, 250], [170, 200], [168, 184], [440, 162]] };
    const SEC = { ball: 4, hot: 1.8 };
    stage(left, 600, 300, (c, dt, tt) => {
      now = tt; c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 300);
      ln(c, [[440, 40], [170, 56]], "#c9d6ee", 4); ln(c, [[140, 80], [140, 168]], "#e2d4b0", 10); ln(c, [[170, 182], [440, 160]], "#f0c9b0", 4); ln(c, [[440, 250], [170, 200]], "#c9d6ee", 4);
      T(c, "감각 신경", 300, 34, 12, SUB); T(c, "운동 신경", 300, 158, 12, SUB); T(c, "감각 신경", 300, 238, 12, SUB);
      box2(c, ...N.대뇌, 100, 46, "대뇌", "#fde3ef", "#c46a84"); box2(c, ...N.척수, 100, 46, "척수", "#fff1d0", "#c49a4a");
      box2(c, ...N.눈, 100, 40, "눈 👀", "#eaf3ff", BL); box2(c, ...N.피부, 100, 40, "손 피부 ✋", "#ffeede", OR); box2(c, ...N.근육, 100, 40, "팔 근육 💪", "#ffe3e3", RD);
      const k = (tt - t0) / SEC[mode || "ball"];
      if (mode && k >= 0) { const [x, y] = along(PATHS[mode], Math.min(1, k)); dot(c, x, y, 9, HI, INK, 2); if (mode === "hot" && k > 1) { const k2 = clamp((k - 1) / .8, 0, 1); dot(c, 140, mix(184, 80, k2), 7, "#c46a84"); if (k2 >= 1) T(c, "앗, 뜨거워! (나중에 느낌)", 140, 110, 12, "#c46a84"); } }
      T(c, "걸린 시간 (모형)", 70, 262, 12, SUB, "left");
      if (done.hot) { rr(c, 70, 270, 60, 10, 4, OR); T(c, "무조건 반사", 140, 275, 11, OR, "left"); }
      if (done.ball) { rr(c, 230, 270, 130, 10, 4, BL); T(c, "의식적 반응", 366, 275, 11, BL, "left"); }
    });
    const go = m => { mode = m; t0 = now; msg = m === "hot" ? "<p>뜨거운 냄비에 손이 닿았어요!</p>" : "<p>공이 날아와요!</p>"; say(); setTimeout(() => { done[m] = 1; task(m === "hot" ? "reflex" : "conscious"); msg = m === "hot" ? "<p><b>무조건 반사</b>: 피부 → 감각 신경 → <b>척수</b> → 운동 신경 → 근육. 대뇌를 거치지 않아 빨라요. 뜨겁다는 느낌은 손을 뗀 뒤 대뇌에 전달돼요.</p>" : "<p><b>의식적 반응</b>: 눈 → 감각 신경 → <b>대뇌</b> → 척수 → 운동 신경 → 근육. 대뇌가 판단하여 명령해요.</p>"; say(); }, SEC[m] * 1000 + 200); };
    const say = () => { info.innerHTML = `<b class="t">의식적 반응과 무조건 반사</b><p>두 장면을 각각 눌러 자극이 전달되는 경로와 걸리는 시간을 비교해 보세요.</p>${msg}`; };
    left.append(ctl(btn("날아오는 공 잡기 ⚾", () => go("ball")), btn("뜨거운 냄비에서 손 떼기 🍲", () => go("hot"))),
      askRow("무조건 반사가 더 빠른 까닭은?", [[0, "대뇌를 거치지 않기 때문"], [1, "신경이 더 굵기 때문"], [2, "근육이 더 강하기 때문"]], v => { msg = v === 0 ? (task("fast"), "<p>⭕ 무조건 반사는 <b>대뇌를 거치지 않고</b> 척수, 연수, 중간뇌가 명령하여 매우 빠르게 일어나요. 위험으로부터 몸을 보호해요.</p>") : "<p>❌ 두 경로에서 거치는 곳을 비교해 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 5-7 내분비샘과 호르몬 */
  hormone(box, task) {
    const G = {
      pit: ["뇌하수체", [300, 52], "생장 호르몬, 갑상샘 자극 호르몬, 항이뇨 호르몬", "몸의 생장을 촉진하고, 다른 내분비샘의 호르몬 분비를 조절해요.", "생장 호르몬이 너무 많으면 거인증, 너무 적으면 소인증"],
      thy: ["갑상샘", [300, 92], "티록신", "세포 호흡을 촉진해 에너지를 만드는 작용을 활발하게 해요.", "많으면 갑상샘 기능 항진증(쉽게 더위를 타고 체중 감소), 적으면 갑상샘 기능 저하증(쉽게 피로)"],
      adr: ["부신", [300, 176], "아드레날린", "심장 박동을 빠르게 하고 혈당량을 높여 위급한 상황에 대처해요.", "놀라거나 긴장하면 분비가 늘어 가슴이 두근거려요."],
      pan: ["이자", [300, 204], "인슐린, 글루카곤", "인슐린은 혈당량을 <b>낮추고</b>, 글루카곤은 혈당량을 <b>높여요</b>.", "인슐린이 부족하면 당뇨병(오줌에 포도당이 섞여 나와요)"],
      ova: ["난소 (여자)", [300, 246], "에스트로젠", "여자의 2차 성징이 나타나게 해요.", "사춘기에 분비가 늘어나요."],
      tes: ["정소 (남자)", [300, 300], "테스토스테론", "남자의 2차 성징이 나타나게 해요.", "사춘기에 분비가 늘어나요."]
    };
    let hi = "", seen = new Set(), msg = ""; const info = note(), left = h("div");
    stage(left, 600, 330, (c, dt, tt) => {
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 330); drawBody(c, 300);
      ln(c, [[300, 60], [300, 300]], "rgba(217,58,71,.25)", 6);
      dot(c, 300, 52, 6, "#c46a84"); ell(c, 300, 92, 14, 7, "#e08aa0"); [-26, 26].forEach(d => { ell(c, 300 + d, 186, 10, 16, "#c9905a"); ell(c, 300 + d, 172, 9, 5, "#f0c040"); }); ell(c, 300, 204, 28, 7, "#f0b070"); [-24, 24].forEach(d => ell(c, 300 + d, 246, 7, 6, "#e090c0")); ell(c, 300, 300, 10, 7, "#90a0e0");
      if (hi) { const [x, y] = G[hi][1]; glow(c, x, y, 16, tt); tag(c, x, y, hi === "tes" ? 460 : 470, Math.max(30, y - 20), G[hi][0], BL); for (let i = 0; i < 8; i++) { const a = (tt * .6 + i / 8) % 1; const tx = 300 + Math.sin(i * 2.3) * 50, ty = 70 + i * 28; dot(c, mix(x, tx, a), mix(y, ty, a), 4, OR); } T(c, "● 호르몬이 혈액을 따라 온몸으로", 150, 316, 12, OR); }
    });
    const say = () => { info.innerHTML = `<b class="t">내분비샘과 호르몬</b>${hi ? `<p><b>${G[hi][0]}</b> → <b>${G[hi][2]}</b></p><p>${G[hi][3]}</p><p class="sub">${G[hi][4]}</p>` : "<p>내분비샘을 골라 어떤 호르몬이 나오는지 알아보세요. 호르몬은 <b>혈액</b>을 따라 이동해요.</p>"}<p class="sub">살펴본 내분비샘 ${seen.size} / 6</p>${msg}`; };
    left.append(pickRow(Object.entries(G).map(([k, v]) => [k, v[0]]), "", v => { hi = v; seen.add(v); if (seen.size === 6) task("all"); msg = ""; say(); }),
      quizRow([["혈당량을 낮추는 호르몬이 나오는 곳은?", ["갑상샘", "이자", "부신", "뇌하수체"], 1, "이자에서 인슐린이 나와 혈당량을 낮춰요."], ["키가 자라는 데 영향을 주는 생장 호르몬이 나오는 곳은?", ["뇌하수체", "정소", "갑상샘", "부신"], 0, "뇌하수체에서 생장 호르몬이 나와요."], ["깜짝 놀랐을 때 심장을 빨리 뛰게 하는 호르몬은?", ["인슐린", "티록신", "아드레날린", "에스트로젠"], 2, "부신에서 나오는 아드레날린이에요."]], () => task("quiz"), s => { msg = s; say(); }));
    side(box, left, info); say();
  },

  /* 5-8 혈당량 조절: 밥 먹기·운동하기에 따른 인슐린과 글루카곤 */
  glucose(box, task) {
    let G = 90, A = 0, ex = 0, dia = false, hist = [], acc = 0, ins = 0, glu = 0, msg = "", meal = false, exd = false, urine = 0; const info = note(), left = h("div");
    const Y = v => 230 - (v - 40) * 1.2;
    stage(left, 600, 280, (c, dt) => {
      const ab = .35 * A; A = Math.max(0, A - ab * dt); ex = Math.max(0, ex - dt);
      ins = (dia ? .03 : .3) * Math.max(0, G - 100); glu = .3 * Math.max(0, 90 - G);
      urine = G > 180 ? .05 * (G - 180) : 0;
      G += (ab - (ex > 0 ? 6 : 0) - ins + glu - urine) * dt;
      acc += dt; if (acc > .2) { acc = 0; hist.push(G); if (hist.length > 220) hist.shift(); }
      if (meal && ins > 4) { task("meal"); }
      if (exd && glu > .9) { task("exercise"); }
      if (dia && G > 140) { task("diab"); }
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 280);
      c.fillStyle = "#e6f6ea"; c.fillRect(50, Y(110), 390, Y(70) - Y(110)); T(c, "정상 범위", 436, Y(90), 11, OK, "right");
      ln(c, [[50, 20], [50, 230], [440, 230]], INK, 2); [50, 100, 150, 200].forEach(v => T(c, v + "", 34, Y(v), 11, SUB)); T(c, "혈당량(mg/dL)", 54, 12, 12, SUB, "left"); T(c, "시간 →", 440, 246, 12, SUB, "right");
      const pts = hist.map((v, i) => [50 + i * 390 / 220, Y(clamp(v, 40, 215))]); if (pts.length > 1) ln(c, pts, RD, 3);
      T(c, `${Math.round(G)}`, 470, Y(clamp(G, 40, 215)), 14, RD, "left");
      rr(c, 500, 24, 90, c.ph ? 252 : 220, 12, "#fff", "#c9c4dd", 1.5); T(c, "이자", 545, 40, 14);
      T(c, "인슐린", c.ph ? 536 : 525, 232, 11, BL); rr(c, 515, 220 - clamp(ins * 12, 0, 160), 20, clamp(ins * 12, 0, 160), 4, BL);
      T(c, "글루카곤", c.ph ? 546 : 565, c.ph ? 260 : 232, 11, OR); rr(c, 555, 220 - clamp(glu * 12, 0, 160), 20, clamp(glu * 12, 0, 160), 4, OR);
      if (A > 3 && !(c.ph && (ex > 0 || urine > .2))) T(c, "🍚 포도당 흡수 중", 245, 262, 13, OR); if (ex > 0 && !(c.ph && urine > .2)) T(c, "🏃 운동 중 (포도당 사용 ↑)", 245, 262, 13, BL); if (urine > .2) T(c, "⚠ 오줌에 포도당이 섞여 나와요", 245, 262, 13, RD);
    });
    const say = () => { info.innerHTML = `<b class="t">혈당량 조절</b><p>밥을 먹거나 운동을 해 보고, 혈당량이 어떻게 다시 정상 범위로 돌아오는지 보세요.</p><p>· 혈당량 ↑ → 이자에서 <b>인슐린</b> → 간에서 포도당을 글리코젠으로 저장 → 혈당량 ↓<br>· 혈당량 ↓ → 이자에서 <b>글루카곤</b> → 간의 글리코젠을 포도당으로 분해 → 혈당량 ↑</p>${msg}`; };
    left.append(ctl(btn("밥 먹기 🍚", () => { A += 100; meal = true; msg = "<p>밥을 먹으면 포도당이 흡수되어 혈당량이 높아져요. 인슐린 막대를 보세요.</p>"; say(); }), btn("운동하기 🏃", () => { ex = 12; exd = true; msg = "<p>운동하면 세포가 포도당을 많이 써서 혈당량이 낮아져요. 글루카곤 막대를 보세요.</p>"; say(); })),
      pickRow([[false, "이자가 건강해요"], [true, "인슐린이 잘 나오지 않아요"]], false, v => { dia = v; msg = v ? "<p>이 상태에서 밥을 먹어 보세요. 혈당량이 어떻게 될까요?</p>" : ""; say(); }));
    side(box, left, info); say();
  },

  /* 5-8 체온 조절: 추울 때와 더울 때 몸의 반응 */
  bodytemp(box, task) {
    let env = 20, q = false, msg = ""; const info = note(), left = h("div");
    stage(left, 600, 330, (c, dt, tt) => {
      const cold = env <= 8, hot = env >= 30;
      c.fillStyle = cold ? "#e3efff" : hot ? "#fff0e0" : "#fbfcff"; c.fillRect(0, 0, 600, 330);
      c.save(); if (cold) c.translate(Math.sin(tt * 40) * 1.5, 0);
      drawBody(c, 300, cold ? "#f4e4e0" : hot ? "#ffc9b8" : "#fbe3d3");
      const vw = cold ? 1.5 : hot ? 5 : 3; [[-70, 110, 200], [70, 110, 200], [-20, 110, 230], [20, 110, 230]].forEach(([dx, a, b]) => ln(c, [[300 + dx, a], [300 + dx, b]], "#e05060", vw));
      c.restore();
      if (hot) for (let i = 0; i < 7; i++) { const y = 110 + ((tt * 40 + i * 37) % 120); dot(c, 240 + (i * 29) % 120, y, 4, "#6ab0f0"); }
      if (cold) for (let i = 0; i < 12; i++) T(c, "·", 250 + (i * 17) % 100, 130 + (i * 23) % 100, 18, "#9a7f70");
      dot(c, 300, 40, 9, "#ffe08a", HI, 2); tag(c, 300, 40, 150, 30, "간뇌 (체온 조절 중추)", BL);
      T(c, "바깥", 80, 70, 14, SUB); T(c, `${env} °C`, 80, 96, 22, env >= 30 ? RD : env <= 8 ? BL : INK);
      T(c, "체온", 520, 70, 14, SUB); T(c, "36.5 °C", 520, 96, 22, OK);
      const L = cold ? ["피부 혈관 수축 → 열 방출 ↓", "몸 떨림 → 열 발생 ↑", "소름이 돋아요"] : hot ? ["피부 혈관 확장 → 열 방출 ↑", "땀 분비 → 열 방출 ↑", "얼굴이 붉어져요"] : ["알맞은 온도예요"];
      L.forEach((s, i) => { rr(c, 410, 140 + i * 40, 184, 30, 8, "#fff", cold ? BL : hot ? RD : OK, 1.5); T(c, s, 502, 155 + i * 40, 12, cold ? BL : hot ? RD : OK); });
    });
    const say = () => { info.innerHTML = `<b class="t">체온 조절</b><p>바깥 온도를 바꾸며 몸이 어떻게 반응하는지 보세요. 바깥 온도가 달라져도 체온은 약 36.5 °C로 유지돼요.</p>${msg}`; };
    left.append(range("바깥 온도", -10, 40, 1, 20, " °C", v => { env = v; if (v <= 0) task("cold"); if (v >= 35) task("hot"); }),
      askRow("추울 때 피부 가까이의 혈관은?", [[0, "확장한다"], [1, "수축한다"]], v => { msg = v === 1 ? (task("q"), "<p>⭕ 혈관이 <b>수축</b>하면 피부로 흐르는 혈액이 줄어 몸의 열이 덜 빠져나가요.</p>") : "<p>❌ 바깥 온도를 0 °C로 낮춰 혈관 굵기를 보세요.</p>"; say(); }));
    side(box, left, info); say();
  }
};
