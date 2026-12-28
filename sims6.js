/* 6단원 추가 탐구 모형 (2026-12-05). 차시마다 탐구·참여 활동을 2~3개로 늘리며 만든 모형들.
   교과서(비상교육 중학교 과학 2, 191~220쪽)의 탐구·해 보기·더 해 보기·사고력 문제를 화면에서 해 볼 수 있게 다시 만들었다.
   지도서에 따라: 검출 색은 외우기보다 '색 변화가 있는가'로 판단하게 하고, 소화효소는 아밀레이스·펩신·트립신·라이페이스만,
   융털의 모세혈관/암죽관으로 흡수되는 영양소는 나누지 않으며, 흉강의 압력 변화와 심장박동의 원리는 다루지 않는다.
   각 함수는 box 안에 모형을 만들고, task(이름)을 부르면 할 일 하나를 해낸 것으로 친다 */
import { h } from "./fb.js";
import { stage, T, rr, ln, arrow, seg, INK } from "./sims.js";
const SUB = "#58547a", OK = "#0b6b33", RD = "#d93a47", BL = "#2265c9", GOLD = "#e0a800";
const dot = (c, x, y, r, f, s, lw = 2) => { c.beginPath(); c.arc(x, y, r, 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
const side = (box, left, right) => box.append(h("div", { class: "side" }, left, right));
const note = () => h("div", { class: "why", "aria-live": "polite" });
const btn = (t, f, cls = "tg") => h("button", { type: "button", class: cls, onclick: f }, t);
const ctl = (...a) => h("div", { class: "controls" }, ...a);
/* 휴대폰에서는 그림을 키우고 옆으로 밀어 보게 한다 (눌러야 하는 그림용, lesson.css .scrollx) */
const wide = box => { const w = h("div", { class: "scrollx" }); box.append(w, h("p", { class: "hint onlyphone" }, "← 그림을 옆으로 밀어 보세요 →")); return w; };
const near = (p, x, y, r) => Math.hypot(p.x - x, p.y - y) < r;
const RG = [["녹말", "아이오딘-아이오딘화 칼륨", "#c9a64a", "#2b2f8a"], ["단백질", "수산화 나트륨+황산구리", "#9ecbff", "#7b3fa8"], ["지방", "수단Ⅲ", "#f0a67a", "#e8303a"], ["당", "베네딕트(가열)", "#5b8be0", "#e0662a"]];

export const SIMS6 = {
  /* 6-1 더 해 보기: 여러 가지 음식물의 영양소 검출 + 사고력(탄산수와 사이다 구별) */
  foodtest(box, task) {
    const F = [["밥", [0]], ["포도당 사탕", [3]], ["달걀흰자", [1]], ["땅콩", [1, 2]], ["우유", [1, 2, 3]], ["사과즙", [3]], ["음료 A", []], ["음료 B", [3]]];
    const drop = F.map(() => new Set()), heat = F.map(() => false); let f = 0, ans = -1; const info = note(), left = h("div");
    const done = i => drop[i].size === 4 && heat[i];
    const cv = stage(left, 480, 250, c => {
      T(c, F[f][0], 240, 24, 20); T(c, "칸을 눌러 검출 용액을 떨어뜨려요", 240, 50, 13, SUB, "center", 400);
      RG.forEach((r, i) => {
        const x = 60 + i * 120, y = 140, d = drop[f].has(i), pos = F[f][1].includes(i), show = d && (i < 3 || heat[f]);
        T(c, r[0] + " 검출", x, 80, 15); dot(c, x, y, 40, !d ? "#f6f8fb" : show && pos ? r[3] : r[2], "#b8bccb", 3);
        if (!d) T(c, "누르기", x, y, 13, SUB, "center", 400);
        T(c, !d ? "" : !show ? "가열 전" : pos ? "변화 있음 ○" : "변화 없음 ×", x, 205, 14, !show ? SUB : pos ? OK : SUB);
      });
      if (drop[f].has(3) && !heat[f]) T(c, "당 검출은 뜨거운 물에 담가야 해요", 470, 236, 12, RD, "right", 400);
    });
    cv.cv.style.cursor = "pointer";
    cv.cv.addEventListener("click", e => { const p = cv.at(e); RG.forEach((r, i) => { if (near(p, 60 + i * 120, 140, 46)) { drop[f].add(i); upd(); } }); });
    const upd = () => {
      if ([0, 1, 2, 3, 4, 5].filter(done).length >= 3) task("three");
      if (done(0) && done(1)) task("rice");
      say();
    };
    const pick = i => { ans = i; if (i === 1 && done(6) && done(7)) task("soda"); say(); };
    const say = () => {
      const rows = F.map((x, i) => done(i) ? `<tr><th>${x[0]}</th><td>${x[1].map(k => RG[k][0]).join(", ") || "없음"}</td></tr>` : "").join("");
      info.innerHTML = `<b class="t">영양소 검출 결과</b><p>색을 외우기보다 <b>용액의 색이 변했는지</b>로 판단해요. 증류수(변화 없음)와 비교하면 쉬워요.</p>${rows ? `<table class="mt"><tr><th>음식물</th><th>검출된 영양소</th></tr>${rows}</table>` : "<p class=\"hint\">음식물을 고르고 네 칸을 모두 눌러 보세요.</p>"}`;
      if (done(6) && done(7)) { info.append(h("p", {}, h("b", {}, "음료 A와 B는 탄산수와 사이다예요. 사이다는?")), ctl(btn("A가 사이다", () => pick(0), "bin" + (ans === 0 ? " on" : "")), btn("B가 사이다", () => pick(1), "bin" + (ans === 1 ? " on" : "")))); if (ans >= 0) info.append(h("p", { class: ans === 1 ? "" : "hint" }, ans === 1 ? "맞아요! 사이다에는 단맛을 내는 당이 있어 베네딕트 용액을 넣고 가열하면 색이 변해요. 먹어 보지 않고도 구별할 수 있어요." : "당 검출 결과를 다시 보세요. 단맛이 나는 음료에는 무엇이 들어 있을까요?")); }
      else if (f >= 6) info.append(h("p", { class: "hint" }, "두 음료를 모두 검사한 뒤 사이다를 골라 보세요."));
    };
    left.append(ctl(...F.map((x, i) => btn(x[0], e => { f = i; [...e.target.parentNode.children].forEach(b => b.classList.toggle("on", b === e.target)); say(); }, "bin" + (i ? "" : " on")))),
      ctl(btn("베네딕트 시험관을 80~90 °C 물에 담그기", () => { heat[f] = true; upd(); }, "tg pri")));
    side(box, left, info); say();
  },

  /* 6-2 음식물이 소화관을 지나가는 길 (지도서: 소화관 속은 아직 몸 밖, 흡수되어야 몸속으로 들어온다) */
  trip(box, task) {
    const S = [["입", 70, 150, 44, "이로 잘게 부수고 침과 섞어요. 침샘에서 침이 나와요."], ["식도", 180, 150, 22, "입과 위를 잇는 관. 음식물을 위로 내려 보내요."], ["위", 290, 150, 70, "음식물을 잠시 저장하고 위액과 섞어요."], ["작은창자", 430, 150, 28, "쓸개즙·이자액과 섞여 소화가 마무리되고, 영양소와 물이 흡수돼요."], ["큰창자", 565, 150, 50, "소화는 거의 일어나지 않고, 남은 물질에서 물을 흡수해요."], ["항문", 670, 150, 22, "흡수되지 않고 남은 물질을 몸 밖으로 내보내요."]];
    let at = 0, pos = 70, ab = false, water = false, t = 0; const dots = []; const info = note(), left = h("div");
    stage(wide(left), 720, 330, (c, dt) => {
      t += dt; const tx = S[at][1]; pos += (tx - pos) * Math.min(1, dt * 3);
      rr(c, 10, 40, 700, 230, 40, "#ffeede", "#f2c9a6", 2); T(c, "몸", 690, 58, 14, "#c98a5a", "right");
      S.forEach(([n, x, y, r], i) => { const w = i === 5 ? 40 : i === 0 ? 90 : i === 2 ? 130 : i === 4 ? 110 : 120; rr(c, x - w / 2, y - r / 2, w, r, r / 2, i === at ? "#ffd0c2" : "#fff6ee", "#c98a5a", 3); T(c, n, x, y + r / 2 + 16, 14, i === at ? RD : INK); });
      T(c, "소화관 속은 아직 몸 밖과 이어진 통로예요", 200, 245, 13, SUB, "center", 400);
      [["침샘", 70, 70, 0], ["간·쓸개", 375, 70, 3], ["이자", 485, 70, 3]].forEach(([n, x, y, k]) => { rr(c, x - 36, y - 14, 72, 28, 10, "#e8dcf7"); T(c, n, x, y, 13, "#6b3fa0"); if (at === k) arrow(c, x, y + 16, x, 128, "#6b3fa0", 3); });
      ln(c, [[380, 230], [700, 230]], RD, 6); T(c, "모세혈관 → 온몸의 세포", 560, 252, 13, RD);
      const size = [26, 22, 16, 8, 6, 6][at]; dot(c, pos, 150, size, at < 3 ? "#d9a35b" : "#b9895a", "#8a5a2a");
      dots.forEach(d => { d.y += (d.ty - d.y) * Math.min(1, dt * 2.5); dot(c, d.x, d.y, 5, d.col); });
      if (at === 3 && !ab) T(c, "‘융털로 흡수시키기’를 눌러 보세요", 430, 300, 14, RD);
    });
    const say = () => { info.innerHTML = `<b class="t">${S[at][0]}</b><p>${S[at][4]}</p>${at === 3 ? `<p>${ab ? "작은 영양소가 작은창자 벽을 지나 <b>모세혈관</b>으로 들어갔어요. 이제야 영양소가 <b>몸속</b>에 들어온 거예요." : "소화관 속에 있는 영양소는 아직 몸속에 들어온 것이 아니에요."}</p>` : ""}${at === 5 ? "<p>음식물이 지나간 길: 입 → 식도 → 위 → 작은창자 → 큰창자 → 항문</p>" : ""}`; };
    left.append(ctl(btn("다음 기관으로 ▶", () => { if (at === 3 && !ab) { info.querySelector("p").innerHTML = "먼저 영양소를 흡수시켜야 해요. 소화된 영양소는 <b>작은창자</b>에서 흡수돼요."; return; } if (at < 5) at++; if (at === 4 && !water) { water = true; for (let i = 0; i < 4; i++) dots.push({ x: 540 + i * 16, y: 150, ty: 230, col: "#5aa9e6" }); } if (at === 5) task("go"); say(); }, "tg pri"),
      btn("융털로 흡수시키기", () => { if (at !== 3 || ab) return; ab = true; for (let i = 0; i < 8; i++) dots.push({ x: 390 + i * 12, y: 150, ty: 230, col: i % 3 ? GOLD : "#5aa9e6" }); task("absorb"); say(); }),
      btn("처음부터", () => { at = 0; pos = 70; ab = water = false; dots.length = 0; say(); })));
    box.append(left, info); say();
  },

  /* 6-2 사고력: 꼭꼭 씹으면 소화가 잘 되는 까닭 — 잘게 자를수록 소화액에 닿는 겉넓이가 넓어진다 */
  chew(box, task) {
    let n = 1; const info = note(), left = h("div"), L = 4;
    const cube = (c, x, y, s) => { const a = s * .87, b = s * .5; c.lineWidth = 1.5; c.strokeStyle = "#7a5a2a";
      c.fillStyle = "#f5d9a0"; c.beginPath(); c.moveTo(x, y); c.lineTo(x + a, y + b); c.lineTo(x + a, y + b + s); c.lineTo(x, y + s); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#e8c47e"; c.beginPath(); c.moveTo(x, y); c.lineTo(x - a, y + b); c.lineTo(x - a, y + b + s); c.lineTo(x, y + s); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#fff0c8"; c.beginPath(); c.moveTo(x, y); c.lineTo(x + a, y + b); c.lineTo(x, y + 2 * b); c.lineTo(x - a, y + b); c.closePath(); c.fill(); c.stroke(); };
    stage(left, 720, 300, c => {
      const s = 100 / n, gap = n === 1 ? 0 : 8, u = s + gap;
      const items = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) items.push([i, j, k]);
      items.sort((p, q) => (p[0] + p[1]) - (q[0] + q[1]) || p[2] - q[2]);
      c.save(); c.translate(0, 0);
      items.forEach(([i, j, k]) => { const x = 230 + (i - j) * u * .87, y = 30 + (i + j) * u * .5 + (n - 1 - k) * u; cube(c, x, y, s); });
      c.restore();
      const A = 6 * L * L * n; T(c, `조각 ${n ** 3}개`, 30, 22, 17, INK, "left");
      [1, 2, 4].forEach((m, i) => { const v = 6 * L * L * m, hh = v / 384 * 200, x = 500 + i * 70; rr(c, x - 22, 250 - hh, 44, hh, 6, m === n ? "#5aa9e6" : "#cfe3f6"); T(c, v + "", x, 238 - hh, 14, m === n ? BL : SUB); T(c, `${m ** 3}조각`, x, 268, 13); });
      T(c, "겉넓이 (cm²)", 570, 20, 15, BL); T(c, `지금: ${A} cm²`, 570, 290, 15, BL);
    });
    const say = () => { info.innerHTML = `<b class="t">한 변 4 cm 감자를 ${n === 1 ? "그대로" : `한 변을 ${n}등분해`} 두면</b><p>전체 부피는 같지만 겉넓이는 <b>${6 * L * L * n} cm²</b>예요.</p><p>${n === 1 ? "잘라서 겉넓이를 비교해 보세요." : `처음보다 겉넓이가 <b>${n}배</b>가 되었어요. 음식물을 꼭꼭 씹어 잘게 부수면 <b>소화액에 닿는 표면적</b>이 넓어져 소화가 잘 일어나요.`}</p>`; };
    left.append(seg([[1, "그대로 두기"], [2, "한 변을 2등분"], [4, "한 변을 4등분"]], 1, v => { n = v; if (v === 2) task("cut2"); if (v === 4) task("cut4"); say(); }));
    side(box, left, info); say();
  },

  /* 6-3 더 해 보기: 삶은 달걀흰자에 침 희석액과 단백질 소화효소 용액을 넣고 비교 */
  eggwhite(box, task) {
    let st = 0, t = 0, ans = -1; const info = note(), left = h("div");
    stage(left, 720, 300, (c, dt) => {
      if (st === 1) { t = Math.min(1, t + dt / 2.5); if (t >= 1) { st = 2; task("warm"); say(); } }
      rr(c, 60, 170, 600, 110, 16, st ? "rgba(255,160,120,.25)" : "rgba(170,220,255,.3)", "#8a86a8"); T(c, st ? "35~40 °C 물" : "물", 360, 266, 15);
      [["(가) 달걀흰자 + 침 희석액", 0], ["(나) 달걀흰자 + 단백질 소화효소 용액", 1]].forEach(([n, i]) => {
        const x = 220 + i * 280, k = i ? t : 0; T(c, n, x, 24, 16); rr(c, x - 30, 50, 60, 190, 24, "rgba(255,255,255,.7)", "#8a86a8");
        rr(c, x - 26, 120, 52, 116, 20, i && t > .3 ? `rgba(240,240,220,${.3 + t * .5})` : "#eef3f7");
        const s = 34 * (1 - .65 * k); rr(c, x - s / 2, 200 - s / 2, s, s, 4 + k * 10, "#fffdf6", "#c9c3a8", 2);
      });
    });
    const pick = i => { ans = i; if (i === 1) task("which"); say(); };
    const say = () => {
      info.innerHTML = `<b class="t">${["시험관을 데워 보세요", "데우는 중…", "결과 관찰"][st]}</b><p>${st < 2 ? "두 시험관에 같은 크기의 삶은 달걀흰자를 넣었어요. 달걀흰자에는 <b>단백질</b>이 많아요." : "(나)의 달걀흰자는 작아지고 모서리가 흐물흐물해졌고, (가)는 그대로예요."}</p>`;
      if (st === 2) { info.append(h("p", {}, h("b", {}, "소화효소의 작용이 일어난 시험관은?")), ctl(btn("(가) 침", () => pick(0), "bin" + (ans === 0 ? " on" : "")), btn("(나) 단백질 소화효소", () => pick(1), "bin" + (ans === 1 ? " on" : "")))); if (ans >= 0) info.append(h("p", { class: ans ? "" : "hint" }, ans ? "맞아요. 침 속의 소화효소(아밀레이스)는 녹말은 분해하지만 단백질은 분해하지 못해요. 소화효소는 저마다 분해하는 영양소가 정해져 있어요." : "어느 쪽의 달걀흰자가 변했는지 다시 보세요.")); }
    };
    left.append(ctl(btn("35~40 °C 물에 담가 두기", () => { if (!st) { st = 1; say(); } }, "tg pri"), btn("처음으로", () => { st = 0; t = 0; ans = -1; say(); })));
    side(box, left, info); say();
  },

  /* 6-3 녹말·단백질·지방이 입 → 위 → 작은창자를 지나며 소화되는 과정 (교과서 그림 6-2) */
  digmap(box, task) {
    const P = ["입", "위", "작은창자", "흡수"], NU = { s: "녹말", p: "단백질", f: "지방" };
    const CH = { s: [[10], [4, 2, 2, 2], [4, 2, 2, 2], "x"], p: [[10], [10], [4, 3, 3], "x"] };
    const MSG = {
      s: ["입에서 침 속의 <b>아밀레이스</b>가 녹말을 <b>엿당</b>으로 분해해요.", "위에서는 녹말이 분해되지 않아요.", "작은창자에서 이자액의 <b>아밀레이스</b>가 남은 녹말을 엿당으로, 작은창자의 소화효소가 엿당을 <b>포도당</b>으로 분해해요.", "최종 소화 산물인 <b>포도당</b>이 작은창자의 융털로 흡수돼요."],
      p: ["입에서는 단백질이 분해되지 않아요.", "위액 속의 <b>펩신</b>이 단백질을 분해해요.", "이자액의 <b>트립신</b> 등이 분해해 최종적으로 <b>아미노산</b>이 돼요.", "최종 소화 산물인 <b>아미노산</b>이 작은창자의 융털로 흡수돼요."],
      f: ["입에서는 지방이 분해되지 않아요.", "위에서도 지방은 거의 분해되지 않아요.", "<b>쓸개즙</b>이 지방 덩어리를 작게 흩어지게 하고(소화효소 아님), 이자액의 <b>라이페이스</b>가 지방을 <b>지방산</b>과 <b>모노글리세리드</b>로 분해해요.", "최종 소화 산물인 지방산과 모노글리세리드가 작은창자의 융털로 흡수돼요."] };
    let nu = "s", at = -1; const info = note(), left = h("div"); const seen = new Set();
    const bead = (c, x, y, col) => dot(c, x, y, 10, col, "#fff", 2);
    const fat = (c, x, y, tails, alone) => { if (!alone) { rr(c, x - 6, y - 22, 12, 44, 4, "#e0a800"); } (tails || [-14, 0, 14]).forEach(dy => ln(c, [[x + (alone ? -20 : 6), y + dy], [x + 40, y + dy]], "#c47a00", 5)); };
    stage(left, 720, 300, (c, dt, tm) => {
      P.forEach((n, i) => { const x = 120 + i * 160; rr(c, x - 60, 14, 120, 40, 14, i === at ? "#ffd0c2" : "#f3f1fb", i === at ? RD : "#dad7ea", 2); T(c, n, x, 34, 16, i === at ? RD : INK); if (i < 3) arrow(c, x + 64, 34, x + 94, 34, "#c9c6dc", 3); });
      const y = 160;
      if (at < 0) { T(c, `‘다음 장소로’를 눌러 ${NU[nu]}을 소화관으로 보내 보세요`, 360, y, 16, SUB); return; }
      if (nu !== "f") {
        const col = nu === "s" ? GOLD : null, PC = ["#e76f51", "#2a9d8f", "#8338ec", "#3a86ff", "#fb5607"];
        let groups = CH[nu][at]; if (groups === "x") groups = Array(10).fill(1);
        const tot = groups.reduce((a, b) => a + b, 0) * 22 + (groups.length - 1) * 26; let x = 360 - tot / 2 + 11, k = 0;
        groups.forEach(g => { for (let j = 0; j < g; j++) { const yy = at === 3 ? y + 40 + Math.sin(tm * 3 + k) * 6 : y; bead(c, x, yy, col || PC[k % 5]); if (j < g - 1) ln(c, [[x + 10, yy], [x + 12, yy]], "#555", 3); x += 22; k++; } x += 26; });
        const lab = nu === "s" ? ["녹말", "녹말과 엿당", "녹말과 엿당", "포도당"][at] : ["단백질", "단백질", "더 작은 단백질 조각", "아미노산"][at];
        T(c, at === 2 && nu === "s" ? "엿당 → 포도당까지 분해 (다음 단계에서 확인)" : lab, 360, y - 50, 16, BL);
      } else {
        if (at < 2) { c.fillStyle = "#ffe08a"; c.beginPath(); c.ellipse(360, y, 120, 60, 0, 0, 7); c.fill(); for (let i = 0; i < 6; i++) fat(c, 270 + (i % 3) * 60, y - 22 + Math.floor(i / 3) * 44); T(c, "지방 덩어리", 360, y - 80, 16, BL); }
        else if (at === 2) { for (let i = 0; i < 3; i++) { c.fillStyle = "#ffe9a8"; c.beginPath(); c.ellipse(170 + i * 190, y, 56, 40, 0, 0, 7); c.fill(); fat(c, 160 + i * 190, y, [-10]); fat(c, 160 + i * 190, y + 22, [0], true); fat(c, 160 + i * 190, y - 26, [0], true); } T(c, "쓸개즙이 흩어지게 한 작은 지방 방울 속에서 라이페이스가 분해", 360, y - 80, 15, BL); }
        else { for (let i = 0; i < 3; i++) { const yy = y + 30 + Math.sin(tm * 3 + i) * 6; fat(c, 140 + i * 200, yy, [0]); fat(c, 200 + i * 200, yy - 20, [0], true); fat(c, 200 + i * 200, yy + 20, [0], true); } T(c, "모노글리세리드와 지방산", 360, y - 50, 16, BL); }
      }
      if (at === 3) { c.fillStyle = "#ffcfc4"; for (let i = 0; i < 9; i++) { rr(c, 60 + i * 70, 250, 34, 44, 16, "#ffcfc4", "#e38b7a", 2); } T(c, "작은창자 안쪽 벽의 융털", 360, 238, 13, RD); }
    });
    const say = () => { info.innerHTML = `<b class="t">${NU[nu]}${at >= 0 ? " · " + P[at] : ""}</b><p>${at >= 0 ? MSG[nu][at] : "녹말, 단백질, 지방 가운데 하나를 골라 소화 과정을 따라가 보세요."}</p><p class="hint">소화효소가 작용하면 크기만 작아지는 것이 아니라 <b>성질이 다른 작은 물질</b>로 바뀌어요.</p>`; };
    left.append(seg([["s", "녹말"], ["p", "단백질"], ["f", "지방"]], "s", v => { nu = v; at = -1; say(); }), ctl(btn("다음 장소로 ▶", () => { if (at < 3) at++; if (at === 3) { seen.add(nu); task(nu); } say(); }, "tg pri"), btn("처음으로", () => { at = -1; say(); })));
    side(box, left, info); say();
  },

  /* 6-4 해 보기: 혈액 이동 경로 확인판에 실 꿰기 (심장에서의 혈액 이동) */
  thread(box, task) {
    const N = { vc: [90, 120, "대정맥"], ra: [240, 120, "우심방"], rv: [260, 235, "우심실"], pa: [330, 40, "폐동맥"], pv: [630, 120, "폐정맥"], la: [480, 120, "좌심방"], lv: [460, 235, "좌심실"], ao: [420, 40, "대동맥"] };
    const R = { r: ["vc", "ra", "rv", "pa"], l: ["pv", "la", "lv", "ao"] };
    let w = "r", got = { r: [], l: [] }, msg = ""; const info = note();
    const st = stage(wide(box), 720, 310, c => {
      [["ra", 76, 50], ["la", 76, 50], ["rv", 96, 60], ["lv", 96, 60]].forEach(([k, w, hh]) => { const [x, y] = N[k]; rr(c, x - w, y - hh, w * 2, hh * 2, 26, k[0] === "r" ? "#dfe7f8" : "#fbe0e1", k[0] === "r" ? "#9fb8e8" : "#f2a3a6", 3); });
      [["vc", "ra"], ["pv", "la"], ["rv", "pa"], ["lv", "ao"]].forEach(([a, b]) => ln(c, [[N[a][0], N[a][1]], [N[b][0], N[b][1]]], a === "vc" || b === "pa" ? "#c9d6f2" : "#f6c9cc", 22));
      [[250, 175], [470, 175]].forEach(([x, y]) => { ln(c, [[x - 30, y - 4], [x - 6, y + 10]], OK, 5); ln(c, [[x + 30, y - 4], [x + 6, y + 10]], OK, 5); }); T(c, "판막", 360, 176, 13, OK);
      [[300, 150], [440, 150]].forEach(([x, y]) => dot(c, x, y, 7, OK));
      ["r", "l"].forEach(k => { const p = got[k].map(q => N[q]); if (p.length > 1) ln(c, p.map(q => [q[0], q[1]]), "#e01e37", 5); });
      Object.entries(N).forEach(([k, [x, y, n]]) => { const on = got.r.includes(k) || got.l.includes(k), blue = "vc ra rv pa".includes(k); dot(c, x, y, 32, on ? (blue ? "rgba(159,184,232,.85)" : "rgba(242,163,166,.85)") : "#fff", blue ? BL : RD, 3); if (!c.ph) T(c, n, x, y, 14, blue ? BL : RD); });
      Object.entries(N).forEach(([k, [x, y, n]]) => { const on = got.r.includes(k) || got.l.includes(k), blue = "vc ra rv pa".includes(k); dot(c, x, y, 26, on ? (blue ? "#9fb8e8" : "#f2a3a6") : "#fff", blue ? BL : RD, 3); T(c, n, x, y + (y < 60 ? 40 : -38), 15, blue ? BL : RD); });
      T(c, "앞에서 본 심장 (보는 사람의 왼쪽이 우심방·우심실)", 360, 298, 12, SUB, "center", 400);
    });
    st.cv.style.cursor = "pointer";
    st.cv.addEventListener("click", e => { const p = st.at(e); const k = Object.keys(N).find(q => near(p, N[q][0], N[q][1], 34)); if (!k) return; const path = R[w], need = path[got[w].length]; if (!need) return;
      if (k === need) { got[w].push(k); msg = ""; if (got[w].length === 4) task(w); } else msg = `${N[k][2]}은(는) 아니에요. ${got[w].length ? N[got[w].at(-1)][2] + "의 혈액은 어디로 갈까요?" : "혈액이 심장으로 들어오는 혈관부터 시작해요."}`; say(); });
    const say = () => { const g = got[w]; info.innerHTML = `<b class="t">${w === "r" ? "온몸에서 돌아온 혈액" : "폐에서 돌아온 혈액"}의 길을 실로 꿰어요</b><p>${g.length ? g.map(k => N[k][2]).join(" → ") : w === "r" ? "온몸을 돈 혈액은 어느 혈관으로 심장에 들어올까요?" : "폐를 지난 혈액은 어느 혈관으로 심장에 들어올까요?"}${g.length === 4 ? " ✔" : ""}</p>${msg ? `<p class="hint">${msg}</p>` : ""}<p>심방은 <b>정맥</b>과, 심실은 <b>동맥</b>과 연결되어 있어요. 판막 덕분에 혈액은 심방 → 심실 → 동맥으로 <b>한 방향</b>으로만 흘러요.</p>`; };
    box.append(seg([["r", "① 대정맥에서 시작"], ["l", "② 폐정맥에서 시작"]], "r", v => { w = v; msg = ""; say(); }), info); say();
  },

  /* 6-4 해 보기: 판막의 역할 확인하기 (팔 윗부분을 쥐고 주먹을 쥐었다 펴면 손등·팔의 정맥 판막 주변이 볼록해진다) */
  valve(box, task) {
    const V = [230, 330, 430, 530]; let grip = false, valveOn = true, fill = 0, back = 0, pumps = 0; const info = note(), left = h("div");
    stage(left, 720, 260, (c, dt) => {
      if (!valveOn) { fill = Math.max(0, fill - dt * .6); back = Math.min(1, back + dt); } else back = Math.max(0, back - dt);
      rr(c, 40, 70, 600, 110, 50, "#ffe0c8", "#e8b896", 2); dot(c, 660, 125, 56, "#ffe0c8", "#e8b896", 2); T(c, "손", 670, 125, 15, "#b9875f"); T(c, "← 심장 쪽", 70, 56, 14, SUB, "left");
      if (grip) { rr(c, 110, 60, 30, 130, 10, "rgba(120,100,180,.45)"); T(c, "꽉 쥔 곳", 125, 204, 13, "#6b3fa0"); }
      const segW = x => 14 + (grip ? fill * 10 * (0.5 + (x - 140) / 500) : 0);
      for (let x = 60; x < 640; x += 4) { const w = segW(x) + ((vv => vv !== undefined && grip ? fill * 22 * (1 - Math.abs(x - vv - 13) / 13) : 0)(V.find(v => x > v && x - v < 26))); dot(c, x, 125, w / 2, "#5b6fc9"); }
      V.forEach(v => { ln(c, [[v + 12, 117], [v - 2, 125]], valveOn ? "#fff" : "rgba(255,255,255,.2)", 3); ln(c, [[v + 12, 133], [v - 2, 125]], valveOn ? "#fff" : "rgba(255,255,255,.2)", 3); });
      T(c, valveOn ? "정맥 속 판막 (흰 V자)" : "판막이 없다면?", 380, 222, 14, valveOn ? OK : RD);
      if (back > .1 && grip) arrow(c, 300, 158, 420, 158, RD, 4);
    });
    const say = () => { info.innerHTML = `<b class="t">${!grip ? "먼저 팔 윗부분을 꽉 쥐어요" : !valveOn ? "판막이 없다면" : pumps < 3 ? "주먹을 여러 번 쥐었다 펴요" : "판막 주변이 볼록해졌어요"}</b><p>${!grip ? "팔을 아래로 펴고 다른 손으로 팔 윗부분을 꽉 쥐면 심장 쪽으로 가는 정맥의 혈액이 막혀요." : !valveOn ? "혈액이 손 쪽으로 거꾸로 흘러 판막 주변이 볼록해지지 않아요. 정맥은 <b>혈압이 낮아</b> 판막이 없으면 혈액이 거꾸로 흐를 수 있어요." : pumps < 3 ? `주먹을 쥐었다 편 횟수: ${pumps}번` : "혈액이 심장 쪽으로 가지 못하고 고이는데, <b>판막</b>이 혈액이 손 쪽으로 거꾸로 흐르는 것을 막아 판막 바로 앞이 볼록해져요. 관찰한 혈관은 <b>정맥</b>이에요."}</p>`; };
    left.append(ctl(btn("팔 윗부분 꽉 쥐기", () => { grip = true; say(); }), btn("주먹 쥐었다 펴기", () => { if (!grip) return; pumps++; if (valveOn) fill = Math.min(1, fill + .34); if (pumps >= 3 && valveOn) task("bulge"); say(); }, "tg pri"), btn(valveOn ? "판막을 없애 보기" : "판막 되살리기", e => { valveOn = !valveOn; e.target.textContent = valveOn ? "판막을 없애 보기" : "판막 되살리기"; if (!valveOn && grip && pumps >= 3) task("nov"); say(); }), btn("처음으로", () => { grip = false; fill = 0; pumps = 0; valveOn = true; left.querySelectorAll(".tg")[2].textContent = "판막을 없애 보기"; say(); })));
    side(box, left, info); say();
  },

  /* 6-6 해 보기: 폐의 구조적 특징 — 큰 원 하나와 그 안에 꼭 맞는 작은 원들의 테두리 길이 비교 (스마트 곡선자) */
  alveoli(box, task) {
    const Rc = 3, px = 30; let n = 3, t = 0, meas = false; const done = new Set(), info = note(), left = h("div");
    const circles = m => { if (m === 3) { const r = Rc / (1 + 2 / Math.sqrt(3)), d = Rc - r; return [0, 1, 2].map(i => [d * Math.cos(i * 2.094 - 1.571), d * Math.sin(i * 2.094 - 1.571), r]); }
      const r = m === 7 ? Rc / 3 : Rc / 5, out = [[0, 0, r]]; const rings = m === 7 ? 1 : 2; for (let k = 1; k <= rings; k++) for (let i = 0; i < 6 * k; i++) { const a = i * Math.PI * 2 / (6 * k); out.push([2 * r * k * Math.cos(a), 2 * r * k * Math.sin(a), r]); } return out; };
    const len = m => circles(m).reduce((s, q) => s + 2 * Math.PI * q[2], 0);
    stage(left, 720, 300, (c, dt) => {
      if (meas) t = Math.min(1, t + dt / 1.6);
      const cs = circles(n), L1 = len(n), L2 = 2 * Math.PI * Rc;
      T(c, `작은 원 ${n}개`, 190, 22, 16); T(c, "큰 원 1개", 530, 22, 16);
      c.setLineDash([4, 5]); c.strokeStyle = "#dad7ea"; c.lineWidth = 1.5; c.beginPath(); c.arc(190, 150, Rc * px, 0, 7); c.stroke(); c.setLineDash([]);
      cs.forEach(([x, y, r], i) => { c.beginPath(); const frac = Math.max(0, Math.min(1, t * cs.length - i)); c.fillStyle = "rgba(255,150,170,.25)"; c.arc(190 + x * px, 150 + y * px, r * px, 0, 7); c.fill(); c.strokeStyle = "#e07a8f"; c.lineWidth = 2; c.stroke(); if (frac > 0) { c.beginPath(); c.arc(190 + x * px, 150 + y * px, r * px, -1.57, -1.57 + frac * 6.283); c.strokeStyle = RD; c.lineWidth = 5; c.stroke(); } });
      c.beginPath(); c.arc(530, 150, Rc * px, 0, 7); c.fillStyle = "rgba(255,150,170,.25)"; c.fill(); c.strokeStyle = "#e07a8f"; c.lineWidth = 2; c.stroke(); if (t > 0) { c.beginPath(); c.arc(530, 150, Rc * px, -1.57, -1.57 + t * 6.283); c.strokeStyle = BL; c.lineWidth = 5; c.stroke(); }
      if (t > 0) { T(c, `테두리 ${(L1 * t).toFixed(1)} cm`, 190, 268, 18, RD); T(c, `테두리 ${(L2 * t).toFixed(1)} cm`, 530, 268, 18, BL); }
    });
    const say = () => { const L1 = len(n), L2 = 2 * Math.PI * Rc; info.innerHTML = `<b class="t">${t < 1 ? "스마트 곡선자로 테두리를 재 보세요" : "테두리가 더 긴 도형은 작은 원 쪽"}</b><p>두 도형이 차지하는 크기(큰 원)는 같아요.</p>${t >= 1 ? `<table class="mt"><tr><th>작은 원 ${n}개</th><td>${L1.toFixed(1)} cm</td></tr><tr><th>큰 원 1개</th><td>${L2.toFixed(1)} cm</td></tr><tr><th>비교</th><td>약 ${(L1 / L2).toFixed(1)}배</td></tr></table><p>같은 공간을 <b>작게 여러 개로 나눌수록</b> 테두리(표면적)가 길어져요. 폐도 수많은 <b>허파꽈리</b>로 이루어져 공기와 닿는 표면적이 매우 넓어서 <b>기체 교환이 효율적</b>으로 일어나요.</p>` : ""}`; };
    left.append(ctl(btn("곡선자로 재기", () => { meas = true; t = 0; setTimeout(() => { done.add(n); if (done.has(3)) task("m3"); if (done.has(7) || done.has(19)) task("more"); say(); }, 1800); say(); }, "tg pri")),
      seg([[3, "작은 원 3개"], [7, "더 작은 원 7개"], [19, "더 작은 원 19개"]], 3, v => { n = v; t = 0; meas = false; say(); }));
    side(box, left, info); say();
  },

  /* 6-6 호흡운동의 원리 (교과서 그림 6-9, 표 6-1) + 사고력: 음식을 많이 먹으면 숨쉬기가 불편한 까닭 */
  chest(box, task) {
    let d = 0, cur = 0, full = false; const info = note(), left = h("div");
    stage(left, 720, 330, (c, dt) => {
      const goal = d > 0 ? (full ? .35 : 1) : d < 0 ? -1 : 0; cur += (goal - cur) * Math.min(1, dt * 3);
      const dia = 250 + cur * 30, lift = -cur * 12;
      c.fillStyle = "#fbe7dc"; c.beginPath(); c.moveTo(120, 60); c.lineTo(400, 60); c.lineTo(420, 310); c.lineTo(100, 310); c.closePath(); c.fill();
      for (let i = 0; i < 5; i++) { const y = 100 + i * 32 + lift * (1 - i * .12); ln(c, [[130, y + 14], [260, y - 6], [390, y + 14]], "#c9b79a", 6); }
      T(c, "갈비뼈", 450, 110, 14, "#8a7a5a", "left");
      ln(c, [[260, 20], [260, 90]], "#d7a0a0", 12); T(c, "숨관", 290, 30, 13, SUB, "left");
      const s = 1 + cur * .18; [[205, -1], [315, 1]].forEach(([x, k]) => { c.save(); c.translate(x, 160); c.scale(s, s); c.fillStyle = "#ff9aa2"; c.beginPath(); c.ellipse(0, 0, 50, 78, k * .08, 0, 7); c.fill(); c.restore(); }); T(c, "폐", 205, 160, 16);
      c.beginPath(); c.moveTo(105, 300); c.quadraticCurveTo(260, dia - 60, 415, 300); c.strokeStyle = "#c0392b"; c.lineWidth = 7; c.stroke(); T(c, "가로막", 450, dia - 20, 14, "#c0392b", "left");
      if (full) { c.fillStyle = "#f2c38a"; c.beginPath(); c.ellipse(300, dia + 35, 70, 38, 0, 0, 7); c.fill(); T(c, "가득 찬 위", 300, dia + 35, 13, "#7a4a12"); }
      const air = Math.abs(cur) > .25; if (air) arrow(c, 260, cur > 0 ? 0 : 50, 260, cur > 0 ? 44 : 4, cur > 0 ? BL : RD, 5);
      /* 폐의 압력 막대 */
      const pr = -cur; rr(c, 540, 60, 150, 220, 12, "#f6f4ff"); T(c, "폐의 압력", 615, 78, 14);
      ln(c, [[550, 170], [680, 170]], SUB, 2, [5, 4]); T(c, "대기압", 685, 156, 12, SUB, "right");
      const ph = 90 + pr * 40; rr(c, 595, 260 - ph, 40, ph, 6, pr > .1 ? RD : pr < -.1 ? BL : "#aaa");
      T(c, pr > .1 ? "높아짐" : pr < -.1 ? "낮아짐" : "같음", 615, 272, 13, SUB);
      if (full && cur > 0) T(c, "가로막이 덜 내려가요", 432, 312, 14, RD, "left");
    });
    const say = () => { const i = d > 0; info.innerHTML = `<b class="t">${d === 0 ? "숨을 쉬어 보세요" : i ? (full ? "배부른 상태에서 들이쉴 때" : "숨을 들이쉴 때") : "숨을 내쉴 때"}</b>` + (d === 0 ? "<p>폐는 근육이 없어 스스로 커지거나 작아지지 못해요. 갈비뼈와 가로막이 움직여 흉강의 부피가 변하면 폐도 따라 변해요.</p>" : `<table class="mt"><tr><th>가로막</th><td>${i ? "내려감" : "올라감"}</td></tr><tr><th>갈비뼈</th><td>${i ? "올라감" : "내려감"}</td></tr><tr><th>흉강·폐의 부피</th><td>${i ? "커짐" : "작아짐"}</td></tr><tr><th>폐의 압력</th><td>${i ? "대기압보다 낮아짐" : "대기압보다 높아짐"}</td></tr><tr><th>공기</th><td>${i ? "몸 밖 → 폐" : "폐 → 몸 밖"}</td></tr></table>${i && full ? "<p>위가 커져 가로막이 <b>충분히 내려가지 못해요</b>. 흉강과 폐의 부피가 조금만 커져 공기가 적게 들어오므로 숨쉬기가 불편해요.</p>" : ""}`); };
    left.append(seg([[1, "숨을 들이쉬기"], [-1, "숨을 내쉬기"]], null, v => { d = v; if (v < 0) task("out"); else task(full ? "full" : "in"); say(); }),
      ctl(btn("음식을 많이 먹은 상태로 바꾸기", e => { full = !full; e.target.textContent = full ? "보통 상태로 되돌리기" : "음식을 많이 먹은 상태로 바꾸기"; if (full && d > 0) task("full"); say(); })));
    side(box, left, info); say();
  },

  /* 6-7 해 보기: 배설 과정을 모식도로 표현하기 — 요소·적혈구·포도당 모형을 옮겨 네 장면을 만든 뒤 이어서 재생 */
  nephframe(box, task) {
    const Z = { g: [130, 150, "토리 (혈액)"], b: [130, 250, "보먼주머니"], t: [480, 250, "세뇨관 → 오줌"], c: [480, 110, "모세혈관 (혈액)"] };
    const TK = [["요소", "#ff8c00"], ["요소", "#ff8c00"], ["적혈구", "#e01e37"], ["포도당", GOLD]];
    const FR = [["① 콩팥으로 들어온 혈액", "모형이 모두 토리 속 혈액에 있어요. 그대로 확인을 눌러요.", z => z.every(q => q === "g")],
      ["② 여과", "크기가 작은 요소와 포도당이 토리에서 보먼주머니로 빠져나가요. 적혈구는 크기가 커서 남아요. (요소 하나는 여과되지 않고 혈액에 남겨 두세요.)", z => z[3] === "b" && (z[0] === "b") !== (z[1] === "b") && "gc".includes(z[2]) && "gc".includes(z[0] === "b" ? z[1] : z[0])],
      ["③ 재흡수", "세뇨관을 지나는 동안 포도당은 모두 모세혈관으로 다시 흡수돼요. 여과된 요소는 세뇨관에 남아요.", z => z[3] === "c" && (z[0] === "t" || z[1] === "t") && "gc".includes(z[2])],
      ["④ 분비", "혈액에 남아 있던 요소가 모세혈관에서 세뇨관으로 이동해요.", z => z[0] === "t" && z[1] === "t" && z[3] === "c" && "gc".includes(z[2])]];
    let z = ["g", "g", "g", "g"], fr = 0, sel = -1, ok = [], saved = [], play = -1, msg = ""; const info = note();
    const P = (i, zone) => { const same = z.map((q, k) => [q, k]).filter(([q]) => q === zone).map(([, k]) => k), j = same.indexOf(i); return [Z[zone][0] - 40 + j * 28, Z[zone][1] + 8]; };
    const st = stage(wide(box), 720, 320, (c, dt, tm) => {
      const show = play >= 0 ? saved[Math.min(saved.length - 1, Math.floor(play))] : z; if (play >= 0) { play += dt * .7; if (play >= saved.length + .5) { play = -1; task("play"); say(); } }
      c.beginPath(); c.arc(130, 190, 105, -1.1, 4.25); c.strokeStyle = "#8a86a8"; c.lineWidth = 5; c.stroke();
      rr(c, 60, 110, 140, 80, 36, "rgba(255,200,200,.4)", RD, 3); rr(c, 230, 220, 470, 60, 24, "rgba(255,240,200,.6)", "#c9a64a", 3); rr(c, 300, 80, 400, 60, 24, "rgba(255,200,200,.35)", RD, 3);
      ln(c, [[200, 150], [300, 110]], RD, 4); ln(c, [[200, 250], [230, 250]], "#c9a64a", 6);
      [["토리 (혈액)", 130, 96], ["보먼주머니", 30, 310, "left"], ["세뇨관 → 오줌", 600, 296], ["모세혈관 (혈액)", 600, 62]].forEach(([n, x, y, al]) => T(c, n, x, y, 13, SUB, al || "center"));
      TK.forEach(([n, col], i) => { const [x, y] = (() => { const zz = show[i], same = show.map((q, k) => [q, k]).filter(([q]) => q === zz).map(([, k]) => k); return [Z[zz][0] - 40 + same.indexOf(i) * 28, Z[zz][1] + 8]; })(); dot(c, x, y, i === 2 ? 11 : 9, col, i === sel ? INK : "#fff", i === sel ? 4 : 2); });
      TK.forEach(([n, col], i) => { if (i === 1) return; const lx = 30 + (i ? i - 1 : 0) * (c.ph ? 112 : 90); dot(c, lx, 20, 7, col); T(c, n, lx + 12, 20, 13, INK, "left"); });
      T(c, play >= 0 ? `재생 중: ${FR[Math.min(3, Math.floor(play))][0]}` : `장면 ${FR[fr][0]}`, 700, 20, 15, play >= 0 ? RD : INK, "right");
    });
    st.cv.style.cursor = "pointer";
    st.cv.addEventListener("click", e => { if (play >= 0 || ok.length === 4) return; const p = st.at(e);
      const hit = TK.findIndex((_, i) => { const [x, y] = P(i, z[i]); return near(p, x, y, 14); });
      if (hit >= 0) { sel = hit; return; }
      const zone = Object.keys(Z).find(k => { const [x, y] = Z[k]; return k === "t" || k === "c" ? Math.abs(p.x - x - 70) < 230 && Math.abs(p.y - y) < 40 : Math.abs(p.x - x) < 80 && Math.abs(p.y - y) < 45; });
      if (zone && sel >= 0) { z[sel] = zone; sel = -1; msg = ""; say(); } });
    const check = () => { if (ok.length === 4) return; if (FR[fr][2](z)) { ok.push(fr); saved.push([...z]); msg = "✔ 이 장면을 저장했어요."; if (fr < 3) fr++; else task("frames"); } else msg = "아직 달라요. 설명을 다시 읽고 모형을 옮겨 보세요."; say(); };
    const say = () => { info.innerHTML = `<b class="t">${ok.length === 4 ? "모식도 네 장면 완성!" : FR[fr][0]}</b><p>${ok.length === 4 ? "‘이어서 재생’을 눌러 내가 만든 장면을 동영상처럼 이어 보세요. 오줌에는 요소가 있고 포도당과 적혈구는 없어요." : FR[fr][1]}</p><p class="hint">모형을 누른 뒤 옮길 곳(토리, 보먼주머니, 세뇨관, 모세혈관)을 눌러요.</p>${msg ? `<p><b>${msg}</b></p>` : ""}`; };
    box.append(ctl(btn("이 장면 확인·저장", check, "tg pri"), btn("▶ 이어서 재생", () => { if (saved.length === 4) play = 0; else { msg = "네 장면을 모두 저장해야 재생할 수 있어요."; say(); } }), btn("처음부터", () => { z = ["g", "g", "g", "g"]; fr = 0; ok = []; saved = []; sel = -1; msg = ""; say(); })), info); say();
  },

  /* 6-7 오개념 바로잡기: 재흡수되는 비율 (포도당·아미노산 100 %, 물 약 99 %, 요소 약 50 %) — 오줌 속 요소가 진해지는 까닭 */
  reabs(box, task) {
    let t = 0, run = false, cmp = false; const info = note(), left = h("div");
    const K = [["물", "#5aa9e6", 100, 99], ["포도당", GOLD, 100, 100], ["요소", "#ff8c00", 100, 50]];
    stage(left, 720, 300, (c, dt) => {
      if (run) { t = Math.min(1, t + dt / 2.2); if (t >= 1 && run) { run = false; task("run"); say(); } }
      rr(c, 40, 40, 640, 50, 22, "rgba(255,240,200,.6)", "#c9a64a", 3); T(c, "세뇨관", 60, 30, 13, "#a07a00", "left"); rr(c, 40, 110, 640, 34, 16, "rgba(255,200,200,.35)", RD, 2); T(c, "모세혈관으로 재흡수", 670, 158, 12, RD, "right");
      arrow(c, 80 + t * 560, 65, 110 + t * 560, 65, "#a07a00", 4);
      K.forEach(([n, col, a, r], i) => { const y = 190 + i * 36, left_ = Math.round(a - r * t); T(c, n, 50, y, 15, INK, "left"); rr(c, 130, y - 11, 180, 22, 6, "#f3f1fb"); rr(c, 130, y - 11, 180 * left_ / 100, 22, 6, col); T(c, `여과 ${a} → 오줌 ${left_}`, 322, y, 13, SUB, "left"); });
      if (cmp) { rr(c, 470, 175, 230, 120, 12, "rgba(255,255,255,.95)", "#dad7ea", 2); T(c, "물 1만큼에 녹은 요소", 585, 192, 13); T(c, "여과액: 100 ÷ 100 = 1", 585, 222, 14, SUB); T(c, "오줌: 50 ÷ 1 = 50", 585, 250, 16, RD); T(c, "→ 약 50배 진해져요", 585, 278, 14, RD); }
    });
    const say = () => { info.innerHTML = `<b class="t">${t < 1 ? "여과된 물질이 세뇨관을 지나가요" : "재흡수 결과"}</b><p>${t < 1 ? "보먼주머니로 여과된 물, 포도당, 요소가 각각 100만큼 있다고 해 봐요." : "포도당은 <b>모두</b>, 물은 <b>약 99 %</b>가 재흡수되지만 요소는 <b>약 50 %</b>만 재흡수돼요. 물이 거의 다 재흡수되므로 오줌 속 요소는 여과액보다 훨씬 <b>진해져요</b>."}</p>`; };
    left.append(ctl(btn("세뇨관 지나가기", () => { t = 0; run = true; say(); }, "tg pri"), btn("요소의 농도 비교", () => { if (t < 1) return; cmp = !cmp; if (cmp) task("cmp"); })));
    side(box, left, info); say();
  },

  /* 6-8 해 보기: 제자리 달리기 전후의 체온·심박수·호흡수 측정 결과 정리 */
  jogdata(box, task) {
    const M = [["체온", "°C", 36.5, 37.1, 35, 39], ["심박수", "회/분", 76, 128, 0, 200], ["호흡수", "회/분", 16, 30, 0, 60]];
    const v = M.map(() => [null, null]); let shown = false; const info = note(), left = h("div");
    const inp = (i, j) => h("input", { type: "number", step: i ? 1 : .1, min: M[i][4], max: M[i][5], style: "width:5em;font-size:18px;font-weight:700;padding:4px", oninput: e => { const x = parseFloat(e.target.value); v[i][j] = isNaN(x) ? null : x; chk(); } });
    const ins = M.map((_, i) => [inp(i, 0), inp(i, 1)]);
    const tb = h("table", { class: "mt" }, h("tr", {}, h("th", {}, ""), h("th", {}, "달리기 전"), h("th", {}, "달리기 후")), ...M.map((m, i) => h("tr", {}, h("th", {}, `${m[0]} (${m[1]})`), h("td", {}, ins[i][0]), h("td", {}, ins[i][1]))));
    const chk = () => { if (v.every(r => r.every(x => x !== null))) task("fill"); };
    stage(left, 720, 220, c => {
      if (!shown) { T(c, "값을 넣고 ‘그래프로 비교’를 눌러 보세요", 360, 110, 16, SUB); return; }
      M.forEach((m, i) => { const x = 130 + i * 230, [a, b] = v[i], sc = y => i ? y / m[5] * 150 : (y - 35) / 4 * 150; T(c, m[0], x, 205, 16);
        [[a, "#9fb8e8", -30, "전"], [b, "#f2a3a6", 30, "후"]].forEach(([y, col, dx, n]) => { const hh = Math.max(4, Math.min(160, sc(y || 0))); rr(c, x + dx - 24, 180 - hh, 48, hh, 6, col); T(c, `${y ?? "-"}`, x + dx, 168 - hh, 14); T(c, n, x + dx, 192 - 6, 12, SUB, "center", 400); }); });
    });
    const say = () => { info.innerHTML = `<b class="t">1분 제자리 달리기 전과 후</b><p>체온계와 초시계로 직접 잰 값을 넣어요. 심박수는 손목의 맥박을, 호흡수는 숨 쉬는 횟수를 1분 동안 세요. (호흡은 일부러 조절하지 말고 자연스럽게!)</p>${shown ? "<p>달리기 후 <b>체온, 심박수, 호흡수가 모두 늘었어요</b>. 에너지가 많이 필요해 <b>세포호흡이 활발</b>해지면서 산소와 영양소를 더 많이 공급하려고 심장이 빨리 뛰고 숨이 가빠지며, 세포호흡으로 발생한 에너지의 일부가 열로 나와 체온이 올라가요.</p>" : ""}`; };
    left.append(tb, ctl(btn("예시 값 넣기", () => { M.forEach((m, i) => { v[i] = [m[2], m[3]]; ins[i][0].value = m[2]; ins[i][1].value = m[3]; }); chk(); }), btn("그래프로 비교", () => { if (!v.every(r => r.every(x => x !== null))) { info.querySelector("p").innerHTML = "여섯 칸을 모두 채워야 비교할 수 있어요."; return; } shown = true; task("cmp"); say(); }, "tg pri")));
    side(box, left, info); say();
  },

  /* 6-8 탐구: 세포호흡과 기관계의 통합적 작용 (역할놀이처럼 물질을 차례로 전달하기) */
  relay(box, task) {
    const N = { di: [110, 230, "소화계"], re: [360, 50, "호흡계"], ci: [360, 170, "순환계"], ce: [610, 170, "세포"], ex: [110, 110, "배설계"] };
    const MS = [["포도당(영양소)", GOLD, ["di", "ci", "ce"], "소화계가 소화·흡수한 영양소를 순환계가 세포로 운반해요."], ["산소", BL, ["re", "ci", "ce"], "호흡계가 받아들인 산소를 순환계가 세포로 운반해요."], ["이산화 탄소", "#888", ["ce", "ci", "re"], "세포호흡으로 생긴 이산화 탄소를 순환계가 호흡계로 운반해 몸 밖으로 내보내요."], ["요소(노폐물)", "#ff8c00", ["ce", "ci", "ex"], "생명활동으로 생긴 요소를 순환계가 배설계로 운반해 오줌으로 내보내요."]];
    let m = 0, got = [], tok = null, msg = "", fin = false, t = 0; const info = note();
    const st = stage(wide(box), 720, 290, (c, dt) => {
      t += dt; Object.entries(N).forEach(([k, [x, y, n]]) => { rr(c, x - 62, y - 26, 124, 52, 18, k === "ce" ? "#fff2e0" : "#f3f1fb", k === "ce" ? GOLD : "#c9c6dc", 3); T(c, n, x, y, 17); });
      ln(c, [[172, 230], [298, 180]], "#e3e0f0", 6); ln(c, [[172, 110], [298, 160]], "#e3e0f0", 6); ln(c, [[360, 76], [360, 144]], "#e3e0f0", 6); ln(c, [[422, 170], [548, 170]], "#e3e0f0", 6);
      if (got.length) { const pts = got.map(k => [N[k][0], N[k][1]]); ln(c, pts, MS[Math.min(m, 3)][1], 5, [8, 6]); const [x, y] = pts.at(-1); dot(c, x + 50, y - 20, 9, MS[Math.min(m, 3)][1], "#fff"); }
      if (m >= 2) { for (let i = 0; i < 5; i++) { const a = t * 3 + i * 1.26; T(c, "⚡", 610 + Math.cos(a) * 80, 170 + Math.sin(a) * 40, 16, "#ff8c00"); } T(c, "세포호흡 → 에너지", 610, 230, 14, "#a07a00"); }
      T(c, fin ? "모든 물질을 전달했어요!" : `지금 옮길 물질: ${MS[m][0]}`, 700, 270, 15, fin ? OK : MS[m][1] === GOLD ? "#a07a00" : MS[m][1], "right");
    });
    st.cv.style.cursor = "pointer";
    st.cv.addEventListener("click", e => { if (fin) return; const p = st.at(e), k = Object.keys(N).find(q => Math.abs(p.x - N[q][0]) < 64 && Math.abs(p.y - N[q][1]) < 30); if (!k) return; const need = MS[m][2][got.length];
      if (k === need) { got.push(k); msg = ""; if (got.length === 3) { msg = "✔ " + MS[m][3]; if (m === 1) task("in"); if (m === 3) { task("out"); fin = true; } else { m++; got = []; } } } else msg = `${N[k][2]}은(는) 아니에요. ${got.length ? `${MS[m][0]}을(를) ${N[got.at(-1)][2]}에서 받아 옮기는 기관계는?` : `${MS[m][0]}은(는) 어디에서 출발할까요?`}`; say(); });
    const say = () => { info.innerHTML = `<b class="t">${fin ? "기관계는 함께 일해요" : `${MS[m][0]} 전달하기 (${m + 1}/4)`}</b><p>${fin ? "소화계·호흡계가 세포호흡에 필요한 영양소와 산소를 받아들이고, 순환계가 운반하며, 호흡계·배설계가 이산화 탄소와 요소를 내보내요. 어느 하나라도 제대로 일하지 않으면 세포호흡이 잘 일어나지 못해요." : `출발하는 곳부터 물질이 지나가는 기관계를 차례로 눌러요. ${got.length ? "지금까지: " + got.map(k => N[k][2]).join(" → ") : ""}`}</p>${msg ? `<p>${msg}</p>` : ""}`; };
    box.append(info, ctl(btn("처음부터", () => { m = 0; got = []; msg = ""; fin = false; say(); }))); say();
  }
};
