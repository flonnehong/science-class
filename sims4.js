/* 7단원 추가 탐구 모형 (2026-12-05). 차시마다 탐구·참여 활동을 2~3개로 늘리며 만든 모형들.
   교과서(비상교육 중학교 과학 2, 230~259쪽)의 해 보기·탐구·더 해 보기를 화면에서 해 볼 수 있게 다시 만들었다.
   각 함수는 box 안에 모형을 만들고, task(이름)을 부르면 할 일 하나를 해낸 것으로 친다 */
import { h } from "./fb.js";
import { stage, T, rr, ball, ln, arrow, seg, bulb, P, N, INK } from "./sims.js";
const G = "#0b6b33", GR = "#119c4a", SUB = "#58547a", RED = "#d93a47", CUR = "#d93a47";
const btn = (t, f, cls = "tg") => h("button", { type: "button", class: cls, onclick: f }, t);
const out = () => h("p", { class: "out", "aria-live": "polite" });
/* 전원 장치 그림 */
const supply = (c, x, y, v, on = true) => { rr(c, x - 62, y - 24, 124, 48, 10, "#ffd23f", INK); T(c, on ? `전원 ${v}` : "전원", x, y, 18); };
/* 전류계 표시 */
const meter = (c, x, y, s, lab = "전류계") => { rr(c, x - 52, y - 22, 104, 44, 10, "#dff6ff", INK, 2.5); T(c, s, x, c.ph ? y : y - 3, 18); T(c, lab, x, c.ph ? y + 40 : y + 14, 11, SUB); };
/* 경로를 따라 움직이는 점 */
const along = (pts) => { const L = []; let tot = 0; for (let i = 0; i < pts.length - 1; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); L.push(d); tot += d; } return { tot, at(s) { s = ((s % tot) + tot) % tot; let i = 0; while (i < L.length - 1 && s > L[i]) { s -= L[i]; i++; } const f = L[i] ? s / L[i] : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; } }; };
const glove = (c, x, y, k = 1) => { c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = "#f4f1e8"; c.strokeStyle = "#8a86a8"; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect ? c.roundRect(-34 + i * 17, -62, 15, 46, 7) : c.rect(-34 + i * 17, -62, 15, 46); c.fill(); c.stroke(); } c.beginPath(); c.roundRect ? c.roundRect(-38, -26, 72, 62, 16) : c.rect(-38, -26, 72, 62); c.fill(); c.stroke(); c.beginPath(); c.ellipse(-44, 0, 10, 22, -.5, 0, 7); c.fill(); c.stroke(); c.restore(); };

