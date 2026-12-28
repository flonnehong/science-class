/* 1학년 방탈출의 음악과 소리. 음원 파일 없이 브라우저가 그때그때 연주한다(모두 새로 지은 가락이라 저작권 문제가 없다). */
const F = n => 440 * Math.pow(2, (n - 69) / 12); // 미디 번호 → 진동수
/* bpm 빠르기, step 한 박을 나눈 수, len 마디당 칸 수, ch 화음(마디마다), bass/arp/mel 칸마다 연주할 음(화음 몇 번째 음 또는 미디 번호, -1 쉼), dr 북 k:큰북 s:작은북 h:하이햇 t:통북 */
const TUNE = {
1: { bpm: 118, step: 4, len: 16, ch: [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59]], bass: "0..0..0.0..0..0.", bw: "sawtooth", bv: .05, arp: "0121012101210121", aw: "square", av: .018, ao: 12, ad: .1, mel: [[76, 0, 0, 79, 0, 0, 81, 0, 0, 0, 79, 0, 76, 0, 0, 0], [77, 0, 0, 76, 0, 0, 72, 0, 0, 0, 0, 0, 69, 0, 72, 0], [74, 0, 0, 79, 0, 0, 83, 0, 0, 0, 81, 0, 79, 0, 0, 0], [76, 0, 0, 0, 71, 0, 0, 0, 74, 0, 0, 0, 0, 0, 0, 0]], mw: "square", mv: .026, md: .22, dr: { k: "x...x...x...x...", s: "....x.......x...", h: "..x...x...x...x." } },
2: { bpm: 98, step: 4, len: 16, ch: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]], bass: "0.......2.......", bw: "triangle", bv: .11, arp: "0.1.2.1.0.12..1.", aw: "triangle", av: .06, ao: 12, ad: .22, mel: [[79, 0, 76, 0, 0, 0, 79, 0, 84, 0, 0, 0, 83, 0, 79, 0], [81, 0, 0, 0, 76, 0, 0, 0, 72, 0, 74, 0, 76, 0, 0, 0], [77, 0, 81, 0, 0, 0, 77, 0, 76, 0, 0, 0, 74, 0, 72, 0], [74, 0, 0, 0, 79, 0, 0, 0, 74, 0, 0, 0, 0, 0, 0, 0]], mw: "sine", mv: .07, md: .35, dr: { h: "x.x.x.x.x.x.x.x.", t: "x.....x.x......." } },
3: { bpm: 92, step: 4, len: 16, ch: [[45, 52, 57], [46, 53, 58], [45, 52, 57], [43, 50, 55]], bass: "0...0.0.0...0.0.", bw: "sawtooth", bv: .06, arp: "2...............", aw: "sawtooth", av: .02, ao: 0, ad: 1.6, mel: [[69, 0, 0, 0, 70, 0, 69, 0, 0, 0, 65, 0, 64, 0, 0, 0], [65, 0, 0, 0, 70, 0, 0, 0, 74, 0, 72, 0, 70, 0, 0, 0], [69, 0, 0, 0, 76, 0, 74, 0, 70, 0, 0, 0, 69, 0, 0, 0], [67, 0, 0, 0, 65, 0, 0, 0, 64, 0, 0, 0, 0, 0, 0, 0]], mw: "sawtooth", mv: .026, md: .4, dr: { k: "x.....x.x.......", t: "...x....x.xx..xx" } },
4: { bpm: 74, step: 2, len: 8, ch: [[62, 66, 69], [59, 62, 66], [55, 59, 62], [57, 61, 64]], bass: "0.......", bw: "sine", bv: .1, arp: "01212121", aw: "sine", av: .04, ao: 12, ad: 1.3, mel: [[86, 0, 0, 81, 0, 0, 78, 0], [83, 0, 0, 0, 78, 0, 0, 0], [79, 0, 0, 83, 0, 0, 86, 0], [85, 0, 0, 0, 81, 0, 0, 0]], mw: "sine", mv: .06, md: 1.7, echo: 1, dr: { h: "..x...x." } },
5: { bpm: 124, step: 4, len: 16, ch: [[55, 59, 62], [52, 55, 59], [48, 52, 55], [50, 54, 57]], bass: "0...0...2...0.0.", bw: "sawtooth", bv: .055, arp: "0..12...0..12...", aw: "sawtooth", av: .02, ao: 12, ad: .16, mel: [[67, 0, 0, 67, 74, 0, 0, 0, 0, 0, 71, 0, 74, 0, 79, 0], [76, 0, 0, 0, 74, 0, 71, 0, 0, 0, 0, 0, 67, 0, 0, 0], [72, 0, 0, 72, 76, 0, 0, 0, 0, 0, 79, 0, 76, 0, 72, 0], [74, 0, 0, 0, 78, 0, 0, 0, 81, 0, 0, 0, 0, 0, 0, 0]], mw: "sawtooth", mv: .036, md: .3, dr: { k: "x.......x.x.....", s: "....x..x....x.xx", h: "x.x.x.x.x.x.x.x." } },
6: { bpm: 108, step: 2, len: 6, ch: [[57, 60, 64], [52, 56, 59], [53, 57, 60], [52, 56, 62]], bass: "0.....", bw: "triangle", bv: .12, arp: "..a.a.", aw: "square", av: .011, ao: 0, ad: .22, mel: [[76, 0, 0, 0, 81, 0], [80, 0, 0, 83, 0, 0], [77, 0, 0, 0, 72, 0], [71, 0, 74, 0, 68, 0]], mw: "square", mv: .02, md: .5, echo: 1, dr: {} },
7: { bpm: 80, step: 4, len: 16, ch: [[52, 59, 64], [48, 55, 64], [50, 57, 66], [47, 54, 62]], bass: "0...............", bw: "sine", bv: .11, arp: "0.1.2.1.0.1.2.1.", aw: "triangle", av: .035, ao: 12, ad: .5, mel: [[83, 0, 0, 0, 0, 0, 88, 0, 0, 0, 0, 0, 0, 0, 0, 0], [86, 0, 0, 0, 0, 0, 83, 0, 0, 0, 0, 0, 79, 0, 0, 0], [81, 0, 0, 0, 0, 0, 86, 0, 0, 0, 0, 0, 0, 0, 90, 0], [88, 0, 0, 0, 0, 0, 0, 0, 83, 0, 0, 0, 0, 0, 0, 0]], mw: "sine", mv: .055, md: 1.1, echo: 1, pad: 1, dr: {} }
};
/* 배경 소리: 바람(wind)·용암(lava) 같은 이어지는 소리 + 가끔 나는 소리 */
const NOISE = { 1: [90, "lowpass", .02], 2: [2600, "bandpass", .006], 3: [130, "lowpass", .16], 4: [520, "bandpass", .07], 5: [200, "lowpass", .015], 6: [380, "bandpass", .06], 7: [110, "lowpass", .05] };

