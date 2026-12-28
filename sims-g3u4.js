/* 3학년 4단원 운동과 에너지 움직이는 모형 (2026-12-06).
   2022 개정 교육과정 [9과19-01]~[9과19-04]와 비상교육 중학교 과학 3 차례(4단원 7개 소단원)에 맞추었다.
   친숙한 장면: 장난감 자동차 다중 섬광 사진, 미끄럼틀·오르막 공, 놀이공원 자이로드롭, 깃털과 동전, 책가방 들기,
   말뚝 박기, 볼링공과 핀, 롤러코스터, 그네.
   - 모형 이름은 다른 단원과 겹치지 않게 짓는다(lesson.js가 겹치면 오류로 알린다).
   - 중력에 의한 속력 변화는 1초마다 9.8 m/s, 위치 에너지 = 9.8 × 질량 × 높이, 운동 에너지 = ½ × 질량 × 속력²
   각 함수는 box 안에 모형을 만들고, task(이름)을 부르면 할 일 하나를 해낸 것으로 친다 */
import { h } from "./fb.js";
import { stage, T, rr, ln, arrow, range, INK } from "./sims.js";
const SUB = "#58547a", OK = "#0b6b33", RD = "#d93a47", BL = "#2265c9", OR = "#e07a1f", HI = "#ffb300", PU = "#7a5ad8";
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
const G = 9.8;
/* 그래프 틀: (x0,y0)이 원점, 가로 w, 세로 hh, 눈금 [값, 글자] */
const axes = (c, x0, y0, w, hh, xl, yl, xmax, ymax, xt = [], yt = []) => {
  const gx = v => x0 + v / xmax * w, gy = v => y0 - v / ymax * hh;
  xt.forEach(v => { ln(c, [[gx(v), y0], [gx(v), y0 - hh]], "rgba(0,0,0,.07)", 1); T(c, String(v), gx(v), y0 + 11, 10, SUB); });
  yt.forEach(v => { ln(c, [[x0, gy(v)], [x0 + w, gy(v)]], "rgba(0,0,0,.07)", 1); T(c, String(v), x0 - 6, gy(v), 10, SUB, "right"); });
  ln(c, [[x0, y0], [x0 + w + 6, y0]], INK, 1.5); ln(c, [[x0, y0], [x0, y0 - hh - 6]], INK, 1.5);
  T(c, xl, x0 + w + 4, y0 + 24, 11, SUB, "right"); T(c, yl, x0 - 4, y0 - hh - 14, 11, SUB, "left");
  return [gx, gy];
};
const plot = (c, pts, gx, gy, col, w = 3, dots = true) => { if (!pts.length) return; c.beginPath(); pts.forEach(([a, b], i) => i ? c.lineTo(gx(a), gy(b)) : c.moveTo(gx(a), gy(b))); c.strokeStyle = col; c.lineWidth = w; c.stroke(); if (dots) pts.forEach(([a, b]) => dot(c, gx(a), gy(b), 3, col)); };
/* 에너지 막대: [[이름, 값, 색]], 최대값 mx */
const bars = (c, x, y, hh, items, mx) => { items.forEach(([n, v, col], i) => { const bx = x + i * 44; rr(c, bx, y - hh, 30, hh, 6, "#f3f1fa", "#d8d4e8", 1.2); const k = clamp(v / mx, 0, 1); if (k > .005) rr(c, bx, y - hh * k, 30, hh * k, 6, col); T(c, n, bx + 15, y + 12, 11, INK); }); };
const toy = (c, x, y, col = RD) => { rr(c, x - 22, y - 16, 44, 16, 5, col, "rgba(0,0,0,.3)", 1); rr(c, x - 12, y - 26, 22, 12, 4, col, "rgba(0,0,0,.3)", 1); dot(c, x - 12, y, 6, "#333"); dot(c, x + 12, y, 6, "#333"); };

