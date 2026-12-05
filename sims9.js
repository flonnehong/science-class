/* 3단원 추가 탐구 모형 (2026-12-05). 차시마다 탐구·참여 활동을 2~3개로 늘리며 만든 모형들.
   교과서(비상교육 중학교 과학 2, 92~121쪽)의 해 보기·탐구·더 해 보기·사고력을 학생들에게 친숙한 장면
   (가로등·스마트폰·교실 거울·숟가락·물컵·그림 편집 앱·파도타기 응원·모기 소리 등)으로 다시 만들었다.
   지도서에 따라: 굴절 법칙은 정량적으로 다루지 않고, 상의 작도·실상과 허상 구분·상의 위치나 크기 계산은 하지 않으며,
   물체의 색은 빛의 삼원색과 같은 색의 물체 중심으로, 종파·횡파 구분과 주기·파동의 속력은 다루지 않는다.
   색약인 학생도 할 수 있도록 색 이름(글자)을 함께 보여 준다.
   각 함수는 box 안에 모형을 만들고, task(이름)을 부르면 할 일 하나를 해낸 것으로 친다 */
import { h } from "./fb.js";
import { stage, T, rr, ln, arrow, seg, range, INK } from "./sims.js";
const SUB = "#58547a", OK = "#0b6b33", RD = "#d93a47", BL = "#2265c9", YL = "#ffd23f";
const dot = (c, x, y, r, f, s, lw = 2) => { c.beginPath(); c.arc(x, y, r, 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
const poly = (c, P, f, s, lw = 2) => { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
const side = (box, left, right) => box.append(h("div", { class: "side" }, left, right));
const note = () => h("div", { class: "why", "aria-live": "polite" });
const btn = (t, f, cls = "tg") => h("button", { type: "button", class: cls, onclick: f }, t);
const ctl = (...a) => h("div", { class: "controls" }, ...a);
const bin = (t, on, f) => btn(t, f, "bin" + (on ? " on" : ""));
const pickRow = (items, on, f) => { const row = ctl(); items.forEach(([v, t]) => row.append(bin(t, v === on, e => { [...row.children].forEach(b => b.classList.toggle("on", b === e.currentTarget)); f(v); }))); return row; };
/* 눈 그림 */
const eye = (c, x, y, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-22, 0); c.quadraticCurveTo(0, -18, 22, 0); c.quadraticCurveTo(0, 18, -22, 0); c.fillStyle = "#fff"; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); dot(c, 0, 0, 7, "#3a2c2c"); c.restore(); };
/* 웃는 얼굴 (상 보기용) */
const face = (c, x, y, sx, sy) => { c.save(); c.translate(x, y); c.scale(sx, sy); dot(c, 0, 0, 34, "#ffd8bd", "#c48a68", 2); dot(c, -12, -8, 4, INK); dot(c, 12, -8, 4, INK); c.beginPath(); c.arc(0, 6, 14, .2, Math.PI - .2); c.strokeStyle = RD; c.lineWidth = 3; c.stroke(); rr(c, -34, -44, 68, 16, 8, "#3a2c2c"); dot(c, 22, -34, 6, "#e0366b"); c.restore(); };

export const SIMS9 = {
  /* 3-1 해 보기: 물체를 보는 과정을 빛의 경로로 표현하기 (친숙한 장면 다섯 가지) */
  pathdraw(box, task) {
    const OP = ["광원에서 나온 빛이 바로 눈에 들어온다", "광원에서 나온 빛이 물체에서 반사되어 눈에 들어온다", "눈에서 나온 빛이 물체에 닿는다", "물체에서 반사된 빛이 안경에서 굴절되어 눈에 들어온다"];
    const SC = [["가로등 아래 공 보기", "가로등", "공", 1], ["스마트폰 화면 보기", "스마트폰 화면", "", 0], ["손전등으로 비춘 책 보기", "손전등", "책", 1], ["안경을 끼고 책 보기", "천장 조명", "책", 3], ["밤하늘의 달 보기", "태양", "달", 1]];
    let s = 0; const ans = {}, ok = new Set(); const info = note(), left = h("div");
    stage(left, 600, 280, c => {
      const [n, src, obj, a] = SC[s], pick = ans[s]; c.fillStyle = s === 0 || s === 4 ? "#1d2140" : "#f4f6ff"; c.fillRect(0, 0, 600, 280); const tc = s === 0 || s === 4 ? "#fff" : INK;
      const S = [90, 70], Ob = [300, 220], E = [520, 150];
      if (s === 1) { rr(c, 380, 110, 60, 100, 10, "#232046"); rr(c, 386, 118, 48, 84, 6, "#7cc0ff"); T(c, src, 410, 230, 14, tc); }
      else { dot(c, S[0], S[1], 26, YL, "#e0a800", 3); T(c, src, S[0], S[1] + 44, 14, tc); }
      if (obj) { if (obj === "달") { dot(c, Ob[0], Ob[1] - 60, 26, "#d9d6ce"); T(c, obj, Ob[0], Ob[1] - 20, 14, tc); } else if (obj === "공") { dot(c, Ob[0], Ob[1], 22, "#ff7a2f"); T(c, obj, Ob[0], Ob[1] + 36, 14, tc); } else { rr(c, Ob[0] - 30, Ob[1] - 16, 60, 32, 4, "#fff", INK, 2); T(c, obj, Ob[0], Ob[1], 13); } }
      eye(c, E[0], E[1], 1.3); T(c, "눈", E[0], E[1] + 34, 14, tc); if (s === 3) { rr(c, E[0] - 50, E[1] - 26, 10, 52, 5, "rgba(140,190,255,.7)", BL, 2); T(c, "안경", E[0] - 46, E[1] - 40, 12, tc); }
      if (pick === undefined) return; const col = pick === a ? "#2fd06b" : RD, OB2 = obj === "달" ? [Ob[0], Ob[1] - 60] : Ob;
      if (pick === 0) arrow(c, s === 1 ? 445 : S[0] + 28, s === 1 ? 160 : S[1] + 10, E[0] - 30, E[1], col, 4);
      if (pick === 1 || pick === 3) { arrow(c, S[0] + 20, S[1] + 18, OB2[0] - 20, OB2[1] - 14, col, 4); if (pick === 3) { arrow(c, OB2[0] + 26, OB2[1] - 10, E[0] - 52, E[1] + 6, col, 4); arrow(c, E[0] - 40, E[1] + 2, E[0] - 26, E[1], col, 4); } else arrow(c, OB2[0] + 26, OB2[1] - 10, E[0] - 30, E[1] + 4, col, 4); }
      if (pick === 2) arrow(c, E[0] - 30, E[1], (obj ? OB2[0] : 410) + 26, (obj ? OB2[1] : 160) - 6, col, 4);
      T(c, n, 300, 18, 16, tc);
    });
    const say = () => { const [n, , obj, a] = SC[s], pick = ans[s]; info.innerHTML = `<b class="t">${n}</b><p>빛이 어떻게 나아가야 ${obj || "화면"}을(를) 볼 수 있을까요?</p>`;
      info.append(...OP.map((o, k) => bin(o, pick === k, () => { ans[s] = k; if (k === a) { ok.add(s); if (ok.size >= 3) task("three"); if (s === 4) task("moon"); } say(); })));
      if (pick !== undefined) info.append(h("p", { class: pick === a ? "" : "hint" }, pick === a ? ({ 0: "맞아요. 스마트폰 화면은 스스로 빛을 내는 광원이라 그 빛이 바로 눈에 들어와요.", 1: obj === "달" ? "맞아요. 달은 스스로 빛을 내지 못해요. 태양 빛이 달에서 반사되어 눈에 들어와 달을 볼 수 있어요." : `맞아요. ${obj}은(는) 스스로 빛을 내지 못해서 광원의 빛을 반사해요.`, 3: "맞아요. 책에서 반사된 빛이 안경에서 굴절된 뒤 눈에 들어와요." })[a] : "다시 생각해 보세요. 우리 눈은 빛을 내지 않아요. 스스로 빛을 내는 것(광원)이 무엇인지 찾아보세요.")); };
    left.append(pickRow(SC.map((x, k) => [k, x[0].replace(" 보기", "")]), 0, v => { s = v; say(); }));
    side(box, left, info); say();
  },

  /* 3-2 사고력: 교실 뒤 거울(평면거울)로 무엇이 보일까? (빛의 반사 법칙, 위에서 내려다본 모습) */
  canisee(box, task) {
    const M = [200, 380], MY = 40, E = [440, 240], OB = [["시계", 150, 180, "#7a5cff"], ["화분", 300, 200, "#2fa84f"], ["짝꿍", 560, 150, "#e0366b"], ["축구공", 40, 120, "#232046"], ["강아지 인형", 70, 262, "#c8955a"]];
    let k = -1; const ans = {}; const info = note(), left = h("div");
    const hit = ([, x, y]) => { const iy = 2 * MY - y, t = (E[1] - MY) / (E[1] - iy); return E[0] + (x - E[0]) * t; };
    const vis = o => { const x = hit(o); return x >= M[0] && x <= M[1]; };
    stage(left, 600, 300, c => {
      c.fillStyle = "#f6f2ea"; c.fillRect(0, 0, 600, 300); rr(c, 0, 0, 600, MY - 4, 0, "#dcd6c8"); ln(c, [[M[0], MY], [M[1], MY]], "#7cc0ff", 8); T(c, "교실 뒤 거울", (M[0] + M[1]) / 2, 18, 14, INK);
      OB.forEach(([n, x, y, col], j) => { dot(c, x, y, 14, col, j === k ? RD : "#fff", j === k ? 4 : 2); T(c, n, x, y + 26, 12, INK); });
      dot(c, E[0], E[1], 16, "#ffd8bd", INK, 2); T(c, "나", E[0], E[1] + 28, 13); ln(c, [[E[0] - 6, E[1] - 16], [E[0] - 6, E[1] - 22]], INK, 2); ln(c, [[E[0] + 6, E[1] - 16], [E[0] + 6, E[1] - 22]], INK, 2);
      if (k < 0 || ans[k] === undefined) return; const o = OB[k], x = hit(o), v = vis(o);
      if (v) { ln(c, [[o[1], o[2]], [x, MY]], OK, 3); arrow(c, x, MY, E[0], E[1] - 18, OK, 3); ln(c, [[x, MY], [x, MY + 60]], SUB, 1.5, [4, 4]); T(c, "법선", x + 4, MY + 64, 11, SUB, "left", 400); }
      else { ln(c, [[E[0], E[1]], [x, MY]], RD, 2, [6, 5]); dot(c, x, MY, 6, RD); T(c, "거울 밖", x, MY + 16, 12, RD); }
    });
    const say = () => { info.innerHTML = k < 0 ? `<b class="t">물건을 골라 보세요</b><p>나는 교실 오른쪽 아래에 서서 교실 뒤 거울을 보고 있어요. 거울에 비친 모습으로 어떤 물건이 보일지 예상해 보세요.</p>` : `<b class="t">${OB[k][0]}이(가) 거울로 보일까?</b>`;
      if (k < 0) return; info.append(ctl(...["보인다", "안 보인다"].map((x, j) => bin(x, ans[k] === j, () => { ans[k] = j; const right = (j === 0) === vis(OB[k]); if (right && vis(OB[k])) task("see"); if (right && !vis(OB[k])) task("nosee"); say(); }))));
      if (ans[k] !== undefined) { const right = (ans[k] === 0) === vis(OB[k]); info.append(h("p", { class: right ? "" : "hint" }, (right ? "맞아요. " : "예상과 달라요. ") + (vis(OB[k]) ? "물건에서 나온 빛이 거울에서 입사각과 같은 반사각으로 반사되어 내 눈에 들어와요." : "입사각과 반사각이 같도록 빛이 반사되려면 거울 바깥쪽에서 반사되어야 해요. 거울이 없는 곳에서는 반사되지 않으니 보이지 않아요."))); } };
    left.append(pickRow(OB.map((o, j) => [j, o[0]]), -1, v => { k = v; say(); }));
    side(box, left, info); say();
  },

  /* 3-3 해 보기: 생활 속 거울과 렌즈로 내 얼굴 보기 (상의 특징과 쓰임새) */
  selfie(box, task) {
    const IT = [["손거울", "평면거울", 1, 1, "물체와 크기가 같은 상", "내 모습을 그대로 볼 때 (세면대 거울, 무용실 거울)"], ["자전거 손목 거울", "볼록 거울", .5, 2, "작고 바로 선 상, 넓은 범위가 보임", "넓은 범위를 볼 때 (도로 안전 거울, 자동차 측면 거울)"], ["화장용 확대 거울", "오목 거울", 1.7, .7, "가까이 대면 크고 바로 선 상", "물체를 크게 볼 때 (치과용 거울)"], ["루페 (확대경)", "볼록 렌즈", 1.7, .7, "가까이 대면 크고 바로 선 상", "물체를 크게 볼 때 (현미경, 돋보기)"], ["근시용 안경", "오목 렌즈", .7, 1.3, "작고 바로 선 상", "멀리 있는 물체를 선명하게 볼 때"]];
    let k = 0; const seen = new Set([0]); const info = note(), left = h("div");
    stage(left, 600, 260, c => {
      const [n, ty, sc, wide] = IT[k]; c.fillStyle = "#eef4ff"; c.fillRect(0, 0, 600, 260);
      /* 왼쪽: 단면 모양 */ T(c, "옆에서 본 모양", 110, 22, 13, SUB); const X = 110, Y = 130;
      if (ty === "평면거울") rr(c, X - 4, Y - 70, 8, 140, 2, "#9ac7ec", INK, 2);
      if (ty === "볼록 거울") { c.beginPath(); c.arc(X + 120, Y, 130, Math.PI - .6, Math.PI + .6); c.strokeStyle = BL; c.lineWidth = 8; c.stroke(); }
      if (ty === "오목 거울") { c.beginPath(); c.arc(X - 120, Y, 130, -.6, .6); c.strokeStyle = BL; c.lineWidth = 8; c.stroke(); }
      if (ty === "볼록 렌즈") { c.beginPath(); c.ellipse(X, Y, 18, 70, 0, 0, 7); c.fillStyle = "rgba(140,190,255,.5)"; c.fill(); c.strokeStyle = BL; c.lineWidth = 2; c.stroke(); }
      if (ty === "오목 렌즈") poly(c, [[X - 22, Y - 70], [X + 22, Y - 70], [X + 6, Y], [X + 22, Y + 70], [X - 22, Y + 70], [X - 6, Y]], "rgba(140,190,255,.5)", BL);
      T(c, ty, X, 236, 16, BL);
      /* 오른쪽: 보이는 모습 */ c.save(); c.beginPath(); c.arc(410, 130, 110, 0, 7); c.clip(); c.fillStyle = "#fff8ec"; c.fillRect(300, 20, 220, 220);
      for (let j = -3; j <= 3; j++) { const x = 410 + j * 60 / wide; rr(c, x - 8, 130 - 70 / wide, 16, 140 / wide, 3, j % 2 ? "#cfe3ff" : "#ffe9a8"); }
      face(c, 410, 130, sc, sc); c.restore(); dot(c, 410, 130, 110, null, INK, 5); T(c, n + "로 본 내 얼굴", 410, 252, 13);
    });
    const say = () => { const [n, ty, , , im, use] = IT[k]; info.innerHTML = `<b class="t">${n} → ${ty}</b><table class="mt"><tr><th>생기는 상</th><td>${im}</td></tr><tr><th>쓰임새</th><td>${use}</td></tr></table><p class="hint">거울과 렌즈는 면의 모양에 따라 상이 다르게 생기고, 그 특징에 맞게 쓰여요.</p>`; };
    left.append(pickRow(IT.map((x, j) => [j, x[0]]), 0, v => { k = v; seen.add(v); if (v === 1) task("wide"); if (v === 2 || v === 3) task("big"); if (seen.size === 5) task("all"); say(); }));
    side(box, left, info); say();
  },

  /* 3-4 숟가락 거울과 물컵 렌즈: 거리에 따라 상이 어떻게 변할까? (정성적으로만) */
  spoon(box, task) {
    const MD = [["in", "숟가락 안쪽 (오목 거울)"], ["out", "숟가락 바깥쪽 (볼록 거울)"], ["cup", "물이 든 둥근 컵 (볼록 렌즈)"]];
    let m = "in", d = 1; const info = note(), left = h("div");
    const look = () => { if (m === "out") return [1, .7 - d * .05]; if (d <= 3) return [1, 1.3 + (3 - d) * .15]; if (d < 4) return [0, 0]; return [-1, Math.max(.35, 1.6 - (d - 4) * .2)]; };
    stage(left, 600, 270, c => {
      c.fillStyle = "#f7f8fc"; c.fillRect(0, 0, 600, 270); const [dir, sc] = look();
      if (m === "cup") { rr(c, 230, 40, 140, 200, 20, "rgba(140,190,255,.35)", BL, 3); T(c, "물컵", 300, 30, 14, BL); rr(c, 390 + d * 8, 90, 120, 80, 6, "#fff", INK, 2); T(c, "→ 학교", 450 + d * 8, 130, 16); T(c, "종이 (컵 뒤쪽)", 450 + d * 8, 186, 12, SUB);
        c.save(); c.beginPath(); c.rect(234, 44, 132, 192); c.clip(); if (dir) { c.translate(300, 140); c.scale(dir * sc, sc); T(c, "→ 학교", 0, 0, 22); } else T(c, "흐릿해요", 300, 140, 16, SUB); c.restore(); }
      else { c.beginPath(); c.ellipse(170, 130, 70, 100, 0, 0, 7); c.fillStyle = m === "in" ? "#d7dde8" : "#e8ecf3"; c.fill(); c.strokeStyle = "#8a8fa3"; c.lineWidth = 4; c.stroke(); rr(c, 160, 230, 20, 40, 6, "#8a8fa3");
        c.save(); c.beginPath(); c.ellipse(170, 130, 66, 96, 0, 0, 7); c.clip(); if (dir) face(c, 170, 130, sc * .9, dir * sc * .9); else T(c, "흐릿해요", 170, 130, 15, SUB); c.restore();
        face(c, 330 + d * 22, 130, .8, .8); T(c, "나", 330 + d * 22, 186, 13); }
      T(c, `거리: ${d <= 2 ? "아주 가까이" : d <= 4 ? "조금 떨어져서" : "멀리"}`, 300, 262, 13, SUB);
    });
    const say = () => { const [dir] = look(); info.innerHTML = `<b class="t">${MD.find(x => x[0] === m)[1]}</b><p>${dir === 0 ? "이 거리에서는 상이 흐릿해서 잘 보이지 않아요. 조금 더 움직여 보세요." : dir > 0 ? (m === "out" ? "항상 <b>작고 바로 선</b> 상이 보여요. 멀어질수록 더 작아져요." : "가까이 있을 때 <b>크고 바로 선</b> 상이 보여요.") : (m === "cup" ? "멀어지니 화살표 방향이 <b>반대로(거꾸로)</b> 보여요. 둥근 물컵이 볼록 렌즈처럼 작용해요." : "멀어지니 <b>거꾸로 선</b> 상이 보여요. 더 멀어질수록 작아져요.")}</p><p class="hint">오목 거울·볼록 렌즈: 가까우면 크고 바로 선 상, 멀어지면 어느 순간 거꾸로 선 상 / 볼록 거울·오목 렌즈: 항상 작고 바로 선 상</p>`;
      if (m === "in" && dir < 0) task("inner"); if (m === "out") task("outer"); if (m === "cup" && dir < 0) task("cup"); };
    left.append(pickRow(MD, "in", v => { m = v; say(); }), range("가까이 ↔ 멀리", 1, 9, 1, 1, "", v => { d = v; say(); }));
    side(box, left, info); say();
  },

  /* 3-5 탐구 정리: 확대한 화소를 보고 무슨 색인지 맞히기 (다른 모둠이 올린 사진 추리하기) */
  pixel(box, task) {
    const NM = { R: "빨간색", G: "초록색", B: "파란색", RG: "노란색", GB: "청록색", RB: "자홍색", RGB: "흰색" }, Q = ["RG", "GB", "RB", "RGB", "G"];
    let q = 0, pick = ""; const ok = new Set(); const info = note(), left = h("div");
    const mix = k => `rgb(${k.includes("R") ? 255 : 0},${k.includes("G") ? 255 : 0},${k.includes("B") ? 255 : 0})`;
    stage(left, 600, 260, c => {
      const k = Q[q]; c.fillStyle = "#0d0d14"; c.fillRect(0, 0, 600, 260); T(c, `사진 ${q + 1}: 현미경 렌즈로 확대한 화면`, 170, 18, 13, "#fff");
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) ["R", "G", "B"].forEach((ch, z) => { const x = 30 + i * 72 + z * 22, y = 40 + j * 70, on = k.includes(ch); rr(c, x, y, 18, 56, 4, on ? { R: "#ff2a2a", G: "#22ff44", B: "#2a5cff" }[ch] : "#222", "#444", 1); if (i === 0 && j === 0) T(c, ch, x + 9, y + 66, 11, on ? "#fff" : "#666"); });
      if (pick) { T(c, "멀리서 보면", 470, 40, 14, "#fff"); rr(c, 400, 60, 140, 140, 14, mix(k), "#fff", 2); T(c, NM[k], 470, 222, 16, "#fff"); }
    });
    const say = () => { const k = Q[q]; info.innerHTML = `<b class="t">이 부분은 무슨 색일까?</b><p>켜진 화소: <b>${k.split("").map(x => NM[x]).join(" + ")}</b></p>`;
      info.append(ctl(...["빨간색", "초록색", "파란색", "노란색", "청록색", "자홍색", "흰색"].map(n => bin(n, pick === n, () => { pick = n; if (n === NM[k]) { ok.add(q); if (ok.size >= 3) task("three"); if (ok.size === Q.length) task("all"); } say(); }))));
      if (pick) info.append(h("p", { class: pick === NM[k] ? "" : "hint" }, pick === NM[k] ? `맞아요. ${k.length > 1 ? "서로 다른 색의 빛이 합쳐져 다른 색으로 보여요 (빛의 합성)." : "한 종류의 화소로만 표현되는 색이에요."}` : "켜진 화소의 빛을 합하면 어떤 색으로 보일지 생각해 보세요."), ctl(btn("다음 사진 ▶", () => { q = (q + 1) % Q.length; pick = ""; say(); }, "tg pri"))); };
    side(box, left, info); say();
  },

  /* 3-5 더 알아보기: 그림 편집 앱처럼 빨강·초록·파랑 밝기(0~255)를 조절해 색 만들기, 시력 보호 기능 */
  rgbapp(box, task) {
    const V = { R: 255, G: 0, B: 0 }; let eyeOn = false; const info = note(), left = h("div");
    const TG = [["노란색", 255, 255, 0, "yellow"], ["청록색", 0, 255, 255, "cyan"], ["흰색", 255, 255, 255, "white"], ["검은색", 0, 0, 0, "black"]];
    const cur = () => [V.R, V.G, eyeOn ? Math.round(V.B * .4) : V.B];
    stage(left, 560, 220, c => {
      const [r, g, b] = cur(); c.fillStyle = "#f4f6ff"; c.fillRect(0, 0, 560, 220); rr(c, 60, 30, 200, 330 - 170, 20, "#232046"); rr(c, 72, 42, 176, 136, 12, `rgb(${r},${g},${b})`); T(c, eyeOn ? "시력 보호 기능 켬" : "스마트폰 화면", 160, 200, 13, SUB);
      ["R", "G", "B"].forEach((ch, z) => { const v = cur()[z]; rr(c, 320 + z * 70, 170 - v / 255 * 130, 40, v / 255 * 130 + 2, 6, { R: "#ff2a2a", G: "#22c444", B: "#2a5cff" }[ch]); T(c, `${ch} ${v}`, 340 + z * 70, 190, 13, INK); });
    });
    const check = () => { const [r, g, b] = cur(); TG.forEach(([, R, G, B, id]) => { if (!eyeOn && Math.abs(r - R) < 30 && Math.abs(g - G) < 30 && Math.abs(b - B) < 30) { if (id === "yellow" || id === "cyan") task("mix"); if (id === "black") task("black"); } }); };
    const say = () => { const [r, g, b] = cur(); const hit = TG.find(([, R, G, B]) => Math.abs(r - R) < 30 && Math.abs(g - G) < 30 && Math.abs(b - B) < 30);
      info.innerHTML = `<b class="t">${hit ? hit[0] + "을(를) 만들었어요!" : "목표 색을 만들어 보세요"}</b><p>목표: 노란색, 청록색, 흰색, 검은색</p>${hit && hit[0] === "검은색" ? "<p>세 빛을 모두 끄면 나오는 빛이 없어서 <b>검게</b> 보여요.</p>" : ""}${eyeOn ? "<p>파란색 화소의 밝기가 줄어 흰 화면이 <b>노란빛</b>을 띠어요. 빨간색과 초록색 빛이 상대적으로 많아지기 때문이에요. (교과서 108쪽 사고력)</p>" : ""}<p class="hint">그림 편집 앱에서는 빨간색(R), 초록색(G), 파란색(B)의 밝기를 0부터 255까지 조절해 여러 가지 색을 만들어요.</p>`; };
    const mk = ch => range(ch === "R" ? "빨강 R" : ch === "G" ? "초록 G" : "파랑 B", 0, 255, 15, V[ch], "", v => { V[ch] = v; check(); say(); });
    left.append(ctl(mk("R")), ctl(mk("G")), ctl(mk("B")), ctl(btn("시력 보호 기능 켜기/끄기", () => { eyeOn = !eyeOn; if (eyeOn && V.R > 220 && V.G > 220 && V.B > 220) task("eye"); say(); })));
    side(box, left, info); say();
  },

  /* 3-6 파동이 지나가도 매질은 제자리에서 진동: 파도타기 응원과 물 위의 공 */
  stadium(box, task) {
    let mode = "fan", t = -1, ans = -1, trace = []; const info = note(), left = h("div"), ME = 9;
    stage(left, 600, 260, (c, dt, tm) => {
      if (t >= 0) { t += dt; if (t > 4.2) { t = -1; task("go"); say(); } }
      const X = t >= 0 ? -40 + t * 170 : -999;
      if (mode === "fan") { c.fillStyle = "#cfe3ff"; c.fillRect(0, 0, 600, 260); rr(c, 0, 190, 600, 70, 0, "#8a6a4a");
        for (let j = 0; j < 18; j++) { const x = 25 + j * 32, up = Math.exp(-((x - X) ** 2) / 1200) * 50, y = 170 - up; rr(c, x - 10, y - 10, 20, 40 + up * .2, 6, j === ME ? RD : ["#2265c9", "#e0a800", "#2fa84f"][j % 3]); dot(c, x, y - 18, 10, "#ffd8bd"); if (j === ME) T(c, "나", x, 230, 14, "#fff"); }
        if (t >= 0) arrow(c, 200, 30, 400, 30, RD, 4); T(c, "파도의 진행 방향", 300, 50, 13, RD);
      } else { c.fillStyle = "#eaf4ff"; c.fillRect(0, 0, 600, 260); const P = []; for (let x = 0; x <= 600; x += 6) P.push([x, 150 - (t >= 0 ? Math.sin((x - t * 140) / 40) * 22 * Math.min(1, t) : 0)]); P.push([600, 260], [0, 260]); poly(c, P, "rgba(90,169,230,.6)");
        const by = 150 - (t >= 0 ? Math.sin((300 - t * 140) / 40) * 22 * Math.min(1, t) : 0); dot(c, 300, by - 12, 14, "#fff", INK, 2); T(c, "스타이로폼 공", 300, by - 40, 13); if (t >= 0) arrow(c, 380, 40, 560, 40, RD, 4); }
    });
    const say = () => { info.innerHTML = `<b class="t">${mode === "fan" ? "파도타기 응원" : "물 위에 뜬 공"}</b><p>${t < 0 && ans < 0 ? "‘시작’을 누르고 <b>" + (mode === "fan" ? "빨간 옷의 나" : "공") + "</b>가 어떻게 움직이는지 잘 보세요." : ""}</p>`;
      info.append(h("p", {}, h("b", {}, `파동이 지나갈 때 ${mode === "fan" ? "나" : "공"}는 어떻게 움직였을까?`)), ctl(...["파도를 따라 옆으로 이동했다", "제자리에서 위아래로 움직였다"].map((x, j) => bin(x, ans === j, () => { ans = j; if (j === 1) task("ans"); say(); }))));
      if (ans >= 0) info.append(h("p", { class: ans ? "" : "hint" }, ans ? "맞아요. 응원하는 사람(매질)은 제자리에서 일어섰다 앉을 뿐이지만, ‘파도’는 옆으로 전달돼요. 파동이 전달될 때 매질은 제자리에서 진동만 하고 진행 방향으로 이동하지 않아요." : "다시 보세요. 내 자리는 그대로인 채 일어섰다 앉기만 했어요.")); };
    left.append(pickRow([["fan", "파도타기 응원"], ["ball", "물 위의 공"]], "fan", v => { mode = v; t = -1; ans = -1; say(); }), ctl(btn("시작", () => { if (t < 0) t = 0; }, "tg pri")));
    side(box, left, info); say();
  },

  /* 3-7 소리 분석 앱: 두 소리의 파동을 비교해 무엇이 다른지 찾기 (블록 질문: 비슷한 소리 구별하기) */
  analyzer(box, task) {
    const S = [["속삭이는 말", "크게 외치는 말", [.3, 3, 0], [1, 3, 0], 0, "소리의 세기가 달라요. 큰 소리가 작은 소리보다 진폭이 커요."], ["모기 소리", "벌 소리", [.5, 7, 0], [.5, 3, 0], 1, "소리의 높낮이가 달라요. 높은 모기 소리가 진동수가 크고 파장이 짧아요."], ["피아노의 ‘도’", "리코더의 ‘도’ (같은 세기)", [.7, 3, 1], [.7, 3, 2], 2, "진폭과 진동수는 같지만 파형이 달라요. 그래서 악기 소리를 구별할 수 있어요."], ["휴대폰 음량 2칸", "휴대폰 음량 8칸", [.25, 4, 0], [.9, 4, 0], 0, "음량을 키우면 진폭이 커져요."], ["칼림바 긴 막대", "칼림바 짧은 막대", [.6, 2, 1], [.6, 5, 1], 1, "짧은 막대를 튕기면 높은 소리가 나요. 진동수가 커요."], ["친구 A의 ‘아’", "친구 B의 ‘아’ (같은 높이·크기)", [.7, 3, 3], [.7, 3, 1], 2, "사람마다 목소리가 다른 까닭은 파형이 다르기 때문이에요."]];
    const PR = ["진폭", "진동수", "파형"]; let i = 0, pick = -1; const ok = new Set(); const info = note(), left = h("div");
    const wave = (c, y0, [a, f, sh], col) => { const P = []; for (let x = 0; x <= 520; x += 2) { const p = x / 520 * f * 2 * Math.PI; const v = sh === 1 ? Math.sin(p) + .5 * Math.sin(2 * p) + .3 * Math.sin(3 * p) : sh === 2 ? Math.sin(p) + .15 * Math.sin(3 * p) : sh === 3 ? Math.sin(p) + .6 * Math.sin(4 * p) : Math.sin(p); P.push([40 + x, y0 - v * a * 38 / (sh ? 1.5 : 1)]); } ln(c, [[40, y0], [560, y0]], "#cfcbe6", 1); ln(c, P, col, 3); };
    stage(left, 600, 270, c => { const [A, B2, a, b] = S[i]; c.fillStyle = "#101426"; c.fillRect(0, 0, 600, 270); T(c, "A " + A, 40, 18, 13, "#9ad1ff", "left"); wave(c, 75, a, "#7cf09a"); T(c, "B " + B2, 40, 148, 13, "#9ad1ff", "left"); wave(c, 205, b, "#ffd23f"); T(c, "시간 →", 560, 260, 11, "#9aa0b5", "right", 400); });
    const say = () => { const s = S[i]; info.innerHTML = `<b class="t">사례 ${i + 1}. ${s[0]} vs ${s[1]}</b><p>소리 분석 앱에 나타난 두 소리의 파동이에요. 무엇이 가장 다른가요?</p>`;
      info.append(ctl(...PR.map((x, j) => bin(x, pick === j, () => { pick = j; if (j === s[4]) { ok.add(i); if (ok.size >= 3) task("three"); if (ok.size === S.length) task("all"); } say(); }))));
      if (pick >= 0) info.append(h("p", { class: pick === s[4] ? "" : "hint" }, pick === s[4] ? "맞아요. " + s[5] : "다시 보세요. 높이(진폭), 촘촘한 정도(진동수), 모양(파형) 중 무엇이 다른가요?"), ctl(btn("다음 사례 ▶", () => { i = (i + 1) % S.length; pick = -1; say(); }, "tg pri"))); };
    side(box, left, info); say();
  }
};
