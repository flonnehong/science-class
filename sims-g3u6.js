/* 3학년 6단원 생식과 유전 움직이는 모형 (2026-12-06).
   2022 개정 교육과정 [9과21-01]~[9과21-05]와 비상교육 중학교 과학 3 차례(6단원 9개 소단원)에 맞추었다.
   - 염색체는 어머니에게서 온 것을 분홍, 아버지에게서 온 것을 파랑으로 칠해 상동 염색체를 쉽게 구별하게 했다.
   - 유전 모의 활동의 얼굴 형질은 ‘형질마다 유전자 한 쌍으로 정해진다’고 가정한 모형이다.
   각 함수는 box 안에 모형을 만들고, task(이름)을 부르면 할 일 하나를 해낸 것으로 친다 */
import { h } from "./fb.js";
import { stage, T, rr, ln, arrow, range, INK } from "./sims.js";
const SUB = "#58547a", OK = "#0b6b33", RD = "#d93a47", BL = "#2265c9", OR = "#e07a1f", HI = "#ffb300";
const MOM = "#e0558a", DAD = "#3a78d8";
const dot = (c, x, y, r, f, s, lw = 2) => { c.beginPath(); c.arc(x, y, Math.max(.1, r), 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
const ell = (c, x, y, rx, ry, f, s, lw = 2) => { c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
const side = (box, left, right) => box.append(h("div", { class: "side" }, left, right));
const note = () => h("div", { class: "why", "aria-live": "polite" });
const btn = (t, f, cls = "tg") => h("button", { type: "button", class: cls, onclick: f }, t);
const ctl = (...a) => h("div", { class: "controls" }, ...a);
const bin = (t, on, f) => btn(t, f, "bin" + (on ? " on" : ""));
const pickRow = (items, on, f) => { const row = ctl(); items.forEach(([v, t]) => row.append(bin(t, v === on, e => { [...row.children].forEach(b => b.classList.toggle("on", b === e.currentTarget)); f(v); }))); return row; };
const askRow = (lab, items, f) => { const row = ctl(h("b", { class: "qlab" }, lab)); items.forEach(([v, t]) => row.append(btn(t, e => { [...row.querySelectorAll("button")].forEach(b => b.classList.toggle("on", b === e.currentTarget)); f(v); }, "bin"))); return row; };
const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const mix = (a, b, t) => a + (b - a) * t;
const tag = (c, x, y, tx, ty, s, col = INK) => { ln(c, [[x, y], [tx, ty]], col, 1.5); const w = s.length * 13 + 16; rr(c, tx - w / 2, ty - 12, w, 24, 8, "#fff", col, 1.5); T(c, s, tx, ty, 13, col); };

/* 염색체: 염색 분체 두 개가 붙은 모양 (sep: 두 염색 분체 사이 거리) */
const rod = (c, x, y, len, col, w = 9, rot = 0, band = []) => { c.save(); c.translate(x, y); c.rotate(rot); rr(c, -w / 2, -len / 2, w, len, w / 2, col, "rgba(0,0,0,.35)", 1); c.fillStyle = "rgba(255,255,255,.6)"; band.forEach(b => c.fillRect(-w / 2 + 1, -len / 2 + b * len, w - 2, 3)); c.restore(); };
const chrom = (c, x, y, len, col, w = 9, rot = 0, band = []) => { c.save(); c.translate(x, y); c.rotate(rot); rod(c, -w / 2 - .5, 0, len, col, w, 0, band); rod(c, w / 2 + .5, 0, len, col, w, 0, band); dot(c, 0, 0, w * .5, col, "rgba(0,0,0,.45)", 1); c.restore(); };
/* 풀어진 염색체(가는 실 모양) */
/* 교과서 모형 염색 분체 한 가닥: dir 쪽으로 꺾인 > 모양 (X자의 반쪽, 후기에는 V자) */
const sis = (c, x, y, len, col, w, dir, d) => { c.save(); c.lineCap = "round"; c.lineJoin = "round"; const P = () => { c.beginPath(); c.moveTo(x - dir * d, y - len / 2); c.lineTo(x, y); c.lineTo(x - dir * d, y + len / 2); }; P(); c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = w + 2; c.stroke(); P(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.restore(); };
/* X자 염색체: 염색 분체 두 가닥이 동원체에서 붙음 */
const xchrom = (c, x, y, len, col, w = 9, rot = 0, band = []) => { c.save(); c.translate(x, y); c.rotate(rot); const g = w * .55, d = len * .22; sis(c, -g, 0, len, col, w, 1, d); sis(c, g, 0, len, col, w, -1, d);
  /* 띠무늬: 두 가닥의 같은 높이에 같은 무늬 */ c.strokeStyle = "rgba(255,255,255,.65)"; c.lineWidth = Math.max(2, w * .18); band.forEach(b => { const yy = -len / 2 + b * len, k = Math.abs(yy) / (len / 2); [-1, 1].forEach(sg => { const xx = sg * (g + d * k); c.beginPath(); c.moveTo(xx - w * .42, yy); c.lineTo(xx + w * .42, yy); c.stroke(); }); });
  dot(c, 0, 0, w * .45, col, "rgba(0,0,0,.45)", 1); c.restore(); };
const thread = (c, x, y, len, col, seed = 0) => { c.beginPath(); for (let i = 0; i <= 24; i++) { const t = i / 24; c.lineTo(x + Math.sin(t * 9 + seed) * 8, y - len * .6 + t * len * 1.2); } c.strokeStyle = col; c.lineWidth = 2; c.stroke(); };
/* 완두 씨: 둥근/주름진, 노란/초록 */
const seed = (c, x, y, r, round, yellow = true) => { c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, rr2 = round ? r : r * (.84 + .12 * Math.sin(a * 7) + .05 * Math.sin(a * 3)); c.lineTo(x + rr2 * Math.cos(a), y + rr2 * Math.sin(a)); } c.fillStyle = yellow ? "#f2d23c" : "#86c35a"; c.fill(); c.strokeStyle = yellow ? "#b09010" : "#4a8a2a"; c.lineWidth = 1.5; c.stroke(); };
/* 가로 막대 그래프 한 줄 */
const bar = (c, x, y, w, k, col, lab, val) => { rr(c, x, y, w, 16, 5, "#eee"); rr(c, x, y, Math.max(0, w * k), 16, 5, col); T(c, lab, x - 8, y + 8, 13, INK, "right"); T(c, val, x + w + 8, y + 8, 13, SUB, "left"); };

export const SIMS_G3U6 = {
  /* 6-1 세포가 커지지 않고 분열하는 까닭: 겉넓이와 부피의 관계, 우무 조각 실험 */
  cellsize(box, task) {
    let n = 1, soak = -9, now = 0, s1 = false, s5 = false, msg = ""; const info = note(), left = h("div");
    const cube = (c, x, y, s, col) => { const d = s * .45; c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.rect(x, y - s, s, s); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + d, y - s - d); c.lineTo(x + s + d, y - s - d); c.lineTo(x + s, y - s); c.closePath(); c.fillStyle = "#ffe6a0"; c.fill(); c.stroke(); c.beginPath(); c.moveTo(x + s, y); c.lineTo(x + s + d, y - d); c.lineTo(x + s + d, y - s - d); c.lineTo(x + s, y - s); c.closePath(); c.fillStyle = "#f0c860"; c.fill(); c.stroke(); };
    stage(left, 600, 300, (c, dt, tt) => {
      now = tt; c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 300);
      const s = n * 26; cube(c, 40, 190, s, "#ffd76a");
      T(c, `한 변 ${n} cm`, 40 + s / 2, 210, 14);
      const SA = 6 * n * n, V = n ** 3;
      [["겉넓이", `${SA} cm²`], ["부피", `${V} cm³`], ["겉넓이 ÷ 부피", (SA / V).toFixed(2)]].forEach(([a, b], i) => { const ry = c.ph ? 240 + i * 27 : 238 + i * 22; T(c, a, c.ph ? 14 : 70, ry, 13, SUB, "left"); T(c, b, c.ph ? 286 : 210, ry, 14, i === 2 ? RD : INK, "right"); });
      ln(c, [[300, 10], [300, 290]], "#e0dcef", 2);
      T(c, "우무 조각 실험 (자른 단면)", 450, 18, 14, SUB);
      const k = clamp((tt - soak) / 2.5, 0, 1), dep = .4 * k;
      [[1, 330], [2, 380], [3, 470]].forEach(([m, x]) => { const p = m * 28; rr(c, x, 150 - p / 2, p, p, 2, "#fff8de", INK, 1.5); const dd = dep * 28; c.fillStyle = "rgba(170,60,170,.65)"; c.fillRect(x, 150 - p / 2, p, dd); c.fillRect(x, 150 + p / 2 - dd, p, dd); c.fillRect(x, 150 - p / 2, dd, p); c.fillRect(x + p - dd, 150 - p / 2, dd, p); T(c, `${m} cm`, x + p / 2, 150 + p / 2 + 14, 12, SUB); if (k >= 1) { const f = 1 - Math.max(0, (m - 2 * .4) / m) ** 3; T(c, `${Math.round(f * 100)}%`, x + p / 2, 230, 15, "#9a2a9a"); } });
      if (k >= 1) T(c, "물질이 스며든 부피의 비율", 450, 256, 12, "#9a2a9a");
    }, { auto: 1, v: [[0, 0, 600, 312]] });
    const say = () => { info.innerHTML = `<b class="t">세포는 왜 커지지 않고 분열할까?</b><p>세포를 정육면체로 생각해요. 한 변의 길이를 바꾸며 <b>겉넓이 ÷ 부피</b>가 어떻게 변하는지 보세요.</p><p>오른쪽은 크기가 다른 우무 조각을 색소 물에 담가 둔 뒤 자른 모습이에요.</p>${msg}`; };
    left.append(range("한 변의 길이", 1, 5, 1, 1, " cm", v => { n = v; if (v === 1) s1 = true; if (v === 5) s5 = true; if (s1 && s5) { task("size"); msg = "<p>세포가 커질수록 <b>부피에 비해 겉넓이가 작아져요</b>(겉넓이 ÷ 부피 ↓).</p>"; } say(); }),
      ctl(btn("우무 조각 10분 담그기 🧪", () => { soak = now; setTimeout(() => { task("soak"); msg = "<p>색소는 모두 같은 깊이만큼 스며들었지만, <b>작은 조각일수록</b> 물질이 스며든 부피의 비율이 커요.</p>"; say(); }, 2600); })),
      askRow("세포가 일정한 크기가 되면 분열하는 까닭은?", [[0, "부피에 비해 겉넓이가 작아져 물질 교환이 불리해서"], [1, "세포가 무거워져서"], [2, "겉넓이가 너무 커져서"]], v => { msg = v === 0 ? (task("q"), "<p>⭕ 세포는 겉면(세포막)으로 양분과 산소를 받고 노폐물을 내보내요. 세포가 커지면 부피에 비해 겉넓이가 작아져 <b>물질 교환이 불리</b>해지므로, 일정 크기가 되면 <b>분열</b>하여 세포 수를 늘려요.</p>") : "<p>❌ 겉넓이 ÷ 부피의 변화를 다시 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 6-2 염색체 확대와 상동 염색체 짝 맞추기 */
  karyo(box, task) {
    const PAIR = [[82, [.15, .5, .75]], [70, [.3, .62]], [58, [.2, .45, .8]], [46, [.5]], [34, [.3, .7]]];
    const pos = [[70, 80, 2, 1], [190, 150, 0, 0], [310, 70, 4, 1], [430, 150, 1, 0], [540, 90, 3, 0], [130, 160, 3, 1], [250, 70, 1, 1], [370, 160, 2, 0], [490, 70, 0, 1], [560, 170, 4, 0]];
    let sel = -1, done = new Set(), zoom = false, msg = ""; const info = note(), left = h("div");
    const g = stage(left, 600, 300, (c, dt, tt) => {
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 300);
      if (zoom) {
        xchrom(c, 220, 150, 200, MOM, 30, 0, [.2, .45, .7]);
        tag(c, 174, 80, 90, 40, "염색 분체", BL); tag(c, 266, 80, 350, 40, "염색 분체", BL);
        tag(c, 196, 140, 80, 200, "유전자", OR); tag(c, 228, 150, 330, 150, "동원체", SUB);
        ln(c, [[278, 210], [334, 210]], SUB, 1.5); c.beginPath(); for (let i = 0; i < 80; i++) { const x = 340 + i * 3; c.lineTo(x, 210 + Math.sin(i * .6) * 10); } c.strokeStyle = "#7a5ad8"; c.lineWidth = 3; c.stroke(); c.beginPath(); for (let i = 0; i < 80; i++) { const x = 340 + i * 3; c.lineTo(x, 210 - Math.sin(i * .6) * 10); } c.strokeStyle = "#5aa8d8"; c.stroke();
        T(c, "DNA (유전 정보가 저장된 물질)", 460, 240, 13, "#5a3ab8");
        T(c, "염색체 = DNA + 단백질", 460, 120, 15);
        return;
      }
      T(c, "모양과 크기가 같은 염색체 두 개를 차례로 눌러 짝을 지어 보세요", 300, 16, 13, SUB);
      ln(c, [[0, 226], [600, 226]], "#e0dcef", 2);
      pos.forEach(([x, y, p, m], i) => { if (done.has(p)) return; const [L, b] = PAIR[p]; if (i === sel) { dot(c, x, y, L / 2 + 10, "rgba(255,179,0,.18)", HI, 3); } xchrom(c, x, y, L, m ? MOM : DAD, 9, 0, b); T(c, String(i + 1), x + L * .22 + 16, y - L / 2 + 2, 11, SUB); });
      PAIR.forEach(([L, b], p) => { const x = 70 + p * 115; T(c, `${p + 1}번`, x, 290, 12, SUB); if (done.has(p)) { xchrom(c, x - 17, 260, L * .45, MOM, 6, 0, b); xchrom(c, x + 17, 260, L * .45, DAD, 6, 0, b); } else rr(c, x - 36, 236, 72, 46, 8, null, "#d8d4e8", 1.5); });
    });
    const pick = i => { if (zoom || done.has(pos[i][2])) return; if (sel < 0) { sel = i; return; } if (sel === i) { sel = -1; return; } const a = pos[sel], b = pos[i]; if (a[2] === b[2]) { done.add(a[2]); msg = `<p>⭕ 짝을 찾았어요! (${done.size} / 5)</p>`; if (done.size === 5) task("pair"); } else msg = "<p>❌ 크기와 띠무늬가 같은지 다시 보세요.</p>"; sel = -1; say(); };
    g.cv.addEventListener("pointerdown", e => { const { x, y } = g.at(e); let best = -1, bd = 40; pos.forEach(([px, py, p], i) => { if (done.has(p)) return; const d = Math.hypot(px - x, (py - y) * .5); if (d < bd) { bd = d; best = i; } }); if (best >= 0) pick(best); });
    const say = () => { info.innerHTML = `<b class="t">염색체와 유전자</b><p>${zoom ? "염색체를 확대한 모습이에요. 세포가 분열할 때 염색체는 <b>두 가닥의 염색 분체</b>로 되어 있어요. 유전자는 DNA의 특정 부분에 있어요." : "분홍 = 어머니에게서, 파랑 = 아버지에게서 받은 염색체예요. 크기와 모양이 같은 두 염색체(<b>상동 염색체</b>)를 짝지어 보세요."}</p>${msg}`; };
    left.append(pickRow([[false, "짝 맞추기"], [true, "염색체 확대 🔍"]], false, v => { zoom = v; if (v) task("zoom"); say(); }),
      ctl(...pos.map((_, i) => btn(`${i + 1}`, () => pick(i), "bin sm"))),
      askRow("상동 염색체의 뜻으로 옳은 것은?", [[0, "한 염색체를 이루는 두 가닥"], [1, "모양과 크기가 같은 한 쌍의 염색체로, 부모에게서 하나씩 받은 것"], [2, "성별을 결정하는 염색체"]], v => { msg = v === 1 ? (task("q"), "<p>⭕ 상동 염색체는 <b>부모에게서 하나씩</b> 물려받은 모양과 크기가 같은 염색체 한 쌍이에요. 한 염색체를 이루는 두 가닥은 <b>염색 분체</b>예요.</p>") : "<p>❌ 짝 맞추기에서 분홍과 파랑 염색체의 관계를 떠올려 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 6-3 체세포분열 과정 */
  mitosis(box, task) {
    const L = [46, 28, 46, 28], C = [MOM, MOM, DAD, DAD], YM = [72, 122, 176, 228];
    const P0 = [[278, 128, -.5], [322, 124, .6], [282, 176, .3], [318, 172, -.7]];
    const POSE = [
      i => ({ x: P0[i][0], y: P0[i][1], r: P0[i][2], c: 0, s: 0 }),
      i => ({ x: P0[i][0] + (i % 2 ? 12 : -12), y: P0[i][1], r: P0[i][2], c: 1, s: 0 }),
      i => ({ x: 300, y: YM[i], r: 0, c: 1, s: 0 }),
      i => ({ x: 300, y: 150 + (YM[i] - 150) * .95, r: 0, c: 1, s: 160 }),
      i => ({ x: 300, y: 150 + (YM[i] - 150) * .6, r: 0, c: .6, s: 190 }),
      i => ({ x: 300, y: 150 + (YM[i] - 150) * .5, r: 0, c: 0, s: 190 })];
    const NAME = ["간기", "전기", "중기", "후기", "말기", "세포질 분열"];
    const DESC = ["핵막이 있고 염색체가 가는 실처럼 풀어져 있어요. 분열을 준비하며 <b>DNA를 복제</b>해요.", "핵막이 사라지고, 염색체가 굵고 짧게 뭉쳐 <b>두 가닥의 염색 분체</b>로 된 모습이 보여요.", "염색체가 세포 <b>가운데(적도면)에 한 줄로</b> 늘어서요. 염색체를 관찰하기 가장 좋은 시기예요.", "<b>염색 분체가 나뉘어</b> 세포의 양쪽 끝으로 이동해요.", "염색체가 다시 풀어지고, 핵막이 생겨 <b>핵이 두 개</b>가 돼요.", "세포질이 나뉘어 <b>딸세포 두 개</b>가 만들어져요. 딸세포의 염색체 수는 모세포와 같아요."];
    let v = 0, goal = 0, plant = false, seen = 0, q1 = false, q2 = false, msg = ""; const info = note(), left = h("div");
    stage(left, 600, 300, (c, dt) => {
      v += clamp(goal - v, -dt * 1.2, dt * 1.2);
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 300);
      const i0 = Math.floor(v), f = ease(v - i0), i1 = Math.min(5, i0 + 1);
      const sv = (a, b) => mix(a, b, f), stg = (arr) => sv(arr[i0], arr[i1]);
      const pinch = stg([0, 0, 0, 0, .35, 1]);
      if (plant) { rr(c, 150, 30, 300, 240, 6, "#f3fbe8", "#6a9a3a", 3); if (pinch > 0) ln(c, [[300, 150 - 118 * pinch], [300, 150 + 118 * pinch]], "#6a9a3a", 4); }
      else { const cx = 95 * pinch, r = 118 - 38 * pinch; dot(c, 300 - cx, 150, r, "#fff1f4"); dot(c, 300 + cx, 150, r, "#fff1f4"); c.save(); c.strokeStyle = "#d98aa0"; c.lineWidth = 3; [-1, 1].forEach(sg => { c.beginPath(); c.arc(300 + sg * cx, 150, r, 0, 7); c.stroke(); }); c.restore(); if (pinch > 0 && pinch < 1) { dot(c, 300 - cx, 150, r - 2, "#fff1f4"); dot(c, 300 + cx, 150, r - 2, "#fff1f4"); } }
      const nm = stg([1, .3, 0, 0, 0, 0]); if (nm > .05) { c.save(); c.globalAlpha = nm; c.setLineDash(nm < .9 ? [6, 6] : []); dot(c, 300, 150, 58, "rgba(255,235,200,.6)", "#c49058", 2.5); c.restore(); }
      const nm2 = stg([0, 0, 0, 0, .6, 1]); if (nm2 > .05) { c.save(); c.globalAlpha = nm2; [205, 395].forEach(x => dot(c, x, 150, 42, "rgba(255,235,200,.6)", "#c49058", 2.5)); c.restore(); }
      const sp = stg([0, .4, 1, 1, .3, 0]); if (sp > .05) { c.save(); c.globalAlpha = sp * .7; [192, 408].forEach(px => { for (let k = 0; k < 4; k++) ln(c, [[px, 150], [300 + (px < 300 ? -1 : 1) * stg([0, 0, 6, 85, 95, 95]), stg([150, 150, YM[k], 150 + (YM[k] - 150) * .95, 150 + (YM[k] - 150) * .6, 150])]], "#9aa3b8", 1.2); dot(c, px, 150, 4, "#9aa3b8"); }); c.restore(); }
      for (let i = 0; i < 4; i++) {
        const A = POSE[i0](i), B = POSE[i1](i), p = { x: mix(A.x, B.x, f), y: mix(A.y, B.y, f), r: mix(A.r, B.r, f), c: mix(A.c, B.c, f), s: mix(A.s, B.s, f) };
        if (p.c < .99) { c.save(); c.globalAlpha = 1 - p.c; if (p.s > 20) { thread(c, p.x - p.s / 2 - 5, p.y, L[i] * .9, C[i], i); thread(c, p.x + p.s / 2 + 5, p.y, L[i] * .9, C[i], i + 2); } else thread(c, p.x, p.y, L[i] * 1.1, C[i], i); c.restore(); }
        if (p.c > .01) { c.save(); c.globalAlpha = p.c; if (p.s > 2) { sis(c, p.x - p.s / 2 - 5, p.y, L[i], C[i], 9, -1, L[i] * .26); sis(c, p.x + p.s / 2 + 5, p.y, L[i], C[i], 9, 1, L[i] * .26); } else xchrom(c, p.x, p.y, L[i], C[i], 9, p.r); c.restore(); }
      }
      const cur = Math.round(v); T(c, NAME[cur], 520, 30, 20, BL); T(c, `${cur + 1} / 6`, 520, 56, 13, SUB);
      T(c, cur >= 5 ? "딸세포마다 염색체 4개" : "염색체 4개 (2쌍)", 520, 270, 13, SUB);
    });
    const say = () => { const cur = Math.round(goal); info.innerHTML = `<b class="t">체세포분열</b><p><b>${NAME[cur]}</b>: ${DESC[cur]}</p>${msg}`; };
    left.append(ctl(btn("◀ 이전", () => { goal = Math.max(0, goal - 1); msg = ""; say(); }), btn("다음 단계 ▶", () => { goal = Math.min(5, goal + 1); seen = Math.max(seen, goal); if (seen === 5) task("all"); msg = ""; say(); }), btn("처음", () => { goal = 0; v = 0; msg = ""; say(); })),
      pickRow([[false, "동물 세포"], [true, "식물 세포"]], false, x => { plant = x; msg = x ? "<p>식물 세포는 세포 가운데에 <b>세포판</b>이 생겨 세포질이 나뉘어요.</p>" : "<p>동물 세포는 세포막이 <b>바깥에서 안쪽으로 오므라들어</b> 세포질이 나뉘어요.</p>"; say(); }),
      askRow("염색체를 관찰하기 가장 좋은 시기는?", NAME.slice(0, 5).map((n, i) => [i, n]), x => { if (x === 2) { q1 = true; msg = "<p>⭕ 중기에는 염색체가 가장 굵고 짧으며 가운데에 늘어서 있어 관찰하기 좋아요.</p>"; } else msg = "<p>❌ 염색체가 가운데에 한 줄로 늘어선 시기를 찾아보세요.</p>"; if (q1) task("meta"); say(); }),
      askRow("딸세포 하나의 염색체 수는?", [[2, "2개 (절반)"], [4, "4개 (같다)"], [8, "8개 (두 배)"]], x => { if (x === 4) { q2 = true; task("count"); msg = "<p>⭕ 염색 분체가 똑같이 나뉘어 들어가므로 딸세포는 모세포와 <b>염색체 수와 유전 정보가 같아요</b>.</p>"; } else msg = "<p>❌ 마지막 단계에서 딸세포 하나에 든 염색체를 세어 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 6-3 양파 뿌리 끝 현미경 관찰: 세포의 시기 구별하기 */
  onion(box, task) {
    const PH = ["간기", "전기", "중기", "후기", "말기"];
    const CW = 82, CH = 58, cells = []; for (let r = 0; r < 6; r++) for (let k = -1; k < 7; k++) { const x = 134 + k * 84 + (r % 2) * 42, y = -16 + r * 60; if (Math.hypot(x + CW / 2 - 300, y + CH / 2 - 150) < 150) cells.push({ x, y, p: 0 }); }
    /* 시야 안 세포 14개 중 시기를 맞힐 세포 다섯 개 (나머지는 대부분 간기) */
    const T5 = [[7, 2], [9, 3], [3, 1], [10, 4], [6, 0]];
    T5.forEach(([i, p]) => { cells[i].p = p; }); cells[11].p = 1; cells[2].p = 2;
    let cur = 0, tally = [0, 0, 0, 0, 0], msg = "", why = false; const info = note(), left = h("div");
    const DK = "#8a2a5a";
    /* 교과서 모형: X자 염색체(염색 분체 두 가닥이 동원체에서 붙음), 후기에는 V자 염색체가 양 끝으로 */
    const X = (c, x, y, sz, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot); c.strokeStyle = DK; c.lineWidth = 3; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(-sz * .45, -sz); c.quadraticCurveTo(-sz * .1, 0, -sz * .45, sz); c.moveTo(sz * .45, -sz); c.quadraticCurveTo(sz * .1, 0, sz * .45, sz); c.stroke(); dot(c, 0, 0, 2, DK); c.restore(); };
    const V = (c, x, y, sz, dir) => { c.save(); c.translate(x, y); c.strokeStyle = DK; c.lineWidth = 3; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(-dir * sz, -sz * .7); c.lineTo(0, 0); c.lineTo(-dir * sz, sz * .7); c.stroke(); c.restore(); };
    const SP = "rgba(140,60,100,.35)";
    const chromatin = (c, x, y, r) => { c.save(); c.fillStyle = "rgba(138,42,90,.55)"; for (let j = 0; j < 16; j++) { const t = j * 2.4, q = r * .75 * Math.sqrt((j + 1) / 17); c.beginPath(); c.arc(x + q * Math.cos(t), y + q * Math.sin(t), 1.1, 0, 7); c.fill(); } c.restore(); };
    const spindle = (c, x0, x1, cy, ys) => { c.save(); c.strokeStyle = SP; c.lineWidth = 1; ys.forEach(dy => { c.beginPath(); c.moveTo(x0, cy); c.lineTo((x0 + x1) / 2, cy + dy); c.lineTo(x1, cy); c.stroke(); }); c.restore(); };
    const drawCell = (c, { x, y, p }) => {
      rr(c, x, y, CW, CH, 4, "rgba(255,230,240,.9)", "#c07a9a", 1.6); const cx = x + CW / 2, cy = y + CH / 2;
      if (p === 0) { /* 간기: 핵막이 뚜렷하고 염색체는 실처럼 풀려 있어 보이지 않음, 인 */ dot(c, cx, cy, 15, "#efc3d5", DK, 1.6); chromatin(c, cx, cy, 15); dot(c, cx + 4, cy - 3, 4, DK); }
      if (p === 1) { /* 전기: 핵막이 사라지고 X자 염색체가 나타남 */ c.save(); c.setLineDash([3, 3]); dot(c, cx, cy, 21, null, "#c07a9a", 1.2); c.restore(); [[-9, -8, .5], [8, -9, -.6], [-8, 9, -.4], [9, 8, .7]].forEach(([dx, dy, r]) => X(c, cx + dx, cy + dy, 6.5, r)); }
      if (p === 2) { /* 중기: X자 염색체가 세포 가운데에 한 줄로, 방추사 */ const ys = [-20, -7, 7, 20]; spindle(c, x + 6, x + CW - 6, cy, ys); ys.forEach(dy => X(c, cx, cy + dy, 5.5, Math.PI / 2)); }
      if (p === 3) { /* 후기: 염색 분체가 나뉘어 양 끝으로 (V자) */ const ys = [-19, -6, 7, 20]; [-1, 1].forEach(sg => { c.save(); c.strokeStyle = SP; c.lineWidth = 1; ys.forEach(dy => { c.beginPath(); c.moveTo(cx + sg * 34, cy); c.lineTo(cx + sg * 20, cy + dy); c.stroke(); }); c.restore(); ys.forEach(dy => V(c, cx + sg * 20, cy + dy, 6, sg)); }); }
      if (p === 4) { /* 말기: 핵 두 개가 생기고 가운데 세포판 */ [-1, 1].forEach(sg => { dot(c, cx + sg * 21, cy, 12, "#efc3d5", DK, 1.5); chromatin(c, cx + sg * 21, cy, 12); }); ln(c, [[cx, y + 6], [cx, y + CH - 6]], "#a0507a", 3); }
    };
    stage(left, 600, 300, (c, dt, tt) => {
      c.fillStyle = "#111"; c.fillRect(0, 0, 600, 300);
      c.save(); c.beginPath(); c.arc(300, 150, 140, 0, 7); c.clip(); c.fillStyle = "#fdf3f7"; c.fillRect(150, 0, 300, 300);
      cells.forEach(cl => drawCell(c, cl));
      if (cur < T5.length) { const cl = cells[T5[cur][0]]; c.save(); c.globalAlpha = .6 + .4 * Math.sin(tt * 5); rr(c, cl.x - 3, cl.y - 3, CW + 6, CH + 6, 6, null, HI, 4); c.restore(); }
      c.restore();
      if (cur < T5.length) { const cl = cells[T5[cur][0]]; arrow(c, cl.x + CW / 2 + (cl.x + CW / 2 < 300 ? -110 : 110), cl.y + CH / 2, cl.x + CW / 2 + (cl.x + CW / 2 < 300 ? -46 : 46), cl.y + CH / 2, HI, 4); }
      T(c, "양파 뿌리 끝 (×400)", 520, 24, 13, "#ddd");
      PH.forEach((n, i) => T(c, `${n}: ${cells.filter(x => x.p === i).length}`, 520, 60 + i * 22, 12, "#ddd"));
    });
    const say = () => { info.innerHTML = `<b class="t">양파 뿌리 끝 세포 관찰</b>${cur < T5.length ? `<p>노란 테두리 세포는 어느 시기일까요? (${cur + 1} / ${T5.length})</p>` : "<p>✔ 다섯 세포의 시기를 모두 찾았어요. 오른쪽 숫자처럼 시야에는 <b>간기 세포가 가장 많아요</b>.</p>"}${msg}`; };
    left.append(askRow("이 세포의 시기는?", PH.map((n, i) => [i, n]), x => { if (cur >= T5.length) return; if (x === T5[cur][1]) { msg = `<p>⭕ ${PH[x]} 세포예요.</p>`; cur++; if (cur === T5.length) task("id"); } else msg = "<p>❌ 핵막이 있는지, 염색체가 어디에 어떻게 있는지 보세요.</p>"; say(); }),
      askRow("간기 세포가 가장 많이 보이는 까닭은?", [[0, "세포 주기에서 간기가 가장 길어서"], [1, "간기 세포가 가장 커서"], [2, "분열이 끝난 세포가 죽어서"]], x => { msg = x === 0 ? (task("why"), "<p>⭕ 세포는 대부분의 시간을 분열을 준비하는 <b>간기</b>로 보내요. 그래서 어느 순간 관찰해도 간기 세포가 가장 많아요.</p>") : "<p>❌ 각 시기에 머무는 시간을 생각해 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 6-4 생식세포 형성 과정: 상동 염색체가 짝을 지었다가 나뉜다 */
  meiosis(box, task) {
    const NAME = ["모세포 (DNA 복제 후)", "제1분열: 상동 염색체끼리 짝", "제1분열: 상동 염색체 분리", "제1분열 끝: 딸세포 2개", "제2분열: 염색 분체 분리", "생식세포 4개"];
    const DESC = ["염색체 4개(2쌍)가 각각 두 가닥의 염색 분체로 되어 있어요.", "<b>상동 염색체끼리 짝</b>을 지어 세포 가운데에 늘어서요. (체세포분열에서는 일어나지 않아요)", "짝을 지었던 <b>상동 염색체가 서로 떨어져</b> 양쪽으로 이동해요.", "딸세포 2개가 생기고 <b>염색체 수가 절반(4 → 2)</b>으로 줄어요. 아직 염색체는 두 가닥이에요.", "각 세포에서 <b>염색 분체가 나뉘어</b> 양쪽으로 이동해요. 이때 염색체 수는 변하지 않아요.", "<b>생식세포 4개</b>가 만들어져요. 생식세포의 염색체 수(2개)는 모세포(4개)의 <b>절반</b>이에요."];
    let s = 0, fade = 1, prev = 0, seen = 0, q1 = false, q2 = false, msg = ""; const info = note(), left = h("div");
    const draw = (c, k) => {
      if (k <= 2) { const pin = k === 2 ? .3 : 0; ell(c, 300, 150, 130 + pin * 20, 118 - pin * 10, "#fff1f4", "#d98aa0", 3); }
      if (k === 0) { xchrom(c, 250, 105, 60, MOM, 9, -.4); xchrom(c, 350, 112, 60, DAD, 9, .5); xchrom(c, 262, 192, 36, MOM, 9, .3); xchrom(c, 338, 194, 36, DAD, 9, -.6); }
      if (k === 1) { [[272, 328, 110, 60], [279, 321, 190, 36]].forEach(([a, b, y, len], j) => { xchrom(c, a, y, len, j ? DAD : MOM, 9); xchrom(c, b, y, len, j ? MOM : DAD, 9); rr(c, a - 24, y - len / 2 - 8, b - a + 48, len + 16, 12, null, HI, 2); }); ln(c, [[300, 40], [300, 260]], "#c9c4dd", 1.5, [5, 5]); }
      if (k === 2) { xchrom(c, 220, 110, 60, MOM, 9); xchrom(c, 380, 110, 60, DAD, 9); xchrom(c, 220, 190, 36, DAD, 9); xchrom(c, 380, 190, 36, MOM, 9); [[220, 110], [220, 190]].forEach(([x, y]) => ln(c, [[170, 150], [x, y]], "#9aa3b8", 1.2)); [[380, 110], [380, 190]].forEach(([x, y]) => ln(c, [[430, 150], [x, y]], "#9aa3b8", 1.2)); }
      if (k === 3 || k === 4) { [[170, MOM, DAD], [430, DAD, MOM]].forEach(([x, a, b]) => { dot(c, x, 150, 92, "#fff1f4", "#d98aa0", 3); if (k === 3) { xchrom(c, x - 10, 118, 60, a, 9); xchrom(c, x + 12, 196, 36, b, 9); } else { sis(c, x - 40, 118, 60, a, 9, -1, 15); sis(c, x + 40, 118, 60, a, 9, 1, 15); sis(c, x - 40, 192, 36, b, 9, -1, 9); sis(c, x + 40, 192, 36, b, 9, 1, 9); ln(c, [[x, 70], [x, 230]], "#c9c4dd", 1.5, [5, 5]); } }); }
      if (k === 5) { [[80, MOM, DAD], [225, MOM, DAD], [375, DAD, MOM], [520, DAD, MOM]].forEach(([x, a, b]) => { dot(c, x, 150, 64, "#fff1f4", "#d98aa0", 3); rod(c, x - 12, 136, 60, a); rod(c, x + 14, 158, 36, b); }); }
    };
    stage(left, 600, 300, (c, dt) => {
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 300); fade = Math.min(1, fade + dt * 2);
      if (fade < 1) { c.save(); c.globalAlpha = 1 - fade; draw(c, prev); c.restore(); } c.save(); c.globalAlpha = fade; draw(c, s); c.restore();
      T(c, NAME[s], 300, 18, 16, BL); T(c, `${s + 1} / 6`, 560, 18, 12, SUB);
      T(c, s >= 3 ? (s === 5 ? "세포마다 염색체 2개" : "세포마다 염색체 2개 (두 가닥)") : "염색체 4개 (2쌍)", 300, 286, 13, SUB);
    });
    const go = d => { prev = s; s = clamp(s + d, 0, 5); fade = 0; seen = Math.max(seen, s); if (seen === 5) task("all"); msg = ""; say(); };
    const say = () => { info.innerHTML = `<b class="t">생식세포 형성 과정</b><p><b>${NAME[s]}</b><br>${DESC[s]}</p><p class="sub">생식세포 형성 과정에서는 분열이 <b>연속 두 번</b> 일어나요.</p>${msg}`; };
    left.append(ctl(btn("◀ 이전", () => go(-1)), btn("다음 단계 ▶", () => go(1)), btn("처음", () => { prev = s; s = 0; fade = 0; msg = ""; say(); })),
      askRow("생식세포의 염색체 수는 모세포의?", [[0, "두 배"], [1, "같다"], [2, "절반"]], x => { if (x === 2) { q1 = true; msg = "<p>⭕ 염색체 수가 절반이어서, 정자와 난자가 수정하면 자손의 염색체 수가 부모와 같게 유지돼요.</p>"; } else msg = "<p>❌ 처음(4개)과 마지막(2개)을 비교해 보세요.</p>"; if (q1 && q2) task("q"); say(); }),
      askRow("체세포분열과 달리 생식세포 형성 과정에서만 일어나는 일은?", [[0, "염색 분체가 나뉜다"], [1, "상동 염색체가 짝을 지었다가 나뉜다"], [2, "핵막이 사라진다"]], x => { if (x === 1) { q2 = true; msg = "<p>⭕ 제1분열에서 상동 염색체가 짝을 지었다가 나뉘어, 염색체 수가 절반이 돼요.</p>"; } else msg = "<p>❌ 2번 단계를 다시 보세요.</p>"; if (q1 && q2) task("q"); say(); }));
    side(box, left, info); say();
  },

  /* 6-5 난할: 세포 수는 늘고 세포 하나의 크기는 작아진다 */
  cleavage(box, task) {
    let n = 0, show = 0, msg = ""; const info = note(), left = h("div");
    const layout = N => { if (N === 1) return [[0, 0, 64]]; if (N === 2) return [[-33, 0, 32], [33, 0, 32]]; if (N === 4) return [[-30, -30, 29], [30, -30, 29], [-30, 30, 29], [30, 30, 29]];
      for (let s = 60; s > 2; s -= .5) { const pts = []; for (let r = -12; r <= 12; r++) for (let q = -12; q <= 12; q++) { const x = (q + (r % 2 ? .5 : 0)) * s, y = r * s * .866; if (Math.hypot(x, y) <= 66 - s / 2) pts.push([x, y]); } if (pts.length >= N) return pts.sort((a, b) => Math.hypot(...a) - Math.hypot(...b)).slice(0, N).map(([x, y]) => [x, y, s / 2 * .96]); } };
    stage(left, 600, 280, (c, dt) => {
      show += clamp(n - show, -dt * 3, dt * 3);
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 280);
      const N = 2 ** n; dot(c, 150, 140, 70, "#fff8e8", "#d8b070", 3);
      layout(N).forEach(([x, y, r]) => dot(c, 150 + x, 140 + y, r, "#ffd9a8", "#c88a40", 1.5));
      T(c, `세포 ${N}개`, 150, 240, 16); T(c, "전체 크기는 거의 그대로", 150, 262, 12, SUB);
      T(c, "난할 횟수", 330, 30, 13, SUB, "left");
      bar(c, 420, 60, 140, n / 6, OR, "세포 수", `${N}개`);
      bar(c, 420, 100, 140, 1 / N, BL, "세포 하나 크기", N === 1 ? "1" : `1/${N}`);
      T(c, `${n}번`, 560, 30, 14, INK, "right");
      if (n >= 5) { rr(c, 330, 150, 250, 60, 12, "#fff", OK, 1.5); T(c, "세포 분열이 빠르게 반복되고", 455, 170, 13, OK); T(c, "세포가 자라는 시간이 거의 없어요", 455, 192, 13, OK); }
    });
    const say = () => { info.innerHTML = `<b class="t">난할</b><p>수정란이 세포 분열(체세포분열)을 빠르게 반복하는 과정을 <b>난할</b>이라고 해요. 난할을 한 번씩 진행해 보세요.</p>${msg}`; };
    left.append(ctl(btn("난할 한 번 ▶", () => { n = Math.min(6, n + 1); if (n >= 5) task("divide"); say(); }), btn("수정란으로", () => { n = 0; msg = ""; say(); })),
      askRow("난할이 진행될수록 세포 하나의 크기는?", [[0, "커진다"], [1, "작아진다"], [2, "그대로다"]], x => { msg = x === 1 ? (task("q"), "<p>⭕ 난할에서는 세포가 자라지 않고 분열만 빠르게 반복해서, <b>세포 수는 늘고 세포 하나의 크기는 작아져요</b>. 전체 크기는 수정란과 비슷해요.</p>") : "<p>❌ 막대그래프의 ‘세포 하나 크기’를 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 6-5 수정에서 출산까지 */
  pregnancy(box, task) {
    const ST = [["배란", "난소에서 난자가 나와요.", 0], ["수정", "수란관에서 정자와 난자가 만나 <b>수정란</b>이 돼요.", .3], ["난할", "수정란은 <b>난할</b>을 하며 자궁으로 이동해요. (약 3~5일)", .65], ["착상", "세포 덩어리가 <b>자궁 안쪽 벽에 파묻혀요</b>. 수정 후 약 1주일이에요. 이때부터 임신이 되었다고 해요.", 1], ["기관 형성", "태반이 만들어지고, 수정 후 약 8주가 되면 대부분의 기관이 생겨 사람의 모습을 갖춘 <b>태아</b>가 돼요.", 1], ["출산", "수정 후 약 266일(약 38주)이 지나면 아기가 태어나요.", 1]];
    let s = 0, t = 1, now = 0, msg = ""; const info = note(), left = h("div");
    const DUCT = [[120, 150], [140, 90], [210, 70], [270, 100], [300, 140]];
    const along = (P, k) => { const i = Math.min(P.length - 2, Math.floor(k * (P.length - 1))), f = k * (P.length - 1) - i; return [mix(P[i][0], P[i + 1][0], f), mix(P[i][1], P[i + 1][1], f)]; };
    stage(left, 600, 290, (c, dt, tt) => {
      now = tt; t = Math.min(1, t + dt * .8); c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 290);
      ell(c, 100, 168, 26, 18, "#f9c8d0", "#c46a84", 2); T(c, "난소", 100, 200, 12, SUB);
      ln(c, DUCT, "#f3a6b8", 12); T(c, "수란관", 200, 50, 12, SUB);
      c.beginPath(); c.moveTo(280, 110); c.quadraticCurveTo(300, 260, 360, 250); c.quadraticCurveTo(420, 260, 440, 110); c.quadraticCurveTo(360, 80, 280, 110); c.fillStyle = "#fde3ea"; c.fill(); c.strokeStyle = "#c46a84"; c.lineWidth = 3; c.stroke(); T(c, "자궁", 360, 275, 12, SUB);
      const k0 = ST[Math.max(0, s - 1)][2], k1 = ST[s][2], k = mix(k0, k1, ease(t));
      if (s <= 3) { const [x, y] = s === 3 ? [330 + 20 * ease(t), 150 + 40 * ease(t)] : along(DUCT, k); const N = s >= 2 ? 1 + Math.floor(ease(t) * 3) : 0; dot(c, x, y, 9, "#ffe9b8", "#c88a40", 1.5); if (N) for (let j = 0; j < N * 2; j++) dot(c, x + Math.cos(j) * 4, y + Math.sin(j) * 4, 3, "#ffd28a"); if (s === 1) for (let j = 0; j < 5; j++) { const a = tt * 2 + j; ln(c, [[x + 30 + Math.cos(a) * 6, y + 20 + j * 4], [x + 14, y + 6]], "#7a8aa8", 1.5); } }
      if (s === 3) T(c, "착상!", 380, 200, 14, RD);
      if (s >= 4) { const g = s === 4 ? .55 : 1; ell(c, 360, 190, 40 * g, 30 * g, "#ffd9c4", "#c88a60", 2); dot(c, 360 - 22 * g, 180 - 6 * g, 16 * g, "#ffd9c4", "#c88a60", 2); ell(c, 405, 150, 24, 10, "#d86a8a"); ln(c, [[400, 155], [360, 190]], "#d86a8a", 3); T(c, "태반", 450, 140, 12, "#d86a8a", "left"); }
      T(c, ST[s][0], 520, 30, 20, BL); T(c, `${s + 1} / 6`, 520, 56, 12, SUB);
      ln(c, [[470, 240], [580, 240]], "#c9c4dd", 3); ST.forEach((_, i) => dot(c, 470 + i * 22, 240, 6, i <= s ? BL : "#e0dcef"));
    });
    const say = () => { info.innerHTML = `<b class="t">수정란이 개체가 되기까지</b><p><b>${ST[s][0]}</b>: ${ST[s][1]}</p>${msg}`; };
    left.append(ctl(btn("◀ 이전", () => { s = Math.max(0, s - 1); t = 1; msg = ""; say(); }), btn("다음 ▶", () => { s = Math.min(5, s + 1); t = 0; if (s >= 3) task("implant"); if (s === 5) task("birth"); msg = ""; say(); })),
      askRow("착상이란?", [[0, "정자와 난자가 만나는 것"], [1, "난할로 생긴 세포 덩어리가 자궁 안쪽 벽에 파묻히는 것"], [2, "아기가 태어나는 것"]], x => { msg = x === 1 ? (task("q"), "<p>⭕ 정자와 난자가 만나는 것은 <b>수정</b>, 자궁벽에 파묻히는 것은 <b>착상</b>이에요.</p>") : "<p>❌ 4번째 단계를 다시 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 6-6 멘델의 완두 교배 실험 (한 가지 형질) */
  pea(box, task) {
    let st = 0, f2 = [], gene = false, msg = "", qd = false; const info = note(), left = h("div");
    const R = () => Math.random();
    stage(left, 600, 300, (c) => {
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, c.ph ? 400 : 300); const q = c.ph ? 1 : 0;
      T(c, "어버이", 60, 40, 14, SUB); seed(c, 150, 40, 18, true); T(c, "×", 200, 40, 18); seed(c, 250, 40, 18, false); if (gene) { T(c, "RR", 150, 70, 13, BL); T(c, "rr", 250, 70, 13, BL); }
      T(c, "둥근 순종", 150 - q * 5, 88 + q * 6, 11, SUB); T(c, "주름진 순종", 250 + q * 14, 88 + q * 6, 11, SUB);
      if (st >= 1) { T(c, "잡종 1대", 60, 128, 14, SUB); for (let i = 0; i < 6; i++) { seed(c, 130 + i * 40, 128, 14, true); if (gene) T(c, "Rr", 130 + i * 40, 152 + q * 3, 11, BL); } T(c, "모두 둥근 완두 → 둥근 모양이 우성", q ? 330 : 470, q ? 182 : 128, 12, OK); }
      if (st >= 2) {
        T(c, "잡종 2대", 60, q ? 222 : 190, 14, SUB);
        f2.slice(0, 24).forEach((g, i) => { const x = (q ? 135 : 120) + (i % 12) * (q ? 39 : 26), y = q ? 222 + Math.floor(i / 12) * 50 : 186 + Math.floor(i / 12) * 30; seed(c, x, y, 10, g !== "rr"); if (gene) T(c, g, x, y + (q ? 23 : 16), 9, BL); });
        const r = f2.filter(g => g !== "rr").length, w = f2.length - r;
        T(c, `둥근 ${r}개 : 주름진 ${w}개`, q ? 300 : 470, q ? 332 : 196, 14); T(c, w ? `≈ ${(r / w).toFixed(2)} : 1` : "", q ? 210 : 470, q ? 364 : 220, 14, RD);
        T(c, `모두 ${f2.length}개`, q ? 400 : 470, q ? 364 : 244, 12, SUB);
      }
    }, { auto: 1, v: [[0, 8, 600, 376]] });
    const make = k => { for (let i = 0; i < k; i++) { const a = R() < .5 ? "R" : "r", b = R() < .5 ? "R" : "r"; f2.push(a === "r" && b === "R" ? "Rr" : a + b); } };
    const say = () => { info.innerHTML = `<b class="t">멘델의 완두 교배 실험</b><p>순종의 둥근 완두와 주름진 완두를 교배해 보세요. 유전자 기호는 둥근 모양 R(우성), 주름진 모양 r(열성)이에요.</p>${msg}`; };
    left.append(ctl(btn("① 어버이 교배하기", () => { st = Math.max(st, 1); task("f1"); msg = "<p>잡종 1대는 모두 <b>둥근 완두</b>예요. 잡종 1대에서 나타나는 형질이 <b>우성</b>, 나타나지 않는 형질이 <b>열성</b>이에요 (<b>우열의 원리</b>).</p>"; say(); }),
      btn("② 잡종 1대 자가 수분 (+100개)", () => { if (st < 1) { msg = "<p>먼저 ①을 해 보세요.</p>"; say(); return; } st = 2; make(100); if (f2.length >= 300) task("f2"); msg = f2.length >= 300 ? "<p>씨가 많아질수록 둥근 : 주름진 ≈ <b>3 : 1</b>에 가까워져요.</p>" : "<p>씨를 300개 이상 얻어 비율을 보세요.</p>"; say(); })),
      pickRow([[false, "겉모습만"], [true, "유전자 보기 🧬"]], false, v => { gene = v; }),
      askRow("잡종 2대의 둥근 : 주름진 비는?", [[0, "1 : 1"], [1, "3 : 1"], [2, "1 : 3"]], v => { if (v === 1 && f2.length >= 300) { task("ratio"); msg = "<p>⭕ 잡종 1대(Rr)가 생식세포를 만들 때 R와 r가 <b>나뉘어 들어가</b>(분리의 법칙), RR : Rr : rr = 1 : 2 : 1, 둥근 : 주름진 = 3 : 1이 돼요.</p>"; } else msg = v === 1 ? "<p>먼저 잡종 2대를 300개 이상 얻어 확인해 보세요.</p>" : "<p>❌ 잡종 2대의 개수를 비교해 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 6-6 생식세포의 유전자 조합 표 (한 쌍) */
  punnett(box, task) {
    let a = "Rr", b = "Rr", seenHH = false, seenHr = false, msg = ""; const info = note(), left = h("div");
    const kids = () => { const o = []; for (const x of a) for (const y of b) o.push(x < y ? x + y : y + x); return o; };
    stage(left, 600, 290, (c) => {
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 290);
      const X = 170, Y = 70, S = 80;
      T(c, `어버이 ${a} × ${b}`, 250, 22, 16);
      [...b].forEach((g, i) => { dot(c, X + S * i + S / 2, Y - 22, 15, "#e8f0ff", BL, 1.5); T(c, g, X + S * i + S / 2, Y - 22, 15, BL); });
      [...a].forEach((g, i) => { dot(c, X - 24, Y + S * i + S / 2, 15, "#ffe8f0", MOM, 1.5); T(c, g, X - 24, Y + S * i + S / 2, 15, MOM); });
      const K = kids(); K.forEach((g, i) => { const x = X + (i % 2) * S, y = Y + Math.floor(i / 2) * S; rr(c, x, y, S, S, 4, "#fff", "#c9c4dd", 1.5); seed(c, x + S / 2, y + S / 2 - 8, 16, g !== "rr"); T(c, g, x + S / 2, y + S - 14, 14); });
      const R = K.filter(g => g !== "rr").length;
      T(c, "자손", 470, 80, 14, SUB); seed(c, 440, 120, 14, true); T(c, `둥근 ${R * 25}%`, 500, 120, 14, INK, "left"); seed(c, 440, 160, 14, false); T(c, `주름진 ${(4 - R) * 25}%`, 500, 160, 14, INK, "left");
      T(c, "● 생식세포의 유전자", 470, 230, 12, SUB);
    });
    const upd = () => { if (a === "Rr" && b === "Rr") seenHH = true; if ((a === "Rr" && b === "rr") || (a === "rr" && b === "Rr")) seenHr = true; if (seenHH && seenHr) task("try"); };
    const say = () => { info.innerHTML = `<b class="t">유전자 조합 표</b><p>어버이의 유전자형을 골라 보세요. 생식세포에는 한 쌍의 유전자 중 <b>하나만</b> 들어가요. 표의 칸마다 자손이 될 확률은 25 %예요.</p><p class="sub">Rr × Rr, Rr × rr 를 모두 해 보세요.</p>${msg}`; };
    const G3 = [["RR", "RR"], ["Rr", "Rr"], ["rr", "rr"]];
    left.append(ctl(h("b", { class: "qlab" }, "어머니"), ...[]), pickRow(G3, a, v => { a = v; upd(); say(); }), ctl(h("b", { class: "qlab" }, "아버지")), pickRow(G3, b, v => { b = v; upd(); say(); }),
      askRow("Rr × rr 에서 주름진 완두가 나올 확률은?", [[25, "25 %"], [50, "50 %"], [75, "75 %"]], v => { msg = v === 50 ? (task("q"), "<p>⭕ Rr에서 R, r가 반반씩 생기고 rr에서는 r만 생겨요. Rr : rr = 1 : 1 → 주름진 완두는 50 %예요.</p>") : "<p>❌ 어머니 Rr, 아버지 rr로 놓고 표를 보세요.</p>"; say(); }));
    side(box, left, info); upd(); say();
  },

  /* 6-7 두 가지 형질의 유전 (독립의 법칙) */
  dihybrid(box, task) {
    const GAM = ["RY", "Ry", "rY", "ry"];
    let open = new Set(), g1 = false, msg = ""; const info = note(), left = h("div");
    const cell = (i, j) => { const a = GAM[i], b = GAM[j]; const R = a[0] === "R" || b[0] === "R", Y = a[1] === "Y" || b[1] === "Y"; const s = (p, q) => p < q ? p + q : q + p; return { R, Y, g: s(a[0], b[0]) + s(a[1], b[1]) }; };
    const st = stage(left, 600, 320, (c) => {
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 320);
      const X = 80, Y = 50, S = 62;
      GAM.forEach((g, i) => { T(c, g, X + S * i + S / 2, Y - 16, 14, BL); T(c, g, X - 26, Y + S * i + S / 2, 14, MOM); });
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = X + j * S, y = Y + i * S, k = i * 4 + j; rr(c, x, y, S, S, 3, "#fff", "#c9c4dd", 1.2); if (open.has(k)) { const o = cell(i, j); seed(c, x + S / 2, y + S / 2 - 7, 14, o.R, o.Y); T(c, o.g, x + S / 2, y + S - 10, 11); } else T(c, "?", x + S / 2, y + S / 2, 18, "#c9c4dd"); }
      const cnt = [[true, true], [true, false], [false, true], [false, false]].map(([R, Yy]) => [...open].filter(k => { const o = cell(Math.floor(k / 4), k % 4); return o.R === R && o.Y === Yy; }).length);
      const NM = ["둥글고 노란", "둥글고 초록", "주름지고 노란", "주름지고 초록"];
      T(c, `연 칸 ${open.size} / 16`, 480, 40, 14, SUB);
      NM.forEach((n, k) => { const R = k < 2, Yy = k % 2 === 0; seed(c, 360, 90 + k * 46, 13, R, Yy); T(c, n, 380, 90 + k * 46, 13, INK, "left"); T(c, `${cnt[k]}`, 580, 90 + k * 46, 16, RD, "right"); });
      if (open.size === 16) T(c, "9 : 3 : 3 : 1", 470, 285, 18, RD);
    });
    st.cv.addEventListener("pointerdown", e => { const { x, y } = st.at(e); const j = Math.floor((x - 80) / 62), i = Math.floor((y - 50) / 62); if (i >= 0 && i < 4 && j >= 0 && j < 4) { open.add(i * 4 + j); if (open.size === 16) task("fill"); } });
    const say = () => { info.innerHTML = `<b class="t">두 쌍의 대립 형질 유전</b><p>둥글고 노란 완두(RRYY)와 주름지고 초록색인 완두(rryy)를 교배하면 잡종 1대는 모두 <b>둥글고 노란 완두(RrYy)</b>예요. 잡종 1대끼리 교배한 잡종 2대를 표로 알아보세요.</p>${msg}`; };
    left.append(askRow("잡종 1대(RrYy)가 만드는 생식세포의 종류는?", [[0, "RY, ry 2가지"], [1, "RY, Ry, rY, ry 4가지"], [2, "Rr, Yy 2가지"]], v => { if (v === 1) { g1 = true; task("gam"); msg = "<p>⭕ 모양 유전자와 색 유전자가 <b>서로 영향을 주지 않고 독립적으로</b> 나뉘어 들어가 1 : 1 : 1 : 1로 만들어져요.</p>"; } else msg = "<p>❌ R와 r 중 하나, Y와 y 중 하나가 각각 들어가요.</p>"; say(); }),
      ctl(btn("한 줄씩 열기", () => { if (!g1) { msg = "<p>먼저 생식세포의 종류를 골라 보세요.</p>"; say(); return; } for (let k = 0; k < 16; k++) if (!open.has(k)) { for (let m = k; m < k + 4 && m < 16; m++) open.add(m); break; } if (open.size === 16) task("fill"); }), btn("모두 열기", () => { if (!g1) { msg = "<p>먼저 생식세포의 종류를 골라 보세요.</p>"; say(); return; } for (let k = 0; k < 16; k++) open.add(k); task("fill"); }), btn("모두 닫기", () => { open.clear(); })),
      askRow("잡종 2대의 표현형 비는?", [[0, "9 : 3 : 3 : 1"], [1, "1 : 1 : 1 : 1"], [2, "3 : 1"]], v => { if (v === 0 && open.size === 16) { task("ratio"); msg = "<p>⭕ 둥근 : 주름진 = 12 : 4 = 3 : 1, 노란 : 초록 = 12 : 4 = 3 : 1로 각각 따로 보면 한 쌍일 때와 같아요. 두 형질이 <b>독립적으로 유전</b>되기 때문이에요(<b>독립의 법칙</b>).</p>"; } else msg = v === 0 ? "<p>표의 16칸을 모두 열어 확인해 보세요.</p>" : "<p>❌ 오른쪽 개수를 비교해 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 6-8 가계도 분석: 귓불 모양 */
  pedigree(box, task) {
    const PP = { 1: [220, 50, "m", 0, "Ee"], 2: [380, 50, "f", 0, "Ee"], 3: [160, 140, "f", 1, "ee"], 4: [300, 140, "m", 0, "EE 또는 Ee"], 5: [440, 140, "m", 0, "Ee"], 6: [560, 140, "f", 1, "ee"], 7: [440, 240, "m", 0, "Ee"], 8: [540, 240, "f", 1, "ee"] };
    let who = 1, ans = {}, dom = false, msg = ""; const info = note(), left = h("div");
    stage(left, 600, 300, (c, dt, tt) => {
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 300);
      ln(c, [[236, 50], [364, 50]], INK, 2); ln(c, [[300, 50], [300, 95], [160, 95], [160, 122]], INK, 2); ln(c, [[300, 95], [440, 95], [440, 122]], INK, 2); ln(c, [[300, 95], [300, 122]], INK, 2);
      ln(c, [[458, 140], [542, 140]], INK, 2); ln(c, [[500, 140], [500, 195], [440, 195], [440, 222]], INK, 2); ln(c, [[500, 195], [540, 195], [540, 222]], INK, 2);
      Object.entries(PP).forEach(([k, [x, y, sx, aff]]) => { const f = aff ? "#5a5470" : "#fff"; if (+k === who) { c.save(); c.globalAlpha = .5 + .4 * Math.sin(tt * 5); dot(c, x, y, 26, null, HI, 4); c.restore(); } if (sx === "m") rr(c, x - 17, y - 17, 34, 34, 2, f, INK, 2); else dot(c, x, y, 17, f, INK, 2); T(c, k, x, y, 13, aff ? "#fff" : INK); if (ans[k]) T(c, PP[k][4], x, y + 30, 12, OK); });
      rr(c, 10, 200, 150, 90, 10, "#fff", "#c9c4dd", 1.5); rr(c, 22, 214, 16, 16, 2, "#fff", INK, 1.5); T(c, "남자", 48, 222, 12, INK, "left"); dot(c, 100, 222, 8, "#fff", INK, 1.5); T(c, "여자", 114, 222, 12, INK, "left");
      rr(c, 22, 240, 16, 16, 2, "#fff", INK, 1.5); T(c, "귓불 분리형", 48, 248, 12, INK, "left"); rr(c, 22, 264, 16, 16, 2, "#5a5470", INK, 1.5); T(c, "귓불 부착형", 48, 272, 12, INK, "left");
    });
    const say = () => { info.innerHTML = `<b class="t">가계도 분석: 귓불 모양</b><p>귓불 모양은 한 쌍의 유전자로 결정된다고 해요. 우성 유전자를 E, 열성 유전자를 e로 나타내요.</p>${msg}`; };
    left.append(askRow("① 우성 형질은?", [[0, "분리형"], [1, "부착형"]], v => { if (v === 0) { dom = true; task("dom"); msg = "<p>⭕ 1번과 2번은 모두 분리형인데 부착형인 3번이 태어났어요. 부모에게 <b>겉으로 드러나지 않은 형질</b>이 자녀에게 나타났으므로 부착형이 열성, <b>분리형이 우성</b>이에요.</p>"; } else msg = "<p>❌ 1, 2번 부모와 3번 자녀의 형질을 비교해 보세요.</p>"; say(); }),
      h("b", { class: "qlab" }, "② 사람을 고르고 유전자형을 골라 보세요"),
      pickRow(Object.keys(PP).map(k => [+k, k + "번"]), 1, v => { who = v; }),
      askRow("유전자형", ["EE", "Ee", "ee", "EE 또는 Ee"].map(g => [g, g]), v => { if (!dom) { msg = "<p>먼저 ①에서 우성 형질을 찾아보세요.</p>"; say(); return; } if (PP[who][4] === v) { ans[who] = 1; msg = `<p>⭕ ${who}번은 ${v}예요.${who === 5 ? " 부착형(ee)인 8번 딸에게 e를 주었으니 Ee예요." : who === 7 ? " 어머니(6번, ee)에게서 e를 받았어요." : who === 4 ? " 부모가 모두 Ee라서 EE인지 Ee인지 알 수 없어요." : ""}</p>`; if (Object.keys(ans).length === 8) task("geno"); } else msg = `<p>❌ ${who}번의 부모나 자녀를 단서로 다시 생각해 보세요.</p>`; say(); }),
      askRow("③ 5번과 6번의 아이가 또 태어날 때 부착형일 확률은?", [[25, "25 %"], [50, "50 %"], [100, "100 %"]], v => { msg = v === 50 ? (task("prob"), "<p>⭕ Ee × ee → Ee : ee = 1 : 1이므로 부착형(ee)일 확률은 50 %예요.</p>") : "<p>❌ 5번(Ee)과 6번(ee)의 생식세포를 표로 조합해 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 6-8 ABO식 혈액형 유전 */
  abo(box, task) {
    const TY = g => g === "AA" || g === "AO" ? "A형" : g === "BB" || g === "BO" ? "B형" : g === "AB" ? "AB형" : "O형";
    const GS = ["AA", "AO", "BB", "BO", "AB", "OO"];
    let a = "AA", b = "BB", got = false, q2 = false, msg = ""; const info = note(), left = h("div");
    const kids = () => { const o = []; for (const x of a) for (const y of b) { const s = [x, y].sort((p, q) => (p === "O") - (q === "O") || p.localeCompare(q)).join(""); o.push(s); } return o; };
    const COL = { "A형": "#e05a6a", "B형": "#3a78d8", "AB형": "#8a5ad8", "O형": "#e0a020" };
    stage(left, 600, 280, (c) => {
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 280);
      T(c, `어머니 ${TY(a)} (${a})`, 150, 24, 15, MOM); T(c, `아버지 ${TY(b)} (${b})`, 380, 24, 15, BL);
      const X = 150, Y = 74, S = 78;
      [...b].forEach((g, i) => T(c, g, X + S * i + S / 2, Y - 18, 15, BL)); [...a].forEach((g, i) => T(c, g, X - 20, Y + S * i + S / 2, 15, MOM));
      const K = kids(); K.forEach((g, i) => { const x = X + (i % 2) * S, y = Y + Math.floor(i / 2) * S; rr(c, x, y, S, S, 4, "#fff", "#c9c4dd", 1.5); T(c, g, x + S / 2, y + S / 2 - 10, 15); T(c, TY(g), x + S / 2, y + S / 2 + 14, 14, COL[TY(g)]); });
      const cnt = {}; K.forEach(g => cnt[TY(g)] = (cnt[TY(g)] || 0) + 1);
      T(c, "자녀의 혈액형", 470, 70, 14, SUB); Object.entries(cnt).forEach(([t, n], i) => T(c, `${t} ${n * 25}%`, 470, 100 + i * 28, 15, COL[t]));
    });
    const chk = () => { if (TY(a) === "A형" && TY(b) === "B형" && kids().includes("OO")) { got = true; task("ao"); msg = "<p>⭕ A형(AO)과 B형(BO) 부모에게서는 <b>A, B, AB, O형</b>의 자녀가 모두 태어날 수 있어요.</p>"; } };
    const say = () => { info.innerHTML = `<b class="t">ABO식 혈액형 유전</b><p>ABO식 혈액형 유전자는 A, B, O 세 가지예요. A와 B는 O에 대해 <b>우성</b>이고, A와 B 사이에는 우열이 없어요.</p><p class="sub">A형 부모와 B형 부모에게서 O형 자녀가 태어나는 경우를 찾아보세요.</p>${msg}`; };
    left.append(ctl(h("b", { class: "qlab" }, "어머니")), pickRow(GS.map(g => [g, `${TY(g)} ${g}`]), a, v => { a = v; msg = ""; chk(); say(); }), ctl(h("b", { class: "qlab" }, "아버지")), pickRow(GS.map(g => [g, `${TY(g)} ${g}`]), b, v => { b = v; msg = ""; chk(); say(); }),
      askRow("AB형과 O형 부모에게서 O형 자녀가 태어날 수 있을까?", [[0, "있다"], [1, "없다"]], v => { msg = v === 1 ? (task("q"), "<p>⭕ AB × OO → AO, BO만 생겨 자녀는 A형이나 B형이에요.</p>") : "<p>❌ 어머니 AB, 아버지 OO로 놓고 표를 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 6-9 동전 던지기로 유전 현상 모의 활동 */
  coins(box, task) {
    let n = { AA: 0, Aa: 0, aa: 0 }, last = null, msg = ""; const info = note(), left = h("div");
    stage(left, 600, 280, (c) => {
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 280);
      const tot = n.AA + n.Aa + n.aa;
      T(c, "어머니 동전", 90, 26, 13, MOM); T(c, "아버지 동전", 210, 26, 13, BL);
      [[90, last ? last[0] : "?", MOM], [210, last ? last[1] : "?", BL]].forEach(([x, s, col]) => { dot(c, x, 80, 38, "#fff4c8", "#c8a020", 3); T(c, s, x, 80, 28, col); });
      T(c, "앞면 = A, 뒷면 = a", 150, 136, 12, SUB);
      if (last) T(c, `→ ${last[0] === "a" && last[1] === "A" ? "Aa" : last.join("")}`, 150, 160, 16);
      T(c, `던진 횟수 ${tot}번`, 450, 26, 14, SUB);
      [["AA", 1 / 4, OK], ["Aa", 2 / 4, BL], ["aa", 1 / 4, OR]].forEach(([g, e, col], i) => { const k = tot ? n[g] / tot : 0, y = 60 + i * 40; rr(c, 360, y, 200, 22, 5, "#eee"); rr(c, 360, y, 200 * k, 22, 5, col); ln(c, [[360 + 200 * e, y - 4], [360 + 200 * e, y + 26]], INK, 2, [3, 3]); T(c, g, 345, y + 11, 14, INK, "right"); T(c, `${n[g]} (${Math.round(k * 100)}%)`, 460, y + 36 - 4, 11, SUB); });
      const dom = n.AA + n.Aa; T(c, `우성 : 열성 = ${dom} : ${n.aa}${n.aa ? `  (≈ ${(dom / n.aa).toFixed(2)} : 1)` : ""}`, 450, 200, 14, RD);
      T(c, "점선 = 이론값 (1 : 2 : 1)", 450, 230, 11, SUB);
    });
    const toss = k => { for (let i = 0; i < k; i++) { const x = Math.random() < .5 ? "A" : "a", y = Math.random() < .5 ? "A" : "a"; last = [x, y]; const g = x === y ? x + y : "Aa"; n[g]++; } const tot = n.AA + n.Aa + n.aa; if (tot >= 10) task("ten"); if (tot >= 200) task("many"); say(); };
    const say = () => { info.innerHTML = `<b class="t">동전으로 하는 유전 모의 활동</b><p>어머니와 아버지는 모두 Aa예요. 동전 하나가 부모 한 명의 생식세포라고 생각하고, 두 동전을 함께 던져 자녀의 유전자형을 정해요.</p>${msg}`; };
    left.append(ctl(btn("1번 던지기", () => toss(1)), btn("10번 던지기", () => toss(10)), btn("100번 던지기", () => toss(100)), btn("처음부터", () => { n = { AA: 0, Aa: 0, aa: 0 }; last = null; say(); })),
      askRow("던지는 횟수가 많아질수록 비율은?", [[0, "이론값 1 : 2 : 1에 가까워진다"], [1, "점점 멀어진다"], [2, "항상 정확히 1 : 2 : 1이다"]], v => { msg = v === 0 && n.AA + n.Aa + n.aa >= 200 ? (task("q"), "<p>⭕ 횟수가 적으면 우연에 따라 차이가 크지만, 많이 던질수록 <b>이론적인 비율</b>(1 : 2 : 1, 우성 : 열성 = 3 : 1)에 가까워져요.</p>") : v === 0 ? "<p>200번 이상 던져 확인해 보세요.</p>" : "<p>❌ 10번 던졌을 때와 200번 넘게 던졌을 때를 비교해 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 6-9 가상의 아기 얼굴 만들기 (모의 활동) */
  baby(box, task) {
    const TR = [["D", "보조개", "있음", "없음"], ["E", "귓불", "분리형", "부착형"], ["H", "머리카락", "곱슬", "곧은"], ["L", "쌍꺼풀", "있음", "없음"]];
    let babies = [], cur = null, msg = ""; const info = note(), left = h("div");
    const face = (c, x, y, s, g) => {
      const has = k => g[k][0] === g[k][0].toUpperCase() || g[k][1] === g[k][1].toUpperCase();
      const [dim, ear, curl, lid] = [0, 1, 2, 3].map(has);
      [-1, 1].forEach(sg => { ell(c, x + sg * 56 * s, y, 12 * s, 20 * s, "#fbd9c4", "#d9a98c", 2); if (ear) ell(c, x + sg * 58 * s, y + 22 * s, 7 * s, 8 * s, "#fbd9c4", "#d9a98c", 2); });
      dot(c, x, y, 56 * s, "#fde5d6", "#d9a98c", 2);
      if (curl) for (let i = 0; i < 11; i++) { const a = Math.PI * (1.05 + i * .09); dot(c, x + Math.cos(a) * 52 * s, y + Math.sin(a) * 52 * s, 11 * s, "#5a3a2a"); } else { c.beginPath(); c.arc(x, y, 57 * s, Math.PI * 1.05, Math.PI * 1.95); c.quadraticCurveTo(x, y - 30 * s, x - 55 * s, y - 14 * s); c.fillStyle = "#5a3a2a"; c.fill(); }
      [-1, 1].forEach(sg => { dot(c, x + sg * 20 * s, y + 2 * s, 5 * s, INK); if (lid) { c.beginPath(); c.arc(x + sg * 20 * s, y + 2 * s, 10 * s, Math.PI * 1.15, Math.PI * 1.85); c.strokeStyle = "#8a5a4a"; c.lineWidth = 1.5; c.stroke(); } if (dim) { c.beginPath(); c.arc(x + sg * 30 * s, y + 26 * s, 4 * s, 0, Math.PI); c.strokeStyle = "#c07060"; c.lineWidth = 2; c.stroke(); } });
      c.beginPath(); c.arc(x, y + 22 * s, 13 * s, .2, Math.PI - .2); c.strokeStyle = "#c05050"; c.lineWidth = 2.5; c.stroke();
    };
    const het = TR.map(([L]) => L + L.toLowerCase());
    stage(left, 600, 300, (c) => {
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 300);
      face(c, 70, 80, .62, het); face(c, 530, 80, .62, het); T(c, "어머니", 70, 140, 13, MOM); T(c, "아버지", 530, 140, 13, BL); T(c, het.join(" "), 70, 160, 11, SUB); T(c, het.join(" "), 530, 160, 11, SUB);
      if (cur) { face(c, 300, 110, 1.15, cur); TR.forEach(([, n, a, b], i) => { const g = cur[i], d = g[0] === g[0].toUpperCase() || g[1] === g[1].toUpperCase(); T(c, `${n}: ${g} → ${d ? a : b}`, 300, 206 + i * 22, 13, d ? BL : OR); }); }
      else T(c, "‘아기 만들기’를 눌러 보세요", 300, 120, 15, SUB);
      babies.slice(-6).forEach((g, i) => face(c, 30 + i * 30, 276, .2, g)); if (babies.length) T(c, `만든 아기 ${babies.length}명`, 16, 240, 12, SUB, "left");
    });
    const say = () => { info.innerHTML = `<b class="t">가상 아기 얼굴 만들기</b><p>부모는 네 형질의 유전자를 모두 한 쌍씩 다르게(<b>Dd, Ee, Hh, Ll</b>) 가지고 있어요. 형질마다 부모가 동전을 던져 앞면이면 대문자, 뒷면이면 소문자 유전자를 아기에게 줘요.</p><p class="sub">이 활동은 형질마다 유전자 한 쌍으로 정해진다고 가정한 모의 활동이에요. 실제 얼굴 생김새는 여러 유전자와 환경의 영향을 함께 받아요.</p>${msg}`; };
    left.append(ctl(btn("아기 만들기 👶", () => { cur = TR.map(([L]) => { const m = Math.random() < .5 ? L : L.toLowerCase(), f = Math.random() < .5 ? L : L.toLowerCase(); return m === m.toUpperCase() ? m + f : f + m; }); babies.push(cur); task("one"); if (babies.length >= 3) task("three"); say(); })),
      askRow("같은 부모의 아이들 생김새가 서로 다른 까닭은?", [[0, "생식세포에 들어가는 유전자 조합이 매번 달라서"], [1, "부모의 유전자가 바뀌어서"], [2, "아이마다 부모가 달라서"]], v => { msg = v === 0 ? (task("q"), "<p>⭕ 부모는 한 쌍의 유전자 중 하나를 무작위로 생식세포에 넣어요. 형질이 여러 가지이므로 조합이 매우 다양해져 형제자매의 생김새가 서로 달라요.</p>") : "<p>❌ 아기를 여러 번 만들며 무엇이 바뀌는지 보세요.</p>"; say(); }));
    side(box, left, info); say();
  }
};