export const SIMS4 = {
  /* 7-1 해 보기: 면장갑으로 문지른 고무풍선 (교과서 230쪽) */
  balloon(box, task) {
    let rubbed = false, near = "none", last = "b", show = false, th = 0, w = 0, shake = 0, ap = 0;
    const info = out();
    stage(box, 720, 320, (c, dt) => {
      const want = near === "none" ? 0 : 1; ap += (want - ap) * Math.min(1, dt * 4);
      const tg = !rubbed || ap < .5 ? 0 : near === "b" ? -.42 : .34; w += ((tg - th) * 16 - w * 3) * dt; th += w * dt; if (shake > 0) shake -= dt;
      ln(c, [[150, 300], [150, 26], [320, 26]], "#8a86a8", 8); rr(c, 110, 296, 80, 12, 4, "#8a86a8"); T(c, "스탠드", 150, 316, 14, SUB);
      const L = 168, bx = 320 + Math.sin(th) * L, by = 26 + Math.cos(th) * L; ln(c, [[320, 26], [bx, by - 50]], "#8a86a8", 2);
      const sx = shake > 0 ? Math.sin(shake * 60) * 4 : 0;
      c.beginPath(); c.ellipse(bx + sx, by, 44, 54, 0, 0, 7); c.fillStyle = "#ffb3c7"; c.fill(); c.strokeStyle = "#c2416b"; c.lineWidth = 3; c.stroke(); T(c, "풍선 ①", bx, by + 72, 15, SUB);
      const ox = 690 - ap * 200, oy = 196;
      const isG = near === "g" || (near === "none" && last === "g"); if (isG) glove(c, ox + 30, oy + 10, .9);
      else { c.beginPath(); c.ellipse(ox + sx, oy, 44, 54, 0, 0, 7); c.fillStyle = "#ffc9d6"; c.fill(); c.strokeStyle = "#c2416b"; c.lineWidth = 3; c.stroke(); }
      T(c, isG ? "면장갑" : "풍선 ②", ox + 10, oy + 76, 15, SUB);
      if (show) {
        const put = (x, y, s, n) => { for (let i = 0; i < n; i++) ball(c, x - 18 + (i % 3) * 18, y - 18 + Math.floor(i / 3) * 20, 8, s); };
        if (rubbed) { put(bx, by, -1, 5); if (near === "g") put(ox + 24, oy, 1, 5); else put(ox, oy, -1, 5); }
        else { put(bx, by - 6, 1, 3); put(bx, by + 16, -1, 3); put(ox, oy - 6, 1, 3); put(ox, oy + 16, -1, 3); }
      }
      if (rubbed && ap > .6 && near !== "none") { const push = near === "b"; arrow(c, bx - 10, by - 80, bx + (push ? -60 : 50), by - 80, GR); T(c, push ? "밀어 내는 힘" : "끌어당기는 힘", bx - 5, by - 104, 16, G); }
      T(c, !rubbed ? "먼저 면장갑으로 두 풍선을 문질러요" : near === "none" ? "무엇을 가까이 할까요?" : near === "b" ? "풍선 ①이 풍선 ②에서 멀어져요" : "풍선 ①이 면장갑 쪽으로 끌려가요", c.ph ? 445 : 470, c.ph ? 302 : 30, 19, near === "none" ? SUB : G);
    }, { auto: 1, v: [[90, 0, 630, 324]] });
    const say = () => { info.innerHTML = !rubbed ? "아직 문지르지 않았어요. 문지르지 않은 물체는 (＋)전하와 (−)전하의 양이 같아 <b>전기를 띠지 않아요</b>." : near === "b" ? "두 풍선은 모두 면장갑에서 전자를 얻어 <b>(−)전하</b>를 띠어요. <b>같은 종류의 전하</b> 사이에는 <b>밀어 내는</b> 전기력이 작용해요." : near === "g" ? "면장갑은 전자를 잃어 <b>(＋)전하</b>, 풍선은 <b>(−)전하</b>를 띠어요. <b>다른 종류의 전하</b> 사이에는 <b>끌어당기는</b> 전기력이 작용해요." : "문지른 풍선과 면장갑은 전기를 띠어요. ‘전하 보기’를 눌러 확인해 보세요."; };
    const rb = btn("① 면장갑으로 두 풍선 문지르기", () => { rubbed = true; shake = .6; rb.classList.add("on"); task("rub"); say(); }, "tg pri");
    const sb = btn("전하 보기", () => { show = !show; sb.classList.toggle("on", show); });
    box.append(h("div", { class: "controls" }, rb, sb), seg([["none", "치우기"], ["b", "② 문지른 풍선 ② 가까이"], ["g", "③ 면장갑 가까이"]], "none", v => { if (v !== "none") last = v; near = v; if (rubbed && v === "b") task("bb"); if (rubbed && v === "g") task("bg"); say(); }), info); say();
  },
  /* 7-1 그림 7-1: 전하의 종류에 따른 전기력의 방향 */
  force(box, task) {
    const s = [1, 1]; let gap = 0; const seen = new Set();
    stage(box, 720, 220, (c, dt) => {
      const same = s[0] === s[1], tg = same ? 40 : -40; gap += (tg - gap) * Math.min(1, dt * 3);
      const x1 = 270 - gap, x2 = 450 + gap;
      [[x1, s[0]], [x2, s[1]]].forEach(([x, q]) => { c.beginPath(); c.arc(x, 100, 46, 0, 7); c.fillStyle = q > 0 ? "#ffe0ea" : "#dde9ff"; c.fill(); c.strokeStyle = q > 0 ? P : N; c.lineWidth = 4; c.stroke(); for (let i = 0; i < 4; i++) ball(c, x - 16 + (i % 2) * 32, 84 + (i >> 1) * 32, 11, q); });
      if (same) { arrow(c, x1 - 30, 178, x1 - 90, 178, GR); arrow(c, x2 + 30, 178, x2 + 90, 178, GR); } else { arrow(c, x1 - 20, 178, x1 + 40, 178, GR); arrow(c, x2 + 20, 178, x2 - 40, 178, GR); }
      T(c, same ? "같은 종류의 전하 → 서로 밀어 낸다" : "다른 종류의 전하 → 서로 끌어당긴다", 360, 24, 21, G);
    });
    const mk = i => { const b = btn("", () => { s[i] = -s[i]; upd(); }); return b; }, b0 = mk(0), b1 = mk(1);
    const upd = () => { b0.textContent = `왼쪽: ${s[0] > 0 ? "(＋)" : "(−)"}전하 바꾸기`; b1.textContent = `오른쪽: ${s[1] > 0 ? "(＋)" : "(−)"}전하 바꾸기`; const k = s[0] === s[1] ? (s[0] > 0 ? "pp" : "mm") : "pm"; seen.add(k); task(k); };
    box.append(h("div", { class: "controls" }, b0, b1)); upd();
  },
  /* 7-3 해 보기: 대전된 풍선으로 네온전구 켜기 (교과서 236쪽) */
  neon(box, task) {
    let bq = 0, cq = 0, glow = 0, flashed = false; const ps = { bp: 0, np: 0 }; const parts = []; const info = out();
    stage(box, 720, 300, (c, dt, t) => {
      ln(c, [[40, 272], [680, 272]], "#c9c4b5", 6);
      c.beginPath(); c.moveTo(250, 272); c.lineTo(370, 272); c.lineTo(355, 196); c.lineTo(265, 196); c.closePath(); c.fillStyle = "rgba(190,225,255,.6)"; c.fill(); c.strokeStyle = "#7fa9cf"; c.lineWidth = 3; c.stroke(); T(c, "플라스틱 컵", 310, 288, 13, SUB);
      c.beginPath(); c.moveTo(250, 196); c.lineTo(370, 196); c.lineTo(390, 116); c.lineTo(230, 116); c.closePath(); c.fillStyle = "#d9dde6"; c.fill(); c.strokeStyle = "#7d8494"; c.stroke(); T(c, "알루미늄 컵", 310, 102, 14, SUB);
      for (let i = 0; i < cq; i++) ball(c, 252 + (i % 6) * 23, 140 + Math.floor(i / 6) * 26, 8, -1);
      const bx = 110 + ps.bp * 110, by = 140 - ps.bp * 10;
      c.beginPath(); c.ellipse(bx, by, 50, 60, 0, 0, 7); c.fillStyle = "#ffb3c7"; c.fill(); c.strokeStyle = "#c2416b"; c.lineWidth = 3; c.stroke(); ln(c, [[bx, by + 60], [bx - 6, by + 96]], "#c2416b", 2); for (let i = 0; i < bq; i++) ball(c, bx - 22 + (i % 3) * 22, by - 18 + Math.floor(i / 3) * 26, 8, -1); T(c, "고무풍선", bx, by - 76, 14, SUB);
      const nx = 560 - ps.np * 150; ln(c, [[nx - 60, 150], [nx - 30, 150]], "#8a86a8", 3); rr(c, nx - 30, 136, 60, 28, 14, glow > 0 ? `rgba(255,120,40,${.4 + glow * .6})` : "#f1f0f6", INK, 2.5); if (glow > 0) { const g = c.createRadialGradient(nx, 150, 4, nx, 150, 70); g.addColorStop(0, `rgba(255,120,40,${glow * .8})`); g.addColorStop(1, "rgba(255,120,40,0)"); c.fillStyle = g; c.beginPath(); c.arc(nx, 150, 70, 0, 7); c.fill(); }
      ln(c, [[nx + 30, 150], [nx + 66, 150]], "#8a86a8", 3); c.fillStyle = "#f2c6a0"; c.beginPath(); c.ellipse(nx + 100, 160, 40, 30, 0, 0, 7); c.fill(); c.strokeStyle = "#b07a50"; c.lineWidth = 2.5; c.stroke(); T(c, "손", nx + 100, 160, 15, "#8a5a2c"); T(c, "네온전구", nx, 118, 14, SUB);
      if (glow > 0) glow = Math.max(0, glow - dt * 1.4);
      for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt * 1.3; const x = 380 + (nx + 110 - 380) * Math.min(1, p.t), y = 150 + Math.sin(p.t * 9 + i) * 4; if (p.t > 0) ball(c, x, y, 7, -1); if (p.t >= 1) parts.splice(i, 1); }
      T(c, glow > 0 ? "번쩍! 전하가 이동하는 동안만 켜져요" : "", 360, 30, 20, "#c2410c");
    });
    const anim = (k, to, ms, then) => { const s0 = ps[k], t0 = performance.now(); const f = n => { const p = Math.min(1, (n - t0) / ms); ps[k] = s0 + (to - s0) * p; if (p < 1) requestAnimationFrame(f); else then && then(); }; requestAnimationFrame(f); };
    const say = h2 => { info.innerHTML = h2; };
    box.append(h("div", { class: "controls" },
      btn("① 풍선을 털가죽으로 문지르기", () => { bq = 6; say("풍선이 털가죽에서 전자를 얻어 <b>(−)전하</b>를 띠어요."); }),
      btn("② 풍선을 알루미늄 컵에 대기", () => { if (!bq) { say("풍선이 아직 전기를 띠지 않아요. 먼저 문질러 보세요."); return; } anim("bp", 1, 600, () => { cq += bq; bq = 0; say("풍선의 전하가 알루미늄 컵으로 옮겨 가 컵에 <b>전하가 모였어요</b>. 아래의 플라스틱 컵은 전하가 빠져나가지 못하게 막아요."); anim("bp", 0, 600); }); }),
      btn("③ 네온전구를 컵에 대기", () => { anim("np", 1, 500, () => { if (cq) { for (let i = 0; i < cq; i++) parts.push({ t: -i * .12 }); cq = 0; glow = 1; if (flashed) task("again"); flashed = true; task("flash"); say("컵에 모여 있던 전하가 네온전구를 지나 손으로 <b>이동</b>했어요. 이 <b>전하의 흐름이 전류</b>예요. 전하가 다 이동하면 더 흐르지 않아 <b>순간적으로 켜졌다가 꺼져요</b>."); } else { say(flashed ? "컵에 남은 전하가 없어 이번에는 <b>켜지지 않아요</b>. 다시 켜려면 풍선을 문질러 전하를 모아야 해요." : "컵에 모인 전하가 없어 불이 켜지지 않아요."); if (flashed) task("again"); } setTimeout(() => anim("np", 0, 500), 900); }); }, "tg pri")
    ), info); say("순서대로 눌러 네온전구에 불을 켜 보세요.");
  },
  /* 7-3 그림 7-6: 물의 흐름 모형과 전기 회로 */
  water(box, task) {
    let on = false, open = false, off = 0, rot = 0, hi = ""; const pairs = new Set(); const info = out();
    const loopW = [[60, 60], [320, 60], [320, 250], [60, 250], [60, 60]], loopE = [[400, 60], [660, 60], [660, 250], [400, 250], [400, 60]], pw = along(loopW), pe = along(loopE);
    stage(box, 720, 300, (c, dt) => {
      const run = on && open; if (run) { off += dt * 90; rot += dt * 4; }
      ln(c, loopW, "#9fd3f5", 18); ln(c, [[360, 40], [360, 280]], "#ebe8f7", 3);
      for (let i = 0; i < 22; i++) { const [x, y] = pw.at(i * pw.tot / 22 - off); if (!open && x > 312 && x < 328 && y > 130 && y < 180) continue; c.fillStyle = "#1f78c8"; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); }
      const halo = (x, y, r, k) => { if (hi === k) { c.fillStyle = "rgba(255,210,63,.55)"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } };
      halo(190, 60, 46, "wheel"); c.save(); c.translate(190, 60); c.rotate(rot); c.beginPath(); c.arc(0, 0, 30, 0, 7); c.fillStyle = "#fff"; c.fill(); c.strokeStyle = "#8a5a2c"; c.lineWidth = 5; c.stroke(); for (let k = 0; k < 4; k++) { c.rotate(Math.PI / 4); ln(c, [[-30, 0], [30, 0]], "#8a5a2c", 4); } c.restore(); T(c, "물레방아", 190, 110, 15);
      halo(190, 250, 50, "pump"); rr(c, 146, 228, 88, 44, 10, on ? "#ffb347" : "#e8e4d6", INK); T(c, "펌프", 190, 250, 17);
      halo(320, 155, 40, "valve"); rr(c, 304, 139, 32, 32, 6, open ? "#c9f5d8" : "#ffd0cf", INK); T(c, open ? "열림" : "잠김", 270, 155, 14, SUB); T(c, "수도꼭지", 320, 196, 14);
      ln(c, loopE, INK, 5); if (!open) { ln(c, [[660, 135], [660, 175]], "#fffdf5", 10); ln(c, [[660, 175], [636, 138]], INK, 5); }
      if (run) for (let i = 0; i < 22; i++) { const [x, y] = pe.at(-(i * pe.tot / 22 - off)); ball(c, x, y, 6, -1); }
      halo(530, 60, 46, "wheel"); bulb(c, 530, 60, run ? 1 : 0); T(c, "전구", 530, 110, 15);
      halo(530, 250, 50, "pump"); rr(c, 470, 228, 120, 44, 8, on ? "#ffd23f" : "#efeadb", INK); T(c, "−", 495, 250, 20); T(c, "＋", 565, 250, 20); T(c, "전지", 530, 284, 14, SUB);
      halo(660, 155, 40, "valve"); T(c, "스위치", 620, 196, 14);
      if (run) { arrow(c, 330, 230, 330, 200, "#1f78c8", 4); arrow(c, 670, 230, 670, 200, CUR, 4); T(c, "물의 흐름", 290, 286, 13, "#1f78c8"); T(c, "전류의 방향", 690, 286, 13, CUR, "right"); }
      T(c, "물의 흐름 모형", 190, 22, 18); T(c, "전기 회로", 530, 22, 18);
    });
    const say = () => { info.innerHTML = on && open ? "펌프가 물을 계속 흐르게 하듯 <b>전지가 전자를 계속 이동하게</b> 해 전류가 흘러요. 물이 물레방아를 돌리듯 <b>전류가 전구를 켜요</b>. (파란 점: 전자, 전자는 전류와 반대 방향으로 이동)" : !open ? "수도꼭지를 잠그면 물이 멈추듯, <b>스위치를 열면</b> 전류가 흐르지 않아요." : "펌프가 멈추면 물이 흐르지 않듯, <b>전지가 없으면</b> 전류가 계속 흐르지 않아요."; };
    const PT = { pump: ["펌프 ↔ 전지", "<b>펌프 ↔ 전지</b>: 펌프가 물을 퍼 올려 계속 흐르게 하듯 전지는 전자를 계속 이동하게 해요."], wheel: ["물레방아 ↔ 전구", "<b>물레방아 ↔ 전구</b>: 흐르는 물이 물레방아를 돌리듯 전류가 흐르며 전구에 불을 켜요."], valve: ["수도꼭지 ↔ 스위치", "<b>수도꼭지 ↔ 스위치</b>: 물의 흐름을 막거나 흐르게 하듯 전류를 끊거나 흐르게 해요."], flow: ["물의 흐름 ↔ 전류", "<b>물의 흐름 ↔ 전류</b>: 관 속 물이 한 방향으로 흐르듯 도선 속 전자가 한 방향으로 이동해요. 하지만 전류는 물이 아니에요! 전류는 <b>(−)전하를 띤 전자가 계속 이동하면서 생기는 현상</b>이에요."] };
    const pb = Object.entries(PT).map(([k, [t, m]]) => btn(t, e => { hi = k; pairs.add(k); pb.forEach(b => b.classList.toggle("on", b === e.currentTarget)); info.innerHTML = m; if (pairs.size >= 4) task("pair"); }));
    box.append(seg([[false, "펌프·전지 끄기"], [true, "펌프·전지 켜기"]], false, v => { on = v; if (on && open) task("flow"); say(); }), seg([[false, "수도꼭지 잠그기 = 스위치 열기"], [true, "수도꼭지 열기 = 스위치 닫기"]], false, v => { open = v; if (on && open) task("flow"); if (!v && on) task("stop"); say(); }), h("div", { class: "controls" }, h("b", {}, "짝 확인:"), pb), info);
    info.innerHTML = "펌프·전지를 켜고 수도꼭지를 열어(스위치를 닫아) 보세요.";
  },
  /* 7-4 탐구 1: 저항과 전류 (교과서 238쪽) */
  measR(box, task) { nich(box, task, "R"); },
  /* 7-4 탐구 2: 전압과 전류 (교과서 239쪽) */
  measV(box, task) { nich(box, task, "V"); },
  /* 7-4 자료 변환: 표를 그래프로 */
  plot(box, task) {
    const vs = [0, 1.5, 3, 4.5, 6], ans = [0, 50, 100, 150, 200], pt = [null, null, null, null, null]; let checked = false, line = false; const msg = h("p", { class: "msg" });
    const tb = h("table", { class: "mt" }, h("tr", {}, h("th", {}, "전압(V)"), vs.map(v => h("th", {}, String(v)))), h("tr", {}, h("th", {}, "전류의 세기(mA)"), ans.map(a => h("td", {}, String(a)))));
    const X = v => 90 + v / 6 * 520, Y = a => 330 - a / 250 * 290;
    const s = stage(box, 680, 390, c => {
      for (let i = 0; i <= 10; i++) { ln(c, [[90, Y(i * 25)], [610, Y(i * 25)]], i % 2 ? "#f1eff8" : "#e0ddee", 1.5); if (i % 2 === 0) T(c, String(i * 25), 80, Y(i * 25), 15, INK, "right", 500); }
      vs.forEach(v => { ln(c, [[X(v), 40], [X(v), 330]], "#f1eff8", 1.5); T(c, String(v), X(v), 350, 15, INK, "center", 500); });
      ln(c, [[90, 30], [90, 330], [620, 330]], INK, 3); T(c, "전압(V)", 600, 376, 16); T(c, "전류의 세기(mA)", 150, 18, 16);
      if (line) ln(c, [[X(0), Y(0)], [X(6), Y(200)]], "#2265c9", 4);
      pt.forEach((a, i) => { if (a === null) return; const ok = a === ans[i]; c.fillStyle = checked ? (ok ? GR : RED) : "#7a5cff"; c.beginPath(); c.arc(X(vs[i]), Y(a), 9, 0, 7); c.fill(); });
      T(c, "표를 보고 각 전압 줄 위에 점을 찍어요", 400, 50, 15, SUB);
    });
    s.cv.addEventListener("click", e => { const p = s.at(e); let bi = 0; vs.forEach((v, i) => { if (Math.abs(X(v) - p.x) < Math.abs(X(vs[bi]) - p.x)) bi = i; }); if (Math.abs(X(vs[bi]) - p.x) > 45) return; const a = Math.max(0, Math.min(250, Math.round((330 - p.y) / 290 * 250 / 25) * 25)); pt[bi] = a; checked = false; line = false; msg.textContent = ""; });
    box.append(tb, h("div", { class: "controls" }, btn("점 확인하기", () => { if (pt.includes(null)) { msg.textContent = "다섯 개의 점을 모두 찍어 보세요."; return; } checked = true; const bad = pt.filter((a, i) => a !== ans[i]).length; msg.textContent = bad ? `❌ 빨간 점 ${bad}개를 다시 찍어 보세요. 세로 눈금 한 칸은 25 mA예요.` : "⭕ 점을 모두 바르게 찍었어요! 이제 점을 이어 보세요."; if (!bad) task("pts"); }, "tg pri"), btn("점 이어 그래프 완성", () => { if (!checked || pt.some((a, i) => a !== ans[i])) { msg.textContent = "점을 먼저 바르게 찍고 확인해 보세요."; return; } line = true; task("line"); msg.textContent = "⭕ 원점을 지나는 기울어진 직선이에요. 전압이 2배, 3배, 4배가 되면 전류의 세기도 2배, 3배, 4배 → 전류의 세기는 전압에 비례해요."; }), btn("다시 찍기", () => { pt.fill(null); checked = line = false; msg.textContent = ""; })), msg);
  },
  /* 7-5 해 보기: 물질의 저항 비교 가상 실험 (교과서 240쪽) */
  material(box, task) {
    const M = [["구리선", .30, "금속"], ["알루미늄 포일", .29, "금속"], ["철 못", .26, "금속"], ["연필심(흑연)", .12, ""], ["나무젓가락", 0, ""], ["고무줄", 0, ""], ["플라스틱 빨대", 0, ""], ["유리 막대", 0, ""]];
    let cur = -1, off = 0; const tried = new Set(), tb = h("table", { class: "mt" }), info = out();
    const draw = () => { tb.innerHTML = "<tr><th>물질</th><th>전류의 세기</th><th>전구</th></tr>" + M.filter((_, i) => tried.has(i)).map(m => `<tr><td>${m[0]}</td><td>${m[1].toFixed(2)} A</td><td>${m[1] > .2 ? "밝게 켜짐" : m[1] > 0 ? "어둡게 켜짐" : "꺼짐"}</td></tr>`).join(""); };
    const left = h("div"), right = h("div"); box.append(h("div", { class: "side" }, left, right));
    stage(left, 720, 300, (c, dt) => {
      const I = cur < 0 ? 0 : M[cur][1]; off += dt * I * 400; const path = [[120, 70], [600, 70], [600, 230], [120, 230], [120, 70]];
      ln(c, path, INK, 5); rr(c, 250, 208, 120, 44, 8, "#ffd23f", INK); T(c, "−  전지  ＋", 310, 230, 16); ln(c, [[330, 70], [420, 70]], "#fffdf5", 12);
      [[330, 70], [420, 70]].forEach(([x, y]) => { rr(c, x - 12, y - 12, 24, 24, 5, "#5a6478"); }); T(c, "집게", 375, 40, 13, SUB);
      if (cur >= 0) { const col = ["#c87533", "#c9ced8", "#8a8f99", "#3a3a3a", "#d8a65a", "#c94f7c", "#7fc6ff", "#cfe8ef"][cur]; rr(c, 330, 64, 90, 12, 5, col, INK, 1.5); T(c, M[cur][0], 375, 100, 16); }
      bulb(c, 200, 70, I > 0 ? Math.min(1, I / .3) : 0); meter(c, 600, 150, I.toFixed(2) + " A");
      if (I > 0) for (let i = 0; i < 18; i++) { const p = along(path), [x, y] = p.at(-(i * p.tot / 18 + off)); if (!(y < 80 && x > 318 && x < 432)) ball(c, x, y, 6, -1); }
      T(c, cur < 0 ? "아래에서 물질을 골라 집게 사이에 끼워요" : I > .2 ? "전류가 잘 흘러요 → 저항이 작아요" : I > 0 ? "전류가 조금 흘러요" : "전류가 거의 흐르지 않아요 → 저항이 커요", 360, 278, 18, cur < 0 ? SUB : G);
    });
    left.append(h("div", { class: "controls" }, M.map((m, i) => btn(m[0], e => { cur = i; tried.add(i); [...e.target.parentNode.children].forEach(b => b.classList.toggle("on", b === e.target)); draw(); if (tried.size >= 5) task("five"); if ([...tried].some(j => M[j][1] > .2) && [...tried].some(j => M[j][1] === 0)) task("both"); }))));
    right.append(h("b", {}, "내 실험 기록"), tb, h("p", { class: "hint" }, "※ 화면의 값은 비교를 위한 모형 값이에요.")); draw();
  },
  /* 7-6 탐구 과정 1·2: 전구 1개 / 직렬 2개 / 병렬 2개 밝기 비교 (교과서 242~244쪽) */
  compare3(box, task) {
    const on = [false, false, false]; let showI = true, showV = false, off = 0, tab = "", step = 0; const why = h("div", { class: "why", "aria-live": "polite" });
    const S = [{ n: "(가) 전구 1개", b: [1], I: [.3], tot: .3, V: [3] }, { n: "(나) 직렬연결", b: [.32, .32], I: [.15, .15], tot: .15, V: [1.5, 1.5] }, { n: "(다) 병렬연결", b: [1, 1], I: [.3, .3], tot: .6, V: [3, 3] }];
    const wrap = h("div", { class: "scrollx" }); box.append(wrap, h("p", { class: "hint onlyphone" }, "← 그림을 옆으로 밀어 세 회로를 모두 보세요 →"));
    stage(wrap, 960, 330, (c, dt) => {
      off += dt * 300;
      S.forEach((s, k) => {
        const x0 = 20 + k * 315, cx = x0 + 145, run = on[k]; rr(c, x0, 6, 290, 318, 18, "#fff", "#ebe8f7", 3); T(c, s.n, cx, 28, 19);
        const P1 = k === 2 ? [[x0 + 40, 250], [x0 + 40, 80], [x0 + 250, 80], [x0 + 250, 250]] : [[x0 + 40, 250], [x0 + 40, 100], [x0 + 250, 100], [x0 + 250, 250]];
        ln(c, [[cx - 60, 250], ...P1.slice(0, 1)], INK, 4); ln(c, P1, INK, 4); ln(c, [[x0 + 250, 250], [cx + 60, 250]], INK, 4);
        if (k === 2) ln(c, [[x0 + 40, 170], [x0 + 250, 170]], INK, 4);
        supply(c, cx, 250, "3 V", true); T(c, run ? "스위치 닫힘" : "스위치 열림", cx, 288, 13, run ? G : SUB);
        const bp = k === 0 ? [[cx, 100]] : k === 1 ? [[cx - 55, 100], [cx + 55, 100]] : [[cx, 80], [cx, 170]];
        const speed = run ? s.tot / .3 : 0;
        if (run) { const paths = k === 2 ? [[[x0 + 40, 250], [x0 + 40, 80], [x0 + 250, 80], [x0 + 250, 250]], [[x0 + 40, 250], [x0 + 40, 170], [x0 + 250, 170], [x0 + 250, 250]]] : [P1]; paths.forEach((pp, j) => { const a = along(pp), n = 9; for (let i = 0; i < n; i++) { const [x, y] = a.at(((i / n) * a.tot + off * (k === 2 ? 1 : speed)) % a.tot); c.fillStyle = CUR; c.beginPath(); c.arc(x, y, 3.5, 0, 7); c.fill(); } }); }
        bp.forEach((p, j) => { bulb(c, p[0], p[1], run ? s.b[j] : 0); if (run && showI) { T(c, s.I[j].toFixed(2) + " A", p[0] + (k === 1 ? 0 : 58), p[1] + (k === 1 ? 38 : 20), 15, "#1f5fa8"); } if (run && showV) T(c, s.V[j] + " V", p[0] + (k === 1 ? 0 : -58), p[1] + (k === 1 ? -38 : 20), 15, "#a3361b"); });
        if (run && showI) T(c, `전원에서 나오는 전류 ${s.tot.toFixed(2)} A`, cx, 310, 14, "#1f5fa8");
      });
    });
    const W = {
      ser: ["직렬연결은 왜 전구 1개일 때보다 어두울까?", [
        "<b>① 길</b>: 전류가 흐르는 길이 <b>하나</b>뿐이라 전류가 두 전구를 <b>차례로</b> 지나야 해요.",
        "<b>② 저항</b>: 전류의 흐름을 방해하는 전구(저항)가 한 줄로 이어져 <b>회로 전체의 저항이 커져요</b>.",
        "<b>③ 전류</b>: 전원 장치의 전압(3 V)은 그대로인데 전체 저항이 커졌으니 <b>전류의 세기 = 전압 ÷ 저항</b>에 따라 회로에 흐르는 전류가 <b>약해져요</b>. (0.30 A → 0.15 A) 길이 하나라 두 전구에 흐르는 전류의 세기는 <b>같아요</b>.",
        "<b>④ 밝기</b>: 각 전구에 흐르는 전류가 약해졌으니 전구 1개일 때보다 <b>어두워요</b>. (전압 보기: 전원의 전압이 두 전구에 <b>나뉘어</b> 걸려요.)"]],
      par: ["병렬연결은 왜 전구 1개일 때와 밝기가 같을까?", [
        "<b>① 길</b>: 전류가 흐르는 길이 <b>둘로 갈라지고</b>, 전구가 각각의 길에 하나씩 있어요. 전구마다 전원 장치에 <b>따로</b> 이어진 셈이에요.",
        "<b>② 전압</b>: 그래서 각 전구에 걸리는 전압이 전구 1개일 때와 <b>같아요</b>. (3 V 그대로)",
        "<b>③ 전류</b>: 전구 하나의 저항도 전구 1개일 때와 같으니 각 전구에는 전구 1개일 때와 <b>같은 세기의 전류</b>가 흘러요. (각각 0.30 A)",
        "<b>④ 밝기</b>: 그래서 각 전구의 밝기는 전구 1개일 때와 <b>같아요</b>.",
        "<b>⑤ 회로 전체</b>: 길이 늘어 <b>회로 전체의 저항은 작아지고</b>, 두 길의 전류가 합쳐져 전원에서 나오는 <b>전체 전류는 커져요</b>. (0.60 A)"]]
    };
    const nb = btn("다음 까닭 보기 ▶", () => { if (!tab) return; step = Math.min(W[tab][1].length, step + 1); say(); }, "tg pri");
    const say = () => { if (!tab) { why.innerHTML = '<b class="t">왜 그럴까?</b><p>세 회로의 스위치를 닫아 밝기를 비교한 뒤, 아래 단추로 <b>까닭</b>을 하나씩 열어 보세요.</p><p class="hint">비유: 직렬은 한 줄 길에 좁은 문이 2개 있는 것, 병렬은 문 2개가 나란히 있어 사람들이 나뉘어 지나가는 것과 비슷해요.</p>'; nb.hidden = true; return; } const [t, L] = W[tab]; why.innerHTML = `<b class="t">${t}</b><ol>${L.slice(0, step).map(x => `<li>${x}</li>`).join("")}</ol>`; nb.hidden = step >= L.length; if (step >= L.length) task(tab); };
    const cl = S.map((s, k) => btn(s.n + " 스위치 닫기", e => { on[k] = !on[k]; e.target.classList.toggle("on", on[k]); e.target.textContent = s.n + (on[k] ? " 스위치 열기" : " 스위치 닫기"); if (on.every(Boolean)) task("close"); }));
    const tI = btn("전류 보기", () => { showI = !showI; tI.classList.toggle("on", showI); }); tI.classList.add("on"); const tV = btn("전압 보기", () => { showV = !showV; tV.classList.toggle("on", showV); });
    box.append(h("div", { class: "controls" }, cl), h("div", { class: "controls" }, tI, tV, h("span", { class: "hint" }, "(파란 글씨: 전구에 흐르는 전류, 갈색 글씨: 전구에 걸리는 전압, 모형 값)")), seg([["", "까닭 숨기기"], ["ser", "직렬은 왜 어두울까?"], ["par", "병렬은 왜 밝기가 같을까?"]], "", v => { tab = v; step = v ? 1 : 0; say(); }), why, h("div", { class: "controls" }, nb)); say();
  },
  /* 7-6 그림 7-13: 멀티탭과 병렬연결 */
  multitap(box, task) {
    const A = [["LED 스탠드", 10, "스탠드"], ["노트북", 60, "노트북"], ["헤어드라이어", 1500, "드라이어"], ["전기 주전자", 1800, "주전자"], ["전기난로", 2000, "전기난로"], ["휴대 전화 충전기", 15, "충전기"]], on = new Set(); let off = 0; const info = out(), MAX = 16;
    const amp = w => w / 220;
    stage(box, 720, 300, (c, dt, tt) => {
      const I = [...on].reduce((s, i) => s + amp(A[i][1]), 0), over = I > MAX; off += dt * (20 + I * 30);
      ln(c, [[40, 250], [120, 250]], over ? (Math.sin(tt * 10) > 0 ? RED : "#ff9a9a") : "#5a6478", 8 + Math.min(10, I)); rr(c, 14, 226, 30, 48, 6, "#eee", INK); T(c, "콘센트", 30, 290, 12, SUB);
      rr(c, 120, 226, 560, 48, 14, "#f6f6f8", INK); A.forEach((a, i) => { const x = 165 + i * 92; rr(c, x - 20, 238, 40, 24, 8, on.has(i) ? "#d3f5d5" : "#fff", "#8a86a8", 2); if (on.has(i)) { ln(c, [[x, 238], [x, 160]], "#5a6478", 4); rr(c, x - 42, 96, 84, 64, 12, "#fff0b3", INK, 2.5); T(c, a[2], x, 116, 13); T(c, a[1] + " W", x, 134, 13, "#c22f3a"); T(c, "220 V", x, 150, 12, "#a3361b"); for (let k = 0; k < 2; k++) { const y = 230 - ((off * .6 + k * 35) % 70); c.fillStyle = CUR; c.beginPath(); c.arc(x + 6, y, 3, 0, 7); c.fill(); } } });
      rr(c, 160, 14, 400, 56, 14, over ? "#ffe0de" : "#eef7ff", over ? RED : "#9cc3ea", 3); T(c, `멀티탭 전선에 흐르는 전류: ${I.toFixed(1)} A  (최대 ${MAX} A)`, 360, 34, 17, over ? RED : "#1f5fa8"); T(c, over ? "⚠ 과도하게 센 전류! 전선이 뜨거워져 화재가 날 수 있어요" : "켜는 기구가 늘수록 전류가 모여 커져요", 360, 56, 14, over ? RED : SUB);
    });
    const bs = A.map((a, i) => h("button", { type: "button", class: "ap", onclick: () => { const was = on.has(i); was ? on.delete(i) : on.add(i); bs[i].classList.toggle("on", on.has(i)); if (was && on.size >= 1) task("each"); const I = [...on].reduce((s, j) => s + amp(A[j][1]), 0); if (I > MAX) task("over"); info.innerHTML = I > MAX ? "전기 기구는 서로 <b>병렬연결</b>되어 있어 기구마다 흐르는 전류가 멀티탭 전선에서 <b>모여요</b>. 많은 기구를 한꺼번에 쓰면 전선에 <b>과도하게 센 전류</b>가 흘러 위험해요." : was && on.size ? "기구 하나를 꺼도 다른 기구는 <b>그대로</b> 켜져 있고, 걸리는 전압도 <b>220 V 그대로</b>예요. 병렬연결이라 다른 기구의 영향을 받지 않아요." : "기구를 켤 때마다 각 기구에는 똑같이 <b>220 V</b>가 걸려요. 기구를 하나 꺼 보세요."; } }, h("b", {}, a[0]), h("em", {}, a[1] + " W")));
    box.append(h("div", { class: "apps" }, bs), info); info.innerHTML = "기구를 눌러 멀티탭에 꽂아 켜 보세요. 여러 개를 켰다가 하나를 꺼 보세요.";
  },
  /* 7-7 그림 7-14: 전기 에너지의 전환과 손실 */
  convert(box, task) {
    const A = { "선풍기": [["운동", 75, GR], ["열", 20, "#ff8f45"], ["소리", 5, "#7a5cff"]], "전기난로": [["열", 90, "#ff8f45"], ["빛", 10, "#ffc400"]], "세탁기": [["운동", 65, GR], ["열", 25, "#ff8f45"], ["소리", 10, "#7a5cff"]], "전기밥솥": [["열", 95, "#ff8f45"], ["소리·빛", 5, "#7a5cff"]], "텔레비전": [["빛", 35, "#ffc400"], ["소리", 10, "#7a5cff"], ["열", 55, "#ff8f45"]], "백열전구": [["빛", 5, "#ffc400"], ["열", 95, "#ff8f45"]], "LED 전등": [["빛", 40, "#ffc400"], ["열", 60, "#ff8f45"]] };
    const MAIN = { "선풍기": "운동", "전기난로": "열", "세탁기": "운동", "전기밥솥": "열", "텔레비전": "빛", "백열전구": "빛", "LED 전등": "빛" };
    let cur = "선풍기"; const seen = new Set([cur]); const info = out();
    stage(box, 720, 270, c => {
      const L = A[cur]; rr(c, 30, 70, 150, 130, 16, "#ffe48a", INK); T(c, "전기 에너지", 105, 120, 18); T(c, "100", 105, 150, 24);
      let y = 30; L.forEach(([n, v, col]) => { const hgt = Math.max(10, v * 1.8), main = n === MAIN[cur] || n.startsWith(MAIN[cur]); c.fillStyle = col; c.globalAlpha = main ? .85 : .45; c.beginPath(); c.moveTo(180, 70 + (y - 30) * 130 / 230); c.bezierCurveTo(330, 70 + (y - 30) * 130 / 230, 330, y, 470, y); c.lineTo(470, y + hgt); c.bezierCurveTo(330, y + hgt, 330, 70 + (y + hgt - 30) * 130 / 230, 180, 70 + (y + hgt - 30) * 130 / 230); c.fill(); c.globalAlpha = 1; T(c, `${n} 에너지 ${v}`, 480, y + hgt / 2, 17, INK, "left"); if (main) T(c, "← 주로 쓰는 에너지", 640, y + hgt / 2, 13, G, "left"); y += hgt + 8; });
      T(c, `${cur}: 전기 에너지가 어떤 에너지로 바뀔까? (예시 값)`, 360, 252, 16, SUB);
    });
    box.append(h("div", { class: "controls" }, Object.keys(A).map(k => { const b = btn(k, () => { cur = k; seen.add(k); [...b.parentNode.children].forEach(x => x.classList.toggle("on", x === b)); if (seen.size >= 4) task("four"); if (seen.has("백열전구") && seen.has("LED 전등")) task("bulb"); say(); }); if (k === cur) b.classList.add("on"); return b; })), info);
    const say = () => { info.innerHTML = cur === "백열전구" ? "백열전구는 전기 에너지 대부분이 <b>열에너지</b>로 바뀌어 손실돼요. 그래서 오래 켜 두면 매우 뜨거워요." : cur === "LED 전등" ? "LED 전등은 같은 밝기를 내면서 열로 손실되는 에너지가 <b>적어</b> 백열전구보다 효율적이에요." : `${cur}는 전기 에너지를 주로 <b>${MAIN[cur]} 에너지</b>로 바꾸어 쓰지만, 다른 에너지로도 바뀌어 일부는 <b>손실</b>돼요.`; }; say();
  },
  /* 7-8 탐구 과정 3·4: 우리 집 전기 에너지 절약 계획 */
  plan(box, task) {
    const R = [["에어컨", 1800, 4], ["전등 6개", 180, 5], ["텔레비전", 150, 4], ["컴퓨터", 250, 3], ["세탁기", 500, 1], ["꽂아 둔 플러그(대기 전력)", 30, 24]];
    const ACT = [["에어컨 설정 온도를 알맞게 하고 하루 1시간 덜 켜기", r => { r[0][2] = 3; }], ["전등을 LED 전등으로 바꾸기 (소비 전력 절반)", r => { r[1][1] = 90; }], ["안 쓰는 플러그 뽑기 (대기 전력 줄이기)", r => { r[5][2] = 8; }], ["텔레비전 보는 시간 1시간 줄이기", r => { r[2][2] = 3; }], ["에너지 소비 효율 1등급 에어컨으로 바꾸기", r => { r[0][1] = 1500; }], ["빨래를 모아 세탁기 돌리는 횟수 줄이기", r => { r[4][2] = .5; }]];
    const pick = new Set(), base = R.reduce((s, r) => s + r[1] * r[2], 0), rows = h("div"), sum = h("p", { class: "big" }), bar = h("i");
    const draw = () => { const r = R.map(x => [...x]); ACT.forEach((a, i) => { if (pick.has(i)) a[1](r); }); const tot = r.reduce((s, x) => s + x[1] * x[2], 0), save = Math.round((1 - tot / base) * 100);
      rows.innerHTML = '<table class="mt"><tr><th>전기 기구</th><th>소비 전력 × 하루 사용 시간</th><th style="width:40%">하루에 쓰는 전기 에너지</th></tr>' + r.map(x => `<tr><td>${x[0]}</td><td>${x[1]} W × ${x[2]}시간</td><td style="text-align:left"><span style="display:inline-block;height:14px;border-radius:7px;background:#ff8f45;width:${Math.max(2, x[1] * x[2] / 7200 * 100)}%"></span></td></tr>`).join("") + "</table>";
      bar.style.width = (tot / base * 100) + "%"; sum.innerHTML = `처음보다 <b style="color:${save >= 20 ? "#0b6b33" : "#c22f3a"}">${save}%</b> 줄였어요 ${save >= 20 ? "🎉 목표 달성!" : "(목표: 20% 이상)"}`; if (pick.size >= 3) task("pick3"); if (save >= 20) task("goal"); };
    const bs = ACT.map((a, i) => h("button", { type: "button", class: "bin", onclick: () => { pick.has(i) ? pick.delete(i) : pick.add(i); bs[i].classList.toggle("on", pick.has(i)); draw(); } }, a[0]));
    box.append(h("div", { class: "side" }, rows, h("div", {}, h("b", {}, "실천 방법 고르기 (여러 개)"), h("div", { class: "bins" }, bs), h("div", { class: "meter" }, h("div", { class: "mb" }, bar)), sum, h("p", { class: "hint" }, "※ 전기 에너지는 소비 전력이 클수록, 오래 쓸수록 많이 써요. 표의 값은 예시예요.")))); draw();
  },
  /* 7-9 철 가루와 나침반으로 보는 자기장 (그림 7-16, 7-17). 지도서에 따라 자기력선은 그리지 않는다 */
  filings(box, task) {
    let mode = "bar", dots = [], age = 0; const comps = [], seen = new Set(); const info = out();
    const cx = 360, cy = 160, L = 110; const nR = () => mode !== "coilB"; // 막대자석·코일 A는 오른쪽이 N극
    const B = (x, y) => { const s = nR() ? 1 : -1; let bx = 0, by = 0; [[cx + L, s], [cx - L, -s]].forEach(([px, q]) => { const dx = x - px, dy = y - cy, r3 = Math.pow(dx * dx + dy * dy + 80, 1.5); bx += q * dx / r3; by += q * dy / r3; }); return [bx, by]; };
    const inside = (x, y) => Math.abs(x - cx) < L + 24 && Math.abs(y - cy) < 34;
    const s = stage(box, 720, 320, (c, dt) => {
      age = Math.min(1, age + dt * 1.2);
      if (mode === "bar") { rr(c, cx - L - 20, cy - 26, L + 20, 52, 6, N); rr(c, cx, cy - 26, L + 20, 52, 6, P); T(c, "S", cx - L + 10, cy, 26, "#fff"); T(c, "N", cx + L - 10, cy, 26, "#fff"); }
      else { for (let i = 0; i < 9; i++) { const x = cx - L + 10 + i * 26; c.lineWidth = 6; c.beginPath(); c.ellipse(x, cy, 10, 34, 0, -1.57, 1.57); c.strokeStyle = "#f3cf9f"; c.stroke(); c.beginPath(); c.ellipse(x, cy, 10, 34, 0, 1.57, 4.71); c.strokeStyle = "#e08a2b"; c.stroke(); arrow(c, x - 9, cy + (mode === "coilA" ? -12 : 12), x - 9, cy + (mode === "coilA" ? 12 : -12), CUR, 2.5); } T(c, nR() ? "N" : "S", cx + L + 40, cy - 40, 26, nR() ? P : N); T(c, nR() ? "S" : "N", cx - L - 40, cy - 40, 26, nR() ? N : P); T(c, "빨간 화살표: 앞쪽 도선의 전류 방향", cx, cy + 62, 14, CUR); }
      dots.forEach(d => { const [bx, by] = B(d.x, d.y), a = Math.atan2(by, bx), q = d.a0 + (a - d.a0) * age, l = 6; ln(c, [[d.x - Math.cos(q) * l, d.y - Math.sin(q) * l], [d.x + Math.cos(q) * l, d.y + Math.sin(q) * l]], "#5a5a66", 2); });
      comps.forEach(([x, y]) => { const [bx, by] = B(x, y), a = Math.atan2(by, bx); c.beginPath(); c.arc(x, y, 22, 0, 7); c.fillStyle = "#fff"; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); ln(c, [[x, y], [x + Math.cos(a) * 17, y + Math.sin(a) * 17]], P, 5); ln(c, [[x, y], [x - Math.cos(a) * 17, y - Math.sin(a) * 17]], N, 5); });
      T(c, mode === "bar" ? "막대자석" : "전류가 흐르는 코일", cx, 22, 19); T(c, "빈 곳을 누르면 나침반을 놓아요 (빨간 쪽이 N극)", cx, 306, 14, SUB);
    });
    s.cv.addEventListener("click", e => { const p = s.at(e); if (inside(p.x, p.y)) return; comps.push([p.x, p.y]); if (comps.length > 4) comps.shift(); if (comps.length >= 2) task("cmp"); });
    const sprinkle = () => { dots = []; for (let i = 0; i < 1100; i++) { const x = 20 + Math.random() * 680, y = 40 + Math.random() * 250; if (!inside(x, y)) dots.push({ x, y, a0: Math.random() * 6.28 }); } age = 0; seen.add(mode); task(mode === "bar" ? "bar" : "coil"); info.innerHTML = mode === "bar" ? "철 가루가 자석의 두 극 근처에 많이 모이고, 한 극에서 다른 극으로 이어지는 모양으로 늘어서요." : "전류가 흐르는 코일 주위의 철 가루 모양이 <b>막대자석 주위와 비슷해요</b>! 코일의 양쪽 끝이 자석의 N극, S극처럼 돼요." + (seen.has("bar") ? "" : " 막대자석과도 비교해 보세요."); };
    box.append(seg([["bar", "막대자석"], ["coilA", "코일 (전류 한쪽으로)"], ["coilB", "코일 (전류 반대로)"]], "bar", v => { mode = v; dots = []; comps.length = 0; info.innerHTML = v === "coilB" ? "전류의 방향을 바꾸면 코일의 N극과 S극이 바뀌어요. 나침반을 놓아 확인해 보세요." : ""; }), h("div", { class: "controls" }, btn("철 가루 뿌리고 톡톡 두드리기", sprinkle, "tg pri"), btn("나침반 모두 치우기", () => { comps.length = 0; })), info);
  },
  /* 7-9 전자석 기중기 (교과서 254쪽) */
  crane(box, task) {
    let I = 0, pos = 0, px = 0, held = 0, inTruck = 0, pile = 14; const got = new Set(); const info = out();
    stage(box, 720, 300, (c, dt) => {
      px += (pos - px) * Math.min(1, dt * 3); const x = 170 + px * 380;
      ln(c, [[60, 290], [60, 30], [640, 30]], "#ffb000", 12); ln(c, [[x, 30], [x, 120]], "#5a6478", 3);
      rr(c, x - 44, 120, 88, 40, 8, "#8a8f99", INK); for (let i = 0; i < 6; i++) ln(c, [[x - 38 + i * 15, 118], [x - 30 + i * 15, 162]], "#e08a2b", 4); if (I) T(c, "N", x - 52, 140, 16, P);
      const scrap = (sx, sy, k) => { c.save(); c.translate(sx, sy); c.rotate(k); rr(c, -14, -6, 28, 12, 3, "#7d8494", "#4c5260", 1.5); c.restore(); };
      for (let i = 0; i < pile; i++) scrap(130 + (i % 5) * 20, 262 - Math.floor(i / 5) * 12, i * .7);
      for (let i = 0; i < held; i++) scrap(x - 30 + (i % 4) * 20, 168 + Math.floor(i / 4) * 12, i * 1.1);
      rr(c, 470, 220, 170, 60, 8, "#4fa3e0", INK); for (let i = 0; i < inTruck; i++) scrap(490 + (i % 7) * 20, 226 + Math.floor(i / 7) * 10, i); T(c, "트럭", 555, c.ph ? 294 : 292, 13, c.ph ? INK : "#fff");
      T(c, I === 0 ? "전류가 흐르지 않아 자석이 아니에요" : I === 1 ? "전류가 약해 자기장이 약해요" : "전류가 세서 자기장이 세요", 360, 60, 17, I ? G : SUB);
    }, { auto: 1, v: [[40, 14, 640, 296]] });
    const upd = () => { if (I && pos === 0 && held === 0 && pile > 0) { held = Math.min(pile, I === 1 ? 3 : 8); pile -= held; got.add(I); task("pick"); if (got.size === 2) task("strong"); info.innerHTML = `고철 ${held}개를 들어 올렸어요. 전류가 ${I === 2 ? "셀수록 자기장이 세져 더 많이" : "약하면 자기장이 약해 조금만"} 들어요.`; } if (!I && held) { if (pos === 1) { inTruck += held; task("drop"); info.innerHTML = "전류를 끊으니 자기장이 사라져 고철을 <b>내려놓았어요</b>. 전자석은 전류로 자기장을 켜고 끌 수 있어요."; } else { pile += held; info.innerHTML = "전류를 끊으니 고철이 다시 떨어졌어요."; } held = 0; } if (pile === 0 && !held) { pile = 14; inTruck = 0; } };
    box.append(seg([[0, "전류 끊기"], [1, "전류 약하게"], [2, "전류 세게"]], 0, v => { I = v; upd(); }), seg([[0, "고철 더미 위로"], [1, "트럭 위로"]], 0, v => { pos = v; setTimeout(upd, 600); }), info); info.innerHTML = "고철 더미 위에서 전류를 흘려 들어 올리고, 트럭 위로 옮겨 전류를 끊어 보세요. 약하게·세게 둘 다 해 보세요.";
  },
  /* 7-10 더 해 보기: 말굽자석 사이 알루미늄 포일 (교과서 257쪽) */
  foil(box, task) {
    let I = 0, mag = 1, b = 0; const info = out();
    stage(box, 720, 300, (c, dt) => {
      const tg = I * mag * 46; b += (tg - b) * Math.min(1, dt * 5);
      rr(c, 300, 40, 120, 90, 10, mag > 0 ? P : N); T(c, mag > 0 ? "N" : "S", 360, 70, 26, "#fff"); T(c, "뒤쪽 극", 360, 108, 13, "#fff");
      ln(c, [[60, 150], [250, 150]], "#8a86a8", 4); ln(c, [[470, 150], [660, 150]], "#8a86a8", 4); rr(c, 236, 138, 22, 24, 4, "#5a6478"); rr(c, 462, 138, 22, 24, 4, "#5a6478");
      c.beginPath(); c.moveTo(258, 150); c.quadraticCurveTo(360, 150 + b * 2, 462, 150); c.strokeStyle = "#b8bfcc"; c.lineWidth = 10; c.stroke(); c.strokeStyle = "#8790a0"; c.lineWidth = 2; c.stroke();
      if (I) { arrow(c, I > 0 ? 300 : 420, 150 + b * .9 - 18, I > 0 ? 420 : 300, 150 + b * .9 - 18, CUR, 4); T(c, "전류", 360, 150 + b * .9 - 38, 14, CUR); arrow(c, 560, 150, 560, 150 + Math.sign(b) * 60, GR, 5); T(c, "힘", 590, 150 + Math.sign(b) * 40, 16, G); }
      c.globalAlpha = .85; rr(c, 300, 178, 120, 90, 10, mag > 0 ? N : P); c.globalAlpha = 1; T(c, mag > 0 ? "S" : "N", 360, 220, 26, "#fff"); T(c, "앞쪽 극", 360, 252, 13, "#fff");
      T(c, "알루미늄 포일", 120, 132, 14, SUB); T(c, I === 0 ? "전류가 흐르지 않아 포일이 그대로예요" : `포일이 ${b > 0 ? "아래로" : "위로"} 움직여요`, 360, 22, 18, I ? G : SUB);
    });
    let seen = new Set(); const chk = () => { if (!I) return; seen.add(I + "," + mag); task("a"); if ([...seen].some(s => s.startsWith("1," + mag)) && [...seen].some(s => s.startsWith("-1," + mag))) task("rev"); if (seen.size >= 2 && [...seen].some(s => s.endsWith(",1")) && [...seen].some(s => s.endsWith(",-1"))) task("flip"); info.innerHTML = "자기장 안에서 전류가 흐르는 포일은 힘을 받아요. <b>전류의 방향</b>이나 <b>자석의 극(자기장의 방향)</b>을 바꾸면 힘의 방향도 <b>반대</b>가 돼요."; };
    box.append(seg([[0, "전류 끊기"], [1, "전류 왼쪽→오른쪽"], [-1, "전류 오른쪽→왼쪽"]], 0, v => { I = v; chk(); }), seg([[1, "자석: N극이 뒤쪽"], [-1, "자석 뒤집기: S극이 뒤쪽"]], 1, v => { mag = v; chk(); }), info);
  },
  /* 7-11 그림 7-20: 전동기의 원리 단계별로 보기 */
  motorStep(box, task) {
    const ST = [[-90, 1, "① 코일에 전류가 흘러 코일이 자석처럼 돼요. 코일의 N극(●)은 오른쪽 자석의 S극에 끌리고 왼쪽 N극에는 밀려 시계 방향으로 돌아요."], [0, 1, "② 코일의 N극과 자석의 S극이 마주 봐 서로 끌어당겨요. 이대로면 코일이 여기서 멈춰 버려요!"], [0, -1, "③ 바로 이때 코일에 흐르는 전류의 방향이 바뀌어 코일의 N극과 S극이 바뀌어요. 이제 같은 극끼리 마주 봐 서로 밀어 내요."], [90, -1, "④ 밀어 내는 힘으로 코일이 계속 돌아요."], [180, -1, "⑤ 반 바퀴를 돌아 다시 다른 극끼리 마주 봐 끌어당겨요. 또 멈추려 해요!"], [180, 1, "⑥ 전류의 방향이 다시 바뀌어 극이 바뀌고, 같은 극끼리 밀어 내요."], [270, 1, "⑦ 이렇게 반 바퀴마다 전류의 방향이 바뀌어 코일이 같은 방향으로 계속 돌아요. 한 바퀴 완성!"]];
    let k = 0, ang = -90; const info = out(), flips = new Set();
    stage(box, 720, 300, (c, dt) => {
      const tg = ST[k][0]; ang += (tg - ang) * Math.min(1, dt * 4); const d = ST[k][1], cx = 360, cy = 150, r = 90, a = ang * Math.PI / 180;
      rr(c, 60, 100, 120, 100, 10, P); T(c, "N", 120, 150, 40, "#fff"); rr(c, 540, 100, 120, 100, 10, N); T(c, "S", 600, 150, 40, "#fff");
      const ex = Math.cos(a) * r, ey = Math.sin(a) * r; ln(c, [[cx - ex, cy - ey], [cx + ex, cy + ey]], "#e08a2b", 16);
      const pole = (x, y, n) => { c.beginPath(); c.arc(x, y, 24, 0, 7); c.fillStyle = n ? P : N; c.fill(); T(c, n ? "N" : "S", x, y, 20, "#fff"); };
      pole(cx + ex, cy + ey, d > 0); pole(cx - ex, cy - ey, d < 0); c.fillStyle = "#fff"; c.beginPath(); c.arc(cx + ex * .62, cy + ey * .62, 6, 0, 7); c.fill();
      c.beginPath(); c.arc(cx, cy, 10, 0, 7); c.fillStyle = INK; c.fill(); arrow(c, cx + 128, cy - 98, cx + 150, cy - 70, "#7a5cff", 4); T(c, "회전 방향", cx + 150, cy - 112, 14, "#7a5cff");
      T(c, `전류 방향 ${d > 0 ? "A" : "B"}`, cx, 285, 16, d > 0 ? "#1f5fa8" : "#a3361b");
    });
    const say = () => { info.innerHTML = ST[k][2]; }; say();
    box.append(h("div", { class: "controls" }, btn("◀ 처음으로", () => { k = 0; ang = -90; say(); }), btn("다음 단계 ▶", () => { if (k === ST.length - 1) { k = 0; ang = -90; } else k++; if (k === 2 || k === 5) { flips.add(k); task("flip"); } if (k === ST.length - 1) task("turn"); say(); }, "tg pri")), info);
  },
  /* 7-11 그림 7-21: 스피커의 구조 */
  speaker(box, task) {
    let m = 0, x = 0, ph = 0; const info = out();
    stage(box, 720, 280, (c, dt, t) => {
      const f = m === 3 ? 3 : m === 4 ? 9 : 0; ph += dt * f * 6.283; const tg = m === 1 ? 14 : m === 2 ? -14 : (m >= 3 ? Math.sin(ph) * 14 : 0); x += (tg - x) * Math.min(1, dt * (m >= 3 ? 30 : 8));
      rr(c, 90, 100, 90, 80, 8, P); T(c, "N", 135, 140, 28, "#fff"); rr(c, 60, 70, 30, 140, 6, N); T(c, "S", 75, 140, 18, "#fff"); T(c, "고정된 자석", 120, 236, 14, SUB);
      for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(205 + x + i * 9, 140, 6, 34, 0, 0, 7); c.strokeStyle = "#e08a2b"; c.lineWidth = 4; c.stroke(); } T(c, "코일", 225 + x, 90, 14, SUB);
      c.beginPath(); c.moveTo(250 + x, 115); c.lineTo(360 + x, 50); c.lineTo(360 + x, 230); c.lineTo(250 + x, 165); c.closePath(); c.fillStyle = "#cfd3de"; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); T(c, "진동판", 330 + x, 250, 14, SUB);
      if (m >= 3) for (let i = 0; i < 6; i++) { const r = ((t * (m === 4 ? 160 : 70) + i * 50) % 300); c.globalAlpha = Math.max(0, 1 - r / 300); c.beginPath(); c.arc(360, 140, 30 + r, -.6, .6); c.strokeStyle = "#7a5cff"; c.lineWidth = 4; c.stroke(); c.globalAlpha = 1; }
      T(c, ["전류가 흐르지 않아요", "코일이 힘을 받아 진동판이 한쪽으로 밀려요", "전류가 반대로 흘러 진동판이 반대쪽으로 움직여요", "전류의 방향이 바뀔 때마다 진동판이 떨려 소리가 나요 (낮은 소리)", "더 빨리 바뀌면 더 빨리 떨려요 (높은 소리)"][m], 360, 22, 17, m ? G : SUB);
    });
    box.append(seg([[0, "전류 끊기"], [1, "전류 한쪽 방향"], [2, "전류 반대 방향"], [3, "방향이 계속 바뀜 (느리게)"], [4, "방향이 계속 바뀜 (빠르게)"]], 0, v => { m = v; if (v === 1) task("one"); if (v === 2) task("rev"); if (v >= 3) task("alt"); info.innerHTML = v >= 3 ? "스피커의 코일에 흐르는 전류의 방향이 바뀌면 코일이 받는 <b>힘의 방향</b>이 바뀌어 진동판이 앞뒤로 <b>진동</b>해요. 이 진동이 공기를 떨게 해 소리가 나요." : v ? "자기장 안에서 전류가 흐르는 코일은 힘을 받아요. 전류의 방향에 따라 힘의 방향이 달라요." : ""; }), info);
  }
};

