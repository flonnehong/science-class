/* 차시 내용. 교과서(비상교육 중학교 과학 2, 230~259쪽)와 지도서의 차시 목표·오개념 지도를 바탕으로 썼다
   단계: { t: 이름, b: 활동들, c: 2 이면 두 칸(3 이면 세 칸)으로 놓음, w: "wl"/"wr" 두 칸 너비 비율 }
   활동에 top: true 를 주면 두 칸 위에 한 줄로 놓는다 */
const img = (n, alt) => ({ k: "img", src: `img/u7-${n}.jpg`, alt });
const poll = (id, q, o, after) => ({ k: "poll", id, q, o, after });
const sim = (name, tasks) => ({ k: "sim", name, tasks });
const con = (h, top) => ({ k: "con", h, top }), p = h => ({ k: "p", h }), fill = (id, rows) => ({ k: "fill", id, rows }), sort = (id, q, bins, items) => ({ k: "sort", id, q, bins, items });
const quiz = qs => ({ k: "quiz", id: "quiz", qs }), short = (id, q, ph, ans) => ({ k: "short", id, q, ph, ans });
const calc = (id, q, a, u, e, hint, tol) => ({ k: "calc", id, q, a, u, e, hint, tol });
const order = (id, q, items, e) => ({ k: "order", id, q, items, e }), fig = (h, cap) => ({ k: "fig", h, cap, top: true });
const multi = (id, q, o, a, e) => ({ k: "multi", id, q, o, a, e });
const END = (q, ph, ans) => ({ t: "⑥ 내 말로 정리", c: 2, b: [short("sum", q, ph, ans), short("ask", "더 궁금한 점이 있나요? (없으면 ‘없음’)", "궁금한 점")] });
const Q = (q, c, a, e) => ({ q, c, a, e });
const H = t => ({ k: "h", t });

export const DATA = {
  "u6-0": [
    { t: "① 생각 열기", b: [H("지금 내 몸이 보내는 신호는?"), poll("mood", "지금 내 몸은 어떤가요?", ["😪 졸려요", "😋 배고파요", "😊 괜찮아요", "🥵 더워요"], "몸의 신호에는 까닭이 있어요.")] },
    { t: "② 나도 겪었어", b: [{ k: "multi", id: "exp", q: "내가 겪어 본 일을 모두 골라 보자.", o: ["😖 밥을 급하게 먹으며 말하다가 사레가 들렸다", "🏃 오래달리기를 하고 숨이 차고 심장이 쿵쾅거렸다", "🍲 짠 음식을 먹은 다음 날 얼굴이 붓고 물이 당겼다", "🍉 수박을 잔뜩 먹고 화장실에 자주 갔다", "겪어 본 일이 없다"] }] },
    { t: "③ 연결하기", c: 2, b: [["c1", "😖 밥을 급하게 먹으며 말하다가 사레가 들려 기침이 나요", [0, 2]], ["c2", "🏃 오래달리기를 하고 나면 숨이 차고 심장이 쿵쾅거려요", [1, 2]], ["c3", "🍲 짠 음식을 먹은 다음 날 얼굴이 붓고 물이 당겨요", [1, 3]], ["c4", "🍉 수박을 잔뜩 먹으면 금방 화장실에 가고 싶어져요", [0, 3]]].map(([id, q, a]) => ({ k: "multi", id, q: q + " — 어느 기관계가 일했을까?", o: ["소화계", "순환계", "호흡계", "배설계"], a, why: true })) },
    { t: "④ 확인 문제", b: [{ k: "multi", id: "check", q: "등산할 때 에너지를 계속 내려면 꼭 필요한 기관계를 모두 고르면?", o: ["소화계", "순환계", "호흡계", "배설계"], a: [0, 1, 2, 3], e: "소화계는 에너지원(영양소)을 흡수하고, 호흡계는 산소를 받아들이고, 순환계는 영양소와 산소를 운반하고, 배설계는 노폐물을 내보내요." }] },
    { t: "⑤ 한마디", c: 2, b: [short("ask", "이 단원에서 더 알고 싶은 것은?", "궁금한 점"), short("sum", "오늘 배운 것을 한마디로 정리해 보자.", "한마디")] }
  ],
  "diary": [
    { t: "① 오늘 배운 내용", b: [short("learned", "오늘 배운 내용을 수업 장면을 떠올리며 써 보자.", "실험했다면 무엇을 했고 어떤 결과가 나왔나요?")] },
    { t: "② 새롭게 알게 된 점", b: [short("new", "새롭게 알게 된 점이나 인상 깊었던 점은?", "새롭게 알게 된 점"), short("ask", "궁금한 점이나 더 알고 싶은 것은? (없으면 ‘없음’)", "궁금한 점")] },
    { t: "③ 나의 이해도", b: [poll("level", "오늘 수업을 얼마나 이해했나요?", ["아주 잘 이해했다", "잘 이해했다", "보통이다", "조금 어려웠다", "많이 어려웠다"]), short("feel", "오늘 수업 한 줄 느낌", "한 줄 느낌")] }
  ]
};

