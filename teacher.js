/* 통합 교사용 페이지
   첫 화면: 단원별 모든 차시 (스크롤) → 차시를 고르면 한 화면에
   [왼쪽 위: 반 고르기] [오른쪽 위: 진행 단추·참여 학생 번호]
   [왼쪽 아래: 고른 학생의 진행 상황·답] [오른쪽 아래: 학생 화면 (미리 보기)] */
import { connect, ls, day, h, clock, fontControl, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, setPersistence, browserSessionPersistence, ref, get, set, update, remove, onValue } from "./fb.js";
import { UNITS, LESSONS, HOME, GRADES, unitOf } from "./catalog.js";
import { DATA } from "./data.js";
const ID = "teacher@science-class.example.com", BRIDGE = "https://script.google.com/macros/s/AKfycbyhtaCm2c_xI7PT_7rsvYYks-WDyg6GFWry774lU-Wkgw5XJGoSRoX5CqwYZ-2jYbMwYw/exec";
const STEPS = { "u2-12": 1, "u3-8": 1, "u3-9": 1, "u4-7": 10, "u4-8": 1, "u4-9": 1, "u5-5": 1, "g3u1-0": 10, "u6-10": 1, "u5-9": 6, "u6-9": 7, "u7-2": 6, "u7-12": 6, "u8-10": 6, "u8-11": 6 };
const stepsOf = id => DATA[id] ? DATA[id].length : STEPS[id] || 5, titlesOf = id => DATA[id] ? DATA[id].map(s => s.t) : TITLES[id] || null;
const TITLES = { "u2-12": ["암석 분류 상자"], "u3-8": ["레이저 거울 퍼즐"], "u3-9": ["과학 방탈출"], "u4-7": ["원소 카드", "원소 빙고", "이온식 카드", "이온 빙고", "타임어택 · 원소기호", "타임어택 · 이온", "화학식 카드", "타임어택 · 분자·화합물", "타임어택 · 전체", "이온 시소 퍼즐"], "u6-10": ["기관계 스티커북"], "u4-8": ["원소주소찾기: 주기율표"], "u4-9": ["화학빙고"], "u5-5": ["공포의 성 방탈출"] };
TITLES["g3u1-0"] = TITLES["u4-7"];
for (let u = 1; u <= 7; u++) { STEPS[`g1u${u}-0`] = 1; TITLES[`g1u${u}-0`] = ["과학 빙고"]; STEPS[`g1u${u}-90`] = 1; TITLES[`g1u${u}-90`] = ["방탈출"]; } // 1학년 단원별 빙고·방탈출
for (let u = 5; u <= 8; u++) { STEPS[`u${u}-80`] = 1; TITLES[`u${u}-80`] = ["초성퀴즈"]; } // 2학년 5~8단원 초성퀴즈
const noSheet = l => l.g === 1; // 1학년 결과는 구글 시트로 보내지 않는다 (2026-12-28)
/* 놀이 차시(l.game)의 랭킹: [저장 이름, 제목, 단위, 작을수록 잘함] */
let rk = 0, rkBig = false; // 랭킹 종류·크게 보기 (반을 바꿔도 그대로)
const RKS = {
  "u2-12": [["rock2_s", "60초 도전 최고 점수", "점"], ["rock2_n", "60초 도전 맞힌 개수", "개"]],
  "u3-9": [["esc_t", "최단 탈출 시간 (힌트 1개 +30초)", "초", 1], ["esc_h", "힌트 적게 쓰기", "개", 1]],
  "u3-8": [["laser_s", "별 모으기 (36개 중)", "개"], ["laser_n", "깬 단계 (12단계 중)", "개"]],
  "u4-7": [["quiz_all", "타임어택 · 전체", "점"], ["quiz_el", "타임어택 · 원소기호", "점"], ["quiz_ion", "타임어택 · 이온", "점"], ["quiz_mol", "타임어택 · 분자·화합물", "점"], ["bingo_t", "원소 빙고 최단 시간", "초", 1], ["bingo_it", "이온 빙고 최단 시간", "초", 1], ["puzzle_n", "이온 퍼즐 완성 수", "개"]],
  "u5-5": [["cas_t", "최단 탈출 시간 (힌트 +30초, 실수 +10초)", "초", 1], ["cas_h", "힌트 적게 쓰기", "개", 1], ["cas_x", "실수 적게 하기", "번", 1]],
  "u4-9": [["cb_c", "가장 빨리 빙고 (부른 횟수)", "번", 1], ["cb_w", "빙고 성공 횟수", "회"]],
  ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map(u => [`g1u${u}-0`, [["cb_c", "가장 빨리 빙고 (부른 횟수)", "번", 1], ["cb_w", "빙고 성공 횟수", "회"]]])),
  ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map(u => [`g1u${u}-90`, [["eg_t", "최단 탈출 시간 (힌트 +30초, 실수 +10초)", "초", 1], ["eg_h", "힌트 적게 쓰기", "개", 1], ["eg_x", "실수 적게 하기", "번", 1]]])),
  ...Object.fromEntries([5, 6, 7, 8].map(u => [`u${u}-80`, [["cq_s", "초성퀴즈 최고 점수", "점"], ["cq_h", "초성만 보고 맞힌 문제 (한 판 최고)", "개"], ["cq_w", "맞힌 낱말 수", "개"]]])),
  "u4-8": [["pt_s", "60초 도전 최고 점수", "점"], ["pt_n", "60초 도전 맞힌 개수", "개"], ["pt_st", "끝낸 단계 (3단계 중)", "개"]],
  "u6-10": [["body_t", "인체 완성 최단 시간", "초", 1], ["body_m", "가장 적은 실수", "회", 1], ["body_n", "인체 완성 횟수", "회"]]
};
RKS["g3u1-0"] = RKS["u4-7"];
/* 학생 이름: 학생이 로그인할 때 적은 이름(접속 신청 req의 nm)을 먼저 쓰고,
   없으면 이 컴퓨터에만 저장한 2학년 이름 명단을 쓴다 (명단은 Firebase·구글 시트로 보내지 않음) */
