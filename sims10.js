/* 4단원 추가 탐구 모형 (2026-12-05). 차시마다 탐구·참여 활동을 2~3개로 늘리며 만든 모형들.
   교과서(비상교육 중학교 과학 2, 130~157쪽)의 해 보기·탐구·문제 해결하기를 학생들에게 친숙한 물건
   (부엌 물질·이온 음료 성분표·영양제·풍선·간판·조개껍데기·땀 등)으로 다시 만들었다.
   지도서에 따라: 원소 기호는 외우게 하지 않고 친숙해지도록, 원자 모형에는 전자 껍질을 쓰지 않으며(양성자 수와 전자 수만),
   동위 원소·질량수와 1족 원소 반응의 원리는 다루지 않고, 금속(철·구리 등)은 ‘원자로 이루어진 물질’ 예로 쓰지 않는다.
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
/* 원자 색 (색 이름 대신 원소 기호를 함께 써서 색약 학생도 구별) */
const AC = { H: "#ffffff", O: "#e8505b", C: "#4a4a4a", N: "#4f7cff", S: "#e8c22e", Na: "#8a7cf0", Cl: "#2fa84f", Ca: "#c8955a", Al: "#b8c0cc", Au: "#e0b000", He: "#ffd23f", Ne: "#ff7a8a" };
const atomDot = (c, el, x, y, r = 16) => { dot(c, x, y, r, AC[el] || "#ccc", INK, 1.5); T(c, el, x, y, r > 13 ? 13 : 11, el === "C" || el === "Na" || el === "Cl" ? "#fff" : INK); };

