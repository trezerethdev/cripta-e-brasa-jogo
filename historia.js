// A história contada em cenas curtas: cada quadro é um desenho e uma frase, um toque por vez. Roteiro completo em HISTORIA.md.
const HISTORIA = (() => {
  // frase da carta de cada mítico
  const FRASES = {
    geada: 'Uma noite, deixei o frio escapar. Uma casa apagou.', cinza: 'Contaram todos os fogos. Menos o meu.', aurea: 'Fiz a armadura do Rei. Vou desfazer.',
    noturna: 'Quebrei a lente do Astrônomo. Virou minha lâmina.', alvor: 'Eu vi a lua rachar. A luz me deixou branco.', bastiao: 'Quando eles se levantaram, segurei o portão sozinho.',
  };
  // c: { g, W, T, s (segundos neste quadro), time (visuais do grupo, da frente para trás), salas }
  const fase = (s, de, dur) => Math.max(0, Math.min(1, (s - de) / dur));
  const veu = ({ g, W }, v, cor = '#07060f') => { g.globalAlpha = v; ret(g, cor, 0, 0, W, ALT); g.globalAlpha = 1; };
  const brilho = ({ g }, cor, r, x, y) => { g.globalCompositeOperation = 'lighter'; poeLuz(g, cor, r, Math.round(x), Math.round(y)); g.globalCompositeOperation = 'source-over'; };
  const icones = {}, desenhaIcone = (g, n, x, y) => { const im = icones[n] ||= Object.assign(new Image(), { src: icone(n) }); if (im.complete) g.drawImage(im, x, y, 28, 28); };
  const sombras = {};
  function silhueta(v, pose, cor) {
    const k = v + pose + cor; if (sombras[k]) return sombras[k];
    const s = SPR[v][pose], c = novoCanvas(s.width, s.height), q = c.getContext('2d');
    q.drawImage(s, 0, 0); q.globalCompositeOperation = 'source-in'; ret(q, cor, 0, 0, c.width, c.height); return sombras[k] = c;
  }
  // vira: olha para o outro lado. Quem é espelhado tem o pé do outro lado da célula
  function ator({ g }, v, pose, x, { vira, cor, inimigo, alfa = 1 } = {}) {
    const im = cor ? silhueta(v, pose, cor) : SPR[v][pose], pe = inimigo ? CEL.w - 1 - PE.x : PE.x;
    g.globalAlpha = .4 * alfa; ret(g, '#05040a', Math.round(x - 13), PES - 1, 26, 3); g.globalAlpha = alfa;
    g.save(); g.translate(Math.round(x), 0); if (vira) g.scale(-1, 1); poeSprite(g, im, -pe, PES - PE.y); g.restore(); g.globalAlpha = 1;
  }
  const respira = (c, i = 0) => 'idle' + (Math.floor(c.T * 1.8 + i * .4) % 2);
  const chefe = (c, v, pose = 'hit', x = c.W * .74, o) => ator(c, v, pose, x, { inimigo: 1, ...o });
  const time = (c, poses = []) => { for (let i = c.time.length - 1; i >= 0; i--) ator(c, c.time[i], poses[i] || respira(c, i), c.W * .36 - i * 27); };
  const masmorra = (c, atores, veuV = 0) => { desenhaMasmorra(c.g, c.W, PARADA(6), c.T, c.salas, { luzParty: c.W * .25, fogueira: null, atores }); if (veuV) veu(c, veuV); vinheta(c.g, c.W); };
  const estrada = (c, v, atores, semLua) => { desenhaEstrada(c.g, c.W, 60, 0, () => {}, semLua); veu(c, v); atores(); };
  function reliquia(c, n, x = c.W * .53, y = 74) {
    const b = Math.round(Math.sin(c.T * 2.2) * 2), k = fase(c.s, .2, .6); y = Math.round(y - 14 + b - (1 - k) * -26);
    brilho(c, '#a8702c', Math.round(20 + k * 34), x, y + 14); desenhaIcone(c.g, n, Math.round(x - 14), y);
  }
  let CASA;
  function casa(c, x, acesa, y = 82) { // casinha de madeira; acesa vai de 0 a 1
    CASA ||= (() => {
      const t = new Tela(62, 50), P = ['#1a1626', '#2a2438', '#3b334c', '#51475f'], Q = ['#14101e', '#221b2e', '#352a40', '#4a3b52'];
      t.poli([[10, 24], [52, 24], [52, 48], [10, 48]], P); for (const y of [30, 36, 42]) t.linha(11, y, 51, y, P[0]);
      t.poli([[42, 4], [48, 4], [48, 16], [42, 16]], Q); t.poli([[4, 26], [18, 6], [44, 6], [58, 26]], Q); for (const y of [12, 18]) t.linha(14, y + 1, 48, y + 1, Q[0]);
      t.poli([[36, 32], [45, 32], [45, 48], [36, 48]], Q); t.contorno(); return t.canvas();
    })();
    const { g } = c; x = Math.round(x); g.drawImage(CASA, x - 31, y);
    ret(g, '#0d0a14', x - 14, y + 31, 13, 11); if (acesa > 0) { g.globalAlpha = acesa; ret(g, '#f2a23a', x - 13, y + 32, 11, 9); ret(g, '#ffe9a0', x - 11, y + 34, 7, 6); g.globalAlpha = 1; }
    ret(g, '#1a1626', x - 8, y + 31, 1, 11); ret(g, '#1a1626', x - 14, y + 36, 13, 1);
    if (acesa > 0) { g.globalAlpha = acesa; brilho(c, '#8a4a1c', 40 + Math.floor(hash(Math.floor(c.T * 8), x) * 3), x - 7, y + 37); g.globalAlpha = 1; }
  }
  let TUMULO;
  function tumulos(c) { // três lápides grandes e, na frente, marcas de mãos pequenas na terra
    TUMULO ||= [[26, 40], [24, 34], [16, 20]].map(([w, h]) => { const t = new Tela(w + 4, h + 4), P = ['#22233a', '#3a3f5a', '#5a6280', '#8a94a8']; t.poli([[2, h + 1], [2, 9], [6, 4], [w / 2 + 2, 2], [w - 2, 4], [w + 2, 9], [w + 2, h + 1]], P); t.linha(w / 2 + 2, 9, w / 2 + 2, h * .55, P[0], 1); t.linha(w / 2 - 2, 13, w / 2 + 6, 13, P[0]); t.contorno(); return t.canvas(); });
    const { g } = c, x = Math.round(c.W * .72);
    for (const [i, d] of [[0, -44], [1, -12], [2, 16]]) { const im = TUMULO[i]; g.drawImage(im, x + d, PES + 2 - im.height); }
    for (const [d, w] of [[-46, 34], [-14, 32], [14, 24]]) { ret(g, '#241a22', x + d, PES + 1, w, 5); ret(g, '#3a2a30', x + d + 2, PES, w - 4, 2); }
    for (const [a, b] of [[-30, 9], [-20, 11], [2, 9], [11, 11]]) { ret(g, '#120c14', x + a, PES + b, 4, 3); for (const k of [0, 2, 4]) ret(g, '#120c14', x + a + k - 1, PES + b - 2, 1, 2); }
    chama(g, x + 38, PES, c.T, 5); brilho(c, '#6a3a18', 40, x + 38, PES - 4);
  }
  let REI_DORME;
  function reiDorme(c, x) { // sem elmo e sem fogo, coberto com a própria capa
    REI_DORME ||= (() => {
      const t = new Tela(92, 50), CAB = ['#5a5660', '#8a8690', '#b8b4ba', '#dcd8d8'], PELE = ['#6a4438', '#98664e', '#c48e6c', '#e0b490'];
      t.poli([[20, 46], [22, 28], [30, 19], [42, 20], [54, 30], [70, 34], [80, 40], [82, 46]], M.rubro); // capa como cobertor
      t.linha(34, 24, 40, 44, M.rubro[0]); t.linha(48, 28, 56, 44, M.rubro[0]); t.linha(66, 35, 70, 45, M.rubro[0]); t.linha(21, 45, 81, 45, M.ouro[1], 2);
      t.poli([[76, 38], [86, 38], [88, 46], [76, 46]], M.chapa); // bota
      t.elip(24, 17, 8.5, 9, CAB); t.elip(22, 19, 6, 6.5, PELE); t.poli([[15, 21], [27, 22], [26, 30], [19, 33], [15, 28]], CAB); t.linha(17, 18, 20, 18, '#3a2620'); t.linha(17, 15, 20, 14, CAB[1]); t.px(15, 20, PELE[1]);
      t.contorno(); return t.canvas();
    })();
    const { g } = c; x = Math.round(x); g.globalAlpha = .45; ret(g, '#05040a', x - 32, PES - 1, 74, 5); g.globalAlpha = 1; g.drawImage(REI_DORME, x - 50, PES - 45 + (Math.sin(c.T * 1.4) > .3 ? 0 : 1));
    pintado(g, 34, 34, x - 74, PES - 29, t => { t.poli([[8, 29], [7, 16], [12, 11], [22, 11], [27, 16], [26, 26], [21, 31]], M.chapa); t.poli([[5, 16], [4, 6], [9, 11], [12, 4], [17, 11], [22, 4], [25, 11], [30, 7], [29, 17]], M.ouro); t.linha(11, 21, 23, 21, '#0b090e', 2); }); // elmo no chão, apagado
  }
  const quebraLua = (c, x, y, z, k) => { // k: 0 inteira, 1 com o pedaço já caído
    const { g } = c, cai = Math.round(k * k * 110), t = 28 * z; brilho(c, '#3a5a78', 90, x, y);
    g.drawImage(luaRachada('#dfeaf0', '#a9c0d0'), x - t / 2, y - t / 2, t, t); if (k < 1) g.drawImage(luaRachada('#dfeaf0', '#a9c0d0', 1), x - t / 2 + Math.round(k * 14), y - t / 2 + cai, t, t);
  };
  // um quadro: [frase, desenho, som]
  const CENAS = {
    abertura: { q: [
      ['O Rei levou o fogo de todas as casas. Os sinos pararam. Os mortos acordaram.', c => estrada(c, .62, () => { [.2, .5, .8].forEach((x, i) => casa(c, c.W * x, 1 - fase(c.s, .9 + i * .8, .25), 80 + (i % 2) * 6)); })],
      ['Alguém escondeu uma brasa. Hoje ela viaja com você.', c => estrada(c, .6, () => { const x = c.W * .62; c.g.drawImage(ESTR.carroca[0], Math.round(x), PES - 73); brilho(c, '#8a4a1c', 78, x - 18, PES - 22); time(c); chama(c.g, Math.round(x - 18), PES, c.T, 13); })],
      ['Perto dela ninguém morre de vez: quem cai levanta de novo.', c => estrada(c, .66, () => { const x = c.W * .62, k = fase(c.s, .8, 1); brilho(c, '#8a4a1c', Math.round(50 + k * 50), x, PES - 14); time(c, [k < 1 ? 'hit' : '']); chama(c.g, Math.round(x), PES, c.T, Math.round(9 + k * 9)); })],
    ] },
    tumulo: { onde: 'cripta', q: [['Uma família inteira. Mãos pequenas cavaram aqui. Nenhum sino tocou.', c => masmorra(c, () => { time(c); tumulos(c); })]] },
    cripta1: { onde: 'cripta', q: [
      ['Um badalo de volta. O sino toca para quem partiu poder descansar.', c => { masmorra(c, () => { time(c); chefe(c, 'coveiro'); }); reliquia(c, 'badalo'); }, 'sino'],
      ['Os mortos acordaram antes. Ele calou os sinos e enterrou quem veio ver.', c => masmorra(c, () => { [.62, .76, .9].forEach((x, i) => chefe(c, 'esqueleto', respira(c, i), c.W * x, { cor: '#6f86b8', alfa: fase(c.s, .3 + i * .4, .5) })); chefe(c, 'coveiro', respira(c), c.W * .4); })],
      ['Tudo começou na noite em que a lua rachou.', c => estrada(c, .74, () => quebraLua(c, Math.round(c.W / 2), 62, 3, fase(c.s, .8, 1.4)), 1), 'gelo'],
    ] },
    cripta2: { onde: 'cripta', q: [['O Coveiro fugiu para o fundo com os outros badalos.', c => { const x = c.W * .6 + c.s * 26; masmorra(c, () => { time(c); if (x < c.W + 50) chefe(c, 'coveiro', 'anda' + (Math.floor(c.T * 8) % 4), x, { vira: 1 }); }); }]] },
    pantano1: { onde: 'pantano', q: [
      ['Um caco de lua, ainda morno. Ela afogou uma vila para guardar esse calor.', c => { masmorra(c, () => { time(c); chefe(c, 'rainha'); }); reliquia(c, 'perola'); }, 'luz'],
      ['A caravana deixa uma brasa no ninho.', c => { const x = c.W * .7; masmorra(c, () => { time(c); chefe(c, 'sapo', respira(c, 1), x + 38); chefe(c, 'sapo', respira(c), x - 32, { vira: 1 }); }); brilho(c, '#8a4a1c', 64, x, PES - 10); chama(c.g, Math.round(x), PES + 2, c.T, 12); }, 'fogo'],
    ] },
    pantano2: { onde: 'pantano', q: [['A lua não rachou sozinha. Alguém parou o céu.', c => estrada(c, .74, () => { // as estrelas correm e, de repente, param
      for (let i = 0; i < 46; i++) { const l = 1 + Math.floor((1 - fase(c.s, .8, .5)) * 9); ret(c.g, i % 3 ? '#8a94b8' : '#fff4dc', Math.round((hash(i, 3) * c.W + Math.min(c.s, 1.3) * 46) % c.W), Math.round(6 + hash(i, 4) * 88), l, 1); }
      quebraLua(c, Math.round(c.W * .3), 54, 2, 1); chefe(c, 'astronomo', respira(c), c.W * .72, { cor: '#0c0f1e' }); }, 1), 'trevas']] },
    torre1: { onde: 'torre', q: [['Uma estrela de volta. O céu andou uma hora.', c => { masmorra(c, () => { time(c); chefe(c, 'astronomo'); }); reliquia(c, 'estrela'); }, 'luz']] },
    torre2: { onde: 'torre', q: [['Ele viu o fogo do Rei acabar e parou o céu. Faltou contar a sua brasa.', c => { const x = c.W * .74; masmorra(c, () => { time(c); chefe(c, 'astronomo'); }, .35); // os fogos que ele contou apagam um a um; o da caravana fica
      for (let i = 0; i < 7; i++) if (c.s < .7 + i * .3) { const a = Math.PI * (1 + i / 6), px = Math.round(x + Math.cos(a) * 52), py = Math.round(66 + Math.sin(a) * 36); chama(c.g, px, py, c.T + i, 7); }
      brilho(c, '#8a4a1c', 54, c.W * .5, PES - 10); chama(c.g, Math.round(c.W * .5), PES + 2, c.T, 12); }]] },
    fornalha1: { onde: 'fornalha', q: [['Dentro da armadura há um homem. Ele tem medo de dormir desde menino.', c => { masmorra(c, () => { time(c); chefe(c, 'rei'); }); reliquia(c, 'brasa'); }, 'luz']] },
    fim: { onde: 'fornalha', q: [
      ['“Eu era menino. Dormi, e o fogo da casa apagou. Só eu acordei.”', c => estrada(c, .72, () => casa(c, c.W * .5, 1 - fase(c.s, 1.2, .3)))],
      ['“Se eu dormir, apaga de novo.”', c => masmorra(c, () => { time(c); chefe(c, 'rei'); }, .3)],
      ['A caravana toca o sino pela família dele. É a primeira vez.', c => { masmorra(c, () => { time(c); chefe(c, 'rei'); }, .3); const x = Math.round(c.W * .53); brilho(c, '#a8702c', Math.round(30 + (c.s * 40) % 60), x, 50); c.g.save(); c.g.translate(x, 34); c.g.rotate(Math.round(Math.sin(c.s * 4) * 3) * .12); desenhaIcone(c.g, 'badalo', -14, 0); c.g.restore(); }, 'sino'],
      ['“Pode dormir. A gente fica de vigia.”', c => { masmorra(c, () => { time(c); chefe(c, 'rei', 'hit', c.W * .76); }, .3); brilho(c, '#8a4a1c', 70, c.W * .5, PES - 14); chama(c.g, Math.round(c.W * .5), PES + 2, c.T, 15); }],
      ['O Rei tira o elmo. E dorme.', c => { masmorra(c, () => { time(c); reiDorme(c, c.W * .78); }); veu(c, .25); brilho(c, '#8a4a1c', 80, c.W * .5, PES - 14); chama(c.g, Math.round(c.W * .5), PES + 2, c.T, 15); }],
      ['Longe dali, na casa do menino, uma janela acende.', c => estrada(c, .66, () => casa(c, c.W * .5, fase(c.s, 1.2, .6))), 'luz'],
    ] },
  };
  // cenas que cabem depois de uma vitória, na ordem da história; o jogo pula as que já passaram
  function depois(onde, fase, prof, ehChefe) {
    if (!ehChefe) return onde === 'cripta' && fase === 2 ? ['tumulo'] : [];
    return { cripta: ['tumulo', 'cripta1', 'cripta2'], pantano: ['pantano1', 'pantano2'], torre: ['torre1', 'torre2'], fornalha: ['fornalha1', 'fim'] }[onde].slice(0, prof + (onde === 'cripta'));
  }
  const desenha = (c, q) => { q[1](c); if (c.s < .4) veu(c, 1 - c.s / .4, '#04030a'); };
  return { CENAS, FRASES, depois, desenha };
})();
if (typeof module !== 'undefined') module.exports = HISTORIA;