const roster = () => { try { return JSON.parse(ls.get("troster") || "{}"); } catch (e) { return {}; } };
const nameOn = () => ls.get("tnames") !== "0";
let LIVE_NM = {}, CUR_G = 2; // 지금 보는 반의 번호 → 학생이 적은 이름, 지금 차시의 학년
const nameOf = (c, n) => nameOn() ? (LIVE_NM[n] || (CUR_G === 2 ? (roster()[c] || {})[n] : "") || "") : "";
const who = (c, n) => { const m = nameOf(c, n); return m ? `${n}번 ${m}` : n + "번"; };
function rosterDlg(c0, after, live) {
  let c = c0 || 1; const NL = String.fromCharCode(10);
  /* live: 지금 보는 반에 로그인한 학생 [{n, nm}] (학생이 로그인할 때 적은 이름) */
  const lv = (live || []).slice().sort((a, b) => a.n - b.n);
  const liveBox = lv.length || live ? h("section", { class: "rosl" }, h("h3", {}, `${c0}반 로그인한 학생 ${lv.length}명`),
    lv.length ? h("ol", {}, lv.map(x => h("li", {}, h("i", {}, x.n + "번"), h("b", { class: x.nm ? "" : "no" }, x.nm || "이름 없음")))) : h("p", { class: "hint" }, "아직 로그인한 학생이 없어요."),
    lv.some(x => x.nm) ? btn("이 이름들을 아래 명단에 넣기", () => { if (c !== c0) { save(false); c = c0; load(); } const o = parse(ta.value); lv.forEach(x => { if (x.nm) o[x.n] = x.nm; }); ta.value = Object.keys(o).sort((a, b) => a - b).map(n => n + " " + o[n]).join(NL); }) : null) : null;
  const ta = h("textarea", { rows: 14, "aria-label": "번호와 이름 명단", placeholder: ["한 줄에 한 명씩", "1 김가영", "2 이나래", "…", "(엑셀에서 번호·이름 두 칸을 복사해 붙여도 돼요)"].join(NL) }), tabs = h("div", { class: "seg" }), info = h("p", { class: "hint" });
  const load = () => { const r = roster()[c] || {}; ta.value = Object.keys(r).sort((a, b) => a - b).map(n => n + " " + r[n]).join(NL); tabs.textContent = ""; for (let n = 1; n <= 7; n++) tabs.append(btn(n + "반", () => { save(false); c = n; load(); }, n === c ? "on" : "")); info.textContent = `${c}반 ${Object.keys(r).length}명 저장됨`; };
  const parse = t => { const o = {}; t.split(/\r?\n/).map(x => x.trim()).filter(Boolean).forEach((x, i) => { const m = /^(\d{1,2})\s*(?:번)?[\s,.]*\s(.+)$|^(\d{1,2})\s*(?:번)?[,.](.+)$/.exec(x); const n = m ? +(m[1] || m[3]) : i + 1, nm = (m ? (m[2] || m[4]) : x).trim().slice(0, 12); if (n >= 1 && n <= 40 && nm) o[n] = nm; }); return o; };
  const save = (msg) => { const all = roster(), o = parse(ta.value); if (Object.keys(o).length) all[c] = o; else delete all[c]; ls.set("troster", JSON.stringify(all)); if (msg) toast(`${c}반 명단 ${Object.keys(o).length}명을 이 컴퓨터에 저장했어요.`); };
  const d = h("dialog", { class: "rosd" }, h("form", { method: "dialog" }, h("h2", {}, "학생 이름 명단"), h("p", {}, "명단은 이 컴퓨터의 브라우저에만 저장돼요. 학생 화면, 서버, 구글 시트에는 올라가지 않아요."), liveBox, tabs, ta, info,
    h("div", { class: "row" }, btn("저장", () => { save(true); load(); }, "pri"), btn("이 반 명단 지우기", () => { if (confirm(`${c}반 명단을 이 컴퓨터에서 지울까요?`)) { ta.value = ""; save(false); load(); } }), btn("닫기", () => { save(false); d.close(); }))));
  document.body.append(d); d.onclose = () => { d.remove(); if (after) after(); }; load(); d.showModal();
}
const noOf = l => /^\d+$/.test(l.no) ? l.no + "차시" : l.no;
/* 차시 버튼에 보여 줄 도입 질문 (① 궁금해!의 제목) */
const introOf = id => { const s = DATA[id] && DATA[id][0]; const b = s && s.b.find(x => x.k === "h"); return b ? b.t : ""; };
const fb = connect("teacher"), R = p => ref(fb.db, p), $ = h("main", { class: "tp" }); let offs = [], bridge = "";
const font = fontControl(v => { document.documentElement.style.setProperty("--fs", v); fitBig(); }, "tfont"); document.documentElement.style.setProperty("--fs", font.value);
const crumb = h("div", { class: "crumb" });
document.body.append(h("header", { class: "tbar" }, h("b", {}, "통합 교사용"), crumb, h("span", { class: "sp" }), font.el, clock(h("time", { class: "sc-clock", "aria-label": "지금 시각" }))), $);
const btn = (t, f, c) => h("button", { type: "button", class: c, onclick: f }, t);
const clear = () => { offs.forEach(f => f()); offs = []; }, on = (p, f) => offs.push(onValue(R(p), s => f(s.val()), () => f(null)));
function view(...k) { $.textContent = ""; $.append(...k.filter(Boolean)); }
let toastT; function toast(t, bad) { document.querySelector(".toast")?.remove(); const e = h("div", { class: "toast" + (bad ? " bad" : ""), role: "status" }, t); document.body.append(e); clearTimeout(toastT); toastT = setTimeout(() => e.remove(), 3500); }
async function post(o) { const ac = new AbortController(), t = setTimeout(() => ac.abort(), 40000); try { const r = await fetch(BRIDGE, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(o), signal: ac.signal }); return await r.json(); } finally { clearTimeout(t); } }

/* ---------- 결과 시트로 보내기 (반 화면과 자동 모아 보내기가 함께 쓴다) ---------- */
const hms = t => t ? new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).format(t) : "";
const lastT = (a, p) => Math.max((p && p.t) || 0, ...Object.values(a || {}).map(v => v.t || 0));
/* need: [{u, n, nm, a: 답, p: 진행}] · rnd: 놀이 회차(놀이가 아니면 0) */
async function sendRows(l, c, ss, need, rnd) {
  const cols = {}; need.forEach(x => Object.entries(x.a || {}).forEach(([k, v]) => { cols[k] = [v.l || k, v.o || 0]; })); if (need.some(x => x.nm)) cols.nm = ["이름", -1];
  const r = await post({ a: "sync", token: bridge, g: l.g || 2, sheet: l.sheet, cols: Object.entries(cols).sort((a, b) => a[1][1] - b[1][1]).map(([k, v]) => [k, v[0]]), rows: need.map(x => ({ id: `${ss}-${c}-${x.u.slice(0, 10)}` + (rnd ? "-r" + rnd : ""), round: rnd ? rnd + "차" : "", date: `${ss.slice(0, 4)}-${ss.slice(4, 6)}-${ss.slice(6, 8)}${ss.slice(8)}`, cls: c, n: x.n, step: (x.p.step || 0) + 1, done: x.p.done || 0, time: hms(lastT(x.a, x.p)), ans: Object.assign(x.nm ? { nm: x.nm } : {}, Object.fromEntries(Object.entries(x.a || {}).map(([k, v]) => [k, v.v]))) })) });
  if (!r.ok) throw new Error(r.error);
  await update(R(`sync/${l.id}_${c}/${ss}`), Object.fromEntries(need.map(x => [x.u, lastT(x.a, x.p)])));
}

/* ---------- 빠진 기록 자동으로 모아 보내기 (2026-12-30) ----------
   교사용 화면이 어디든 열려 있으면 모든 차시·모든 반에서 아직 시트로 보내지 않은 답을 찾아 보낸다.
   로그인하면 지난 날짜(처음 14일, 그다음은 마지막으로 다 살펴본 날부터)도 한 번 훑고, 그 뒤 3분마다 지금 수업만 본다.
   지금 보고 있는 반(boardKey)은 반 화면이 15초마다 직접 보내므로 건너뛴다. */