/* 7단원 (2026-12-05 보강) */
import { DATA7 } from "./data7.js";
Object.assign(DATA, DATA7);
/* 5·6·8단원 */
import { DATA2 } from "./data2.js";
Object.assign(DATA, DATA2);
import { DATA5 } from "./data5.js"; // 5단원 보강판 (data2.js의 5단원을 덮어씀)
Object.assign(DATA, DATA5);
import { DATA8 } from "./data8.js"; // 8단원 보강판 (data2.js의 8단원을 덮어씀)
Object.assign(DATA, DATA8);
import { DATA6 } from "./data6.js"; // 6단원 보강판 (data2.js의 6단원을 덮어씀, u6-0·u6-5는 그대로)
Object.assign(DATA, DATA6);
/* 1~4단원 */
import { DATA3 } from "./data3.js";
Object.assign(DATA, DATA3);
import { DATA1 } from "./data1.js"; // 1단원 보강판 (data3.js의 1단원을 덮어씀)
Object.assign(DATA, DATA1);
import { DATA2B } from "./data2b.js"; // 2단원 보강판 (data3.js의 2단원을 덮어씀)
Object.assign(DATA, DATA2B);
import { DATA3B } from "./data3b.js"; // 3단원 보강판 (data3.js의 3단원을 덮어씀)
Object.assign(DATA, DATA3B);
import { DATA4B } from "./data4b.js"; // 4단원 보강판 (data3.js의 4단원을 덮어씀)
Object.assign(DATA, DATA4B);
/* 도입(① 궁금해!)을 일상생활 장면으로 다듬기 (모든 단원을 합친 뒤) */
import { applyIntro } from "./intro.js";
applyIntro(DATA);
/* 3학년 1단원 화학 반응의 규칙성 (2026-12-06) */
import { DATA_G3U1 } from "./data-g3u1.js";
Object.assign(DATA, DATA_G3U1);
import { DATA_G3U2 } from "./data-g3u2.js";
Object.assign(DATA, DATA_G3U2);
import { DATA_G3U3 } from "./data-g3u3.js"; // 3학년 3단원 수권과 해수의 순환
Object.assign(DATA, DATA_G3U3);
import { DATA_G3U4 } from "./data-g3u4.js"; // 3학년 4단원 운동과 에너지
Object.assign(DATA, DATA_G3U4);
import { DATA_G3U5 } from "./data-g3u5.js"; // 3학년 5단원 자극과 반응
Object.assign(DATA, DATA_G3U5);
import { DATA_G3U6 } from "./data-g3u6.js"; // 3학년 6단원 생식과 유전
Object.assign(DATA, DATA_G3U6);
/* 1학년 1단원 과학과 인류의 지속가능한 삶 (2026-12-28) */
import { DATA_G1U1 } from "./data-g1u1.js";
Object.assign(DATA, DATA_G1U1);
