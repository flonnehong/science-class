/* 5단원 추가 탐구 모형 (2026-12-05). 차시마다 탐구·참여 활동을 2~3개로 늘리며 만든 모형들.
   교과서(비상교육 중학교 과학 2, 162~185쪽)의 해 보기·탐구·사고력·문제 해결하기를 학생들이 흥미로워할 소재
   (엽록체 공장, 스마트팜 딸기, 열화상 카메라와 눈 속에서 피는 앉은부채, 하루 24시간, 마트 장보기, 사과 솎아내기)로 다시 만들었다.
   지도서에 따라: 빛은 광합성의 ‘에너지’, 이산화 탄소와 물은 ‘원료’로 구분하고, 물은 환경요인에 넣지 않으며,
   ‘호흡은 밤에만’ 오개념이 생기지 않게 호흡을 늘 함께 보여 주고, ATP·화학 에너지 대신 ‘생명활동에 필요한 에너지’라고 쓴다.
   각 함수는 box 안에 모형을 만들고, task(이름)을 부르면 할 일 하나를 해낸 것으로 친다 */
import { h } from "./fb.js";
import { stage, T, rr, ln, arrow, range, INK } from "./sims.js";
const SUB = "#58547a", OK = "#0b6b33", RD = "#d93a47", BL = "#2265c9", GR = "#2fa84f";
const dot = (c, x, y, r, f, s, lw = 2) => { c.beginPath(); c.arc(x, y, r, 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
const side = (box, left, right) => box.append(h("div", { class: "side" }, left, right));
const note = () => h("div", { class: "why", "aria-live": "polite" });
const btn = (t, f, cls = "tg") => h("button", { type: "button", class: cls, onclick: f }, t);
const ctl = (...a) => h("div", { class: "controls" }, ...a);
const bin = (t, on, f) => btn(t, f, "bin" + (on ? " on" : ""));
const pickRow = (items, on, f) => { const row = ctl(); items.forEach(([v, t]) => row.append(bin(t, v === on, e => { [...row.children].forEach(b => b.classList.toggle("on", b === e.currentTarget)); f(v); }))); return row; };
const leaf = (c, x, y, rx, ry, a, col = GR) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 7); c.fillStyle = col; c.fill(); c.restore(); };
const hexa = (c, x, y, r, f) => { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fillStyle = f; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(); };