const SW = { on: false, busy: false, timer: 0, txt: "", bad: false, past: "" }; let boardKey = "";
const dayBack = (d, n) => new Date(Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8) - n)).toISOString().slice(0, 10).replace(/-/g, "");
function swSay(t, bad) { SW.txt = t; SW.bad = !!bad; document.querySelectorAll(".swp").forEach(e => { e.textContent = t; e.classList.toggle("bad", !!bad); }); }
async function pool(list, n, f) { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < list.length && SW.on) await f(list[i++]); })); }
async function sweep(manual) {
  if (SW.busy || !SW.on) return; if (!bridge) { swSay("시트가 연결되지 않아 기록을 보내지 못해요.", true); return; }
  SW.busy = true; const today = day(), full = manual || SW.past !== today; let sent = 0, fail = 0, auth = false;
  try {
    if (full) swSay("시트에 빠진 기록이 있는지 찾는 중…");
    const jobs = [], keys = LESSONS.filter(l => !noSheet(l)).flatMap(l => [1, 2, 3, 4, 5, 6, 7].map(c => ({ l, c, key: `${l.id}_${c}` })));
    const last = ls.get("swept") || "", from = last && !manual ? [dayBack(last, 1), dayBack(today, 35)].sort()[1] : dayBack(today, 14);
    await pool(keys, 40, async k => {
      const v = (await get(R("live/" + k.key))).val(); if (!v || !v.sid) return; const cur = String(v.sid), add = async ss => { const a = (await get(R(`ans/${k.key}/${ss}`))).val(); if (a) jobs.push({ ...k, ss, a, cur: ss === cur, round: +v.round || 1 }); return !!a; };
      if (!full) { if (cur.slice(0, 8) === today) await add(cur); return; }
      for (let d = cur.slice(0, 8); d >= from; d = dayBack(d, 1)) { // 같은 날 「새로 시작」을 하면 뒤에 b, c …가 붙는다
        const top = d === cur.slice(0, 8) ? (cur[8] || "a").charCodeAt(0) - 97 : 1;
        for (let i = 0, more = top; i <= more && i < 26; i++) { const ok = await add(d + (i ? String.fromCharCode(97 + i) : "")); if (ok && i === more && d !== cur.slice(0, 8)) more++; }
      }
    });
    jobs.sort((a, b) => a.ss < b.ss ? -1 : a.ss > b.ss ? 1 : 0);
    for (const j of jobs) {
      if (!SW.on || auth) break; if (boardKey === j.key + "/" + j.ss) continue;
      const base = p => R(`${p}/${j.key}/${j.ss}`), sy = (await get(base("sync"))).val() || {}, fresh = Object.keys(j.a).filter(u => lastT(j.a[u]) > (sy[u] || 0)); if (!fresh.length) continue;
      const [rq, st, pr] = (await Promise.all([get(base("req")), get(base("st")), get(base("prog"))])).map(x => x.val() || {});
      // 회차: 지금 수업은 live.round, 지난 수업은 초기화할 때 남긴 _r. 둘 다 모르는 옛 수업은 이미 보낸 줄을 덮어쓰지 않게 새 학생만 보낸다
      const rnd = j.l.game ? (j.cur ? j.round : +sy._r || 1) : 0, sure = !j.l.game || j.cur || sy._r || j.ss >= "20261230";
      const need = fresh.filter(u => st[u] === "ok" && rq[u] && (sure || !sy[u])).map(u => ({ u, n: rq[u].n, nm: rq[u].nm || "", a: j.a[u], p: pr[u] || {} }));
      for (let i = 0; i < need.length; i += 60) { const part = need.slice(i, i + 60); try { await sendRows(j.l, j.c, j.ss, part, rnd); sent += part.length; if (full) swSay(`빠진 기록을 시트에 넣는 중… ${sent}명`); } catch (e) { fail += part.length; if (e.message === "auth") { auth = true; break; } } }
    }
    if (!SW.on) return;
    if (auth) swSay("시트 연결을 다시 해 주세요. 기록을 보내지 못했어요.", true);
    else if (fail) swSay(`${fail}명의 기록을 시트에 넣지 못했어요. 3분 뒤 다시 해요.`, true);
    else { if (full) { SW.past = today; ls.set("swept", today); } swSay(sent ? `${hms(Date.now())} 시트에 ${sent}명의 기록을 넣었어요 ✓` : `${hms(Date.now())} 확인: 빠진 기록이 없어요 ✓`); }
  } catch (e) { if (SW.on) swSay("기록을 확인하지 못했어요. 3분 뒤 다시 해요.", true); }
  finally { SW.busy = false; }
}
function sweepOn() { SW.on = true; clearInterval(SW.timer); SW.timer = setInterval(() => sweep(), 180000); sweep(); }
function sweepOff() { SW.on = false; SW.past = ""; clearInterval(SW.timer); }

/* ---------- 로그인 ---------- */
function login(first) {
  clear(); $.className = "tp"; crumb.textContent = ""; const pw = h("input", { type: "password", autocomplete: "current-password", placeholder: "교사 비밀번호 (8자 이상)", "aria-label": "교사 비밀번호" }), code = h("input", { type: "text", placeholder: "등록 코드", "aria-label": "등록 코드", autocomplete: "off" }), err = h("p", { class: "err", role: "alert" });
  const f = h("form", { class: "lg" }, h("h1", {}, first ? "처음 설정" : "교사 로그인"), first ? h("p", {}, "등록 코드는 선생님 컴퓨터의 ‘비밀키 → 과학수업앱_교사등록코드.txt’에 있어요. 쓸 비밀번호를 정해 주세요.") : null, first ? code : null, pw, h("button", { class: "pri big", type: "submit" }, first ? "등록하고 시작" : "들어가기"), err, btn(first ? "로그인으로 돌아가기" : "처음이신가요? 처음 설정", () => login(!first), "ln"));
  f.onsubmit = async e => {
    e.preventDefault(); err.textContent = "확인하는 중…";
    try {
      await setPersistence(fb.auth, browserSessionPersistence);
      if (first) {
        if (pw.value.length < 8) { err.textContent = "비밀번호를 8자 이상으로 정해 주세요."; return; }
        let u; try { u = (await createUserWithEmailAndPassword(fb.auth, ID, pw.value)).user; } catch (x) { if (x.code !== "auth/email-already-in-use") throw x; u = (await signInWithEmailAndPassword(fb.auth, ID, pw.value)).user; }
        try { await set(R("cfg/admins/" + u.uid), code.value.trim()); await remove(R("cfg/claim")); } catch (x) { if (!(await get(R("cfg/admins/" + u.uid))).exists()) { await signOut(fb.auth); err.textContent = "등록 코드가 맞지 않거나 이미 사용되었어요."; return; } }
      } else await signInWithEmailAndPassword(fb.auth, ID, pw.value);
      enter();
    } catch (x) { err.textContent = { "auth/invalid-credential": "비밀번호가 맞지 않거나 아직 등록하지 않았어요.", "auth/wrong-password": "비밀번호가 맞지 않아요. 이미 등록했다면 그때 정한 비밀번호를 쓰세요.", "auth/too-many-requests": "여러 번 틀렸어요. 잠시 뒤 다시 해 주세요." }[x.code] || "서버에 연결하지 못했어요. 인터넷을 확인해 주세요."; }
  };
  view(f);
}
async function enter() { try { if (!(await get(R("cfg/admins/" + fb.auth.currentUser.uid))).exists()) { await signOut(fb.auth); login(true); return; } bridge = (await get(R("cfg/bridge"))).val() || ""; } catch (e) { login(); return; }
  sweepOn();
  // teacher.html?l=u4-7 (&c=반) 으로 열면 그 차시 화면으로 바로 간다
  const q = new URLSearchParams(location.search), L0 = LESSONS.find(x => x.id === q.get("l"));
  if (L0) lesson(L0, +q.get("c") || 0); else lessons();
}

