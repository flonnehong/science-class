/* 3학년 2단원 날씨와 기후 변화 움직이는 모형 (2026-12-06).
   2022 개정 교육과정 [9과17-01]~[9과17-04]와 비상교육 중학교 과학 3 차례(2단원 10개 소단원)에 맞추었다.
   학생들에게 친숙한 장면(기상 관측 풍선, 한여름 자동차, 비행기 시간, 차가운 음료 컵, 페트병 구름, 바닷가 바람, 일기 예보)으로 만들었다.
   - 강수 과정은 ‘따뜻한 구름(저위도)’과 ‘차가운 구름(중위도)’으로 비교하고, 학설 이름은 붙이지 않는다.
   - 수치는 이해를 돕는 모형 값이다(포화 수증기량은 g/kg, 기후 자료는 반올림한 값).
   각 함수는 box 안에 모형을 만들고, task(이름)을 부르면 할 일 하나를 해낸 것으로 친다 */
import { h } from "./fb.js";
import { stage, T, rr, ln, arrow, range, INK } from "./sims.js";
const SUB = "#58547a", OK = "#0b6b33", RD = "#d93a47", BL = "#2265c9", OR = "#e07a1f";
const dot = (c, x, y, r, f, s, lw = 2) => { c.beginPath(); c.arc(x, y, Math.max(.1, r), 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
const side = (box, left, right) => box.append(h("div", { class: "side" }, left, right));
const note = () => h("div", { class: "why", "aria-live": "polite" });
const btn = (t, f, cls = "tg") => h("button", { type: "button", class: cls, onclick: f }, t);
const ctl = (...a) => h("div", { class: "controls" }, ...a);
const bin = (t, on, f) => btn(t, f, "bin" + (on ? " on" : ""));
const pickRow = (items, on, f) => { const row = ctl(); items.forEach(([v, t]) => row.append(bin(t, v === on, e => { [...row.children].forEach(b => b.classList.toggle("on", b === e.currentTarget)); f(v); }))); return row; };
/* 질문 한 줄: 보기 단추를 누르면 f(값) */
const askRow = (lab, items, f) => { const row = ctl(h("b", { class: "qlab" }, lab)); items.forEach(([v, t]) => row.append(btn(t, e => { [...row.querySelectorAll("button")].forEach(b => b.classList.toggle("on", b === e.currentTarget)); f(v); }, "bin"))); return row; };
const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;
const lerp = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const [x0, y0] = P[i - 1], [x1, y1] = P[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); } return P[P.length - 1][1]; };
/* 구름: 원 다섯 개를 합친 실루엣 (st가 있으면 바깥 테두리만 보이게 조금 크게 먼저 칠한다) */
const cloud = (c, x, y, s, col = "#fff", st = "#b9c2d6") => { const path = k => { c.beginPath(); [[-1, 0, .55], [-.35, -.35, .7], [.35, -.3, .62], [1, 0, .5], [0, .1, .6]].forEach(([dx, dy, r]) => { c.moveTo(x + dx * s + r * s * k, y + dy * s); c.arc(x + dx * s, y + dy * s, r * s * k, 0, 7); }); }; if (st) { path(1.07); c.fillStyle = st; c.fill(); } path(1); c.fillStyle = col; c.fill(); };
const sun = (c, x, y, r = 18) => { c.strokeStyle = "#f5b400"; c.lineWidth = 3; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(x + Math.cos(a) * (r + 4), y + Math.sin(a) * (r + 4)); c.lineTo(x + Math.cos(a) * (r + 11), y + Math.sin(a) * (r + 11)); c.stroke(); } dot(c, x, y, r, "#ffd23f", "#e0a000"); };
/* 물결 화살표(적외선 복사) */
const wavy = (c, x1, y1, x2, y2, col, w = 3) => { const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1), n = Math.max(2, Math.round(L / 14)); c.save(); c.translate(x1, y1); c.rotate(a); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(0, 0); for (let i = 1; i <= n * 4; i++) c.lineTo(i * (L - 10) / (n * 4), Math.sin(i * Math.PI / 2) * 5); c.stroke(); c.fillStyle = col; c.beginPath(); c.moveTo(L, 0); c.lineTo(L - 12, -6); c.lineTo(L - 12, 6); c.fill(); c.restore(); };
/* 그래프 축 */
const axes = (c, x, y, w, hh, xl, yl) => { ln(c, [[x, y - hh], [x, y], [x + w, y]], INK, 2); if (xl) T(c, xl, x + w, y - 10, 12, SUB, "right"); if (yl) T(c, yl, x + 4, y - hh - 10, 12, SUB, "left"); };
const thermo = (c, x, y, hh, f, col = RD) => { rr(c, x - 6, y - hh, 12, hh, 6, "#fff", INK, 2); const k = Math.max(0, Math.min(1, f)); rr(c, x - 3, y - 6 - (hh - 12) * k, 6, (hh - 12) * k + 6, 3, col); dot(c, x, y + 6, 10, col, INK, 2); };

/* 포화 수증기량 (g/kg, 모형 값) */
const SAT = [[0, 3.8], [5, 5.4], [10, 7.6], [15, 10.6], [20, 14.7], [25, 20.0], [30, 27.1], [35, 36.0]];
const sat = t => lerp(SAT, t);
const dewOf = v => lerp(SAT.map(([t, s]) => [s, t]), v);