/* 7-4 니크롬선 측정 (mode R: 저항과 전류, V: 전압과 전류) */
function nich(box, task, mode) {
  const Rv = { s: 15, l: 30 }; let wire = mode === "R" ? "s" : "l", V = mode === "R" ? 1.5 : 0, closed = false, off = 0; const rec = {}; const info = out(), tb = h("table", { class: "mt" });
  const I = () => closed ? V / Rv[wire] : 0;
  const left = h("div"), right = h("div"); box.append(h("div", { class: "side" }, left, right));
  stage(left, 720, 270, (c, dt) => {
    off += dt * I() * 600; const path = [[110, 70], [610, 70], [610, 210], [110, 210], [110, 70]];
    ln(c, path, INK, 4); if (!closed) { ln(c, [[150, 200], [150, 222]], "#fffdf5", 10); ln(c, [[150, 222], [130, 190]], INK, 4); } T(c, closed ? "스위치 닫힘" : "스위치 열림", 150, 246, 13, SUB);
    const w = wire === "s" ? 120 : 240; ln(c, [[360 - w / 2, 70], [360 + w / 2, 70]], "#fffdf5", 8); for (let x = 0, y = 0; x < w; x += 10, y++) ln(c, [[360 - w / 2 + x, 70 + (y % 2 ? 10 : -10)], [360 - w / 2 + x + 10, 70 + (y % 2 ? -10 : 10)]], "#c2416b", 4); T(c, wire === "s" ? "짧은 니크롬선" : "긴 니크롬선", 360, 30, 18);
    ln(c, [[360 - w / 2, 70], [360 - w / 2, 118], [300, 118]], "#7d8494", 2.5); ln(c, [[360 + w / 2, 70], [360 + w / 2, 118], [420, 118]], "#7d8494", 2.5); rr(c, 300, 100, 120, 38, 8, "#ffe8f0", INK, 2); T(c, `${closed ? V.toFixed(1) : "0.0"} V`, 360, c.ph ? 119 : 114, 16); T(c, "디지털 전압계", 360, c.ph ? 156 : 130, 10, SUB);
    supply(c, 360, 210, V.toFixed(1) + " V"); meter(c, 610, 140, Math.round(I() * 1000) + " mA", "디지털 전류계");
    if (I()) for (let i = 0; i < 16; i++) { const a = along(path), [x, y] = a.at(-(i * a.tot / 16 + off)); if (!(y < 80 && Math.abs(x - 360) < w / 2 + 4)) ball(c, x, y, 5, -1); }
  });
  const draw = () => { if (mode === "R") tb.innerHTML = `<tr><th>구분</th><th>짧은 니크롬선</th><th>긴 니크롬선</th></tr><tr><th>전류의 세기(mA)</th><td>${rec.s ?? ""}</td><td>${rec.l ?? ""}</td></tr>`; else { const vs = [0, 1.5, 3, 4.5, 6]; tb.innerHTML = `<tr><th>전압(V)</th>${vs.map(v => `<th>${v}</th>`).join("")}</tr><tr><th>전류(mA)</th>${vs.map(v => `<td>${rec[v] ?? ""}</td>`).join("")}</tr>`; } };
  const measure = () => { closed = true; const a = Math.round(V / Rv[wire] * 1000); if (mode === "R") { rec[wire] = a; task(wire === "s" ? "short" : "long"); info.innerHTML = rec.s !== undefined && rec.l !== undefined ? "전압이 같을 때 <b>긴 니크롬선</b>에 더 약한 전류가 흘러요 → 긴 니크롬선의 <b>저항이 더 커요</b>." : `${wire === "s" ? "짧은" : "긴"} 니크롬선: ${a} mA. 이제 ${wire === "s" ? "긴" : "짧은"} 니크롬선으로 바꾸어 재어 보세요.`; } else { rec[V] = a; if ([0, 1.5, 3, 4.5, 6].every(v => rec[v] !== undefined)) { task("all"); info.innerHTML = "전압이 <b>2배, 3배, 4배</b>가 되면 전류의 세기도 <b>2배, 3배, 4배</b>가 돼요."; } else info.innerHTML = `${V} V일 때 ${a} mA. 다른 전압도 재어 보세요.`; } draw(); setTimeout(() => { closed = false; }, 1600); };
  if (mode === "R") left.append(seg([["s", "짧은 니크롬선"], ["l", "긴 니크롬선"]], "s", v => { wire = v; closed = false; }), h("div", { class: "controls" }, h("b", {}, "전원 장치 1.5 V"), btn("스위치 닫고 전류 재기", measure, "tg pri")));
  else left.append(seg([[0, "0 V"], [1.5, "1.5 V"], [3, "3 V"], [4.5, "4.5 V"], [6, "6 V"]], 0, v => { V = v; closed = false; }), h("div", { class: "controls" }, h("b", {}, "긴 니크롬선"), btn("스위치 닫고 전류 재기", measure, "tg pri")));
  right.append(h("b", {}, "측정 결과 기록"), tb, info, h("p", { class: "hint" }, "니크롬선이 뜨거워지면 저항이 달라지므로, 눈금을 읽으면 스위치를 바로 열어요. (화면에서도 잠시 뒤 저절로 열려요)")); draw();
}