/* ---------- 놀이 랭킹: 학년 단추로 나누어 보기 (고른 학년은 이 컴퓨터에 기억) ---------- */
function gameRanks() {
  const G = GRADES.filter(g => LESSONS.some(l => l.game && l.g === g)); if (!G.length) return null;
  let g = 0; try { g = +localStorage.getItem("tp-rank-grade"); } catch (e) {} if (!G.includes(g)) g = G[0];
  const box = h("section", { class: "games" });
  const paint = () => {
    const L = LESSONS.filter(l => l.game && l.g === g).sort((a, b) => a.unit - b.unit); // 단원 차례로
    box.textContent = "";
    box.append(h("div", { class: "ghd" }, h("h2", {}, "놀이 랭킹"), h("div", { class: "tabs", role: "group", "aria-label": "학년 고르기" }, G.map(x => { const b = btn(`${x}학년`, () => { g = x; try { localStorage.setItem("tp-rank-grade", x); } catch (e) {} paint(); box.querySelector(".tabs .on").focus(); }, x === g ? "on" : ""); b.setAttribute("aria-pressed", x === g); return b; }))),
      h("div", { class: "ggrid" }, L.filter(l => !l.grp).map(l => btn([h("b", {}, "🏆 " + l.title), h("small", {}, `${l.g}학년 ${l.unit}단원 놀이 · 반별 순위 보기`)], () => lesson(l), "gbtn")),
        [...new Set(L.map(l => l.grp).filter(Boolean))].map(n => { const M = L.filter(l => l.grp === n); return btn([h("b", {}, "🏆 " + n), h("small", {}, `${g}학년 ${M[0].unit}~${M[M.length - 1].unit}단원 · 들어가서 단원 고르기`)], () => lesson(M.find(l => l.id === ls.get("tgrp")) || M[0]), "gbtn"); })));
  };
  paint(); return box;
}

/* ---------- 첫 화면: 단원별 모든 차시 ---------- */
function lessons() {
  clear(); $.className = "tp scroll"; crumb.textContent = "차시 선택";
  view(h("div", { class: "pgt" }, h("h1", {}, "오늘 수업할 차시를 골라 주세요"), h("span", { class: "sp" }), btn("QR·주소", qr), btn(bridge ? "시트 연결됨 ✓" : "시트 연결하기", pair, bridge ? "" : "warn"), btn("로그아웃", async () => { sweepOff(); clear(); await signOut(fb.auth); login(); })),
    h("div", { class: "swr" }, h("b", {}, "구글 시트"), h("span", { class: "swp" + (SW.bad ? " bad" : ""), role: "status" }, SW.txt), btn("빠진 기록 시트에 넣기", () => sweep(true))),
    gameRanks(),
    ...GRADES.flatMap(g => { const us = UNITS.filter(u => u.g === g && u.n && LESSONS.some(l => l.g === g && l.unit === u.n && !l.hidden)); return [h("h2", { class: "grade" }, g + "학년"), ...us.map(u => [u.n, u, g])]; }).concat([[0, unitOf(2, 0), 2]]).map(x => { if (!Array.isArray(x)) return x; const [n, u, g] = x, ls_ = LESSONS.filter(l => l.g === g && l.unit === n && !l.hidden && !l.grp); return h("section", { class: "unit", style: `--c:${u.c}` }, h("h2", {}, n ? `${g}학년 ${n}단원 · ${u.t}` : u.t), h("div", { class: "lgrid" }, ls_.map(l => btn([h("small", {}, DATA[l.id] ? `${noOf(l)} · ${stepsOf(l.id)}단계` : noOf(l)), h("b", {}, l.title), introOf(l.id) ? h("span", { class: "iq" }, introOf(l.id)) : null], () => lesson(l))))); }));
}

