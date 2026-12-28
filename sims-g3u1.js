/* 3학년 1단원 화학 반응의 규칙성 움직이는 모형 (2026-12-06).
   2022 개정 교육과정 [9과16-01]~[9과16-06]과 비상교육 중학교 과학 3 차례(1단원 8개 소단원)에 맞추어
   학생들에게 친숙한 소재(달고나, 발포 비타민, 수소 자동차, 캠핑 장작, 손난로, 체육대회 냉각 컵)로 만들었다.
   - 열에너지 출입은 ‘열에너지를 방출하는 반응 / 흡수하는 반응’으로 쓰고 발열·흡열이라는 용어는 쓰지 않는다.
   - 냉각 장치에는 질산 암모늄의 용해(물리 변화) 대신 탄산수소 나트륨과 시트르산의 반응(화학 반응)을 쓴다.
   - 기체 반응은 ‘같은 온도와 압력에서 같은 부피 속 분자 수가 같다’는 모형으로만 설명하고 법칙 이름은 붙이지 않는다.
   각 함수는 box 안에 모형을 만들고, task(이름)을 부르면 할 일 하나를 해낸 것으로 친다 */
import { h } from "./fb.js";
import { stage, T, rr, ln, arrow, range, INK } from "./sims.js";
const SUB = "#58547a", OK = "#0b6b33", RD = "#d93a47", BL = "#2265c9";
const dot = (c, x, y, r, f, s, lw = 2) => { c.beginPath(); c.arc(x, y, r, 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
const side = (box, left, right) => box.append(h("div", { class: "side" }, left, right));
const note = () => h("div", { class: "why", "aria-live": "polite" });
const btn = (t, f, cls = "tg") => h("button", { type: "button", class: cls, onclick: f }, t);
const ctl = (...a) => h("div", { class: "controls" }, ...a);
const bin = (t, on, f) => btn(t, f, "bin" + (on ? " on" : ""));
const pickRow = (items, on, f) => { const row = ctl(); items.forEach(([v, t]) => row.append(bin(t, v === on, e => { [...row.children].forEach(b => b.classList.toggle("on", b === e.currentTarget)); f(v); }))); return row; };
const vis = (el, v) => { el.style.display = v ? "" : "none"; }; // hidden 속성은 .controls의 display:flex에 덮여서 직접 숨긴다
const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;

/* ---------- 원자와 분자 그리기 ---------- */
const AT = { H: ["#ffffff", 8], O: ["#e85d5d", 12], C: ["#4a4a55", 12], N: ["#4a78d6", 12], Cl: ["#5cc46a", 13], Mg: ["#b9bccb", 13], Cu: ["#d9822b", 13], Fe: ["#9b6a4a", 13] };
function atom(c, x, y, el, k = 1) { const [col, r] = AT[el]; dot(c, x, y, r * k, col, INK, 1.5); const lab = c.lab, tz = c.tz; if (lab) c.lab = c.tz = null; /* 휴대폰: 원자 기호는 공 크기에 맞춘다 */ T(c, el, x, y + .5, (el.length > 1 ? 8.5 : 10) * k, el === "C" ? "#fff" : INK); if (lab) { c.lab = lab; c.tz = tz; } }
/* 분자 속 원자의 상대 위치 */
const MOL = {
  H2: [["H", -7, 0], ["H", 7, 0]], O2: [["O", -10, 0], ["O", 10, 0]], N2: [["N", -10, 0], ["N", 10, 0]], Cl2: [["Cl", -11, 0], ["Cl", 11, 0]],
  H2O: [["O", 0, -2], ["H", -13, 8], ["H", 13, 8]], CO2: [["O", -20, 0], ["C", 0, 0], ["O", 20, 0]], NH3: [["N", 0, -4], ["H", -16, 9], ["H", 16, 9], ["H", 0, 18]],
  CH4: [["C", 0, 0], ["H", -16, -11], ["H", 16, -11], ["H", -16, 11], ["H", 16, 11]], HCl: [["H", -9, 0], ["Cl", 8, 0]], H2O2: [["O", -9, 0], ["O", 9, 0], ["H", -20, -9], ["H", 20, 9]],
  Mg: [["Mg", 0, 0]], MgO: [["Mg", -10, 0], ["O", 11, 0]], C: [["C", 0, 0]]
};
const SUBS = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉" };
const F = f => f.replace(/(\d)/g, d => SUBS[d]);
const COMP = f => { const o = {}; (MOL[f] || []).forEach(([e]) => { o[e] = (o[e] || 0) + 1; }); return o; };
function mol(c, f, x, y, k = 1) { const a = MOL[f]; if (a.length > 1) { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); a.forEach(([, dx, dy], i) => { if (i) { const [, x0, y0] = a[f === "CO2" || f === "H2O2" ? i - 1 : 0]; c.moveTo(x + x0 * k, y + y0 * k); c.lineTo(x + dx * k, y + dy * k); } }); c.stroke(); } a.slice().sort((p, q) => (p[0] === "H") - (q[0] === "H")).reverse().forEach(([e, dx, dy]) => atom(c, x + dx * k, y + dy * k, e, k)); }

export const SIMS_G3U1 = {
  /* 1-1 달고나 부엌: 설탕에 일어나는 네 가지 변화를 물리 변화·화학 변화로 판정 */
  dalgona(box, task) {
    const SC = {
      dissolve: { n: "설탕을 물에 녹이기", a: 0, why: "설탕 분자가 물 분자 사이로 퍼졌을 뿐, 분자는 그대로예요. 물을 증발시키면 다시 설탕을 얻을 수 있고 단맛도 그대로예요." },
      melt: { n: "약한 불로 설탕 녹이기", a: 0, why: "고체 설탕이 액체가 되었을 뿐 설탕 분자는 그대로예요. 식으면 다시 굳고 단맛도 그대로예요." },
      brown: { n: "더 가열해 갈색으로 만들기", a: 1, why: "설탕 분자가 분해되어 원자의 배열이 바뀐 <b>새로운 물질</b>이 생겼어요. 색이 갈색이 되고 쌉싸름한 맛과 냄새가 나요." },
      soda: { n: "소다를 넣어 부풀리기", a: 1, why: "소다(탄산수소 나트륨)가 열을 받아 분해되며 <b>이산화 탄소 기체</b>가 새로 생겨 달고나가 부풀어요." }
    };
    let cur = null, t = 0, judged = {}, msg = ""; const info = note(), left = h("div");
    stage(left, 600, 280, (c, dt, tt) => {
      c.fillStyle = "#fff8ee"; c.fillRect(0, 0, 600, 280); t = Math.min(1, t + dt * .45); const k = ease(t);
      T(c, "부엌", 150, 18, 14, SUB); T(c, "입자 확대", 450, 18, 14, SUB);
      dot(c, 450, 148, 118, "#fff", "#c9c4dd", 2);
      if (!cur) { /* 설탕 결정 */ rr(c, 90, 150, 120, 70, 10, "#e8eef9", INK, 2); for (let i = 0; i < 18; i++) rr(c, 100 + (i % 6) * 17, 160 + Math.floor(i / 6) * 17, 12, 12, 2, "#fff", "#9aa", 1); T(c, "설탕 결정", 150, 236, 15);
        for (let i = 0; i < 9; i++) hexa(c, 400 + (i % 3) * 50, 100 + Math.floor(i / 3) * 48, 16, "#fff3c4"); T(c, "설탕 분자", 450, 250, 13, SUB); return; }
      if (cur === "dissolve") {
        rr(c, 85, 90, 130, 140, 10, "#dff0ff", INK, 2); for (let i = 0; i < 12; i++) { const s = 1 - k; if (s > 0) rr(c, 120 + (i % 4) * 16, 205 - Math.floor(i / 4) * 12 + k * 10, 11 * s, 11 * s, 2, "#fff", "#99a", 1); }
        T(c, k < 1 ? "녹는 중…" : "투명한 설탕물", 150, 250, 15);
        for (let i = 0; i < 26; i++) { const a = i * 2.39, r = 20 + (i * 37 % 90); dot(c, 450 + Math.cos(a + tt * .3) * r, 148 + Math.sin(a + tt * .3) * r * .9, 5, "#9fd0ff"); }
        for (let i = 0; i < 6; i++) { const x0 = 420 + (i % 3) * 30, y0 = 130 + Math.floor(i / 3) * 30, a = i * 1.7 + tt * .4, x1 = 450 + Math.cos(a) * (40 + i * 10), y1 = 148 + Math.sin(a) * (34 + i * 8); hexa(c, mix(x0, x1, k), mix(y0, y1, k), 13, "#fff3c4"); }
      } else if (cur === "melt" || cur === "brown") {
        ladle(c, 150, 170, cur === "melt" ? `rgba(255,${Math.round(250 - 10 * k)},${Math.round(235 - 40 * k)},1)` : `rgb(${Math.round(250 - 80 * k)},${Math.round(230 - 120 * k)},${Math.round(190 - 160 * k)})`);
        flame(c, 150, 232, tt);
        if (cur === "brown") { for (let i = 0; i < 3; i++) { const y = 140 - ((tt * 30 + i * 18) % 60); c.globalAlpha = .5 * k; ln(c, [[130 + i * 20, y + 20], [134 + i * 20, y + 10], [128 + i * 20, y]], "#a99", 3); c.globalAlpha = 1; } }
        T(c, cur === "melt" ? "투명한 액체 설탕" : "갈색 달고나 (쌉싸름한 냄새)", 150, 262, 14);
        if (cur === "melt") for (let i = 0; i < 9; i++) { const j = Math.sin(tt * 3 + i) * 6 * k; hexa(c, 400 + (i % 3) * 50 + j, 100 + Math.floor(i / 3) * 48 + Math.cos(tt * 2.6 + i) * 6 * k, 15, "#fff3c4"); }
        else { for (let i = 0; i < 6; i++) { const x0 = 400 + (i % 3) * 50, y0 = 110 + Math.floor(i / 3) * 60; if (k < .5) hexa(c, x0, y0, 15, "#fff3c4"); else penta(c, x0 + Math.sin(tt + i) * 4, y0, 15, "#a0642c"); }
          if (k > .5) for (let i = 0; i < 4; i++) { const y = 230 - ((tt * 40 + i * 30) % 130); mol(c, "H2O", 380 + i * 45, y, .8); }
          T(c, k > .5 ? "새로운 분자 + 수증기" : "", 450, 250, 13, RD); }
      } else if (cur === "soda") {
        ladle(c, 150, 170, "#b07a3c", 1 + .35 * k); flame(c, 150, 232, tt);
        for (let i = 0; i < 10; i++) { const a = i * .6; dot(c, 150 + Math.cos(a) * 34 * k, 165 - Math.abs(Math.sin(a)) * 18 * k, 4 + (i % 3), "#fff8", "#7a4c14", 1); }
        T(c, "부풀어 오른 달고나", 150, 262, 14);
        for (let i = 0; i < 5; i++) { const x = 395 + i * 28, y = mix(200, 80 + (i % 2) * 30, k) - (k >= 1 ? Math.sin(tt * 2 + i) * 6 : 0); mol(c, "CO2", x, y, .8); }
        hexa(c, 420, 215, 12, "#ffe9b0"); hexa(c, 480, 215, 12, "#ffe9b0"); T(c, k > .3 ? "이산화 탄소 기체가 새로 생김" : "", 450, 250, 13, RD);
      }
    });
    function hexa(c, x, y, r, f) { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fillStyle = f; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(); }
    function penta(c, x, y, r, f) { c.beginPath(); for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 - Math.PI / 2; c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fillStyle = f; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(); }
    function ladle(c, x, y, col, puff = 1) { ln(c, [[x + 60, y - 6], [x + 130, y - 40]], "#8a8f99", 8); c.beginPath(); c.ellipse(x, y, 62, 34, 0, 0, Math.PI); c.fillStyle = "#c9ced8"; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.beginPath(); c.ellipse(x, y, 56, 10 * puff, 0, 0, 7); c.fillStyle = col; c.fill(); if (puff > 1) { c.beginPath(); c.ellipse(x, y - 4 * (puff - 1) * 30 / 10, 52, 16 * (puff - .6), 0, Math.PI, 0); c.fillStyle = col; c.fill(); } }
    function flame(c, x, y, tt) { const f = 1 + Math.sin(tt * 12) * .08; c.beginPath(); c.moveTo(x - 16, y); c.quadraticCurveTo(x - 10, y - 26 * f, x, y - 34 * f); c.quadraticCurveTo(x + 10, y - 26 * f, x + 16, y); c.closePath(); c.fillStyle = "#4f8dff"; c.fill(); }
    const judge = h("div"), list = ctl();
    const say = () => { info.innerHTML = cur ? `<b class="t">${SC[cur].n}</b><p>이 변화는 물리 변화일까, 화학 변화일까? 왼쪽 그림의 입자 확대 모습을 보고 판정해 보세요.</p>${msg}` : `<b class="t">달고나 부엌</b><p>설탕에 일어나는 변화를 하나씩 골라 관찰해 보세요. 오른쪽 원은 입자를 크게 확대한 모습이에요.</p>${msg}`; vis(judge, !(!cur)); draw(); };
    const draw = () => { list.textContent = ""; Object.entries(SC).forEach(([k, s]) => list.append(bin((judged[k] ? "✓ " : "") + s.n, k === cur, () => { cur = k; t = 0; msg = ""; say(); }))); };
    judge.append(ctl(...["물리 변화", "화학 변화"].map((n, i) => btn(n, () => { if (!cur) return; const ok = SC[cur].a === i; msg = `<p class="${ok ? "" : "hint"}">${ok ? "⭕ 맞아요! " : "❌ 다시 생각해 보세요. "}${ok ? SC[cur].why : "분자가 그대로인지, 새로운 분자가 생겼는지 입자 확대 모습을 다시 보세요."}</p>`; if (ok) { judged[cur] = 1; task(i ? "chem" : "phys"); if (Object.keys(judged).length === 4) task("all"); } say(); }, "tg pri"))));
    left.append(list, judge); side(box, left, info); say();
  },

  /* 1-1 입자로 들여다보기: 물이 끓을 때와 물이 분해될 때 */
  g3particles(box, task) {
    const N = 6, W0 = [...Array(N)].map((_, i) => ({ x: 110 + (i % 3) * 70, y: 120 + Math.floor(i / 3) * 70 }));
    let mode = null, t = 0, seen = new Set(), msg = ""; const info = note(), left = h("div");
    /* 분해 뒤 위치: 수소 분자 6개, 산소 분자 3개 */
    const H2P = [...Array(6)].map((_, i) => ({ x: 70 + (i % 3) * 56, y: 110 + Math.floor(i / 3) * 70 })), O2P = [...Array(3)].map((_, i) => ({ x: 290 + (i % 1) * 0, y: 90 + i * 55 }));
    stage(left, 600, 280, (c, dt, tt) => {
      c.fillStyle = "#f6f8ff"; c.fillRect(0, 0, 600, 280); t = Math.min(1, t + dt * .4); const k = ease(t);
      rr(c, 30, 40, 330, 210, 14, "#fff", "#c9c4dd", 2);
      if (!mode) { W0.forEach(p => mol(c, "H2O", p.x, p.y)); }
      else if (mode === "boil") { W0.forEach((p, i) => { const a = i * 1.3 + tt * 2.2; mol(c, "H2O", 195 + (p.x - 180) * (1 + .5 * k) + Math.cos(a) * 12 * k, 145 + (p.y - 155) * (1 + .4 * k) + Math.sin(a) * 9 * k); }); flame2(c, tt); }
      else {
        // 원자: 물 분자에서 → 흩어짐 → 수소·산소 분자로
        W0.forEach((p, i) => { const o = { x: p.x, y: p.y - 2 }, h1 = { x: p.x - 13, y: p.y + 8 }, h2 = { x: p.x + 13, y: p.y + 8 };
          const tH1 = H2P[i], tO = O2P[Math.floor(i / 2)], off = i % 2 ? 10 : -10;
          const P = (a, b, sc) => k < .5 ? { x: mix(a.x, sc.x, ease(k * 2)), y: mix(a.y, sc.y, ease(k * 2)) } : { x: mix(sc.x, b.x, ease(k * 2 - 1)), y: mix(sc.y, b.y, ease(k * 2 - 1)) };
          const sc = { x: p.x + (i % 3 - 1) * 12, y: p.y + (i % 2 ? 12 : -12) };
          const a1 = P(h1, { x: tH1.x - 7, y: tH1.y }, { x: sc.x - 18, y: sc.y + 14 }), a2 = P(h2, { x: tH1.x + 7, y: tH1.y }, { x: sc.x + 18, y: sc.y + 14 }), ao = P(o, { x: tO.x + off, y: tO.y }, sc);
          if (k < .15) { ln(c, [[a1.x, a1.y], [ao.x, ao.y], [a2.x, a2.y]], INK, 2); }
          if (k > .85) { ln(c, [[a1.x, a1.y], [a2.x, a2.y]], INK, 2); if (!(i % 2)) { const j = O2P[Math.floor(i / 2)]; ln(c, [[j.x - 10, j.y], [j.x + 10, j.y]], INK, 2); } }
          atom(c, ao.x, ao.y, "O"); atom(c, a1.x, a1.y, "H"); atom(c, a2.x, a2.y, "H"); });
        bolt(c, tt);
      }
      /* 오른쪽: 세어 보기 */
      const after = mode === "split" && k >= 1;
      T(c, "분자 종류", 475, 52, 15, SUB); T(c, after ? "수소 분자, 산소 분자" : "물 분자", 475, 76, 17, after ? RD : INK);
      T(c, "분자 수", 475, 112, 15, SUB); T(c, after ? c.ph ? "수소 6 + 산소 3 = 9개" : "수소 6개 + 산소 3개 = 9개" : "물 6개", 475, 136, 17);
      T(c, "원자 수", 475, 172, 15, SUB); T(c, c.ph ? "수소 12개, 산소 6개" : "수소 원자 12개, 산소 원자 6개", 475, 196, 15, OK);
      T(c, mode === "boil" ? (k >= 1 ? c.ph ? "분자 사이만 멀어짐" : "물 분자 사이 거리만 멀어짐" : "끓는 중…") : mode === "split" ? (k >= 1 ? "원자의 배열이 바뀜" : "분해되는 중…") : "물 분자 6개", 475, 236, 15, mode ? RD : SUB);
    });
    function flame2(c, tt) { for (let i = 0; i < 5; i++) { const x = 80 + i * 60, f = 1 + Math.sin(tt * 10 + i) * .1; c.beginPath(); c.moveTo(x - 10, 278); c.quadraticCurveTo(x, 278 - 22 * f, x + 10, 278); c.fillStyle = "#4f8dff"; c.fill(); } }
    function bolt(c, tt) { if (Math.sin(tt * 6) > 0) { c.fillStyle = "#ffc400"; c.beginPath(); c.moveTo(340, 46); c.lineTo(326, 72); c.lineTo(336, 72); c.lineTo(324, 98); c.lineTo(348, 66); c.lineTo(338, 66); c.closePath(); c.fill(); } }
    const say = () => { info.innerHTML = `<b class="t">입자로 들여다보기</b><p>${!mode ? "물을 끓일 때와 물을 전기 분해할 때, 물 분자에 무슨 일이 생기는지 비교해 보세요." : mode === "boil" ? "물이 끓으면 물 분자들이 빠르게 움직이며 사이가 멀어져요. <b>분자 자체는 그대로</b>예요." : "전기 분해를 하면 물 분자가 쪼개져 원자가 다시 배열되어 <b>수소 분자와 산소 분자</b>가 생겨요."}</p>${seen.size === 2 ? "<p><b>질문</b> 분자의 종류가 바뀐 변화는 어느 것일까요?</p>" : ""}${msg}`; vis(q, !(seen.size < 2)); };
    const q = ctl(btn("물이 끓을 때", () => { msg = `<p class="hint">❌ 끓을 때는 물 분자 사이 거리만 달라져요. 수증기도 물 분자예요.</p>`; say(); }), btn("물이 분해될 때", () => { msg = `<p>⭕ 맞아요! 물이 분해되면 원자의 배열이 바뀌어 새로운 분자(수소, 산소)가 생겨요. 이것이 <b>화학 변화</b>예요. 원자의 종류와 개수는 그대로예요.</p>`; task("judge"); say(); }, "tg pri"));
    left.append(pickRow([["boil", "물 끓이기"], ["split", "물 전기 분해하기"]], null, v => { mode = v; t = 0; seen.add(v); task(v); msg = ""; say(); }), q);
    side(box, left, info); say();
  },

  /* 1-2 증거 탐정 실험실: 실험 여섯 가지에서 화학 변화의 증거 찾기 */
  g3evidence(box, task) {
    const EV = ["기체 발생", "앙금 생성", "색 변화", "빛·열 발생"];
    const EX = [
      ["vit", "발포 비타민 + 물", 0, "발포 비타민 속 물질끼리 물에서 반응해 <b>이산화 탄소 기체</b>가 새로 생겨요."],
      ["lime", "석회수에 날숨 불어 넣기", 1, "날숨 속 이산화 탄소가 석회수와 반응해 물에 녹지 않는 <b>앙금</b>이 생겨 뿌옇게 흐려져요."],
      ["egg", "달걀 껍데기 + 식초", 0, "달걀 껍데기의 주성분이 식초와 반응해 <b>이산화 탄소 기체</b>가 생겨요."],
      ["apple", "깎아 둔 사과", 2, "사과 속 물질이 공기 중의 산소와 반응해 <b>갈색 물질</b>이 생겨요."],
      ["candle", "양초에 불 붙이기", 3, "양초의 성분이 산소와 반응(연소)하며 <b>빛과 열</b>을 내요. 이산화 탄소와 물도 생겨요."],
      ["iron", "젖은 철솜을 며칠 두기", 2, "철이 산소·물과 반응해 <b>붉은 갈색의 녹</b>이 생겨요."]
    ];
    let cur = null, t = 0, done = {}, msg = ""; const info = note(), left = h("div");
    stage(left, 600, 260, (c, dt, tt) => {
      c.fillStyle = "#fbfaff"; c.fillRect(0, 0, 600, 260); t = Math.min(1, t + dt * .35); const k = ease(t);
      if (!cur) { T(c, "실험을 골라 관찰해 보세요 🔍", 300, 130, 20, SUB); return; }
      const id = cur[0];
      if (id === "vit" || id === "egg") {
        rr(c, 230, 70, 140, 160, 12, "#e9f6ff", INK, 2.5); rr(c, 234, 110, 132, 116, 8, id === "egg" ? "#fff6dc" : "#ffe7a8");
        if (id === "egg") for (let i = 0; i < 5; i++) { c.save(); c.translate(260 + i * 22, 210); c.rotate(i); rr(c, -9, -6, 18, 12, 4, "#fffaf0", "#c8b99a", 1.5); c.restore(); }
        else rr(c, 280, 200 - k * 6, 40, 12, 6, "#ff9a3c", INK, 1.5);
        for (let i = 0; i < 22; i++) { const y = 220 - ((tt * (50 + i * 3) + i * 23) % 112); dot(c, 248 + (i * 29 % 104), y, 3 + (i % 3), "#fff", "#7aa8d8", 1.2); }
        T(c, "보글보글 거품이 계속 생겨요", 300, 246, 15, BL);
      } else if (id === "lime") {
        rr(c, 260, 50, 80, 180, 30, "#eef7ff", INK, 2.5); const m = Math.round(255 - 40 * k); rr(c, 263, 100, 74, 126, 26, `rgb(${m},${m},${Math.round(m + 10 * (1 - k))})`);
        ln(c, [[300, 20], [300, 200]], "#ff8fb1", 6); for (let i = 0; i < 6; i++) { const y = 200 - ((tt * 60 + i * 18) % 90); dot(c, 300 + Math.sin(i + tt) * 6, y, 4, "#fff", "#9ab", 1); }
        for (let i = 0; i < 30 * k; i++) dot(c, 270 + (i * 37 % 60), 140 + (i * 53 % 80), 2, "#d8d8dd");
        T(c, k < 1 ? "후~ 날숨을 불어 넣는 중" : "투명하던 석회수가 뿌옇게!", 300, 246, 15, BL);
      } else if (id === "apple") {
        const b = k; c.beginPath(); c.ellipse(300, 135, 90, 70, 0, 0, 7); c.fillStyle = `rgb(${Math.round(255 - 70 * b)},${Math.round(246 - 120 * b)},${Math.round(214 - 150 * b)})`; c.fill(); c.strokeStyle = "#c22f3a"; c.lineWidth = 8; c.stroke();
        dot(c, 285, 130, 5, "#5a3a1c"); dot(c, 315, 130, 5, "#5a3a1c"); T(c, `깎은 지 ${Math.round(k * 30)}분`, 300, 230, 16, SUB);
      } else if (id === "candle") {
        rr(c, 280, 130, 40, 100, 6, "#fff", INK, 2); ln(c, [[300, 130], [300, 118]], INK, 2);
        const f = 1 + Math.sin(tt * 14) * .08, g = c.createRadialGradient(300, 95, 4, 300, 95, 70 * k + 1); g.addColorStop(0, "rgba(255,214,60,.8)"); g.addColorStop(1, "rgba(255,214,60,0)"); c.fillStyle = g; c.beginPath(); c.arc(300, 95, 70 * k + 1, 0, 7); c.fill();
        c.beginPath(); c.moveTo(290, 118); c.quadraticCurveTo(292, 90 * f, 300, 70 - 6 * f); c.quadraticCurveTo(308, 90 * f, 310, 118); c.fillStyle = "#ffb020"; c.fill();
        for (let i = 0; i < 3; i++) arrow(c, 340 + i * 4, 110 + i * 25, 380 + i * 4, 104 + i * 25, "#e0603a", 3);
        T(c, "밝은 빛, 뜨거운 열", 300, 246, 15, RD);
      } else if (id === "iron") {
        for (let i = 0; i < 60; i++) { const a = i * 2.4, r = 10 + (i * 7 % 70), col = i / 60 < k ? "#b0562c" : "#8d939e"; ln(c, [[300 + Math.cos(a) * r, 135 + Math.sin(a) * r * .6], [300 + Math.cos(a + 1) * (r + 14), 135 + Math.sin(a + 1) * (r + 14) * .6]], col, 3); }
        T(c, `${Math.round(k * 5)}일째`, 300, 236, 16, SUB);
      }
    });
    const ex = ctl(), ev = ctl();
    const say = () => { info.innerHTML = cur ? `<b class="t">${cur[1]}</b><p>어떤 증거로 화학 변화가 일어났다고 알 수 있을까요?</p>${msg}` : `<b class="t">증거 탐정 실험실</b><p>실험 여섯 가지를 관찰하고, 새로운 물질이 생겼다는 <b>증거</b>를 찾아보세요. (${Object.keys(done).length}/6)</p>${msg}`; vis(ev, !(!cur)); draw(); };
    const draw = () => { ex.textContent = ""; EX.forEach(e => ex.append(bin((done[e[0]] ? "✓ " : "") + e[1], cur === e, () => { cur = e; t = 0; msg = ""; say(); }))); };
    EV.forEach((n, i) => ev.append(btn(n, () => { if (!cur) return; if (cur[2] === i) { done[cur[0]] = 1; msg = `<p>⭕ ${n}! ${cur[3]}</p><p class="hint">발견한 증거 ${Object.keys(done).length}/6</p>`; task("first"); if (Object.keys(done).length === 6) task("all"); } else msg = `<p class="hint">❌ 다시 관찰해 보세요. 무엇이 새로 나타났나요?</p>`; say(); }, "tg pri")));
    left.append(ex, ev); side(box, left, info); say();
  },

  /* 1-2 원자 레고: 반응물 분자를 쪼개 원자를 다시 조립하면 생성물 */
  atomlego(box, task) {
    const RX = {
      water: { n: "수소 + 산소 → 물", L: [["H2", 2], ["O2", 1]], R: [["H2O", 2]] },
      co2: { n: "탄소 + 산소 → 이산화 탄소", L: [["C", 1], ["O2", 1]], R: [["CO2", 1]] },
      nh3: { n: "질소 + 수소 → 암모니아", L: [["N2", 1], ["H2", 3]], R: [["NH3", 2]] }
    };
    let key = "water", t = -1, asked = false, msg = ""; const info = note(), left = h("div");
    /* 원자 하나하나: 처음 위치(반응물 속) → 나중 위치(생성물 속) */
    const place = side => { const list = [], arr = RX[key][side], n = arr.reduce((s, [, k]) => s + k, 0); let i = 0; arr.forEach(([f, k]) => { for (let j = 0; j < k; j++, i++) { const x = side === "L" ? 70 + (i % 3) * 75 : 400 + (i % 2) * 90, y = 100 + Math.floor(i / (side === "L" ? 3 : 2)) * 70 + (n === 1 ? 30 : 0); MOL[f].forEach(([e, dx, dy]) => list.push({ e, x: x + dx, y: y + dy, f, cx: x, cy: y })); } }); return list; };
    let A = [], B = [];
    const setup = () => { A = place("L"); const P = place("R"), used = new Set(); B = A.map(a => { const j = P.findIndex((p, i) => !used.has(i) && p.e === a.e); used.add(j); return P[j]; }); };
    setup();
    stage(left, 600, 260, (c, dt) => {
      c.fillStyle = "#f7fbff"; c.fillRect(0, 0, 600, 260); if (t >= 0) t = Math.min(1, t + dt * .35); const k = Math.max(0, t);
      T(c, "반응 전", 145, 22, 15, SUB); T(c, "반응 후", 445, 22, 15, SUB); arrow(c, 290, 135, 320, 135, SUB, 4);
      const bondsOf = (list, P) => { const g = {}; list.forEach((a, i) => { const p = P ? P[i] : a, id = p.cx + "," + p.cy; (g[id] = g[id] || []).push([a, p]); }); return g; };
      const pos = A.map((a, i) => { const b = B[i]; if (k < .4) { const s = ease(k / .4); return { e: a.e, x: mix(a.x, a.x + (a.x - a.cx) * 1.8, s), y: mix(a.y, a.y + (a.y - a.cy) * 1.8 + (i % 2 ? 6 : -6), s) }; } const s = ease((k - .4) / .6), sx = a.x + (a.x - a.cx) * 1.8, sy = a.y + (a.y - a.cy) * 1.8 + (i % 2 ? 6 : -6); return { e: a.e, x: mix(sx, b.x, s), y: mix(sy, b.y, s) }; });
      const reac = () => Object.values(bondsOf(A)).forEach(g => mol(c, g[0][0].f, g[0][0].cx, g[0][0].cy));
      if (k === 0) reac(); else { c.globalAlpha = .28; reac(); c.globalAlpha = 1; } // 반응 뒤에도 반응 전 모습을 흐리게 남겨 비교
      if (k >= 1) { const seen = {}; B.forEach(b => { const id = b.cx + "," + b.cy; if (!seen[id]) { seen[id] = 1; mol(c, b.f, b.cx, b.cy); } }); }
      else pos.forEach(p => atom(c, p.x, p.y, p.e));
      const cnt = l => { const o = {}; l.forEach(a => { o[a.e] = (o[a.e] || 0) + 1; }); return Object.entries(o).map(([e, n]) => `${e} ${n}개`).join(", "); };
      T(c, `원자: ${cnt(A)}`, 145, 238, 14, OK); T(c, k >= 1 ? `원자: ${cnt(B)}` : "", 445, 238, 14, OK);
      T(c, RX[key].L.map(([f, n]) => (n > 1 ? n : "") + F(f)).join(" + ") + "  →  " + RX[key].R.map(([f, n]) => (n > 1 ? n : "") + F(f)).join(" + "), 300, 254, 13, SUB, "center", 500);
    });
    const say = () => { info.innerHTML = `<b class="t">원자 레고: ${RX[key].n}</b><p>${t < 0 ? "‘반응시키기’를 누르면 반응물 분자가 원자로 나뉘었다가 다시 조립돼요." : t < 1 ? "원자가 다시 배열되는 중…" : "새로운 분자가 생겼어요! 원자의 종류와 개수를 반응 전과 비교해 보세요."}</p>${asked ? "<p><b>질문</b> 반응 전후 원자의 개수는?</p>" : ""}${msg}`; vis(qa, !(!asked)); };
    const qa = ctl(btn("같다", () => { msg = "<p>⭕ 맞아요! 화학 변화에서는 원자가 새로 생기거나 없어지지 않고 <b>배열만 바뀌어요</b>. 그래서 새로운 분자가 생겨요.</p>"; task("count"); say(); }, "tg pri"), btn("달라졌다", () => { msg = "<p class=\"hint\">❌ 아래 원자 수를 반응 전과 후로 다시 세어 보세요.</p>"; say(); }));
    left.append(pickRow(Object.entries(RX).map(([k, r]) => [k, r.n]), key, v => { key = v; t = -1; msg = ""; setup(); say(); }), ctl(btn("반응시키기", () => { t = 0; setTimeout(() => { if (key !== "nh3") task(key); asked = true; say(); }, 3000); say(); }, "tg pri"), btn("처음으로", () => { t = -1; say(); })), qa);
    side(box, left, info); say();
  },

  /* 1-3 계수 맞추기 실험실 */
  balance(box, task) {
    const RX = [
      { n: "물 생성 (수소 자동차)", L: ["H2", "O2"], R: ["H2O"] },
      { n: "암모니아 합성 (비료 공장)", L: ["N2", "H2"], R: ["NH3"] },
      { n: "메테인 연소 (가스레인지)", L: ["CH4", "O2"], R: ["CO2", "H2O"] },
      { n: "과산화 수소 분해 (상처 소독)", L: ["H2O2"], R: ["H2O", "O2"] },
      { n: "마그네슘 연소 (불꽃놀이)", L: ["Mg", "O2"], R: ["MgO"] }
    ];
    let r = 0, co = {}, solved = new Set(); const info = note(), left = h("div"), row = h("div", { class: "controls" });
    const sp = () => [...RX[r].L, ...RX[r].R];
    const reset = () => { co = {}; sp().forEach(f => { co[f] = 1; }); };
    const count = side => { const o = {}; RX[r][side].forEach(f => Object.entries(COMP(f)).forEach(([e, n]) => { o[e] = (o[e] || 0) + n * co[f]; })); return o; };
    const gcd = (a, b) => b ? gcd(b, a % b) : a;
    const isOk = () => { const a = count("L"), b = count("R"), es = new Set([...Object.keys(a), ...Object.keys(b)]); return [...es].every(e => a[e] === b[e]) && sp().map(f => co[f]).reduce(gcd) === 1; };
    reset();
    stage(left, 600, 250, c => {
      c.fillStyle = "#fffdf7"; c.fillRect(0, 0, 600, 250);
      const drawSide = (side, x0, w) => { const list = RX[r][side]; let gx = x0; const gw = w / list.length; list.forEach(f => { const n = co[f]; for (let i = 0; i < n; i++) mol(c, f, gx + gw / 2 + ((i % 2) - .5) * (n > 1 ? 44 : 0), 50 + Math.floor(i / 2) * 42, .9); gx += gw; }); };
      drawSide("L", 10, 270); drawSide("R", 320, 270); arrow(c, 280, 90, 318, 90, SUB, 4);
      const a = count("L"), b = count("R"), es = [...new Set([...Object.keys(a), ...Object.keys(b)])];
      es.forEach((e, i) => { const y = 200 + i * 0, x = 80 + i * (440 / es.length), same = a[e] === b[e]; T(c, `${e} 원자`, x + 40, 186, 13, SUB); T(c, `${a[e] || 0}  :  ${b[e] || 0}`, x + 40, 210, 18, same ? OK : RD); T(c, same ? "같음" : "다름", x + 40, 232, 12, same ? OK : RD); });
    });
    const say = () => {
      const ok = isOk(), eq = RX[r].L.map(f => (co[f] > 1 ? co[f] : "") + F(f)).join(" + ") + " → " + RX[r].R.map(f => (co[f] > 1 ? co[f] : "") + F(f)).join(" + ");
      if (ok && !solved.has(r)) { solved.add(r); if (r === 0) task("h2o"); if (solved.size >= 3) task("three"); if (solved.size === 5) task("all"); }
      info.innerHTML = `<b class="t">${RX[r].n}</b><p style="font-size:1.25em"><b>${eq}</b></p><p>${ok ? "⭕ 완성! 화살표 양쪽의 원자 수가 같아요. 계수비 " + sp().map(f => co[f]).join(" : ") + "는 반응하는 <b>분자 수의 비</b>예요." : "아래 ＋, − 단추로 계수를 바꾸어 양쪽의 원자 수를 맞춰 보세요. (화학식은 바꿀 수 없어요!)"}</p><p class="hint">완성한 반응식 ${solved.size}/5</p>`;
      row.textContent = ""; sp().forEach((f, i) => { if (i === RX[r].L.length) row.append(h("b", { style: "font-size:1.3em" }, "→")); row.append(h("span", { class: "cf" }, btn("−", () => { co[f] = Math.max(1, co[f] - 1); say(); }), h("b", { style: "min-width:1.4em;display:inline-block;text-align:center;font-size:1.2em" }, co[f]), h("b", {}, F(f)), btn("＋", () => { co[f] = Math.min(6, co[f] + 1); say(); }))); });
    };
    left.append(pickRow(RX.map((x, i) => [i, x.n]), 0, v => { r = v; reset(); say(); }), row);
    side(box, left, info); say();
  },

  /* 1-4 전자저울 실험실: 반응 전후 질량 재기 */
  g3scale(box, task) {
    const EX = {
      ppt: { n: "염화 칼슘 + 탄산 나트륨 수용액", a: 120.0, b: 120.0, why: "흰색 앙금(탄산 칼슘)이 생겼지만 드나든 물질이 없으므로 질량이 같아요." },
      open: { n: "발포 비타민 + 물 (열린 병)", a: 150.0, b: 148.8, why: "새로 생긴 이산화 탄소 기체가 병 밖으로 빠져나가 그만큼 질량이 줄었어요." },
      closed: { n: "발포 비타민 + 물 (뚜껑 닫은 병)", a: 150.0, b: 150.0, why: "생긴 기체가 병 안에 갇혀 있어 질량이 같아요. 뚜껑을 열면 어떻게 될까요?" },
      steel: { n: "강철솜 태우기", a: 5.6, b: 6.6, why: "철이 공기 중의 <b>산소와 결합</b>해 산화 철이 되었어요. 결합한 산소만큼 질량이 늘었어요." },
      wood: { n: "나무 조각 태우기", a: 8.0, b: 0.4, why: "나무가 타며 생긴 이산화 탄소와 수증기가 공기 중으로 날아가 재만 남았어요." }
    };
    let cur = "ppt", t = -1, pred = null, opened = false, msg = ""; const info = note(), left = h("div");
    stage(left, 600, 260, (c, dt, tt) => {
      c.fillStyle = "#f8f7ff"; c.fillRect(0, 0, 600, 260); if (t >= 0) t = Math.min(1, t + dt * .4); const k = Math.max(0, ease(t)), E = EX[cur];
      rr(c, 170, 196, 260, 40, 10, "#d9dce6", INK, 2); rr(c, 330, 204, 86, 24, 4, "#203028"); let m = t < 0 ? E.a : mix(E.a, E.b, k); if (cur === "closed" && opened) m = mix(150.0, 148.8, Math.min(1, (performance.now() - opened) / 1500));
      T(c, m.toFixed(1) + " g", 373, 216, 15, "#7dffb0"); T(c, "전자저울", 230, 216, 13, SUB);
      if (cur === "ppt") { const x = 300; rr(c, x - 50, 100, 100, 92, 8, "#eaf6ff", INK, 2); rr(c, x - 47, 130, 94, 59, 6, "#dff0ff"); if (k > 0) for (let i = 0; i < 40 * k; i++) dot(c, x - 40 + (i * 37 % 80), 182 - (i * 13 % 14), 3, "#fff", "#bbb", 1); if (t < 0) { rr(c, x + 60, 120, 40, 70, 6, "#eef", INK, 1.5); T(c, "탄산 나트륨", x + 80, 110, 11, SUB); } T(c, k > .5 ? "흰색 앙금" : "", x, 90, 14, BL); }
      else if (cur === "open" || cur === "closed") { const x = 300; rr(c, x - 34, 70, 68, 122, 14, "#e9f6ff", INK, 2); rr(c, x - 31, 110, 62, 79, 10, "#ffe7a8"); if (cur === "closed" && !opened) rr(c, x - 16, 60, 32, 14, 3, "#ff5a5f", INK, 1.5); else rr(c, x - 12, 66, 24, 6, 2, "#ccc");
        if (k > 0 && k < 1 || (k >= 1 && Math.sin(tt) > -2)) for (let i = 0; i < 14; i++) { const y = 186 - ((tt * 50 + i * 21) % 76); if (k > 0) dot(c, x - 22 + (i * 17 % 44), y, 3, "#fff", "#7aa8d8", 1); }
        if (cur === "open" && k > 0) for (let i = 0; i < 4; i++) { const y = 60 - ((tt * 30 + i * 15) % 50); mol(c, "CO2", x - 20 + i * 14, y, .55); } }
      else if (cur === "steel") { const x = 300; c.beginPath(); c.ellipse(x, 186, 70, 12, 0, 0, 7); c.fillStyle = "#fff"; c.fill(); c.strokeStyle = INK; c.stroke(); for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 8 + (i * 7 % 40); ln(c, [[x + Math.cos(a) * r, 168 + Math.sin(a) * r * .4], [x + Math.cos(a + 1) * (r + 10), 168 + Math.sin(a + 1) * (r + 10) * .4]], i / 40 < k ? "#3a3236" : "#9aa0aa", 2.5); }
        if (k > 0 && k < 1) for (let i = 0; i < 6; i++) dot(c, x - 30 + i * 12, 160 + Math.sin(tt * 20 + i) * 4, 3, "#ffb020"); if (k > 0) for (let i = 0; i < 3; i++) { const y = mix(40, 150, (tt * .6 + i * .33) % 1); mol(c, "O2", x - 40 + i * 40, y, .6); } }
      else if (cur === "wood") { const x = 300; c.beginPath(); c.ellipse(x, 186, 70, 12, 0, 0, 7); c.fillStyle = "#fff"; c.fill(); c.strokeStyle = INK; c.stroke(); const s = 1 - .9 * k; rr(c, x - 40 * s, 176 - 30 * s, 80 * s, 30 * s, 4, "#b07a3c", INK, 1.5); if (k > .8) rr(c, x - 14, 170, 28, 10, 4, "#9a9aa0");
        if (k > 0 && k < 1) { c.beginPath(); c.moveTo(x - 30, 170); c.quadraticCurveTo(x, 90 + Math.sin(tt * 12) * 6, x + 30, 170); c.fillStyle = "#ffb020"; c.fill(); }
        if (k > 0) for (let i = 0; i < 4; i++) { const y = 120 - ((tt * 30 + i * 25) % 100); mol(c, i % 2 ? "CO2" : "H2O", x - 45 + i * 30, y, .6); } }
    });
    const pr = ctl(), run = btn("반응시키기", () => { if (!pred) { msg = "<p class=\"hint\">먼저 반응 뒤 질량을 예상해 보세요.</p>"; say(); return; } t = 0; setTimeout(() => { const E = EX[cur], real = E.b > E.a + .05 ? "up" : E.b < E.a - .05 ? "down" : "same"; msg = `<p>${pred === real ? "⭕ 예상이 맞았어요!" : "🤔 예상과 달랐어요."} ${E.a.toFixed(1)} g → ${E.b.toFixed(1)} g</p><p>${E.why}</p>`; task(cur === "wood" || cur === "steel" ? "burn" : cur); say(); }, 2600); say(); }, "tg pri");
    const lid = btn("뚜껑 열기", () => { opened = performance.now(); msg = "<p>뚜껑을 열자 갇혀 있던 기체가 빠져나가 질량이 줄었어요! 기체까지 함께 재면 질량은 보존돼요.</p>"; say(); });
    const say = () => { const E = EX[cur]; info.innerHTML = `<b class="t">${E.n}</b><p>반응 전 질량: <b>${E.a.toFixed(1)} g</b></p>${msg}`; vis(lid, !(!(cur === "closed" && t >= 1 && !opened))); pr.textContent = ""; [["up", "늘어날 것이다"], ["down", "줄어들 것이다"], ["same", "같을 것이다"]].forEach(([v, n]) => pr.append(bin(n, pred === v, () => { pred = v; say(); }))); };
    left.append(pickRow(Object.entries(EX).map(([k, e]) => [k, e.n]), cur, v => { cur = v; t = -1; pred = null; opened = false; msg = ""; say(); }), pr, ctl(run, lid));
    side(box, left, info); say();
  },

  /* 1-5 금속 가루 가열 실험: 결합하는 산소의 질량 */
  copper(box, task) {
    const M = { Cu: { n: "구리", r: .25, col: "#d9822b", ox: "#2b2b2b", oxn: "산화 구리", a: "4 : 1" }, Mg: { n: "마그네슘", r: 2 / 3, col: "#9aa0b4", ox: "#f4f1e6", oxn: "산화 마그네슘", a: "3 : 2" } };
    let mt = "Cu", m = 2, heats = 0, rec = { Cu: {}, Mg: {} }, msg = "", busy = false, ratioOk = { Cu: false, Mg: false }; const info = note(), left = h("div");
    const massAt = k => { const O = m * M[mt].r; return m + O * (k >= 4 ? 1 : 1 - Math.pow(.5, k)); };
    stage(left, 600, 260, (c, dt, tt) => {
      c.fillStyle = "#fffaf4"; c.fillRect(0, 0, 600, 260); const X = M[mt], f = Math.min(1, heats / 4);
      /* 증발 접시와 불꽃 */
      c.beginPath(); c.ellipse(120, 120, 80, 18, 0, 0, Math.PI); c.fillStyle = "#e9e9ef"; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
      c.beginPath(); c.ellipse(120, 120, 60, 9, 0, 0, 7); c.fillStyle = mixC(X.col, X.ox, f); c.fill(); c.strokeStyle = "#8a86a8"; c.lineWidth = 1.5; c.stroke(); T(c, f >= 1 ? X.oxn : f > 0 ? "반응하는 중" : X.n + " 가루", 120, 94, 13, SUB);
      if (busy) for (let i = 0; i < 3; i++) { const x = 100 + i * 20, g = 1 + Math.sin(tt * 12 + i) * .1; c.beginPath(); c.moveTo(x - 9, 200); c.quadraticCurveTo(x, 200 - 34 * g, x + 9, 200); c.fillStyle = "#4f8dff"; c.fill(); }
      rr(c, 40, 206, 160, 30, 6, "#d9dce6", INK, 1.5); rr(c, 110, 210, 80, 22, 4, "#203028"); T(c, massAt(heats).toFixed(2) + " g", 150, 221, 13, "#7dffb0"); T(c, `가열 ${heats}번`, 120, 160, 14, SUB);
      /* 그래프: 금속 질량 → 결합한 산소 질량 */
      const gx = 300, gy = 220, gw = 260, gh = 170; ln(c, [[gx, gy - gh], [gx, gy], [gx + gw, gy]], INK, 2); T(c, "금속의 질량 (g)", gx + gw / 2, gy + 26, 12, SUB); c.save(); c.translate(gx - 26, gy - gh / 2); c.rotate(-Math.PI / 2); T(c, "결합한 산소 (g)", 0, 0, 12, SUB); c.restore();
      for (let i = 1; i <= 5; i++) { T(c, i, gx + i * 48, gy + 10, 11, SUB); } for (let j = 1; j <= 4; j++) { T(c, j, gx - 10, gy - j * 40, 11, SUB); ln(c, [[gx, gy - j * 40], [gx + gw, gy - j * 40]], "#eee", 1); }
      Object.entries(rec).forEach(([k, o]) => { const pts = Object.entries(o).map(([a, b]) => [+a, b - +a]).sort((p, q) => p[0] - q[0]); if (pts.length >= 2) ln(c, [[gx, gy], [gx + 5 * 48, gy - 5 * M[k].r * 40]], M[k].col, 2, [6, 5]); pts.forEach(([a, o2]) => dot(c, gx + a * 48, gy - o2 * 40, 6, M[k].col, INK, 1.5)); });
      dot(c, gx + 90, gy - gh - 8, 6, M.Cu.col, INK, 1); T(c, "구리", gx + 112, gy - gh - 8, 12, SUB); dot(c, gx + 150, gy - gh - 8, 6, M.Mg.col, INK, 1); T(c, "마그네슘", gx + 182, gy - gh - 8, 12, SUB);
    }, { auto: 1, v: [[-60, 76, 318, 168], [255, 18, 325, 238]] });
    function mixC(a, b, f) { const p = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * f)).join(",")})`; }
    const tbl = h("div");
    const say = () => {
      const X = M[mt], o = rec[mt], ks = Object.keys(o).map(Number).sort((a, b) => a - b);
      tbl.innerHTML = ks.length ? `<table class="mt"><tr><th>${X.n} (g)</th>${ks.map(a => `<td>${a}</td>`).join("")}</tr><tr><th>${X.oxn} (g)</th>${ks.map(a => `<td>${o[a].toFixed(2)}</td>`).join("")}</tr><tr><th>결합한 산소 (g)</th>${ks.map(a => `<td>${(o[a] - a).toFixed(2)}</td>`).join("")}</tr></table>` : "";
      info.innerHTML = `<b class="t">${X.n} 가루 가열하기</b><p>${X.n} ${m} g을 가열하고 식혀 질량을 재요. 질량이 <b>더 이상 변하지 않을 때까지</b> 되풀이해 보세요.</p>${msg}`; info.append(tbl);
      if (ks.length >= 3 || (mt === "Mg" && ks.length >= 2)) info.append(h("p", {}, h("b", {}, `${X.n} : 산소의 질량비는?`)), ctl(...["1 : 1", "2 : 1", "4 : 1", "3 : 2"].map(a => bin(a, false, () => { if (a === X.a) { ratioOk[mt] = true; msg = `<p>⭕ ${X.n} : 산소 = <b>${X.a}</b>! ${X.n}의 질량을 바꾸어도 질량비는 항상 같아요.</p>`; if (mt === "Cu") task("ratio"); } else msg = "<p class=\"hint\">❌ 표에서 금속의 질량 ÷ 결합한 산소의 질량을 계산해 보세요.</p>"; say(); }))));
    };
    const heat = btn("가열하고 식혀서 재기", () => { if (busy) return; busy = true; setTimeout(() => { busy = false; const before = massAt(heats); heats = Math.min(5, heats + 1); const now = massAt(heats);
      if (Math.abs(now - before) < .005) { rec[mt][m] = now; msg = `<p>질량이 더 이상 변하지 않아요. <b>${M[mt].n} ${m} g → ${M[mt].oxn} ${now.toFixed(2)} g</b> (표에 기록했어요)</p>`; if (Object.keys(rec.Cu).length >= 3) task("three"); if (Object.keys(rec.Mg).length >= 2) task("mg"); }
      else msg = `<p>가열 ${heats}번째: ${before.toFixed(2)} g → ${now.toFixed(2)} g. 아직 늘어나고 있어요. 한 번 더!</p>`; say(); }, 900); say(); }, "tg pri");
    left.append(pickRow([["Cu", "구리"], ["Mg", "마그네슘"]], mt, v => { mt = v; heats = 0; msg = ""; say(); }), range("금속의 질량", 1, 5, 1, m, " g", v => { m = v; heats = 0; msg = ""; say(); }), ctl(heat));
    side(box, left, info); say();
  },

  /* 1-5 햄버거 가게: 일정한 개수비로 결합하고 남는 재료 */
  burger(box, task) {
    let bread = 6, patty = 4, made = null; const info = note(), left = h("div");
    stage(left, 600, 240, (c, dt, tt) => {
      c.fillStyle = "#fffaf0"; c.fillRect(0, 0, 600, 240);
      const nb = made ? made.b : bread, np = made ? made.p : patty, nm = made ? made.n : 0;
      T(c, made ? "남은 재료" : "준비한 재료", 150, 20, 15, SUB); T(c, "완성한 햄버거", 450, 20, 15, SUB);
      for (let i = 0; i < nb; i++) bun(c, 40 + (i % 6) * 42, 60 + Math.floor(i / 6) * 34);
      for (let i = 0; i < np; i++) pat(c, 40 + (i % 6) * 42, 150 + Math.floor(i / 6) * 30);
      for (let i = 0; i < nm; i++) { const x = 360 + (i % 4) * 58, y = 70 + Math.floor(i / 4) * 70 - Math.abs(Math.sin(tt * 3 + i)) * 4; bun(c, x, y - 12); pat(c, x, y); bun(c, x, y + 12); }
      ln(c, [[300, 30], [300, 230]], "#e5dccb", 2);
    });
    function bun(c, x, y) { c.beginPath(); c.ellipse(x, y, 18, 7, 0, 0, 7); c.fillStyle = "#e8b25d"; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke(); }
    function pat(c, x, y) { rr(c, x - 18, y - 5, 36, 10, 5, "#6b3b22", INK, 1.2); }
    const say = () => { info.innerHTML = `<b class="t">햄버거 가게</b><p>햄버거 1개 = <b>빵 2개 + 패티 1개</b> (빵 1개 30 g, 패티 1개 90 g)</p>${made ? `<p>햄버거 <b>${made.n}개</b>를 만들었어요. 남은 재료: 빵 ${made.b}개, 패티 ${made.p}개</p><p>햄버거 속 빵 : 패티의 질량비는 언제나 <b>60 : 90 = 2 : 3</b>이에요. ${made.b + made.p ? "비율보다 많이 준비한 재료는 남아요. 화학 반응에서도 마찬가지예요!" : "남는 재료가 없어요. 딱 맞는 비율로 준비했어요!"}</p>` : "<p>빵과 패티의 개수를 정하고 만들어 보세요.</p>"}<p class="hint">화합물도 원자가 <b>일정한 개수비</b>로 결합해요. 원자마다 질량이 정해져 있으니 <b>질량비도 일정</b>해요.</p>`; };
    left.append(range("빵", 2, 12, 1, bread, "개", v => { bread = v; made = null; say(); }), range("패티", 1, 8, 1, patty, "개", v => { patty = v; made = null; say(); }),
      ctl(btn("햄버거 만들기", () => { const n = Math.min(Math.floor(bread / 2), patty); made = { n, b: bread - n * 2, p: patty - n }; if (made.b + made.p > 0 && n > 0) task("left"); if (!made.b && !made.p && n >= 2) task("exact"); say(); }, "tg pri")));
    side(box, left, info); say();
  },

  /* 1-6 기체 반응 주사기: 같은 온도·압력에서 기체의 부피비 */
  gasvol(box, task) {
    const RX = {
      h2o: { n: "수소 + 산소 → 수증기", A: ["수소", "H2"], B: ["산소", "O2"], P: ["수증기", "H2O"], r: [2, 1, 2] },
      nh3: { n: "수소 + 질소 → 암모니아", A: ["수소", "H2"], B: ["질소", "N2"], P: ["암모니아", "NH3"], r: [3, 1, 2] },
      hcl: { n: "수소 + 염소 → 염화 수소", A: ["수소", "H2"], B: ["염소", "Cl2"], P: ["염화 수소", "HCl"], r: [1, 1, 2] }
    };
    let key = "h2o", va = 40, vb = 40, res = null, t = 0; const info = note(), left = h("div");
    stage(left, 600, 260, (c, dt) => {
      c.fillStyle = "#f7fbff"; c.fillRect(0, 0, 600, 260); t = Math.min(1, t + dt * .5); const R = RX[key];
      const syr = (x, y, v, f, lab, w = 220) => { rr(c, x, y, w, 46, 8, "#eef6ff", INK, 2); rr(c, x + 2, y + 2, (w - 4) * v / 120, 42, 6, "#dbeaff"); const n = Math.round(v / 10); for (let i = 0; i < n; i++) mol(c, f, x + 20 + Math.floor(i / 2) * ((w - 34) / 6), y + (i % 2 ? 33 : 14), .5); T(c, `${lab} ${(Math.round(v * 10) / 10)} mL`, x + w / 2, y - 10, 13, SUB); };
      if (!res) { syr(40, 40, va, R.A[1], R.A[0]); syr(40, 140, vb, R.B[1], R.B[0]); arrow(c, 280, 115, 320, 115, SUB, 4); T(c, "‘반응시키기’를 눌러요", 450, 115, 15, SUB); return; }
      const k = ease(t); syr(40, 40, mix(va, res.la, k), R.A[1], R.A[0]); syr(40, 140, mix(vb, res.lb, k), R.B[1], R.B[0]); arrow(c, 280, 115, 320, 115, SUB, 4);
      syr(340, 60, res.p * k, R.P[1], R.P[0], 240); if (res.la > .01 || res.lb > .01) T(c, `남은 기체: ${res.la > .01 ? R.A[0] + " " + res.la.toFixed(1) : R.B[0] + " " + res.lb.toFixed(1)} mL`, 460, 160, 15, RD); else T(c, "남은 기체 없음!", 460, 160, 16, OK);
      T(c, "(같은 온도와 압력)", 460, 200, 12, SUB);
    });
    const say = () => { const R = RX[key]; info.innerHTML = `<b class="t">${R.n}</b><p>주사기에 넣은 기체: ${R.A[0]} ${va} mL, ${R.B[0]} ${vb} mL</p>${res ? `<p>반응한 기체: ${R.A[0]} <b>${res.ua.toFixed(1)}</b> mL, ${R.B[0]} <b>${res.ub.toFixed(1)}</b> mL → ${R.P[0]} <b>${res.p.toFixed(1)}</b> mL</p><p>${res.la + res.lb < .01 ? `⭕ 남는 기체 없이 반응했어요! 부피비 ${R.A[0]} : ${R.B[0]} : ${R.P[0]} = <b>${R.r.join(" : ")}</b>` : "한쪽 기체가 남았어요. 남지 않게 부피를 바꾸어 보세요."}</p>` : ""}<p class="hint">분자 그림 1개 = 10 mL. 같은 온도와 압력에서 같은 부피 속에는 같은 수의 분자가 들어 있어요.</p>`; };
    const go = () => { const R = RX[key], k = Math.min(va / R.r[0], vb / R.r[1]); res = { ua: k * R.r[0], ub: k * R.r[1], p: k * R.r[2], la: va - k * R.r[0], lb: vb - k * R.r[1] }; t = 0; if (res.la + res.lb < .01 && key !== "hcl") task(key); if (key === "hcl") task("hcl"); say(); };
    left.append(pickRow(Object.entries(RX).map(([k, r]) => [k, r.n]), key, v => { key = v; res = null; say(); }),
      range("첫째 기체 (수소)", 10, 60, 10, va, " mL", v => { va = v; res = null; say(); }), range("둘째 기체", 10, 60, 10, vb, " mL", v => { vb = v; res = null; say(); }), ctl(btn("반응시키기 ⚡", go, "tg pri")));
    side(box, left, info); say();
  },

  /* 1-7 온도계 실험대: 반응할 때 주위의 온도 변화 */
  thermo(box, task) {
    const RX = [
      ["hand", "손난로 (철 가루 + 산소)", 30, 0, "철 가루가 산소와 반응하며 <b>열에너지를 방출</b>해요. 주위의 온도가 올라가요."],
      ["lunch", "발열 도시락 (산화 칼슘 + 물)", 55, 0, "산화 칼슘이 물과 반응하며 많은 <b>열에너지를 방출</b>해요."],
      ["fizz", "탄산수소 나트륨 + 시트르산 + 물", -8, 1, "두 물질이 반응하며 주위의 <b>열에너지를 흡수</b>해요. 발포 입욕제를 넣은 물이 살짝 차가워지는 까닭이에요."],
      ["ba", "수산화 바륨 + 염화 암모늄 (선생님 시범)", -25, 1, "주위의 <b>열에너지를 많이 흡수</b>해서, 비커 밑의 젖은 나무판이 얼어붙을 정도예요. (위험한 물질이라 선생님만 시범으로 해요)"]
    ];
    let cur = null, t = 0, done = {}, msg = ""; const info = note(), left = h("div");
    stage(left, 600, 260, (c, dt, tt) => {
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 260); t = Math.min(1, t + dt * .25);
      const d = cur ? cur[2] : 0, temp = k => 20 + d * (1 - Math.exp(-k * 4)) * (1 - .25 * k);
      /* 비커와 온도계 */ rr(c, 50, 90, 120, 130, 10, "#eef6ff", INK, 2.5); rr(c, 53, 130, 114, 87, 8, d > 0 ? `rgba(255,${200 - Math.min(150, d * 2 * t)},150,.7)` : d < 0 ? `rgba(${200 + d * 3 * t},230,255,.9)` : "#dff0ff");
      rr(c, 132, 30, 14, 180, 7, "#fff", INK, 2); const T0 = temp(t), hy = 200 - (T0 + 10) * 2; rr(c, 135, hy, 8, 205 - hy, 4, RD); dot(c, 139, 210, 10, RD);
      T(c, cur ? T0.toFixed(1) + " °C" : "20.0 °C", 110, 240, 17, INK);
      if (cur && t > .1) for (let i = 0; i < 4; i++) { const a = i * 1.57 + .8, r1 = 80, r2 = 110; if (d > 0) arrow(c, 110 + Math.cos(a) * r1 * .6, 150 + Math.sin(a) * r1 * .5, 110 + Math.cos(a) * r2 * .75, 150 + Math.sin(a) * r2 * .6, "#e0603a", 3); else arrow(c, 110 + Math.cos(a) * r2 * .75, 150 + Math.sin(a) * r2 * .6, 110 + Math.cos(a) * r1 * .6, 150 + Math.sin(a) * r1 * .5, BL, 3); }
      /* 그래프 */ const gx = 250, gy = 220, gw = 320, gh = 180; ln(c, [[gx, gy - gh], [gx, gy], [gx + gw, gy]], INK, 2); T(c, "시간", gx + gw - 20, gy + 16, 12, SUB); T(c, "온도(°C)", gx + 30, gy - gh - 8, 12, SUB);
      const Y = v => gy - (v + 10) * 2; [-10, 0, 20, 40, 60, 80].forEach(v => { if (Y(v) > gy - gh - 2) { T(c, v, gx - 14, Y(v), 10, SUB); ln(c, [[gx, Y(v)], [gx + gw, Y(v)]], v === 20 ? "#ccc" : "#f0f0f0", 1); } });
      if (cur) { const pts = []; for (let k = 0; k <= t; k += .01) pts.push([gx + k * gw, Y(temp(k))]); ln(c, pts, d > 0 ? RD : BL, 3); }
    });
    const ex = ctl(), cl = ctl(...["열에너지 방출", "열에너지 흡수"].map((n, i) => btn(n, () => { if (!cur) return; if (t < .6) { msg = "<p class=\"hint\">온도 변화를 끝까지 관찰한 뒤 골라 보세요.</p>"; say(); return; } if (cur[3] === i) { done[cur[0]] = 1; msg = `<p>⭕ ${cur[4]}</p>`; task(i ? "in" : "out"); if (Object.keys(done).length === 4) task("all"); } else msg = "<p class=\"hint\">❌ 주위(비커 속 물과 온도계)의 온도가 올라갔나요, 내려갔나요?</p>"; say(); }, "tg pri")));
    const say = () => { info.innerHTML = cur ? `<b class="t">${cur[1]}</b><p>반응이 일어날 때 온도계의 눈금 변화를 관찰하고, 열에너지가 어디로 이동했는지 골라 보세요.</p>${msg}<p class="hint">분류한 반응 ${Object.keys(done).length}/4</p>` : `<b class="t">온도계 실험대</b><p>반응을 하나 골라 섞어 보세요. 처음 온도는 모두 20 °C예요.</p>`; vis(cl, !(!cur)); ex.textContent = ""; RX.forEach(r => ex.append(bin((done[r[0]] ? "✓ " : "") + r[1], cur === r, () => { cur = r; t = 0; msg = ""; say(); }))); };
    left.append(ex, cl); side(box, left, info); say();
  },

  /* 1-8 즉석 냉각 컵 설계실 */
  coolcup(box, task) {
    const RX = { fizz: ["탄산수소 나트륨 + 시트르산", -1], lime: ["산화 칼슘 + 물", 1.8], iron: ["철 가루 + 소금물 (손난로 재료)", 1] };
    const CUP = { paper: ["종이컵", .3], foam: ["스타이로폼 컵 + 뚜껑", .08] };
    let rx = "fizz", amt = 30, water = 100, cup = "paper", run = null, tries = new Set(); const info = note(), left = h("div");
    const sim = () => { const s = RX[rx][1], over = water < amt * 2, dT = .45 * amt * 100 / water * (over ? .5 : 1) * s, tau = rx === "iron" ? 3 : .6, k = CUP[cup][1]; let T0 = 25, pts = [], below = 0, mn = 25, mx = 25; for (let t = 0; t <= 10; t += .05) { const r = dT / tau * Math.exp(-t / tau); T0 += (r + k * (25 - T0)) * .05; pts.push(T0); mn = Math.min(mn, T0); mx = Math.max(mx, T0); if (T0 <= 15) below += .05; } return { pts, below, mn, mx, over }; };
    stage(left, 600, 250, (c, dt, tt) => {
      c.fillStyle = "#f7fbff"; c.fillRect(0, 0, 600, 250);
      const cw = cup === "foam"; c.beginPath(); c.moveTo(50, 70); c.lineTo(70, 220); c.lineTo(170, 220); c.lineTo(190, 70); c.closePath(); c.fillStyle = cw ? "#fffef6" : "#f3e9d8"; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); if (cw) rr(c, 44, 58, 152, 14, 5, "#fffef6", INK, 2);
      rr(c, 100, 110, 40, 90, 8, "#ff5a5f", INK, 2); T(c, "음료", 120, 155, 12, "#fff");
      const p = run ? run.pts[Math.min(run.pts.length - 1, Math.floor(run.k * (run.pts.length - 1)))] : 25; if (run) run.k = Math.min(1, run.k + dt * .2);
      T(c, p.toFixed(1) + " °C", 120, 240, 16, p <= 15 ? BL : p > 30 ? RD : INK);
      if (run && run.k < .3 && RX[rx][1] < 0) for (let i = 0; i < 8; i++) dot(c, 75 + (i * 13 % 90), 205 - ((tt * 40 + i * 20) % 80), 3, "#fff", "#7aa8d8", 1);
      const gx = 250, gy = 210, gw = 320, gh = 170, Y = v => gy - (v - 0) * gh / 60; ln(c, [[gx, gy - gh], [gx, gy], [gx + gw, gy]], INK, 2); T(c, "시간 (10분)", gx + gw - 40, gy + 18, 12, SUB);
      [0, 15, 25, 40, 60].forEach(v => { T(c, v + "°", gx - 14, Y(v), 10, SUB); ln(c, [[gx, Y(v)], [gx + gw, Y(v)]], v === 15 ? "#9cc3ff" : "#f0f0f0", v === 15 ? 2 : 1); }); T(c, "목표 15 °C 이하", gx + gw - 60, Y(15) - 9, 11, BL);
      if (run) { const n = Math.floor(run.k * (run.pts.length - 1)); ln(c, run.pts.slice(0, n + 1).map((v, i) => [gx + i / (run.pts.length - 1) * gw, Y(Math.max(0, Math.min(60, v)))]), RX[rx][1] < 0 ? BL : RD, 3); }
    });
    const say = () => {
      let r = "";
      if (run) { const ok = !run.over && run.mn <= 15 && run.below >= 3; r = run.over ? "<p class=\"hint\">💦 물이 너무 적어 거품이 컵 밖으로 넘쳤어요! 음료 캔이 끈적해지고 반응물도 쏟아졌어요. 물을 반응물 질량의 2배 이상 넣어 다시 설계해요.</p>" : "";
        r += RX[rx][1] > 0 ? `<p>🔥 온도가 ${run.mx.toFixed(1)} °C까지 올라갔어요! 이 반응은 <b>열에너지를 방출</b>해서 냉각 컵에는 쓸 수 없어요. (데우기 컵에는 쓸 수 있겠죠?)</p>` : `<p>가장 낮은 온도 <b>${run.mn.toFixed(1)} °C</b>, 15 °C 이하로 유지된 시간 <b>${run.below.toFixed(1)}분</b></p><p>${ok ? "⭕ 목표 달성! 체육대회에 가져가도 되겠어요." : run.over ? "넘치지 않게 고쳐야 성공이에요." : run.mn > 15 ? "온도가 충분히 내려가지 않았어요. 반응물의 양이나 물의 양을 바꿔 보세요." : "금방 다시 따뜻해졌어요. 바깥 열이 덜 들어오는 컵을 써 볼까요?"}</p>`; }
      info.innerHTML = `<b class="t">즉석 냉각 컵 설계실</b><p><b>목표</b>: 음료를 <b>15 °C 이하</b>로 식히고 <b>3분 이상</b> 유지하기 (처음 25 °C)</p>${r}<p class="hint">바꿔 본 설계 ${tries.size}가지</p>`;
    };
    left.append(pickRow(Object.entries(RX).map(([k, v]) => [k, v[0]]), rx, v => { rx = v; run = null; say(); }), range("반응물의 양", 10, 60, 10, amt, " g", v => { amt = v; run = null; say(); }), range("물의 양", 50, 200, 50, water, " mL", v => { water = v; run = null; say(); }),
      pickRow(Object.entries(CUP).map(([k, v]) => [k, v[0]]), cup, v => { cup = v; run = null; say(); }),
      ctl(btn("반응 시작", () => { run = Object.assign(sim(), { k: 0 }); tries.add([rx, amt, water, cup].join()); if (RX[rx][1] > 0) task("heat"); else if (!run.over && run.mn <= 15 && run.below >= 3) task("goal"); if (tries.size >= 3) task("try"); say(); }, "tg pri")));
    side(box, left, info); say();
  }
};