export function makeSound(u) {
  let ac = null, mus = null, fx = null, amb = null, dly = null, nz = null, timer = 0, next = 0, pos = 0, playing = false, musicOn = true, fxOn = true, lastAmb = 0;
  const T = TUNE[u];
  function init() {
    if (ac) return true;
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
      mus = ac.createGain(); fx = ac.createGain(); amb = ac.createGain(); mus.gain.value = musicOn ? 1 : 0; amb.gain.value = musicOn ? 1 : 0; fx.gain.value = 1;
      [mus, fx, amb].forEach(g => g.connect(comp));
      dly = ac.createDelay(1); dly.delayTime.value = .38; const fb = ac.createGain(); fb.gain.value = .38; dly.connect(fb).connect(dly); fb.connect(mus);
      const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; nz = b;
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain(), [fr, ty, v] = NOISE[u];
      s.buffer = b; s.loop = true; f.type = ty; f.frequency.value = fr; g.gain.value = v; lfo.frequency.value = .13; lg.gain.value = v * .6; lfo.connect(lg).connect(g.gain); s.connect(f).connect(g).connect(amb); s.start(); lfo.start();
    } catch (e) { ac = null; return false }
    return true;
  }
  const wake = () => { if (ac && ac.state !== "running" && !document.hidden) ac.resume().catch(() => {}) };
  function note(out, fr, t, d, type, v, to, cut) {
    const o = ac.createOscillator(), g = ac.createGain(); g.gain.value = 0; o.type = type; o.frequency.setValueAtTime(fr, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    let e = o; if (cut) { const f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = cut; o.connect(f); e = f } e.connect(g); g.connect(out); o.start(t); o.stop(t + d + .03); return g;
  }
  function hiss(out, t, d, v, fr, ty = "highpass", to) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); g.gain.value = 0; s.buffer = nz; f.type = ty; f.frequency.setValueAtTime(fr, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + d + .02);
  }
  /* ---------- 음악 ---------- */
  function step(t) {
    const s = pos % T.len, bar = Math.floor(pos / T.len), c = T.ch[bar % 4], cell = 60 / T.bpm / T.step, full = Math.floor(bar / 4) % 3 !== 2; // 세 번에 한 번은 가락을 쉬어 덜 지루하게
    const b = T.bass[s]; if (b >= "0") note(mus, F(c[+b] - 12), t, cell * (T.len > 8 ? 2.6 : 3.5), T.bw, T.bv, 0, 700);
    const a = T.arp[s]; if (a === "a") c.forEach(n => note(mus, F(n), t, T.ad, T.aw, T.av, 0, 1600)); else if (a >= "0") { const g = note(mus, F(c[+a] + T.ao), t, T.ad, T.aw, T.av, 0, 2600); if (T.echo) g.connect(dly) }
    if (T.pad && s === 0) c.forEach(n => note(mus, F(n), t, cell * 17, "triangle", .028));
    const m = T.mel[bar % 4][s]; if (m && full) { const g = note(mus, F(m), t, T.md, T.mw, T.mv, 0, 2400); if (T.echo) g.connect(dly) }
    const d = T.dr; if (d.k && d.k[s] === "x") note(mus, 130, t, .16, "sine", .2, 45); if (d.t && d.t[s] === "x") note(mus, u === 2 ? 220 : 100, t, .2, "sine", u === 2 ? .05 : .2, u === 2 ? 160 : 58);
    if (d.s && d.s[s] === "x") hiss(mus, t, .12, .06, 1800); if (d.h && d.h[s] === "x") hiss(mus, t, .04, u === 2 ? .018 : .022, 7000);
    pos++; return cell;
  }
  /* 가끔 나는 소리 */
  function ambient(t) {
    const r = Math.random();
    if (u === 1) [880, 1175, 988].forEach((f, i) => note(amb, f, t + i * .09, .06, "square", .012));
    else if (u === 2) { const f = 2200 + r * 900; for (let i = 0; i < 3 + r * 3; i++) note(amb, f, t + i * .13, .09, "sine", .025, f * 1.35) }
    else if (u === 3) { for (let i = 0; i < 6; i++) hiss(amb, t + Math.random() * .9, .03, .08, 2500); note(amb, 60, t, 1.4, "sine", .16, 34) }
    else if (u === 4) { hiss(amb, t, 2.4, .05, 500, "bandpass", 1400); note(amb, 2600, t + .8, .9, "sine", .012, 2500) }
    else if (u === 5) hiss(amb, t, 1.3, .06, 400, "bandpass", 2600);
    else if (u === 6) { if (r < .45) { const g = note(amb, 330, t, 1.7, "sine", .05, 620); g.connect(dly) } else if (r < .75) { hiss(amb, t, 1.8, .16, 160, "lowpass", 60) } else [0, .22].forEach(x => hiss(amb, t + x, .05, .05, 3000, "bandpass")) }
    else { note(amb, 700 + r * 700, t, .5, "sine", .03, 300 + r * 1500).connect(dly) }
  }
  function tick() {
    if (!playing || !ac || document.hidden) return; wake(); if (ac.state !== "running") return;
    if (next < ac.currentTime) next = ac.currentTime + .06;
    while (next < ac.currentTime + .28) next += step(next);
    if (ac.currentTime - lastAmb > 7) { lastAmb = ac.currentTime + Math.random() * 5; ambient(ac.currentTime + .05) }
  }
  const play = () => { if (!init()) return; wake(); if (!playing) { playing = true; next = 0; pos = 0; lastAmb = ac.currentTime; timer = setInterval(tick, 70); tick() } };
  const stop = () => { playing = false; clearInterval(timer) };
  document.addEventListener("visibilitychange", () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else wake() });
  const duck = s => { if (!ac || !musicOn) return; const g = mus.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(.3, t); g.linearRampToValueAtTime(1, t + s) };
  const S = f => (...a) => { if (!fxOn || !init()) return; wake(); f(ac.currentTime + .01, ...a) };
  const n = (f, t, d, ty, v, to, cut) => note(fx, f, t, d, ty, v, to, cut), h = (t, d, v, f, ty, to) => hiss(fx, t, d, v, f, ty, to);
  const run = (a, gap, d, ty, v) => t => a.forEach((m, i) => n(F(m), t + i * gap, d, ty, v));
  const OK = { 1: run([76, 81, 88], .07, .14, "square", .05), 2: run([72, 76, 79, 84], .07, .25, "triangle", .13), 3: t => { run([57, 64, 69], .08, .3, "sawtooth", .06)(t); h(t, .5, .1, 500, "bandpass", 2600) }, 4: run([86, 90, 93, 98], .06, .8, "sine", .07), 5: run([67, 67, 74], .1, .28, "sawtooth", .07), 6: run([64, 69, 72], .09, .3, "triangle", .12), 7: t => { n(500, t, .25, "sine", .1, 1500); n(1000, t + .16, .3, "sine", .08, 2200) } };
  const NO = { 1: t => [0, .16].forEach(x => n(140, t + x, .12, "square", .06)), 2: t => { n(420, t, .16, "triangle", .12, 300); n(300, t + .16, .28, "triangle", .12, 170) }, 3: t => { n(110, t, .6, "sawtooth", .11, 46, 600); h(t, .6, .16, 300, "lowpass", 90) }, 4: t => { h(t, .09, .2, 2800); h(t + .1, .22, .12, 1600); n(240, t, .4, "sine", .1, 110) }, 5: t => { n(180, t, .14, "sawtooth", .08); n(127, t + .15, .4, "sawtooth", .08) }, 6: t => [58, 57, 55, 52].forEach((m, i) => n(F(m), t + i * .13, .18, "sawtooth", .055)), 7: t => { n(900, t, .5, "sine", .1, 140); n(880, t + .05, .5, "triangle", .05, 130) } };
  const DOOR = { 1: t => { h(t, .5, .1, 900, "bandpass", 3400); n(90, t, .45, "sawtooth", .05, 220, 700); n(1320, t + .45, .12, "square", .04) }, 2: t => { n(90, t, .5, "sawtooth", .05, 160, 500); for (let i = 0; i < 6; i++) h(t + i * .08, .07, .05, 3500) }, 3: t => { h(t, 1.1, .3, 260, "lowpass", 70); n(60, t, 1, "sine", .25, 32) }, 4: t => { for (let i = 0; i < 7; i++) n(1500 + Math.random() * 1800, t + i * .05, .3, "sine", .04); h(t, .3, .16, 2500) }, 5: t => { h(t, .6, .14, 300, "bandpass", 3000); n(98, t + .3, .5, "sawtooth", .08) }, 6: t => { n(70, t, .8, "sawtooth", .07, 170, 900); n(330, t + .6, .4, "triangle", .1) }, 7: t => { h(t, .6, .09, 3000, "bandpass", 500); [660, 880, 1320].forEach((f, i) => n(f, t + i * .1, .2, "sine", .07)) } };
  const FAN = { 1: [69, 72, 76, 81, 84, 88], 2: [72, 76, 79, 84, 83, 84, 88], 3: [57, 64, 69, 73, 76, 81], 4: [74, 78, 81, 86, 90, 93, 98], 5: [67, 67, 67, 74, 71, 74, 79], 6: [57, 61, 64, 69, 73, 76, 81], 7: [64, 71, 76, 80, 83, 88, 95] };
  return {
    play, stop, tap: S(t => n(u === 4 ? 1400 : u === 1 ? 900 : u === 7 ? 1100 : 440, t, .06, u === 1 ? "square" : "triangle", .05)),
    ok: S(t => { duck(1); OK[u](t) }), no: S(t => { duck(1); NO[u](t) }), door: S(t => DOOR[u](t)), hint: S(t => { n(660, t, .12, "sine", .1); n(990, t + .11, .25, "sine", .1) }),
    ding: S((t, k = 0) => n(F(72 + k * 4), t, .5, "triangle", .13)),
    win: S(t => { duck(3); FAN[u].forEach((m, i) => { n(F(m), t + i * .14, .55, u === 5 ? "sawtooth" : "triangle", .1); n(F(m - 12), t + i * .14, .4, "triangle", .07) }); const e = t + FAN[u].length * .14, l = FAN[u].at(-1); [0, -5, -8, -12].forEach(k => n(F(l + k), e, 1.7, "triangle", .06)) }),
    setMusic: v => { musicOn = v; if (ac) { mus.gain.cancelScheduledValues(ac.currentTime); mus.gain.value = v ? 1 : 0; amb.gain.value = v ? 1 : 0 } }, setFx: v => { fxOn = v },
    get state() { return { ctx: ac && ac.state, playing, pos, musicOn, fxOn } },
    /* 점검용: 음악과 소리를 파일로 그려 크기를 잰다 */
    async render(sec) { const O = new OfflineAudioContext(1, 44100 * sec, 44100), keep = [ac, mus, amb, dly, nz, pos]; ac = O; mus = O.createGain(); mus.connect(O.destination); amb = mus; dly = O.createDelay(1); dly.connect(mus); const b = O.createBuffer(1, 88200, 44100), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; nz = b; pos = 0; let t = .05; while (t < sec - .5) t += step(t); [ac, mus, amb, dly, nz, pos] = keep; return (await O.startRendering()).getChannelData(0) }
  };
}