/* ---------- 차시 화면 ---------- */
function lesson(l, c0) {
  clear(); $.className = "tp"; crumb.textContent = l.title; CUR_G = l.g || 2; LIVE_NM = {}; if (l.grp) ls.set("tgrp", l.id);
  const st = {}, N = stepsOf(l.id), TT = titlesOf(l.id); let c = 0, kill = null, picked = false;
  const clsBox = h("div", { class: "cls" }), stu = h("div", { class: "stu" }), det = h("div", { class: "det" });
  const frame = h("iframe", { title: "학생 화면 미리 보기", tabindex: "-1" }), fw = h("div", { class: "fw" }, frame), pinfo = h("span", { class: "pinfo" });
  const bigBtn = btn("크게 보기", () => { bw.classList.toggle("bigpeek"); bigBtn.textContent = bw.classList.contains("bigpeek") ? "작게 보기" : "크게 보기"; fitFrame(); });
  const gm = !!l.game, gsel = gm && TT && TT.length > 1 ? h("div", { class: "seg gsel" }) : null; // 놀이: 어떤 놀이 화면을 볼지 고르는 단추
  const peek = h("div", { class: "peek" }, h("div", { class: "ph" }, h("b", {}, "학생 화면"), gsel, pinfo, h("span", { class: "sp" }), bigBtn, gm ? null : btn("닫기", () => setPeek(false))), fw);
  const low = h("div", { class: "low" }, det, peek), bw = h("div", { class: "bw" + (gm ? " gm" : "") }, clsBox, stu, low);
  const peekBtn = btn("", () => setPeek(!bw.classList.contains("pk")), "pri");
  view(h("div", { class: "pgt" }, btn("◀ 차시 선택", lessons), h("span", { class: "chip" }, `${l.g !== 2 ? l.g + "학년 " : ""}${l.unit ? l.unit + "단원 " : ""}${noOf(l)}`), h("h1", {}, l.title), l.grp ? h("div", { class: "seg", role: "group", "aria-label": "단원 고르기" }, LESSONS.filter(x => x.grp === l.grp && x.g === l.g).map(x => btn(x.unit + "단원", () => { if (x !== l) lesson(x, c); }, x === l ? "on" : ""))) : null, h("span", { class: "sp" }), gm ? null : peekBtn), bw);
  // 학생 화면: 너비 1200px 화면을 줄여서 보여 준다 (미리 보기라 저장되지 않음)
  let src = "", want = 0, who0 = "";
  function fitFrame() { const w = fw.clientWidth, hh = fw.clientHeight; if (!w || !hh) return;
    if (bw.classList.contains("bigpeek") && innerWidth <= 900) { frame.style.width = w + "px"; frame.style.height = hh + "px"; frame.style.transform = "none"; return; } // 휴대폰·태블릿 크게 보기: 줄이지 않고 그 기기 화면 그대로
    const VW = 1200, VH = Math.round(Math.max(640, Math.min(900, VW * hh / w))), k = Math.min(w / VW, hh / VH); frame.style.width = VW + "px"; frame.style.height = VH + "px"; frame.style.transform = `translate(${(w - VW * k) / 2}px,${(hh - VH * k) / 2}px) scale(${k})`; }
  new ResizeObserver(fitFrame).observe(fw);
  function peekTo(step, who) { want = step; who0 = who || ""; if (gsel) { gsel.textContent = ""; gsel.append(...TT.map((t, i) => btn(t, () => peekTo(i, ""), i === step ? "on" : ""))); } pinfo.textContent = gm ? (who ? `${who}이 하는 놀이 · 미리 보기라 기록되지 않아요` : "미리 보기라 기록되지 않아요") : who ? `${who} 화면 · ${step + 1}단계${TT ? " " + TT[step] : ""} (미리 보기, 답은 저장되지 않아요)` : `${step + 1}단계${TT ? " " + TT[step] : ""} (미리 보기, 답은 저장되지 않아요)`; if (!bw.classList.contains("pk")) return; const u = l.url + (l.url.includes("?") ? "&" : "?") + "demo=1" + (step ? "&step=" + step : ""); if (u !== src) { src = u; frame.src = u; } }
  function setPeek(v) { bw.classList.toggle("pk", v); if (!gm) ls.set("tpeek", v ? "1" : "0"); peekBtn.textContent = v ? "학생 화면 닫기" : "👀 학생 화면 보기"; if (!v) { bw.classList.remove("bigpeek"); bigBtn.textContent = "크게 보기"; } else peekTo(want, who0); setTimeout(fitFrame, 30); }
  setPeek(gm || ls.get("tpeek") === "1");
  offs.push(() => { if (kill) kill(); });
  function drawCls() {
    clsBox.textContent = ""; clsBox.append(h("b", { class: "cap" }, "수업하는 반"));
    for (let n = 1; n <= 7; n++) { const v = st[n], o = v && v.sid && v.sid.slice(0, 8) === day(); clsBox.append(btn([h("b", {}, n + "반"), h("span", {}, o ? (v.open ? "● 수업 중" : "마침") : "")], () => choose(n), (n === c ? "on " : "") + (o && v.open ? "open" : ""))); }
  }
  function choose(n) {
    c = n; picked = true; drawCls(); if (kill) kill();
    kill = board(l, n, { stu, det, bw, N, TT, peekTo, choose });
  }
  for (let n = 1; n <= 7; n++) on(`live/${l.id}_${n}`, v => { st[n] = v; drawCls(); if (!picked) { const o = Object.keys(st).find(k => st[k] && st[k].open && st[k].sid && st[k].sid.slice(0, 8) === day()); if (o) choose(+o); } });
  drawCls(); stu.append(h("p", { class: "empty" }, "◀ 왼쪽에서 수업하는 반을 골라 주세요.")); det.append(h("p", { class: "empty sm" }, "반을 고르고 학생 번호를 누르면 진행 상황이 여기에 보여요.")); peekTo(0);
  if (c0 >= 1 && c0 <= 7) choose(c0);
}