export const SIMS11 = {
  /* 5-1 엽록체 공장: 광합성에 넣을 원료와 에너지를 고르고 공장을 돌려 보기 (함정 재료 포함) */
  photofactory(box, task) {
    const IT = [["co2", "이산화 탄소"], ["water", "물"], ["light", "빛에너지"], ["soil", "흙"], ["o2", "산소"], ["glu", "포도당"], ["fert", "비료"]];
    const WHY = { soil: "헬몬트 실험에서 흙은 5년 동안 0.1 kg밖에 줄지 않았어요. 흙은 광합성의 원료가 아니에요.", o2: "산소는 광합성으로 <b>만들어져 나오는</b> 물질이에요.", glu: "포도당은 광합성으로 <b>만들어지는</b> 양분이에요.", fert: "비료는 식물이 자라는 데 도움을 주지만, 광합성으로 포도당을 만드는 원료는 아니에요." };
    const sel = new Set(); let run = 0, made = 0, msg = ""; const info = note(), left = h("div");
    stage(left, 600, 280, (c, dt, tt) => {
      c.fillStyle = "#f3fbf2"; c.fillRect(0, 0, 600, 280);
      rr(c, 220, 90, 170, 120, 40, "#bfe8b0", "#1f8a3c", 3); for (let i = 0; i < 5; i++) leaf(c, 250 + i * 28, 150 + (i % 2 ? 14 : -14), 12, 5, i * .6, "#2fa84f");
      T(c, "엽록체 공장", 305, 112, 16, "#0b5a28"); T(c, made ? `포도당 ${made}번 생산` : "대기 중", 305, 192, 13, SUB);
      /* 에너지 (위) */ T(c, "에너지", 305, 18, 13, SUB); rr(c, 270, 28, 70, 34, 10, "#fff", SUB, 1.5);
      if (sel.has("light")) { dot(c, 305, 45, 12, "#ffc400", "#e0a000"); for (let i = 0; i < 3; i++) arrow(c, 290 + i * 15, 66, 290 + i * 15, 86, "#e0a000", 2); }
      /* 원료 투입구 (왼쪽) */ T(c, "원료 투입구", 95, 40, 13, SUB); rr(c, 20, 52, 150, 190, 12, "#fff", SUB, 1.5);
      const ins = [...sel].filter(k => k !== "light"); ins.forEach((k, i) => { const nm = IT.find(x => x[0] === k)[1], sx = run > 0 && run < 1 ? run * 120 : 0; rr(c, 30 + sx, 62 + i * 34, 130, 28, 14, ["co2", "water"].includes(k) ? "#dff0ff" : "#ffe3e6", INK, 1.5); T(c, nm, 95 + sx, 76 + i * 34, 14); });
      arrow(c, 172, 150, 214, 150, SUB, 3);
      /* 만들어지는 것 (오른쪽) */ T(c, "만들어지는 것", 500, 40, 13, SUB); rr(c, 420, 52, 160, 190, 12, "#fff", SUB, 1.5); arrow(c, 394, 150, 416, 150, SUB, 3);
      if (run > 0) { if (run < 1) run = Math.min(1, run + dt * .7);         const k = run; if (k > .4) { hexa(c, 470, 110, 16, "#ffe066"); T(c, "포도당", 470, 140, 14); dot(c, 545, 110, 8, "#dff0ff", BL, 1.5); T(c, "O₂", 545, 110, 11, BL); T(c, "산소", 545, 140, 14, BL);
          for (let i = 0; i < 4; i++) { const yy = 230 - ((tt * 30 + i * 30) % 90); dot(c, 535 + (i % 2) * 18, yy, 5, "#fff", BL, 1.5); }
          if (k >= 1) { for (let i = 0; i < 3; i++) hexa(c, 450 + i * 16, 190 - (i % 2) * 6, 8, "#c9d0ff"); T(c, "→ 녹말로 저장", 500, 216, 12, SUB); } } }
    });
    const say = () => { info.innerHTML = `<b class="t">엽록체 공장을 돌려라!</b><p>아래에서 공장에 넣을 것을 골라 보세요. 원료는 왼쪽 투입구로, <b>에너지</b>는 위쪽 전원으로 들어가요.</p>${msg ? `<p class="${run >= 1 ? "" : "hint"}">${msg}</p>` : ""}${run >= 1 ? `<p><b>이산화 탄소 + 물 ──빛에너지──▶ 포도당 + 산소</b></p><p class="hint">빛은 원료가 아니라 광합성에 쓰이는 <b>에너지</b>예요.</p>` : ""}`; };
    const row = ctl(); const mk = () => { row.textContent = ""; IT.forEach(([k, n]) => row.append(bin(n, sel.has(k), () => { if (run > 0 && run < 1) return; sel.has(k) ? sel.delete(k) : sel.add(k); run = 0; msg = ""; mk(); say(); }))); };
    const go = () => { const bad = [...sel].filter(k => WHY[k]);
      if (bad.length) { msg = "멈췄어요! " + bad.map(k => `<b>${IT.find(x => x[0] === k)[1]}</b>: ${WHY[k]}`).join(" "); task("trap"); }
      else if (!sel.has("light")) msg = "공장에 에너지가 없어요. 광합성에는 <b>빛에너지</b>가 필요해요.";
      else if (!sel.has("co2") || !sel.has("water")) msg = `원료가 부족해요. ${sel.has("co2") ? "" : "공기 중에서 들어오는 기체 원료가 빠졌어요. "}${sel.has("water") ? "" : "뿌리로 흡수하는 원료가 빠졌어요."}`;
      else { run = .01; msg = "공장이 돌아가요! 포도당과 산소가 만들어졌어요."; setTimeout(() => { made++; task("run"); say(); }, 1500); }
      say(); };
    left.append(row, ctl(btn("공장 가동", go, "tg pri"), btn("비우기", () => { sel.clear(); run = 0; made = 0; msg = ""; mk(); say(); })));
    mk(); side(box, left, info); say();
  },

  /* 5-2 스마트팜 딸기 농장: 빛·이산화 탄소·온도를 조절해 광합성을 활발하게, 요금은 아끼기 */
  smartfarm(box, task) {
    const V = { L: 30, C: .04, T: 12 };
    const fL = () => Math.min(1, V.L / 70), fC = () => Math.min(1, V.C / .1), fT = () => V.T <= 25 ? Math.max(0, (V.T - 5) / 20) : V.T <= 33 ? 1 : Math.max(0, 1 - (V.T - 33) / 8);
    const rate = () => Math.round(100 * fL() * fC() * fT()), cost = () => Math.round(V.L * 8 + (V.C - .04) / .02 * 30 + (V.T - 5) * 12) * 10;
    const info = note(), left = h("div"); let shown = 0;
    stage(left, 640, 300, (c, dt, tt) => {
      const r = rate(); shown += (r - shown) * Math.min(1, dt * 3);
      c.fillStyle = "#eaf3ff"; c.fillRect(0, 0, 640, 300); c.fillStyle = "#cfe3c8"; c.fillRect(0, 250, 640, 50); T(c, "바깥: 겨울 5 °C, 흐림", 110, 18, 13, SUB);
      ln(c, [[30, 250], [30, 90], [210, 40], [390, 90], [390, 250]], "#8fb4d9", 4); c.fillStyle = "rgba(220,240,255,.5)"; c.beginPath(); c.moveTo(30, 250); c.lineTo(30, 90); c.lineTo(210, 40); c.lineTo(390, 90); c.lineTo(390, 250); c.fill();
      /* 엘이디등 */ rr(c, 110, 72, 200, 12, 6, "#555"); if (V.L) { const g = c.createLinearGradient(0, 84, 0, 230); g.addColorStop(0, `rgba(255,120,200,${V.L / 160})`); g.addColorStop(1, "rgba(255,120,200,0)"); c.fillStyle = g; c.fillRect(110, 84, 200, 146); }
      /* 이산화 탄소 통, 온풍기 */ rr(c, 44, 170, 30, 70, 8, "#c9cbd6", INK, 1.5); T(c, "CO₂", 59, 160, 12); for (let i = 0; i < Math.round(V.C * 40); i++) { const yy = 230 - ((tt * 25 + i * 17) % 120); dot(c, 85 + (i * 23) % 60, yy, 3, "rgba(120,120,140,.5)"); }
      rr(c, 340, 196, 38, 44, 8, V.T > 20 ? "#ffb3a0" : "#dfe4ee", INK, 1.5); T(c, V.T + "°", 359, 218, 13);
      /* 딸기 포기 */ for (let p = 0; p < 3; p++) { const x = 150 + p * 70; rr(c, x - 26, 226, 52, 24, 6, "#9b6b43"); for (let i = 0; i < 5; i++) leaf(c, x + (i - 2) * 9, 206 - (i % 2) * 10, 11, 6, (i - 2) * .5, shown > 15 ? GR : "#8fbf7a");
        const n = Math.round(shown / 25), rs = 3 + shown / 18; for (let i = 0; i < n; i++) { const bx = x - 16 + i * 11, by = 226 + (i % 2) * 2; c.beginPath(); c.moveTo(bx - rs * .8, by - rs * .3); c.quadraticCurveTo(bx, by - rs * 1.2, bx + rs * .8, by - rs * .3); c.lineTo(bx, by + rs); c.closePath(); c.fillStyle = "#e63946"; c.fill(); } }
      /* 계기판 */ rr(c, 420, 30, 200, 230, 16, "#fff", "#dad7ea", 2); T(c, "광합성량", 520, 54, 16); rr(c, 450, 70, 140, 22, 11, "#eef2f6"); rr(c, 450, 70, 140 * shown / 100, 22, 11, shown >= 90 ? GR : "#8fd19e"); T(c, Math.round(shown) + " / 100", 520, 108, 18, shown >= 90 ? OK : INK);
      T(c, "오늘 난방·조명 요금", 520, 146, 14, SUB); T(c, cost().toLocaleString() + "원", 520, 172, 22, RD);
      const sw = Math.min(5, Math.max(1, Math.round(shown / 20))); T(c, "딸기 " + "●".repeat(Math.round(shown / 20)) + "○".repeat(5 - Math.round(shown / 20)), 520, 210, 15, "#e63946"); T(c, ["아주 작아요", "작아요", "보통", "커요", "크고 달아요"][sw - 1], 520, 236, 13, SUB);
    });
    const say = () => { const r = rate(), tips = [];
      if (V.L > 70) tips.push("빛을 70 % 넘게 세게 해도 광합성량이 더 늘지 않아요. 요금만 올라가요.");
      if (V.C > .1) tips.push("이산화 탄소 농도를 0.1 % 넘게 높여도 광합성량이 더 늘지 않아요.");
      if (V.T > 33) tips.push("온도가 너무 높아요. 일정 온도를 넘으면 광합성량이 <b>급격히 줄어요</b>.");
      else if (V.T > 25) tips.push("25 °C를 넘게 데워도 광합성량은 그대로예요. 난방비만 늘어요.");
      if (r < 90 && V.T <= 33) tips.push(fL() < 1 && fC() < 1 && fT() < 1 ? "세 가지 환경요인이 모두 부족해요." : "아직 부족한 환경요인이 있어요. 하나만 좋아서는 광합성이 활발해지지 않아요.");
      if (r >= 90) task("grow"); if (r >= 90 && V.L <= 80 && V.C <= .12 && V.T <= 30) task("save");
      info.innerHTML = `<b class="t">딸기를 크고 달게!</b><p>스마트팜의 <b>빛의 세기</b>, <b>이산화 탄소 농도</b>, <b>온도</b>를 조절해 광합성량을 90 이상으로 만들어 보세요. 그다음 광합성량은 유지하면서 요금을 줄여 보세요.</p>${tips.map(t => `<p class="hint">${t}</p>`).join("")}${r >= 90 && !tips.length ? "<p>좋아요! 환경요인이 <b>모두 알맞게</b> 유지되어 광합성이 활발해요.</p>" : ""}<p class="hint">물도 광합성에 필요하지만 보통 식물 세포에 충분히 있어 여기서는 환경요인으로 다루지 않아요.</p>`; };
    left.append(range("빛의 세기", 0, 100, 10, V.L, " %", v => { V.L = v; say(); }), range("이산화 탄소", .04, .2, .02, V.C, " %", v => { V.C = v; say(); }), range("온도", 5, 45, 1, V.T, " °C", v => { V.T = v; say(); }));
    side(box, left, info); say();
  },

  /* 5-3 열화상 카메라: 눈 속에서 피는 앉은부채, 보온병 속 싹트는 콩 — 호흡으로 나오는 열 */
  thermal(box, task) {
    const SC = [
      { n: "눈 덮인 숲", r: [-5, 22], o: [["앉은부채 꽃", 300, 190, 34, 20, "꽃 부분이 주변보다 훨씬 따뜻해요(약 20 °C). 앉은부채는 호흡을 아주 활발하게 해서 열을 많이 내요. 그래서 눈을 녹이며 이른 봄에 꽃을 피워요."], ["바위", 470, 205, 40, -1, "바위는 살아 있지 않아 호흡하지 않아요. 주변 눈과 온도가 비슷해요."], ["나무줄기", 120, 140, 26, 0, "겨울잠 같은 상태의 나무는 호흡이 아주 느려 열이 거의 느껴지지 않아요."], ["눈", 0, 0, 0, -3, "바깥 눈의 온도예요."]] },
      { n: "보온병 실험 (하루 뒤)", r: [17, 33], o: [["싹트는 콩", 200, 160, 60, 31, "싹트는 콩은 살아 있어서 호흡으로 양분을 분해하며 열을 내요. 보온병이 열을 가두어 온도가 올라가요."], ["삶은 콩", 420, 160, 60, 21, "삶은 콩은 살아 있지 않아 호흡하지 않아요. 실내 온도와 거의 같아요."], ["실내 공기", 0, 0, 0, 21, "실내 공기 온도예요."]] }];
    let s = 0, cam = false, pick = null; const seen = [new Set(), new Set()], info = note(), left = h("div");
    const heat = t => { const [lo, hi] = SC[s].r, k = Math.max(0, Math.min(1, (t - lo) / (hi - lo))); const hue = k < .8 ? 250 - 250 * k / .8 : (k - .8) / .2 * 55; return `hsl(${hue},85%,${32 + 28 * k}%)`; };
    const S = stage(left, 600, 280, (c, dt, tt) => {
      const sc = SC[s], bgT = sc.o[sc.o.length - 1][4]; c.fillStyle = cam ? heat(bgT) : s ? "#f4efe6" : "#eef4fb"; c.fillRect(0, 0, 600, 280);
      if (s === 0) { if (!cam) { c.fillStyle = "#fff"; c.fillRect(0, 200, 600, 80); }
        const tr = sc.o[2]; rr(c, tr[1] - 16, 40, 32, 200, 8, cam ? heat(tr[4]) : "#7a5a3c"); leaf(c, tr[1], 50, 60, 30, 0, cam ? heat(-2) : "#e8eef5");
        const rk = sc.o[1]; c.beginPath(); c.ellipse(rk[1], rk[2], 48, 28, 0, 0, 7); c.fillStyle = cam ? heat(rk[4]) : "#9aa0aa"; c.fill();
        const sk = sc.o[0]; if (cam) { const g = c.createRadialGradient(sk[1], sk[2], 4, sk[1], sk[2], 70); g.addColorStop(0, heat(21)); g.addColorStop(.3, heat(15)); g.addColorStop(.7, heat(2)); g.addColorStop(1, heat(-3)); c.fillStyle = g; c.beginPath(); c.arc(sk[1], sk[2], 70, 0, 7); c.fill(); }
        else { c.fillStyle = "#e9e4ee"; c.beginPath(); c.ellipse(sk[1], sk[2] + 18, 52, 12, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(sk[1] - 26, sk[2] + 22); c.quadraticCurveTo(sk[1] - 30, sk[2] - 40, sk[1], sk[2] - 44); c.quadraticCurveTo(sk[1] + 30, sk[2] - 40, sk[1] + 26, sk[2] + 22); c.closePath(); c.fillStyle = "#6b2d5c"; c.fill(); dot(c, sk[1], sk[2] - 2, 11, "#e8c23a"); }
      } else {
        [[200, "싹트는 콩"], [420, "삶은 콩"]].forEach(([x, n], i) => { const t = sc.o[i][4]; rr(c, x - 50, 60, 100, 180, 22, cam ? heat(t) : "#c8ccd8", INK, 2); rr(c, x - 30, 40, 60, 24, 6, cam ? heat(t - 2) : "#8a8fa0"); if (!cam) { for (let j = 0; j < 8; j++) dot(c, x - 30 + (j % 4) * 20, 200 - Math.floor(j / 4) * 18, 8, i ? "#d8c49a" : "#e8e0a8", INK, 1); if (!i) for (let j = 0; j < 4; j++) ln(c, [[x - 30 + j * 20, 192], [x - 26 + j * 20, 176]], GR, 2); } T(c, n, x, 260, 15, cam ? "#fff" : INK); }); }
      if (pick) { const [n, x, y, , t] = pick; if (x) { dot(c, x, y, 6, null, "#fff", 3); ln(c, [[x - 12, y], [x + 12, y]], "#fff", 2); ln(c, [[x, y - 12], [x, y + 12]], "#fff", 2); } rr(c, 10, 10, 190, 34, 10, "rgba(0,0,0,.6)"); T(c, `${n} ${t} °C`, 105, 27, 16, "#fff"); }
      if (cam) { const g = c.createLinearGradient(440, 0, 590, 0); const [lo, hi] = SC[s].r; for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, heat(lo + (hi - lo) * i / 10)); rr(c, 440, 12, 150, 12, 6, g); T(c, "차가움", 452, 34, 11, "#fff"); T(c, "따뜻함", 578, 34, 11, "#fff"); }
    });
    S.cv.addEventListener("click", e => { const { x, y } = S.at(e), o = SC[s].o; pick = o.find(q => q[3] && Math.hypot(q[1] - x, q[2] - y) < q[3] + 20) || o[o.length - 1]; seen[s].add(pick[0]);
      if (s === 0 && pick[0] === "앉은부채 꽃") task("find"); if (s === 1 && seen[1].has("싹트는 콩") && seen[1].has("삶은 콩")) task("bean"); say(); });
    const say = () => { info.innerHTML = `<b class="t">${SC[s].n}</b><p>${cam ? "열화상 카메라로 보는 중이에요. 붉고 노란 곳이 따뜻한 곳이에요." : "‘열화상 카메라’를 켜고 그림을 눌러 온도를 재 보세요."}</p>${pick ? `<p><b>${pick[0]} ${pick[4]} °C</b> — ${pick[5]}</p>` : ""}<p class="hint">식물은 <b>호흡</b>으로 포도당을 분해해 생명활동에 필요한 에너지를 얻어요. 이때 에너지의 일부가 <b>열</b>로 나와요.</p>`; };
    left.append(pickRow([[0, "눈 덮인 숲"], [1, "보온병 실험"]], 0, v => { s = v; pick = null; say(); }), ctl(btn("열화상 카메라 켜기/끄기", e => { cam = !cam; e.currentTarget.classList.toggle("on", cam); say(); })));
    side(box, left, info); say();
  },

  /* 5-3 식물의 하루 24시간: 광합성량은 빛에 따라 바뀌고 호흡량은 늘 비슷하다 */
  daynight(box, task) {
    let t = 0; const R = 3, Lt = x => x > 6 && x < 18 ? Math.sin(Math.PI * (x - 6) / 12) : 0, P = x => 10 * Lt(x); const info = note(), left = h("div");
    stage(left, 660, 300, (c, dt, tt) => {
      const l = Lt(t), p = P(t), net = p - R; c.fillStyle = `rgb(${40 + 180 * l},${45 + 190 * l},${90 + 160 * l})`; c.fillRect(0, 0, 300, 300); c.fillStyle = "#8a6a45"; c.fillRect(0, 240, 300, 60);
      const a = Math.PI * (t - 6) / 12; if (l > 0) dot(c, 150 - Math.cos(a) * 120, 210 - Math.sin(a) * 170, 16, "#ffc400"); else dot(c, 240, 50, 13, "#f1f0c8");
      ln(c, [[150, 240], [150, 150]], "#1f8a3c", 6); for (let i = 0; i < 4; i++) leaf(c, 150 + (i % 2 ? 24 : -24), 225 - i * 22, 24, 9, i % 2 ? -.4 : .4);
      const big = Math.abs(net), w = 2 + big * .8, col = l ? INK : "#fff";
      if (net > .5) { arrow(c, 40, 120, 115, 165, "#888", w); T(c, "CO₂ 흡수", 50, 104, 14, col); arrow(c, 185, 165, 260, 120, BL, w); T(c, "O₂ 방출", 250, 104, 14, l ? BL : "#cfe0ff"); }
      else if (net < -.5) { arrow(c, 40, 120, 115, 165, BL, w); T(c, "O₂ 흡수", 50, 104, 14, l ? BL : "#cfe0ff"); arrow(c, 185, 165, 260, 120, "#bbb", w); T(c, "CO₂ 방출", 250, 104, 14, col); }
      else T(c, "기체 출입이 거의 없어 보여요", 150, 110, 15, col);
      T(c, `${t}시`, 30, 22, 18, col, "left");
      /* 그래프 */ const X = x => 340 + x / 24 * 290, Y = v => 250 - v * 18; rr(c, 310, 10, 340, 280, 12, "#fff", "#dad7ea", 2); ln(c, [[340, 50], [340, 250], [632, 250]], INK, 2);
      [0, 6, 12, 18, 24].forEach(x => T(c, x + "시", X(x), 266, 12, SUB)); T(c, "기체 교환 정도", 345, 34, 12, SUB, "left");
      const pts = []; for (let x = 0; x <= 24; x += .25) pts.push([X(x), Y(P(x))]); ln(c, pts, GR, 4); ln(c, [[X(0), Y(R)], [X(24), Y(R)]], RD, 4, [8, 6]);
      T(c, "광합성량", X(12), Y(10) - 12, 13, OK); T(c, "호흡량 (항상)", X(21), Y(R) - 14, 13, RD);
      ln(c, [[X(t), 50], [X(t), 250]], "rgba(35,32,70,.35)", 2); dot(c, X(t), Y(p), 6, GR, "#fff"); dot(c, X(t), Y(R), 6, RD, "#fff");
    });
    const say = () => { const p = P(t), net = p - R;
      if (p === 0) task("night"); if (t >= 11 && t <= 13) task("noon"); if (p > 0 && Math.abs(net) <= .5) task("dawn");
      info.innerHTML = `<b class="t">${t}시의 식물</b><p>${p === 0 ? "빛이 없어 <b>호흡만</b> 일어나요. 산소를 흡수하고 이산화 탄소를 내보내요." : Math.abs(net) <= .5 ? "빛이 약해 광합성량과 호흡량이 <b>비슷해요</b>. 광합성으로 나온 산소를 호흡에 거의 다 써서 기체 출입이 거의 없어 보여요." : net > 0 ? "빛이 세서 <b>광합성이 호흡보다 활발</b>해요. 그래서 이산화 탄소를 흡수하고 산소를 내보내요. 이때도 호흡은 일어나고 있어요!" : "빛이 약해 광합성보다 호흡이 많아요. 산소를 흡수하고 이산화 탄소를 내보내요."}</p><p>할 일: 밤, 한낮(11~13시), 기체 출입이 거의 없어 보이는 때를 찾아보세요.</p><p class="hint">빨간 점선을 보세요. 호흡은 낮과 밤 구분 없이 <b>항상</b> 비슷하게 일어나요.</p>`; };
    left.append(range("시각", 0, 23, 1, 0, "시", v => { t = v; say(); })); side(box, left, info); say();
  },

  /* 5-3 탐구: 광합성과 호흡의 관계 모식도 완성하기 (교과서 178쪽 색점토 모형 대신 카드) */
  cycle5(box, task) {
    const SL = [["e1", 125, 40, 120, ["빛에너지"]], ["t1", 255, 40, 96, ["포도당", "산소"]], ["t2", 355, 40, 96, ["포도당", "산소"]], ["b1", 255, 262, 96, ["이산화 탄소", "물"]], ["b2", 355, 262, 96, ["이산화 탄소", "물"]], ["e2", 480, 262, 190, ["생명활동에 필요한 에너지"]]];
    const CARDS = ["포도당", "산소", "이산화 탄소", "물", "빛에너지", "생명활동에 필요한 에너지"];
    const put = {}; let sel = null, msg = ""; const info = note(), left = h("div");
    const S = stage(left, 600, 300, c => {
      c.fillStyle = "#fbfaff"; c.fillRect(0, 0, 600, 300);
      rr(c, 40, 95, 170, 110, 20, "#d8f2d0", "#1f8a3c", 3); T(c, "광합성", 125, 135, 22, OK); T(c, "(엽록체)", 125, 168, 16, SUB);
      rr(c, 390, 95, 170, 110, 20, "#ffe1d6", "#c0532a", 3); T(c, "호흡", 475, 135, 22, "#a63c16"); T(c, "(주로 마이토콘드리아)", 475, 168, 14, SUB);
      arrow(c, 214, 80, 384, 80, OK, 4); arrow(c, 384, 222, 214, 222, "#a63c16", 4); arrow(c, 125, 58, 125, 90, "#e0a000", 4); arrow(c, 475, 210, 475, 244, "#e0a000", 4);
      SL.forEach(([id, x, y, w]) => { const v = put[id], on = sel === id; rr(c, x - w / 2, y - 16, w, 32, 10, v ? "#fff7cc" : on ? "#e9e6ff" : "#fff", on ? BL : v ? INK : "#b9b5d0", on ? 3 : 1.5); T(c, v || "?", x, y, v && v.length > 6 ? 12 : 16, v ? INK : SUB); });
    });
    const done = () => SL.filter(([id, , , , ok]) => ok.includes(put[id])).length;
    S.cv.addEventListener("click", e => { const { x, y } = S.at(e), s = SL.find(([, sx, sy, w]) => Math.abs(x - sx) < w / 2 + 4 && Math.abs(y - sy) < 20); if (s) { sel = s[0]; msg = ""; say(); } });
    const say = () => { const n = done(); info.innerHTML = `<b class="t">광합성과 호흡의 관계도</b><p>그림의 <b>?</b> 칸을 누른 뒤 아래 카드를 골라 넣어 보세요. (${n}/6)</p>${msg ? `<p class="hint">${msg}</p>` : ""}${n === 6 ? "<p>완성! 광합성으로 만든 <b>포도당과 산소</b>는 호흡에 쓰이고, 호흡으로 나온 <b>이산화 탄소와 물</b>은 다시 광합성에 쓰여요. 광합성은 빛에너지를 <b>흡수</b>해 양분에 저장하고, 호흡은 양분을 분해해 생명활동에 필요한 에너지를 <b>얻어요</b>.</p>" : ""}`;
      info.append(ctl(...CARDS.map(k => bin(k, false, () => { if (!sel) { msg = "먼저 그림에서 ? 칸을 누르세요."; say(); return; } const s = SL.find(q => q[0] === sel);
        if (!s[4].includes(k)) msg = s[0][0] === "e" ? "이 칸은 에너지가 들어가요. 광합성은 에너지를 흡수하고, 호흡은 에너지를 얻어요." : s[0][0] === "t" ? "광합성으로 만들어져 호흡에 쓰이는 물질을 생각해 보세요." : "호흡으로 만들어져 광합성에 쓰이는 물질을 생각해 보세요.";
        else if (Object.entries(put).some(([id, v]) => v === k && id !== sel)) msg = "그 카드는 이미 다른 칸에 있어요.";
        else { put[sel] = k; msg = ""; sel = SL.find(q => !put[q[0]])?.[0] || null; const n2 = done(); if (n2 >= 3) task("half"); if (n2 >= 6) task("all"); } say(); })))); };
    side(box, left, info); say();
  },

  /* 5-4 마트 장보기: 우리가 먹는 부분은 식물의 어느 기관이고, 양분을 어떤 형태로 저장할까? */
  market(box, task) {
    const IT = [["고구마", "뿌리", "녹말", "#b0526e", "고구마는 뿌리에 녹말을 저장해요."], ["감자", "줄기", "녹말", "#c9a26b", "감자는 뿌리가 아니라 <b>땅속줄기</b>예요! 감자에 눈(싹)이 나는 것이 그 증거예요."], ["양파", "잎", "포도당", "#d9a3c7", "양파에서 먹는 부분은 두껍게 겹친 <b>잎</b>이에요. 포도당을 저장해 단맛이 나요."], ["사탕수수", "줄기", "설탕", "#a7c97a", "사탕수수 줄기의 즙으로 설탕을 만들어요."], ["포도", "열매", "포도당", "#6b3fa0", "포도의 단맛은 포도당 덕분이에요. 이름도 ‘포도’당!"], ["딸기", "열매", "포도당", "#e63946", "딸기는 포도당을 저장해 달아요."], ["콩", "씨", "단백질", "#e8d49a", "콩은 씨에 단백질을 저장해 ‘밭에서 나는 고기’라고 불려요."], ["깨", "씨", "지방", "#f1e6c8", "깨를 짜면 참기름, 들기름이 나와요. 지방을 저장했기 때문이에요."], ["땅콩", "씨", "지방", "#d6a66b", "땅콩은 씨에 지방을 많이 저장해 고소해요. 땅콩버터가 기름진 까닭이에요."], ["쌀(벼)", "씨", "녹말", "#f4f1e8", "벼의 씨인 쌀은 녹말을 저장해요."]];
    const ORG = ["뿌리", "줄기", "잎", "열매", "씨"], FORM = ["포도당", "설탕", "녹말", "단백질", "지방"];
    let k = 0; const A = {}, ok = new Set(); const info = note(), left = h("div");
    stage(left, 600, 280, c => {
      const [n, o, , col] = IT[k], a = A[k] || {}; c.fillStyle = "#fffaf3"; c.fillRect(0, 0, 600, 280);
      rr(c, 20, 20, 200, 240, 18, "#fff", "#e8dcc8", 2); T(c, "장바구니", 120, 44, 14, SUB); dot(c, 120, 140, 54, col, INK, 2); T(c, n, 120, 222, 20);
      /* 식물 그림 */ const hit = a.o === o, on = nm => hit && nm === o, cl = nm => on(nm) ? RD : null;
      c.fillStyle = "#8a6a45"; c.fillRect(250, 200, 330, 80); ln(c, [[415, 200], [415, 70]], on("줄기") ? RD : "#3c8a3c", on("줄기") ? 10 : 7);
      [[395, 120, -.5], [435, 100, .5], [395, 150, -.6]].forEach(([x, y, r]) => leaf(c, x + (r < 0 ? -22 : 22), y, 26, 10, r, on("잎") ? RD : GR));
      dot(c, 455, 150, 16, on("열매") ? RD : "#f08a5d", INK, 1.5); T(c, "열매", 490, 150, 13, cl("열매") || SUB, "left");
      c.beginPath(); c.ellipse(380, 72, 18, 8, -.3, 0, 7); c.fillStyle = on("씨") ? RD : "#c9b27a"; c.fill(); T(c, "씨", 350, 60, 13, cl("씨") || SUB);
      ln(c, [[415, 200], [385, 250]], on("뿌리") ? RD : "#d9c7a8", on("뿌리") ? 6 : 4); ln(c, [[415, 200], [445, 255]], on("뿌리") ? RD : "#d9c7a8", on("뿌리") ? 6 : 4); ln(c, [[415, 200], [415, 262]], on("뿌리") ? RD : "#d9c7a8", on("뿌리") ? 6 : 4);
      T(c, "뿌리", 470, 262, 13, cl("뿌리") || "#fff", "left"); T(c, "줄기", 425, 186, 13, cl("줄기") || SUB, "left"); T(c, "잎", 330, 120, 13, cl("잎") || SUB);
      if (hit && a.f) T(c, `${o}에 ${a.f === IT[k][2] ? a.f : "?"} 저장`, 415, 24, 16, a.f === IT[k][2] ? OK : RD);
    });
    const say = () => { const [n, o, f, , why] = IT[k], a = A[k] || (A[k] = {}); info.innerHTML = `<b class="t">${n}</b><p>① 우리가 먹는 부분은 식물의 어느 기관일까?</p>`;
      info.append(ctl(...ORG.map(x => bin(x, a.o === x, () => { a.o = x; a.f = null; say(); }))));
      if (a.o && a.o !== o) info.append(h("p", { class: "hint" }, "다시 생각해 보세요. 땅속에 있다고 모두 뿌리는 아니에요."));
      if (a.o === o) { info.append(h("p", {}, "② 양분을 주로 어떤 형태로 저장할까?"), ctl(...FORM.map(x => bin(x, a.f === x, () => { a.f = x; if (x === f) { ok.add(k); if (ok.size >= 3) task("three"); if (ok.size >= IT.length) task("all"); } say(); }))));
        if (a.f) { const p = h("p", { class: a.f === f ? "" : "hint" }); p.innerHTML = a.f === f ? "맞아요! " + why : "다시 골라 보세요. 맛을 떠올리면 힌트가 돼요 (단맛, 고소한 맛, 밥맛…)."; info.append(p); } }
      info.append(h("p", { class: "hint" }, `장바구니 ${ok.size}/${IT.length} 완료`)); };
    left.append(pickRow(IT.map((x, j) => [j, x[0]]), 0, v => { k = v; say(); })); side(box, left, info); say();
  },

  /* 5-4 사과 솎아내기: 잎에서 만든 양분을 열매 몇 개가 나누어 가질까? (교과서 181쪽 사고력) */
  thinning(box, task) {
    let n = 12, L = 30; const AP = [[250, 150], [330, 160], [290, 190], [370, 130], [210, 120], [400, 175], [350, 200], [240, 185], [310, 120], [420, 140], [270, 225], [380, 225]];
    const LV = Array.from({ length: 40 }, (_, i) => [200 + ((i * 37) % 240), 70 + ((i * 53) % 150), (i * 1.7) % 3]); const flow = [];
    const share = () => L / n, info = note(), left = h("div");
    stage(left, 600, 300, (c, dt) => {
      c.fillStyle = "#eef8ff"; c.fillRect(0, 0, 600, 300); c.fillStyle = "#cfe3c8"; c.fillRect(0, 270, 600, 30);
      rr(c, 300, 180, 28, 92, 6, "#7a5a3c"); c.beginPath(); c.ellipse(315, 150, 150, 105, 0, 0, 7); c.fillStyle = "#cfe8c5"; c.fill();
      LV.slice(0, L).forEach(([x, y, a]) => leaf(c, x, y, 13, 6, a));
      if (Math.random() < dt * L / 3 && flow.length < 60) { const [x, y] = LV[Math.floor(Math.random() * L)], j = Math.floor(Math.random() * n); flow.push({ x, y, to: AP[j], t: 0 }); }
      for (let i = flow.length - 1; i >= 0; i--) { const f = flow[i]; f.t += dt * .8; if (f.t >= 1 || AP.indexOf(f.to) >= n) { flow.splice(i, 1); continue; } dot(c, f.x + (f.to[0] - f.x) * f.t, f.y + (f.to[1] - f.y) * f.t, 3, "#ffb703"); }
      const r = Math.min(24, 5 + 3.4 * Math.sqrt(share())); AP.slice(0, n).forEach(([x, y]) => { dot(c, x, y, r, "#e63946", INK, 1.5); ln(c, [[x, y - r], [x + 3, y - r - 6]], "#5a3c22", 2); });
      rr(c, 470, 20, 120, 110, 12, "#fff", "#dad7ea", 2); T(c, "열매 하나가", 530, 40, 13, SUB); T(c, "받는 양분", 530, 58, 13, SUB); T(c, share().toFixed(1), 530, 86, 24, RD); const st = Math.max(1, Math.min(5, Math.round(share() / 2.5))); T(c, "당도 " + "★".repeat(st), 530, 114, 13, "#e0a000");
    });
    const say = () => { const s = share(); if (n <= 3) task("few"); if (L <= 15) task("leaf");
      info.innerHTML = `<b class="t">사과 농부가 되어 보자</b><p>잎은 광합성으로 양분을 만들어요. 양분은 설탕으로 바뀌어 체관을 따라 열매로 가서 저장돼요.</p><p>지금 잎 ${L}장이 만든 양분을 열매 <b>${n}개</b>가 나누어 가져요. 열매 하나가 받는 양분: <b>${s.toFixed(1)}</b></p><p>${n <= 3 ? "열매를 솎아 내니 남은 열매 하나하나에 양분이 많이 저장되어 크고 달아져요." : L <= 15 ? "잎이 줄면 광합성으로 만드는 양분이 줄어 열매가 작아져요. 잎은 양분 공장이에요!" : "열매 수와 잎 수를 바꿔 보세요."}</p><p class="hint">할 일: ① 열매를 3개 이하로 솎아 내기 ② 잎을 15장 이하로 줄여 보기</p>`; };
    left.append(range("남길 열매", 1, 12, 1, n, "개", v => { n = v; say(); }), range("잎의 수", 5, 40, 5, L, "장", v => { L = v; say(); })); side(box, left, info); say();
  }
};