export const SIMS10 = {
  /* 4-1 부엌·생활 물질 분해 상자: 분해하면 무엇이 될까? 원소일까 화합물일까? */
  splitbox(box, task) {
    const IT = [["물", ["H", "H", "O"], 1, "수소와 산소"], ["알루미늄 포일", ["Al"], 0, ""], ["설탕", ["C", "H", "O"], 1, "탄소, 수소, 산소"], ["숯 (탄소)", ["C"], 0, ""], ["소금 (염화 나트륨)", ["Na", "Cl"], 1, "나트륨과 염소"], ["산소 캔 속 산소", ["O", "O"], 0, ""], ["식초 속 아세트산", ["C", "H", "O"], 1, "탄소, 수소, 산소"], ["금반지 (금)", ["Au"], 0, ""], ["가스레인지 연료 메테인", ["C", "H", "H", "H", "H"], 1, "탄소와 수소"]];
    let k = 0, run = 0; const ans = {}, ok = new Set(); const info = note(), left = h("div");
    stage(left, 600, 250, (c, dt) => {
      if (run > 0 && run < 1) run = Math.min(1, run + dt * .8); const [n, at] = IT[k]; c.fillStyle = "#f7f8fc"; c.fillRect(0, 0, 600, 250);
      rr(c, 220, 60, 160, 120, 14, "#e9e6ff", INK, 2); T(c, "분해 장치", 300, 48, 14, SUB); T(c, n, 300, 200, 15);
      const kinds = [...new Set(at)];
      if (run < 1) at.forEach((el, i) => atomDot(c, el, 300 + (i - (at.length - 1) / 2) * 24 + Math.sin(run * 40) * 3 * run, 120));
      else if (kinds.length === 1) { at.forEach((el, i) => atomDot(c, el, 300 + (i - (at.length - 1) / 2) * 24, 120)); T(c, "더 이상 분해되지 않아요", 300, 232, 14, BL); }
      else kinds.forEach((el, j) => { const x = j * 170 + (kinds.length === 2 ? 130 : 45); arrow(c, 300, 180, x + 20, 212, SUB, 2); atomDot(c, el, x + 20, 228, 14); });
    });
    const say = () => { const [n, , cmp, parts] = IT[k], a = ans[k]; info.innerHTML = `<b class="t">${n}</b><p>${run < 1 ? "‘분해하기’를 눌러 보세요." : cmp ? `<b>${parts}</b>(으)로 나뉘었어요.` : "한 종류의 원자로만 이루어져 더 이상 다른 물질로 분해되지 않아요."}</p>`;
      if (run >= 1) { info.append(h("p", {}, h("b", {}, "이 물질은?")), ctl(...["원소", "화합물"].map((x, j) => bin(x, a === j, () => { ans[k] = j; if (j === cmp) { ok.add(k); if (ok.size >= 3) task("three"); if (ok.size >= 6) task("six"); } say(); }))));
        if (a !== undefined) info.append(h("p", { class: a === cmp ? "" : "hint" }, a === cmp ? (cmp ? "맞아요. 두 종류 이상의 원소로 이루어진 화합물이에요." : "맞아요. 한 종류의 원자로 이루어진 원소예요.") : "다시 생각해 보세요. 분해했을 때 몇 종류의 원자가 나왔나요?")); } };
    left.append(pickRow(IT.map((x, j) => [j, x[0]]), 0, v => { k = v; run = 0; say(); }), ctl(btn("분해하기", () => { run = .01; setTimeout(say, 1400); }, "tg pri")));
    side(box, left, info); say();
  },

  /* 4-2 생활 속 원소 기호 찾기: 이온 음료·영양제·치약·배터리 라벨 읽기 (외우기 대신 친숙해지기) */
  labels(box, task) {
    const L = [["이온 음료 성분표", [["Na", "나트륨", "Sodium (나트륨, 소듐)"], ["K", "칼륨", "Kalium (칼륨, 포타슘)"], ["Cl", "염소", "Chlorine"], ["Mg", "마그네슘", "Magnesium"]]], ["종합 비타민 영양제", [["Fe", "철", "Ferrum (라틴어)"], ["Zn", "아연", "Zincum"], ["Ca", "칼슘", "Calcium"]]], ["불소 치약", [["F", "플루오린", "Fluorine"]]], ["휴대폰 배터리", [["Li", "리튬", "Lithium"]]], ["풍선 가게", [["He", "헬륨", "Helium"]]]];
    const NAMES = ["나트륨", "칼륨", "염소", "마그네슘", "철", "아연", "칼슘", "플루오린", "리튬", "헬륨", "질소", "구리", "탄소", "황"];
    let p = 0, i = 0, pick = ""; const ok = new Set(); const info = note(), left = h("div");
    stage(left, 560, 220, c => {
      const [n, it] = L[p]; c.fillStyle = "#f4f6ff"; c.fillRect(0, 0, 560, 220); rr(c, 60, 20, 440, 180, 16, "#fff", INK, 2); T(c, n, 280, 46, 17);
      it.forEach(([s], j) => { const x = 280 + (j - (it.length - 1) / 2) * 100; rr(c, x - 38, 80, 76, 76, 12, j === i ? "#ffe9a8" : "#eef2ff", j === i ? RD : SUB, j === i ? 3 : 1.5); T(c, s, x, 118, 30, INK); });
      T(c, "라벨에 적힌 원소 기호", 280, 182, 12, SUB);
    });
    const say = () => { const [, it] = L[p], [s, nm, en] = it[i], key = p + "-" + i; info.innerHTML = `<b class="t">${s}는 어떤 원소일까?</b><p class="hint">힌트: ${en}</p>`;
      const opts = [nm, ...NAMES.filter(x => x !== nm).sort((a, b) => ((a.charCodeAt(0) * 7 + i * 3 + p) % 11) - ((b.charCodeAt(0) * 7 + i * 3 + p) % 11)).slice(0, 3)].sort();
      info.append(ctl(...opts.map(o => bin(o, pick === o, () => { pick = o; if (o === nm) { ok.add(key); if (ok.size >= 4) task("four"); if (ok.size >= 10) task("all"); } say(); }))));
      if (pick) info.append(h("p", { class: pick === nm ? "" : "hint" }, pick === nm ? `맞아요. ${s} = ${nm}. 원소 이름(영어나 라틴어)의 첫 글자를 대문자로, 필요하면 둘째 글자를 소문자로 써요.` : "힌트의 영어(라틴어) 이름을 보고 다시 골라 보세요."), ctl(btn("다음 기호 ▶", () => { pick = ""; if (i < it.length - 1) i++; else { i = 0; p = (p + 1) % L.length; } say(); }, "tg pri"))); };
    left.append(pickRow(L.map((x, j) => [j, x[0]]), 0, v => { p = v; i = 0; pick = ""; say(); }));
    side(box, left, info); say();
  },

  /* 4-2 해 보기: 지구 환경에 영향을 미치는 물질을 화학식으로 표현하기 (입자 모형 → 화학식) */
  envformula(box, task) {
    const M = [["이산화 탄소", "지구 온난화를 일으키는 온실 기체", [["C", 0, 0], ["O", -30, 0], ["O", 30, 0]], "CO₂", ["CO₂", "C₂O", "O₂C", "CO"], 1], ["메테인", "천연가스의 주성분, 온실 기체", [["C", 0, 0], ["H", -26, -18], ["H", 26, -18], ["H", -26, 18], ["H", 26, 18]], "CH₄", ["CH₄", "C₄H", "H₄C", "CH"], 1], ["이산화 황", "공장 굴뚝에서 나와 산성비의 원인", [["S", 0, 0], ["O", -30, 8], ["O", 30, 8]], "SO₂", ["SO₂", "S₂O", "O₂S", "SO"], 1], ["이산화 질소", "자동차 배기가스, 산성비의 원인", [["N", 0, 0], ["O", -30, 8], ["O", 30, 8]], "NO₂", ["NO₂", "N₂O", "NO", "O₂N"], 1], ["오존", "이산화 질소에서 생겨 호흡기 질환을 일으킴", [["O", 0, -10], ["O", -28, 10], ["O", 28, 10]], "O₃", ["O₃", "3O", "O₂", "O₃⁻"], 0]];
    let k = 0, pick = "", cls = -1; const ok = new Set(), cok = new Set(); const info = note(), left = h("div");
    stage(left, 560, 220, c => { const [n, d, at] = M[k]; c.fillStyle = "#eef6ef"; c.fillRect(0, 0, 560, 220); T(c, n + " 분자 모형", 280, 30, 17); at.forEach(([el, x, y]) => atomDot(c, el, 280 + x * 1.4, 110 + y * 1.4, 20)); T(c, d, 280, 190, 13, SUB); });
    const say = () => { const [n, , , f, op, cmp] = M[k]; info.innerHTML = `<b class="t">${n}의 화학식은?</b>`;
      info.append(ctl(...op.map(o => bin(o, pick === o, () => { pick = o; if (o === f) { ok.add(k); if (ok.size >= 3) task("three"); } say(); }))));
      if (pick) info.append(h("p", { class: pick === f ? "" : "hint" }, pick === f ? `맞아요. ${f}: 원자의 종류는 원소 기호로, 원자의 수는 오른쪽 아래에 작게 써요(1은 생략). 순서를 바꾸면 다른 사람이 알아볼 수 없어요.` : "모형 속 원자의 종류와 개수를 다시 세어 보세요. 원자 수는 원소 기호 오른쪽 아래에 써요."));
      if (pick === f) { info.append(h("p", {}, h("b", {}, `${n}은(는) 원소일까, 화합물일까?`)), ctl(...["원소", "화합물"].map((x, j) => bin(x, cls === j, () => { cls = j; if (j === cmp) { cok.add(k); if (cok.size >= 3) task("cls"); } say(); }))));
        if (cls >= 0) info.append(h("p", { class: cls === cmp ? "" : "hint" }, cls === cmp ? (cmp ? "맞아요. 두 종류 이상의 원소로 이루어진 화합물이에요." : "맞아요. 오존은 산소 원자 한 종류로만 이루어진 원소예요.") : "모형에 원자가 몇 종류 있는지 보세요."), ctl(btn("다음 물질 ▶", () => { k = (k + 1) % M.length; pick = ""; cls = -1; say(); }, "tg pri"))); } };
    side(box, left, info); say();
  },

  /* 4-3 원자는 얼마나 비어 있을까? 축구 경기장과 개미 (확대해서 원자핵 찾기) */
  stadium4(box, task) {
    let z = 1; const info = note(), left = h("div");
    stage(left, 600, 280, (c, dt, tt) => {
      c.fillStyle = "#f2f7ef"; c.fillRect(0, 0, 600, 280); c.save(); c.translate(300, 140); c.scale(z, z);
      rr(c, -260, -120, 520, 240, 30, "#5cb85c", "#fff", 3 / z); ln(c, [[0, -120], [0, 120]], "#fff", 2 / z); dot(c, 0, 0, 40, null, "#fff", 2 / z);
      for (let i = 0; i < 6; i++) { const a = tt * (.6 + i * .13) + i, r = 90 + (i % 3) * 30; dot(c, Math.cos(a) * r * 2.2, Math.sin(a) * r * .9, 6 / z, "#4f7cff", "#fff", 1 / z); }
      /* 개미 = 원자핵 (확대해야 보임) */ c.restore(); if (z > 8) { const k = (z - 8) / 92, x0 = 300, y0 = 140, A = "#3a2c2c"; c.save(); c.translate(x0, y0); c.scale(.25 + k * .9, .25 + k * .9); dot(c, -9, 0, 5, A); dot(c, 0, 0, 4, A); dot(c, 10, 0, 7, A); for (const sx of [-1, 1]) for (const dx of [-5, 0, 5]) ln(c, [[dx, 0], [dx + dx * .4, sx * 9], [dx + dx * .7 - 2, sx * 13]], A, 1.4); ln(c, [[-15, -2], [-20, -7]], A, 1.2); ln(c, [[-15, 2], [-20, 7]], A, 1.2); c.restore(); }
      T(c, z < 20 ? "축구 경기장 = 원자 (파란 점: 전자)" : "경기장 한가운데의 개미 한 마리 = 원자핵", 300, 22, 15, INK);
      if (z >= 60) { ln(c, [[300, 160], [300, 210]], RD, 2); T(c, "원자핵", 300, 226, 16, RD); }
    });
    const say = () => { info.innerHTML = `<b class="t">확대 배율 ${Math.round(z)}배</b><p>${z < 60 ? "경기장 한가운데를 점점 확대해 보세요. 원자핵은 어디 있을까요?" : "찾았어요! 원자핵은 원자에 비해 아주 작아서 원자 내부는 대부분 <b>빈 공간</b>이에요. 그런데도 원자 질량의 대부분은 원자핵이 차지해요."}</p><p class="hint">모형은 눈으로 볼 수 없는 원자를 이해하기 위한 수단이에요. 실제 원자의 색이나 모양이 모형과 같지는 않아요.</p>`;
      if (z >= 60) task("find"); };
    left.append(range("확대", 1, 100, 1, 1, "배", v => { z = v; say(); }));
    side(box, left, info); say();
  },

  /* 4-3 해 보기: 원자 모형 완성하기 (양성자 수 → 전자 수 → 원소 이름) */
  atomcard(box, task) {
    const E = [["수소", "H", 1, "물을 이루는 원소, 수소 자동차 연료"], ["헬륨", "He", 2, "풍선을 띄우는 기체"], ["리튬", "Li", 3, "휴대폰 배터리"], ["붕소", "B", 5, "내열 유리 그릇(붕규산 유리)"], ["탄소", "C", 6, "연필심, 숯"], ["질소", "N", 7, "과자 봉지 충전 기체"], ["산소", "O", 8, "숨 쉴 때 필요한 기체"], ["나트륨", "Na", 11, "소금을 이루는 원소"]];
    const Q = [2, 3, 4, 6, 7]; let q = 0, e = 0, pick = ""; const ok = new Set(); const info = note(), left = h("div");
    stage(left, 560, 260, (c, dt, tt) => {
      const [, , p] = E[Q[q]]; c.fillStyle = "#f7f8fc"; c.fillRect(0, 0, 560, 260); dot(c, 200, 130, 110, "rgba(120,140,255,.08)");
      for (let i = 0; i < p; i++) { const a = i * 2.4, r = 6 + i * 1.6; dot(c, 200 + Math.cos(a) * r, 130 + Math.sin(a) * r, 7, "#e8505b", "#fff", 1); T(c, "+", 200 + Math.cos(a) * r, 130 + Math.sin(a) * r, 9, "#fff"); }
      for (let i = 0; i < e; i++) { const a = tt * (.8 + i * .07) + i * 2.1, r = 50 + (i * 37) % 50; dot(c, 200 + Math.cos(a) * r, 130 + Math.sin(a) * r * .9, 8, "#4f7cff", "#fff", 1); T(c, "−", 200 + Math.cos(a) * r, 130 + Math.sin(a) * r * .9, 11, "#fff"); }
      T(c, `양성자(+) ${p}개`, 420, 90, 16, RD); T(c, `전자(−) ${e}개`, 420, 130, 16, BL); T(c, e === p ? "전기적으로 중성 ✔" : e < p ? "(+)가 더 많아요" : "(−)가 더 많아요", 420, 170, 14, e === p ? OK : SUB);
      T(c, "중성자는 생략했어요", 420, 220, 12, SUB);
    });
    const say = () => { const [nm, sym, p, use] = E[Q[q]]; info.innerHTML = `<b class="t">원자 카드 ${q + 1}</b><p>${e !== p ? "① 전자를 더하거나 빼서 <b>중성 원자</b>를 완성하세요." : "② 이 원자는 무엇일까요? 양성자 수를 보고 골라 보세요."}</p>`;
      if (e === p) { info.append(ctl(...E.map(x => bin(x[0], pick === x[0], () => { pick = x[0]; if (x[0] === nm) { ok.add(q); if (ok.size >= 3) task("three"); if (ok.size === Q.length) task("all"); } say(); }))));
        if (pick) info.append(h("p", { class: pick === nm ? "" : "hint" }, pick === nm ? `맞아요. 양성자가 ${p}개인 원자는 ${nm}(${sym})이에요. (${use}) 원소의 종류는 양성자 수로 정해져요.` : "원소의 종류는 양성자 수로 정해져요. 수소 1, 헬륨 2, 리튬 3, 붕소 5, 탄소 6, 질소 7, 산소 8, 나트륨 11"), ctl(btn("다음 카드 ▶", () => { q = (q + 1) % Q.length; e = 0; pick = ""; say(); }, "tg pri"))); } };
    left.append(ctl(btn("전자 더하기 (+1)", () => { e = Math.min(14, e + 1); say(); }), btn("전자 빼기 (−1)", () => { e = Math.max(0, e - 1); say(); })));
    side(box, left, info); say();
  },

  /* 4-4 해 보기: 원소 카드를 주기율표 자리에 놓기 (원자 번호 = 양성자 수 기준, 1~3주기) */
  placecard(box, task) {
    const G = [1, 2, 13, 14, 15, 16, 17, 18];
    const EL = [[1, "H", "수소", "수소 자동차 연료"], [2, "He", "헬륨", "풍선·비행선"], [3, "Li", "리튬", "휴대폰 배터리"], [6, "C", "탄소", "연필심"], [7, "N", "질소", "과자 봉지 충전"], [8, "O", "산소", "호흡"], [10, "Ne", "네온", "광고 간판"], [11, "Na", "나트륨", "소금"], [12, "Mg", "마그네슘", "영양제"], [13, "Al", "알루미늄", "음료수 캔"], [17, "Cl", "염소", "수돗물 소독"], [18, "Ar", "아르곤", "용접 보호 기체"]];
    const pos = z => { const per = z <= 2 ? 1 : z <= 10 ? 2 : 3, st = per === 1 ? 0 : per === 2 ? 2 : 10, n = z - st; const grp = per === 1 ? (z === 1 ? 1 : 18) : n <= 2 ? n : n + 10; return [per, grp]; };
    let sel = -1, msg = ""; const placed = new Set(); const info = note(), left = h("div");
    const cell = (per, grp) => [70 + G.indexOf(grp) * 60, 40 + (per - 1) * 64];
    const S = stage(left, 600, 260, c => {
      c.fillStyle = "#fffdf6"; c.fillRect(0, 0, 600, 260);
      G.forEach((g, i) => T(c, g + "족", 100 + i * 60, 26, 12, SUB)); [1, 2, 3].forEach(p => T(c, p + "주기", 34, 72 + (p - 1) * 64, 12, SUB));
      for (let p = 1; p <= 3; p++) G.forEach(g => { if (p === 1 && g > 2 && g < 18) return; if (p === 1 && g === 2) return; const [x, y] = cell(p, g); rr(c, x + 2, y + 2, 56, 58, 6, "#f0eefb", "#cfcbe6", 1); });
      EL.forEach(([z, s, n], i) => { if (!placed.has(i)) return; const [p, g] = pos(z), [x, y] = cell(p, g); rr(c, x + 2, y + 2, 56, 58, 6, g === 1 ? "#ffe0e6" : g === 18 ? "#dff3ff" : "#fff", INK, 1.5); T(c, z, x + 12, y + 12, 10, SUB, "left"); T(c, s, x + 30, y + 30, 18); T(c, n, x + 30, y + 50, 10, SUB); });
      T(c, "빈칸을 눌러 카드를 놓아요", 300, 248, 12, SUB);
    });
    S.cv.addEventListener("click", e => { if (sel < 0) { msg = "먼저 아래에서 원소 카드를 고르세요."; say(); return; } const { x, y } = S.at(e);
      const gi = Math.floor((x - 70) / 60), p = Math.floor((y - 40) / 64) + 1; if (gi < 0 || gi > 7 || p < 1 || p > 3) return; const [cp, cg] = pos(EL[sel][0]);
      if (cp === p && cg === G[gi]) { placed.add(sel); msg = `맞아요! ${EL[sel][2]}은(는) ${cp}주기 ${cg}족이에요.`; sel = -1; if (placed.size >= 4) task("four"); if (placed.size === EL.length) task("all"); }
      else msg = `${p}주기 ${G[gi]}족이 아니에요. 원자 번호 순서대로 왼쪽→오른쪽으로 놓고, 줄이 끝나면 다음 주기로 내려가요.`; build(); say(); });
    const cards = ctl();
    const build = () => { cards.replaceChildren(...EL.map(([z, s, n, u], i) => placed.has(i) ? "" : bin(`${n} (양성자 ${z}개)`, sel === i, () => { sel = i; msg = `${n}: ${u}. 원자 번호는 ${z}이에요. 주기율표에서 놓을 칸을 눌러 보세요.`; build(); say(); }))); };
    const say = () => { info.innerHTML = `<b class="t">원소 카드 배치하기 (${placed.size}/${EL.length})</b><p>${msg || "카드 뒷면의 양성자 수가 원자 번호예요. 카드를 고른 뒤 알맞은 칸을 눌러 보세요."}</p><p class="hint">주기율표: 원자 번호 순서로 왼쪽→오른쪽, 성질이 비슷한 원소가 같은 세로줄(족)에 오도록 줄을 바꿔요. 가로줄 = 주기, 세로줄 = 족</p>`; };
    left.append(cards); build(); side(box, left, info); say();
  },

  /* 4-5 해 보기: 원자·분자·이온 빙고 (생활 속 물질 3×3) */
  bingo(box, task) {
    const IT = [["풍선 속 헬륨", 0, "He", "풍선 속", "헬륨"], ["네온 간판 속 네온", 0, "Ne", "네온 간판 속", "네온"], ["숨 쉬는 산소", 1, "O₂", "숨 쉬는", "산소"], ["생수 속 물", 1, "H₂O", "생수 속", "물"], ["탄산음료의 이산화 탄소", 1, "CO₂", "탄산음료의", "이산화 탄소"], ["오존층의 오존", 1, "O₃", "오존층의", "오존"], ["소금 (염화 나트륨)", 2, "NaCl", "소금", "염화 나트륨"], ["조개껍데기 (탄산 칼슘)", 2, "CaCO₃", "조개껍데기", "탄산 칼슘"], ["습기 제거제 (염화 칼슘)", 2, "CaCl₂", "습기 제거제", "염화 칼슘"]];
    const ORD = [3, 6, 0, 8, 4, 1, 5, 2, 7]; const K = ["원자", "분자", "이온"]; let sel = -1, pick = -1; const done = new Set(); const info = note(), left = h("div");
    const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    const S = stage(left, 420, 330, c => { c.fillStyle = "#fffdf6"; c.fillRect(0, 0, 420, 330);
      ORD.forEach((it, cell) => { const x = 30 + (cell % 3) * 125, y = 15 + Math.floor(cell / 3) * 100, d = done.has(it); rr(c, x, y, 115, 90, 10, d ? ["#fff3c4", "#dff3ff", "#e6f8e9"][IT[it][1]] : cell === ORD.indexOf(sel) ? "#ffe9a8" : "#fff", INK, cell === ORD.indexOf(sel) ? 3 : 1.5);
        T(c, IT[it][3], x + 57, y + 26, 12, SUB); T(c, IT[it][4], x + 57, y + 48, 14); if (d) { T(c, IT[it][2] + " · " + K[IT[it][1]], x + 57, y + 78, 12, RD); } });
      lines.forEach(L => { if (L.every(i => done.has(ORD[i]))) { const p = i => [30 + (i % 3) * 125 + 57, 15 + Math.floor(i / 3) * 100 + 45]; ln(c, [p(L[0]), p(L[2])], "rgba(217,58,71,.35)", 6); } }); });
    S.cv.addEventListener("click", e => { const { x, y } = S.at(e), cx = Math.floor((x - 30) / 125), cy = Math.floor((y - 15) / 100); if (cx < 0 || cx > 2 || cy < 0 || cy > 2) return; sel = ORD[cy * 3 + cx]; pick = -1; say(); });
    const say = () => { const nb = lines.filter(L => L.every(i => done.has(ORD[i]))).length; info.innerHTML = `<b class="t">${nb ? `빙고 ${nb}줄!` : "칸을 눌러 물질을 골라요"}</b>`;
      if (sel >= 0) { const [n, a, f] = IT[sel]; info.append(h("p", {}, h("b", {}, `${n}을(를) 이루는 입자는?`)), ctl(...K.map((x, j) => bin(x, pick === j, () => { pick = j; if (j === a) { done.add(sel); if (lines.some(L => L.every(i => done.has(ORD[i])))) task("bingo"); if (done.size === IT.length) task("all"); } say(); }))));
        if (pick >= 0) info.append(h("p", { class: pick === a ? "" : "hint" }, pick === a ? ["맞아요. 매우 안정해서 원자 하나하나가 독립된 상태로 존재해요.", `맞아요. 원자들이 결합한 분자(${f})가 독립적으로 존재하며 그 물질의 성질을 나타내요.`, "맞아요. (+)전하와 (−)전하를 띠는 이온이 규칙적으로 많이 모여 있어요."][a] : "다시 생각해 보세요. 독립된 원자, 원자가 결합한 분자, 전하를 띤 이온 중 무엇일까요?")); }
      info.append(h("p", { class: "hint" }, "교과서 151쪽처럼 가로·세로·대각선으로 3칸을 먼저 연결하면 빙고! 이온으로 된 물질의 이름은 외우지 않아도 돼요.")); };
    side(box, left, info); say();
  },

  /* 4-6 해 보기: 이온 모형을 보고 화학식과 이름 쓰기 (생활 속 이온) */
  ionmodel(box, task) {
    const I = [["Na", "나트륨", 11, 10, "Na⁺", "나트륨 이온", "이온 음료 성분표"], ["Mg", "마그네슘", 12, 10, "Mg²⁺", "마그네슘 이온", "마그네슘 영양제"], ["Cl", "염소", 17, 18, "Cl⁻", "염화 이온", "이온 음료 성분표"], ["F", "플루오린", 9, 10, "F⁻", "플루오린화 이온", "충치 예방 치약"], ["Li", "리튬", 3, 2, "Li⁺", "리튬 이온", "리튬 이온 배터리"], ["O", "산소", 8, 10, "O²⁻", "산화 이온", "산화 이온"]];
    let q = 0, pf = "", pn = ""; const ok = new Set(); const info = note(), left = h("div");
    stage(left, 560, 250, (c, dt, tt) => { const [, n, p, e] = I[q]; c.fillStyle = "#f7f8fc"; c.fillRect(0, 0, 560, 250); dot(c, 190, 125, 26, "#e8505b", "#fff", 2); T(c, p, 190, 125, 18, "#fff");
      for (let i = 0; i < e; i++) { const a = tt * .7 + i * 2 * Math.PI / e, r = 70 + (i % 2) * 22; dot(c, 190 + Math.cos(a) * r, 125 + Math.sin(a) * r * .85, 8, "#4f7cff", "#fff", 1); T(c, "−", 190 + Math.cos(a) * r, 125 + Math.sin(a) * r * .85, 11, "#fff"); }
      T(c, `${n}의 이온 모형`, 420, 60, 15); T(c, `양성자 ${p}개`, 420, 100, 15, RD); T(c, `전자 ${e}개`, 420, 130, 15, BL); T(c, `가운데 숫자 = 양성자 수`, 420, 200, 12, SUB); });
    const say = () => { const [s, n, p, e, f, nm, use] = I[q], d = p - e; info.innerHTML = `<b class="t">이온 ${q + 1}. 전자를 ${d > 0 ? d + "개 잃었을까, 얻었을까?" : -d + "개 잃었을까, 얻었을까?"}</b><p>${n} 원자는 양성자와 전자가 ${p}개씩 있어 중성이에요.</p>`;
      const F = [f, d > 0 ? f.replace("⁺", "⁻") : f.replace("⁻", "⁺"), s + (Math.abs(d) === 2 ? (d > 0 ? "⁺" : "⁻") : (d > 0 ? "²⁺" : "²⁻")), s].filter((x, i, a) => a.indexOf(x) === i);
      info.append(h("p", {}, h("b", {}, "화학식")), ctl(...F.sort().map(x => bin(x, pf === x, () => { pf = x; say(); }))));
      if (pf && pf !== f) info.append(h("p", { class: "hint" }, "전자는 (−)전하를 띠어요. 전자를 잃으면 (+), 얻으면 (−) 전하를 띠어요. 잃거나 얻은 전자 수를 원소 기호 오른쪽 위에 써요(1은 생략)."));
      if (pf === f) { const N = [nm, n + (d > 0 ? "화 이온" : " 이온"), n.replace(/소$/, "") + "화 이온"].filter((x, i, a) => a.indexOf(x) === i);
        info.append(h("p", {}, h("b", {}, "이름")), ctl(...N.sort().map(x => bin(x, pn === x, () => { pn = x; if (x === nm) { ok.add(q); if (ok.size >= 3) task("three"); if (ok.size === I.length) task("all"); } say(); }))));
        if (pn) info.append(h("p", { class: pn === nm ? "" : "hint" }, pn === nm ? `맞아요. ${f} ${nm} — ${use}에서 볼 수 있어요. 이온이 되어도 양성자 수는 그대로예요.` : "양이온은 원소 이름 뒤에 ‘이온’을, 음이온은 ‘소’를 떼고 ‘~화 이온’을 붙여요."), ctl(btn("다음 이온 ▶", () => { q = (q + 1) % I.length; pf = pn = ""; say(); }, "tg pri"))); } };
    side(box, left, info); say();
  },

  /* 4-6 문제 해결하기(157쪽): 간이 전기 전도계로 이온이 들어 있는 음료 찾기 */
  drinks(box, task) {
    const D = [["증류수", 0, "#eaf6ff"], ["설탕물", 0, "#fff7e0"], ["이온 음료", 1, "#e6f3ff"], ["소금물 (땀과 비슷)", 1, "#f4f4f4"], ["오렌지 주스", 1, "#ffc04d"], ["우유", 1, "#ffffff"]];
    let k = -1; const tried = new Set(); const info = note(), left = h("div");
    stage(left, 560, 260, (c, dt, tt) => { c.fillStyle = "#f7f8fc"; c.fillRect(0, 0, 560, 260); const on = k >= 0 && D[k][1];
      rr(c, 190, 150, 180, 100, 12, k >= 0 ? D[k][2] : "#eee", INK, 2); T(c, k >= 0 ? D[k][0] : "음료를 골라요", 280, 236, 14);
      rr(c, 230, 20, 100, 60, 10, "#232046"); dot(c, 280, 50, 14, on ? "#ffe14d" : "#555", "#fff", 2); T(c, "간이 전기 전도계", 280, 10, 11, SUB); if (on) { for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(340, 50, 10 + i * 8 + (tt * 20 % 8), -.6, .6); c.strokeStyle = SUB; c.lineWidth = 2; c.stroke(); } T(c, "삐–", 390, 50, 14, OK); }
      ln(c, [[260, 80], [260, 190]], "#888", 4); ln(c, [[300, 80], [300, 190]], "#888", 4); T(c, "(+)극", 236, 140, 11, RD); T(c, "(−)극", 324, 140, 11, BL);
      if (k >= 0 && D[k][1]) for (let i = 0; i < 8; i++) { const pos = i % 2 === 0, t = (tt * .25 + i * .29) % 1, y = 166 + (i % 4) * 16; dot(c, pos ? 205 + t * 90 : 355 - t * 90, y, 7, pos ? "#ffd6da" : "#d6e4ff", pos ? RD : BL, 1.5); T(c, pos ? "+" : "−", pos ? 205 + t * 90 : 355 - t * 90, y, 11, pos ? RD : BL); } });
    const say = () => { info.innerHTML = k < 0 ? `<b class="t">이온이 들어 있는 음료 찾기</b><p>음료에 전극을 담가 보세요. 전기가 통하면 불이 켜지고 소리가 나요.</p>` : `<b class="t">${D[k][0]}: ${D[k][1] ? "불이 켜졌어요!" : "불이 켜지지 않아요"}</b><p>${D[k][1] ? "이온이 들어 있어요. 전하를 띤 이온이 전기력을 받아 양이온은 (−)극, 음이온은 (+)극 쪽으로 이동하면서 전기가 통해요." : "이온이 거의 없어서 전기가 통하지 않아요. 설탕은 물에 녹아도 이온으로 나뉘지 않아요."}</p>`;
      info.append(h("p", { class: "hint" }, "두 번째 블록 질문: 땀에는 염화 나트륨이 녹아 있어 나트륨 이온(Na⁺)과 염화 이온(Cl⁻)이 있어요. 그래서 땀에 젖은 손은 전기가 더 잘 통해 감전 위험이 높아요. 전극은 한 번 쓸 때마다 증류수로 닦아요.")); };
    left.append(pickRow(D.map((x, j) => [j, x[0]]), -1, v => { k = v; tried.add(v); if ([...tried].filter(i => D[i][1]).length >= 2 && [...tried].some(i => !D[i][1])) task("find"); if (tried.size === D.length) task("all"); say(); }));
    side(box, left, info); say();
  }
};