export const SIMS_G3U2 = {
  /* 2-1 기상 관측 풍선: 높이에 따른 기온 변화로 대기권 4권역 찾기 */
  g3layers(box, task) {
    const P = [[0, 15], [11, -56], [20, -56], [50, -2], [80, -90], [100, -70]];
    const LY = [["대류권", 0, 11, "#e2f1ff"], ["성층권", 11, 50, "#ecefff"], ["중간권", 50, 80, "#f3ebff"], ["열권", 80, 100, "#fdeaf3"]];
    const PH = { cloud: ["구름·비·눈", 0, 5], ozone: ["오존층", 1, 27], meteor: ["유성", 2, 70], aurora: ["오로라", 3, 87], iss: ["국제 우주 정거장 (약 400 km)", 3, 99] };
    let hgt = 0, top = 0, ph = "cloud", placed = {}, msg = "", cold = false; const info = note(), left = h("div");
    const Y = k => 280 - k * 2.55, X = t => 320 + (t + 100) * 1.9;
    stage(left, 600, 305, (c, dt, tt) => {
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 305);
      LY.forEach(([n, a, b, col]) => { if (top <= a) return; const yb = Y(a), yt = Y(Math.min(b, top)); c.fillStyle = col; c.fillRect(32, yt, 568, yb - yt); if (top >= Math.min(b, 90)) { ln(c, [[32, Y(b)], [600, Y(b)]], "#c9c4dd", 1, [4, 4]); T(c, n, 78, (yb + Y(b)) / 2, 15); } });
      c.fillStyle = "#cfe9b8"; c.fillRect(32, Y(0), 568, 4);
      ln(c, [[32, Y(0)], [32, Y(100)]], INK, 2); for (let k = 0; k <= 100; k += 20) T(c, k + "", 18, Y(k), 11, SUB); T(c, "높이(km)", 6, 10, 12, SUB, "left");
      ln(c, [[X(-100), Y(0) + 4], [X(40), Y(0) + 4]], SUB, 1); [-100, -50, 0].forEach(t => T(c, t + "", X(t), Y(0) + 16, 11, SUB)); T(c, "기온(°C)", 596, Y(0) + 16, 11, SUB, "right");
      ln(c, [[X(0), Y(0)], [X(0), Y(100)]], "#d9d6ea", 1, [3, 4]);
      const pts = []; for (let k = 0; k <= top; k += .5) pts.push([X(lerp(P, k)), Y(k)]); if (pts.length > 1) ln(c, pts, RD, 3);
      Object.entries(PH).forEach(([k, [n, , y]]) => { if (placed[k]) { rr(c, 120, Y(y) - 10, 130, 20, 8, "#fff", OK, 1.5); T(c, n.replace(" (약 400 km)", " ↑"), 185, Y(y), 12, OK); } });
      const by = Y(hgt) - 20 + Math.sin(tt * 2) * 2; ln(c, [[270, by + 13], [270, by + 26]], SUB, 1.5); dot(c, 270, by, 12, "#ff9a76", INK, 1.5); rr(c, 265, by + 25, 10, 7, 2, "#fff", INK, 1.5);
      dot(c, X(lerp(P, hgt)), Y(hgt), 6, RD, INK, 1.5);
      rr(c, 440, 8, 156, 26, 8, "#fff", "#c9c4dd", 1.5); T(c, `${hgt} km · ${Math.round(lerp(P, hgt))} °C`, 518, 21, 14);
    });
    const say = () => { info.innerHTML = `<b class="t">기상 관측 풍선 띄우기</b><p>${top < 90 ? "풍선을 위로 올려 보세요. 높이에 따라 기온이 어떻게 변하는지 그래프가 그려져요." : "높이에 따른 <b>기온 변화</b>가 바뀌는 곳을 경계로 대기권을 <b>네 권역</b>으로 나누어요. 아래에서 현상을 골라 알맞은 권역에 놓아 보세요."}</p>${msg}`; };
    const lay = ctl(); LY.forEach(([n], i) => lay.append(btn(n, () => {
      if (top < 90) { msg = "<p>먼저 풍선을 90 km 위까지 올려 네 권역을 모두 찾아보세요.</p>"; say(); return; }
      if (PH[ph][1] === i) { placed[ph] = 1; msg = `<p>⭕ ${PH[ph][0]} → <b>${n}</b> 맞아요!</p>`; if (Object.keys(placed).length === 5) task("place"); }
      else msg = `<p>❌ ${PH[ph][0]}은(는) ${n}에서 나타나지 않아요. 다시 생각해 보세요.</p>`; say();
    }, "bin")));
    left.append(range("풍선 높이", 0, 100, 1, 0, " km", v => { hgt = v; top = Math.max(top, v); if (top >= 90) task("climb"); say(); }),
      pickRow(Object.entries(PH).map(([k, [n]]) => [k, n]), ph, v => { ph = v; msg = ""; say(); }), lay,
      askRow("가장 추운 곳이 있는 권역은?", LY.map(([n], i) => [i, n]), v => { if (top < 90) { msg = "<p>풍선을 끝까지 올려 그래프를 먼저 완성해요.</p>"; } else if (v === 2) { cold = true; task("cold"); msg = "<p>⭕ 중간권 꼭대기(약 80 km)가 약 −90 °C로 가장 추워요.</p>"; } else msg = "<p>❌ 그래프에서 기온이 가장 낮은 높이를 찾아보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 2-2 복사 평형 실험: 전등 아래 검은 컵의 온도 변화 */
  radeq(box, task) {
    const RISE = { 20: 18, 40: 7 }; let d = 20, t = 0, run = false, done = {}, lines = [], cur = [], msg = ""; const info = note(), left = h("div");
    const Tm = (dd, tm) => 20 + RISE[dd] * (1 - Math.exp(-tm / 3.2));
    const GX = m => 320 + m * 13, GY = v => 240 - (v - 15) * 7;
    stage(left, 600, 270, (c, dt) => {
      c.fillStyle = "#fffbf2"; c.fillRect(0, 0, 600, 270);
      if (run) { t = Math.min(20, t + dt * 2.6); cur.push([t, Tm(d, t)]); if (t >= 20) { run = false; done[d] = 1; lines.push({ d, pts: cur.slice() }); task("run"); if (done[20] && done[40]) task("dist"); say(); } }
      const cx = d === 20 ? 150 : 150, cy = d === 20 ? 150 : 190, temp = Tm(d, t);
      /* 전등 */ ln(c, [[40, 20], [90, 20]], INK, 3); rr(c, 70, 20, 14, 26, 3, "#999"); c.beginPath(); c.moveTo(56, 70); c.lineTo(98, 70); c.lineTo(84, 44); c.lineTo(70, 44); c.closePath(); c.fillStyle = "#6a6a7a"; c.fill(); dot(c, 77, 74, 9, run || t > 0 ? "#fff3a0" : "#eee", INK, 1.5);
      if (run || t > 0) for (let i = -1; i <= 1; i++) arrow(c, 80 + i * 10, 88, cx - 16 + i * 14, cy - 34, "#f5b400", 3);
      /* 컵 */ rr(c, cx - 30, cy - 26, 60, 66, 6, "#2a2a33", INK, 2); thermo(c, cx + 44, cy + 30, 90, (temp - 15) / 30);
      T(c, `${temp.toFixed(1)} °C`, cx + 44, cy + 58, 14); T(c, `전등과 거리 ${d} cm`, 150, 262, 12, SUB);
      /* 흡수·방출 막대 */ const ab = RISE[d] / 18, em = ab * (1 - Math.exp(-t / 3.2));
      T(c, "흡수", 214, 40, 12, SUB); rr(c, 196, 50, 36, 90, 5, "#fff", "#c9c4dd", 1.5); rr(c, 198, 140 - 88 * ab, 32, 88 * ab, 4, "#f5b400");
      T(c, "방출", 262, 40, 12, SUB); rr(c, 244, 50, 36, 90, 5, "#fff", "#c9c4dd", 1.5); rr(c, 246, 140 - 88 * em, 32, 88 * em, 4, RD);
      if (t > 0) for (let i = 0; i < 2; i++) wavy(c, cx - 14 + i * 28, cy - 30, cx - 24 + i * 48, cy - 44 - 40 * em, RD, 2);
      /* 그래프 */ axes(c, 320, 240, 270, 200, "시간(분)", "온도(°C)"); [20, 30, 40].forEach(v => { ln(c, [[320, GY(v)], [590, GY(v)]], "#eee", 1); T(c, v + "", 306, GY(v), 11, SUB); }); [0, 10, 20].forEach(m => T(c, m + "", GX(m), 252, 11, SUB));
      lines.forEach(L => { ln(c, L.pts.map(([m, v]) => [GX(m), GY(v)]), L.d === 20 ? "#f2a3a8" : "#a8c4f0", 3); T(c, L.d + " cm", GX(20) - 4, GY(L.pts[L.pts.length - 1][1]) - 10, 11, SUB, "right"); });
      if (cur.length > 1) ln(c, cur.map(([m, v]) => [GX(m), GY(v)]), d === 20 ? RD : BL, 3);
    });
    const say = () => { const s = t >= 20; info.innerHTML = `<b class="t">복사 평형 실험</b><p>검은 알루미늄 컵에 전등 빛을 비추고 온도를 재요. ${run ? "온도를 재는 중…" : s ? `처음에는 온도가 오르다가 <b>${Tm(d, 20).toFixed(1)} °C 부근에서 더 이상 오르지 않아요.</b>` : "‘전등 켜기’를 눌러 실험을 시작해요."}</p>${s ? "<p><b>질문</b> 온도가 일정해졌을 때 컵이 흡수하는 에너지와 방출하는 에너지는?</p>" : ""}${msg}`; };
    left.append(pickRow([[20, "전등과 거리 20 cm"], [40, "전등과 거리 40 cm"]], d, v => { if (run) return; d = v; t = 0; cur = []; msg = ""; say(); }),
      ctl(btn("전등 켜기 💡", () => { if (run) return; t = 0; cur = []; run = true; msg = ""; say(); }, "tg pri")),
      askRow("일정할 때:", [[0, "흡수 > 방출"], [1, "흡수 = 방출"], [2, "흡수 < 방출"]], v => { if (t < 20) { msg = "<p>먼저 실험을 끝까지 해 보세요.</p>"; } else if (v === 1) { task("equal"); msg = "<p>⭕ 흡수하는 에너지양과 방출하는 에너지양이 같아 온도가 일정해요. 이런 상태를 <b>복사 평형</b>이라고 해요.</p>"; } else msg = "<p>❌ 오른쪽 막대를 비교해 보세요. 온도가 오르지도 내리지도 않으려면?</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 2-2 온실 효과: 대기가 없을 때와 있을 때 지구 평균 기온 */
  greenhouse(box, task) {
    let air = false, gas = 1, temp = -18, msg = ""; const info = note(), left = h("div");
    const target = () => air ? 15 + (gas - 1) * 4 : -18;
    stage(left, 600, 270, (c, dt, tt) => {
      c.fillStyle = "#0f1734"; c.fillRect(0, 0, 600, 270); temp += (target() - temp) * Math.min(1, dt * 1.6);
      for (let i = 0; i < 25; i++) dot(c, (i * 97) % 600, (i * 37) % 70, 1, "#fff");
      sun(c, 44, 40, 20);
      if (air) { c.fillStyle = "rgba(120,180,255,.28)"; c.fillRect(0, 110, 600, 110); T(c, "대기", 590, 122, 12, "#cfe3ff", "right"); for (let i = 0; i < Math.round(10 * gas); i++) { const x = (i * 53 + tt * 10) % 600, y = 130 + (i * 29) % 80; dot(c, x, y, 4, "#9be38b", "#2c6b24", 1); } }
      c.fillStyle = "#3f8f4e"; c.fillRect(0, 220, 600, 50); c.fillStyle = "#2f6fb0"; c.fillRect(380, 220, 220, 50);
      for (let i = 0; i < 3; i++) arrow(c, 80 + i * 60, 60 + i * 6, 140 + i * 70, 210, "#ffd23f", 4);
      arrow(c, 150, 214, 210, 90, "#fff7c0", 2); T(c, "반사", 214, 82, 11, "#fff7c0");
      const k = (temp + 30) / 60;
      for (let i = 0; i < 3; i++) { const x = 300 + i * 70; if (air) { wavy(c, x, 214, x + 10, 130, "#ff6b6b", 3); const back = Math.min(.9, .35 * gas); c.globalAlpha = .45 + back * .5; wavy(c, x + 18, 128, x + 22, 205, "#ff9a9a", 2); c.globalAlpha = 1; wavy(c, x + 10, 118, x + 14, 24, "#ff6b6b", 2); } else wavy(c, x, 214, x + 14, 24, "#ff6b6b", 3); }
      T(c, "지구 복사 에너지 (적외선)", 400, 14, 12, "#ffb3b3");
      thermo(c, 560, 190, 120, k, temp > 0 ? RD : BL); rr(c, 470, 228, 120, 30, 8, "#fff", INK, 1.5); T(c, `평균 ${temp.toFixed(0)} °C`, 530, 243, 15);
    });
    const say = () => { info.innerHTML = `<b class="t">${air ? "대기가 있는 지구" : "대기가 없는 지구"}</b><p>${air ? `대기 속 <b>온실 기체</b>(수증기, 이산화 탄소, 메테인 등)가 지표에서 나오는 에너지를 흡수했다가 다시 지표로 방출해요. 그래서 지구 평균 기온이 약 <b>${target().toFixed(0)} °C</b>에서 복사 평형을 이뤄요.` : "대기가 없으면 지표에서 나온 에너지가 곧바로 우주로 빠져나가 평균 기온이 약 <b>−18 °C</b>에서 복사 평형을 이뤄요."}</p>${air && gas > 1 ? "<p>온실 기체가 늘어나면 지표로 되돌아오는 에너지가 많아져 <b>더 높은 온도에서</b> 복사 평형을 이뤄요. → 지구 온난화</p>" : ""}${msg}`; };
    left.append(pickRow([[false, "대기가 없을 때"], [true, "대기가 있을 때"]], air, v => { air = v; if (!air) task("none"); else if (gas === 1) task("air"); say(); }),
      range("온실 기체의 양 (지금 = 1)", 1, 2, .5, 1, " 배", v => { gas = v; if (air && gas >= 2) task("more"); if (air && gas === 1) task("air"); say(); }));
    side(box, left, info); say();
  },

  /* 2-3 기후 자료 그래프 읽기: 이산화 탄소 농도, 지구 평균 기온, 북극 바다 얼음 */
  warming(box, task) {
    const D = {
      co2: { n: "대기 중 이산화 탄소 농도", u: "ppm", min: 300, max: 430, col: "#7a5cff", P: [[1960, 317], [1970, 326], [1980, 339], [1990, 354], [2000, 370], [2010, 390], [2020, 414], [2023, 421]] },
      temp: { n: "지구 평균 기온 변화 (1951~1980년 평균과의 차)", u: "°C", min: -.4, max: 1.4, col: RD, P: [[1960, -.03], [1970, .03], [1980, .26], [1990, .45], [2000, .39], [2010, .72], [2020, 1.01], [2023, 1.17]] },
      ice: { n: "9월 북극 바다 얼음 면적", u: "백만 km²", min: 3, max: 8.5, col: BL, P: [[1980, 7.7], [1990, 6.2], [2000, 6.3], [2010, 4.9], [2020, 4.0], [2023, 4.4]] }
    };
    let key = "co2", yr = 1960, seen = {}, msg = ""; const info = note(), left = h("div");
    const GX = y => 60 + (y - 1960) * 8.2;
    stage(left, 600, 270, c => {
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 270); const R = D[key], GY = v => 230 - (v - R.min) / (R.max - R.min) * 190;
      axes(c, 60, 230, 530, 200, "연도", R.u); for (let y = 1960; y <= 2020; y += 10) { T(c, y + "", GX(y), 244, 11, SUB); ln(c, [[GX(y), 40], [GX(y), 230]], "#f0eef7", 1); }
      for (let i = 0; i <= 4; i++) { const v = R.min + (R.max - R.min) * i / 4; T(c, (Math.round(v * 10) / 10) + "", 48, GY(v), 11, SUB, "right"); }
      if (key === "temp") ln(c, [[60, GY(0)], [590, GY(0)]], "#bbb", 1, [4, 4]);
      const y0 = R.P[0][0]; if (yr >= y0) { const pts = []; for (let y = y0; y <= yr; y += .5) pts.push([GX(y), GY(lerp(R.P, y))]); ln(c, pts, R.col, 3); dot(c, GX(yr), GY(lerp(R.P, yr)), 6, R.col, INK, 1.5); }
      T(c, R.n, 320, 18, 14);
    });
    const say = () => { const R = D[key], y0 = R.P[0][0]; info.innerHTML = `<b class="t">${R.n}</b><p>${yr < y0 ? `${y0}년부터 자료가 있어요. 연도를 더 옮겨 보세요.` : `${yr}년: 약 <b>${lerp(R.P, yr).toFixed(key === "co2" ? 0 : 1)} ${R.u}</b> (처음 ${y0}년: ${R.P[0][1]} ${R.u})`}</p><p class="hint">자료: NOAA, NASA, NSIDC 값을 반올림했어요.</p>${msg}`; };
    const look = () => { if (yr >= 2020) { seen[key] = 1; if (seen.co2 && seen.temp) task("both"); if (seen.ice) task("ice"); } };
    left.append(pickRow(Object.entries(D).map(([k, r]) => [k, { co2: "이산화 탄소", temp: "지구 평균 기온", ice: "북극 바다 얼음" }[k]]), key, v => { key = v; msg = ""; look(); say(); }),
      range("연도", 1960, 2023, 1, 1960, "년", v => { yr = v; look(); say(); }),
      askRow("이산화 탄소가 늘어나는 동안 기온은?", [[0, "높아졌다"], [1, "변함없다"], [2, "낮아졌다"]], v => { if (!(seen.co2 && seen.temp)) msg = "<p>두 그래프를 2020년까지 먼저 읽어 보세요.</p>"; else if (v === 0) { task("rel"); msg = "<p>⭕ 이산화 탄소 농도가 높아지는 동안 지구 평균 기온도 높아졌어요. 온실 기체가 늘어 온실 효과가 강해졌기 때문이에요.</p>"; } else msg = "<p>❌ 기온 그래프의 처음과 끝을 다시 비교해 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 2-4 대기 대순환: 위도별 에너지와 세 개의 순환, 지표 바람 */
  globalwind(box, task) {
    const BAND = [["0°~30°", "무역풍", -1], ["30°~60°", "편서풍", 1], ["60°~90°", "극동풍", -1]];
    let mode = "heat", band = 0, named = {}, msg = ""; const info = note(), left = h("div");
    const LX = lat => 300 + lat * 3.2, GY = 230;
    stage(left, 600, 270, (c, dt, tt) => {
      c.fillStyle = "#f7fbff"; c.fillRect(0, 0, 600, 270);
      /* 왼쪽: 위도별 흡수·방출 */
      T(c, "위도별 에너지", 130, 16, 14, SUB); const AB = [100, 92, 76, 55, 36, 22], EM = [64, 63, 60, 56, 50, 44];
      for (let i = 0; i < 6; i++) { const y = 230 - i * 34; T(c, `${i * 15}~${i * 15 + 15}°`, 36, y - 10, 11, SUB); rr(c, 62, y - 22, AB[i] * 1.7, 11, 3, "#f5b400"); rr(c, 62, y - 9, EM[i] * 1.7, 11, 3, RD);
        if (mode === "heat") T(c, AB[i] > EM[i] ? "남음" : "부족", 250, y - 10, 12, AB[i] > EM[i] ? OK : BL); }
      rr(c, 62, 242, 10, 10, 2, "#f5b400"); T(c, "흡수", 78, 247, 11, SUB, "left"); rr(c, 120, 242, 10, 10, 2, RD); T(c, "방출", 136, 247, 11, SUB, "left");
      if (mode === "heat") { arrow(c, 280, 220, 280, 56, OR, 4); T(c, "열 운반", 280, 36, 12, OR); }
      /* 오른쪽: 단면 */
      ln(c, [[LX(0), GY], [LX(90), GY]], INK, 2); [0, 30, 60, 90].forEach(l => { T(c, l + "°", LX(l), GY + 14, 11, SUB); ln(c, [[LX(l), GY], [LX(l), 60]], "#e2e0ee", 1, [3, 4]); });
      T(c, "적도", LX(0), GY + 28, 11, SUB); T(c, "북극", LX(90), GY + 28, 11, SUB);
      if (mode === "cells") {
        const CL = [[15, 1, "#ffb08a"], [45, -1, "#9fd3a8"], [75, 1, "#9cc0f5"]];
        CL.forEach(([m, dir, col]) => { const cx = LX(m), rx = 44, ry = 70, cy = 150; c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.stroke();
          for (let i = 0; i < 6; i++) { const a = dir * tt * 1.2 + i * Math.PI / 3; dot(c, cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 4, col, INK, 1); } });
        T(c, "상승", LX(0) + 14, 70, 11, SUB); T(c, "하강", LX(30), 70, 11, SUB); T(c, "상승", LX(60), 70, 11, SUB); T(c, "하강", LX(90) - 12, 70, 11, SUB);
        BAND.forEach(([, n, dir], i) => { const x0 = LX(i * 30 + 15); arrow(c, x0 - dir * 26, GY - 10, x0 + dir * 26, GY - 10, INK, 3); rr(c, x0 - 34, GY - 44, 68, 20, 8, named[i] ? "#e9f8ee" : "#fff", named[i] ? OK : "#c9c4dd", 1.5); T(c, named[i] ? n : "?", x0, GY - 34, 13, named[i] ? OK : SUB); });
      } else { T(c, "‘대기 대순환’을 눌러", LX(45), 130, 14, SUB); T(c, "공기의 순환을 보세요", LX(45), 152, 14, SUB); }
    }, { auto: 1, v: [[-60, 2, 356, 258], [288, 40, 312, 226]] });
    const say = () => { info.innerHTML = mode === "heat" ? `<b class="t">위도별 에너지 불균형</b><p>저위도는 흡수하는 에너지가 방출하는 에너지보다 <b>많고</b>, 고위도는 <b>적어요</b>. 그런데도 적도가 계속 뜨거워지지 않는 까닭은 대기와 바닷물이 남는 에너지를 고위도로 <b>운반</b>하기 때문이에요.</p>${msg}`
      : `<b class="t">대기 대순환 (북반구)</b><p>지구가 자전하기 때문에 북반구에는 순환이 <b>세 개</b> 생겨요. 지표 가까이에서 부는 바람의 이름을 위도대별로 맞혀 보세요.</p><p class="hint">바람 이름은 불어오는 방향으로 붙여요. 편서풍 = 서쪽에서 불어오는 바람.</p>${msg}`; };
    const names = ctl(); ["무역풍", "편서풍", "극동풍"].forEach(n => names.append(btn(n, () => {
      if (mode !== "cells") { msg = "<p>먼저 ‘대기 대순환’을 눌러 보세요.</p>"; say(); return; }
      if (BAND[band][1] === n) { named[band] = 1; msg = `<p>⭕ ${BAND[band][0]}의 지표에서는 <b>${n}</b>이 불어요.${n === "편서풍" ? " 우리나라(약 33°~38°)는 편서풍대에 있어서 날씨가 대체로 서쪽에서 동쪽으로 바뀌어요." : ""}</p>`; if (Object.keys(named).length === 3) task("name"); }
      else msg = "<p>❌ 그림의 화살표 방향을 다시 보세요.</p>"; say(); }, "bin")));
    left.append(pickRow([["heat", "위도별 에너지"], ["cells", "대기 대순환"]], mode, v => { mode = v; msg = ""; task(v); say(); }),
      pickRow(BAND.map(([b], i) => [i, b]), band, v => { band = v; msg = ""; say(); }), names);
    side(box, left, info); task("heat"); say();
  },

  /* 2-5 포화 수증기량 곡선: 공기를 식히며 이슬점과 상대습도 찾기 */
  satcurve(box, task) {
    const AIR = { summer: ["여름 교실", 30, 20.0], winter: ["겨울 교실", 20, 5.4], rainy: ["장마철 바깥", 25, 17.3] };
    let key = "summer", tc = 30, tried = {}, msg = ""; const info = note(), left = h("div");
    const GX = t => 60 + t * 14.2, GY = v => 250 - v * 5.6;
    const st = () => { const v0 = AIR[key][2], s = sat(tc), v = Math.min(v0, s); return { v0, s, v, rh: v / s * 100, dew: dewOf(v0), cond: v0 - v }; };
    stage(left, 600, 280, c => {
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 280); const S = st();
      axes(c, 60, 250, 520, 225, "기온(°C)", "수증기량(g/kg)"); for (let t = 0; t <= 35; t += 5) T(c, t + "", GX(t), 263, 11, SUB); for (let v = 0; v <= 40; v += 10) { T(c, v + "", 48, GY(v), 11, SUB, "right"); ln(c, [[60, GY(v)], [580, GY(v)]], "#f0eef7", 1); }
      const pts = []; for (let t = 0; t <= 35; t += .5) pts.push([GX(t), GY(sat(t))]); ln(c, pts, BL, 3); T(c, "포화 수증기량 곡선 (곡선 위 = 포화 상태)", GX(33), GY(sat(33)) - 30, 12, BL, "right");
      T(c, "곡선 아래 = 불포화 상태", GX(29), GY(5), 12, SUB);
      ln(c, [[GX(S.dew), GY(S.v0)], [GX(Math.max(tc, S.dew)), GY(S.v0)]], OK, 2, [5, 4]); ln(c, [[GX(S.dew), GY(S.v0)], [GX(S.dew), 250]], OK, 2, [5, 4]); T(c, `이슬점 ${S.dew.toFixed(1)} °C`, GX(S.dew), 236, 12, OK);
      ln(c, [[GX(tc), GY(S.s)], [GX(tc), 250]], "#c9c4dd", 1.5, [3, 3]); dot(c, GX(tc), GY(S.s), 4, BL);
      if (S.cond > .01) { rr(c, GX(tc) - 7, GY(S.v0), 14, GY(S.v) - GY(S.v0), 3, "#9fd0ff", BL, 1.5); T(c, `응결 ${S.cond.toFixed(1)} g`, GX(tc) + 12, (GY(S.v0) + GY(S.v)) / 2, 12, BL, "left"); }
      dot(c, GX(tc), GY(S.v), 8, S.cond > .01 ? BL : OR, INK, 2);
    });
    const say = () => { const S = st(); info.innerHTML = `<b class="t">${AIR[key][0]}의 공기 1 kg</b><p>기온 <b>${tc} °C</b> · 포화 수증기량 ${S.s.toFixed(1)} g · 실제 수증기량 <b>${S.v.toFixed(1)} g</b></p><p>상대습도 = ${S.v.toFixed(1)} ÷ ${S.s.toFixed(1)} × 100 ≈ <b>${Math.round(S.rh)} %</b></p>${S.cond > .01 ? `<p>💧 이슬점(${S.dew.toFixed(1)} °C)보다 차가워져 수증기 <b>${S.cond.toFixed(1)} g</b>이 물방울로 응결했어요.</p>` : Math.round(S.rh) >= 99 ? "<p>💧 포화 상태! 여기가 <b>이슬점</b>이에요. 더 식히면 응결이 일어나요.</p>" : "<p>공기의 온도를 낮춰 보세요.</p>"}${msg}`; };
    const sl = range("공기의 온도", 0, 35, 1, tc, " °C", v => { tc = v; const S = st(); if (S.rh >= 99) { tried[key] = 1; task("dew"); if (Object.keys(tried).length === 3) task("all3"); } if (S.cond >= 3) task("cond"); say(); });
    left.append(pickRow(Object.entries(AIR).map(([k, a]) => [k, `${a[0]} (${a[1]} °C)`]), key, v => { key = v; tc = AIR[v][1]; const inp = sl.querySelector("input"); inp.value = tc; sl.querySelector("b").textContent = tc + " °C"; msg = ""; say(); }), sl);
    side(box, left, info); say();
  },

  /* 2-6 페트병 구름 만들기: 압축하면 따뜻, 마개를 열면 팽창하며 차가워져 구름 */
  cloudbottle(box, task) {
    let n = 0, temp = 20, open = false, fog = 0, smoke = false, hist = [], acc = 0, made = {}, msg = ""; const info = note(), left = h("div");
    stage(left, 600, 280, (c, dt, tt) => {
      c.fillStyle = "#f7fbff"; c.fillRect(0, 0, 600, 280);
      temp += (20 - temp) * Math.min(1, dt * (open ? .12 : .05)); if (open) fog = Math.max(0, fog - dt * .08);
      acc += dt; if (acc > .1) { acc = 0; hist.push(temp); if (hist.length > 220) hist.shift(); }
      /* 병 */ rr(c, 80, 60, 120, 190, 22, "#e9f6ff", INK, 3); rr(c, 118, 36, 44, 28, 6, open ? "#ddd" : "#ff7a59", INK, 2);
      if (!open) { rr(c, 130, 10, 20, 28, 3, "#9aa0b4", INK, 1.5); ln(c, [[140, 10], [140, -4]], INK, 3); }
      else T(c, "마개 열림!", 230, 40, 13, RD);
      rr(c, 86, 200, 108, 44, 14, "#bfe3ff"); T(c, "물 조금", 140, 222, 11, SUB);
      if (smoke) for (let i = 0; i < 14; i++) dot(c, 100 + (i * 37) % 90, 90 + (i * 53) % 100, 1.6, "#888");
      if (fog > .02) for (let i = 0; i < 14; i++) { c.globalAlpha = fog * .75; cloud(c, 105 + (i * 31) % 80, 90 + (i * 47) % 100, 13, "#fff", null); } c.globalAlpha = 1;
      thermo(c, 236, 220, 120, (temp - 10) / 20); rr(c, 196, 236, 82, 24, 6, "#203028"); T(c, `${temp.toFixed(1)} °C`, 237, 248, 13, "#7dffb0");
      T(c, `펌프 ${n}번`, 140, 268, 13, SUB);
      /* 온도 센서 그래프 */ axes(c, 320, 250, 265, 200, "시간", "온도(°C)"); [10, 20, 30].forEach(v => { const y = 250 - (v - 8) * 8.5; ln(c, [[320, y], [585, y]], "#eee", 1); T(c, v + "", 308, y, 11, SUB); });
      if (hist.length > 1) ln(c, hist.map((v, i) => [320 + i * 1.2, 250 - (v - 8) * 8.5]), RD, 2.5);
    });
    const say = () => { info.innerHTML = `<b class="t">페트병 구름 만들기</b><p>${open ? (fog > .1 ? "병 속 공기가 갑자기 <b>팽창</b>하면서 온도가 내려가 이슬점에 이르자 수증기가 응결해 뿌옇게 <b>구름</b>이 생겼어요!" : "온도가 조금 내려갔지만 구름이 잘 보이지 않아요. 펌프를 더 많이 눌러 보세요.") : n ? "공기가 <b>압축</b>되어 병 속 온도가 올라가요. 충분히 누른 뒤 마개를 열어 보세요." : "펌프 마개로 병 속에 공기를 넣어 보세요."}</p>${smoke ? "<p>향 연기를 넣었어요. 연기 알갱이는 수증기가 달라붙는 <b>응결핵</b> 역할을 해요.</p>" : ""}${msg}`; };
    left.append(ctl(btn("펌프 누르기", () => { if (open) { open = false; n = 0; fog = 0; } if (n < 10) { n++; temp += .9; } if (n >= 5) task("pump"); say(); }, "tg pri"),
      btn("마개 열기", () => { if (open) return; open = true; temp -= n * 1.6; fog = n >= 4 ? Math.min(1, (n - 2) / 6) * (smoke ? 1 : .45) : 0; if (fog > .1) { task("cloud"); made[smoke ? "s" : "n"] = 1; if (made.s && made.n) task("smoke"); } say(); }),
      btn("향 연기 넣기 / 빼기", () => { smoke = !smoke; open = false; n = 0; fog = 0; say(); })));
    side(box, left, info); say();
  },

  /* 2-6 산을 오르는 공기 덩어리: 단열 팽창과 구름 밑면 높이 */
  parcel(box, task) {
    let T0 = 25, D0 = 17, s = 0, run = false, msg = ""; const info = note(), left = h("div");
    const Hm = 2000, X = q => 70 + q * 300, Y = hm => 262 - hm * .095;
    const base = () => Math.max(0, (T0 - D0) / .8 * 100);
    const at = hm => { const b = base(); return hm < b ? { t: T0 - hm / 100, d: D0 - .2 * hm / 100 } : { t: T0 - b / 100 - (hm - b) / 200, d: T0 - b / 100 - (hm - b) / 200 }; };
    stage(left, 600, 280, (c, dt, tt) => {
      const g = c.createLinearGradient(0, 0, 0, 280); g.addColorStop(0, "#cfe6ff"); g.addColorStop(1, "#f4faff"); c.fillStyle = g; c.fillRect(0, 0, 600, 280);
      if (run) { s = Math.min(1, s + dt * .22); if (s >= 1) { run = false; task("run"); if (base() < Hm) task("cloud"); if (base() <= 600) task("low"); say(); } }
      const b = base(); if (b < Hm && s > 0) { const hNow = s * Hm; if (hNow > b) for (let x = X(b / Hm); x <= X(s); x += 24) cloud(c, x - 14, Y((x - 70) / 300 * Hm) - 22, 16, "rgba(255,255,255,.92)", null); ln(c, [[X(b / Hm) - 40, Y(b)], [X(b / Hm) + 40, Y(b)]], BL, 2, [5, 4]); const bx = X(b / Hm); if (bx - 46 > 140) T(c, `구름 밑면 약 ${Math.round(b / 10) * 10} m`, bx - 46, Y(b), 12, BL, "right"); else T(c, `구름 밑면 약 ${Math.round(b / 10) * 10} m`, bx + 46, Y(b) + 14, 12, BL, "left"); }
      c.beginPath(); c.moveTo(0, 262); c.lineTo(X(0), 262); c.lineTo(X(1), Y(Hm)); c.lineTo(600, 262); c.lineTo(600, 280); c.lineTo(0, 280); c.closePath(); c.fillStyle = "#8bbf6a"; c.fill(); c.strokeStyle = "#4d7f37"; c.lineWidth = 2; c.stroke();
      T(c, "2000 m", X(1), Y(Hm) - 12, 11, SUB); T(c, "0 m", X(0) - 10, 270, 11, SUB, "right");
      const hm = s * Hm, A = at(hm), r = 14 * (1 + hm / 3000); dot(c, X(s), Y(hm) - r - 2, r, hm >= base() && base() < Hm ? "#fff" : "#ffd9a8", INK, 2);
      arrow(c, X(s) - 60, Y(hm) + 8, X(s) - 30, Y(hm) - 10, "#7aa8d8", 3);
      rr(c, 400, 14, 190, 70, 10, "#fff", "#c9c4dd", 1.5); T(c, `높이 ${Math.round(hm)} m`, 495, 30, 13); T(c, `공기 덩어리 ${A.t.toFixed(1)} °C`, 495, 50, 13, RD); T(c, `이슬점 ${A.d.toFixed(1)} °C`, 495, 70, 13, BL);
    });
    const say = () => { const b = base(); info.innerHTML = `<b class="t">산을 타고 오르는 공기</b><p>공기 덩어리가 올라가면 주변 기압이 낮아져 <b>부피가 팽창</b>하고(단열 팽창) <b>기온이 낮아져요</b>. 기온이 이슬점에 이르면 수증기가 응결해 <b>구름</b>이 생겨요.</p><p>지금 조건에서 구름 밑면 높이: <b>${b < Hm ? "약 " + Math.round(b / 10) * 10 + " m" : "2000 m보다 높아 산에서는 구름이 안 생겨요"}</b></p><p class="hint">이 모형에서 공기 덩어리는 100 m 오를 때 약 1 °C씩 식고, 이슬점은 약 0.2 °C씩 낮아져요.</p>${msg}`; };
    left.append(range("지표 기온", 20, 30, 1, T0, " °C", v => { T0 = v; if (D0 > T0) D0 = T0; s = 0; say(); }), range("지표 이슬점 (수증기가 많을수록 높음)", 5, 25, 1, D0, " °C", v => { D0 = Math.min(v, T0); s = 0; say(); }),
      ctl(btn("공기 덩어리 올려 보내기 ⛰", () => { s = 0; run = true; say(); }, "tg pri")));
    side(box, left, info); say();
  },

  /* 2-7 비와 눈이 만들어지는 과정: 따뜻한 구름과 차가운 구름 */
  raindrop(box, task) {
    let mode = "warm", gT = 5, drops = [], big = null, fallen = [], msg = ""; const info = note(), left = h("div");
    const reset = () => { drops = Array.from({ length: 60 }, (_, i) => ({ x: 50 + (i * 83) % 500, y: 50 + (i * 47) % 120, r: 2 + (i % 3) * .6, ph: i })); big = null; fallen = []; };
    reset();
    const zero = () => mode === "warm" ? -1 : gT <= 0 ? 999 : 268 - gT * 15; /* 0 °C가 되는 높이 (y). 지상 기온이 높을수록 높아진다 */
    stage(left, 600, 290, (c, dt, tt) => {
      c.fillStyle = mode === "warm" ? "#eaf4ff" : "#eef1fb"; c.fillRect(0, 0, 600, 290);
      rr(c, 30, 40, 540, 140, 60, "rgba(255,255,255,.85)", "#c9cfdf", 1.5);
      c.fillStyle = "#8bbf6a"; c.fillRect(0, 270, 600, 20);
      const z = zero(); if (mode === "cold") { if (z < 270) { ln(c, [[0, z], [600, z]], BL, 2, [6, 5]); T(c, "0 °C", 592, z - 10, 12, BL, "right"); } else T(c, "땅까지 0 °C보다 낮음", 592, 258, 12, BL, "right"); T(c, "0 °C보다 낮음: 얼음 알갱이 + 물방울", 20, 28, 12, BL, "left"); }
      else T(c, "구름 전체가 0 °C보다 높음", 20, 28, 12, OR, "left");
      drops.forEach(d => { d.x += Math.sin(tt + d.ph) * .2; if (d.r > .3) dot(c, d.x, d.y + Math.cos(tt * .8 + d.ph) * 2, d.r, "#7fb6f0"); });
      if (!big) big = { x: 140 + Math.random() * 320, y: 50, s: 3, ice: mode === "cold" };
      const B = big;
      if (B.y < 175) { B.y += dt * (mode === "warm" ? 18 + B.s * 4 : 10 + B.s * 3);
        drops.forEach(d => { const dd = Math.hypot(d.x - B.x, d.y - B.y); if (mode === "warm" && dd < B.s + d.r + 12 && d.r > .3) { B.s = Math.cbrt(B.s ** 3 + d.r ** 3 * 4); d.r = 0; }
          if (mode === "cold" && dd < 60 && d.r > .3) { d.r -= dt * .7; B.s += dt * .35; if (Math.random() < .03) arrow(c, d.x, d.y, mix(d.x, B.x, .6), mix(d.y, B.y, .6), "#9aa3b8", 1); } });
        if (B.y >= 175 && B.s < 5.5) { B.y = 50; B.x = 140 + Math.random() * 320; } }
      else { B.y += dt * 140; if (B.ice && B.y > z && z > 0 && gT > 1) B.ice = false; }
      if (B.ice) { c.strokeStyle = "#2a6fdb"; c.lineWidth = 2; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; c.beginPath(); c.moveTo(B.x - Math.cos(a) * B.s, B.y - Math.sin(a) * B.s); c.lineTo(B.x + Math.cos(a) * B.s, B.y + Math.sin(a) * B.s); c.stroke(); } }
      else { c.beginPath(); c.moveTo(B.x, B.y - B.s * 1.5); c.quadraticCurveTo(B.x + B.s, B.y + B.s * .2, B.x, B.y + B.s); c.quadraticCurveTo(B.x - B.s, B.y + B.s * .2, B.x, B.y - B.s * 1.5); c.fillStyle = "#3b8be8"; c.fill(); }
      if (B.y > 266) { fallen.push({ x: B.x, ice: B.ice }); if (fallen.length > 12) fallen.shift(); task(mode === "warm" ? "warm" : B.ice ? "snow" : "cold"); last = B.ice ? "snow" : "rain"; say(); big = null; drops.forEach(d => { if (d.r < .3) { d.r = 2 + Math.random() * 1.2; } }); }
      fallen.forEach(f => f.ice ? T(c, "❄", f.x, 278, 14, "#2a6fdb") : dot(c, f.x, 278, 4, "#3b8be8"));
      T(c, `지상 기온 ${mode === "warm" ? "25" : gT} °C`, 590, 282, 12, SUB, "right");
    });
    let last = "";
    const say = () => { info.innerHTML = mode === "warm" ? `<b class="t">따뜻한 구름 (열대 지방, 저위도)</b><p>크기가 다른 물방울이 떨어지면서 <b>서로 부딪쳐 합쳐지며</b> 커져요. 충분히 무거워지면 <b>비</b>가 되어 내려요.</p>${msg}`
      : `<b class="t">차가운 구름 (중위도, 고위도)</b><p>0 °C보다 낮은 구름 윗부분에는 <b>얼음 알갱이</b>와 얼지 않은 물방울이 함께 있어요. 물방울에서 증발한 수증기가 얼음 알갱이에 달라붙어 얼음 알갱이가 <b>커져요</b>.</p><p>무거워진 얼음 알갱이가 떨어지다가 ${gT > 1 ? "따뜻한 층에서 <b>녹으면 비</b>가 돼요." : "녹지 않고 그대로 내려오면 <b>눈</b>이 돼요."}${last ? ` (방금 내린 것: ${last === "snow" ? "눈" : "비"})` : ""}</p>${msg}`; };
    const gs = range("지상 기온", -5, 10, 1, gT, " °C", v => { gT = v; say(); });
    left.append(pickRow([["warm", "따뜻한 구름 (저위도)"], ["cold", "차가운 구름 (중위도)"]], mode, v => { mode = v; last = ""; reset(); gs.style.display = v === "cold" ? "" : "none"; say(); }), gs);
    gs.style.display = "none"; side(box, left, info); say();
  },

  /* 2-8 기압: 높이에 따른 기압과 과자 봉지, 모든 방향으로 작용하는 기압 */
  pressure(box, task) {
    let hm = 0, ang = 0, angs = {}, msg = ""; const info = note(), left = h("div");
    const Pm = x => 1013 * Math.pow(1 - 2.25577e-5 * x, 5.2559);
    stage(left, 600, 280, (c, dt, tt) => {
      const g = c.createLinearGradient(0, 0, 0, 280); g.addColorStop(0, "#9ec9ff"); g.addColorStop(1, "#eaf5ff"); c.fillStyle = g; c.fillRect(0, 0, 300, 280); c.fillStyle = "#fffbf2"; c.fillRect(300, 0, 300, 280);
      const p = Pm(hm), Y = x => 262 - x / 8848 * 220;
      c.beginPath(); c.moveTo(0, 270); c.lineTo(120, Y(8848)); c.lineTo(250, 270); c.closePath(); c.fillStyle = "#a7a39b"; c.fill(); c.beginPath(); c.moveTo(95, Y(7000)); c.lineTo(120, Y(8848)); c.lineTo(145, Y(7000)); c.closePath(); c.fillStyle = "#fff"; c.fill();
      for (let i = 0; i < 70; i++) { const y = 262 - Math.pow((i * 37 % 100) / 100, 1.8) * 240, x = (i * 53) % 300; dot(c, x, y, 1.6, "rgba(40,60,120,.45)"); }
      const w = 26 * Math.sqrt(1013 / p), bx = 250 - 130 * hm / 8848 + w / 2 - 6, y0 = Y(hm) - w * .6 - 2; rr(c, bx - w / 2, y0 - w * .6, w, w * 1.2, 8, "#ffd23f", INK, 2); T(c, "과자", bx, y0, 11, INK);
      rr(c, 10, c.ph ? 6 : 10, c.ph ? 200 : 140, c.ph ? 56 : 46, 8, "#fff", INK, 1.5); T(c, `높이 ${hm} m`, c.ph ? 110 : 80, c.ph ? 22 : 24, 13); T(c, `기압 약 ${Math.round(p)} hPa`, c.ph ? 110 : 80, c.ph ? 47 : 44, 13, RD);
      /* 컵 실험 */ c.save(); c.translate(450, 140); c.rotate(ang * Math.PI / 180); rr(c, -40, -60, 80, 100, 6, "#dff0ff", INK, 3); rr(c, -37, -57, 74, 94, 4, "#8ec5ff"); rr(c, -48, 40, 96, 6, 2, "#fff", INK, 2);
      for (let i = -1; i <= 1; i++) arrow(c, i * 28, 90, i * 28, 52, RD, 3); c.restore();
      T(c, "공기가 종이를 미는 힘", 450, 262, 12, RD); T(c, "물이 쏟아지지 않아요", 450, 20, 13, OK);
    });
    const say = () => { info.innerHTML = `<b class="t">공기가 누르는 힘, 기압</b><p>높이 올라갈수록 위에 있는 공기가 적어져 <b>기압이 낮아져요</b>. 그래서 높은 산에서는 과자 봉지가 빵빵하게 부풀어요.</p><p>컵을 어느 방향으로 돌려도 종이가 떨어지지 않아요. 기압은 <b>모든 방향으로</b> 작용하기 때문이에요.</p>${msg}`; };
    left.append(range("올라간 높이", 0, 8800, 200, 0, " m", v => { hm = v; if (hm >= 3000) task("high"); say(); }),
      ctl(btn("컵 90° 돌리기 ↻", () => { ang = (ang + 90) % 360; if (ang) angs[ang] = 1; if (Object.keys(angs).length >= 3) task("dir"); say(); }, "tg pri")),
      askRow("1기압은 약", [[0, "76 hPa"], [1, "1013 hPa"], [2, "10 hPa"]], v => { if (v === 1) { task("unit"); msg = "<p>⭕ 1기압 ≈ 1013 hPa ≈ 수은 기둥 76 cm의 압력이에요.</p>"; } else msg = "<p>❌ 지금 높이 0 m에서의 기압을 확인해 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 2-8 바닷가의 바람: 낮과 밤, 기압 차로 부는 바람 */
  seabreeze(box, task) {
    let day = true, ok = { true: false, false: false }, msg = ""; const info = note(), left = h("div");
    stage(left, 600, 280, (c, dt, tt) => {
      c.fillStyle = day ? "#cfe8ff" : "#1d2550"; c.fillRect(0, 0, 600, 280); if (day) sun(c, 540, 40); else { dot(c, 540, 40, 18, "#f4f1d0"); dot(c, 548, 34, 16, "#1d2550"); }
      c.fillStyle = "#2f7fd0"; c.fillRect(0, 210, 300, 70); c.fillStyle = "#c79a5b"; c.fillRect(300, 200, 300, 80);
      const land = day ? 30 : 15, sea = day ? 24 : 20; rr(c, 90, 238, 120, 26, 8, "#fff", INK, 1.5); T(c, `바다 ${sea} °C`, 150, 251, 13); rr(c, 390, 232, 120, 26, 8, "#fff", INK, 1.5); T(c, `육지 ${land} °C`, 450, 245, 13);
      const warmX = land > sea ? 450 : 150, coolX = land > sea ? 150 : 450;
      T(c, "저기압", warmX, 190, 14, RD); T(c, "고기압", coolX, 190, 14, BL);
      if (ok[day]) {
        arrow(c, warmX, 170, warmX, 80, OR, 4); arrow(c, coolX, 80, coolX, 160, "#7aa8d8", 4); arrow(c, warmX + (coolX - warmX) * .2, 60, coolX - (coolX - warmX) * .2, 60, "#9aa3b8", 3);
        for (let i = 0; i < 6; i++) { const f = (tt * .25 + i / 6) % 1, x = mix(coolX, warmX, f); arrow(c, x - Math.sign(warmX - coolX) * 14, 172, x + Math.sign(warmX - coolX) * 14, 172, "#fff", 3); }
        rr(c, 200, 120, 200, 30, 10, "#fff", OK, 2); T(c, day ? "해풍: 바다 → 육지" : "육풍: 육지 → 바다", 300, 135, 15, OK);
      } else T(c, "바람은 어느 쪽으로 불까?", 300, 130, 16, day ? INK : "#fff");
    });
    const say = () => { info.innerHTML = `<b class="t">${day ? "맑은 날 낮" : "맑은 날 밤"}의 바닷가</b><p>${day ? "낮에는 육지가 바다보다 <b>빨리 데워져요</b>. 육지 위 공기가 데워져 올라가면 육지 쪽 지표의 기압이 낮아져요." : "밤에는 육지가 바다보다 <b>빨리 식어요</b>. 바다 위 공기가 상대적으로 따뜻해 올라가면 바다 쪽 지표의 기압이 낮아져요."}</p>${msg}`; };
    left.append(pickRow([[true, "낮"], [false, "밤"]], day, v => { day = v; msg = ""; say(); }),
      askRow("지표에서 바람은?", [["s2l", "바다 → 육지"], ["l2s", "육지 → 바다"]], v => { const right = day ? "s2l" : "l2s"; if (v === right) { ok[day] = true; task(day ? "day" : "night"); msg = "<p>⭕ 바람은 <b>기압이 높은 곳에서 낮은 곳으로</b> 불어요.</p>"; } else msg = "<p>❌ 공기는 기압이 높은 곳과 낮은 곳 중 어디로 움직일까요?</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 2-9 우리나라 주변의 기단: 계절과 성질 짝짓기 */
  airmass(box, task) {
    const AM = {
      sib: { n: "시베리아 기단", s: "겨울", p: "한랭 건조", x: 120, y: 70, col: "#5d8fe0", w: "춥고 건조해요. 북서 계절풍이 불어요." },
      yz: { n: "양쯔강 기단", s: "봄·가을", p: "온난 건조", x: 120, y: 225, col: "#f0b25a", w: "따뜻하고 건조한 날씨, 이동성 고기압이 지나가요." },
      okh: { n: "오호츠크해 기단", s: "초여름", p: "한랭 다습", x: 480, y: 62, col: "#6bc3c9", w: "북태평양 기단과 만나 장마 전선을 만들어요. 동해안에는 서늘한 바람이 불기도 해요." },
      np: { n: "북태평양 기단", s: "여름", p: "고온 다습", x: 470, y: 228, col: "#e8745f", w: "무덥고 습해요. 열대야와 소나기가 잦아요." }
    };
    let key = "sib", got = {}, msg = ""; const info = note(), left = h("div");
    stage(left, 600, 290, (c, dt, tt) => {
      c.fillStyle = "#bfe1f6"; c.fillRect(0, 0, 600, 290);
      c.beginPath(); [[0, 0], [400, 0], [390, 50], [330, 80], [300, 92], [270, 110], [245, 150], [225, 200], [250, 290], [0, 290]].forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = "#e9dcbc"; c.fill(); c.strokeStyle = "#a89870"; c.lineWidth = 1.5; c.stroke();
      c.beginPath(); [[300, 92], [326, 96], [338, 128], [332, 168], [318, 196], [300, 190], [292, 150], [282, 120]].forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = "#cfe5a8"; c.fill(); c.strokeStyle = "#6b8f3a"; c.stroke();
      T(c, "한반도", 312, 140, 11, "#3c5a1a"); T(c, "대륙", 60, 150, 13, "#8a7a50"); T(c, "바다", 530, 150, 13, "#2f6fb0");
      Object.entries(AM).forEach(([k, a]) => { const on = k === key; c.globalAlpha = on ? .75 : .3; c.beginPath(); c.ellipse(a.x, a.y, 74, 40, 0, 0, 7); c.fillStyle = a.col; c.fill(); c.globalAlpha = 1; if (on) { c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); arrow(c, a.x + (310 - a.x) * .45, a.y + (145 - a.y) * .45, a.x + (310 - a.x) * .8, a.y + (145 - a.y) * .8, INK, 3); }
        T(c, a.n, a.x, a.y - 6, 13, INK); T(c, got[k] ? a.p : "성질 ?", a.x, a.y + 14, 12, got[k] ? OK : SUB); });
      T(c, "모식도 (실제 지도와 다름)", 590, 282, 11, SUB, "right");
    });
    const say = () => { const a = AM[key]; info.innerHTML = `<b class="t">${a.s} · ${a.n}</b><p>${got[key] ? `${a.p}: ${a.w}` : "이 기단은 어디에서 생겼나요? 대륙/바다, 고위도/저위도를 보고 성질을 골라 보세요."}</p><p class="hint">대륙에서 생기면 건조, 바다에서 생기면 다습 · 고위도는 한랭, 저위도는 온난</p>${msg}`; };
    left.append(pickRow(Object.entries(AM).map(([k, a]) => [k, a.s]), key, v => { key = v; msg = ""; say(); }),
      askRow("성질:", ["한랭 건조", "온난 건조", "한랭 다습", "고온 다습"].map(p => [p, p]), v => { const a = AM[key]; if (v === a.p) { got[key] = 1; msg = "<p>⭕ 맞아요!</p>"; if (got.sib) task("winter"); if (got.np) task("summer"); if (Object.keys(got).length === 4) task("all"); } else msg = "<p>❌ 기단이 생긴 곳을 다시 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 2-9 한랭 전선과 온난 전선: 전선이 우리 동네를 지나갈 때 */
  front(box, task) {
    let mode = "cold", pos = 0, msg = ""; const info = note(), left = h("div"); const TOWN = 430;
    const fx = () => 100 + pos * 42;
    stage(left, 600, 280, (c, dt, tt) => {
      c.fillStyle = "#eef5ff"; c.fillRect(0, 0, 600, 280); const F = fx(), G = 250;
      if (mode === "cold") {
        c.fillStyle = "#ffe2c9"; c.fillRect(0, 30, 600, 220); c.beginPath(); c.moveTo(0, G); c.lineTo(F, G); c.lineTo(F - 90, 70); c.lineTo(0, 70); c.closePath(); c.fillStyle = "#c9defc"; c.fill(); ln(c, [[F, G], [F - 90, 70]], BL, 3);
        T(c, "찬 공기", c.ph ? Math.max(60, F - 110) : F - 110, 200, 14, BL); T(c, "따뜻한 공기", Math.min(560, F + 90), 200, 14, OR); arrow(c, F - 150, 230, F - 60, 230, BL, 3); arrow(c, F + 10, 200, F - 20, 120, OR, 3);
        for (let i = 0; i < 4; i++) cloud(c, F - 10, 60 + i * 30, 26 - i * 2, "#f4f6fb"); for (let i = 0; i < 8; i++) { const x = F - 40 + (i * 11) % 60, y = 170 + ((tt * 160 + i * 23) % 80); ln(c, [[x, y], [x - 3, y + 10]], "#2a6fdb", 2); }
        T(c, "적운형 구름 · 좁은 지역 소나기", c.ph ? 300 : F + 10, c.ph ? -14 : 22, 12, INK);
      } else {
        c.fillStyle = "#c9defc"; c.fillRect(0, 30, 600, 220); c.beginPath(); c.moveTo(0, G); c.lineTo(F, G); c.lineTo(F + 600, G - 320); c.lineTo(0, G - 320); c.closePath(); c.fillStyle = "#ffe2c9"; c.fill(); c.fillStyle = "#eef5ff"; c.fillRect(0, 0, 600, 30); ln(c, [[F, G], [F + 420, G - 224]], RD, 3);
        T(c, "따뜻한 공기", Math.max(70, F - 70), 120, 14, OR); T(c, "찬 공기", Math.min(560, F + 160), 225, 14, BL); arrow(c, F - 80, 150, F + 60, 150, OR, 3);
        for (let i = 0; i < 5; i++) { rr(c, F + 30 + i * 50, G - 50 - i * 30, 90, 14, 7, "#f4f6fb", "#b9c2d6", 1); }
        for (let i = 0; i < 14; i++) { const x = F + 20 + (i * 17) % 200, y = 190 + ((tt * 60 + i * 19) % 60); ln(c, [[x, y], [x - 2, y + 6]], "#5c95e8", 1.5); }
        T(c, "층운형 구름 · 넓은 지역 약한 비", c.ph ? 300 : Math.min(440, F + 160), c.ph ? -14 : 22, 12, INK);
      }
      c.fillStyle = "#8bbf6a"; c.fillRect(0, G, 600, 30);
      rr(c, TOWN - 6, G - 20, 12, 20, 2, "#fff", INK, 1.5); T(c, "우리 동네", TOWN, G + 16, 12);
      const passed = F > TOWN, tTown = mode === "cold" ? (passed ? 12 : 22) : (passed ? 18 : 10); rr(c, 10, 8, c.ph ? 190 : 128, 26, 8, "#fff", INK, 1.5); T(c, `우리 동네 ${tTown} °C`, c.ph ? 105 : 74, 21, 13, passed ? (mode === "cold" ? BL : RD) : INK);
    }, { auto: 1, v: [[0, -32, 600, 312]] });
    const say = () => { const passed = fx() > TOWN; info.innerHTML = mode === "cold" ? `<b class="t">한랭 전선</b><p>찬 공기가 따뜻한 공기 <b>밑으로 파고들어</b> 따뜻한 공기를 빠르게 밀어 올려요. 전선면의 기울기가 <b>급하고</b>, 위로 솟는 <b>적운형 구름</b>이 생겨 <b>좁은 지역에 소나기</b>가 내려요.</p><p>${passed ? "전선이 지나간 뒤 우리 동네 기온이 <b>낮아졌어요</b>." : "시간을 움직여 전선을 우리 동네 너머로 보내 보세요."}</p>${msg}`
      : `<b class="t">온난 전선</b><p>따뜻한 공기가 찬 공기 <b>위로 천천히 타고 올라가요</b>. 전선면의 기울기가 <b>완만하고</b>, 옆으로 넓게 퍼진 <b>층운형 구름</b>이 생겨 <b>넓은 지역에 약한 비</b>가 오래 내려요.</p><p>${passed ? "전선이 지나간 뒤 우리 동네 기온이 <b>높아졌어요</b>." : "시간을 움직여 전선을 우리 동네 너머로 보내 보세요."}</p>${msg}`; };
    const sl = range("시간", 0, 10, 1, 0, "", v => { pos = v; if (fx() > TOWN) task(mode); say(); });
    left.append(pickRow([["cold", "한랭 전선"], ["warm", "온난 전선"]], mode, v => { mode = v; pos = 0; sl.querySelector("input").value = 0; sl.querySelector("b").textContent = "0"; msg = ""; say(); }), sl,
      askRow("넓은 지역에 약한 비가 오래 내리는 전선은?", [["cold", "한랭 전선"], ["warm", "온난 전선"]], v => { if (v === "warm") { task("compare"); msg = "<p>⭕ 온난 전선이에요. 전선면이 완만해 구름이 넓게 퍼지기 때문이에요.</p>"; } else msg = "<p>❌ 두 전선의 구름 모양과 비가 내리는 범위를 비교해 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 2-10 고기압과 저기압: 위에서 본 바람과 옆에서 본 공기의 흐름 */
  highlow(box, task) {
    let hi = true, msg = ""; const info = note(), left = h("div");
    stage(left, 600, 280, (c, dt, tt) => {
      c.fillStyle = "#f7fbff"; c.fillRect(0, 0, 600, 280); const cx = 150, cy = 140;
      T(c, "위에서 본 모습 (북반구)", 150, 16, 13, SUB); T(c, "옆에서 본 모습", 450, 16, 13, SUB); ln(c, [[300, 30], [300, 270]], "#ddd", 1);
      [40, 75, 110].forEach((r, i) => { c.strokeStyle = "#9aa3b8"; c.lineWidth = 1.5; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke(); T(c, hi ? 1024 - i * 4 + "" : 996 + i * 4 + "", cx + r * .71 + 4, cy - r * .71 - 4, 10, SUB); });
      T(c, hi ? "고" : "저", cx, cy, 30, hi ? BL : RD);
      for (let i = 0; i < 12; i++) { let f = (tt * .12 + i / 12) % 1; if (!hi) f = 1 - f; const r = 24 + f * 96, a = (hi ? 1 : -1) * (f * 2.2) + i * Math.PI / 6, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, a2 = a + (hi ? 1 : -1) * .5 + (hi ? .3 : -.3) * 0, r2 = r + (hi ? 10 : -10);
        arrow(c, x, y, cx + Math.cos(a + (hi ? .18 : -.18)) * r2, cy + Math.sin(a + (hi ? .18 : -.18)) * r2, hi ? BL : RD, 2); }
      const G = 250; c.fillStyle = "#8bbf6a"; c.fillRect(300, G, 300, 30);
      if (hi) { sun(c, 560, 50, 14); for (let i = -1; i <= 1; i++) arrow(c, 450 + i * 40, 60 + ((tt * 40) % 30), 450 + i * 40, 200, BL, 3); arrow(c, 440, 232, 340, 232, BL, 3); arrow(c, 460, 232, 560, 232, BL, 3); T(c, "하강 기류 → 구름이 사라져 맑음", 450, 270, 12, "#fff"); }
      else { for (let i = -1; i <= 1; i++) arrow(c, 450 + i * 40, 210, 450 + i * 40, 90 - ((tt * 40) % 20), RD, 3); arrow(c, 340, 232, 430, 232, RD, 3); arrow(c, 560, 232, 470, 232, RD, 3); cloud(c, 450, 70, 46, "#e9edf5"); for (let i = 0; i < 6; i++) { const x = 420 + i * 12, y = 100 + ((tt * 80 + i * 17) % 40); ln(c, [[x, y], [x - 2, y + 7]], "#2a6fdb", 1.5); } T(c, c.ph ? "상승 기류 → 흐리거나 비" : "상승 기류 → 구름이 생겨 흐리거나 비", 450, 270, 12, "#fff"); }
    });
    const say = () => { info.innerHTML = hi ? `<b class="t">고기압</b><p>주변보다 기압이 <b>높은</b> 곳이에요. 북반구에서는 지상의 바람이 <b>시계 방향</b>으로 돌면서 바깥으로 불어 나가요. 중심에서는 공기가 <b>내려오므로</b>(하강 기류) 구름이 사라져 날씨가 <b>맑아요</b>.</p>${msg}`
      : `<b class="t">저기압</b><p>주변보다 기압이 <b>낮은</b> 곳이에요. 북반구에서는 지상의 바람이 <b>시계 반대 방향</b>으로 돌면서 중심으로 불어 들어와요. 모인 공기가 <b>올라가므로</b>(상승 기류) 구름이 생겨 <b>흐리거나 비</b>가 와요.</p>${msg}`; };
    left.append(pickRow([[true, "고기압"], [false, "저기압"]], hi, v => { hi = v; task(v ? "high" : "low"); msg = ""; say(); }),
      askRow("저기압 중심이 흐린 까닭은?", [[0, "공기가 상승해 구름이 생겨서"], [1, "공기가 하강해서"], [2, "바람이 약해서"]], v => { if (v === 0) { task("why"); msg = "<p>⭕ 상승하는 공기가 단열 팽창으로 식어 구름이 생겨요.</p>"; } else msg = "<p>❌ 옆에서 본 모습의 화살표 방향을 보세요.</p>"; say(); }));
    side(box, left, info); task("high"); say();
  },

  /* 2-10 일기도 읽기: 고기압·저기압과 전선 주변 도시의 날씨 */
  weathermap(box, task) {
    const CT = { A: { x: 175, y: 190, a: "맑음" }, B: { x: 520, y: 110, a: "넓은 지역에 약한 비" }, C: { x: 440, y: 235, a: "비교적 맑고 따뜻함" }, D: { x: 300, y: 185, a: "좁은 지역에 강한 비" } };
    let city = "A", got = {}, msg = ""; const info = note(), left = h("div"); const L = [390, 120], Hh = [120, 150];
    stage(left, 600, 280, c => {
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 280); c.strokeStyle = "#9aa3b8"; c.lineWidth = 1.5;
      [30, 60, 95].forEach(r => { c.beginPath(); c.ellipse(Hh[0], Hh[1], r * 1.1, r * .85, 0, 0, 7); c.stroke(); c.beginPath(); c.ellipse(L[0], L[1], r * 1.25, r * .9, .3, 0, 7); c.stroke(); });
      T(c, "고", Hh[0], Hh[1] - 26, 22, BL); T(c, "1024", Hh[0], Hh[1] + 22, 10, SUB); T(c, "저", L[0], L[1] - 4, 22, RD); T(c, "996", L[0], L[1] + 18, 10, SUB);
      const wf = [[L[0], L[1]], [450, 150], [500, 170], [560, 175]], cf = [[L[0], L[1]], [360, 170], [330, 215], [290, 260]];
      ln(c, wf, RD, 3); ln(c, cf, BL, 3);
      for (let i = 1; i < wf.length; i++) { const [x0, y0] = wf[i - 1], [x1, y1] = wf[i], mx = (x0 + x1) / 2, my = (y0 + y1) / 2, a = Math.atan2(y1 - y0, x1 - x0); c.beginPath(); c.arc(mx, my, 7, a + Math.PI, a + 2 * Math.PI, false); c.fillStyle = RD; c.fill(); }
      for (let i = 1; i < cf.length; i++) { const [x0, y0] = cf[i - 1], [x1, y1] = cf[i], mx = (x0 + x1) / 2, my = (y0 + y1) / 2, a = Math.atan2(y1 - y0, x1 - x0), nx = Math.cos(a + Math.PI / 2), ny = Math.sin(a + Math.PI / 2); c.beginPath(); c.moveTo(mx - Math.cos(a) * 8, my - Math.sin(a) * 8); c.lineTo(mx + Math.cos(a) * 8, my + Math.sin(a) * 8); c.lineTo(mx - nx * 11, my - ny * 11); c.closePath(); c.fillStyle = BL; c.fill(); }
      T(c, "온난 전선", 540, 196, 11, RD); T(c, "한랭 전선", 250, 250, 11, BL); arrow(c, 470, 70, 540, 70, SUB, 2); T(c, "이동 방향", 505, 56, 11, SUB);
      Object.entries(CT).forEach(([k, p]) => { dot(c, p.x, p.y, 13, k === city ? "#ffd23f" : "#fff", INK, 2); T(c, k, p.x, p.y, 13); if (got[k]) T(c, p.a, p.x, p.y + 24, 11, OK); });
    });
    const say = () => { info.innerHTML = `<b class="t">일기도 읽기: ${city} 지역</b><p>${got[city] ? `⭕ ${city} 지역: <b>${CT[city].a}</b>` : "고기압·저기압의 위치와 전선의 종류를 보고, 이 지역의 날씨를 예상해 보세요."}</p><p class="hint">온난 전선 앞쪽: 넓은 층운형 구름 · 한랭 전선 뒤쪽: 적운형 구름과 소나기 · 두 전선 사이: 따뜻한 공기</p>${msg}`; };
    left.append(pickRow(Object.keys(CT).map(k => [k, k + " 지역"]), city, v => { city = v; msg = ""; say(); }),
      askRow("날씨:", ["맑음", "넓은 지역에 약한 비", "좁은 지역에 강한 비", "비교적 맑고 따뜻함"].map(a => [a, a]), v => { if (v === CT[city].a) { got[city] = 1; msg = ""; const n = Object.keys(got).length; if (n >= 2) task("two"); if (n === 4) task("all"); } else msg = "<p>❌ 이 지역이 고기압, 저기압, 어느 전선의 앞이나 뒤에 있는지 보세요.</p>"; say(); }));
    side(box, left, info); say();
  }
};
