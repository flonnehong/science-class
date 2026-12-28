/* 2단원 추가 탐구 모형 (2026-12-05). 차시마다 탐구·참여 활동을 2~3개로 늘리며 만든 모형들.
   교과서(비상교육 중학교 과학 2, 44~81쪽)의 해 보기·탐구·다르게 해 보기·더 해 보기·사고력을 화면에서 해 볼 수 있게 다시 만들었다.
   지도서에 따라: 지구계의 상호작용은 현상 중심으로만(물질 순환·에너지 이동은 다루지 않음), 지진파의 특성은 다루지 않고,
   굳기는 석영과 방해석의 상대적 비교만, 석회암은 퇴적물의 크기로 구분하는 암석이 아님, 층리와 엽리를 구분,
   판의 경계는 화산대·지진대와 거의 일치한다는 정도만, 판과 지각을 같은 것으로 여기지 않도록 한다.
   각 함수는 box 안에 모형을 만들고, task(이름)을 부르면 할 일 하나를 해낸 것으로 친다 */
import { h } from "./fb.js";
import { stage, T, rr, ln, arrow, seg, range, INK } from "./sims.js";
const SUB = "#58547a", OK = "#0b6b33", RD = "#d93a47", BL = "#2265c9";
const dot = (c, x, y, r, f, s, lw = 2) => { c.beginPath(); c.arc(x, y, r, 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
const poly = (c, P, f, s, lw = 2) => { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
const rnd = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const side = (box, left, right) => box.append(h("div", { class: "side" }, left, right));
const note = () => h("div", { class: "why", "aria-live": "polite" });
const btn = (t, f, cls = "tg") => h("button", { type: "button", class: cls, onclick: f }, t);
const ctl = (...a) => h("div", { class: "controls" }, ...a);
const bin = (t, on, f) => btn(t, f, "bin" + (on ? " on" : ""));
/* 버튼 줄: 하나만 켜지게 */
const pickRow = (items, on, f) => { const row = ctl(); items.forEach(([v, t]) => row.append(bin(t, v === on, e => { [...row.children].forEach(b => b.classList.toggle("on", b === e.currentTarget)); f(v); }))); return row; };

export const SIMS8 = {
  /* 2-1 지구계 구성 요소의 상호작용: 어느 권이 어느 권에 영향을 줄까? (현상 중심) */
  linker(box, task) {
    const N = [["지권", "#a8794f"], ["수권", "#3d8fd6"], ["기권", "#8fc7ff"], ["생물권", "#2fa84f"], ["외권", "#3a3f7a"]];
    const S = [["강물이 흐르면서 강 주변 지형이 변한다", 1, 0], ["화산이 폭발하며 나온 화산재가 햇빛을 가려 기온이 낮아진다", 0, 2], ["나무가 공기를 깨끗하게 한다", 3, 2], ["바닷물이 증발하여 구름이 만들어진다", 1, 2], ["식물이 뿌리를 내려 암석의 틈이 벌어진다", 3, 0], ["햇빛(태양 빛)을 받아 식물이 자란다", 4, 3]];
    let i = 0, a = -1, b = -1, msg = ""; const solved = new Set(); const info = note(), left = h("div");
    const P = N.map((_, k) => [300 + 150 * Math.cos(-Math.PI / 2 + k * 2 * Math.PI / 5), 150 + 118 * Math.sin(-Math.PI / 2 + k * 2 * Math.PI / 5)]);
    stage(left, 600, 300, c => {
      solved.forEach(k => { const [, f, t] = S[k], [x1, y1] = P[f], [x2, y2] = P[t], L = Math.hypot(x2 - x1, y2 - y1), o = k % 2 ? 6 : -6; arrow(c, x1 + (x2 - x1) / L * 38 - (y2 - y1) / L * o, y1 + (y2 - y1) / L * 38 + (x2 - x1) / L * o, x2 - (x2 - x1) / L * 40 - (y2 - y1) / L * o, y2 - (y2 - y1) / L * 40 + (x2 - x1) / L * o, "#9aa0b5", 3); });
      if (a >= 0 && b >= 0 && a !== b) { const [x1, y1] = P[a], [x2, y2] = P[b], L = Math.hypot(x2 - x1, y2 - y1); arrow(c, x1 + (x2 - x1) / L * 38, y1 + (y2 - y1) / L * 38, x2 - (x2 - x1) / L * 40, y2 - (y2 - y1) / L * 40, RD, 5); }
      N.forEach(([n, col], k) => { dot(c, P[k][0], P[k][1], 34, col, k === a || k === b ? RD : "#fff", k === a || k === b ? 5 : 3); T(c, n, P[k][0], P[k][1], 15, k === 4 || k === 0 ? "#fff" : INK); });
      T(c, `${solved.size} / ${S.length}`, 560, 20, 14, SUB, "right");
    });
    const rows = h("div");
    const draw = () => { rows.textContent = ""; rows.append(h("p", { class: "hint" }, "영향을 준 것"), pickRow(N.map((n, k) => [k, n[0]]), a, v => { a = v; }), h("p", { class: "hint" }, "영향을 받은 것"), pickRow(N.map((n, k) => [k, n[0]]), b, v => { b = v; })); };
    const check = () => { if (a < 0 || b < 0) { msg = "영향을 준 것과 받은 것을 모두 골라 보세요."; } else if (a === S[i][1] && b === S[i][2]) { solved.add(i); msg = `맞아요! ${N[a][0]}이(가) ${N[b][0]}에 영향을 주었어요.`; if (solved.size >= 3) task("three"); if (solved.size === S.length) task("all"); } else msg = "다시 생각해 보세요. 무엇이 무엇을 변하게 했나요?"; say(); };
    const say = () => { info.innerHTML = `<b class="t">사례 ${i + 1}. ${S[i][0]}</b><p>${msg || "이 현상에서 영향을 준 지구계 구성 요소와 영향을 받은 요소를 골라 ‘확인’을 눌러요."}</p><p class="hint">지구계를 이루는 요소는 서로 끊임없이 영향을 주고받으며 다양한 자연 현상을 만들어요.</p>`; };
    left.append(rows, ctl(btn("확인", check, "tg pri"), btn("다음 사례 ▶", () => { i = (i + 1) % S.length; a = b = -1; msg = ""; draw(); say(); })));
    draw(); side(box, left, info); say();
  },

  /* 2-2 다르게 해 보기: 각 층의 두께를 고려한 지권의 층상 구조 모형 (두께는 대략적으로) */
  scale(box, task) {
    const L = [["지각", 0, 35, "#a8794f", "고체", "가장 얇음. 대륙 지각 평균 약 35 km, 해양 지각 평균 약 5 km"], ["맨틀", 35, 2900, "#e0884a", "고체", "가장 두꺼움. 지구 전체 부피의 약 80 %"], ["외핵", 2900, 5100, "#f2c94c", "액체로 추정", "깊이 약 2900~5100 km"], ["내핵", 5100, 6400, "#fff1a8", "고체로 추정", "깊이 약 5100 km~지구 중심"]];
    let k = -1, drill = false; const info = note(), left = h("div");
    const X = km => 30 + km / 6400 * 540;
    stage(left, 600, 260, c => {
      T(c, "지표", 30, 30, 13, SUB); T(c, "지구 중심 (6400 km)", 570, 30, 13, SUB, "right");
      L.forEach(([n, a, b, col], j) => { rr(c, X(a), 50, Math.max(2, X(b) - X(a)), 60, 0, col, j === k ? RD : null, 3); if (j) T(c, n, (X(a) + X(b)) / 2, 80, 15); });
      T(c, "지각", X(0) + 2, 124, 12, L[0][3], "left");
      /* 확대 그림: 지표~깊이 50 km */ rr(c, 30, 150, 540, 60, 6, "#f6f4ff", "#dad7ea", 2); rr(c, 30, 150, 35 / 50 * 540, 60, 0, "rgba(168,121,79,.85)"); rr(c, 30 + 35 / 50 * 540, 150, 15 / 50 * 540, 60, 0, "rgba(224,136,74,.85)");
      T(c, "확대: 지표 ~ 깊이 50 km", 30, 142, 12, SUB, "left"); T(c, "대륙 지각 (약 35 km)", 30 + 35 / 100 * 540, 180, 13, "#fff"); T(c, "맨틀", 30 + 42.5 / 50 * 540, 180, 13, INK);
      if (drill) { rr(c, 30, 172, 12 / 50 * 540, 16, 4, RD); T(c, "가장 깊이 판 구멍 약 12 km", 30 + 12 / 50 * 540 + 6, 230, 13, RD, "left"); ln(c, [[X(12), 46], [X(12), 116]], RD, 3); }
      T(c, "1 cm = 100 km 로 줄이면 반지름 64 cm", 570, 250, 12, SUB, "right", 400);
    });
    const say = () => { if (k < 0) { info.innerHTML = `<b class="t">층을 눌러 두께를 비교해 보세요</b><p>지구 반지름(약 6400 km)을 띠 하나로 나타냈어요. 각 층의 두께는 <b>대략적으로</b> 나타내요.</p>`; return; }
      const [n, a, b, , st, d] = L[k]; info.innerHTML = `<b class="t">${n}: 깊이 ${a}~${b} km</b><table class="mt"><tr><th>상태</th><td>${st}</td></tr><tr><th>두께</th><td>약 ${b - a} km</td></tr><tr><th>64 cm 모형에서</th><td>약 ${((b - a) / 100).toFixed(k ? 0 : 2)} cm</td></tr></table><p>${d}</p>${drill ? "<p class=\"hint\">사람이 가장 깊이 판 구멍도 지각조차 뚫지 못해요. 그래서 지구 내부 전체는 지진파를 이용해 <b>간접적으로</b> 조사해요.</p>" : ""}`; };
    left.append(pickRow(L.map((l, j) => [j, l[0]]), -1, v => { k = v; if (v === 0) task("thin"); if (v === 1) task("thick"); say(); }), ctl(btn("가장 깊은 시추 구멍 보기", () => { drill = !drill; task("drill"); say(); })));
    side(box, left, info); say();
  },

  /* 2-3 더 해 보기: 이름을 모르는 광물 X, Y, Z를 특성으로 구별하기 */
  idmin(box, task) {
    const M = { 석영: ["무색·흰색", "#f4f4f6", "흰색", "#fff", 0, 0, 0], 방해석: ["무색·흰색", "#f2efe6", "흰색", "#fff", 1, 1, 0], 자철석: ["검은색", "#2c2c30", "검은색", "#222", 1, 0, 1], 적철석: ["검은색", "#3a2c2c", "적갈색", "#8a3a2a", 1, 0, 0], 금: ["노란색", "#e8c24a", "노란색", "#e8c24a", 1, 0, 0], 황철석: ["노란색", "#d9c25a", "검은색", "#333", 1, 0, 0] };
    const U = [["X", "적철석"], ["Y", "방해석"], ["Z", "황철석"]], TS = [["col", "색 보기"], ["str", "조흔판에 긁기"], ["hard", "석영으로 긁기"], ["acid", "묽은 염산"], ["clip", "클립 대기"]];
    let u = 0, ts = "", tm0 = 0; const done = U.map(() => new Set()), ans = {}; const info = note(), left = h("div");
    stage(left, 560, 240, (c, dt, tm) => {
      const m = M[U[u][1]]; poly(c, [[70, 80], [150, 60], [200, 120], [170, 190], [90, 200], [50, 140]], m[1], INK, 3); T(c, "광물 " + U[u][0], 125, 222, 17);
      if (ts === "str") { rr(c, 280, 70, 240, 100, 10, "#fdfdf8", "#b8bccb", 3); ln(c, [[310, 125], [490, 115]], m[3], 10); T(c, "조흔판", 400, 56, 14, SUB); }
      if (ts === "hard") { poly(c, [[300, 70], [370, 60], [390, 120], [320, 140]], "#f4f4f6", INK, 2); T(c, "석영", 345, 160, 14, SUB); ln(c, [[300, 110], [180, 120]], SUB, 2, [5, 5]); if (m[4]) ln(c, [[110, 120], [160, 112]], "#fff", 3); T(c, m[4] ? "광물에 긁힌 자국이 생김" : "긁힌 자국 없음", 400, 200, 14, m[4] ? RD : OK); }
      if (ts === "acid") { rr(c, 380, 30, 16, 70, 6, "#fff", INK, 2); T(c, "묽은 염산", 388, 115, 14, SUB); if (m[5]) for (let j = 0; j < 14; j++) dot(c, 110 + Math.sin(j * 7) * 40, 110 - ((tm * 40 + j * 13) % 60), 4, "#fff", "#9aa3b5", 1); T(c, m[5] ? "거품이 생김" : "변화 없음", 400, 200, 14, m[5] ? RD : SUB); }
      if (ts === "clip") { const pull = m[6] ? Math.min(1, (tm - tm0) * 2) : 0; const x = 330 - pull * 110; ln(c, [[x, 120], [x + 40, 120], [x + 40, 132], [x + 6, 132]], "#8a8fa3", 3); T(c, "클립", 360, 150, 14, SUB); T(c, m[6] ? "클립을 끌어당김 (자성)" : "끌어당기지 않음", 400, 200, 14, m[6] ? RD : SUB); }
      if (ts === "col") T(c, "겉으로 보이는 색: " + m[0], 380, 130, 16);
    });
    const R = (n, t) => { const m = M[n]; return { col: m[0], str: m[2], hard: m[4] ? "긁힘" : "안 긁힘", acid: m[5] ? "거품" : "없음", clip: m[6] ? "끌어당김" : "없음" }[t]; };
    const say = () => {
      const rows = U.map(([k, n], j) => `<tr><th>${k}</th>${TS.map(([t]) => `<td>${done[j].has(t) ? R(n, t) : "·"}</td>`).join("")}</tr>`).join("");
      info.innerHTML = `<b class="t">관찰 기록</b><table class="mt"><tr><th></th><th>색</th><th>조흔색</th><th>석영으로</th><th>염산</th><th>클립</th></tr>${rows}</table><p class="hint">후보: 석영, 방해석, 자철석, 적철석, 금, 황철석. 겉보기 색이 비슷한 광물은 다른 특성으로 구별해요.</p>`;
      const tb = h("table", { class: "mt" }); U.forEach(([k, n], j) => tb.append(h("tr", {}, h("th", {}, k), h("td", {}, ...(M[n][0] === "검은색" ? ["자철석", "적철석"] : M[n][0] === "노란색" ? ["금", "황철석"] : ["석영", "방해석"]).map(x => bin(x, ans[k] === x, () => { ans[k] = x; if (U.every(([kk, nn]) => ans[kk] === nn)) task("id"); say(); }))))));
      info.append(h("p", {}, h("b", {}, "광물의 이름은?")), tb);
      if (Object.keys(ans).length === 3) info.append(h("p", { class: U.every(([k, n]) => ans[k] === n) ? "" : "hint" }, U.every(([k, n]) => ans[k] === n) ? "모두 맞았어요! X는 조흔색이 적갈색이라 적철석, Y는 석영에 긁히고 염산에 거품이 생겨 방해석, Z는 조흔색이 검은색이라 황철석이에요. (금의 조흔색은 노란색)" : "아직 틀린 것이 있어요. 조흔색, 염산 반응, 자성을 확인해 보세요."));
    };
    left.append(pickRow(U.map(([k], j) => [j, "광물 " + k]), 0, v => { u = v; ts = ""; say(); }), ctl(...TS.map(([t, n]) => btn(n, () => { ts = t; tm0 = performance.now() / 1000; done[u].add(t); if (done.some(d => d.size >= 3)) task("test"); say(); }))));
    side(box, left, info); say();
  },

  /* 2-4 암석과 광물은 유한한 자원: 아껴 쓰고, 재활용하고, 대체 자원을 찾으면? (가상의 자원) */
  mine(box, task) {
    const MS = [["eff", "효율적으로 아껴 쓰기", .25], ["rec", "재활용하기", .35], ["alt", "대체 자원 찾기", .25]];
    const on = new Set(); let runs = [], t = -1; const info = note(), left = h("div");
    const use = () => 4 * MS.reduce((m, [k, , r]) => on.has(k) ? m * (1 - r) : m, 1);
    stage(left, 600, 280, c => {
      if (t >= 0) { t += .5; const r = runs.at(-1); r.pts.push(Math.max(0, 100 - use() * t)); if (100 - use() * t <= 0 || t >= 60) { t = -1; r.end = 100 - use() * 60 <= 0 ? Math.ceil(100 / use()) : null; if (!r.n) task("run"); if (r.n >= 2) task("save"); say(); } }
      ln(c, [[60, 30], [60, 240], [570, 240]], INK, 2); T(c, "남은 자원", 64, 18, 12, SUB, "left"); T(c, "시간(년) →", 570, 262, 12, SUB, "right");
      [0, 20, 40, 60].forEach(y => T(c, y + "", 60 + y / 60 * 510, 252, 11, SUB, "center", 400));
      runs.forEach((r, j) => { const P = r.pts.map((v, q) => [60 + q * .5 / 60 * 510, 240 - v / 100 * 200]); ln(c, P, ["#d93a47", "#e0a800", "#2265c9", "#0b8a5c"][j % 4], 3); const e = P.at(-1); if (e) T(c, r.n ? `노력 ${r.n}가지` : "그대로 쓰면", Math.min(e[0] + 4, 520), e[1] - 10, 12, ["#d93a47", "#e0a800", "#2265c9", "#0b8a5c"][j % 4], "left"); });
    });
    const say = () => { const r = runs.at(-1); info.innerHTML = `<b class="t">가상의 광물 자원 100을 쓰면?</b><p>${r && t < 0 ? (r.end ? `약 <b>${r.end}년</b> 만에 바닥나요.` : "60년이 지나도 아직 남아 있어요.") : "노력을 골라 ‘쓰기 시작’을 눌러 보세요."}</p><p>암석과 광물은 <b>유한한 자원</b>이에요. 효율적으로 쓰고, 재활용하고, 대체 자원을 찾으면 더 오래 쓸 수 있어요. 채굴이 끝난 곳은 복원해 생태계를 보전해야 해요.</p><p class="hint">숫자는 이해를 돕기 위한 가상의 값이에요.</p>`; };
    const row = ctl(); MS.forEach(([k, n]) => row.append(bin(n, false, e => { on.has(k) ? on.delete(k) : on.add(k); e.currentTarget.classList.toggle("on", on.has(k)); })));
    left.append(row, ctl(btn("쓰기 시작", () => { if (t >= 0) return; if (runs.length >= 4) runs.shift(); runs.push({ n: on.size, pts: [100] }); t = 0; }, "tg pri"), btn("그래프 지우기", () => { if (t < 0) { runs = []; say(); } })));
    side(box, left, info); say();
  },

  /* 2-5 돋보기로 화성암 관찰하기: 광물 결정의 크기와 색으로 분류 (그림 2-9) */
  lens(box, task) {
    const RK = [["A", "현무암", 0, 1], ["B", "화강암", 1, 0], ["C", "유문암", 0, 0], ["D", "반려암", 1, 1]]; /* [기호, 이름, 결정 큼, 어두움] */
    let k = 0; const sel = {}, ok = new Set(); const info = note(), left = h("div");
    stage(left, 600, 270, c => {
      const [, n, big, dark] = RK[k], R = rnd(7 + k); c.save(); c.beginPath(); c.arc(130, 130, 110, 0, 7); c.clip(); c.fillStyle = dark ? "#3c3a3a" : "#e8ddd2"; c.fillRect(20, 20, 220, 220);
      const cnt = big ? 70 : 900, s = big ? 26 : 5; for (let j = 0; j < cnt; j++) { const x = 20 + R() * 220, y = 20 + R() * 220, d = R() < (dark ? .7 : .25); rr(c, x, y, s * (.5 + R() * .7), s * (.4 + R() * .5), 2, d ? (R() < .5 ? "#1f1d1d" : "#4a4d55") : (R() < .5 ? "#f6f4ee" : "#e7b9a6")); }
      if (n === "현무암") for (let j = 0; j < 14; j++) dot(c, 40 + R() * 180, 40 + R() * 180, 4 + R() * 6, "#151414");
      c.restore(); dot(c, 130, 130, 110, null, INK, 6); ln(c, [[208, 208], [250, 250]], INK, 12); T(c, "돋보기로 본 암석 " + RK[k][0], 130, 262, 14);
      /* 그림 2-9 표 */ const gx = 320, gy = 40; rr(c, gx, gy, 250, 190, 8, "#f6f4ff", "#dad7ea", 2); ln(c, [[gx + 125, gy], [gx + 125, gy + 190]], "#dad7ea", 2); ln(c, [[gx, gy + 95], [gx + 250, gy + 95]], "#dad7ea", 2);
      T(c, "어둡다 ← 색 → 밝다", gx + 125, gy - 12, 12, SUB); T(c, "결정 작다", gx - 6, gy + 47, 11, SUB, "right", 400); T(c, "결정 크다", gx - 6, gy + 142, 11, SUB, "right", 400);
      RK.forEach(([s, nm, b, d]) => { if (!ok.has(s)) return; const x = gx + (d ? 62 : 188), y = gy + (b ? 142 : 47); T(c, `${s} ${nm}`, x, y - 8, 14, OK); T(c, b ? "심성암" : "화산암", x, y + 14, 12, SUB); });
    }, { auto: 1, v: [[-65, 10, 310, 266], [245, 12, 335, 226]] });
    const judge = () => { const [s, n, b, d] = RK[k], v = sel[s] || {}; if (v.b === undefined || v.d === undefined) return; if (v.b === b && v.d === d) { ok.add(s); task("one"); if (ok.size === 4) task("all"); } say(); };
    const say = () => { const [s, n, b, d] = RK[k], v = sel[s] || {}, right = ok.has(s);
      info.innerHTML = `<b class="t">암석 ${s} ${right ? "→ " + n : ""}</b><p>${right ? (b ? "광물 결정이 커요. 마그마가 <b>지하 깊은 곳에서 천천히</b> 식은 <b>심성암</b>이에요." : "광물 결정이 작아요. 마그마가 <b>지표 부근에서 빨리</b> 식은 <b>화산암</b>이에요.") + (d ? " 어두운색 광물이 많아 색이 어두워요." : " 밝은색 광물이 많아 색이 밝아요.") + (n === "현무암" ? " 구멍은 마그마 속 기체가 빠져나간 자국이에요." : "") : (v.b !== undefined && v.d !== undefined ? "다시 관찰해 보세요." : "돋보기로 본 모습을 보고 결정 크기와 색을 골라 보세요.")}</p>`;
      info.append(h("p", { class: "hint" }, "광물 결정의 크기"), pickRow([[0, "작다"], [1, "크다"]], v.b, x => { (sel[s] ||= {}).b = x; judge(); }), h("p", { class: "hint" }, "암석의 색"), pickRow([[1, "어둡다"], [0, "밝다"]], v.d, x => { (sel[s] ||= {}).d = x; judge(); })); };
    left.append(pickRow(RK.map((r, j) => [j, "암석 " + r[0]]), 0, v => { k = v; say(); }));
    side(box, left, info); say();
  },

  /* 2-6 퇴적물이 쌓이는 모습: 크기가 다른 퇴적물이 가라앉고, 번갈아 쌓이면 층리가 생긴다 */
  settle(box, task) {
    const KD = [["자갈", 9, "#8d8478", 160], ["모래", 3.5, "#e3c88d", 90], ["진흙", 1.6, "#9c7f6b", 50]]; /* 이름, 크기, 색, 가라앉는 빠르기 */
    let parts = [], beds = [], t = -1, sq = 0, hard = false; const info = note(), left = h("div");
    const base = () => 270 - beds.reduce((s, b) => s + b.h, 0);
    stage(left, 520, 300, (c, dt) => {
      rr(c, 140, 20, 240, 256, 12, "rgba(120,190,255,.25)", "#8a9ab5", 3);
      if (hard && sq < 1) { sq = Math.min(1, sq + dt * .6); if (sq >= 1) { task("rock"); say(); } }
      let y = 272; beds.forEach(b => { const hh = b.h * (1 - .3 * sq); KD.forEach(([, , col], j) => { const f = [.4, .35, .25][j]; y -= hh * f; rr(c, 143, y, 234, hh * f, 0, col); }); });
      if (hard && sq > .5) { let yy = 272; beds.forEach(b => { const hh = b.h * (1 - .3 * sq); ["역암", "사암", "이암"].forEach((n, j) => { const f = [.4, .35, .25][j]; yy -= hh * f; T(c, n, 390, yy + hh * f / 2, 15, INK, "left"); }); }); }
      if (t >= 0) { t += dt; parts.forEach(p => { const fl = base() - 4; if (t > .3) p.y = Math.min(fl, p.y + KD[p.k][3] * dt); }); if (parts.every(p => p.y >= base() - 4) && t > .6) { beds.push({ h: 54 }); parts = []; t = -1; task("settle"); if (beds.length >= 2) task("layer"); say(); } }
      parts.forEach(p => dot(c, p.x, p.y, KD[p.k][1], KD[p.k][2]));
      T(c, hard ? "오랜 시간 다져지고 굳어져요" : beds.length >= 2 ? "줄무늬가 보여요: 층리" : "물이 담긴 통", 260, 10, 14, hard ? RD : INK);
    });
    const say = () => { info.innerHTML = `<b class="t">${hard ? "퇴적암이 되었어요" : beds.length ? `퇴적물이 ${beds.length}번 쌓였어요` : "퇴적물을 넣어 보세요"}</b><p>${beds.length ? "크고 무거운 <b>자갈</b>이 먼저 가라앉고, 그 위에 <b>모래</b>, 가장 위에 <b>진흙</b>이 쌓였어요." : "자갈, 모래, 진흙이 섞인 퇴적물을 물에 넣으면 어떻게 쌓일까요?"}</p>${beds.length >= 2 ? "<p>퇴적물이 <b>번갈아 쌓이면서</b> 생긴 줄무늬를 <b>층리</b>라고 해요.</p>" : ""}${hard ? "<p>자갈·모래가 굳으면 <b>역암</b>, 주로 모래는 <b>사암</b>, 주로 진흙은 <b>이암</b>이 돼요. 석회암은 크기가 아니라 석회질 물질이나 조개껍데기 같은 <b>물질의 종류</b>로 구분해요.</p>" : ""}`; };
    left.append(ctl(btn("퇴적물 넣기", () => { if (t >= 0 || hard || beds.length >= 4) return; const R = rnd(beds.length + 3); for (let j = 0; j < 60; j++) { const k = j < 12 ? 0 : j < 34 ? 1 : 2; parts.push({ k, x: 155 + R() * 210, y: 40 + R() * 40 }); } t = 0; }, "tg pri"), btn("다져지고 굳어지기", () => { if (beds.length && t < 0) hard = true; say(); }), btn("처음부터", () => { parts = []; beds = []; t = -1; sq = 0; hard = false; say(); })));
    side(box, left, info); say();
  },

  /* 2-7 해 보기: 색점토 모형으로 엽리가 만들어지는 과정 (압력의 수직 방향으로 배열) */
  clay(box, task) {
    let F = 0, dir = "top"; const info = note(), left = h("div"); const R = rnd(11), B = Array.from({ length: 26 }, () => [170 + R() * 220, 70 + R() * 150, 10 + R() * 6, R() < .5 ? "#e0366b" : "#2265c9", R() * 3]);
    stage(left, 560, 290, c => {
      const f = F / 100, vert = dir === "top", sx = vert ? 1 + f * 1.4 : 1 - f * .6, sy = vert ? 1 - f * .6 : 1 + f * 1.4;
      rr(c, 150, 50 + (vert ? f * 30 : 0), 260 - (vert ? 0 : f * 40), 190 - (vert ? f * 50 : 0), 10, "#f1e6cf", "#b9a37a", 3);
      B.forEach(([x, y, r, col, a]) => { c.save(); c.translate(280 + (x - 280) * (vert ? 1 : 1 - f * .2), 145 + (y - 145) * (vert ? 1 - f * .3 : 1)); c.rotate(a * (1 - f)); c.scale(sx, sy); c.beginPath(); c.arc(0, 0, r * .6, 0, 7); c.fillStyle = col; c.fill(); c.restore(); });
      if (F > 0) { if (vert) { rr(c, 140, 14 + f * 30, 280, 20, 4, "#c8955a"); arrow(c, 280, 0, 280, 12 + f * 30, RD, 3 + f * 5); } else { rr(c, 120 + f * 40, 40, 20, 220, 4, "#c8955a"); rr(c, 420 - f * 40, 40, 20, 220, 4, "#c8955a"); arrow(c, 70, 150, 116 + f * 40, 150, RD, 3 + f * 5); arrow(c, 490, 150, 444 - f * 40, 150, RD, 3 + f * 5); } }
      T(c, vert ? "위에서 누르기" : "양옆에서 누르기", 280, 282, 13, SUB);
    });
    const say = () => { const vert = dir === "top"; info.innerHTML = `<b class="t">${F >= 70 ? "점토 알갱이가 납작하게 늘어섰어요" : "나무판을 눌러 보세요"}</b><p>동그란 색점토는 암석 속의 <b>광물</b>을 나타내요. ${F >= 70 ? `압력을 ${vert ? "위아래" : "양옆"}에서 받으니 알갱이가 ${vert ? "<b>옆으로(수평 방향)</b>" : "<b>위아래로(수직 방향)</b>"} 길게 늘어서 줄무늬가 생겼어요. 이처럼 광물이 <b>압력의 수직 방향</b>으로 배열되어 생긴 줄무늬가 <b>엽리</b>예요.` : ""}</p><p class="hint">층리는 퇴적물이 쌓여 생긴 줄무늬, 엽리는 열과 압력으로 광물이 다시 배열되어 생긴 줄무늬예요. 모형은 손으로 짧게 누르지만, 실제 암석은 지하 깊은 곳에서 높은 열과 압력을 오랜 시간 받아요.</p>`; };
    left.append(seg([["top", "위에서 누르기"], ["side", "양옆에서 누르기"]], "top", v => { dir = v; F = 0; rg.querySelector("input").value = 0; rg.querySelector("input").dispatchEvent(new Event("input")); say(); }));
    const rg = range("누르는 힘", 0, 100, 5, 0, "", v => { F = v; if (v >= 70) task(dir === "top" ? "press" : "dir"); say(); }); left.append(ctl(rg));
    side(box, left, info); say();
  },

  /* 2-7 탐구: 암석을 관찰하여 화성암, 퇴적암, 변성암으로 분류하기 */
  rockid(box, task) {
    const RK = [["대리암", 2, "흰색이고 반짝이는 결정이 보여요.", true, "#efede6"], ["현무암", 0, "검은색이고 결정이 너무 작아 잘 보이지 않아요. 작은 구멍이 많아요.", false, "#3b3939"], ["화강암", 0, "밝은색이고 흰색·분홍색·검은색의 큰 결정이 보여요.", false, "#e6d6cb"], ["역암", 1, "둥근 자갈과 모래가 섞여 굳어 있어요.", false, "#b9ab95"], ["이암", 1, "아주 고운 진흙으로 되어 있고 알갱이가 보이지 않아요.", false, "#8f7d6e"], ["편마암", 2, "밝은 띠와 어두운 띠가 번갈아 나타나는 줄무늬가 있어요.", false, "#a9a3a0"]];
    const CL = ["화성암", "퇴적암", "변성암"]; let k = 0, view = ""; const seen = new Set(), put = {}; const info = note(), left = h("div");
    stage(left, 600, 250, (c, dt, tm) => {
      RK.forEach(([n, , , , col], j) => { const x = 60 + (j % 3) * 190, y = 30 + Math.floor(j / 3) * 110, R = rnd(31 + j); poly(c, [[x, y + 20], [x + 60, y], [x + 120, y + 14], [x + 130, y + 70], [x + 70, y + 88], [x + 4, y + 74]], col, j === k ? RD : "#6f6a66", j === k ? 5 : 2);
        c.save(); c.beginPath(); c.rect(x + 8, y + 8, 116, 74); c.clip();
        if (j === 1) for (let q = 0; q < 12; q++) dot(c, x + 15 + R() * 100, y + 15 + R() * 60, 3, "#111");
        if (j === 2) for (let q = 0; q < 26; q++) rr(c, x + 10 + R() * 110, y + 10 + R() * 66, 9, 7, 1, ["#fff", "#e7b9a6", "#222"][q % 3]);
        if (j === 3) for (let q = 0; q < 12; q++) dot(c, x + 15 + R() * 100, y + 15 + R() * 60, 5 + R() * 6, "#7f776b", "#5d5751", 1);
        if (j === 5) for (let q = 0; q < 6; q++) ln(c, [[x, y + 18 + q * 12], [x + 130, y + 12 + q * 12]], q % 2 ? "#3a3634" : "#eeeae5", 5);
        if (j === 0) for (let q = 0; q < 16; q++) rr(c, x + 10 + R() * 110, y + 10 + R() * 66, 6, 4, 1, "#fff");
        c.restore(); T(c, `${j + 1}`, x + 66, y + 44, 20, j === 1 || j === 4 || j === 5 ? "#fff" : INK);
        if (put[j] !== undefined) T(c, CL[put[j]], x + 66, y + 102, 13, put[j] === RK[j][1] ? OK : RD); });
      if (view === "acid" && RK[k][3]) { const x = 60 + (k % 3) * 190, y = 30 + Math.floor(k / 3) * 110; for (let q = 0; q < 10; q++) dot(c, x + 40 + Math.sin(q * 5) * 25, y + 50 - ((tm * 40 + q * 11) % 40), 3, "#fff", "#9aa3b5", 1); }
    });
    const say = () => { const [n, cl, d, ac] = RK[k]; const all = RK.every((r, j) => put[j] === r[1]);
      info.innerHTML = `<b class="t">암석 ${k + 1}</b><p>${view === "lens" ? "돋보기: " + d : view === "acid" ? "묽은 염산: " + (ac ? "<b>거품이 일어났어요.</b>" : "변화가 없어요.") : "돋보기나 묽은 염산으로 관찰해 보세요."}</p>${put[k] !== undefined ? `<p>${put[k] === cl ? `맞아요. 이 암석은 <b>${n}</b>이에요.` : "다시 생각해 보세요."}</p>` : ""}<p class="hint">화성암: 광물 결정의 크기와 색 / 퇴적암: 자갈·모래·진흙 같은 퇴적물, 층리, 화석 / 변성암: 엽리, 반짝이는 결정</p>${all ? "<p><b>여섯 암석을 모두 옳게 분류했어요!</b> 1 대리암, 2 현무암, 3 화강암, 4 역암, 5 이암, 6 편마암</p>" : ""}`;
      info.append(h("p", { class: "hint" }, "이 암석은?"), ctl(...CL.map((x, j) => bin(x, put[k] === j, () => { put[k] = j; if (RK.every((r, q) => put[q] === r[1])) task("all"); say(); })))); };
    left.append(pickRow(RK.map((r, j) => [j, "암석 " + (j + 1)]), 0, v => { k = v; view = ""; say(); }), ctl(btn("돋보기로 보기", () => { view = "lens"; seen.add(k); if (seen.size >= 4) task("obs"); say(); }), btn("묽은 염산 떨어뜨리기", () => { view = "acid"; say(); })));
    side(box, left, info); say();
  },

  /* 2-9 해 보기: 얼음사탕을 빻아 암석의 풍화 유추하기 */
  candy(box, task) {
    let n = 0, ans = -1, hit = 0; const info = note(), left = h("div");
    stage(left, 520, 270, (c, dt) => {
      hit = Math.max(0, hit - dt * 3);
      c.beginPath(); c.ellipse(260, 190, 150, 70, 0, 0, Math.PI); c.fillStyle = "#e9e6de"; c.fill(); c.strokeStyle = "#8a8fa3"; c.lineWidth = 3; c.stroke(); ln(c, [[110, 190], [410, 190]], "#8a8fa3", 3);
      const pcs = [1, 3, 8, 20, 50, 120][n], s = [60, 34, 20, 12, 7, 4][n], R = rnd(5 + n); for (let j = 0; j < pcs; j++) { const x = 260 + (R() - .5) * Math.min(250, 40 + pcs * 6), y = 190 + R() * Math.min(55, 10 + pcs); rr(c, x - s / 2, y - s / 2 - s * .3, s, s * .8, Math.max(1, s / 6), "rgba(255,255,255,.9)", "#b8bccb", 1); }
      rr(c, 300, 20 + hit * 60, 26, 110, 10, "#d8c6a8", "#8a6a4a", 2);
      T(c, `빻은 횟수: ${n}  · 조각 약 ${pcs}개`, 260, 258, 14, SUB);
    });
    const say = () => { info.innerHTML = `<b class="t">${n ? "얼음사탕이 잘게 부서졌어요" : "막자로 얼음사탕을 빻아 보세요"}</b><p>${n >= 3 ? "빻을수록 크기는 작아지고 조각 수는 많아져요." : "얼음사탕의 크기 변화를 관찰해요."}</p>`;
      if (n >= 3) { info.append(h("p", {}, h("b", {}, "얼음사탕이 암석이라면, 이 크기 변화는 무엇에 빗댈 수 있을까?")), ctl(...["풍화", "퇴적", "변성"].map((x, j) => bin(x, ans === j, () => { ans = j; if (!j) task("ans"); say(); })))); if (ans >= 0) info.append(h("p", { class: ans ? "hint" : "" }, ans ? "암석이 잘게 부서지는 현상을 무엇이라고 했는지 떠올려 보세요." : "맞아요. 지표의 암석도 오랜 시간에 걸쳐 잘게 부서지고 성분이 변해요. 이것이 풍화예요. 실제 자연에서는 막자 대신 물, 공기, 생물 등이 풍화를 일으켜요.")); } };
    left.append(ctl(btn("막자로 빻기", () => { if (n < 5) n++; hit = 1; if (n >= 3) task("crush"); say(); }, "tg pri"), btn("새 얼음사탕", () => { n = 0; ans = -1; say(); })));
    side(box, left, info); say();
  },

  /* 2-9 그림 2-16: 다양한 풍화 작용 (물이 얼어서, 식물 뿌리, 산소, 지하수) */
  weather(box, task) {
    const W = [["ice", "물이 얼어서", "암석 틈에 스며든 물이 얼면 부피가 커져 틈이 벌어져요. 이 과정이 되풀이되면 암석이 부서져요."], ["root", "식물 뿌리", "암석 틈에 식물이 뿌리를 내리고 자라면서 틈이 벌어져 암석이 부서져요."], ["ox", "공기 중의 산소", "암석 속 성분이 공기 중의 산소와 반응해 붉게 변하고 표면이 약해져요."], ["cave", "지하수", "지하수가 석회암을 녹여 석회암 동굴이 생겨요."]];
    let w = 0, s = 0; const info = note(), left = h("div");
    stage(left, 520, 270, (c, dt, tm) => {
      const k = W[w][0], f = s / 3;
      if (k === "cave") { rr(c, 60, 40, 400, 200, 10, "#e6e1d2", "#9a9384", 3); c.fillStyle = "#cfeaff"; c.beginPath(); c.ellipse(260, 150, 40 + f * 140, 15 + f * 55, 0, 0, 7); c.fill(); for (let j = 0; j < 6; j++) ln(c, [[100 + j * 60, 40], [104 + j * 60, 40 + 40 + j % 2 * 20]], "rgba(90,169,230,.6)", 3); T(c, "석회암", 100, 30, 13, SUB); if (s) T(c, "동굴", 260, 150, 14, BL); return; }
      const col = k === "ox" ? `rgb(${140 + f * 70},${130 - f * 40},${120 - f * 60})` : "#8f8a84", gap = k === "ox" ? 0 : f * 26;
      poly(c, [[80, 240], [80, 80], [250 - gap, 60], [250 - gap, 240]], col, "#5d5751"); poly(c, [[270 + gap, 240], [270 + gap, 60], [440, 80], [440, 240]], col, "#5d5751");
      if (k === "ice") { if (s) rr(c, 250 - gap, 80, 20 + gap * 2, 140, 4, s % 2 ? "#e6f3ff" : "rgba(90,169,230,.6)", "#9ac7ec", 2); T(c, s % 2 ? "얼음 (부피 커짐)" : s ? "물" : "", 260, 40, 14, BL); }
      if (k === "root") { const P = [[260, 60]]; for (let j = 1; j <= 6; j++) P.push([260 + Math.sin(j) * 4, 60 + j * 30 * (0.3 + f * .7)]); ln(c, P, "#7a5230", 4 + f * 10); dot(c, 260, 46, 14 + f * 10, "#2fa84f"); }
      if (k === "ox") T(c, s ? "표면이 붉게 변함" : "", 260, 40, 14, RD);
      if (s === 3 && k !== "ox") for (let j = 0; j < 8; j++) rr(c, 90 + j * 44, 244 + (j % 2) * 6, 14, 10, 3, "#8f8a84");
    });
    const say = () => { info.innerHTML = `<b class="t">${W[w][1]}${s === 3 ? " — 풍화가 많이 진행됐어요" : ""}</b><p>${W[w][2]}</p><p class="hint">풍화를 일으키는 주요 원인에는 물, 공기, 생물 등이 있어요. 풍화는 아주 오랜 시간에 걸쳐 일어나요.</p>`; };
    left.append(pickRow(W.map((x, j) => [j, x[1]]), 0, v => { w = v; s = 0; say(); }), ctl(btn("오랜 시간이 흐르면 ▶", () => { if (s < 3) s++; if (s === 3) task(W[w][0]); say(); }, "tg pri"), btn("처음으로", () => { s = 0; say(); })));
    side(box, left, info); say();
  },

  /* 2-10 해 보기·그림 2-18: 대륙 이동설의 증거를 지도 위에 겹쳐 보기 */
  evidence(box, task) {
    const SH = { sa: [[-30, -50], [20, -45], [40, -15], [25, 25], [5, 65], [-10, 55], [-25, 10], [-40, -25]], af: [[-50, -50], [20, -60], [45, -20], [40, 20], [15, 65], [-10, 55], [-25, 0], [-55, -15]], in: [[-18, -20], [18, -22], [12, 18], [0, 30], [-12, 15]], an: [[-60, -12], [60, -18], [70, 10], [0, 22], [-65, 12]], au: [[-35, -18], [30, -22], [38, 10], [5, 22], [-30, 15]], na: [[-50, -40], [30, -50], [45, -10], [10, 30], [-30, 25], [-55, 0]], eu: [[-30, -30], [70, -35], [80, 5], [10, 25], [-35, 10]] };
    const NOW = { sa: [150, 205, 0], af: [330, 175, 0], in: [455, 165, 0], an: [330, 300, 0], au: [540, 245, 0], na: [140, 75, 0], eu: [370, 60, 0] }, PG = { sa: [278, 192, -.45], af: [345, 175, 0], in: [410, 214, .9], an: [355, 264, 0], au: [462, 258, .4], na: [280, 98, -.4], eu: [362, 92, 0] };
    const NM = { sa: "남아메리카", af: "아프리카", in: "인도", an: "남극", au: "오스트레일리아", na: "북아메리카", eu: "유럽" };
    let y = 1, ev = "", ans = ""; const info = note(), left = h("div");
    stage(left, 640, 330, c => {
      c.fillStyle = "#cfe7ff"; c.fillRect(0, 0, 640, 330); const f = 1 - y;
      Object.keys(SH).forEach(k => { const a = NOW[k], b = PG[k], x = a[0] + (b[0] - a[0]) * f, yy = a[1] + (b[1] - a[1]) * f, r = a[2] + (b[2] - a[2]) * f; c.save(); c.translate(x, yy); c.rotate(r);
        poly(c, SH[k], "#e9d9a8", ev === "coast" && (k === "sa" || k === "af") ? RD : "#a8946a", ev === "coast" && (k === "sa" || k === "af") ? 4 : 1.5);
        if (ev === "fossil") { if (k === "sa" || k === "af") rr(c, k === "sa" ? 10 : -40, -10, 30, 14, 4, "rgba(34,101,201,.75)"); if (["sa", "af", "in", "an", "au"].includes(k)) dot(c, 0, 26 * (k === "in" || k === "au" ? .3 : 1), 7, "#2fa84f", "#fff"); }
        if (ev === "mount" && (k === "na" || k === "eu")) ln(c, k === "na" ? [[10, -30], [35, -5]] : [[-30, -15], [-5, 5]], "#7a5230", 6);
        c.restore(); T(c, NM[k], x, yy, 12, INK); });
      if (ev === "ice" && y < .15) [[278, 192], [345, 175], [410, 214], [462, 258]].forEach(([x, yy]) => arrow(c, 355, 262, 355 + (x - 355) * .8, 262 + (yy - 262) * .8, "#5aa9e6", 3));
      T(c, y > .9 ? "현재의 대륙 분포" : y < .1 ? "과거: 대륙이 하나로 모여 있음 (판게아)" : "대륙이 움직이는 중", 320, 18, 15, RD);
      if (ev === "fossil") { rr(c, 14, 286, 22, 12, 4, "rgba(34,101,201,.75)"); T(c, "메소사우루스", 42, 292, 12, INK, "left"); dot(c, 25, 314, 7, "#2fa84f"); T(c, "글로소프테리스", 42, 314, 12, INK, "left"); }
    });
    const EV = { coast: "남아메리카 동쪽 해안선과 아프리카 서쪽 해안선이 잘 들어맞아요.", fossil: "멀리 떨어진 대륙에 흩어진 같은 종류의 화석 분포 지역이 대륙을 모으면 서로 연결돼요.", mount: "북아메리카와 유럽의 산맥이 하나로 이어져요.", ice: "여러 대륙에 남은 빙하의 이동 흔적이 남극 대륙을 중심으로 모여요. 그래서 지금은 더운 인도에도 빙하 흔적이 있어요." };
    const say = () => { info.innerHTML = `<b class="t">${ev ? { coast: "해안선 모습", fossil: "화석 분포", mount: "산맥 분포", ice: "빙하 이동 흔적" }[ev] : "증거를 하나씩 켜 보세요"}</b><p>${ev ? EV[ev] : "베게너는 여러 증거를 바탕으로 과거에 모든 대륙이 하나로 모여 있었다고 주장했어요(<b>대륙 이동설</b>)."}</p><p class="hint">베게너는 대륙이 이동하는 까닭은 설명하지 못했어요. 해안선은 침식과 퇴적으로 모습이 변해 지금은 완벽하게 들어맞지는 않아요.</p>`;
      info.append(h("p", {}, h("b", {}, "남아메리카 대륙의 동쪽 해안선과 잘 들어맞는 대륙은?")), ctl(...["북아메리카", "아프리카", "오스트레일리아"].map(x => bin(x, ans === x, () => { ans = x; if (x === "아프리카") task("fit"); say(); })))); if (ans) info.append(h("p", { class: ans === "아프리카" ? "" : "hint" }, ans === "아프리카" ? "맞아요. 슬라이더를 움직여 두 대륙을 붙여 보세요." : "해안선을 켜고 대륙을 모아 보세요.")); };
    left.append(range("과거 ← → 현재", 0, 1, .05, 1, "", v => { y = v; say(); }), ctl(...[["coast", "해안선"], ["fossil", "화석"], ["mount", "산맥"], ["ice", "빙하 흔적"]].map(([k, n]) => btn(n, () => { ev = k; if (k === "fossil") task("fossil"); if (k === "ice") task("ice"); say(); }))));
    side(box, left, info); say();
  },

  /* 2-11 판은 지각만이 아니다: 지각과 맨틀의 윗부분을 포함하는 약 100 km 두께의 단단한 암석층 */
  platecut(box, task) {
    let show = "", mv = false, off = 0; const info = note(), left = h("div");
    stage(left, 600, 290, (c, dt, tm) => {
      if (mv) off = Math.min(30, off + dt * 8);
      const Y = km => 40 + km / 200 * 230;
      rr(c, 30, Y(0), 540, Y(200) - Y(0), 0, "#e0884a"); T(c, "맨틀", 520, Y(170), 15, INK);
      [[30, 300, -1], [300, 570, 1]].forEach(([a, b, s]) => { const dx = mv ? s * off : 0; c.save(); c.beginPath(); c.rect(30, 0, 540, 300); c.clip();
        rr(c, a + dx + (s > 0 ? 2 : 0), Y(0), b - a - 2, Y(100) - Y(0), 0, show === "plate" ? "rgba(160,110,70,.95)" : "rgba(200,120,70,.9)", show === "plate" ? RD : null, 3);
        rr(c, a + dx + (s > 0 ? 2 : 0), Y(0), b - a - 2, Y(s < 0 ? 35 : 5) - Y(0), 0, show === "crust" ? "#7a5230" : "#a8794f", show === "crust" ? RD : null, 3); c.restore(); });
      ln(c, [[30, Y(100)], [570, Y(100)]], "#5d3a1a", 2, [8, 6]);
      T(c, "대륙 지각 (약 35 km)", 150, Y(17), 12, "#fff"); T(c, "해양 지각 (약 5 km)", 440, Y(0) - 10, 12, SUB);
      if (show === "plate") { ln(c, [[22, Y(0)], [22, Y(100)]], RD, 4); T(c, "판 (두께 약 100 km)", 165, Y(70), 14, "#fff"); T(c, "맨틀의 윗부분", 440, Y(60), 13, "#fff"); }
      if (mv) { arrow(c, 200, 20, 140, 20, BL, 4); arrow(c, 400, 20, 460, 20, BL, 4); for (let j = 0; j < 5; j++) if ((tm * 3 + j) % 2 < 1) dot(c, 300 + (j - 2) * 6, Y(20 + j * 14), 6, "#ffd23f", RD); T(c, "판의 경계: 지진·화산 활동", 300, Y(140), 13, INK); }
    });
    const say = () => { info.innerHTML = `<b class="t">${show === "plate" ? "판 = 지각 + 맨틀의 윗부분" : show === "crust" ? "지각" : mv ? "판이 움직여요" : "판과 지각을 비교해 보세요"}</b><p>${show === "crust" ? "지각은 지구의 겉 부분으로 가장 얇은 층이에요." : show === "plate" ? "판은 지각과 <b>맨틀의 윗부분</b>을 포함하는 약 100 km 두께의 단단한 암석층이에요. 판은 지각과 같은 것이 아니에요." : mv ? "판은 느리게 이동하고, 판이 움직이면 그 위의 대륙도 함께 이동해요. 판이 계속 움직이는 <b>판의 경계</b>에서는 화산 활동이나 지진이 자주 일어나요." : "버튼을 눌러 지각과 판을 비교해요."}</p>`; };
    left.append(ctl(btn("지각 보기", () => { show = "crust"; task("crust"); say(); }), btn("판 보기", () => { show = "plate"; task("plate"); say(); }), btn("판 움직이기", () => { mv = !mv; off = 0; if (mv) task("move"); say(); }, "tg pri")));
    side(box, left, info); say();
  }
};
