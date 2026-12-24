// Efeitos sintetizados na hora; a trilha vem de musica/*.mp3.
const Som = (() => {
  let ac, geral, eco, ruidoBuf, trilha, saida, ligado = true;
  const VOLUME_VOZ = .9; // medido contra cada faixa: fala uns 19 dB acima da música abaixada
  function inicia() {
    if (ac) { if (ligado && !document.hidden) ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC(); geral = ac.createGain(); geral.gain.value = ligado ? .5 : 0; 
    const lima = ac.createDynamicsCompressor(); lima.threshold.value = -14; lima.ratio.value = 6; lima.attack.value = .002; lima.release.value = .18; saida = ac.createDynamicsCompressor(); saida.threshold.value = -3; saida.knee.value = 0; saida.ratio.value = 20; saida.attack.value = .002; saida.release.value = .1; saida.connect(ac.destination); geral.connect(lima).connect(saida); // junta camadas graves sem estourar o alto-falante
    // eco de pedra: dá corpo e tamanho às pancadas
    const n = ac.sampleRate * 1.7, sala = ac.createBuffer(2, n, ac.sampleRate), conv = ac.createConvolver(), tira = ac.createBiquadFilter(); eco = ac.createGain(); eco.gain.value = .55;
    for (let c = 0; c < 2; c++) { const q = sala.getChannelData(c); for (let i = 0; i < n; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; }
    conv.buffer = sala; tira.type = 'lowpass'; tira.frequency.value = 2400; eco.connect(conv).connect(tira).connect(geral);
    ruidoBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = ruidoBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    trilha = ac.createGain(); trilha.connect(saida); // fora do limitador: pancada não faz a música bombear
    setInterval(emenda, 500); if (quer && ligado) comeca();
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
    inflama: () => { chiado(.3, .5, 260, 'bandpass', 0, .6, 2600); tambor(34, 1, 1.2, .16, 1); chiado(1.3, .7, 2600, 'lowpass', .16, .9, 160); [147, 220, 294, 440].forEach((f, i) => nota(f, 1.1, .1, 'sawtooth', f * 1.01, .16 + i * .03, .9)); },
    batida: () => { tambor(44, .8, .5, 0, .9); tambor(40, .5, .4, .17, .9); },
    rasga: () => { chiado(.22, .6, 1800, 'bandpass', 0, .4, 5200); tambor(60, .5, .3, 0, .7); },
    tique: () => nota(1320, .05, .022, 'square', 1400),
    luz: () => { [262, 392, 523, 659, 784].forEach((f, i) => nota(f, 1.5, .11, 'sine', f * 1.002, i * .05, 1)); [1047, 1568].forEach((f, i) => nota(f, 1, .05, 'triangle', f, .25 + i * .09, 1)); }, veneno: () => { for (let i = 0; i < 6; i++) { const f = 180 + Math.random() * 260; nota(f, .15, .24, 'sine', f * 1.9, i * .07, .4); } chiado(.5, .35, 3000, 'highpass', 0, .5); },
    trevas: () => { [73.4, 77.8, 110].forEach(f => nota(f, 1.3, .12, 'sawtooth', f * .7, 0, .9)); chiado(1, .3, 1200, 'bandpass', 0, 1, 180); tambor(38, .5, .8, .1, 1); }, escudo: () => { aco(330, .24, 1.2); tambor(65, .8, .4, 0, .9); }, fumaca: () => chiado(.8, 1, 1600, 'lowpass', 0, .5, 250),
    erra: () => { chiado(.26, 4, 700, 'bandpass', 0, .6, 3800); nota(520, .18, .05, 'triangle', 190); }, critico: () => { tambor(28, 1, 1.3, 0, 1); aco(620, .16, 1.2); chiado(.5, .5, 5000, 'highpass', 0, .8, 1500); nota(1865, .5, .05, 'sawtooth', 220, 0, .7); }, cai: () => { tambor(40, .6, .9, .12, 1); nota(147, 1.6, .1, 'sawtooth', 73, 0, .9); aco(196, .08, 1.8, .15); },
    toque: () => nota(520, .05, .04, 'square', 640), nega: () => nota(150, .12, .06, 'square', 110), moeda: () => { nota(988, .07, .035, 'square'); nota(1319, .16, .035, 'square', 1319, .06); },
    passo: () => chiado(.05, .07, 500), fusao: () => { [196, 262, 330, 392, 523, 659, 784].forEach((f, i) => nota(f, .5, .06, 'triangle', f, i * .07)); chiado(.8, .25, 1200); },
    vitoria: () => [392, 523, 659, 784].forEach((f, i) => nota(f, i === 3 ? .7 : .18, .07, 'square', f, i * .13)), derrota: () => [330, 294, 262, 196].forEach((f, i) => nota(f, .45, .07, 'triangle', f, i * .25)),
    sino: () => { tambor(49, .3, .5, 0, .6); [[98, 5, .22], [196.5, 4, .1], [233, 3.4, .11], [294, 2.6, .07], [392, 1.8, .045], [531, 1.1, .03]].forEach(([f, d, v]) => nota(f, d, v, 'sine', f * .997, 0, .8)); },
  };
  // ---------- trilha ----------
  // [ganho que leva o arquivo a -18 LUFS, volume no jogo]. Fora do menu fica baixo para sobrar lugar para fala e pancada
  const FAIXAS = { menu1: [.72, .89], menu2: [.58, .89], menu3: [.67, .89], cripta: [.84, .32], pantano: [.83, .32], torre: [2.2, .32], fornalha: [.98, .28], luta: [.87, .42], chefe: [.5, .5] };
  const MENU = { menu1: 'A Última Fogueira', menu2: 'Lanterna ao Entardecer', menu3: 'Os Que Não Voltaram' }, BANDA = 'Vigília da Brasa', nomesMenu = Object.keys(MENU);
  const arquivos = {}, parou = {}; let quer, tocando, ordem = 0, vezMenu = Math.floor(Math.random() * 3);
  const comeca = () => quer === 'menu' ? entra(nomesMenu[vezMenu++ % 3]) : entra(quer, quer === 'chefe' ? 0 : parou[quer]);
  const anda = () => { if (tocando) !document.hidden ? tocando.a.play().catch(() => {}) : tocando.a.pause(); };
  async function entra(faixa, desde = 0, cruza = 1.5) {
    const minha = ++ordem;
    try { if (!arquivos[faixa]) { const r = await fetch(`musica/${faixa}.mp3`); if (!r.ok) throw 0; arquivos[faixa] = URL.createObjectURL(await r.blob()); } } catch { if (minha === ordem) some(cruza); return; } // sem rede: segue sem música
    if (minha !== ordem || !ligado) return;
    some(cruza);
    const a = new Audio(arquivos[faixa]), v = ac.createGain(), t = ac.currentTime; a.currentTime = desde;
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(FAIXAS[faixa][0] * FAIXAS[faixa][1], t + cruza);
    ac.createMediaElementSource(a).connect(v).connect(trilha); tocando = { faixa, a, v }; anda();
    if (MENU[faixa]) api.aoTocar?.(MENU[faixa], BANDA);
  }
  function some(cruza) {
    if (!tocando) return;
    const { faixa, a, v } = tocando, t = ac.currentTime; tocando = null; parou[faixa] = a.duration - a.currentTime < 8 ? 0 : a.currentTime;
    v.gain.cancelScheduledValues(t); v.gain.setTargetAtTime(0, t, cruza / 4); setTimeout(() => { a.pause(); v.disconnect(); }, cruza * 1000 + 300);
  }
  // os últimos segundos cruzam com o começo da próxima: a volta não aparece
  function emenda() { const a = tocando?.a; if (a && a.duration - a.currentTime < 4.5) quer === 'menu' ? entra(nomesMenu[vezMenu++ % 3], 0, 4) : entra(tocando.faixa, 0, 4); }
  // a música recua enquanto alguém fala
  function abafa(seg) { const g = trilha.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(.22, t, .05); g.setTargetAtTime(1, t + seg, .5); }
  // ---------- vozes ----------
  // um arquivo por pessoa, só em inglês, com todas as falas dela em fila; VOZES (vozes.js) diz onde cada uma começa e quanto dura
  const folhas = {}; let falando;
  const folha = k => folhas[k] ??= fetch(`voz/en-${k}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).catch(() => { delete folhas[k]; });
  async function voz(fala) {
    const v = VOZES[fala]; if (!ac || !ligado || !v) return;
    const pediu = ac.currentTime, b = await folha(v[0]); if (!b || !ligado || ac.currentTime - pediu > 1) return; // chegou tarde: a hora da fala passou
    try { falando?.stop(); } catch { /* já tinha acabado */ }
    const s = falando = ac.createBufferSource(), m = ac.createGain(); s.buffer = b; m.gain.value = VOLUME_VOZ; s.connect(m).connect(saida); manda(m, .18); abafa(v[2] + .12); s.start(ac.currentTime + .12, v[1], v[2]); // a música abre espaço antes da primeira sílaba
  }
  // ---------- golpes gravados ----------
  // o ?2 no arquivo sobe a cada regravação, para o navegador não usar o velho. Tabela gerada por sfx_jogo.py: golpe -> variações [começo, duração, instante do impacto], em segundos. Golpe fora dela usa o som sintetizado
  const GOLPES = {guarda:[[0.0,1.98,0.055],[2.28,2.51,0.055],[5.089,2.255,0.055]],arco:[[7.644,1.035,0.245],[8.978,0.89,0.21],[10.168,0.795,0.205]],escudada:[[11.262,0.83,0.155]],investida:[[12.392,0.895,0.19],[13.586,0.77,0.125],[14.656,0.735,0.125]],folego:[[15.69,1.275,0.235]],erra:[[17.265,0.575,0.04],[18.139,0.6,0.04],[19.039,0.5,0.04]],rasgo:[[19.838,0.83,0.155],[20.968,0.815,0.155],[22.083,0.815,0.19]]};
  let gravados, noAr; const ultimo = {};
  function baixaGolpes() {
    if (gravados !== undefined) return; gravados = null;
    fetch('sfx/guerreiro.mp3?2').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).then(b => { gravados = b; }).catch(() => { gravados = undefined; });
  }
  const corta = () => noAr?.gain.setTargetAtTime(0, ac.currentTime, .006);
  // toca de modo que o impacto caia daqui a `em` segundos; devolve se tocou
  function golpe(id, em) {
    const l = GOLPES[id]; if (!l || !ac || !ligado) return false;
    baixaGolpes(); if (!gravados) return false;
    let i; do i = Math.floor(Math.random() * l.length); while (l.length > 1 && i === ultimo[id]); ultimo[id] = i;
    const [ini, dur, impacto] = l[i], pula = Math.max(0, impacto - em), s = ac.createBufferSource(), m = ac.createGain();
    s.buffer = gravados; m.gain.value = .7; s.connect(m).connect(saida); s.start(ac.currentTime + Math.max(0, em - impacto), ini + pula, dur - pula);
    if (id !== 'erra') noAr = m; if (id === 'guarda') abafa(dur); return true;
  }
  const api = {
    inicia, voz, golpe, corta, toca: n => { if (ac && ligado && FX[n] && !(n === 'erra' && golpe('erra', .04))) FX[n](); }, musica: k => { if (k === quer) return; quer = k; if (ac && ligado) comeca(); },
    prepara: ks => { if (!ac || !ligado) return; baixaGolpes(); for (const k of ks) folha(k); },
    liga(v) { ligado = v; if (geral) geral.gain.value = v ? .5 : 0; if (!ac) return; if (v) ac.resume(); v ? quer && !tocando && comeca() : some(.3); if (!v) { corta(); try { falando?.stop(); } catch { /* já tinha acabado */ } } },
    pausa(p) { if (ac) p ? ac.suspend() : ac.resume(); anda(); },
  };
  return api;
})();