export const SIMS_G3U4 = {
  /* 4-1 장난감 자동차의 다중 섬광 사진: 등속 운동 */
  flashcar(box, task) {
    const CAR = { 느린: [20, BL], 빠른: [40, RD] };
    let car = "느린", t = 0, run = false, done = new Set(), msg = "", qa = false, qb = false; const info = note(), left = h("div");
    const trail = { 느린: [], 빠른: [] };
    stage(left, 600, 300, (c, dt) => {
      if (run) { t = Math.min(2, t + dt); const v = CAR[car][0]; const k = Math.round(t * 10); if (k % 2 === 0 && !trail[car].some(p => p[0] === k / 10)) trail[car].push([k / 10, v * k / 10]); if (t >= 2) { run = false; done.add(car); if (done.size === 2) task("run"); msg = `<p>${car} 자동차: 0.2초마다 <b>${(CAR[car][0] * .2).toFixed(0)} cm</b>씩 같은 거리를 이동했어요. 속력 = 이동 거리 ${CAR[car][0] * 2} cm ÷ 걸린 시간 2 s = <b>${CAR[car][0]} cm/s</b></p>`; say(); } }
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 300);
      /* 섬광 사진 */
      c.fillStyle = "#1d2233"; c.fillRect(0, 0, 600, 118);
      const px = d => 40 + d * 6.2;
      for (let d = 0; d <= 80; d += 10) { ln(c, [[px(d), 100], [px(d), 108]], "#bbb", 1.5); T(c, String(d), px(d), 112, 9, "#bbb"); }
      T(c, "cm", 560, 112, 9, "#bbb");
      ["느린", "빠른"].forEach((n, j) => { const y = j ? 82 : 46; trail[n].forEach(([tt, d]) => { c.save(); c.globalAlpha = .6; rr(c, px(d) - 4, y - 14, 8, 12, 3, CAR[n][1]); c.restore(); ln(c, [[px(d), y + 2], [px(d), y + 8]], CAR[n][1], 1.5); }); });
      if (run || t > 0) { const y = car === "빠른" ? 82 : 46; toy(c, px(CAR[car][0] * t), y, CAR[car][1]); }
      T(c, "0.2초마다 찍은 다중 섬광 사진", 470, 14, 11, "#ddd");
      /* 그래프 */
      const [gx, gy] = axes(c, 60, 282, 200, 120, "시간(s)", "이동 거리(cm)", 2, 80, [0, 1, 2], [0, 40, 80]);
      const [hx, hy] = axes(c, 360, 282, 200, 120, "시간(s)", "속력(cm/s)", 2, 50, [0, 1, 2], [0, 20, 40]);
      ["느린", "빠른"].forEach(n => { const P = trail[n].slice().sort((a, b) => a[0] - b[0]); plot(c, P, gx, gy, CAR[n][1]); if (P.length > 1) plot(c, P.map(([tt]) => [tt, CAR[n][0]]), hx, hy, CAR[n][1]); });
    }, { auto: 1, v: [[0, 0, 600, 122], [15, 132, 275, 168], [315, 132, 275, 168]] });
    const say = () => { info.innerHTML = `<b class="t">다중 섬광 사진</b><p>자동차를 골라 출발시키면 0.2초마다 사진을 찍어요. 두 자동차를 모두 출발시켜 이동 거리와 속력 그래프를 비교해 보세요.</p><p class="sm">속력 = 이동 거리 ÷ 걸린 시간</p>${msg}`; };
    const chk = () => { if (qa && qb) task("q"); say(); };
    left.append(pickRow([["느린", "느린 자동차 🚙"], ["빠른", "빠른 자동차 🏎"]], "느린", v => { if (!run) { car = v; t = 0; } }), ctl(btn("출발 ▶", () => { if (!run) { t = 0; trail[car] = []; run = true; } })),
      askRow("시간-이동 거리 그래프의 기울기가 나타내는 것은?", [[0, "속력"], [1, "걸린 시간"], [2, "자동차의 질량"]], x => { msg = x === 0 ? (qa = true, "<p>⭕ 기울기가 클수록(가파를수록) 속력이 빨라요.</p>") : "<p>❌ 빠른 자동차의 그래프가 더 가파른지 보세요.</p>"; chk(); }),
      askRow("등속 운동의 시간-속력 그래프 모양은?", [[0, "시간 축에 나란한 직선"], [1, "오른쪽 위로 올라가는 직선"]], x => { msg = x === 0 ? (qb = true, "<p>⭕ 속력이 일정하므로 시간 축에 나란한 직선이에요.</p>") : "<p>❌ 오른쪽 속력 그래프를 보세요.</p>"; chk(); }));
    side(box, left, info); say();
  },

  /* 4-2 내리막·평지·오르막의 공: 속력이 변하는 운동 */
  rampball(box, task) {
    const M = { 내리막: [20, 30, OR, .16], 평지: [40, 0, BL, 0], 오르막: [80, -40, PU, -.16] };
    let mode = "내리막", t = 0, run = false, seen = new Set(), trails = { 내리막: [], 평지: [], 오르막: [] }, msg = ""; const info = note(), left = h("div");
    const v = (m, tt) => M[m][0] + M[m][1] * tt, d = (m, tt) => M[m][0] * tt + M[m][1] * tt * tt / 2;
    stage(left, 600, 300, (c, dt) => {
      if (run) { t = Math.min(2, t + dt * .8); const k = Math.round(t * 5) / 5; if (!trails[mode].some(p => Math.abs(p[0] - k) < .01) && Math.abs(t - k) < .03) trails[mode].push([k, d(mode, k)]); if (t >= 2) { run = false; seen.add(mode); if (seen.size === 3) task("three"); msg = { 내리막: "<p>내리막: 섬광 사진의 간격이 <b>점점 넓어져요</b> → 속력이 일정하게 <b>증가</b>해요.</p>", 평지: "<p>평지(마찰 없음): 간격이 <b>일정해요</b> → 등속 운동이에요.</p>", 오르막: "<p>오르막: 간격이 <b>점점 좁아져요</b> → 속력이 일정하게 <b>감소</b>해요.</p>" }[mode]; say(); } }
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 300);
      const a = M[mode][3], x0 = 30, y0 = 110 + (a > 0 ? -40 : a < 0 ? 40 : 0), L = 310;
      const P = s => [x0 + s * Math.cos(a), y0 + s * Math.sin(a)];
      ln(c, [P(-10), P(L)], "#8a7a52", 6); c.fillStyle = "#efe6cf"; c.beginPath(); c.moveTo(...P(-10)); c.lineTo(...P(L)); c.lineTo(P(L)[0], 160); c.lineTo(P(-10)[0], 160); c.fill();
      const sc = 2.6; trails[mode].forEach(([tt, dd]) => { const [x, y] = P(dd * sc); c.save(); c.globalAlpha = .45; dot(c, x, y - 11, 10, M[mode][2]); c.restore(); });
      if (t > 0) { const [x, y] = P(d(mode, t) * sc); dot(c, x, y - 11, 10, M[mode][2], "#333", 1.5); }
      T(c, mode, 175, 20, 16, M[mode][2]);
      const [gx, gy] = axes(c, 400, 260, 170, 200, "시간(s)", "속력(cm/s)", 2, 90, [0, 1, 2], [0, 40, 80]);
      Object.keys(M).forEach(m => { const P2 = trails[m].slice().sort((p, q) => p[0] - q[0]).map(([tt]) => [tt, v(m, tt)]); plot(c, P2, gx, gy, M[m][2]); if (P2.length > 1) { const [lt, lv] = P2[P2.length - 1]; T(c, m, gx(lt) - 10, gy(lv) - 12, 11, M[m][2]); } });
      T(c, "0.2초 간격", 175, 280, 11, SUB);
    });
    const say = () => { info.innerHTML = `<b class="t">속력이 변하는 운동</b><p>내리막, 평지, 오르막에서 공을 굴려 섬광 사진의 간격과 시간-속력 그래프를 비교해 보세요.</p>${msg}`; };
    left.append(pickRow([["내리막", "내리막 ↘"], ["평지", "평지 →"], ["오르막", "오르막 ↗"]], "내리막", x => { if (!run) { mode = x; t = 0; } }), ctl(btn("굴리기 ▶", () => { if (!run) { t = 0; trails[mode] = []; run = true; } })),
      quizRow([["섬광 사진의 간격이 점점 넓어지면?", ["속력이 증가한다", "속력이 일정하다", "속력이 감소한다"], 0, "같은 시간 동안 더 먼 거리를 가니까 속력이 증가해요."], ["오르막을 올라가는 공의 시간-속력 그래프는?", ["오른쪽 위로 올라가는 직선", "시간 축에 나란한 직선", "오른쪽 아래로 내려가는 직선"], 2, "속력이 일정하게 감소하므로 오른쪽 아래로 내려가는 직선이에요."]], () => task("q"), s => { msg = s; say(); }));
    side(box, left, info); say();
  },

  /* 4-3 자이로드롭처럼 떨어뜨리기: 자유 낙하 */
  droptower(box, task) {
    const OBJ = { 볼링공: ["7 kg", "#3a4a8a", 13], 테니스공: ["0.06 kg", "#c8e03a", 8] };
    let obj = "볼링공", t = 0, run = false, done = new Set(), tr = { 볼링공: [], 테니스공: [] }, msg = ""; const info = note(), left = h("div");
    const X = { 볼링공: 120, 테니스공: 200 };
    stage(left, 600, 300, (c, dt) => {
      if (run) { t = Math.min(3, t + dt * .9); const k = Math.round(t * 2) / 2; if (k > 0 && Math.abs(t - k) < .04 && !tr[obj].some(p => p[0] === k)) tr[obj].push([k, 4.9 * k * k]); if (t >= 3) { run = false; done.add(obj); task("drop"); if (done.size === 2) task("both"); msg = `<p>${obj}: 1초 뒤 <b>9.8 m/s</b>, 2초 뒤 <b>19.6 m/s</b>, 3초 뒤 <b>29.4 m/s</b>. 1초마다 속력이 <b>9.8 m/s</b>씩 빨라져요.${done.size === 2 ? " 질량이 달라도 똑같아요!" : ""}</p>`; say(); } }
      c.fillStyle = "#eef6ff"; c.fillRect(0, 0, 600, 300);
      const py = hm => 26 + hm * 5.9;
      rr(c, 60, 14, 22, 280, 4, "#c9cfe0", "#8a93a8", 1.5); rr(c, 46, 10, 50, 10, 3, "#8a93a8");
      for (let m = 0; m <= 45; m += 5) { ln(c, [[82, py(m)], [92, py(m)]], SUB, 1); T(c, `${m}`, 104, py(m), 9, SUB); } T(c, "떨어진 거리(m)", c.ph ? 24 : 52, c.ph ? 314 : 296, 9, SUB, "left");
      ["볼링공", "테니스공"].forEach(n => { const [, col, r] = OBJ[n]; tr[n].forEach(([tt, hm]) => { c.save(); c.globalAlpha = .4; dot(c, X[n] + 30, py(hm), r, col); c.restore(); T(c, `${tt}s`, X[n] + 60, py(hm), 9, SUB); }); T(c, n, X[n] + 30, 8, 11, INK); });
      if (t > 0 || !run) { const [, col, r] = OBJ[obj]; dot(c, X[obj] + 30, py(4.9 * t * t), r, col, "#222", 1.5); }
      /* 속력 표와 그래프 */
      if (c.vi !== 1) { rr(c, 300, 14, 120, 128, 8, "#fff", "#c9c4dd", 1.5); T(c, "시간 → 속력", 360, 28, 12, INK);
      [0, 1, 2, 3].forEach((s, i) => { const ok = t >= s - 1e-6 && (t > 0 || s === 0); T(c, `${s} s`, 330, 52 + i * 24, 12, SUB); T(c, ok ? `${(G * s).toFixed(1)} m/s` : "?", 385, 52 + i * 24, 12, ok ? RD : "#bbb"); }); }
      const [gx, gy] = axes(c, 455, 270, 120, 200, "시간(s)", "속력(m/s)", 3, 30, [0, 1, 2, 3], [0, 10, 20, 30]);
      ["볼링공", "테니스공"].forEach(n => { if (tr[n].length) plot(c, [[0, 0], ...tr[n].map(([tt]) => [tt, G * tt])], gx, gy, OBJ[n][1], n === "테니스공" ? 2 : 4); });
      if (run) plot(c, [[0, 0], [t, G * t]], gx, gy, RD, 2, false);
      if (c.vi !== 1) T(c, "공기 저항은 무시해요", 360, 160, 11, SUB);
    }, { auto: 1, v: [[14, -2, 412, 330], [310, 46, 290, 254]] });
    const say = () => { info.innerHTML = `<b class="t">자유 낙하</b><p>놀이공원의 자이로드롭처럼 공을 높은 곳에서 떨어뜨려 보세요. 0.5초마다 위치를 찍어요. 질량이 다른 두 공을 모두 떨어뜨려 비교해요.</p>${msg}`; };
    left.append(pickRow([["볼링공", "볼링공 (7 kg)"], ["테니스공", "테니스공 (0.06 kg)"]], "볼링공", v => { if (!run) { obj = v; t = 0; } }), ctl(btn("떨어뜨리기 ⬇", () => { if (!run) { t = 0; tr[obj] = []; run = true; } })),
      askRow("자유 낙하 하는 물체의 속력은 1초마다 얼마씩 빨라질까?", [[0, "4.9 m/s"], [1, "9.8 m/s"], [2, "질량에 따라 다르다"]], x => { msg = x === 1 ? (task("q"), "<p>⭕ 질량과 관계없이 1초마다 <b>9.8 m/s</b>씩 빨라져요.</p>") : "<p>❌ 표에서 1초마다 늘어나는 속력을 계산해 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 4-3 깃털과 동전: 공기 저항 */
  featherfall(box, task) {
    let air = true, t = 0, run = false, seen = new Set(), msg = ""; const info = note(), left = h("div");
    stage(left, 600, 300, (c, dt, tt) => {
      if (run) { t += dt; const fc = 4.9 * t * t * 50, ff = air ? t * 45 : fc; if (Math.min(fc, 230) >= 230 && Math.min(ff, 230) >= 230) { run = false; seen.add(air ? "air" : "vac"); task(air ? "air" : "vac"); msg = air ? "<p>공기 중에서는 동전이 먼저 떨어지고 깃털은 천천히 흔들리며 떨어져요. <b>공기 저항</b> 때문이에요.</p>" : "<p>공기를 뺀 관에서는 깃털과 동전이 <b>동시에</b> 떨어져요!</p>"; say(); } }
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 300);
      rr(c, 200, 20, 200, 270, 30, air ? "rgba(200,225,255,.5)" : "rgba(245,245,250,.9)", "#7fa6d6", 3);
      if (air) for (let i = 0; i < 25; i++) dot(c, 215 + (i * 53) % 170, 40 + (i * 37) % 240, 1.8, "rgba(90,140,200,.4)");
      T(c, air ? "공기가 있는 관" : "공기를 뺀 관 (진공)", 300, 10, 13, INK);
      const fc = Math.min(230, 4.9 * t * t * 50), ff = Math.min(230, air ? t * 45 : fc);
      dot(c, 250, 45 + fc, 12, "#e0b440", "#a07a10", 2); T(c, "₩", 250, 45 + fc, 11, "#7a5a10");
      c.save(); c.translate(350 + (air && run ? Math.sin(tt * 4) * 14 : 0), 45 + ff); c.rotate(air ? Math.sin(tt * 3) * .5 : 0); c.beginPath(); c.ellipse(0, 0, 22, 7, 0, 0, 7); c.fillStyle = "#fff"; c.fill(); c.strokeStyle = "#999"; c.lineWidth = 1.5; c.stroke(); ln(c, [[-24, 0], [22, 0]], "#999", 1.5); c.restore();
      T(c, "동전", 250, 300 - 6, 11, SUB); T(c, "깃털", 350, 294, 11, SUB);
    });
    const say = () => { info.innerHTML = `<b class="t">깃털과 동전</b><p>공기가 있는 관과 공기를 뺀 관에서 깃털과 동전을 함께 떨어뜨려 비교해 보세요.</p>${msg}`; };
    left.append(pickRow([[true, "공기 있음"], [false, "공기 빼기 (진공)"]], true, v => { if (!run) { air = v; t = 0; } }), ctl(btn("함께 떨어뜨리기 ⬇", () => { if (!run) { t = 0; run = true; } })),
      askRow("공기 저항이 없으면 깃털과 동전은?", [[0, "동시에 떨어진다"], [1, "동전이 먼저 떨어진다"], [2, "깃털이 먼저 떨어진다"]], x => { msg = x === 0 ? (task("q"), "<p>⭕ 공기 저항이 없으면 질량과 관계없이 속력이 똑같이 변해 동시에 떨어져요.</p>") : "<p>❌ 진공 관에서 다시 떨어뜨려 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 4-4 일을 했을까? */
  workcase(box, task) {
    const SC = ["상자 밀기", "가방 들어 올리기", "가방 들고 걷기", "벽 밀기"];
    let sc = 0, F = 20, s = 3, k = 0, run = false, seen = new Set(), msg = ""; const info = note(), left = h("div");
    const W = () => [F * s, G * 2 * 1, 0, 0][sc];
    stage(left, 600, 300, (c, dt) => {
      if (run) { k = Math.min(1, k + dt / 1.6); if (k >= 1) { run = false; seen.add(sc); if (sc === 0 && W() === 100) task("push"); if (seen.has(2) && seen.has(3)) task("zero"); msg = ["", "", "<p>가방을 드는 힘은 <b>위쪽</b>, 이동 방향은 <b>옆쪽</b>이에요. 힘의 방향으로 이동하지 않았으므로 들어 올리는 힘이 한 일은 <b>0</b>이에요.</p>", "<p>힘을 주었지만 벽이 <b>이동하지 않았어요</b>(이동 거리 0). 과학에서 한 일은 <b>0</b>이에요.</p>"][sc] || `<p>일 = 힘 × 힘의 방향으로 이동한 거리 = <b>${W().toFixed(1).replace(".0", "")} J</b></p>`; say(); } }
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 300); ln(c, [[0, 230], [600, 230]], "#8a7a52", 3);
      const kid = (x, y) => { dot(c, x, y - 92, 14, "#fde5d6", "#d39a7c", 2); rr(c, x - 12, y - 78, 24, 44, 8, "#7fb2ff"); ln(c, [[x - 6, y - 34], [x - 8, y]], "#445", 6); ln(c, [[x + 6, y - 34], [x + 8, y]], "#445", 6); };
      if (sc === 0) { const x = 90 + k * s * 70; kid(x - 40, 230); ln(c, [[x - 30, 190], [x - 2, 196]], "#d39a7c", 5); rr(c, x, 170, 60, 60, 6, "#d9a86c", "#8a6a3a", 2); arrow(c, x + 64, 200, x + 64 + F * 1.6, 200, RD, 4); T(c, `${F} N`, x + 70 + F * .8, 186, 12, RD); ln(c, [[90, 252], [90 + s * 70, 252]], BL, 2); T(c, `${s} m`, 90 + s * 35, 266, 12, BL); }
      if (sc === 1) { kid(220, 230); const y = 200 - k * 70; rr(c, 260, y - 30, 44, 40, 8, "#f08a8a", "#a04a4a", 2); ln(c, [[232, 150], [262, y - 20]], "#d39a7c", 5); arrow(c, 282, y - 34, 282, y - 80, RD, 4); T(c, "2 kg을 1 m 들어 올리기", 400, 120, 14, INK); T(c, "힘 = 9.8 × 2 = 19.6 N", 400, 146, 13, SUB); }
      if (sc === 2) { const x = 120 + k * 260; kid(x, 230); rr(c, x + 14, 150, 40, 36, 8, "#f08a8a", "#a04a4a", 2); arrow(c, x + 34, 146, x + 34, 100, RD, 4); T(c, "드는 힘 ↑", x + 34, 88, 12, RD); arrow(c, x - 20, 260, x + 40, 260, BL, 3); T(c, "이동 방향 →", x + 10, 278, 12, BL); }
      if (sc === 3) { rr(c, 440, 40, 40, 190, 2, "#bfb4a0", "#8a7a52", 2); const x = 380; kid(x, 230); ln(c, [[x + 10, 190], [440, 190 + Math.sin(k * 30) * 2]], "#d39a7c", 5); arrow(c, x + 20, 160, x + 58, 160, RD, 4); T(c, "끙!", x - 20, 120, 16, RD); }
      rr(c, 440, 250, 150, 40, 10, "#fff", "#c9c4dd", 1.5); T(c, `한 일 = ${k >= 1 || sc >= 2 ? W().toFixed(1).replace(".0", "") : "?"} J`, 515, 270, 15, W() > 0 ? RD : SUB);
    });
    const sl = [range("미는 힘", 10, 50, 10, 20, " N", v => { F = v; k = 0; }), range("이동 거리", 1, 5, 1, 3, " m", v => { s = v; k = 0; })];
    const say = () => { info.innerHTML = `<b class="t">과학에서 말하는 일</b><p>장면을 골라 실행해 보세요. <b>상자 밀기</b>에서는 힘과 거리를 바꿔 한 일이 <b>100 J</b>이 되게 해 보세요.</p><p class="sm">일(J) = 힘(N) × 힘의 방향으로 이동한 거리(m)</p>${msg}`; };
    left.append(pickRow(SC.map((n, i) => [i, n]), 0, v => { sc = v; k = 0; run = false; msg = ""; sl.forEach(e => e.style.opacity = v === 0 ? 1 : .4); say(); }), ...sl, ctl(btn("실행 ▶", () => { if (!run) { k = 0; run = true; } })),
      quizRow([["20 N의 힘으로 상자를 3 m 밀면 한 일은?", ["6 J", "23 J", "60 J"], 2, "20 N × 3 m = 60 J이에요."], ["무거운 가방을 든 채 가만히 서 있으면 한 일은?", ["0 J", "가방 무게만큼", "서 있는 시간만큼"], 0, "이동 거리가 0이므로 한 일은 0이에요."]], () => task("q"), s2 => { msg = s2; say(); }));
    side(box, left, info); say();
  },

  /* 4-5 추를 떨어뜨려 말뚝 박기: 위치 에너지 */
  claydrop(box, task) {
    let m = .2, hh = .3, k = 0, run = false, rec = [], msg = ""; const info = note(), left = h("div");
    stage(left, 600, 300, (c, dt) => {
      if (run) { k = Math.min(1, k + dt * 1.4); if (k >= 1) { run = false; const E = G * m * hh; rec.push([m, hh, E]); if (rec.length > 6) rec.shift(); const ms = new Set(rec.filter(r => r[1] === hh).map(r => r[0])), hs = new Set(rec.filter(r => r[0] === m).map(r => r[1])); if (ms.size >= 2) task("mass"); if (hs.size >= 2) task("height"); msg = `<p>위치 에너지 = 9.8 × ${m} kg × ${hh} m = <b>${E.toFixed(2)} J</b> → 말뚝이 <b>${(E * 5).toFixed(1)} cm</b> 박혔어요.</p>`; say(); } }
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 300);
      const g0 = 240, sc = 260; rr(c, 40, g0, 260, 60, 4, "#c9a86b"); T(c, "흙", 70, 270, 12, "#6a4a2a");
      for (let x = 0; x <= .6; x += .1) { ln(c, [[60, g0 - 20 - x * sc], [70, g0 - 20 - x * sc]], SUB, 1); T(c, `${Math.round(x * 100)}`, 50, g0 - 20 - x * sc, 9, SUB, "right"); } T(c, "높이(cm)", 30, 14, 10, SUB, "left");
      const E = G * m * hh, dep = k >= 1 ? E * 5 : 0, pegTop = g0 - 20 + dep * 2.4;
      rr(c, 160, pegTop, 24, 60, 3, "#a0784a", "#6a4a2a", 1.5);
      const wy = k < 1 ? mix(g0 - 20 - hh * sc, pegTop, k * k) : pegTop; const ww = 30 + m * 80;
      rr(c, 172 - ww / 2, wy - 30, ww, 30, 6, "#5a6a80", "#2a3a50", 2); T(c, `${m} kg`, 172, wy - 15, 11, "#fff");
      ln(c, [[100, g0 - 20 - hh * sc], [240, g0 - 20 - hh * sc]], "rgba(0,0,0,.25)", 1, [5, 4]);
      if (k >= 1) { ln(c, [[200, g0], [200, g0 + dep * 2.4]], RD, 2); T(c, `${(E * 5).toFixed(1)} cm`, 232, g0 + 14, 11, RD); }
      /* 기록 표 */
      rr(c, 330, 14, 260, 200, 10, "#fff", "#c9c4dd", 1.5);
      ["질량", "높이", c.ph ? "위치E" : "위치 E", c.ph ? "깊이" : "박힌 깊이"].forEach((n, i) => T(c, n, 365 + i * 63, 34, 11, INK));
      rec.forEach(([a, b, e], i) => { [`${a} kg`, `${b} m`, `${e.toFixed(2)} J`, `${(e * 5).toFixed(1)} cm`].forEach((v, j) => T(c, v, 365 + j * 63, 60 + i * 24, 11, j === 3 ? RD : SUB)); });
    }, { auto: 1, v: [[-40, 0, 364, 302], [324, 8, 272, 212]] });
    const say = () => { info.innerHTML = `<b class="t">말뚝 박기</b><p>추의 질량과 높이를 바꿔 떨어뜨리고 말뚝이 박힌 깊이를 비교해 보세요. 높이는 같게 하고 질량만, 또 질량은 같게 하고 높이만 바꿔 보세요.</p><p class="sm">위치 에너지(J) = 9.8 × 질량(kg) × 높이(m)</p>${msg}`; };
    left.append(pickRow([[.1, "0.1 kg"], [.2, "0.2 kg"], [.3, "0.3 kg"]], .2, v => { if (!run) { m = v; k = 0; } }), range("떨어뜨리는 높이", .1, .5, .1, .3, " m", v => { if (!run) { hh = Math.round(v * 10) / 10; k = 0; } }), ctl(btn("떨어뜨리기 ⬇", () => { if (!run) { k = 0; run = true; } })),
      askRow("같은 추를 2배 높이에서 떨어뜨리면 위치 에너지는?", [[0, "2배"], [1, "4배"], [2, "같다"]], x => { msg = x === 0 ? (task("q"), "<p>⭕ 위치 에너지는 질량과 높이에 각각 <b>비례</b>해요.</p>") : "<p>❌ 표에서 높이만 바꾼 두 결과를 비교해 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 4-5 수레로 나무 도막 밀기: 운동 에너지 */
  cartblock(box, task) {
    let m = 1, v = 1, ph = 0, k = 0, run = false, rec = [], msg = ""; const info = note(), left = h("div");
    const E = () => .5 * m * v * v;
    stage(left, 600, 300, (c, dt) => {
      if (run) { k += dt * (ph === 0 ? v * .9 : 1.2); if (ph === 0 && k >= 1) { ph = 1; k = 0; } else if (ph === 1 && k >= 1) { run = false; rec.push([m, v, E()]); if (rec.length > 6) rec.shift(); const sv = rec.filter(r => r[1] === v); if (new Set(sv.map(r => r[0])).size >= 2) task("mass"); const sm = rec.filter(r => r[0] === m); if (sm.some(r => r[1] === 1) && sm.some(r => r[1] === 2)) task("speed"); msg = `<p>운동 에너지 = ½ × ${m} kg × (${v} m/s)² = <b>${E()} J</b> → 도막이 <b>${E() * 10} cm</b> 밀려났어요.</p>`; say(); } }
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 300); ln(c, [[0, 160], [600, 160]], "#8a7a52", 4);
      const bx0 = 230, slide = ph === 1 ? E() * 30 * Math.sin(Math.min(1, k) * Math.PI / 2) : rec.length && !run ? rec[rec.length - 1][2] * 30 : 0;
      const cx = ph === 0 ? mix(40, bx0 - 26, Math.min(1, k)) : bx0 - 26 + slide;
      toy(c, cx, 152, m === 2 ? "#8a3a6a" : RD); T(c, `${m} kg`, cx, 128, 11, INK);
      rr(c, bx0 + slide, 122, 40, 30, 3, "#d9a86c", "#8a6a3a", 2);
      for (let d = 0; d <= 90; d += 10) { const x = bx0 + d * 3; ln(c, [[x, 166], [x, 174]], SUB, 1); if (d % 30 === 0) T(c, `${d}`, x, 184, 10, SUB); } T(c, "도막이 밀린 거리(cm)", 380, 198, 10, SUB);
      rr(c, 40, 214, 520, 80, 10, "#fff", "#c9c4dd", 1.5);
      ["질량", "속력", "운동 E", "밀린 거리"].forEach((n, i) => T(c, n, 90 + i * 130, 228, 11, INK));
      rec.slice(-2).forEach(([a, b, e], i) => [`${a} kg`, `${b} m/s`, `${e} J`, `${e * 10} cm`].forEach((s, j) => T(c, s, 90 + j * 130, 252 + i * 22, 12, j === 3 ? RD : SUB)));
    });
    const say = () => { info.innerHTML = `<b class="t">운동 에너지</b><p>수레의 질량과 속력을 바꿔 나무 도막에 부딪히게 하고, 도막이 밀린 거리를 비교해 보세요. 속력은 같게 하고 질량만, 또 질량은 같게 하고 속력을 1 → 2 m/s로 바꿔 보세요.</p><p class="sm">운동 에너지(J) = ½ × 질량(kg) × 속력(m/s)²</p>${msg}`; };
    left.append(pickRow([[1, "수레 1 kg"], [2, "수레 2 kg"]], 1, x => { if (!run) m = x; }), pickRow([[1, "1 m/s"], [2, "2 m/s"], [3, "3 m/s"]], 1, x => { if (!run) v = x; }), ctl(btn("출발 ▶", () => { if (!run) { ph = 0; k = 0; run = true; } })),
      askRow("속력이 2배가 되면 운동 에너지는?", [[0, "2배"], [1, "4배"], [2, "같다"]], x => { msg = x === 1 ? (task("q"), "<p>⭕ 운동 에너지는 질량에 비례하고, 속력의 <b>제곱</b>에 비례해요. 속력이 2배면 4배!</p>") : "<p>❌ 같은 수레로 1 m/s, 2 m/s를 비교해 보세요.</p>"; say(); }));
    side(box, left, info); say();
  },

  /* 4-6 롤러코스터: 역학적 에너지 전환 */
  coaster4(box, task) {
    const KEY = [[20, 20], [140, 0], [270, 12], [390, 3], [520, 9], [590, 9]], LAB = ["A", "B", "C", "D", "E"];
    const hAt = x => { for (let i = 0; i < KEY.length - 1; i++) { const [x0, h0] = KEY[i], [x1, h1] = KEY[i + 1]; if (x <= x1) { const u = (x - x0) / (x1 - x0); return h0 + (h1 - h0) * (1 - Math.cos(Math.PI * clamp(u, 0, 1))) / 2; } } return KEY[KEY.length - 1][1]; };
    let H0 = 20, x = 24, dir = 1, run = false, reached = false, turned = false, msg = ""; const info = note(), left = h("div");
    const startX = H => { for (let xx = 20; xx < 140; xx += .5) if (hAt(xx) <= H) return xx; return 20; };
    const Y = hm => 250 - hm * 9;
    stage(left, 600, 300, (c, dt, tt) => {
      const hc = hAt(x), v = Math.sqrt(Math.max(0, 2 * G * (H0 - hc)));
      if (run) { const nx = x + dir * Math.max(v, 1.2) * dt * 9; if (hAt(nx) > H0) { dir = -dir; if (!turned && H0 < 12) { turned = true; task("low"); msg = "<p>출발 높이(11 m)보다 높은 C(12 m)를 넘지 못하고 <b>되돌아와요</b>. 처음보다 더 높이 올라갈 수 없어요(역학적 에너지 보존).</p>"; say(); } } else x = nx; if (x >= 586) { run = false; x = 586; if (!reached) { reached = true; task("run"); msg = "<p>도착! 높이가 낮을수록 빠르고, 높을수록 느려졌어요.</p>"; say(); } } if (x < 20) { x = 20; dir = 1; } }
      c.fillStyle = "#eef6ff"; c.fillRect(0, 0, 600, 300);
      c.beginPath(); c.moveTo(0, 300); for (let xx = 0; xx <= 600; xx += 4) c.lineTo(xx, Y(hAt(Math.max(20, xx)))); c.lineTo(600, 300); c.fillStyle = "#dfe9d0"; c.fill();
      c.beginPath(); for (let xx = 20; xx <= 600; xx += 4) c.lineTo(xx, Y(hAt(xx))); c.strokeStyle = "#7a4a2a"; c.lineWidth = 5; c.stroke();
      KEY.slice(0, 5).forEach(([kx, kh], i) => { T(c, LAB[i], kx, Y(kh) - 18, 14, BL); T(c, `${kh} m`, kx, Y(kh) + 18, 10, SUB); });
      ln(c, [[0, Y(H0)], [600, Y(H0)]], "rgba(217,58,71,.35)", 1.5, [6, 5]); T(c, "출발 높이", c.ph ? 340 : 560, Y(H0) - 10, 10, RD);
      const sl = (hAt(x + 1) - hAt(x - 1)) * 9 / 2; c.save(); c.translate(x, Y(hc)); c.rotate(-Math.atan(sl)); rr(c, -16, -20, 32, 16, 5, RD, "#7a1a2a", 1.5); dot(c, -9, -3, 4, "#333"); dot(c, 9, -3, 4, "#333"); c.restore();
      const Ep = G * hc, Ek = .5 * v * v, Et = G * H0; rr(c, 418, 8, 176, 110, 10, "rgba(255,255,255,.9)", "#c9c4dd", 1.2);
      bars(c, 434, 96, 70, [["위치", Ep, BL], ["운동", Ek, RD], ["합", Ep + Ek, PU]], Et * 1.05); T(c, `속력 ${v.toFixed(1)} m/s`, 506, 18, 11, INK);
    });
    const say = () => { info.innerHTML = `<b class="t">롤러코스터의 에너지</b><p>롤러코스터를 출발시켜 위치마다 <b>위치 에너지</b>, <b>운동 에너지</b>와 그 <b>합(역학적 에너지)</b>을 살펴보세요. 마찰과 공기 저항은 무시해요.</p>${msg}`; };
    left.append(pickRow([[20, "출발 높이 20 m"], [11, "출발 높이 11 m"]], 20, v => { H0 = v; x = startX(v); dir = 1; run = false; msg = ""; say(); }), ctl(btn("출발 ▶", () => { if (!run) { if (x >= 586) x = startX(H0); dir = 1; run = true; } }), btn("멈춤 ⏸", () => { run = false; })),
      quizRow([["속력이 가장 빠른 곳은?", ["A", "B", "C", "D"], 1, "가장 낮은 B에서 위치 에너지가 가장 작고 운동 에너지가 가장 커요."], ["A에서 B로 내려갈 때 에너지 전환은?", ["위치 에너지 → 운동 에너지", "운동 에너지 → 위치 에너지"], 0, "높이가 낮아지며 위치 에너지가 운동 에너지로 바뀌어요."], ["B에서 C로 올라갈 때 에너지 전환은?", ["위치 에너지 → 운동 에너지", "운동 에너지 → 위치 에너지"], 1, "높이가 높아지며 운동 에너지가 위치 에너지로 바뀌어요."]], () => task("q"), s => { msg = s; say(); }));
    x = startX(H0); side(box, left, info); say();
  },

  /* 4-7 그네(단진자): 역학적 에너지 보존 */
  swing4(box, task) {
    let a0 = 40, air = false, t = 0, run = false, peaks = 0, lastS = 0, msg = ""; const info = note(), left = h("div");
    const L = 170, px = 230, py = 30, w = Math.sqrt(G / 2.5);
    stage(left, 600, 300, (c, dt) => {
      if (run) { t += dt; const s = Math.sin(w * t); if (lastS < 0 && s >= 0) { peaks++; if (!air && peaks >= 1) { task("run"); if (!msg.includes("같은 높이")) { msg = "<p>공기 저항이 없으면 반대편에서도 <b>처음과 같은 높이</b>까지 올라가요. 역학적 에너지가 보존되기 때문이에요.</p>"; say(); } } if (air && peaks >= 2) { task("air"); if (!msg.includes("열에너지")) { msg = "<p>공기 저항이 있으면 올라가는 높이가 점점 낮아져요. 역학적 에너지의 일부가 <b>열에너지</b> 등으로 바뀌기 때문이에요.</p>"; say(); } } } lastS = s; }
      const amp = a0 * (air ? Math.exp(-.12 * t) : 1), th = amp * Math.cos(w * t) * Math.PI / 180;
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 300);
      ln(c, [[px - 80, py], [px + 80, py]], "#8a7a52", 6);
      const bx = px + L * Math.sin(th), by = py + L * Math.cos(th);
      const hy0 = py + L * Math.cos(a0 * Math.PI / 180); ln(c, [[px - 170, hy0], [px + 170, hy0]], "rgba(217,58,71,.4)", 1.5, [6, 5]); T(c, "처음 높이", px + 150, hy0 - 10, 10, RD);
      ln(c, [[px, py + L], [px + 40, py + L]], "rgba(0,0,0,.15)", 1, [3, 3]);
      ln(c, [[px, py], [bx, by]], "#555", 2.5); rr(c, bx - 22, by - 4, 44, 10, 3, "#d9a86c", "#8a6a3a", 1.5); dot(c, bx, by - 16, 11, "#fde5d6", "#d39a7c", 1.5);
      const H = L * (1 - Math.cos(th)), Hm = L * (1 - Math.cos(amp * Math.PI / 180)), H00 = L * (1 - Math.cos(a0 * Math.PI / 180));
      const Ep = H, Ek = Math.max(0, Hm - H), Q = H00 - Hm;
      rr(c, 430, 20, 160, 250, 10, "#fff", "#c9c4dd", 1.5); T(c, "에너지", 510, 36, 12, INK);
      bars(c, 438, 240, 180, air ? [["위치", Ep, BL], ["운동", Ek, RD], ["열 등", Q, OR]] : [["위치", Ep, BL], ["운동", Ek, RD], ["합", Ep + Ek, PU]], H00 * 1.05);
    });
    const say = () => { info.innerHTML = `<b class="t">그네와 역학적 에너지</b><p>처음 각도를 정하고 그네를 놓아 보세요. 공기 저항이 없을 때와 있을 때를 비교해요.</p>${msg}`; };
    left.append(range("처음 각도", 20, 60, 5, 40, "°", v => { a0 = v; t = 0; run = false; peaks = 0; }), pickRow([[false, "공기 저항 없음"], [true, "공기 저항 있음"]], false, v => { air = v; t = 0; peaks = 0; lastS = 0; }), ctl(btn("놓기 ▶", () => { t = 0; peaks = 0; lastS = 0; run = true; }), btn("멈춤 ⏸", () => { run = false; })),
      quizRow([["그네가 가장 낮은 곳을 지날 때 가장 큰 에너지는?", ["위치 에너지", "운동 에너지"], 1, "가장 낮은 곳에서 속력이 가장 빨라요."], ["공기 저항이 없을 때 그네의 역학적 에너지는?", ["점점 줄어든다", "항상 일정하다", "점점 늘어난다"], 1, "위치 에너지와 운동 에너지의 합이 일정하게 보존돼요."], ["공기 저항이 있을 때 줄어든 역학적 에너지는?", ["사라진다", "열에너지 등으로 바뀐다"], 1, "에너지는 사라지지 않고 다른 형태로 바뀌어요."]], () => task("q"), s => { msg = s; say(); }));
    side(box, left, info); say();
  },

  /* 4-3 떨어지는 자 잡기: 자유 낙하로 내 반응 시간 재기 */
  reactruler(box, task) {
    let ph = "ready", t0 = 0, d = 0, tm, rec = [], msg = ""; const info = note(), left = h("div");
    const setPh = p => { ph = p; box.dataset.ph = p; };
    const RT = dd => Math.sqrt(dd / 490);
    const catchIt = () => {
      if (ph === "wait") { clearTimeout(tm); setPh("ready"); msg = "<p>❌ 너무 빨라요! 자가 떨어지기 <b>전에</b> 눌렀어요. 다시 해 보세요.</p>"; say(); return; }
      if (ph !== "fall") return;
      const t = (performance.now() - t0) / 1000; d = 490 * t * t; setPh("caught");
      rec.push([d, t]); if (rec.length > 5) rec.shift();
      const ok = rec.length; if (ok >= 3) task("try");
      msg = `<p>✋ <b>${d.toFixed(1)} cm</b>에서 잡았어요 → 반응 시간 약 <b>${t.toFixed(2)}초</b> ${t < .18 ? "⚡ 번개 같은 반응!" : t < .25 ? "👍 빠른 편이에요." : "🙂 한 번 더 도전!"}</p><p class="sm">떨어진 거리 = 4.9 × 시간² (m) → 시간 = √(거리 ÷ 4.9)</p>`; say();
    };
    const st = stage(left, 600, 300, c => {
      if (ph === "fall") { const t = (performance.now() - t0) / 1000; d = 490 * t * t; if (d >= 50) { d = 50; setPh("miss"); msg = "<p>😮 자가 손가락 사이를 빠져나갔어요! 다시 해 보세요.</p>"; say(); } }
      c.fillStyle = "#fbfcff"; c.fillRect(0, 0, 600, 300);
      const S = 4, top = 30 + d * S, hy = 230;
      /* 자: 아래쪽 0 cm가 손가락 높이, 50 cm */
      rr(c, 150, top, 50, 200, 3, "#ffe08a", "#b08a20", 2);
      for (let k = 0; k <= 50; k++) { const y = top + 200 - k * S; ln(c, [[150, y], [150 + (k % 5 ? 8 : k % 10 ? 13 : 20), y]], "#6a5010", 1); if (k % 10 === 0) T(c, String(k), 186, y, 10, "#6a5010"); }
      [.1, .15, .2, .25, .3].forEach(t => { const y = top + 200 - 490 * t * t * S; ln(c, [[200, y], [212, y]], RD, 1.5); T(c, `${t}s`, 228, y, 9, RD); });
      /* 손가락 */
      const open = ph === "caught" ? 0 : 1;
      rr(c, 100, hy - 6, 48 - (open ? 0 : 0), 12, 6, "#fde5d6", "#d39a7c", 1.5); rr(c, 202, hy - 6, 40, 12, 6, "#fde5d6", "#d39a7c", 1.5);
      if (!open) { rr(c, 140, hy - 7, 14, 14, 6, "#fde5d6", "#d39a7c", 1.5); rr(c, 196, hy - 7, 14, 14, 6, "#fde5d6", "#d39a7c", 1.5); }
      T(c, ph === "wait" ? "곧 떨어져요… 집중!" : ph === "fall" ? "지금!" : ph === "caught" ? `${d.toFixed(1)} cm` : ph === "miss" ? "놓쳤다!" : "준비 버튼을 눌러요", 175, 276, 16, ph === "fall" ? RD : INK);
      /* 기록 */
      rr(c, 330, 20, 250, 200, 10, "#fff", "#c9c4dd", 1.5); T(c, "나의 기록", 455, 38, 13, INK);
      T(c, "잡은 거리", 400, 62, 11, SUB); T(c, "반응 시간", 510, 62, 11, SUB);
      rec.forEach(([a, b], i) => { T(c, `${a.toFixed(1)} cm`, 400, 86 + i * 22, 12, INK); T(c, `${b.toFixed(2)} s`, 510, 86 + i * 22, 12, RD); });
      if (rec.length) { const av = rec.reduce((s, r) => s + r[1], 0) / rec.length; T(c, `평균 ${av.toFixed(2)} s`, 455, 205, 13, PU); }
    });
    st.cv.addEventListener("pointerdown", e => { e.preventDefault(); catchIt(); });
    const say = () => { info.innerHTML = `<b class="t">떨어지는 자 잡기</b><p><b>준비</b>를 누르면 잠시 뒤 자가 갑자기 떨어져요. 떨어지는 것을 보자마자 <b>잡기!</b> 버튼(또는 그림)을 눌러요. 세 번 넘게 도전해 보세요.</p><p class="sm">자는 자유 낙하 하므로 잡은 거리로 반응 시간을 알 수 있어요.</p>${msg}`; };
    left.append(ctl(btn("준비 🎯", () => { if (ph === "wait" || ph === "fall") return; d = 0; setPh("wait"); msg = ""; say(); tm = setTimeout(() => { t0 = performance.now(); setPh("fall"); }, 1000 + Math.random() * 1500); }), btn("✋ 잡기!", catchIt, "tg big")),
      askRow("자를 잡은 거리가 길수록 반응 시간은?", [[0, "길다"], [1, "짧다"], [2, "관계없다"]], x => { msg = x === 0 ? (task("q"), "<p>⭕ 자는 시간이 지날수록 점점 빨라지며 더 멀리 떨어지므로, 늦게 잡을수록 거리가 길어요.</p>") : "<p>❌ 자가 떨어지는 시간이 길수록 떨어진 거리는?</p>"; say(); }));
    setPh("ready"); side(box, left, info); say();
  },

  /* 4-7 볼링공 진자 용기 시험 */
  noseball(box, task) {
    const A = 45 * Math.PI / 180, L = 220, px = 330, py = 14, w = Math.sqrt(G / 2.5), Tp = 2 * Math.PI / w;
    let mode = "놓기", t = 0, run = false, hit = false, done = false, msg = ""; const info = note(), left = h("div");
    const th = tt => mode === "놓기" ? -A * Math.exp(-.03 * tt) * Math.cos(w * tt) : -A * Math.cos(w * tt) + .5 * A * Math.sin(w * tt);
    stage(left, 600, 300, c => {
      if (run) { t += 1 / 60; if (mode === "밀기" && t > Tp * .6 && th(t) < -A + .02) { run = false; hit = true; task("push"); msg = "<p>💥 쿵! 손으로 <b>밀어 주면</b> 처음보다 역학적 에너지가 커져서 처음 높이보다 더 높이 올라와 코에 부딪혀요. 절대 밀면 안 돼요!</p>"; say(); }
        if (mode === "놓기" && t >= Tp) { t = Tp; run = false; done = true; task("release"); msg = `<p>😮‍💨 휴~ 공이 코앞에서 멈췄다가 돌아가요. 공은 처음 높이보다 <b>더 높이 올라올 수 없어요</b>(역학적 에너지 보존). 실제로는 공기 저항 때문에 조금 더 낮게 와요.</p>`; say(); } }
      const a = th(t), bx = px + L * Math.sin(a), by = py + L * Math.cos(a);
      const sx = px + L * Math.sin(-A), sy = py + L * Math.cos(-A);
      c.fillStyle = "#f3f6fb"; c.fillRect(0, 0, 600, 300);
      ln(c, [[px - 60, py], [px + 60, py]], "#8a7a52", 6);
      ln(c, [[60, sy], [560, sy]], "rgba(217,58,71,.35)", 1.5, [6, 5]); T(c, "처음 높이", 540, sy - 10, 10, RD);
      /* 학생 얼굴 (공 처음 위치 왼쪽) */
      const fx = sx - 24 - 52, scared = run && a < -A * .7 && Math.cos(w * t) > 0 || hit;
      dot(c, fx, sy, 34, "#fde5d6", "#d39a7c", 2);
      c.beginPath(); c.moveTo(fx + 30, sy - 8); c.lineTo(fx + 50, sy + 2); c.lineTo(fx + 30, sy + 8); c.fillStyle = "#f7cdb6"; c.fill(); c.strokeStyle = "#d39a7c"; c.stroke();
      if (scared) { ln(c, [[fx - 4, sy - 12], [fx + 8, sy - 8]], INK, 2.5); ln(c, [[fx + 14, sy - 12], [fx + 24, sy - 8]], INK, 2.5); } else { dot(c, fx + 4, sy - 10, 3.5, INK); dot(c, fx + 18, sy - 10, 3.5, INK); }
      c.beginPath(); scared ? c.arc(fx + 10, sy + 18, 6, 0, 7) : c.arc(fx + 10, sy + 12, 7, .2, Math.PI - .2); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
      rr(c, fx - 20, sy + 34, 40, 60, 10, "#7fb2ff");
      if (hit) { T(c, "아야!!", fx, sy - 52, 20, RD); dot(c, fx + 50, sy, 16, "rgba(255,179,0,.5)"); }
      ln(c, [[px, py], [bx, by]], "#555", 2.5); dot(c, bx, by, 24, "#3a2a6a", "#1a1040", 2); dot(c, bx - 7, by - 8, 3, "#000"); dot(c, bx + 4, by - 10, 3, "#000"); dot(c, bx - 2, by + 2, 3, "#000");
      const gap = (bx - 24) - (fx + 50); if (!run && done && mode === "놓기") { ln(c, [[fx + 50, sy + 40], [bx - 24, sy + 40]], OK, 2); T(c, `${Math.max(0, gap).toFixed(0)} px 남음`, (fx + bx) / 2 + 13, sy + 54, 11, OK); }
    });
    const say = () => { info.innerHTML = `<b class="t">볼링공 진자 용기 시험</b><p>무거운 볼링공을 줄에 매달아 코에 딱 대고 <b>가만히 놓으면</b>, 반대편까지 갔다가 돌아온 공이 코에 부딪힐까요? <b>살짝 밀어서</b> 놓을 때와 비교해 보세요.</p>${msg}`; };
    left.append(pickRow([["놓기", "가만히 놓기 🤲"], ["밀기", "살짝 밀어서 놓기 👉"]], "놓기", v => { mode = v; t = 0; run = false; hit = false; done = false; msg = ""; say(); }), ctl(btn("공 놓기 ▶", () => { t = 0; hit = false; done = false; run = true; })),
      askRow("가만히 놓은 공이 코에 부딪히지 않는 까닭은?", [[0, "공이 가벼워서"], [1, "처음 역학적 에너지보다 더 높이 올라갈 수 없어서"], [2, "줄이 늘어나서"]], x => { msg = x === 1 ? (task("q"), "<p>⭕ 처음 위치 에너지가 역학적 에너지 전부예요. 그보다 높이 올라가려면 에너지가 더 필요해요.</p>") : "<p>❌ 처음 높이를 나타낸 빨간 점선을 보세요.</p>"; say(); }));
    side(box, left, info); say();
  }
};
