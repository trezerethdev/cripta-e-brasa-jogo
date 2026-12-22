// Som todo sintetizado: efeitos curtos e ambiente (estrada: dedilhado; cripta: vento, goteiras e sino distante).
const Som = (() => {
  let ac, geral, eco, ruidoBuf, vento, ligado = true, clima = 'estrada', passo = 0;
  function inicia() {
    if (ac) { if (ligado && !document.hidden) ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC(); geral = ac.createGain(); geral.gain.value = ligado ? .5 : 0; 
    const lima = ac.createDynamicsCompressor(); lima.threshold.value = -14; lima.ratio.value = 6; lima.attack.value = .002; lima.release.value = .18; geral.connect(lima).connect(ac.destination); // junta camadas graves sem estourar o alto-falante
    // eco de pedra: dá corpo e tamanho às pancadas
    const n = ac.sampleRate * 1.7, sala = ac.createBuffer(2, n, ac.sampleRate), conv = ac.createConvolver(), tira = ac.createBiquadFilter(); eco = ac.createGain(); eco.gain.value = .55;
    for (let c = 0; c < 2; c++) { const q = sala.getChannelData(c); for (let i = 0; i < n; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; }
    conv.buffer = sala; tira.type = 'lowpass'; tira.frequency.value = 2400; eco.connect(conv).connect(tira).connect(geral);
    ruidoBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = ruidoBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(); vento = ac.createGain();
    s.buffer = ruidoBuf; s.loop = true; f.type = 'bandpass'; f.frequency.value = 260; f.Q.value = .8; vento.gain.value = .05; s.connect(f).connect(vento).connect(geral); s.start();
    setInterval(ambiente, 400);
  }
  function nota(f, dur, vol, tipo = 'square', f2 = f, atraso = 0, molhado = 0) {
    if (!ac) return;
    const t = ac.currentTime + atraso, o = ac.createOscillator(), g = ac.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(geral); if (molhado) manda(g, molhado); o.start(t); o.stop(t + dur + .02);
  }
  const manda = (de, v) => { const m = ac.createGain(); m.gain.value = v; de.connect(m).connect(eco); };
  // f2: o filtro desliza até lá, para lâmina passando e fogo abrindo
  function chiado(dur, vol, freq, tipo = 'lowpass', atraso = 0, molhado = 0, f2 = freq) {
    if (!ac) return;
    const t = ac.currentTime + atraso, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = ruidoBuf; f.type = tipo; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f).connect(g).connect(geral); if (molhado) manda(g, molhado); s.start(t, Math.random()); s.stop(t + dur);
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
  // tambor: o peso de toda pancada. aço: lâmina e placa vibrando, com parciais que não combinam, como metal de verdade
  const tambor = (f, vol, dur, atraso = 0, molhado = .5) => { nota(f * 2.6, dur, vol, 'sine', f, atraso, molhado); chiado(.03, vol * .7, 1800, 'lowpass', atraso); };
  const aco = (f, vol, dur, atraso = 0) => [1, 1.51, 2.32, 3.17, 4.43].forEach((r, i) => nota(f * r, dur / (1 + i * .45), vol / (1 + i * .6), 'triangle', f * r * .985, atraso, .6));
  const FX = {
    avanca: () => { chiado(.28, 3, 300, 'bandpass', 0, .8, 1500); nota(130, .3, .3, 'sine', 60, 0, .4); }, emboscada: () => { tambor(48, .5, .7); tambor(48, .35, .6, .2); tambor(40, .6, 1.1, .42, .9); nota(98, 1.4, .06, 'sawtooth', 92, .42, .7); },
    pancada: () => { tambor(48, 1, .5, 0, .9); nota(240, .16, .3, 'square', 62, 0, .6); chiado(.16, 1, 1600, 'lowpass', 0, .8, 200); },
    corte: () => { chiado(.16, .4, 1500, 'bandpass', 0, .3, 6500); aco(1150, .09, .55, .07); chiado(.1, .35, 3200, 'highpass', .07, .3); }, impacto: () => { chiado(.12, .22, 500, 'bandpass', 0, 0, 1400); tambor(52, .7, .4, .07, .8); aco(410, .1, .4, .07); },
    flecha: () => { nota(190, .09, .2, 'triangle', 120); chiado(.16, .35, 2200, 'bandpass', .02, .2, 5200); tambor(90, .3, .12, .1); }, fogo: () => { chiado(.75, .6, 260, 'lowpass', 0, .5, 2600); tambor(42, .5, .6, .06, .8); for (let i = 0; i < 6; i++) chiado(.03, .22, 3500, 'highpass', .15 + Math.random() * .5); },
    gelo: () => { [2093, 2637, 3136, 3951].forEach((f, i) => nota(f, .7, .05, 'sine', f * .99, i * .035, .9)); chiado(.12, .4, 4200, 'highpass', .08, .6); tambor(70, .35, .25, .08); }, raio: () => { chiado(.07, .8, 2500, 'highpass', 0, .8); chiado(.9, .5, 1400, 'lowpass', .05, .9, 90); tambor(36, .7, 1, .04, 1); nota(2400, .12, .1, 'sawtooth', 70); },
    meteoro: () => { chiado(.35, .3, 2600, 'bandpass', 0, .3, 300); tambor(30, .9, 1.2, .24, 1); chiado(1, .7, 1600, 'lowpass', .24, .9, 100); },
    explode: () => { tambor(32, .95, 1.1, 0, 1); chiado(.9, .8, 3000, 'lowpass', 0, .9, 110); for (let i = 0; i < 8; i++) chiado(.04, .2, 2600, 'highpass', .2 + Math.random() * .6, .4); }, quebra: () => { aco(760, .16, .5); chiado(.3, .5, 2600, 'highpass', 0, .5); tambor(60, .5, .3); [0, .09, .2, .28].forEach(a => aco(1500 + Math.random() * 900, .05, .25, a)); },
    luz: () => { [262, 392, 523, 659, 784].forEach((f, i) => nota(f, 1.5, .11, 'sine', f * 1.002, i * .05, 1)); [1047, 1568].forEach((f, i) => nota(f, 1, .05, 'triangle', f, .25 + i * .09, 1)); }, veneno: () => { for (let i = 0; i < 6; i++) { const f = 180 + Math.random() * 260; nota(f, .15, .24, 'sine', f * 1.9, i * .07, .4); } chiado(.5, .35, 3000, 'highpass', 0, .5); },
    trevas: () => { [73.4, 77.8, 110].forEach(f => nota(f, 1.3, .12, 'sawtooth', f * .7, 0, .9)); chiado(1, .3, 1200, 'bandpass', 0, 1, 180); tambor(38, .5, .8, .1, 1); }, escudo: () => { aco(330, .24, 1.2); tambor(65, .8, .4, 0, .9); }, fumaca: () => chiado(.8, 1, 1600, 'lowpass', 0, .5, 250),
    erra: () => { chiado(.26, 4, 700, 'bandpass', 0, .6, 3800); nota(520, .18, .05, 'triangle', 190); }, critico: () => { tambor(28, 1, 1.3, 0, 1); aco(620, .16, 1.2); chiado(.5, .5, 5000, 'highpass', 0, .8, 1500); nota(1865, .5, .05, 'sawtooth', 220, 0, .7); }, cai: () => { tambor(40, .6, .9, .12, 1); nota(147, 1.6, .1, 'sawtooth', 73, 0, .9); aco(196, .08, 1.8, .15); },
    toque: () => nota(520, .05, .04, 'square', 640), nega: () => nota(150, .12, .06, 'square', 110), moeda: () => { nota(988, .07, .035, 'square'); nota(1319, .16, .035, 'square', 1319, .06); },
    passo: () => chiado(.05, .07, 500), fusao: () => { [196, 262, 330, 392, 523, 659, 784].forEach((f, i) => nota(f, .5, .06, 'triangle', f, i * .07)); chiado(.8, .25, 1200); },
    vitoria: () => [392, 523, 659, 784].forEach((f, i) => nota(f, i === 3 ? .7 : .18, .07, 'square', f, i * .13)), derrota: () => [330, 294, 262, 196].forEach((f, i) => nota(f, .45, .07, 'triangle', f, i * .25)),
    sino: () => { tambor(49, .3, .5, 0, .6); [[98, 5, .22], [196.5, 4, .1], [233, 3.4, .11], [294, 2.6, .07], [392, 1.8, .045], [531, 1.1, .03]].forEach(([f, d, v]) => nota(f, d, v, 'sine', f * .997, 0, .8)); },
  };
  // murmúrio curto no tom de cada um, enquanto as falas não têm voz gravada
  const TOM = { guerreiro: 98, ladina: 196, arcanista: 131, curandeira: 175, cacador: 87, alquimista: 220, coveiro: 49, rainha: 110, astronomo: 73, rei: 41 };
  function voz(k) {
    const f = TOM[k] || 120; if (!ac || !ligado) return;
    for (let i = 0; i < 4; i++) { const q = f * [1, 1.12, .94, .84][i]; nota(q, .13, .32, 'sawtooth', q * .93, i * .11, .6); nota(q * 5.1, .1, .05, 'sine', q * 4.4, i * .11); }
  }
  return {
    inicia, voz, toca: n => { if (ac && ligado && FX[n]) FX[n](); }, clima: c => { clima = c; },
    liga(v) { ligado = v; if (geral) geral.gain.value = v ? .5 : 0; },
    pausa(p) { if (ac) p ? ac.suspend() : ac.resume(); },
  };
})();
