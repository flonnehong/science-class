/* 7단원 움직이는 모형. 각 함수는 요소 안에 모형을 만들고, task(이름)을 부르면 활동 하나를 해낸 것으로 친다 */
import { h } from "./fb.js";
const P = "#e0366b", N = "#2265c9", INK = "#232046";
/* ph: 휴대폰 배치(html.sc-phone)에서 보일 부분들 { v: [[x, y, 너비, 높이], …], bg }. 부분마다 화면 너비에 맞춰 키우고 위아래로 쌓는다.
   ph 가 없으면 그림 전체를 화면 너비에 맞추고 글자는 autoText 가 키워서 서로 비켜 놓는다(ph.auto 를 주면 v 와 함께 쓴다).
   그릴 때 c.ph 는 휴대폰인지, c.vi 는 몇 번째 부분인지(컴퓨터는 undefined), c.tz 는 글자의 가장 작은 크기 */
function stage(box, W, H, draw, ph) {
  const cv = h("canvas", { class: "simcv" }), d = Math.min(devicePixelRatio || 1, 2), c = cv.getContext("2d"), BW = 360; let on = null, V = [];
  const size = p => { on = p; let y = 0; sv = p ? views() : null; V = p ? sv.map(([vx, vy, w, hh]) => { const k = BW / w, o = { vx, vy, w, hh, k, y }; y += hh * k + 6; return o; }) : []; const w = p ? BW : W, hh = p ? y - 6 : H, r = p ? Math.max(d, 2) : d; cv.width = Math.round(w * r); cv.height = Math.round(hh * r); cv.style.aspectRatio = w + "/" + hh; c.ph = p; c.vi = c.tz = undefined; };
  let sv = null; const views = () => typeof ph.v === "function" ? ph.v() : ph.v; const auto = !ph || !!ph.auto; if (!ph) ph = { v: [[0, 0, W, H]] };
  size(document.documentElement.classList.contains("sc-phone")); box.append(cv);
  let last = performance.now();
  (function loop(t) {
    const dt = Math.min(.05, Math.max(0, (t - last) / 1000)); last = t;
    if (cv.getClientRects().length) {
      const p = document.documentElement.classList.contains("sc-phone") && cv.clientWidth < 520; if (p !== on || (p && views() !== sv)) size(p);
      if (!on) { c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); draw(c, dt, t / 1000); }
      else { const r = cv.width / BW; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); V.forEach((v, n) => { const q = v.k * r; c.save(); c.setTransform(q, 0, 0, q, -v.vx * q, v.y * r - v.vy * q); c.beginPath(); c.rect(v.vx, v.vy, v.w, v.hh); c.clip(); if (ph.bg) { c.fillStyle = ph.bg; c.fillRect(v.vx, v.vy, v.w, v.hh); } c.vi = n; c.tz = (auto ? 13 : 14) / (v.k * cv.clientWidth / BW); c.lab = auto ? [] : null; c.m0 = auto && c.getTransform(); draw(c, n ? 0 : dt, t / 1000); if (auto) autoText(c, v); c.restore(); }); }
    }
    requestAnimationFrame(loop);
  })(last);
  return { cv, get ph() { return on; }, at(e) { const r = cv.getBoundingClientRect(); if (!on) return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; const x = (e.clientX - r.left) * BW / r.width, y = (e.clientY - r.top) * BW / r.width, v = V.filter(v => y >= v.y - 3).pop() || V[0]; return { x: v.vx + x / v.k, y: v.vy + (y - v.y) / v.k }; } };
}
/* 휴대폰: 모아 둔 글자를 읽을 수 있는 크기로 키우고, 그림 밖으로 나가거나 서로 겹치면 조금씩 비켜 놓은 뒤 맨 위에 그린다 */
const PIC = /^[^\p{L}\p{N}(]*$/u, wid = new Map();
const width = (c, s, z, w) => { const k = w + s; let v = wid.get(k); if (v === undefined) { c.font = `${w} 100px "Noto Sans KR",sans-serif`; v = c.measureText(s).width / 100; if (document.fonts && document.fonts.status === "loaded") { if (wid.size > 3000) wid.clear(); wid.set(k, v); } } return v * z; };
function autoText(c, v) {
  const L = c.lab.filter(a => a.x >= v.vx && a.x <= v.vx + v.w && a.y >= v.vy && a.y <= v.vy + v.hh), X0 = v.vx + 5, X1 = v.vx + v.w - 5, Y0 = v.vy + 1, Y1 = v.vy + v.hh - 1, G = c.tz * .12; c.lab = null;
  const edge = a => { if (a.free) return; a.x = Math.max(X0 + a.w / 2, Math.min(X1 - a.w / 2, a.x)); a.y = Math.max(Y0 + a.h / 2, Math.min(Y1 - a.h / 2, a.y)); };
  const set = a => { a.ls = [a.s]; a.w = width(c, a.s, a.z, a.wt); if (a.w > X1 - X0 && a.s.includes(" ")) { const p = a.s.split(" "); let b = null; for (let i = 1; i < p.length; i++) { const l = [p.slice(0, i).join(" "), p.slice(i).join(" ")], m = Math.max(...l.map(q => width(c, q, a.z, a.wt))); if (!b || m < b.m) b = { l, m }; } a.ls = b.l; a.w = b.m; } if (a.w > X1 - X0) { a.z *= (X1 - X0) / a.w; a.w = X1 - X0; } a.h = a.z * 1.12 * a.ls.length; };
  L.forEach(a => { const w0 = width(c, a.s, a.z0, a.wt); a.x += a.al === "left" ? w0 / 2 : a.al === "right" ? -w0 / 2 : 0; a.r0 = [a.x, a.y, w0, a.z0]; a.free = a.x < v.vx || a.x > v.vx + v.w || a.y < v.vy || a.y > v.vy + v.hh; const ax = a.x; set(a); if (a.al === "left") a.x = ax - w0 / 2 + a.w / 2; if (a.al === "right") a.x = ax + w0 / 2 - a.w / 2; a.fix = [...a.s].length < 2; edge(a); a.ox = a.x; a.oy = a.y; });
  const hit = (a, b) => { const px = (a.w + b.w) / 2 + G - Math.abs(a.x - b.x), py = (a.h + b.h) / 2 - Math.abs(a.y - b.y); return px > .01 && py > .01 ? [px, py] : null; };
  const was = (a, b) => Math.abs(a.r0[0] - b.r0[0]) < (a.r0[2] + b.r0[2]) / 2 - 1 && Math.abs(a.r0[1] - b.r0[1]) < (a.r0[3] + b.r0[3]) * .42; // 처음부터 겹치게 그린 것
  const pairs = []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (!was(L[i], L[j]) && !(L[i].fix && L[j].fix)) pairs.push([L[i], L[j]]);
  for (let round = 0; round < 3; round++) {
    let any = false;
    for (let n = 0; n < 14; n++) { any = false; for (const [a, b] of pairs) { const o = hit(a, b); if (!o) continue; any = true; const ma = a.fix ? 0 : b.fix ? 1 : .5, mb = 1 - ma; if (o[1] * 1.1 < o[0]) { const s = (a.oy - b.oy || a.y - b.y || -1) < 0 ? -1 : 1; a.y += s * o[1] * ma; b.y -= s * o[1] * mb; } else { const s = a.x < b.x ? -1 : 1; a.x += s * o[0] * ma; b.x -= s * o[0] * mb; } edge(a); edge(b); } if (!any) break; }
    if (!any) break;
    if (round < 2) for (const [a, b] of pairs) if (hit(a, b)) [a, b].forEach(q => { if (!q.cut && q.z > c.tz * .85) { q.cut = 1; q.z = Math.max(c.tz * .85, q.z0 * .9); set(q); } });
  }
  c.canvas.__bad = pairs.filter(([a, b]) => { const o = hit(a, b); return o && o[0] > a.h * .15 && o[1] > a.h * .2; }).map(([a, b]) => a.s + " × " + b.s).concat(L.filter(a => Math.hypot(a.x - a.ox, a.y - a.oy) > c.tz * 1.5).map(a => "↔ " + a.s));
  c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
  /* 어두운 글자에는 옅은 테두리를 둘러 선·무늬 위에서도 읽히게 한다 */
  const dark = s => { let m = /^#([0-9a-f]{6})$/i.exec(s); m = m ? m[1] : (m = /^#([0-9a-f]{3})$/i.exec(s)) ? [...m[1]].map(x => x + x).join("") : ""; if (!m) return false; const n = parseInt(m, 16); return .3 * (n >> 16) + .59 * (n >> 8 & 255) + .11 * (n & 255) < 150; };
  L.forEach(a => { c.globalAlpha = a.ga; c.fillStyle = a.col; c.font = `${a.wt} ${a.z}px "Noto Sans KR",sans-serif`; a.ls.forEach((q, i) => { const y = a.y + (i - (a.ls.length - 1) / 2) * a.z * 1.12; if (!a.fix && dark(a.col)) { c.strokeStyle = "rgba(255,254,248,.72)"; c.lineWidth = a.z * .2; c.strokeText(q, a.x, y); } c.fillText(q, a.x, y); }); });
}
const T = (c, s, x, y, z = 18, col = INK, al = "center", w = 700) => {
  if (c.lab && !PIC.test(s = String(s))) { const m = c.getTransform(), o = c.m0; if (m.b === 0 && Math.abs(m.a / o.a - 1) < .001 && m.d === o.d) { c.lab.push({ s, x: x + (m.e - o.e) / o.a, y: y + (m.f - o.f) / o.d, z: Math.max(z, c.tz), z0: z, col, al, wt: w, ga: c.globalAlpha }); return; } }
  if (c.m0 && PIC.test(s)) { c.fillStyle = col; c.font = `${w} ${z}px "Noto Sans KR",sans-serif`; c.textAlign = al; c.textBaseline = "middle"; c.fillText(s, x, y); return; }
  c.fillStyle = col; if (c.tz) z = Math.max(z, c.tz); else if (c.canvas.clientWidth && c.canvas.clientWidth < 430) z *= 1.25; c.font = `${w} ${z}px "Noto Sans KR",sans-serif`; c.textAlign = al; c.textBaseline = "middle"; c.fillText(s, x, y); };
const rr = (c, x, y, w, hh, r, f, s, lw = 3) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, hh, r) : c.rect(x, y, w, hh); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
const ball = (c, x, y, r, sign) => { c.fillStyle = sign > 0 ? P : N; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = Math.max(1.5, r / 5); c.beginPath(); c.moveTo(x - r * .5, y); c.lineTo(x + r * .5, y); if (sign > 0) { c.moveTo(x, y - r * .5); c.lineTo(x, y + r * .5); } c.stroke(); };
const ln = (c, pts, col, w = 4, dash) => { c.save(); c.strokeStyle = col; c.lineWidth = w; c.lineJoin = "round"; c.lineCap = "round"; c.setLineDash(dash || []); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.restore(); };
const arrow = (c, x1, y1, x2, y2, col, w = 5) => { const a = Math.atan2(y2 - y1, x2 - x1); ln(c, [[x1, y1], [x2, y2]], col, w); c.fillStyle = col; c.beginPath(); c.moveTo(x2 + Math.cos(a) * 8, y2 + Math.sin(a) * 8); c.lineTo(x2 - Math.cos(a - .5) * 14, y2 - Math.sin(a - .5) * 14); c.lineTo(x2 - Math.cos(a + .5) * 14, y2 - Math.sin(a + .5) * 14); c.fill(); };
const seg = (list, on, f) => { const bs = list.map(([v, t]) => h("button", { type: "button", class: "tg" + (v === on ? " on" : ""), onclick: e => { bs.forEach(b => b.classList.toggle("on", b === e.currentTarget)); f(v); } }, t)); return h("div", { class: "controls" }, bs); };
const range = (lab, min, max, step, val, unit, f) => { const o = h("b", {}, val + unit); return h("label", { class: "rg" }, lab, h("input", { type: "range", min, max, step, value: val, oninput: e => { o.textContent = e.target.value + unit; f(+e.target.value); } }), o); };
const battery = (c, x, y, flip) => { rr(c, x - 60, y - 22, 120, 44, 8, "#ffd23f", INK); rr(c, flip ? x - 72 : x + 60, y - 10, 12, 20, 3, INK); T(c, "＋", flip ? x - 40 : x + 40, y, 24); T(c, "－", flip ? x + 40 : x - 40, y, 24); };
const bulb = (c, x, y, b, dead) => { if (b > 0) { const R = 34 + 46 * Math.min(1.4, b), g = c.createRadialGradient(x, y, 4, x, y, R); g.addColorStop(0, `rgba(255,214,60,${Math.min(.95, .25 + b * .7)})`); g.addColorStop(1, "rgba(255,214,60,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); } c.beginPath(); c.arc(x, y, 24, 0, 7); c.fillStyle = dead ? "#eee" : b > 0 ? "#fff3b0" : "#fff"; c.fill(); c.strokeStyle = dead ? "#b9b6cf" : INK; c.lineWidth = 4; c.setLineDash(dead ? [5, 5] : []); c.stroke(); c.setLineDash([]); ln(c, [[x - 12, y - 12], [x + 12, y + 12]], dead ? "#b9b6cf" : INK, 3); ln(c, [[x - 12, y + 12], [x + 12, y - 12]], dead ? "#b9b6cf" : INK, 3); };

export const SIMS = {
  /* 1차시: 마찰할 때 전자의 이동 */
  rub(box, task) {
    let n = 0, drag = null, moved = 0, mode = "rub", pos = 1; const anim = [];
    const info = h("p", { class: "out" }), s = stage(box, 720, 300, (c, dt) => {
      if (mode === "rub") {
        T(c, "털가죽", 190, 26); T(c, "고무풍선", 530, 26);
        rr(c, 70, 50, 240, 190, 40, "#e8c39a", "#8a5a2c"); c.beginPath(); c.ellipse(530, 145, 110, 98, 0, 0, 7); c.fillStyle = "#ffb3c7"; c.fill(); c.strokeStyle = "#c2416b"; c.lineWidth = 3; c.stroke();
        const put = (x0, e) => { for (let i = 0; i < 8; i++) ball(c, x0 + (i % 4) * 46, 88 + (i >> 2) * 58, 13, 1); for (let i = 0; i < e; i++) ball(c, x0 - 12 + (i % 5) * 40, 116 + Math.floor(i / 5) * 52, 10, -1); };
        put(120, 8 - n - anim.length); put(460, 8 + n);
        for (let i = anim.length - 1; i >= 0; i--) { anim[i] += dt * 1.6; ball(c, 290 + 170 * anim[i], 150 - Math.sin(anim[i] * 3.14) * 40, 10, -1); if (anim[i] >= 1) { anim.splice(i, 1); n++; upd(); } }
        T(c, "↔ 이곳을 좌우로 문질러요 ↔", 360, 276, 18, "#58547a");
      } else {
        const same = mode === "bb", d = same ? 1 : -1; pos += ((same ? 1.5 : .55) - pos) * dt * 1.5; const x = 360, g = 110 * pos;
        ln(c, [[x - 90, 10], [x - g, 120]], "#8a86a8", 2); ln(c, [[x + 90, 10], [x + g, 120]], "#8a86a8", 2);
        const b = (cx, t, neg) => { c.beginPath(); c.ellipse(cx, 165, 62, 56, 0, 0, 7); c.fillStyle = neg ? "#ffb3c7" : "#e8c39a"; c.fill(); for (let i = 0; i < 4; i++) ball(c, cx - 30 + i * 20, 165 + (i % 2 ? 14 : -14), 10, neg ? -1 : 1); T(c, t, cx, 246, 17); };
        b(x - g, "풍선 (−)", true); b(x + g, same ? "풍선 (−)" : "털가죽 (＋)", same);
        arrow(c, x - g - d * 70, 165, x - g - d * 110, 165, "#119c4a"); arrow(c, x + g + d * 70, 165, x + g + d * 110, 165, "#119c4a");
        T(c, same ? "서로 밀어 내는 전기력" : "서로 끌어당기는 전기력", 360, 285, 20, "#0b6b33");
      }
    });
    const upd = () => { const e = 8 - n, q = 8 + n; info.innerHTML = `털가죽: 원자핵 (＋) 8개, 전자 ${e}개 → <b>${e === 8 ? "전기를 띠지 않음" : "(＋)전하를 띤다"}</b> · 풍선: 원자핵 (＋) 8개, 전자 ${q}개 → <b>${q === 8 ? "전기를 띠지 않음" : "(−)전하를 띤다"}</b>`; };
    const rubIt = () => { if (n + anim.length < 4) anim.push(0); if (n + anim.length >= 4) task("rub"); };
    s.cv.style.touchAction = "pan-y";
    s.cv.addEventListener("pointerdown", e => { drag = s.at(e).x; s.cv.setPointerCapture && s.cv.setPointerCapture(e.pointerId); });
    s.cv.addEventListener("pointermove", e => { if (drag === null || mode !== "rub") return; const x = s.at(e).x; moved += Math.abs(x - drag); drag = x; if (moved > 150) { moved = 0; rubIt(); } });
    ["pointerup", "pointercancel"].forEach(v => s.cv.addEventListener(v, () => { drag = null; }));
    box.append(h("div", { class: "controls" }, h("button", { type: "button", class: "tg", onclick: rubIt }, "문지르기")), seg([["rub", "마찰하는 중"], ["bb", "풍선과 풍선"], ["bf", "풍선과 털가죽"]], "rub", v => { mode = v; pos = v === "bb" ? .7 : 1.4; if (v !== "rub") task(v); }), info); upd();
  },
  /* 3차시: 전류와 전자의 이동 */
  flow(box, task) {
    let on = false, flip = false, off = 0, ph = 0; const path = [[150, 70], [570, 70], [570, 240], [150, 240]], len = [420, 170, 420, 170], tot = 1180;
    const pt = s => { s = ((s % tot) + tot) % tot; let i = 0; while (s > len[i]) { s -= len[i]; i++; } const a = path[i], b = path[(i + 1) % 4], f = s / len[i]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
    stage(box, 720, 310, (c, dt, t) => {
      const e = flip ? -1 : 1; if (on) off += dt * 70 * e; ph = t; // 전지 (＋)극이 오른쪽: 전자는 (−)극(왼쪽)에서 나와 시계 방향(위쪽은 →)
      ln(c, [...path, path[0]], "#b8bccb", 16); if (!on) { ln(c, [[320, 70], [400, 70]], "#fffdf5", 20); ln(c, [[320, 70], [388, 34]], INK, 6); } else ln(c, [[320, 70], [400, 70]], INK, 6);
      for (let i = 0; i < 26; i++) { const j = on ? 0 : Math.sin(ph * 4 + i * 2) * 5; const [x, y] = pt(i * tot / 26 + off + j); if (!on && x > 318 && x < 402 && y < 80) continue; ball(c, x, y + Math.cos(ph * 5 + i) * 2, 8, -1); }
      battery(c, 360, 240, flip); bulb(c, 570, 155, on ? 1 : 0); T(c, "스위치", 360, 104, 16, "#58547a"); T(c, "전구", 636, 155, 17);
      if (on) { const dirE = flip ? -1 : 1; arrow(c, 250 - dirE * 40 + 0, 34, 250 + dirE * 40, 34, N); T(c, "전자의 이동", 120, 34, 17, N); arrow(c, 500 + dirE * 40, 34, 500 - dirE * 40, 34, "#d93a47"); T(c, "전류의 방향", 638, 34, 17, "#d93a47"); }
      T(c, on ? "전자들이 한 방향으로 이동해요" : "전자가 제자리에서 움직이지만 한쪽으로 흐르지는 않아요", 360, 294, 17, "#58547a");
    });
    box.append(seg([[false, "스위치 열기"], [true, "스위치 닫기"]], false, v => { on = v; if (v) task("on"); }), seg([[false, "전지 그대로"], [true, "전지 뒤집기"]], false, v => { flip = v; if (v && on) task("flip"); }));
  },
  /* 4차시: 저항·전압과 전류 측정. 전압은 체크 상자로 골라 걸고, 고르면 바로 표와 그래프에 기록된다 */
  measure(box, task) {
    let V = 0, R = 15; const rec = {}; let off = 0; const I = () => V / R;
    const left = h("div"), right = h("div"); box.append(h("div", { class: "side" }, left, right));
    stage(left, 720, 240, (c, dt) => {
      off += dt * I() * 500; ln(c, [[110, 60], [610, 60], [610, 190], [110, 190], [110, 60]], "#b8bccb", 10);
      const w = R === 15 ? 120 : 240; for (let x = 0, y = 0; x < w; x += 10, y++) ln(c, [[360 - w / 2 + x, 60 + (y % 2 ? 12 : -12)], [360 - w / 2 + x + 10, 60 + (y % 2 ? -12 : 12)]], "#c2416b", 5); T(c, R === 15 ? "짧은 니크롬선" : "긴 니크롬선", 360, 24, 20);
      rr(c, 285, 165, 150, 50, 10, "#ffd23f", INK); T(c, `전원 ${V.toFixed(1)} V`, 360, 190, 22);
      rr(c, 545, 98, 140, 58, 10, "#dff6ff", INK); T(c, Math.round(I() * 1000) + " mA", 615, 120, 24); T(c, "전류계", 615, 145, 15);
      if (V) for (let i = 0; i < 14; i++) { const x = 110 + ((i * 36 + off) % 500); if (Math.abs(x - 360) > w / 2 + 6) ball(c, x, 60, 6, -1); }
      if (!V) T(c, "아래에서 전압을 체크해 보세요", 360, 128, 18, "#58547a");
    });
    const tb = h("table", { class: "mt" }), gv = h("canvas", { class: "simg" }), g = gv.getContext("2d"); gv.width = 640; gv.height = 380;
    const vs = [1.5, 3, 4.5, 6], chk = h("div", { class: "vchk", role: "group", "aria-label": "전압 고르기" });
    const boxes = vs.map(v => { const inp = h("input", { type: "checkbox", onchange: () => { const k = R + "_" + v; if (inp.checked) { V = v; rec[k] = Math.round(v / R * 1000); } else { delete rec[k]; const left_ = vs.filter(x => rec[R + "_" + x] !== undefined); V = left_.length ? left_[left_.length - 1] : 0; } sync(); draw(); if (rec["15_1.5"] && rec["30_1.5"]) task("r"); if (vs.every(x => rec["30_" + x])) task("v"); } }), lab = h("label", {}, inp, v + " V"); lab.inp = inp; chk.append(lab); return lab; });
    const sync = () => boxes.forEach((l, i) => { l.inp.checked = rec[R + "_" + vs[i]] !== undefined; l.classList.toggle("on", l.inp.checked); });
    const draw = () => {
      const all = [0, ...vs]; tb.innerHTML = `<tr><th>전압(V)</th>${all.map(v => `<th>${v}</th>`).join("")}</tr>` + [[15, "짧은 것(mA)"], [30, "긴 것(mA)"]].map(([r, t]) => `<tr><th>${t}</th>${all.map(v => `<td>${v === 0 ? 0 : rec[r + "_" + v] ?? ""}</td>`).join("")}</tr>`).join("");
      g.clearRect(0, 0, 640, 380); const X = v => 80 + v / 6 * 530, Y = a => 320 - a / 400 * 290; for (let i = 0; i <= 4; i++) { ln(g, [[80, Y(i * 100)], [610, Y(i * 100)]], "#e4e2f0", 2); T(g, String(i * 100), 70, Y(i * 100), 22, INK, "right", 400); T(g, String(i * 1.5), X(i * 1.5), 344, 22, INK, "center", 400); } ln(g, [[80, 22], [80, 320], [610, 320]], INK, 3); T(g, "전압(V)", 345, 370, 22); T(g, "전류(mA)", 110, 10, 22);
      [[15, "#d93a47"], [30, "#2265c9"]].forEach(([r, col]) => { const p = all.filter(v => v === 0 || rec[r + "_" + v] !== undefined).map(v => [X(v), Y(v / r * 1000)]); if (p.length > 1) ln(g, p, col, 4); p.forEach(q => { g.fillStyle = col; g.beginPath(); g.arc(q[0], q[1], 8, 0, 7); g.fill(); }); });
      T(g, "● 짧은 것", 470, 40, 20, "#d93a47"); T(g, "● 긴 것", 570, 40, 20, "#2265c9");
    };
    left.append(seg([[15, "짧은 니크롬선"], [30, "긴 니크롬선"]], 15, v => { R = v; const on = vs.filter(x => rec[R + "_" + x] !== undefined); V = on.length ? on[on.length - 1] : 0; sync(); }), h("div", { class: "controls" }, h("b", {}, "전압 고르기"), chk), h("p", { class: "hint" }, "체크하면 그 전압을 걸고 전류를 재어 표와 그래프에 적어요. 체크를 풀면 지워져요."));
    right.append(tb, gv); draw();
  },
  /* 5차시: 옴의 법칙 */
  ohm(box, task) {
    let V = 3, R = 10, off = 0; const seen = { v: new Set(), r: new Set() };
    stage(box, 720, 230, (c, dt) => {
      const I = V / R; off += dt * I * 260; rr(c, 60, 90, 600, 60, 30, "#e9edf5", "#8a86a8"); const n = 30; for (let i = 0; i < n; i++) ball(c, 70 + ((i * 20 + off) % 580), 106 + (i * 37 % 30), 7, -1);
      for (let i = 0; i < R / 5; i++) { const x = 250 + i * (220 / (R / 5)); ln(c, [[x, 94], [x, 112]], P, 6); ln(c, [[x + 10, 130], [x + 10, 146]], P, 6); }
      T(c, "저항이 클수록 방해하는 것이 많아요", 360, 178, 16, "#58547a"); T(c, `전류의 세기 = 전압 ÷ 저항 = ${V} V ÷ ${R} Ω = ${(I).toFixed(2)} A`, 360, 50, 22);
      for (let i = 0; i < V / 1.5; i++) rr(c, 70 + i * 50, 198, 42, 22, 5, "#ffd23f", INK, 2); T(c, "← 전압", 120 + V / 1.5 * 50, 210, 16);
    });
    box.append(h("div", { class: "controls" }, range("전압", 1.5, 9, 1.5, 3, " V", v => { V = v; seen.v.add(v); if (seen.v.size > 1) task("v"); }), range("저항", 5, 30, 5, 10, " Ω", v => { R = v; seen.r.add(v); if (seen.r.size > 1) task("r"); })));
  },
  /* 6차시: 직렬·병렬. 회로 옆에 저항·전압·전류로 밝기를 설명한다 */
  bulbs(box, task) {
    let m = "one", cut = false; const why = h("div", { class: "why", "aria-live": "polite" }), left = h("div");
    const W = {
      one: ["전구 1개 (비교 기준)", "<li>전원의 전압이 전구 하나에 걸려 전류가 흘러요.</li><li>이때의 밝기를 기준으로 직렬·병렬과 비교해요.</li>", "연결이 끊어지면 전류가 흐를 길이 없어 꺼져요."],
      ser: ["직렬연결: 전류가 흐르는 길이 하나", "<li>두 전구를 <b>한 줄로</b> 이어 전류가 두 전구를 <b>차례로</b> 지나요.</li><li>회로 전체의 저항이 커져 전류가 약해지므로 전구 1개일 때보다 <b>어두워요</b>.</li><li>‘전구 1개의 연결 끊기’를 눌러 보세요.</li>", "전류가 흐르는 길이 <b>하나뿐</b>이라, 한 곳이 끊기면 회로 전체에 전류가 흐르지 않아 <b>모든 전구가 꺼져요</b>."],
      par: ["병렬연결: 전류가 흐르는 길이 둘", "<li>길이 <b>둘로 갈라지고</b> 전구가 각각의 길에 있어요.</li><li>각 전구에 전구 1개일 때와 같은 전압이 걸려 밝기가 <b>같아요</b>.</li><li>‘전구 1개의 연결 끊기’를 눌러 보세요.</li>", "끊어진 전구의 길만 막히고, 다른 길에는 여전히 전원의 전압이 걸려 전류가 흘러요. 전구가 전원에 <b>각각</b> 연결되어 있어 <b>나머지 전구는 켜져 있어요</b>."]
    };
    const say = () => { const [t, body, c] = W[m]; why.innerHTML = `<b class="t">${t}</b>` + (cut ? `<p>✂ ${c}</p>` : `<ol>${body}</ol>`); };
    stage(left, 720, 290, c => {
      const b = { one: cut ? 0 : 1, ser: cut ? 0 : .3, par: 1 }[m];
      if (m === "par") { ln(c, [[160, 40], [560, 40]], INK); ln(c, [[160, 130], [560, 130]], INK); ln(c, [[160, 40], [160, 230], [560, 230], [560, 40]], INK); battery(c, 360, 230); bulb(c, 360, 40, 1); bulb(c, 360, 130, cut ? 0 : 1, cut); if (cut) { ln(c, [[400, 130], [450, 130]], "#fffdf5", 10); T(c, "✂", 425, 130, 24); } }
      else { ln(c, [[160, 70], [560, 70], [560, 230], [160, 230], [160, 70]], INK); battery(c, 360, 230); if (m === "one") bulb(c, 360, 70, b, cut); else { bulb(c, 270, 70, b); bulb(c, 450, 70, cut ? 0 : b, cut); } if (cut) { ln(c, [[500, 70], [546, 70]], "#fffdf5", 10); T(c, "✂", 523, 70, 24); } }
      T(c, { one: cut ? "전류가 흐르지 않아요" : "전구 1개", ser: cut ? "길이 하나뿐이라 모두 꺼져요" : "직렬연결: 1개일 때보다 어두워요", par: cut ? "나머지 전구는 켜져 있어요" : "병렬연결: 1개일 때와 밝기가 같아요" }[m], 360, 276, 21, "#0b6b33");
    });
    const cb = h("button", { type: "button", class: "tg", onclick: () => { cut = !cut; cb.classList.toggle("on", cut); cb.textContent = cut ? "다시 연결하기" : "전구 1개의 연결 끊기"; say(); if (cut && m !== "one") task(m); } }, "전구 1개의 연결 끊기");
    left.append(seg([["one", "전구 1개"], ["ser", "직렬연결"], ["par", "병렬연결"]], "one", v => { m = v; cut = false; cb.classList.remove("on"); cb.textContent = "전구 1개의 연결 끊기"; say(); }), h("div", { class: "controls" }, cb));
    box.append(h("div", { class: "side" }, left, why)); say();
  },
  /* 7차시: 전기 주전자 비교 */
  kettle(box, task) {
    let run = false, t0 = 0, done = false; const k = [[1500, "(가)"], [1600, "(나)"]];
    stage(box, 720, 270, (c, dt) => {
      if (run && t0 < 1) { t0 = Math.min(1, t0 + dt / 4); if (t0 === 1 && !done) { done = true; task("boil"); } }
      k.forEach(([w, n], i) => { const x = 190 + i * 340; rr(c, x - 70, 60, 140, 150, 22, "#fff", INK); rr(c, x - 62, 110, 124, 92, 14, `rgb(${120 + 120 * t0},${200 - 80 * t0},${255 - 140 * t0})`); ln(c, [[x + 70, 90], [x + 105, 110], [x + 105, 160], [x + 70, 180]], INK, 6); if (t0 > .8) for (let j = 0; j < 4; j++) { c.globalAlpha = .5; c.fillStyle = "#b9c4d6"; c.beginPath(); c.arc(x - 40 + j * 26, 40 - ((t0 * 60 + j * 9) % 22), 9, 0, 7); c.fill(); c.globalAlpha = 1; } T(c, n, x, 88, 20); T(c, w + " W", x, 234, 22, "#c2416b"); T(c, `${Math.round(25 + 75 * t0)} °C`, x, 155, 24, "#fff"); });
      T(c, t0 === 1 ? "두 주전자의 물 1 L가 동시에 끓었어요!" : "물 1 L, 처음 온도 25 °C", 360, 258, 18, "#58547a");
    });
    box.append(h("div", { class: "controls" }, h("button", { type: "button", class: "tg pri", onclick: () => { run = true; t0 = 0; } }, "동시에 전원 켜기")));
  },
  /* 8차시: 우리 집 전기 기구 */
  home(box, task) {
    const A = [["세탁기", "운동", 500], ["진공청소기", "운동", 1000], ["텔레비전", "빛", 150], ["전기난로", "열", 1500], ["LED 전등", "빛", 10], ["선풍기", "운동", 50]], on = new Set();
    const tot = h("b", { class: "big" }, "0 W"), bar = h("i"), list = h("div", { class: "apps" });
    const seen = new Set(); A.forEach(([n, e, w]) => { const b = h("button", { type: "button", class: "ap", onclick: () => { on.has(n) ? on.delete(n) : on.add(n); seen.add(n); b.classList.toggle("on", on.has(n)); const s = A.filter(a => on.has(a[0])).reduce((x, a) => x + a[2], 0); tot.textContent = s + " W"; bar.style.width = Math.min(100, s / 32.1) + "%"; if (seen.size >= 4) task("home"); } }, h("b", {}, n), h("span", {}, `${e} 에너지`), h("em", {}, w + " W")); list.append(b); });
    box.append(list, h("div", { class: "meter" }, h("div", { class: "mb" }, bar), h("span", {}, "지금 켜 둔 기구의 소비 전력 합: ", tot)), h("p", { class: "hint" }, "※ 소비 전력은 제품마다 달라요. 비교해 보기 위한 예시 값이에요."));
  },
  /* 9차시: 코일 주위의 자기장 (예전 「전류의 자기 작용」 앱의 실험: 스위치·전류 방향·전류 세기·나침반 끌기·자기력선) */
  coil(box, task) {
    const W = 720, H = 400, cy = 175, x0 = 250, x1 = 470, R = 52, TURNS = 9, CU = "#e08a2b", CUb = "#f3cf9f", CUR = "#d93a47", FLD = "#7b5cc4";
    const st = { on: false, dir: 1, I: 2, lines: false, poles: false, clip: true, ph: 0, ca: 0, cv: 0 };
    const comps = [[110, 175], [610, 270], [300, 70], [430, 70], [300, 290], [430, 290]].map(([x, y]) => ({ x, y, a: -Math.PI / 2 }));
    /* 오른쪽 끝이 N극(dir=+1)일 때 바깥 자기장: 두 끝면에 자극을 나누어 둔 모형 */
    const ch = []; for (let k = 0; k < 7; k++) { const y = cy - R + 2 * R * k / 6; ch.push([x1, y, 1 / 7], [x0, y, -1 / 7]); }
    const inside = (x, y) => x > x0 && x < x1 && Math.abs(y - cy) < R;
    const B = (x, y) => { if (inside(x, y)) return [1 / (R * R * .9), 0]; let bx = 0, by = 0; for (const [cx, cY, q] of ch) { const dx = x - cx, dy = y - cY, r2 = dx * dx + dy * dy + 25, r3 = r2 * Math.sqrt(r2); bx += q * dx / r3; by += q * dy / r3; } return [bx, by]; };
    const trace = (xs, ys, sg, ex) => { const pts = []; let x = xs, y = ys, closed = false; for (let i = 0; i < 2500; i++) { pts.push([x, y]); const [bx, by] = B(x, y), m = Math.hypot(bx, by) || 1; x += sg * 3 * bx / m; y += sg * 3 * by / m; if (Math.abs(x - ex) < 4 && Math.abs(y - cy) < R + 1) { pts.push([ex, y]); closed = true; break; } if (inside(x, y) || x < -250 || x > W + 250 || y < -250 || y > H + 250) break; } return { pts, closed }; };
    const lines = []; for (const yo of [-46, -28, -10]) { const f = trace(x1 + 3, cy + yo, 1, x0); lines.push(f.pts); if (!f.closed) lines.push(trace(x0 - 3, cy + yo, -1, x1).pts.reverse()); }
    const allLines = lines.concat(lines.map(l => l.map(([x, y]) => [x, 2 * cy - y]))).concat([-34, -12, 12, 34].map(yo => [[x0, cy + yo], [x1, cy + yo]]));
    const field = (x, y) => { const s = st.on ? st.I / 5 : 0, [bx, by] = B(x, y); return [st.dir * bx * 6e4 * s, st.dir * by * 6e4 * s - .35]; };
    const s = stage(box, W, H, (c, dt) => {
      st.ph += dt * .6 * (st.I / 2);
      comps.forEach(o => { const [fx, fy] = field(o.x, o.y), d = Math.atan2(Math.sin(Math.atan2(fy, fx) - o.a), Math.cos(Math.atan2(fy, fx) - o.a)); o.a += d * Math.min(1, dt * 8); });
      const tg = st.on ? -.07 * st.I : 0; st.cv += ((tg - st.ca) * 40 - st.cv * 4) * dt; st.ca += st.cv * dt;
      T(c, "북 ↑", 36, 20, 14, "#58547a", "center", 500);
      if (st.lines && st.on) { c.save(); c.strokeStyle = FLD; c.globalAlpha = .3 + .6 * st.I / 5; c.lineWidth = 1.6 + st.I / 5; c.setLineDash([7, 9]); c.lineDashOffset = -st.dir * st.ph * 40; allLines.forEach(l => { c.beginPath(); l.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); }); c.restore(); T(c, "자기력선", 670, 20, 14, FLD, "center", 500); }
      const by = 370; ln(c, [[x0, cy + R], [x0, by], [310, by]], "#8a86a8", 3); ln(c, [[x1, cy + R], [x1, by], [410, by]], "#8a86a8", 3);
      rr(c, 310, by - 20, 100, 40, 8, "#ffd23f", INK, 2); T(c, "전원 장치", 360, by, 14);
      T(c, st.dir > 0 ? "(+)" : "(−)", 294, by - 16, 14, st.dir > 0 ? P : N); T(c, st.dir > 0 ? "(−)" : "(+)", 426, by - 16, 14, st.dir > 0 ? N : P);
      if (st.on) { arrow(c, x0, 335, x0, st.dir > 0 ? 312 : 352, CUR, 3); arrow(c, x1, 335, x1, st.dir > 0 ? 352 : 312, CUR, 3); T(c, "전류 " + st.I.toFixed(1) + " A", 360, 338, 15, CUR); }
      else T(c, "스위치 열림 (전류 없음)", 360, 338, 15, "#58547a", "center", 500);
      /* 코일 */
      const dx = (x1 - x0) / TURNS; c.save(); c.globalAlpha = .45; rr(c, x0 - 4, cy - R, x1 - x0 + 8, 2 * R, 10, "#ece8f6"); c.restore(); c.lineCap = "round";
      c.strokeStyle = CUb; c.lineWidth = 4; for (let i = 0; i < TURNS; i++) { const x = x0 + i * dx; c.beginPath(); c.moveTo(x + dx * .5, cy + R); c.lineTo(x + dx, cy - R); c.stroke(); }
      c.strokeStyle = CU; c.lineWidth = 5; for (let i = 0; i < TURNS; i++) { const x = x0 + i * dx; c.beginPath(); c.moveTo(x, cy - R); c.lineTo(x + dx * .5, cy + R); c.stroke(); }
      if (st.on) { const ang = Math.atan2(2 * R, dx * .5) + (st.dir > 0 ? 0 : Math.PI), t = ((st.ph * st.dir) % 1 + 1) % 1; for (let i = 0; i < TURNS; i++) { const x = x0 + i * dx + dx * .5 * t, y = cy - R + 2 * R * t; c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = CUR; c.beginPath(); c.moveTo(7, 0); c.lineTo(-6, 5); c.lineTo(-6, -5); c.fill(); c.restore(); } }
      if (st.poles && st.on) { T(c, "N", st.dir > 0 ? x1 + 18 : x0 - 18, cy, 26, P, "center", 900); T(c, "S", st.dir > 0 ? x0 - 18 : x1 + 18, cy, 26, N, "center", 900); }
      if (st.clip) { const px = 560, py = 14, L = 150, ex = px + L * Math.sin(st.ca), ey = py + L * Math.cos(st.ca); ln(c, [[525, py], [600, py]], "#8a86a8", 3); ln(c, [[px, py], [ex, ey]], "#8a86a8", 1.5); c.save(); c.translate(ex, ey + 12); c.rotate(-st.ca); rr(c, -6, -12, 12, 26, 6, null, "#5a6478", 2.4); rr(c, -3, -7, 6, 17, 3, null, "#5a6478", 2.4); c.restore(); T(c, "클립", px + 28, ey + 12, 14, "#58547a", "left", 500); }
      comps.forEach(o => { c.save(); c.translate(o.x, o.y); c.beginPath(); c.arc(0, 0, 24, 0, 7); c.fillStyle = "#fff"; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); c.rotate(o.a); c.fillStyle = P; c.beginPath(); c.moveTo(19, 0); c.lineTo(0, 5.5); c.lineTo(0, -5.5); c.fill(); c.fillStyle = N; c.beginPath(); c.moveTo(-19, 0); c.lineTo(0, 5.5); c.lineTo(0, -5.5); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(0, 0, 2.5, 0, 7); c.fill(); c.restore(); });
    });
    /* 나침반 끌어 옮기기 */
    let drag = null; s.cv.style.touchAction = "none";
    s.cv.addEventListener("pointerdown", e => { const p = s.at(e); drag = comps.find(o => Math.hypot(o.x - p.x, o.y - p.y) < 32) || null; if (drag) s.cv.setPointerCapture && s.cv.setPointerCapture(e.pointerId); });
    s.cv.addEventListener("pointermove", e => { if (!drag) return; const p = s.at(e); drag.x = Math.max(26, Math.min(W - 26, p.x)); drag.y = Math.max(26, Math.min(H - 26, p.y)); });
    ["pointerup", "pointercancel"].forEach(v => s.cv.addEventListener(v, () => { drag = null; }));
    const info = h("p", { class: "out" }, "스위치를 닫아 코일에 전류를 흘려 보세요.");
    const say = () => { info.innerHTML = !st.on ? "스위치가 열려 있어요. 나침반 바늘은 모두 <b>북쪽</b>을 가리켜요." : `코일에 전류 <b>${st.I.toFixed(1)} A</b>가 흘러요. 코일 ${st.dir > 0 ? "오른쪽" : "왼쪽"} 끝이 <b>N극</b>처럼 돼요.` + (st.flipped ? " 전류 방향을 바꾸면 나침반 바늘이 가리키는 방향도 <b>반대</b>가 돼요." : "") + (st.I >= 4 ? " 전류가 세서 클립이 <b>많이</b> 끌려 와요." : ""); };
    const chk = () => { if (!st.on) return; task("plus"); if (st.dir < 0 || st.flipped) task("minus"); if (st.I >= 4) task("strong"); };
    const sw = h("button", { type: "button", class: "tg pri", onclick: () => { st.on = !st.on; sw.textContent = st.on ? "스위치 열기" : "스위치 닫기"; sw.classList.toggle("pri", !st.on); sw.classList.toggle("on", st.on); chk(); say(); } }, "스위치 닫기");
    const flip = h("button", { type: "button", class: "tg", onclick: () => { st.dir *= -1; if (st.on) st.flipped = true; chk(); say(); } }, "⇄ 전류 방향 바꾸기");
    const tog = (t, k) => { const b = h("button", { type: "button", class: "tg" + (st[k] ? " on" : ""), onclick: () => { st[k] = !st[k]; b.classList.toggle("on", st[k]); } }, t); return b; };
    /* 예상해 보기 */
    const pm = h("p", { class: "hint" }, "예상을 고른 다음 실험으로 확인해 보세요.");
    const pr = seg([["a", "그대로 있다"], ["b", "반대 방향을 가리킨다"], ["c", "빙글빙글 돈다"]], null, v => { pm.textContent = { a: "이 예상이 맞는지 전류 방향을 바꿔 확인해 보세요!", b: "좋은 예상이에요. 직접 확인해 볼까요?", c: "정말 그런지 직접 확인해 보세요!" }[v]; });
    box.prepend(h("div", { class: "card" }, h("b", {}, "예상해 보기 "), "코일에 흐르는 전류의 방향을 반대로 바꾸면 나침반 바늘은 어떻게 될까?", pr, pm));
    box.append(h("div", { class: "controls" }, sw, flip, range("전류 세기", .5, 5, .5, 2, " A", v => { st.I = v; chk(); say(); })),
      h("div", { class: "controls" }, tog("자기력선 보기", "lines"), tog("코일의 N극·S극 표시", "poles"), tog("클립 매달기", "clip")),
      h("p", { class: "hint" }, "나침반을 손가락(마우스)으로 끌어서 코일 주위 여러 곳에 놓아 보세요. 나침반 바늘의 빨간 쪽이 N극이에요."), info);
  },
  /* 10차시: 자석과 코일 */
  swing(box, task) {
    let pole = 1, dir = 1, I = 0, th = 0, w = 0; const seen = {};
    stage(box, 720, 310, (c, dt) => {
      const f = -pole * dir * I, tg = f * .16; w += ((tg - th) * 14 - w * 2.4) * dt; th += w * dt; // 같은 극: 왼쪽(자석 반대편)으로 밀림
      const px = 300, py = 24, L = 170, x = px + Math.sin(th) * L, y = py + Math.cos(th) * L; ln(c, [[180, 24], [420, 24]], "#8a86a8", 8); ln(c, [[px - 26, py], [x - 26, y]], "#8a86a8", 3); ln(c, [[px + 26, py], [x + 26, y]], "#8a86a8", 3);
      for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(x - 24 + i * 12, y + 30, 9, 40, 0, 0, 7); c.strokeStyle = "#e08a2b"; c.lineWidth = 6; c.stroke(); }
      if (I) { T(c, dir > 0 ? "N" : "S", x + 52, y + 30, 26, dir > 0 ? P : N); T(c, dir > 0 ? "S" : "N", x - 52, y + 30, 26, dir > 0 ? N : P); }
      rr(c, 500, 184, 80, 80, 8, pole > 0 ? P : N); rr(c, 580, 184, 80, 80, 8, pole > 0 ? N : P); T(c, pole > 0 ? "N" : "S", 540, 224, 32, "#fff"); T(c, pole > 0 ? "S" : "N", 620, 224, 32, "#fff"); T(c, "자석", 580, 282, 16);
      const same = pole === dir; T(c, I === 0 ? "전류가 흐르지 않아요" : same ? "같은 극끼리 마주 봄 → 밀어 낸다" : "다른 극끼리 마주 봄 → 끌어당긴다", 290, 296, 19, I === 0 ? "#58547a" : "#0b6b33");
    });
    const chk = () => { if (!I) return; task(pole === dir ? "push" : "pull"); seen[I] = 1; if (Object.keys(seen).length > 1) task("strong"); };
    box.append(seg([[1, "자석 N극이 코일 쪽"], [-1, "자석 S극이 코일 쪽"]], 1, v => { pole = v; chk(); }), seg([[1, "전류 방향 그대로"], [-1, "전류 방향 반대로"]], 1, v => { dir = v; chk(); }), seg([[0, "전류 끄기"], [1, "약하게"], [2, "세게"]], 0, v => { I = v; chk(); }));
  },
  /* 11차시: 전동기 */
  motor(box, task) {
    let I = 0, M = 1, comm = true, th = .5, w = 0;
    stage(box, 720, 300, (c, dt) => {
      const flip = comm ? Math.sign(Math.cos(th)) || 1 : 1, tq = I * M * Math.cos(th) * flip; w += (tq * 9 - w * (comm ? 1.1 : 1.6)) * dt; th += w * dt; const cx = 360, cy = 140;
      rr(c, 70, 90, 120, 100, 10, P); T(c, "N", 130, 140, 40, "#fff"); rr(c, 530, 90, 120, 100, 10, N); T(c, "S", 590, 140, 40, "#fff");
      for (let k = 0; k < M; k++) arrow(c, 205, 116 + k * 48 - (M - 1) * 0, 235, 116 + k * 48, "#8a86a8", 2);
      const dx = Math.sin(th) * 96, dy = -Math.cos(th) * 96; ln(c, [[cx - dx, cy - dy], [cx + dx, cy + dy]], "#e08a2b", 16); [[1, flip > 0], [-1, flip < 0]].forEach(([s, n]) => { c.beginPath(); c.arc(cx + s * dx, cy + s * dy, 24, 0, 7); c.fillStyle = I === 0 ? "#cfd3de" : n ? P : N; c.fill(); if (I) T(c, n ? "N" : "S", cx + s * dx, cy + s * dy, 22, "#fff"); });
      c.beginPath(); c.arc(cx, cy, 14, 0, 7); c.fillStyle = INK; c.fill(); const rpm = Math.abs(w) / 6.283; T(c, I === 0 ? "전류를 흘려 보세요" : comm ? `1초에 약 ${rpm.toFixed(1)}바퀴 회전` : Math.abs(w) < .4 ? "멈췄어요! 계속 돌지 못해요" : "흔들리다가…", 360, 278, 20, comm ? "#0b6b33" : "#c22f3a");
    });
    box.append(seg([[0, "전류 끄기"], [1, "전류 약하게"], [2, "전류 세게"]], 0, v => { I = v; if (v) task("i" + v); }), seg([[1, "보통 자석"], [2, "센 자석"]], 1, v => { M = v; if (v === 2 && I) task("m"); }), seg([[true, "전류의 방향이 주기적으로 바뀜"], [false, "바뀌지 않음"]], true, v => { comm = v; if (!v) task("c"); if (v) { th = .5; } }));
  }
};
export { stage, T, rr, ball, ln, arrow, seg, range, bulb, P, N, INK };