/* 보통 화면: 명단 글자만 줄여서 반 전체가 스크롤 없이 보이게 (11px보다 작게는 안 함) */
function fitList() {
  const el = document.querySelector(".rk:not(.big)"), ul = el && el.querySelector(".rkb"); if (!ul) return;
  ul.style.fontSize = ""; const px = parseFloat(getComputedStyle(ul).fontSize);
  for (let f = 1; el.scrollHeight > el.clientHeight + 1 && (f - .04) * px * 1.1 >= 11;) { f -= .04; ul.style.fontSize = f.toFixed(2) + "em"; }
}
/* 크게 보기: 스크롤 없이 한 화면에 다 들어가도록 단추·명단 글자를 함께 줄인다 (작아지면 한 줄에 더 많이 들어감) */
function fitBig() {
  fitList();
  const el = document.querySelector(".rk.big"); if (!el) return;
  let f = 1.35; el.style.fontSize = "";
  while (el.scrollHeight > el.clientHeight + 1 && f > .6) { f -= .05; el.style.fontSize = f.toFixed(2) + "em"; }
}
addEventListener("resize", () => fitBig());
if (document.fonts) document.fonts.addEventListener("loadingdone", () => fitBig());
/* ---------- 한 반의 현황 ---------- */
function board(l, c, U) {
  const { stu, det, bw, N, TT, peekTo, choose } = U, key = `${l.id}_${c}`, subs = [];
  let live = null, sid = null, req = {}, st = {}, prog = {}, psh = {}, ans = {}, syn = {}, tab = l.game ? "rank" : "now", sel = null, sub = [], ap = 0, q = 0, dead = false, lastSync = "", syncing = false;
  const write = async (f) => { try { await f(); } catch (e) { toast("저장하지 못했어요. 다시 눌러 주세요.", true); } };
  const base = p => `${p}/${key}/${sid}`;
  const newSid = old => { const d = day(); if (!old || old.slice(0, 8) !== d) return d; const x = old[8]; return d + (x ? String.fromCharCode(Math.min(122, x.charCodeAt(0) + 1)) : "b"); };
  const isToday = () => live && live.sid && live.sid.slice(0, 8) === day();
  subs.push(onValue(R(`live/${key}`), s => {
    const v = s.val(); live = v; const x = isToday() ? v.sid : null;
    if (x !== sid) { sid = x; boardKey = x ? key + "/" + x : ""; sub.forEach(f => f()); sub = []; req = {}; LIVE_NM = {}; st = {}; prog = {}; psh = {}; ans = {}; syn = {}; sel = null; if (sid) for (const [p, f] of [["req", v => { req = v; LIVE_NM = {}; Object.values(v).sort((a, b) => (a.t || 0) - (b.t || 0)).forEach(r => { if (r && r.nm) LIVE_NM[r.n] = r.nm; }); auto(); }], ["st", v => { st = v; }], ["prog", v => { prog = v; }], ["push", v => { psh = v; }], ["ans", v => { ans = v; }], ["sync", v => { syn = v; }]]) sub.push(onValue(R(base(p)), y => { f(y.val() || {}); setTimeout(draw); }, () => {})); }
    setTimeout(draw); // 캐시된 값은 바로 불려서 아래 정의보다 먼저 돌 수 있다
  }, () => {}));
  const timer = setInterval(() => sync(false), 15000);
  const list = () => Object.entries(req).map(([u, r]) => ({ u, n: r.n, nm: r.nm || "", s: st[u] || "wait", p: prog[u] || {}, t: r.t })).sort((a, b) => a.n - b.n);
  function auto() { if (!live || !live.auto || !live.open) return; const used = new Set(list().filter(x => x.s === "ok").map(x => x.n)), up = {}; list().filter(x => x.s === "wait").forEach(x => { if (!used.has(x.n)) { used.add(x.n); up[x.u] = "ok"; } }); if (Object.keys(up).length) write(() => update(R(base("st")), up)); }
  const mark = (us, v) => write(() => update(R(base("st")), Object.fromEntries(us.map(u => [u, v]))));
  const setLive = o => write(() => update(R("live/" + key), Object.assign({ t: Date.now() }, o)));
  async function open(o) { if (isToday()) { await setLive({ open: true }); return; } await write(() => set(R("live/" + key), Object.assign({ sid: newSid(null), open: true, mode: "auto", step: 0, auto: true, t: Date.now() }, o))); }
  async function fresh() { if (!confirm(`${c}반의 접속 명단을 비우고 처음부터 새로 시작할까요? 지금까지의 답은 남아 있어요.`)) return; await sync(true); await write(() => set(R("live/" + key), { sid: newSid(sid), open: true, mode: "auto", step: 0, auto: true, t: Date.now() })); }
  const best = a => a.slice().sort((x, y) => !!y.p.on - !!x.p.on || (y.p.t || 0) - (x.p.t || 0))[0];
  const stepName = i => `${i + 1}단계` + (TT && TT[i] ? " " + TT[i].replace(/^[①-⑳]\s*/, "") : "");
  function draw() {
    if (dead) return; const on_ = isToday(), opened = on_ && live.open, L = list(), okAll = L.filter(x => x.s === "ok"), ok = [...new Set(okAll.map(x => x.n))].map(n => best(okAll.filter(x => x.n === n))), wt = L.filter(x => x.s === "wait"), mode = on_ ? live.mode : "auto";
    if (document.activeElement && stu.contains(document.activeElement) && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) return;
    bw.classList.toggle("wide", tab !== "now");
    const head = h("div", { class: "row hd" }, h("h2", {}, `${c}반`), h("span", { class: "chip" + (opened ? " g" : "") }, opened ? "수업 중" : on_ ? "마침" : "자동 대기"), h("div", { class: "tabs" }, [["now", "현황"], ...(l.game ? [["rank", "랭킹"]] : []), ["ans", "답 모아 보기"], ["qr", "QR"]].map(([k, t]) => btn(t, () => { tab = k; ap = 0; draw(); }, tab === k ? "on" : ""))), h("span", { class: "sp" }),
      h("span", { class: "sy" }, noSheet(l) ? "1학년: 시트에 저장하지 않음" : bridge ? lastSync || "시트: 자동 저장" : "시트: 연결 안 됨"), noSheet(l) ? null : bridge ? btn("시트에 저장", () => sync(true)) : btn("시트 연결하기", pair, "warn"),
      opened ? btn("수업 끝내기", () => { if (confirm(noSheet(l) ? "수업을 끝낼까요?" : "수업을 끝낼까요? 답은 시트에 남아요.")) { setLive({ open: false }); sync(true); } }) : btn(on_ ? "다시 열기" : "수업 열기", () => open(), "pri"), on_ ? btn("새로 시작", fresh) : null);
    stu.textContent = ""; stu.append(head);
    if (tab === "qr") { stu.append(qrBox(l)); return; }
    if (tab === "rank") { ranking(okAll); return; }
    if (tab === "ans") { answers(okAll); return; }
    const seg = (cur, arr, f) => h("div", { class: "seg" }, arr.map(([v, t]) => btn(t, () => f(v), v === cur ? "on" : "")));
    const ctl = h("div", { class: "ctl" },
      h("div", { class: "row" }, h("b", {}, "진행"), seg(mode, [["auto", "자동 진행"], ["teacher", "교사 컨트롤"]], v => { if (on_) { const o = { mode: v }; if (v === "teacher" && live.mode !== "teacher" && ok.length) { const cnt = {}; ok.forEach(x => { const s = x.p.step || 0; cnt[s] = (cnt[s] || 0) + 1; }); o.step = +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a] || a - b)[0]; } setLive(o); } else open({ mode: v }); }),
        h("span", { class: "sp" }), h("span", { class: "k on" }, `접속 ${ok.filter(x => x.p.on).length}`), h("span", { class: "k off" }, `나감 ${ok.filter(x => !x.p.on).length}`), h("span", { class: "k wait" }, `대기 ${wt.length}`),
        wt.length ? btn(`대기 ${wt.length}명 모두 수락`, () => { const used = new Set(okAll.map(x => x.n)); const go = wt.filter(x => { if (used.has(x.n)) return false; used.add(x.n); return true; }); mark(go.map(x => x.u), "ok"); if (go.length < wt.length) toast("같은 번호로 겹친 신청은 빼고 수락했어요."); }, "pri") : null),
      h("div", { class: "row st" }, btn("◀", () => setLive({ step: Math.max(0, live.step - 1) }), "nx"), Array.from({ length: N }, (_, i) => { const here = ok.filter(x => (x.p.step || 0) === i).length, fin = ok.filter(x => (x.p.done || 0) > i).length; const b = btn([h("b", {}, i + 1), TT && TT[i] ? h("span", { class: "sn" }, TT[i].replace(/^[①-⑳]\s*/, "").replace(/^(탐구|활동)\s*\d+\.\s*|^해 보기\.\s*/, "")) : null, h("small", {}, `지금 ${here} · 마침 ${fin}`)], () => setLive({ step: i }), "sb" + (opened && mode === "teacher" && live.step === i ? " on" : "")); b.dataset.name = stepName(i); return b; }), btn("모두 다음 ▶", () => setLive({ step: Math.min(N - 1, live.step + 1) }), "nx pri")));
    ctl.querySelectorAll(".st button").forEach(b => { b.disabled = !opened || mode !== "teacher"; b.title = (b.dataset.name ? b.dataset.name + (mode !== "teacher" ? " · " : "") : "") + (mode !== "teacher" ? "교사 컨트롤일 때 단계를 넘길 수 있어요" : ""); });
    const byN = {}; L.forEach(x => (byN[x.n] = byN[x.n] || []).push(x));
    const M = Math.max(25, ...L.map(x => x.n));
    const grid = h("div", { class: "grid", style: `--cols:${Math.ceil(M / 2)};--n:${M}` }, Array.from({ length: M }, (_, i) => { const n = i + 1, a = byN[n] || [], x = best(a.filter(y => y.s === "ok")) || a.find(y => y.s === "wait") || a[0], dup = a.filter(y => y.s === "wait" || (y.s === "ok" && y.p.on)).length > 1; const cl = !x ? "none" : x.s === "wait" ? "wait" : x.s === "no" ? "no" : x.p.on ? "on" : "off"; return btn([h("b", {}, n), h("span", {}, !x ? "" : x.s === "wait" ? "대기" : x.s === "no" ? "거절" : (x.p.done || 0) >= N ? "마침" : `${(x.p.step || 0) + 1}단계`), x && x.s === "ok" ? h("i", { class: "pb" }, h("u", { style: `width:${Math.min(100, (x.p.done || 0) / N * 100)}%` })) : null, dup ? h("em", {}, "⚠") : null], () => { sel = sel === n ? null : n; draw(); }, "s " + cl + (sel === n ? " sel" : "")); }));
    stu.append(ctl, h("div", { class: "glab" }, h("b", {}, "참여 학생"), h("span", { class: "hint" }, "번호를 누르면 아래에 그 학생의 진행 상황이 보여요"), h("span", { class: "sp" }), h("span", { class: "k none" }, `미로그인 ${M - new Set(L.filter(x => x.s !== "no").map(x => x.n)).size}`)), grid);
    detail(byN, ok);
    const me = sel && ok.find(x => x.n === sel);
    if (me) { peekTo(Math.min(N - 1, me.p.step || 0), `${sel}번`); }
    else peekTo(opened && mode === "teacher" ? Math.min(N - 1, live.step || 0) : 0, "");
  }
  function detail(byN, ok) {
    det.textContent = "";
    if (!sel) { det.append(h("p", { class: "empty sm" }, "학생 번호를 누르면 진행 상황과 답을 한 번에 볼 수 있어요.")); return; }
    const sa = byN[sel] || [], cur = best(sa.filter(x => x.s === "ok")), sx = sa.filter(x => x === cur || x.s === "wait" || (x.s === "ok" && x.p.on) || (!cur && x.s === "no")).sort((x, y) => (y === cur) - (x === cur));
    if (!sx.length) { det.append(h("div", { class: "row hd" }, h("h2", {}, `${sel}번`), h("span", { class: "chip" }, "아직 로그인하지 않았어요"))); return; }
    const x = sx[0], p = x.p || {}, d = p.done || 0, now = p.step || 0;
    det.append(h("div", { class: "row hd" }, h("h2", {}, who(c, sel)), h("span", { class: "chip" + (x.s === "ok" && p.on ? " g" : "") }, x.s === "ok" ? (p.on ? "접속 중" : "나감") : x.s === "wait" ? "수락 대기" : "거절됨"), x.s === "ok" ? h("span", {}, `지금 ${now + 1}단계 · 마친 단계 ${Math.min(d, N)}/${N}`) : null, h("span", { class: "sp" }),
      ...sx.slice(0, 2).map(y => [y.s !== "ok" ? btn("수락", () => mark([y.u], "ok"), "pri") : btn("다음 단계 열기", () => write(() => set(R(`${base("push")}/${y.u}`), Math.min(N - 1, Math.max(psh[y.u] || 0, y.p.step || 0) + 1)))), y.s !== "no" ? btn(y.s === "ok" ? "내보내기" : "거절", () => { if (y.s === "wait" || confirm(`${sel}번을 내보낼까요?`)) mark([y.u], "no"); }) : null])),
      sx.length > 1 ? h("p", { class: "warnt" }, "같은 번호가 여러 기기에서 신청했어요") : "");
    if (x.s !== "ok") return;
    det.append(h("div", { class: "track" }, Array.from({ length: N }, (_, i) => h("span", { class: i < d ? "fin" : i === now ? "now" : "" }, (i < d ? "✓ " : i === now ? "▶ " : "") + stepName(i)))));
    const a = ans[x.u] || {}, ks = Object.keys(a).filter(k => a[k] && a[k].v !== "").sort((m, n) => (a[m].o || 0) - (a[n].o || 0));
    det.append(ks.length ? h("div", { class: "alist2" }, ks.map(k => h("div", {}, h("b", {}, a[k].l || k), h("span", {}, a[k].v)))) : h("p", { class: "empty sm" }, "아직 저장된 답이 없어요."));
  }
  function ranking(ok) {
    const RK = RKS[l.id] || []; if (rk >= RK.length) rk = 0; if (!RK.length) return;
    const [k, t, u, asc] = RK[rk], top = {};
    ok.forEach(x => { const raw = ((ans[x.u] || {})[k] || {}).v; if (raw === undefined || raw === "") return; const v = +raw; if (!isFinite(v) || v < 0) return; if (!(x.n in top) || (asc ? v < top[x.n] : v > top[x.n])) top[x.n] = v; });
    const rows = Object.entries(top).map(([n, v]) => ({ n: +n, v })).sort((a, b) => (asc ? a.v - b.v : b.v - a.v) || a.n - b.n);
    rows.forEach((x, i) => { x.r = i && rows[i - 1].v === x.v ? rows[i - 1].r : i + 1; });
    const nums = [...new Set(ok.map(x => x.n))].sort((a, b) => a - b), joined = nums.length, rOf = {}; rows.forEach(x => { rOf[x.n] = x.r; });
    // 로그인한 학생 모두를 번호 순서대로, 기록이 있으면 이름 뒤에 등수 (점수는 보이지 않음, 공동 순위는 같은 등수)
    const bars = h("ol", { class: "rkb", "aria-label": `${c}반 ${t} 순위 (번호 순서)` }, nums.map(n => { const r = rOf[n]; return h("li", { class: r ? "" : "nr", title: `${who(c, n)} · ${r ? r + "등" : "기록 없음"}` }, h("b", {}, who(c, n)), r ? h("i", { class: "rr" + (r <= 3 ? " m" + r : "") }, r + "등") : h("i", { class: "rr no" }, "-")); }));
    stu.append(h("div", { class: "rk" + (rkBig ? " big" : "") },
      h("div", { class: "row" }, h("div", { class: "seg" }, RK.map(([, tt], i) => btn(tt, () => { rk = i; draw(); }, i === rk ? "on" : ""))), h("span", { class: "sp" }), h("span", { class: "hint" }, `기록한 학생 ${rows.length}명 · 참여 ${joined}명`), btn(rkBig ? "작게 보기" : "크게 보기", () => { rkBig = !rkBig; draw(); }, "pri")),
      h("div", { class: "row rkc" }, h("b", {}, "반 바꾸기"), [1, 2, 3, 4, 5, 6, 7].map(n => btn(n + "반", () => { if (n !== c) choose(n); }, n === c ? "on" : "")), h("span", { class: "sp" }), btn("기록 초기화", () => resetRec(), "warn"), btn("이름 명단", () => { const m = {}; Object.values(req).forEach(r => { if (r && r.n) m[r.n] = r.nm || m[r.n] || ""; }); rosterDlg(c, draw, Object.entries(m).map(([n, nm]) => ({ n: +n, nm }))); }), roster()[c] || Object.keys(LIVE_NM).length ? btn(nameOn() ? "이름 가리기" : "이름 보이기", () => { ls.set("tnames", nameOn() ? "0" : "1"); draw(); }) : null),
      h("h2", { class: "rkt" }, `${c}반 ${t} 랭킹`, h("small", {}, " (번호 순서 · " + (asc ? (u === "초" ? "빠를수록" : "적을수록") : "많을수록") + " 높은 등수)")),
      nums.length ? bars : h("p", { class: "empty" }, "아직 로그인한 학생이 없어요. 학생이 로그인하면 번호 순서대로 나오고, 놀이를 마치면 이름 뒤에 등수가 붙어요.")));
    fitBig();
  }
  /* 놀이 기록 초기화: 이 반·이 수업의 답(놀이 기록)을 모두 지우고, live.reset 신호로 학생 화면을 새로 연다 */
  async function resetRec() {
    if (!sid) return; if (!confirm(`${c}반 학생들의 놀이 기록을 모두 지울까요?\n${noSheet(l) ? "랭킹이 비고 학생들은 처음부터 다시 기록해요." : "지금 기록은 결과 시트에 이번 회차로 남고, 랭킹이 비어 학생들은 다음 회차로 다시 기록해요."} 학생 화면은 저절로 새로 열려요.\n(되돌릴 수 없어요)`)) return;
    const ss = sid;
    if (bridge && !noSheet(l)) { // 지우기 전에 이번 회차 기록을 결과 시트에 먼저 저장한다
      for (let i = 0; syncing && i < 60; i++) await new Promise(r => setTimeout(r, 500));
      if ((await sync(true)) === false && !confirm("결과 시트에 저장하지 못했어요. 그래도 기록을 지울까요?")) return;
    }
    await write(async () => { await set(R(`ans/${key}/${ss}`), null); const nr = Math.min(99, ((isToday() && +live.round) || 1) + 1); await setLive({ reset: Date.now(), round: nr }); await update(R(`sync/${key}/${ss}`), { _r: nr }); toast(`${c}반 놀이 기록을 지웠어요. 학생들이 다시 기록할 수 있어요.`); });
    setTimeout(() => { if (sid === ss) set(R(`ans/${key}/${ss}`), null).catch(() => {}); }, 4000); // 새로 열리기 전에 들어온 예전 기록도 지운다
  }
  function answers(ok) {
    const qs = {}; Object.values(ans).forEach(a => Object.entries(a || {}).forEach(([k, v]) => { if (!qs[k]) qs[k] = { l: v.l || k, o: v.o || 0 }; })); const ks = Object.keys(qs).sort((a, b) => qs[a].o - qs[b].o || (a < b ? -1 : 1));
    if (!ks.length) { stu.append(h("p", { class: "empty" }, "아직 답이 없어요.")); return; }
    q = Math.max(0, Math.min(q, ks.length - 1)); const k = ks[q], rows = ok.filter(x => ans[x.u] && ans[x.u][k] && ans[x.u][k].v).map(x => ({ n: x.n, v: ans[x.u][k].v })), PER = 10, pgs = Math.max(1, Math.ceil(rows.length / PER)); ap = Math.max(0, Math.min(ap, pgs - 1));
    const hide = ls.get("thide") === "1";
    stu.append(h("div", { class: "row aq" }, btn("◀ 이전 질문", () => { q--; ap = 0; draw(); }), h("b", {}, `${q + 1}/${ks.length} · ${qs[k].l}`), btn("다음 질문 ▶", () => { q++; ap = 0; draw(); })), h("div", { class: "alist" }, rows.slice(ap * PER, ap * PER + PER).map(r => h("div", {}, hide ? null : h("b", {}, who(c, r.n)), h("span", {}, r.v)))), h("div", { class: "row aq" }, btn("◀", () => { ap--; draw(); }), h("span", {}, `${ap + 1}/${pgs}쪽 · ${rows.length}명`), btn("▶", () => { ap++; draw(); }), btn(hide ? "번호 보이기" : "번호 가리기", () => { ls.set("thide", hide ? "0" : "1"); draw(); })));
  }
  async function sync(force) {
    if (noSheet(l) || !bridge || !sid || syncing) return null; const ss = sid, L = list().filter(x => x.s === "ok" && (!l.game || Object.keys(ans[x.u] || {}).length)), tm = x => Math.max(x.p.t || 0, ...Object.values(ans[x.u] || {}).map(v => v.t || 0)), need = L.filter(x => force || tm(x) > (syn[x.u] || 0)).slice(0, 60); if (!need.length) { if (force) toast("저장할 새 답이 없어요."); return null; }
    syncing = true;
    try {
      const f = hms, rnd = l.game ? Math.max(1, (isToday() && +live.round) || 1) : 0;
      await sendRows(l, c, ss, need.map(x => ({ u: x.u, n: x.n, nm: x.nm, a: ans[x.u] || {}, p: x.p })), rnd); lastSync = `시트: ${f(Date.now())} 저장 ✓`; if (force) toast(`${need.length}명의 결과를 시트에 저장했어요.`);
      syncing = false; if (!dead) draw(); return true;
    } catch (e) { lastSync = "시트: 저장하지 못함"; if (e.message === "auth") { toast("시트 연결을 다시 해 주세요.", true); } else if (force) toast("시트에 저장하지 못했어요. 잠시 뒤 자동으로 다시 해요.", true); }
    syncing = false; if (!dead) draw(); return false;
  }
  draw();
  return () => { dead = true; boardKey = ""; clearInterval(timer); subs.forEach(f => f()); sub.forEach(f => f()); bw.classList.remove("wide"); };
}

