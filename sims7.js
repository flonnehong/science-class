/* 1단원 추가 탐구 모형 (2026-12-05). 차시마다 탐구·참여 활동을 2~3개로 늘리며 만든 모형들.
   교과서(비상교육 중학교 과학 2, 12~35쪽)의 해 보기·탐구·다르게 해 보기·더 해 보기·사고력을 화면에서 해 볼 수 있게 다시 만들었다.
   지도서에 따라: 물질의 특성은 '조건(온도·압력)'과 함께 말하게 하고, 뜨고 가라앉는 것은 크기·무게가 아닌 밀도로,
   용해도 곡선에서 석출되는 양은 계산하지 않고(어느 물질이 많이 석출되는지만), '증류'라는 낱말은 쓰지 않으며,
   단순한 분리로는 완전히 순수한 물질을 얻기 어렵다는 점을 함께 보여 준다.
   각 함수는 box 안에 모형을 만들고, task(이름)을 부르면 할 일 하나를 해낸 것으로 친다 */
import { h } from "./fb.js";
import { stage, T, rr, ln, arrow, seg, range, INK } from "./sims.js";
const SUB = "#58547a", OK = "#0b6b33", RD = "#d93a47", BL = "#2265c9", GOLD = "#e0a800";
const dot = (c, x, y, r, f, s, lw = 2) => { c.beginPath(); c.arc(x, y, r, 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
const side = (box, left, right) => box.append(h("div", { class: "side" }, left, right));
const note = () => h("div", { class: "why", "aria-live": "polite" });
const btn = (t, f, cls = "tg") => h("button", { type: "button", class: cls, onclick: f }, t);
const ctl = (...a) => h("div", { class: "controls" }, ...a);
const lerp = (tb, x) => { const ks = Object.keys(tb).map(Number).sort((a, b) => a - b); if (x <= ks[0]) return tb[ks[0]]; for (let i = 1; i < ks.length; i++) if (x <= ks[i]) { const a = ks[i - 1], b = ks[i]; return tb[a] + (tb[b] - tb[a]) * (x - a) / (b - a); } return tb[ks.at(-1)]; };
/* 그래프 축: 원점 (x0,y0), 너비 w, 높이 hh */
const axes = (c, x0, y0, w, hh, xl, yl, xmax, ymax, xs, ys) => {
  ln(c, [[x0, y0 - hh], [x0, y0], [x0 + w, y0]], INK, 2);
  xs.forEach(v => { const x = x0 + v / xmax * w; ln(c, [[x, y0], [x, y0 + 5]], INK, 1.5); T(c, v + "", x, y0 + 15, 11, SUB, "center", 400); });
  ys.forEach(v => { const y = y0 - v / ymax * hh; ln(c, [[x0 - 5, y], [x0, y]], INK, 1.5); ln(c, [[x0, y], [x0 + w, y]], "#ece9f6", 1); T(c, v + "", x0 - 8, y, 11, SUB, "right", 400); });
  T(c, xl, x0 + w, y0 + 32, 12, SUB, "right"); T(c, yl, x0 - 4, y0 - hh - 12, 12, SUB, "left");
};
const bin = (t, on, f) => btn(t, f, "bin" + (on ? " on" : ""));

export const SIMS7 = {
  /* 1-1 탐구: 모르는 액체의 정체 알아내기 (물질의 특성을 이용하면 모르는 물질이 무엇인지 알아낼 수 있다) */
  whois(box, task) {
    const L = { A: ["에탄올", .79, 78], B: ["물", 1.0, 100], C: ["아세톤", .79, 56] }, REF = ["물", "에탄올", "아세톤"];
    let s = "A", v = 20, t = -1; const rec = [], ans = {}; const info = note(), left = h("div");
    stage(left, 600, 260, (c, dt) => {
      if (t >= 0) { t += dt / 1.6; if (t >= 1) { t = -1; if (!rec.some(r => r[0] === s && r[1] === v)) rec.push([s, v]); if (new Set(rec.filter(r => r[0] === s).map(r => r[1])).size === 2) task("two"); say(); } }
      const [, d, bp] = L[s], done = rec.some(r => r[0] === s && r[1] === v);
      T(c, `액체 ${s} · ${v} mL`, 300, 22, 18);
      /* 저울 */ rr(c, 40, 170, 150, 40, 8, "#dfe3ee", "#9aa0b5", 2); rr(c, 70, 182, 90, 18, 4, "#203040"); T(c, done || t >= 0 ? `${(d * v).toFixed(1)} g` : "--", 115, 191, 13, "#7cf09a"); rr(c, 85, 100 + (50 - v), 60, 70 - (50 - v), 8, "rgba(140,190,255,.35)", "#8a9ab5", 2); T(c, "질량", 115, 228, 14, SUB);
      /* 눈금실린더 */ rr(c, 260, 60, 40, 150, 6, "rgba(255,255,255,.8)", "#8a9ab5", 2); rr(c, 263, 210 - v * 2.6, 34, v * 2.6, 4, "rgba(140,190,255,.5)"); for (let k = 0; k <= 50; k += 10) { ln(c, [[300, 210 - k * 2.6], [308, 210 - k * 2.6]], SUB, 1.5); T(c, k + "", 312, 210 - k * 2.6, 10, SUB, "left", 400); } T(c, "부피", 280, 228, 14, SUB);
      /* 끓는 온도 */ const tmp = t >= 0 ? 20 + (bp - 20) * Math.min(1, t * 1.4) : done ? bp : 20; rr(c, 450, 50, 16, 150, 8, "#fff", "#8a9ab5", 2); rr(c, 453, 200 - (tmp / 110) * 145, 10, (tmp / 110) * 145, 5, RD); dot(c, 458, 205, 12, RD);
      T(c, done || t >= 0 ? `${Math.round(tmp)} °C` : "--", 520, 120, 18, RD, "left"); T(c, "끓는 온도", 458, 238, 14, SUB);
      if (t >= 0) for (let i = 0; i < 5; i++) dot(c, 380 + i * 10, 200 - ((t * 300 + i * 30) % 60), 3, "rgba(120,170,255,.7)");
    });
    const pick = (k, n) => { ans[k] = n; if (Object.keys(L).every(q => ans[q] === L[q][0])) task("id"); say(); };
    const say = () => {
      const rows = rec.map(([k, vv]) => `<tr><th>${k}</th><td>${vv} mL</td><td>${(L[k][1] * vv).toFixed(1)} g</td><td>${L[k][1].toFixed(2)}</td><td>${L[k][2]} °C</td></tr>`).join("");
      info.innerHTML = `<b class="t">측정 기록</b>${rows ? `<table class="mt"><tr><th>액체</th><th>부피</th><th>질량</th><th>밀도(g/mL)</th><th>끓는점</th></tr>${rows}</table>` : "<p>액체와 양을 고르고 ‘측정하기’를 눌러요. 같은 액체를 두 가지 양으로 재어 비교해 보세요.</p>"}<p class="hint">참고(1기압, 20 °C 부근): 물 1.00 g/mL·100 °C, 에탄올 0.79 g/mL·78 °C, 아세톤 0.79 g/mL·56 °C</p>`;
      const tb = h("table", { class: "mt" }); Object.keys(L).forEach(k => tb.append(h("tr", {}, h("th", {}, "액체 " + k), h("td", {}, ...REF.map(n => bin(n, ans[k] === n, () => pick(k, n)))))));
      info.append(h("p", {}, h("b", {}, "액체의 정체는?")), tb);
      const ks = Object.keys(ans); if (ks.length === 3) info.append(h("p", { class: Object.keys(L).every(q => ans[q] === L[q][0]) ? "" : "hint" }, Object.keys(L).every(q => ans[q] === L[q][0]) ? "모두 맞았어요! 질량과 부피는 양에 따라 달라지지만 밀도와 끓는점은 일정해서 물질을 구분할 수 있어요. 에탄올과 아세톤은 밀도가 같으므로 끓는점까지 함께 봐야 구분돼요." : "아직 틀린 것이 있어요. 밀도와 끓는점을 함께 비교해 보세요."));
    };
    left.append(seg([["A", "액체 A"], ["B", "액체 B"], ["C", "액체 C"]], "A", x => { s = x; say(); }), seg([[20, "20 mL"], [50, "50 mL"]], 20, x => { v = x; }), ctl(btn("측정하기", () => { if (t < 0) t = 0; }, "tg pri")));
    side(box, left, info); say();
  },

  /* 1-1 지도서 유의점: 물질의 특성은 '특정한 조건'에서 일정하다 — 주위 압력(높이)에 따라 물이 끓는 온도 */
  altitude(box, task) {
    const P = [["압력솥 안", 2.0, 120, 0], ["바닷가 (해수면)", 1.0, 100, 0], ["한라산 정상 (1950 m)", .79, 93, 1950], ["백두산 정상 (2744 m)", .72, 91, 2744], ["에베레스트 정상 (8849 m)", .33, 71, 8849]];
    let i = 1; const seen = new Set([1]); const info = note(), left = h("div");
    stage(left, 640, 280, (c, dt, tm) => {
      c.fillStyle = "#eaf4ff"; c.fillRect(0, 0, 640, 280); c.fillStyle = "#b9c7a0"; c.beginPath(); c.moveTo(20, 260); c.lineTo(160, 40); c.lineTo(230, 120); c.lineTo(300, 260); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(160, 40); c.lineTo(140, 72); c.lineTo(178, 68); c.fill();
      ln(c, [[0, 260], [640, 260]], "#5aa9e6", 6);
      const [n, p, bp, hgt] = P[i], y = i === 0 ? 245 : 255 - hgt / 8849 * 210; dot(c, i === 0 ? 330 : 30 + (hgt / 8849) * 130, y, 9, RD, "#fff");
      T(c, n, 470, 30, 17); T(c, `주위 압력: 약 ${p} 기압`, 470, 62, 15, SUB);
      rr(c, 400, 120, 130, 90, 12, "rgba(140,190,255,.35)", "#8a9ab5", 3); for (let k = 0; k < 6; k++) dot(c, 420 + k * 20, 200 - ((tm * 50 + k * 17) % 70), 4, "#fff"); ln(c, [[410, 222], [520, 222]], "#ff6b3d", 8);
      rr(c, 560, 90, 16, 140, 8, "#fff", "#8a9ab5", 2); rr(c, 563, 230 - bp / 130 * 135, 10, bp / 130 * 135, 5, RD); dot(c, 568, 236, 11, RD); T(c, `${bp} °C`, 590, 230 - bp / 130 * 135, 17, RD, "left");
      T(c, "물이 끓는 온도", 470, 250, 14, SUB);
    });
    const say = () => { const [n, , bp] = P[i]; info.innerHTML = `<b class="t">${n}: 약 ${bp} °C에서 끓어요</b><p>물의 끓는점은 물의 양에는 관계없지만 <b>주위의 압력</b>에 따라 달라져요. 압력이 낮은 높은 산에서는 끓는점이 낮아 밥이 설익고, 압력이 높은 압력솥 안에서는 끓는점이 높아 음식이 빨리 익어요.</p><p class="hint">그래서 끓는점을 나타낼 때에는 압력(예: 1 기압)을 함께 써요.</p>`; };
    left.append(ctl(...P.map((x, k) => bin(x[0], k === 1, e => { i = k; seen.add(k); [...e.target.parentNode.children].forEach(b => b.classList.toggle("on", b === e.target)); if (k >= 2) task("low"); if (k === 0) task("cook"); say(); }))));
    side(box, left, info); say();
  },

  /* 1-2 탐구: 물체가 뜨고 가라앉는 것은 크기·무게가 아니라 밀도와 관련 있다 */
  floatlab(box, task) {
    const OB = [["나무", .6, "#c8955a"], ["양초", .9, "#f4ecd2"], ["달걀", 1.08, "#f6e6c8"], ["플라스틱(PET)", 1.38, "#9ad1e8"], ["철", 7.9, "#8d93a3"]], LQ = [["식용유", .92, "rgba(240,200,60,.45)"], ["물", 1.0, "rgba(120,180,255,.4)"], ["진한 소금물", 1.2, "rgba(170,200,240,.6)"]];
    let o = 0, l = 1, big = false, y = 60; const tried = new Set(), sz = {}, info = note(), left = h("div");
    const res = () => OB[o][1] < LQ[l][1];
    stage(left, 560, 300, (c, dt) => {
      rr(c, 140, 70, 280, 210, 14, "rgba(255,255,255,.6)", "#8a9ab5", 3); rr(c, 143, 110, 274, 167, 10, LQ[l][2]); T(c, LQ[l][0] + ` (${LQ[l][1]} g/mL)`, 280, 92, 14, SUB);
      const r = big ? 34 : 18, ty = res() ? 110 - r + 2 * r * OB[o][1] / LQ[l][1] : 277 - r; y += (ty - y) * Math.min(1, dt * 3);
      if (OB[o][0] === "달걀") { c.fillStyle = OB[o][2]; c.beginPath(); c.ellipse(280, y, r * .8, r, 0, 0, 7); c.fill(); c.strokeStyle = "#b9a37a"; c.lineWidth = 2; c.stroke(); } else rr(c, 280 - r, y - r, 2 * r, 2 * r, 6, OB[o][2], "#6b6b6b", 2);
      T(c, `${OB[o][0]} (${OB[o][1]} g/cm³)`, 280, 34, 16); 
    });
    const go = () => { y = 50; tried.add(o + "_" + l); (sz[o + "_" + l] ||= new Set()).add(big); if (sz[o + "_" + l].size === 2) task("size"); if (o === 2 && l === 2) task("egg"); if (new Set([...tried].map(k => k.split("_")[0])).size === 5) task("all"); say(); };
    const say = () => { const f = res(); info.innerHTML = `<b class="t">${OB[o][0]}을(를) ${LQ[l][0]}에 넣으면 → ${f ? "뜬다" : "가라앉는다"}</b><p>${OB[o][0]}의 밀도(${OB[o][1]})가 ${LQ[l][0]}의 밀도(${LQ[l][1]})보다 ${f ? "작아서 떠요" : "커서 가라앉아요"}. 크기를 바꿔도 같은 물질이면 밀도가 같아서 결과가 같아요.</p><p class="hint">밀도가 작은 물질이 밀도가 큰 물질 위에 떠요. 무거운지 가벼운지, 큰지 작은지로는 설명할 수 없어요.</p>`; };
    left.append(ctl(...OB.map((x, k) => bin(x[0], !k, e => { o = k; [...e.target.parentNode.children].forEach(b => b.classList.toggle("on", b === e.target)); go(); }))), seg(LQ.map((x, k) => [k, x[0]]), 1, k => { l = k; go(); }), seg([[false, "작은 조각"], [true, "큰 조각"]], false, v => { big = v; go(); }));
    side(box, left, info); go();
  },

  /* 1-2 해 보기 정리: 크기가 다른 조각의 질량–부피 그래프 (기울기 = 밀도) */
  mvgraph(box, task) {
    const MT = [["철", 7.9, "#5b6170"], ["알루미늄", 2.7, "#4aa3c9"], ["나무", .6, "#c8955a"]], VS = [5, 10, 15, 20]; let m = 0; const pts = MT.map(() => []); const info = note(), left = h("div");
    stage(left, 600, 300, c => {
      axes(c, 70, 260, 480, 220, "부피(cm³)", "질량(g)", 20, 160, [0, 5, 10, 15, 20], [0, 40, 80, 120, 160]);
      MT.forEach(([n, d, col], k) => { const P = pts[k]; if (P.length >= 2) { const ve = Math.min(20, 160 / d), ex = 70 + ve / 20 * 480, ey = 260 - d * ve / 160 * 220; ln(c, [[70, 260], [ex, ey]], col, 2, [6, 5]); T(c, n, Math.min(ex + 6, 520), ey - (ve < 20 ? -4 : 12), 13, col, "left"); }
        P.forEach(v => dot(c, 70 + v / 20 * 480, 260 - d * v / 160 * 220, 6, col, "#fff")); });
    });
    const add = () => { const P = pts[m], nx = VS.find(v => !P.includes(v)); if (nx) P.push(nx); if (pts[0].length >= 3) task("fe"); if (pts.every(P => P.length >= 2)) task("cmp"); say(); };
    const say = () => { info.innerHTML = `<b class="t">질량–부피 그래프</b>${pts.some(P => P.length) ? `<table class="mt"><tr><th>물질</th><th>질량 ÷ 부피</th></tr>${MT.map(([n, d], k) => pts[k].length ? `<tr><th>${n}</th><td>${pts[k].map(v => `${(d * v).toFixed(1)}÷${v}`).join(", ")} = <b>${d}</b> g/cm³</td></tr>` : "").join("")}</table>` : ""}<p>같은 물질은 크기가 달라도 점들이 원점을 지나는 <b>한 직선</b> 위에 놓여요. 질량을 부피로 나눈 값(밀도)이 일정하기 때문이에요. 직선이 <b>가파를수록 밀도가 커요</b>.</p>`; };
    left.append(seg(MT.map((x, k) => [k, x[0]]), 0, k => { m = k; }), ctl(btn("크기가 다른 조각 하나 더 재기", add, "tg pri")));
    side(box, left, info); say();
  },

  /* 1-3 포화·불포화 (2026-12-29 선생님 요청): 교과서 18쪽 그림 1-5를 바탕에 두고 질산 칼륨 곡선 위의 점(ㄱ 포화)과 아래의 점(ㄴ 불포화)을 움직인다.
     지도서 80·85쪽: 곡선상은 포화, 아래쪽은 불포화. 온도를 높이면 포화→불포화, 낮추거나 용질을 더 넣으면 불포화→포화. 과포화는 다루지 않는다.
     좌표는 그림을 자른 자리(viewBox)에 맞춘 것이라 img/u1-3-graph.png를 바꾸면 X, Y도 고쳐야 한다 */
  satgraph(box, task) {
    const S = { 0: 13.6, 10: 21.5, 20: 31.6, 30: 45.5, 40: 63.9, 50: 85, 60: 110, 70: 138, 78.5: 166 }, X = t => 372 + t * 2.99, Y = g => 820 - g * 2.0625;
    const HOME = { a: [60, 110], b: [60, 64] }, NAME = { a: "ㄱ", b: "ㄴ" };
    const MOVE = { heat: ["a", 70, 110], add: ["b", 60, 110], cool: ["b", 40, 64] };
    let cur = "", mv = "", raf = 0; const seen = new Set(), info = note(), left = h("div"), fig = h("div"), bar = ctl();
    const P = Array.from({ length: 158 }, (_, i) => i / 2).map(t => X(t).toFixed(1) + " " + Y(lerp(S, t)).toFixed(1)).join("L");
    fig.innerHTML = `<svg viewBox="301 475 384 387" style="display:block;width:100%;max-height:390px" role="img" aria-label="교과서 그림 1-5 용해도 곡선. 60 °C에서 점 ㄱ은 질산 칼륨 곡선에 놓여 있고(110 g), 점 ㄴ은 곡선 아래(64 g)에 있다"><image href="img/u1-3-graph.png" x="301" y="475" width="384" height="387"/><path d="M${P}" fill="none" stroke="#ff6b3d" stroke-width="7" opacity=".35"/><path data-tr fill="none" stroke="${INK}" stroke-width="2.5" stroke-dasharray="5 4"/>${["a", "b"].map(k => `<g data-pt="${k}" style="cursor:pointer"><circle r="20" fill="transparent"/><circle data-c r="8" fill="${k === "a" ? RD : BL}" stroke="#fff" stroke-width="2.5"/><text x="${k === "a" ? -15 : 15}" y="${k === "a" ? -9 : 23}" font-size="19" font-weight="700" text-anchor="middle" fill="${k === "a" ? RD : BL}" stroke="#fff" stroke-width="4" paint-order="stroke">${NAME[k]}</text></g>`).join("")}</svg>`;
    const tr = fig.querySelector("[data-tr]"), pt = {}; fig.querySelectorAll("[data-pt]").forEach(g => { pt[g.dataset.pt] = g; g.onclick = () => pick(g.dataset.pt); });
    const put = (k, t, g) => { pt[k].setAttribute("transform", `translate(${X(t)} ${Y(g)})`); };
    const home = () => { cancelAnimationFrame(raf); put("a", ...HOME.a); put("b", ...HOME.b); tr.removeAttribute("d"); };
    const pick = k => { cur = k; mv = ""; home(); seen.add(k); if (seen.size === 2) task("cmp"); say(); };
    const go = m => { const [k, t1, g1] = MOVE[m], [t0, g0] = HOME[k]; cur = k; mv = m; home(); say(); task(m); let s0 = 0;
      const f = now => { s0 = s0 || now; const q = Math.min(1, (now - s0) / 900), t = t0 + (t1 - t0) * q, g = g0 + (g1 - g0) * q; put(k, t, g); tr.setAttribute("d", `M${X(t0)} ${Y(g0)}L${X(t)} ${Y(g)}`); if (q < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
    const TX = {
      a: ["ㄱ은 포화 용액", "점이 <b>곡선에 딱 놓여</b> 있어요. 60 °C 물 100 g에 최대로 녹을 수 있는 양인 <b>110 g이 모두 녹아 있어요.</b> 이렇게 용질(녹는 물질)이 <b>최대로</b> 녹아 있는 용액이 <b>포화 용액</b>이에요."],
      b: ["ㄴ은 불포화 용액", "점이 <b>곡선보다 아래쪽</b>에 있어요. 60 °C에서 110 g까지 녹을 수 있는데 <b>64 g만</b> 녹아 있어 더 녹을 수 있어요. 이렇게 포화 용액보다 용질이 <b>적게</b> 녹아 있는 용액이 <b>불포화 용액</b>이에요."],
      heat: ["온도를 높이면: 포화 → 불포화", "녹아 있는 양은 110 g 그대로인데, 70 °C에서는 약 138 g까지 녹을 수 있어요. 점이 <b>곡선보다 아래쪽</b>에 놓이므로 <b>불포화 용액</b>이 돼요."],
      add: ["용질을 더 녹이면: 불포화 → 포화", "온도는 60 °C 그대로 두고 질산 칼륨을 <b>46 g 더</b> 녹이면 모두 110 g이 돼요. 점이 위로 올라가 <b>곡선에 닿으면 포화 용액</b>이에요."],
      cool: ["온도를 낮추면: 불포화 → 포화", "녹아 있는 양은 64 g 그대로예요. 온도를 낮추면 최대로 녹을 수 있는 양이 줄어 약 40 °C에서 점이 <b>곡선에 닿아 포화 용액</b>이 돼요."] };
    const say = () => { const [t, x] = TX[mv || cur] || ["점 ㄱ, ㄴ을 하나씩 눌러 보세요", "두 용액은 모두 60 °C 물 100 g에 질산 칼륨을 녹인 거예요. 주황색으로 굵게 표시한 질산 칼륨 곡선과 점의 위치를 비교해 보세요."]; info.innerHTML = `<b class="t">${t}</b><p>${x}</p>`;
      bar.textContent = ""; bar.append(bin("점 ㄱ", cur === "a", () => pick("a")), bin("점 ㄴ", cur === "b", () => pick("b")));
      if (cur === "a") bar.append(btn("온도 높이기", () => go("heat"), "tg pri")); if (cur === "b") bar.append(btn("더 녹이기", () => go("add"), "tg pri"), btn("온도 낮추기", () => go("cool"), "tg pri")); };
    left.append(fig, h("p", { class: "hint" }, "교과서 그림 1-5 용매가 물일 때 여러 가지 물질의 용해도 곡선 (점 ㄱ, ㄴ은 더한 것)")); home(); say();
    side(box, left, h("div", {}, bar, info));
  },

  /* 1-3 포화 용액과 불포화 용액: 물 100 g에 질산 칼륨을 10 g씩 넣기 (석출되는 양은 계산하지 않는다) */
  saturate(box, task) {
    const S = { 20: 31.6, 40: 63.9, 60: 110, 80: 169 }; let tp = 20, g = 0, wasSat = false; const info = note(), left = h("div");
    stage(left, 520, 300, (c, dt, tm) => {
      const sat = g >= S[tp], extra = Math.max(0, g - S[tp]);
      rr(c, 150, 70, 220, 200, 16, "rgba(255,255,255,.7)", "#8a9ab5", 3); rr(c, 153, 110, 214, 157, 12, `rgba(120,170,255,${.2 + Math.min(g, S[tp]) / 400})`);
      const n = extra > 0 ? Math.min(40, Math.ceil(extra / 2) + 4) : 0; for (let k = 0; k < n; k++) rr(c, 165 + (k * 37) % 190, 252 - Math.floor(k / 6) * 8, 9, 7, 2, "#fff", "#aab", 1);
      if (tp > 20) ln(c, [[180, 288], [340, 288]], "#ff6b3d", 7);
      T(c, `물 100 g · ${tp} °C`, 260, 18, 17); T(c, `넣은 질산 칼륨: ${g} g`, 260, 90, 15, SUB);
      T(c, g === 0 ? "" : sat ? (extra > 0 ? "포화 용액 (바닥에 녹지 않은 고체가 남음)" : "포화 용액") : "불포화 용액", 260, 46, 15, sat ? RD : BL);
    });
    const say = () => { const sat = g >= S[tp]; info.innerHTML = `<b class="t">${g === 0 ? "질산 칼륨을 넣어 보세요" : sat ? "더 이상 녹지 않아요" : "아직 더 녹을 수 있어요"}</b><p>${sat ? `이 온도에서 녹을 수 있는 양에 <b>한계</b>가 있어요. 용질이 최대로 녹아 있는 용액이 <b>포화 용액</b>이에요. 온도를 높여 보세요.` : "용질이 최대로 녹아 있는 양보다 적게 녹아 있는 용액은 <b>불포화 용액</b>이에요."}</p>${wasSat && !sat ? "<p>온도를 높였더니 남아 있던 고체가 다시 녹았어요. 포화 용액도 온도를 높이면 <b>불포화 용액</b>이 될 수 있어요.</p>" : ""}`; };
    left.append(ctl(btn("질산 칼륨 10 g 넣고 젓기", () => { g += 10; if (g > S[tp]) { wasSat = true; task("sat"); } say(); }, "tg pri"), btn("처음부터", () => { g = 0; tp = 20; wasSat = false; left.querySelectorAll(".controls")[1].querySelectorAll(".tg").forEach((b, k) => b.classList.toggle("on", !k)); say(); })),
      seg([[20, "20 °C"], [40, "40 °C"], [60, "60 °C"], [80, "80 °C"]], 20, v => { tp = v; if (wasSat && g <= S[tp]) task("heat"); say(); }));
    side(box, left, info); say();
  },

  /* 1-3 용해도 곡선 읽기 (그림 1-5). 냉각할 때는 어느 물질이 많이 석출되는지만 비교한다 */
  curve(box, task) {
    const C = [["질산 칼륨", { 0: 13.3, 20: 31.6, 40: 63.9, 60: 110, 80: 169, 100: 246 }, RD], ["염화 나트륨", { 0: 35.7, 20: 36, 40: 36.6, 60: 37.3, 80: 38.4, 100: 39.8 }, BL], ["황산 구리(Ⅱ)", { 0: 14.3, 20: 20.7, 40: 28.5, 60: 40, 80: 55, 100: 75.4 }, "#2a9d8f"], ["붕산", { 0: 2.7, 20: 5, 40: 8.7, 60: 14.8, 80: 23.6, 100: 40.3 }, GOLD]];
    let tp = 60, ans = -1; const info = note(), left = h("div");
    const X = t => 70 + t / 100 * 470, Y = s => 260 - Math.min(160, s) / 160 * 220;
    stage(left, 600, 300, c => {
      axes(c, 70, 260, 470, 220, "온도(°C)", "용해도(g/물 100 g)", 100, 160, [0, 20, 40, 60, 80, 100], [0, 40, 80, 120, 160]);
      C.forEach(([n, tb, col], ci) => { const P = []; for (let t = 0; t <= 100; t += 2) { const s = lerp(tb, t); if (s > 160) break; P.push([X(t), Y(s)]); } ln(c, P, col, 3); const e = P.at(-1); T(c, n, Math.min(560, e[0] + 4), e[1] + [-10, -12, -10, 14][ci], 12, col, e[0] > 500 ? "right" : "left"); });
      ln(c, [[X(tp), 40], [X(tp), 260]], INK, 1.5, [4, 4]); C.forEach(([, tb, col]) => { const s = lerp(tb, tp); if (s <= 160) dot(c, X(tp), Y(s), 5, col, "#fff"); }); T(c, tp + " °C", X(tp) + 6, 50, 13, INK, "left");
    });
    const pick = k => { ans = k; if (k === 0) task("cool"); say(); };
    const say = () => { info.innerHTML = `<b class="t">${tp} °C에서 물 100 g에 녹는 최대량</b><table class="mt">${C.map(([n, tb]) => `<tr><th>${n}</th><td>${lerp(tb, tp).toFixed(1)} g</td></tr>`).join("")}</table><p>용해도 곡선으로 온도에 따른 용해도를 쉽게 비교할 수 있어요. 염화 나트륨은 온도가 달라져도 용해도가 거의 그대로예요.</p>`;
      info.append(h("p", {}, h("b", {}, "각 물질의 포화 용액을 80 °C에서 20 °C로 식힐 때, 고체가 가장 많이 석출되는 물질은?")), ctl(...C.map(([n], k) => bin(n, ans === k, () => pick(k)))));
      if (ans >= 0) info.append(h("p", { class: ans ? "hint" : "" }, ans ? "곡선이 얼마나 가파른지(온도에 따라 용해도가 얼마나 크게 변하는지) 비교해 보세요." : "맞아요. 질산 칼륨은 온도에 따른 용해도 차가 가장 커서 식힐 때 가장 많이 석출돼요."));
    };
    left.append(range("온도 ", 0, 100, 10, tp, " °C", v => { tp = v; if (v === 20) task("t20"); say(); }));
    side(box, left, info); say();
  },

  /* 1-4 오개념 바로잡기: 팔팔 끓는 물이 살살 끓는 물보다 뜨거울까? (불의 세기·물의 양을 바꿔 가열 곡선 비교) */
  flame(box, task) {
    const CL = ["#2265c9", "#e0366b", "#0b8a5c", "#e0a800"]; let amt = 100, fl = 1, t = -1; const runs = []; const info = note(), left = h("div");
    const need = (a, f) => 4 * (a / 100) / f, temp = (a, f, s) => Math.min(100, 20 + 80 * s / need(a, f));
    stage(left, 620, 300, (c, dt, tm) => {
      if (t >= 0) { t += dt * 2.2; runs.at(-1).t = Math.min(10, t); if (t >= 10) { t = -1; const r = runs.at(-1); if (r.f === 1) task("weak"); if (r.f === 2) task("strong"); if (new Set(runs.map(q => q.a)).size === 2) task("amt"); say(); } }
      rr(c, 20, 110, 130, 110, 10, "rgba(140,190,255,.35)", "#8a9ab5", 3); const boiling = t >= 0 && temp(amt, fl, t) >= 100;
      for (let k = 0; k < (boiling ? 6 * fl : 0); k++) dot(c, 35 + (k * 23) % 100, 210 - ((tm * 70 * fl + k * 19) % 90), 2 + fl * 1.5, "#fff");
      for (let k = 0; k < fl * 3; k++) { c.fillStyle = "#ff7b3a"; c.beginPath(); c.moveTo(50 + k * (60 / fl), 250); c.lineTo(58 + k * (60 / fl), 226 - fl * 6); c.lineTo(66 + k * (60 / fl), 250); c.fill(); }
      T(c, `물 ${amt} g`, 85, 90, 15); T(c, fl === 1 ? "약한 불" : "센 불", 85, 270, 14, "#c0501a");
      axes(c, 220, 250, 370, 200, "가열 시간(분)", "온도(°C)", 10, 120, [0, 2, 4, 6, 8, 10], [20, 60, 100]);
      ln(c, [[220, 250 - 100 / 120 * 200], [590, 250 - 100 / 120 * 200]], RD, 1.5, [6, 6]);
      runs.forEach((r, k) => { const P = []; for (let s = 0; s <= r.t; s += .1) P.push([220 + s / 10 * 370, 250 - temp(r.a, r.f, s) / 120 * 200]); ln(c, P, CL[k % 4], 3); if (P.length) T(c, `${r.a} g·${r.f === 1 ? "약" : "센"}`, 222 + (need(r.a, r.f) / 10) * 370 - 30, 250 - 100 / 120 * 200 - 12 - k * 14, 11, CL[k % 4]); });
    });
    const say = () => { info.innerHTML = `<b class="t">불의 세기와 물의 양을 바꿔 끓여 보자</b><p>센 불에서는 더 빨리, 더 세차게(팔팔) 끓지만 <b>끓는 동안의 온도는 똑같이 100 °C</b>예요. 물의 양이 많으면 끓기까지 오래 걸릴 뿐, 끓는 온도는 같아요.</p><p class="hint">끓는 동안에는 가해 준 열이 상태 변화(기화)에 쓰여서 온도가 일정하게 유지돼요. (1 기압)</p>`; };
    left.append(seg([[100, "물 100 g"], [200, "물 200 g"]], 100, v => { amt = v; }), seg([[1, "약한 불"], [2, "센 불"]], 1, v => { fl = v; }), ctl(btn("가열하기", () => { if (t >= 0) return; if (runs.length >= 4) runs.shift(); runs.push({ a: amt, f: fl, t: 0 }); t = 0; }, "tg pri"), btn("그래프 지우기", () => { if (t < 0) runs.length = 0; })));
    side(box, left, info); say();
  },

  /* 1-4 녹는점·끓는점 표(표 1-1)로 여러 온도에서 물질의 상태 알아보기 */
  phase25(box, task) {
    const M = [["질소", -210, -195.8], ["수은", -38.8, 356.6], ["물", 0, 100], ["갈륨", 29.8, 2229], ["팔미트산", 62.5, 324], ["염화 나트륨", 802, 1465], ["텅스텐", 3414, 5555]];
    const TS = [[-200, "−200 °C"], [-50, "−50 °C"], [25, "실온 25 °C"], [37, "체온 37 °C"], [100, "100 °C"], [1000, "1000 °C"]]; let tp = 25; const info = note(), left = h("div");
    const st = (m, x) => x < m[1] ? 0 : x < m[2] ? 1 : 2;
    stage(left, 560, 320, (c, dt, tm) => {
      T(c, `지금 온도: ${tp} °C`, 280, 20, 17, RD);
      ["고체", "액체", "기체"].forEach((n, k) => T(c, n, 260 + k * 110, 50, 14, SUB));
      M.forEach((m, i) => { const y = 82 + i * 34, s = st(m, tp); T(c, m[0], 20, y, 15, INK, "left"); T(c, `녹 ${m[1]} / 끓 ${m[2]}`, 100, y, 11, SUB, "left", 400);
        const x = 260 + s * 110; if (s === 0) rr(c, x - 12, y - 12, 24, 24, 4, "#9aa3b5"); else if (s === 1) { c.fillStyle = "#5aa9e6"; c.beginPath(); c.moveTo(x, y - 13); c.quadraticCurveTo(x + 13, y + 4, x, y + 12); c.quadraticCurveTo(x - 13, y + 4, x, y - 13); c.fill(); } else for (let k = 0; k < 5; k++) dot(c, x + Math.cos(tm * 2 + k * 1.3) * 12, y + Math.sin(tm * 2.3 + k) * 9, 3, "#b7c3d9"); });
    });
    const say = () => { info.innerHTML = `<b class="t">${tp} °C에서의 상태</b><p>온도가 <b>녹는점보다 낮으면 고체</b>, 녹는점과 끓는점 사이면 <b>액체</b>, <b>끓는점보다 높으면 기체</b>예요.</p>${tp === 37 ? "<p>체온(37 °C)은 갈륨의 녹는점(29.8 °C)보다 높아서 손바닥 위의 갈륨이 녹아요.</p>" : ""}<p class="hint">녹는점과 끓는점은 물질마다 달라 물질을 구분하는 데 쓸 수 있어요. (1 기압)</p>`; };
    left.append(seg(TS, 25, v => { tp = v; if (v === 25) task("room"); if (v === 37) task("body"); say(); }));
    side(box, left, info); say(); task("room");
  },

  /* 1-5 그림 1-10: 물에 소금을 녹일수록 소금물의 밀도가 커져 달걀이 떠오른다 (혼합물은 섞인 비율에 따라 특성이 달라진다) */
  eggsalt(box, task) {
    let n = 0, y = 250; const egg = 1.07; const info = note(), left = h("div");
    const d = () => +(1 + n * .02).toFixed(2);
    stage(left, 480, 300, (c, dt) => {
      rr(c, 130, 60, 220, 220, 14, "rgba(255,255,255,.7)", "#8a9ab5", 3); rr(c, 133, 90, 214, 187, 10, `rgba(120,170,255,${.25 + n * .05})`);
      const ty = d() > egg ? 90 + 22 * egg / d() * 1.2 : 247; y += (ty - y) * Math.min(1, dt * 2);
      c.fillStyle = "#f6e6c8"; c.beginPath(); c.ellipse(240, y, 22, 28, 0, 0, 7); c.fill(); c.strokeStyle = "#b9a37a"; c.lineWidth = 2; c.stroke();
      T(c, n ? `소금 ${n} 숟가락 녹임 · 밀도 약 ${d().toFixed(2)} g/mL` : "물 · 밀도 약 1.00 g/mL", 240, 36, 15);
    });
    const say = () => { const f = d() > egg; info.innerHTML = `<b class="t">${f ? "달걀이 떠올랐어요!" : n ? "아직 가라앉아 있어요" : "물에 넣은 달걀은 가라앉아요"}</b><p>${f ? "녹인 소금이 많아질수록 소금물의 <b>밀도가 커져서</b> 달걀(밀도 약 1.07 g/cm³)보다 커지면 달걀이 떠요." : "물에 소금을 조금씩 녹여 보세요."}</p><p class="hint">순물질인 물의 밀도는 일정하지만, 혼합물인 소금물은 섞인 소금의 <b>비율</b>에 따라 밀도가 달라져요.</p>`; };
    left.append(ctl(btn("소금 한 숟가락 녹이기", () => { if (n < 8) n++; task("add"); if (d() > egg) task("float"); say(); }, "tg pri"), btn("처음부터", () => { n = 0; say(); })));
    side(box, left, info); say();
  },

  /* 1-6 해 보기: 물과 에탄올 혼합물을 가열한 그래프 해석 (끓는점 차를 이용한 분리) */
  distill(box, task) {
    let t = 0, run = false; const ans = {}; const info = note(), left = h("div");
    const temp = s => s < 2 ? 20 + 58 * s / 2 : s < 5 ? 78 + 6 * (s - 2) / 3 : s < 6.5 ? 84 + 16 * (s - 5) / 1.5 : 100;
    const K = [["㉠", 2], ["㉡", 5], ["㉢", 6.5], ["㉣", 9.5]];
    stage(left, 620, 300, (c, dt) => {
      if (run) { t = Math.min(10, t + dt * 1.6); if (t >= 10) { run = false; task("run"); say(); } }
      axes(c, 60, 250, 360, 200, "가열 시간", "온도(°C)", 10, 120, [], [20, 60, 78, 100]);
      const P = []; for (let s = 0; s <= t; s += .05) P.push([60 + s / 10 * 360, 250 - temp(s) / 120 * 200]); if (P.length > 1) ln(c, P, RD, 3);
      K.forEach(([n, s]) => { if (t >= s) { const x = 60 + s / 10 * 360, y = 250 - temp(s) / 120 * 200; dot(c, x, y, 5, INK); T(c, n, x, y - 16, 15); } });
      /* 모인 액체 */ const e = Math.min(1, Math.max(0, (t - 2) / 3)), w = Math.min(1, Math.max(0, (t - 6.5) / 3)); rr(c, 500, 70, 60, 180, 10, "rgba(255,255,255,.7)", "#8a9ab5", 3);
      rr(c, 503, 247 - e * 70, 54, e * 70, 4, "rgba(255,170,90,.55)"); rr(c, 503, 247 - e * 70 - w * 80, 54, w * 80, 4, "rgba(120,170,255,.55)");
      T(c, "모인 액체", 530, 56, 13, SUB); if (e > .3) T(c, "주로 에탄올", 530, 247 - e * 35, 11, "#a0521a"); if (w > .3) T(c, "주로 물", 530, 247 - e * 70 - w * 40, 11, BL);
    });
    const pick = (k, v) => { ans[k] = v; if (ans.a === "에탄올" && ans.b === "물") task("ans"); say(); };
    const say = () => { info.innerHTML = `<b class="t">물 + 에탄올 혼합물 50 mL 가열</b><p>${t >= 10 ? "끓는점이 낮은 <b>에탄올이 먼저</b> 기화해 나오고, 끓는점이 높은 <b>물이 나중에</b> 기화해요. 기화한 물질을 찬물 속 시험관에서 다시 액화시켜 모으면 분리할 수 있어요." : "‘가열하기’를 눌러 그래프를 그려 보세요. 에탄올의 끓는점은 78 °C, 물은 100 °C예요."}</p>`;
      if (t >= 10) { [["a", "㉠~㉡ 구간에서 주로 기화하는 물질"], ["b", "㉢~㉣ 구간에서 주로 기화하는 물질"]].forEach(([k, q]) => info.append(h("p", {}, h("b", {}, q)), ctl(...["에탄올", "물"].map(v => bin(v, ans[k] === v, () => pick(k, v)))))); if (ans.a && ans.b) info.append(h("p", { class: ans.a === "에탄올" && ans.b === "물" ? "" : "hint" }, ans.a === "에탄올" && ans.b === "물" ? "맞아요. 두 물질이 섞여 있어서 그래프가 순물질처럼 뚜렷하게 평평하지 않고, 처음 모은 액체에도 물이 조금 섞여 있어요. 한 번 가열해서는 완전히 분리하기 어려워요." : "끓는점이 낮은 물질이 먼저 기화해요.")); }
    };
    left.append(ctl(btn("가열하기", () => { t = 0; run = true; say(); }, "tg pri")));
    side(box, left, info); say();
  },

  /* 1-6 그림 1-16: 원유의 분리 (증류탑) — 끓는점이 다른 물질이 각 층에서 분리된다 */
  tower(box, task) {
    const Lr = [["액화 석유 가스(LPG)", "-42~1 °C", "#cfe3ff"], ["휘발유, 나프타", "30~120 °C", "#ffe9a8"], ["등유, 제트 연료", "150~280 °C", "#ffd08a"], ["경유", "230~350 °C", "#f6b26b"], ["중유, 아스팔트", "300 °C 이상", "#8a6a4a"]];
    let t = -1, done = false, ans = -1; const info = note(), left = h("div");
    stage(left, 560, 320, (c, dt, tm) => {
      if (t >= 0) { t += dt; if (t > 3 && !done) { done = true; task("run"); say(); } }
      rr(c, 170, 20, 120, 290, 30, "#eef0f6", "#8a8fa3", 3);
      Lr.forEach(([n, r, col], k) => { const y = 50 + k * 56; ln(c, [[175, y + 20], [285, y + 20]], "#b8bccb", 2); const f = done || (t >= 0 && t > (4 - k) * .5); if (f) { rr(c, 290, y + 6, 40, 20, 6, col); arrow(c, 292, y + 16, 330, y + 16, "#8a8fa3", 2); } T(c, n, 340, y + 10, 13, INK, "left"); T(c, r, 340, y + 28, 11, SUB, "left", 400); });
      rr(c, 40, 260, 100, 40, 10, "#3a3a3a"); T(c, "가열한 원유", 90, 280, 12, "#fff"); if (t >= 0) { arrow(c, 140, 285, 172, 285, "#8a8fa3", 4); for (let k = 0; k < 8; k++) dot(c, 195 + (k * 13) % 70, 300 - ((tm * 80 + k * 37) % 260), 3, "rgba(160,160,180,.7)"); }
      T(c, "위로 갈수록 온도가 낮아요", 230, 12, 11, SUB, "center", 400);
    });
    const pick = k => { ans = k; if (k === 2) task("first"); say(); };
    const say = () => { info.innerHTML = `<b class="t">${done ? "원유가 여러 층에서 나뉘었어요" : "원유를 증류탑에 넣어 보세요"}</b><p>원유는 끓는점이 다른 여러 물질이 섞인 혼합물이에요. 가열한 원유 증기가 위로 올라가며 식어서, <b>끓는점이 높은 물질은 아래층</b>에서, <b>끓는점이 낮은 물질은 위층</b>에서 액화해 분리돼요.</p><p class="hint">각 층에서 얻은 휘발유, 등유 등도 여러 물질이 섞인 <b>혼합물</b>이에요.</p>`;
      if (done) { info.append(h("p", {}, h("b", {}, "휘발유, 등유, 경유 중 가장 먼저(가장 아래층에서) 액화하는 물질은?")), ctl(...["휘발유", "등유", "경유"].map((n, k) => bin(n, ans === k, () => pick(k))))); if (ans >= 0) info.append(h("p", { class: ans === 2 ? "" : "hint" }, ans === 2 ? "맞아요. 경유는 셋 중 끓는점이 가장 높아서 증기가 올라가다 가장 먼저 액화해요." : "끓는점이 높은 물질이 먼저 액화해요.")); }
    };
    left.append(ctl(btn("가열한 원유 넣기", () => { if (t < 0) t = 0; }, "tg pri")));
    side(box, left, info); say();
  },

  /* 1-7 다르게 해 보기: 철가루, 플라스틱 조각, 염화 나트륨, 붕산 혼합물 분리하기 */
  mix4(box, task) {
    const TO = [["자석 대기", "fe"], ["물에 넣고 뜬 것 건지기", "pl"], ["뜨거운 물에 모두 녹인 뒤 식혀서 거르기", "bo"], ["거른 용액을 가열해 물 증발시키기", "na"]];
    const NM = { fe: "철가루", pl: "플라스틱 조각", bo: "붕산", na: "염화 나트륨" }; let got = [], msg = ""; const info = note(), left = h("div");
    stage(left, 600, 280, (c, dt, tm) => {
      rr(c, 20, 60, 260, 190, 16, got.includes("pl") ? "rgba(120,170,255,.25)" : "#f6f2ea", "#b8b2a2", 3); T(c, got.includes("pl") ? "남은 혼합물 (물에 넣음)" : "섞여 있는 혼합물", 150, 44, 14, SUB);
      for (let k = 0; k < 36; k++) { const x = 40 + (k * 53) % 220, y = 80 + (k * 37) % 150, ty = k % 4; const kind = ["fe", "pl", "na", "bo"][ty]; if (got.includes(kind)) continue;
        if (got.includes("pl") && (kind === "na" || kind === "bo")) continue;
        if (kind === "fe") dot(c, x, y, 3, "#555"); if (kind === "pl") rr(c, x - 6, y - 4, 12, 8, 2, "#ff7aa2"); if (kind === "na") rr(c, x - 4, y - 4, 8, 8, 1, "#fff", "#aab", 1); if (kind === "bo") { c.fillStyle = "#f3f3e0"; c.beginPath(); c.moveTo(x - 7, y + 3); c.lineTo(x, y - 5); c.lineTo(x + 7, y + 3); c.fill(); c.strokeStyle = "#bbb"; c.lineWidth = 1; c.stroke(); } }
      ["fe", "pl", "bo", "na"].forEach((k, i) => { const x = 330 + (i % 2) * 135, y = 70 + Math.floor(i / 2) * 105; rr(c, x, y, 120, 80, 12, got.includes(k) ? "#eafaf0" : "#f6f4ff", got.includes(k) ? OK : "#dad7ea", 2); T(c, NM[k], x + 60, y + 18, 14, got.includes(k) ? OK : SUB); if (got.includes(k)) T(c, "분리 완료 ✔", x + 60, y + 50, 13, OK); });
    });
    const use = k => { if (got.includes(k)) { msg = `${NM[k]}은(는) 이미 분리했어요.`; }
      else if (k === "bo" && !got.includes("pl")) msg = "아직 물에 넣지 않았어요. 먼저 물에 넣어 녹는 물질과 녹지 않는 물질을 나눠 보세요.";
      else if (k === "na" && !got.includes("bo")) msg = "지금 물을 증발시키면 염화 나트륨과 붕산이 함께 남아요. 먼저 용해도 차를 이용해 붕산을 분리해요.";
      else { got.push(k); msg = { fe: "철가루는 자석에 붙어요.", pl: "플라스틱 조각은 물보다 밀도가 작아 물 위에 떠요. 염화 나트륨과 붕산은 물에 녹아요.", bo: "붕산은 온도에 따른 용해도 차가 커서 식힐 때 석출돼요. 염화 나트륨은 용해도가 거의 변하지 않아 녹아 있어요.", na: "물을 증발시키면 녹아 있던 염화 나트륨이 남아요." }[k]; if (k === "fe") task("fe"); if (got.length === 4) task("all"); }
      say(); };
    const say = () => { info.innerHTML = `<b class="t">${got.length === 4 ? "네 가지 물질을 모두 분리했어요!" : "어떤 방법으로 분리할까?"}</b><p>${msg || "철가루, 플라스틱 조각, 염화 나트륨, 붕산이 섞여 있어요. 각 물질의 특성(자성, 밀도, 용해도)을 생각해 방법을 골라 보세요."}</p>${got.length === 4 ? "<p class=\"hint\">이렇게 분리한 물질도 다른 물질이 조금 섞여 있을 수 있어요. 순수한 물질을 얻으려면 분리를 여러 번 되풀이해요.</p>" : ""}`; };
    left.append(ctl(...TO.map(([n, k]) => btn(n, () => use(k)))), ctl(btn("처음부터", () => { got = []; msg = ""; say(); })));
    side(box, left, info); say();
  }
};
