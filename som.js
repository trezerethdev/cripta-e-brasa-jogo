// Som todo sintetizado: efeitos curtos e ambiente (estrada: dedilhado; cripta: vento, goteiras e sino distante).
const Som = (() => {
  let ac, geral, ruidoBuf, vento, ligado = true, clima = 'estrada', passo = 0;
  function inicia() {
    if (ac) { if (ligado && !document.hidden) ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC(); geral = ac.createGain(); geral.gain.value = ligado ? .5 : 0; geral.connect(ac.destination);
    ruidoBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = ruidoBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(); vento = ac.createGain();
    s.buffer = ruidoBuf; s.loop = true; f.type = 'bandpass'; f.frequency.value = 260; f.Q.value = .8; vento.gain.value = .05; s.connect(f).connect(vento).connect(geral); s.start();
    setInterval(ambiente, 400);
  }
  function nota(f, dur, vol, tipo = 'square', f2 = f, atraso = 0) {
    if (!ac) return;
    const t = ac.currentTime + atraso, o = ac.createOscillator(), g = ac.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(geral); o.start(t); o.stop(t + dur + .02);
  }
  function chiado(dur, vol, freq, tipo = 'lowpass') {
    if (!ac) return;
    const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = ruidoBuf; f.type = tipo; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f).connect(g).connect(geral); s.start(t, Math.random()); s.stop(t + dur);
  }
  function ambiente() {
    if (!ligado || ac.state !== 'running') return;
    passo++;
    vento.gain.setTargetAtTime(({ cripta: .13, pantano: .09, torre: .07, fornalha: .16 }[clima] || .05) * (1 + Math.sin(passo / 9) * .5), ac.currentTime, .8);
    if (clima === 'cripta') {
      if (passo % 20 === 1) { nota(55, 8, .09, 'sine'); nota(82.4, 8, .05, 'sine', 81); }
      if (Math.random() < .07) nota(1300 + Math.random() * 700, .12, .035, 'sine', 700);
      if (passo % 67 === 30) { nota(196, 5, .05, 'sine', 195); nota(466, 3.5, .02, 'sine', 465); nota(587, 2.5, .012, 'sine', 586); }
    } else if (clima === 'pantano') { // grilos, sapos e um pio longe
      if (passo % 24 === 1) { nota(65.4, 9, .07, 'sine'); nota(98, 9, .035, 'sine', 97); }
      if (passo % 3 === 0) for (let i = 0; i < 3; i++) nota(3900, .03, .006, 'triangle', 4100, i * .06);
      if (Math.random() < .12) { const f = 90 + Math.random() * 60; for (let i = 0; i < 3; i++) nota(f, .09, .035, 'sawtooth', f * .8, i * .13); }
      if (passo % 53 === 20) { nota(587, .5, .022, 'sine', 523); nota(523, .9, .02, 'sine', 494, .6); }
    } else if (clima === 'torre') { // tique-taque e caixinha de música
      if (passo % 2 === 0) nota(passo % 4 ? 1500 : 1900, .03, .012, 'square', 900);
      if (passo % 22 === 1) { nota(73.4, 9, .07, 'sine'); nota(110, 9, .035, 'sine', 110.5); }
      const C = [587, 880, 784, 659, 587, 523, 440, 494]; if (passo % 5 === 0 && Math.random() < .7) { const f = C[(passo / 5) % 8]; nota(f, 1.6, .02, 'sine'); nota(f * 2, .8, .008, 'sine', f * 2, .02); }
    } else if (clima === 'fornalha') { // marteladas em compasso, lava borbulhando e um ronco grave
      if (passo % 16 === 1) { nota(49, 7, .1, 'sine'); nota(73.4, 7, .045, 'triangle', 69.3); }
      if ([0, 3, 4, 8, 11].includes(passo % 12) && passo % 48 < 36) { nota(1180, .35, .018, 'triangle', 1150); nota(2630, .2, .008, 'sine', 2600); nota(90, .1, .06, 'square', 45); }
      if (Math.random() < .14) nota(70 + Math.random() * 50, .18, .06, 'sine', 160);
      const C = [147, 175, 165, 139, 147, 220, 208, 165]; if (passo % 6 === 0) nota(C[(passo / 6) % 8], 2.2, .022, 'sawtooth');
    } else {
      const E = [220, 261.6, 329.6, 440, 392, 329.6, 293.7, 261.6, 174.6, 220, 261.6, 349.2, 329.6, 261.6, 246.9, 196];
      if (passo % 2 === 0 && Math.random() < .8) nota(E[(passo / 2) % 16], 1.3, .035, 'triangle');
      if (passo % 16 === 0) nota(E[(passo / 2) % 16] / 2, 5, .045, 'sine');
    }
  }
  const FX = {
    corte: () => { chiado(.14, .3, 2600, 'highpass'); nota(320, .1, .08, 'sawtooth', 90); }, impacto: () => { chiado(.2, .5, 420); nota(110, .22, .22, 'square', 40); },
    flecha: () => { chiado(.12, .2, 3800, 'highpass'); nota(900, .1, .05, 'triangle', 300); }, fogo: () => { chiado(.5, .45, 900); nota(140, .4, .1, 'sawtooth', 50); },
    gelo: () => { nota(1900, .25, .06, 'triangle', 900); nota(2500, .2, .04, 'triangle', 1400, .05); }, raio: () => { chiado(.3, .4, 5000, 'highpass'); nota(1200, .2, .08, 'sawtooth', 60); },
    meteoro: () => { nota(900, .4, .08, 'sawtooth', 70); chiado(.8, .6, 500); nota(70, .7, .3, 'square', 28, .2); },
    explode: () => { chiado(.7, .7, 700); nota(95, .6, .3, 'square', 24); nota(420, .2, .1, 'sawtooth', 60); }, quebra: () => { chiado(.25, .4, 3000, 'highpass'); [1400, 1050, 760].forEach((f, i) => nota(f, .18, .07, 'square', f * .6, i * .05)); },
    luz: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, .35, .05, 'triangle', f, i * .06)), veneno: () => { nota(260, .2, .08, 'sine', 520); nota(340, .2, .07, 'sine', 180, .09); },
    trevas: () => { nota(170, .6, .11, 'sawtooth', 55); nota(176, .6, .09, 'sawtooth', 52); }, escudo: () => { nota(392, .25, .07, 'triangle'); nota(587, .4, .06, 'triangle', 587, .08); }, fumaca: () => chiado(.5, .3, 700),
    erra: () => chiado(.1, .12, 1500, 'bandpass'), critico: () => { nota(90, .3, .28, 'square', 35); nota(1400, .15, .06, 'square', 500); }, cai: () => { nota(220, .6, .1, 'sawtooth', 45); chiado(.4, .25, 300); },
    toque: () => nota(520, .05, .04, 'square', 640), nega: () => nota(150, .12, .06, 'square', 110), moeda: () => { nota(988, .07, .035, 'square'); nota(1319, .16, .035, 'square', 1319, .06); },
    passo: () => chiado(.05, .07, 500), fusao: () => { [196, 262, 330, 392, 523, 659, 784].forEach((f, i) => nota(f, .5, .06, 'triangle', f, i * .07)); chiado(.8, .25, 1200); },
    vitoria: () => [392, 523, 659, 784].forEach((f, i) => nota(f, i === 3 ? .7 : .18, .07, 'square', f, i * .13)), derrota: () => [330, 294, 262, 196].forEach((f, i) => nota(f, .45, .07, 'triangle', f, i * .25)),
    sino: () => { nota(98, 4, .2, 'sine', 97); nota(233, 3, .1, 'sine', 232); nota(294, 2.4, .06, 'sine', 293); },
  };
  return {
    inicia, toca: n => { if (ac && ligado && FX[n]) FX[n](); }, clima: c => { clima = c; },
    liga(v) { ligado = v; if (geral) geral.gain.value = v ? .5 : 0; },
    pausa(p) { if (ac) p ? ac.suspend() : ac.resume(); },
  };
})();