/* ---------- 시트 연결, QR ---------- */
function pair() {
  const pw = h("input", { type: "password", placeholder: "기록 시트 비밀번호", "aria-label": "기록 시트 비밀번호" }), err = h("p", { class: "err" }), d = h("dialog", {}, h("form", {}, h("h2", {}, "구글 시트 연결"), h("p", {}, "기록 시트의 메뉴 [수업 도구 → 교사 비밀번호 정하기]에서 정한 비밀번호를 한 번만 적어 주세요."), pw, err, h("div", { class: "row" }, h("button", { class: "pri", type: "submit" }, "연결"), btn("닫기", () => d.close()))));
  d.querySelector("form").onsubmit = async e => { e.preventDefault(); err.textContent = "연결하는 중…"; try { const b = new Uint8Array(32); crypto.getRandomValues(b); const t = [...b].map(x => x.toString(16).padStart(2, "0")).join(""), r = await post({ a: "pair", pw: pw.value, token: t }); if (!r.ok) { err.textContent = { wrong: "비밀번호가 맞지 않아요.", locked: "여러 번 틀려서 10분 동안 잠겼어요.", nopw: "시트에서 비밀번호를 먼저 정해 주세요." }[r.error] || "연결하지 못했어요."; return; } await set(R("cfg/bridge"), t); bridge = t; d.close(); toast("시트와 연결했어요."); sweep(true); if (crumb.textContent === "차시 선택") lessons(); } catch (x) { err.textContent = "서버에 연결하지 못했어요."; } };
  document.body.append(d); d.onclose = () => d.remove(); d.showModal();
}
function qrBox(l) { return h("div", { class: "qrb" }, h("img", { src: `qr/${l ? l.id : "home"}.svg`, alt: "학생 접속 QR코드" }), h("div", {}, h("h2", {}, l ? l.title : "학생 처음 화면"), h("p", { class: "url" }, (l ? new URL(l.url, "https://flonnehong.github.io").href : HOME).replace("https://", "")), h("p", {}, "카메라로 찍으면 로그인 화면이 열려요."))); }
function qr() { const d = h("dialog", {}, qrBox(null), h("div", { class: "row" }, btn("닫기", () => d.close(), "pri"))); document.body.append(d); d.onclose = () => d.remove(); d.showModal(); }
(async () => { try { await setPersistence(fb.auth, browserSessionPersistence); await fb.auth.authStateReady(); } catch (e) {} if (fb.auth.currentUser && !fb.auth.currentUser.isAnonymous) enter(); else login(); })();
