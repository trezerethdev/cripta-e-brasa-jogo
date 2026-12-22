// Cenários em pixel art por código: cripta (módulos de parede + luz dinâmica), estrada e mapa-múndi.
const ALT = 180, CHAO = 106, PES = 127; // altura da tela, linha parede/piso, linha dos pés
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - .47);
const rampa = (...c) => c.map(hex);
const hash = (x, y = 0, s = 0) => {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245); h = Math.imul(h ^ (h >>> 15), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const suave = t => t * t * (3 - 2 * t);
// ruído de valor; per = período em células na horizontal, para a textura emendar
function ruido(x, y, s, per) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = suave(x - xi), fy = suave(y - yi), m = v => per ? ((v % per) + per) % per : v;
  const a = hash(m(xi), yi, s), b = hash(m(xi + 1), yi, s), c = hash(m(xi), yi + 1, s), d = hash(m(xi + 1), yi + 1, s);
  return a + (b - a) * fx + (c - a + (a - b - c + d) * fx) * fy;
}
// pinta pixel a pixel; fn devolve [rampa, valor 0..1] ou null. O degradê vira pontilhado (Bayer).
function pinta(w, h, fn, alvo) {
  const c = alvo || novoCanvas(w, h), g = c.getContext('2d', { willReadFrequently: true }), im = g.getImageData(0, 0, w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const r = fn(x, y);
    if (!r) continue;
    const [R, v] = r, i = Math.max(0, Math.min(R.length - 1, Math.floor(v * R.length + BAYER[(y & 3) * 4 + (x & 3)] * .9))), q = R[i];
    im.data.set([q[0], q[1], q[2], 255], (y * w + x) * 4);
  }
  g.putImageData(im, 0, 0);
  return c;
}
const ret = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
function pintado(g, w, h, dx, dy, fazer) { const t = new Tela(w, h); fazer(t); t.contorno(); g.drawImage(t.canvas(), dx, dy); }

const R_PEDRA = rampa('#08070e', '#100f1b', '#1a1a2b', '#272a40', '#383e58', '#4e5873', '#6d7a91', '#95a3b0');
const R_PISO = rampa('#09080e', '#14111c', '#201c2b', '#302a3b', '#443b4c', '#5c505f', '#7b6c74');
const R_MUSGO = rampa('#0c1414', '#15241f', '#23392a', '#365334', '#527343', '#7c9a56');
const R_LONGE = rampa('#0a0c18', '#10162a', '#17233c', '#20344f', '#2e4a63', '#456677', '#6b8d92');
const P_CLARA = ['#1a1a2b', '#383e58', '#5c6881', '#95a3b0'], P_ESC = ['#100f1b', '#20223a', '#343a54', '#566079'];

// ---------- cripta ----------
const MOD = 200;
// valor de uma parede de blocos irregulares: tom por pedra, quina clara, fresta escura, rachaduras
function blocos(x, y, s, alt = 13) {
  const f = Math.floor(y / alt), yy = y - f * alt, larg = 22 + Math.floor(hash(f, s, 3) * 9), X = x + Math.floor(hash(f, s, 5) * 40);
  const k = Math.floor(X / larg), xx = X - k * larg, tom = hash(k, f, s);
  if (yy === 0 || xx === 0) return -.2;
  let v = .46 + (tom - .5) * .2 + (ruido(x / 3, y / 3, s + 1) - .5) * .16;
  if (yy === 1 || xx === larg - 1) v += .15;
  if (yy === alt - 1 || xx === 1) v -= .13;
  if (tom > .8 && Math.abs(xx - 8 - (ruido(0, y / 2, s + k) - .5) * 8) < .8) v -= .3;
  return v;
}
// arco ogival: duas circunferências que se cruzam no alto
function dentroArco(x, y, cx, meia, topo) {
  const dx = Math.abs(x - cx);
  if (dx > meia) return false;
  const r = meia * 1.5, alto = Math.sqrt(r * r - (meia * .5) ** 2);
  return y > topo + alto - Math.sqrt(Math.max(0, r * r - (dx + meia * .5) ** 2));
}
function caveira(g, x, y, t = 0) {
  ret(g, ['#8d806c', '#a59a80', '#6f6258'][t], x + 1, y, 6, 7); g.fillRect(x, y + 1, 8, 4);
  ret(g, ['#b9ae92', '#d3caa6', '#8d806c'][t], x + 2, y, 4, 1); g.fillRect(x + 1, y + 1, 4, 1);
  g.fillStyle = TINTA;
  for (const [a, b, c, d] of [[1, 3, 2, 2], [5, 3, 2, 2], [4, 5, 1, 1], [2, 7, 1, 1], [5, 7, 1, 1]]) g.fillRect(x + a, y + b, c, d);
}
function vela(g, luzes, x, y, h = 6) {
  ret(g, TINTA, x - 1, y - h - 1, 4, h + 2); ret(g, '#d3c2a0', x, y - h, 2, h); ret(g, '#8f7a68', x, y - h + 2, 1, h - 2);
  luzes.push({ x: x + 1, y: y - h - 1, t: 'vela' });
}
// parede com abertura: pula os pixels em que "fura" é verdadeiro
function parede(L, s, fura, moldura) {
  return pinta(L, ALT, (x, y) => {
    if (y >= CHAO || (fura && fura(x, y))) return null;
    const luz = .62 + .38 * Math.min(1, y / 60) - Math.max(0, y - CHAO + 14) * .018;
    if (moldura && moldura(x, y)) { const b = blocos(x, y, s + 9, 8); return [R_PEDRA, (b < 0 ? .16 : b + .16) * luz]; }
    const b = blocos(x, y, s), um = (y / CHAO) * .5 + ruido(x / 14, y / 20, s + 20);
    if (um > 1.06 && b > 0) return [R_MUSGO, b * luz + (hash(x, y, 2) - .5) * .25];
    if (y > CHAO - 9) return [R_PEDRA, y === CHAO - 8 ? .62 : y > CHAO - 3 ? .1 : .34 + (hash(Math.floor(x / 17), 1, s) - .5) * .12];
    return [R_PEDRA, (b < 0 ? .08 : b) * luz];
  });
}
function piso(c, s, L) {
  const fil = [0, 5, 13, 25, 42, 64, 120], larg = [20, 25, 40, 50, 50, 100];
  return pinta(L, ALT, (x, y) => {
    if (y < CHAO) return null;
    const p = y - CHAO, f = fil.findIndex((v, i) => p >= v && p < fil[i + 1]), a = fil[f], l = larg[f], X = x + (f % 2) * l / 2, k = Math.floor(X / l), xx = X - k * l;
    let v = .5 + (hash(k % (L / l), f, s) - .5) * .18 + (ruido(x / 5, y / 2, s) - .5) * .2 - Math.abs(p - 16) * .006;
    if (p - a < 1 || xx < 1) v = .12; else if (p - a < 2) v += .14; else if (p > fil[f + 1] - 2) v -= .08;
    if (p < 4) v *= .55;
    const poca = ruido(x / 26, y / 7, s + 40) * Math.min(1, x / 20, (L - x) / 20);
    if (poca > .74 && p > 6) return [R_LONGE, .28 + (hash(Math.floor(x / 9), y, 4) > .72 ? .3 : 0) + (poca < .76 ? -.15 : 0)];
    return [R_PISO, v];
  }, c);
}
function coluna(g, x, w = 20) {
  const c = pinta(w + 8, CHAO + 4, (px, y) => {
    const cap = y < 14 ? 0 : y < 20 ? 1 : y > CHAO - 8 ? 0 : y > CHAO - 12 ? 1 : 4;
    if (px < cap || px >= w + 8 - cap) return null;
    const t = (px - cap) / (w + 8 - cap * 2);
    let v = .18 + Math.sin(Math.min(1, t * 1.05) * Math.PI) * .42 + t * .1 + (ruido(px / 3, y / 4, x) - .5) * .13;
    if (cap === 4 && px % 5 === 0) v -= .16;
    if (y === 14 || y === 20 || y === CHAO - 12 || y === CHAO - 8 || (cap === 4 && y % 31 === 0)) v = .1;
    return [R_PEDRA, v * (.55 + .45 * Math.min(1, y / 50))];
  });
  ret(g, 'rgba(5,4,10,.5)', x - 6, 0, 6, CHAO); g.drawImage(c, x, 0);
}
function teia(g, x, y, d) {
  g.fillStyle = 'rgba(150,165,185,.35)';
  for (let k = 0; k < 4; k++) for (let i = 0; i < 17; i++) g.fillRect(x + d * Math.round(i * Math.cos(k * .5)), y + Math.round(i * Math.sin(k * .5)), 1, 1);
  for (const r of [6, 10, 15]) for (let a = 0; a < 1.5; a += .05) { const q = r - Math.sin((a % .5) / .5 * Math.PI) * 1.6; g.fillRect(x + d * Math.round(q * Math.cos(a)), y + Math.round(q * Math.sin(a)), 1, 1); }
}
function raizes(g, x, s) {
  for (let k = 0; k < 5; k++) { let px = x + k * 6; const n = 14 + hash(k, s) * 34; for (let y = 0; y < n; y++) { px += (hash(k, y >> 2, s) - .5) * 1.2; ret(g, y % 5 ? '#2a1c1c' : '#47342c', Math.round(px), y, y < n / 2 ? 2 : 1, 1); } }
}
function tocha(g, luzes, x, y) {
  ret(g, TINTA, x - 2, y, 6, 13); ret(g, '#353a4b', x - 1, y + 1, 4, 3); ret(g, '#596174', x - 1, y + 1, 4, 1); ret(g, '#47291a', x, y + 4, 2, 8); ret(g, '#744a2a', x + 1, y + 4, 1, 8);
  luzes.push({ x: x + 1, y: y - 1, t: 'tocha' });
}
function entulho(g, x, y, s, n = 7) {
  for (let i = 0; i < n; i++) { const px = x + hash(i, s) * 34, t = 2 + hash(i, s, 2) * 5; pintado(g, 12, 10, Math.round(px), Math.round(y - t), q => q.poli([[1, t], [2, 2], [t, 1], [t + 3, t * .6], [t + 3, t + 1]], i % 3 ? P_ESC : P_CLARA)); }
}
function ossos(g, x, y, s) {
  for (let i = 0; i < 4; i++) { const a = Math.round(x + hash(i, s) * 42), b = Math.round(y + hash(i, s, 2) * 6); ret(g, TINTA, a - 1, b - 2, 10, 5); ret(g, '#8d806c', a, b, 8, 1); ret(g, '#b9ae92', a, b - 1, 2, 3); ret(g, '#b9ae92', a + 6, b - 1, 2, 3); }
  caveira(g, x + 14, y - 5, 0);
}
function estandarte(g, x, y, alt, cor) {
  pintado(g, 26, alt + 8, x, y, t => {
    t.poli([[3, 2], [22, 2], [22, alt - 4], [18, alt - 9], [15, alt], [10, alt - 7], [6, alt + 2], [3, alt - 8]], cor); t.linha(1, 2, 24, 2, '#8f5a22', 2);
    t.elip(12, 15, 5, 6, M.osso, { semLinha: 1 }); t.px(10, 15, TINTA); t.px(14, 15, TINTA); t.linha(12, 24, 12, alt - 12, '#8f5a22');
  });
}
// pacote de cartas (ou o verso da carta), 60x84
const _boo = [];
function arteBooster(verso = 0) {
  if (_boo[verso]) return _boo[verso];
  const c = novoCanvas(60, 84), g = c.getContext('2d'), fundo = verso ? '#2a1c3a' : '#641a26', luz = verso ? '#3f2a58' : '#a8322f';
  ret(g, '#0b0910', 0, 0, 60, 84); ret(g, fundo, 2, 2, 56, 80);
  for (let y = 2; y < 82; y++) for (let x = 2; x < 58; x++) { const d = Math.hypot(x - 30, (y - 42) * .8); if (d < 22 && (d < 15 || (x + y) % 2)) ret(g, luz, x, y, 1, 1); }
  for (const [x, y, w, h] of [[5, 5, 50, 1], [5, 78, 50, 1], [5, 5, 1, 74], [54, 5, 1, 74]]) ret(g, '#d29a38', x, y, w, h);
  for (const [x, y] of [[4, 4], [53, 4], [4, 77], [53, 77]]) ret(g, '#ffe28a', x, y, 3, 3);
  if (!verso) { for (let x = 2; x < 58; x += 4) { ret(g, '#8f5a22', x, 0, 2, 4); ret(g, '#8f5a22', x, 80, 2, 4); } ret(g, '#0b0910', 10, 62, 40, 11); for (let i = 0; i < 3; i++) { ret(g, '#d29a38', 15 + i * 11, 64, 7, 7); ret(g, '#ffe28a', 16 + i * 11, 65, 5, 2); } }
  // brasa no centro
  [[5, 0], [7, 2], [9, 5], [11, 8], [12, 11], [13, 14], [13, 17], [12, 20], [10, 23], [7, 25]].forEach(([w, y]) => { const o = y < 8 ? 2 : 0; ret(g, '#c03a1a', 30 - w + o, 24 + y, w * 2 - o, 3); if (y > 5) ret(g, '#f58a2a', 30 - Math.round(w * .65), 24 + y, Math.round(w * 1.3), 3); if (y > 12) ret(g, '#ffe07a', 30 - Math.round(w * .35), 24 + y, Math.round(w * .7), 3); });
  return _boo[verso] = c.toDataURL();
}
function bauDentes(g, x, y, T) { // respira e mostra os dentes de vez em quando
  const a = Math.sin(T * 1.6) > .55 ? 4 : 1;
  ret(g, '#0b0910', x - 17, y - 25 - a, 34, 25 + a); ret(g, '#5a3420', x - 16, y - 12, 32, 11); ret(g, '#7a4a2a', x - 16, y - 12, 32, 2); ret(g, '#3e2316', x - 16, y - 3, 32, 2);
  ret(g, '#6b3f26', x - 16, y - 24 - a, 32, 11); ret(g, '#935c34', x - 15, y - 24 - a, 30, 2);
  for (const b of [-13, 10]) { ret(g, '#8a7a4a', x + b, y - 24 - a, 3, 11); ret(g, '#8a7a4a', x + b, y - 12, 3, 11); }
  ret(g, '#7a1c2a', x - 14, y - 13 - a, 28, a + 1); for (let i = -13; i < 13; i += 5) { ret(g, '#f2ead2', x + i, y - 13 - a, 2, 2); if (a > 1) ret(g, '#f2ead2', x + i + 2, y - 14, 2, 2); }
  ret(g, '#d8b45a', x - 2, y - 11, 4, 5); ret(g, '#0b0910', x - 1, y - 9, 2, 2);
}
function braseiro(g, x, y) {
  ret(g, '#0b0910', x - 15, y - 25, 30, 9); ret(g, '#4a4656', x - 14, y - 24, 28, 7); ret(g, '#6e6a7c', x - 14, y - 24, 28, 2); ret(g, '#2a2732', x - 11, y - 18, 22, 3);
  for (const [a, b] of [[-11, -3], [9, 3], [-1, 0]]) for (let i = 0; i < 15; i++) ret(g, i % 5 ? '#3a3644' : '#5a5668', Math.round(x + a + b * i / 14), y - 16 + i, 3, 1);
  for (let i = -11; i < 11; i += 4) ret(g, i % 3 ? '#8a8490' : '#5c5662', x + i, y - 27 + Math.abs(i) % 3, 4, 3);
}
function sarcofago(g, x, y) {
  pintado(g, 66, 34, x, y - 31, t => {
    t.poli([[4, 12], [60, 12], [57, 32], [7, 32]], P_ESC); t.poli([[1, 8], [11, 3], [55, 3], [64, 8], [64, 13], [1, 13]], P_CLARA);
    for (let k = 0; k < 4; k++) { const a = 11 + k * 12; t.poli([[a, 16], [a + 8, 16], [a + 8, 29], [a, 29]], P_CLARA); t.linha(a + 4, 18, a + 4, 26, P_ESC[0]); t.linha(a + 2, 21, a + 6, 21, P_ESC[0]); }
    t.linha(14, 6, 50, 6, '#d29a38');
  });
}
function altar(g, x, y) {
  pintado(g, 60, 40, x, y - 37, t => {
    t.poli([[6, 14], [54, 14], [50, 38], [10, 38]], P_ESC); t.poli([[1, 8], [59, 8], [59, 15], [1, 15]], P_CLARA);
    t.poli([[20, 9], [40, 9], [41, 30], [36, 26], [30, 33], [24, 26], [19, 30]], M.rubro); t.elip(30, 5, 7, 4, M.ouro); t.elip(30, 3.5, 5, 2, M.rubro, { semLinha: 1 });
  });
}
function lapide(g, x, y, cruz, s) {
  const h = 18 + Math.round(s * 10);
  pintado(g, 22, h + 4, x, Math.round(y - h), q => {
    if (cruz) q.poli([[7, 1], [13, 1], [13, 7], [19, 7], [19, 12], [13, 12], [13, h + 2], [7, h + 2], [7, 12], [1, 12], [1, 7], [7, 7]], P_CLARA);
    else { q.poli([[2, 7], [6, 2], [14, 2], [18, 7], [18, h + 2], [2, h + 2]], P_ESC); q.linha(6, 9, 14, 9, '#100f1b'); q.linha(7, 12, 13, 12, '#100f1b'); }
  });
}

// Cada módulo devolve o canvas (c) e as luzes dele (L).
const MODULOS = {
  arco(s) {
    const L = [], c = parede(MOD, s, (x, y) => dentroArco(x, y, 100, 50, 14), (x, y) => dentroArco(x, y, 100, 59, 5));
    piso(c, s, MOD); const g = c.getContext('2d');
    coluna(g, 6); coluna(g, 166); tocha(g, L, 37, 50); tocha(g, L, 161, 50);
    entulho(g, 60, CHAO + 4, s); teia(g, 199, 0, -1); raizes(g, 84, s);
    return { c, L };
  },
  ossario(s) {
    const L = [], nichos = [[22, 18], [22, 44], [22, 70], [112, 18], [112, 44], [112, 70]], c = parede(MOD, s), g = c.getContext('2d');
    piso(c, s, MOD);
    for (const [x, y] of nichos) {
      ret(g, '#566079', x - 2, y - 2, 68, 1); ret(g, '#343a54', x - 2, y - 1, 2, 23); ret(g, '#1a1a2b', x + 64, y - 1, 2, 23); ret(g, '#566079', x - 2, y + 21, 68, 1); ret(g, '#07060c', x, y - 1, 64, 22);
      for (let l = 0; l < 2; l++) for (let k = 0; k < 6 + l; k++) if (hash(x + k, y + l, s) > .14) caveira(g, x + 1 + k * 9 + (l ? 0 : 4), y + 4 + l * 8, hash(k, l, y + x) > .75 ? 1 : l ? 0 : 2);
    }
    const i = 1 + (s % 3); vela(g, L, 98, CHAO - 9, 8); vela(g, L, 103, CHAO - 9, 5); vela(g, L, nichos[i][0] + 30, nichos[i][1] + 20, 7); tocha(g, L, 99, 42);
    ossos(g, 130, CHAO + 8, s); ossos(g, 10, CHAO + 5, s + 4); teia(g, 0, 0, 1);
    return { c, L };
  },
  tumbas(s) {
    const L = [], c = parede(MOD, s), g = c.getContext('2d'); piso(c, s, MOD);
    for (const [x, y] of [[30, 22], [112, 22], [30, 62], [112, 62]]) {
      ret(g, '#566079', x - 3, y - 3, 66, 2); ret(g, '#26293f', x - 3, y + 24, 66, 3); ret(g, '#6d7a91', x - 3, y + 24, 66, 1); ret(g, '#06050b', x, y - 1, 60, 25);
      if (hash(x, y, s) > .3) { // esqueleto deitado sobre a mortalha
        ret(g, '#33235a', x + 3, y + 20, 54, 4); ret(g, '#191130', x + 3, y + 22, 54, 2); for (let k = 0; k < 6; k++) ret(g, '#33235a', x + 6 + k * 9, y + 24, 4, 2 + (k * 5) % 4);
        caveira(g, x + 5, y + 12, 1);
        ret(g, '#8d806c', x + 14, y + 18, 18, 1); for (let k = 0; k < 5; k++) { ret(g, '#b9ae92', x + 16 + k * 3, y + 13 + (k > 3 ? 1 : 0), 1, 6); ret(g, '#766a64', x + 17 + k * 3, y + 14, 1, 4); }
        ret(g, '#a59a80', x + 31, y + 15, 4, 5); ret(g, '#b9ae92', x + 35, y + 16, 9, 1); ret(g, '#b9ae92', x + 35, y + 19, 9, 1); ret(g, '#d3caa6', x + 44, y + 15, 2, 2); ret(g, '#d3caa6', x + 44, y + 18, 2, 2); ret(g, '#8d806c', x + 46, y + 16, 8, 1); ret(g, '#8d806c', x + 46, y + 19, 8, 1); ret(g, '#b9ae92', x + 54, y + 14, 1, 3); ret(g, '#b9ae92', x + 54, y + 17, 1, 3);
      }
      else { caveira(g, x + 8, y + 16, 0); ret(g, '#8d806c', x + 20, y + 21, 26, 2); ret(g, '#776a60', x + 26, y + 18, 16, 1); }
    }
    vela(g, L, 80, 86, 5); vela(g, L, 162, 46, 6); tocha(g, L, 99, 44); estandarte(g, 3, 12, 60, M.roxo); estandarte(g, 174, 12, 54, M.roxo);
    entulho(g, 140, CHAO + 5, s); return { c, L };
  },
  estatua(s) {
    const L = [], c = parede(MOD, s, null, (x, y) => dentroArco(x, y, 100, 42, 0)), g = c.getContext('2d');
    piso(c, s, MOD);
    pinta(MOD, ALT, (x, y) => y < CHAO && dentroArco(x, y, 100, 35, 5) ? [R_LONGE, .08 + y / 420] : null, c);
    pintado(g, 90, 108, 55, 6, t => { // anjo encapuzado
      t.poli([[40, 22], [26, 8], [12, 16], [10, 40], [14, 62], [20, 52], [26, 60], [34, 44]], P_ESC); t.poli([[50, 22], [64, 8], [78, 16], [80, 40], [76, 62], [70, 52], [64, 60], [56, 44]], P_ESC);
      t.poli([[36, 28], [54, 28], [60, 54], [64, 88], [26, 88], [30, 54]], P_CLARA); for (let k = 0; k < 5; k++) t.linha(34 + k * 5, 50, 31 + k * 7, 87, P_ESC[1]);
      t.poli([[35, 30], [36, 15], [45, 8], [54, 15], [55, 30], [45, 35]], P_CLARA); t.elip(45, 22, 5.5, 7, ['#07060c', '#07060c', '#100f1b', '#1a1a2b'], { semLinha: 1 });
      t.membro(36, 36, 44, 46, 4, 3, P_CLARA); t.membro(54, 36, 46, 46, 4, 3, P_CLARA); t.elip(45, 45, 4, 5, P_CLARA);
      t.poli([[20, 88], [70, 88], [74, 100], [16, 100]], P_ESC);
    });
    for (const [x, h] of [[70, 8], [75, 5], [80, 9], [118, 6], [124, 9], [129, 5]]) vela(g, L, x, CHAO + 2, h);
    coluna(g, 8); coluna(g, 164); teia(g, 37, 0, 1); return { c, L };
  },
  vitral(s) {
    const L = [], f = (x, y) => dentroArco(x, y, 100, 23, 6) && y < 78, c = parede(MOD, s, null, (x, y) => dentroArco(x, y, 100, 30, 0) && y < 84), g = c.getContext('2d');
    piso(c, s, MOD);
    const cores = [rampa('#17264d', '#274a86', '#4f86c4', '#a8dcf4'), rampa('#231a4a', '#43307e', '#7b5ab8', '#c8a8ee'), rampa('#123a44', '#1f6a6c', '#4aa89a', '#b6f0d0')];
    pinta(MOD, ALT, (x, y) => {
      if (!f(x, y)) return null;
      const u = x - 100, r = Math.hypot(u, y - 36);
      if (u === 0 || Math.abs(u) === 12 || y % 17 === 0 || Math.abs(r - 13) < .7) return [R_PEDRA, .05];
      return [cores[r < 13 ? 1 : (Math.floor((u + 48) / 12) + Math.floor(y / 17)) % 3], .5 + (ruido(x / 4, y / 4, s) - .5) * .5 + (r < 6 ? .4 : 0)];
    }, c);
    L.push({ x: 100, y: 40, t: 'lua' }); coluna(g, 22); coluna(g, 150); estandarte(g, 50, 14, 62, M.rubro); estandarte(g, 124, 14, 56, M.rubro);
    vela(g, L, 60, CHAO + 1, 7); vela(g, L, 140, CHAO + 2, 5); entulho(g, 2, CHAO + 4, s); return { c, L };
  },
  // sala do chefe: cemitério afundado sob a lua
  chefe(s) {
    const W = 460, L = [], teto = x => 10 + ruido(x / 18, 0, s) * 16 + Math.abs(x - 230) * .05 - (Math.abs(x - 250) < 44 ? 40 : 0), lados = (x, y) => Math.min(x, W - x) < 26 + ruido(y / 9, 3, s) * 12;
    const c = pinta(W, ALT, (x, y) => {
      if (y >= CHAO) return null;
      if (y < teto(x) || lados(x, y)) return [R_PEDRA, .1 + ruido(x / 7, y / 5, s) * .34 + (y > teto(x) - 2 ? .18 : 0)];
      const pe = CHAO - 22 - ruido(x / 24, 5, s) * 16;
      return y > pe ? [R_LONGE, .34 - (y - pe) * .006 + (y < pe + 1.5 ? .2 : 0) + (ruido(x / 5, y / 3, s) - .5) * .12] : null;
    });
    pinta(W, ALT, (x, y) => {
      if (y < CHAO) return null;
      const p = y - CHAO, v = .42 + (ruido(x / 9, y / 3, s) - .5) * .5 - p * .003 + (hash(x, y, s) > .93 ? .2 : 0);
      return ruido(x / 20, y / 8, s + 3) > .66 ? [R_MUSGO, v] : [R_PISO, p < 3 ? .15 : v - .06];
    }, c);
    const g = c.getContext('2d');
    pintado(g, 110, 92, 296, 18, t => { // mausoléu
      t.poli([[8, 24], [55, 2], [102, 24]], P_CLARA); t.poli([[12, 24], [98, 24], [98, 90], [12, 90]], P_ESC); t.poli([[40, 40], [55, 30], [70, 40], [70, 90], [40, 90]], ['#040308', '#07060c', '#0b0a14', '#14131f']);
      for (const x of [17, 29, 75, 87]) t.poli([[x, 28], [x + 7, 28], [x + 7, 88], [x, 88]], P_CLARA);
      t.linha(8, 25, 102, 25, '#95a3b0', 2); t.elip(55, 15, 5, 5, M.osso); t.px(53, 15, TINTA); t.px(57, 15, TINTA);
    });
    for (let i = 0; i < 13; i++) lapide(g, 34 + i * 31 + Math.round(hash(i, s) * 12), CHAO - 4 + (i % 3) * 5, hash(i, s, 4) > .55, hash(i, s, 5));
    pinta(W, ALT, (x, y) => { const d = ((x - 206) / 30) ** 2 + ((y - CHAO - 8) / 5) ** 2; return d < 1 ? [R_PEDRA, .01] : d < 1.3 ? [R_PISO, .8] : null; }, c); // cova aberta
    raizes(g, 70, 3); raizes(g, 180, 5); raizes(g, 330, 8); raizes(g, 390, 2);
    L.push({ x: 250, y: 20, t: 'luar' });
    for (const x of [62, 68, 166, 290, 296, 410]) vela(g, L, x, CHAO + 3, 4 + (x % 5));
    tocha(g, L, 326, 62); tocha(g, L, 374, 62);
    for (const q of L) if (q.t === 'tocha' || (q.x > 280 && q.t === 'vela')) q.verde = 1;
    return { c, L, w: W };
  },
};

let LONGE, NEVOA, FRENTE;
// névoa: textura contínua na horizontal
function fazNevoa(rgb) {
  const c = novoCanvas(512, 60), q = c.getContext('2d'), im = q.createImageData(512, 60);
  for (let y = 0; y < 60; y++) for (let x = 0; x < 512; x++) {
    const n = ruido(x / 32, y / 11, 70, 16) * .65 + ruido(x / 12.8, y / 5, 71, 40) * .35, v = Math.max(0, n - .42) * 2.2 * Math.sin(y / 60 * Math.PI);
    const p = Math.max(0, Math.floor(v * 5 + BAYER[(y & 3) * 4 + (x & 3)] + .5)) / 5;
    im.data.set([...rgb, Math.min(1, p) * 120], (y * 512 + x) * 4);
  }
  q.putImageData(im, 0, 0);
  return c;
}
function montaCripta() {
  // fundo distante visto pelos arcos: naves que se repetem na névoa azul
  LONGE = pinta(320, CHAO + 6, (x, y) => {
    const k = (x % 80) - 40;
    if (!dentroArco(x % 80, y, 40, 29, 22)) return [R_LONGE, .1 + (Math.abs(k) > 34 ? .07 : 0) + (ruido(x / 5, y / 5, 2, 64) - .5) * .06 + y / 900];
    if (!dentroArco((x + 20) % 40, y, 20, 13, 46)) return [R_LONGE, .26 + y / 420 + (ruido(x / 8, y / 8, 4, 40) - .5) * .08];
    return [R_LONGE, .42 + y / 260];
  });
  const g = LONGE.getContext('2d');
  for (const x of [20, 59, 101, 180, 221, 262]) { ret(g, '#f2a23a', x, 92, 1, 2); ret(g, '#ffe9a0', x, 91, 1, 1); }
  NEVOA = fazNevoa([150, 178, 200]);
  // primeiro plano: silhuetas quase pretas
  FRENTE = pinta(560, ALT, (x, y) => {
    const e = ruido(y / 9, 0, 6) * 5, quebra = y > 9 + ruido(x / 4, 1, 3) * 9 && y < 150 - ruido(x / 5, 2, 9) * 10;
    if (Math.abs(x - 90) < 15 + e + (y < 14 ? 7 : 0) && !quebra) return [R_PEDRA, .05 + (x - 90 > 10 + e ? .13 : 0)];
    return y > 170 - ruido(x / 22, 4, 8) * 12 ? [R_PEDRA, .03] : null;
  });
  const f = FRENTE.getContext('2d');
  for (const [x, n] of [[300, 46], [318, 30], [470, 40]]) for (let i = 0; i < n; i += 5) { ret(f, '#0d0c15', x + (i % 2), i, 3, 4); ret(f, '#20223a', x + 2, i, 1, 2); }
  pintado(f, 22, 26, 461, 38, t => t.poli([[4, 4], [18, 4], [21, 22], [1, 22]], ['#07060c', '#0d0c15', '#161624', '#2a2c40']));
}
// Tema = o que muda de uma masmorra para outra: módulos, fundo, luz e partículas. O pântano está em pantano.js.
const TEMAS = {
  cripta: {
    ordem: ['arco', 'ossario', 'tumbas', 'arco', 'vitral', 'estatua', 'ossario', 'arco', 'tumbas', 'vitral', 'arco', 'ossario', 'estatua', 'arco', 'tumbas', 'arco'],
    modulos: MODULOS, luz: ['#6d7299', '#66729a'], party: '#c88848', monta() {},
    get nevoa() { return NEVOA; }, get frente() { return FRENTE; },
    fundo(g, W, cam, t, chefe) {
      faixa(g, W, LONGE, cam * .35);
      g.globalAlpha = .55; faixa(g, W, NEVOA, cam * .5 + t * 5, 52); g.globalAlpha = 1;
      if (chefe) { // lua na abertura do teto
        const x = chefe.x - cam; poeLuz(g, '#7fa8cc', 90, x + 250, 24);
        g.drawImage(luaRachada('#dfeaf0', '#a9c0d0'), x + 236, 4);
      }
      return [];
    },
    frenteAtores(g, W, cam, t, vis) { // goteiras
      for (const s of vis) {
        const x = Math.round(s.x - cam + 70 + hash(s.x, 9) * 60), f = (t * .5 + hash(s.x, 3) * 5) % 2.4;
        if (f < 1) ret(g, '#9cc4ee', x, Math.round(f * f * 122), 1, 3); else if (f < 1.3) { const r = Math.round((f - 1) * 20); ret(g, '#6f93b4', x - r, 122, 2, 1); ret(g, '#6f93b4', x + r, 122, 2, 1); }
      }
    },
    particulas(g, W, cam, t) { for (const p of POEIRA) if (Math.sin(t * 1.5 + p.b * 20) > -.2) ret(g, p.b > .6 ? '#d8b078' : '#7f90ac', Math.round(roda(p.x - cam * p.v + Math.sin(t * p.v + p.b * 9) * 9, W)), Math.round((p.y + t * p.v * 5) % 140), 1, 1); },
  },
};
function montaSalas(id) {
  const tema = TEMAS[id]; tema.monta();
  const salas = tema.ordem.map((n, i) => ({ x: i * MOD, w: MOD, ...tema.modulos[n](i * 7 + 3) }));
  salas.push({ x: tema.ordem.length * MOD, ...tema.modulos.chefe(5) });
  salas.tema = tema;
  return salas;
}
// câmera parada no passo i: os passos comuns param a cada 2 módulos, o último na sala do chefe
const PARADA = i => (i >= 6 ? 16 * MOD + 14 : 300 + i * 2 * MOD);

// ---------- luz ----------
const _luz = {};
function discoLuz(cor, r, f = 1) {
  const k = cor + r + '/' + f;
  if (_luz[k]) return _luz[k];
  const c = novoCanvas(r * 2, r * 2), g = c.getContext('2d'), im = g.createImageData(r * 2, r * 2), [R, G, B] = hex(cor);
  for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) {
    const v = Math.max(0, 1 - Math.hypot(x - r + .5, y - r + .5) / r) ** 1.35 * f, p = Math.max(0, Math.floor(v * 9 + BAYER[(y & 3) * 4 + (x & 3)] + .5)) / 9;
    im.data.set([R, G, B, Math.min(1, p) * 255], (y * r * 2 + x) * 4);
  }
  g.putImageData(im, 0, 0);
  return _luz[k] = c;
}
const poeLuz = (g, cor, r, x, y, f) => g.drawImage(discoLuz(cor, r, f), Math.round(x - r), Math.round(y - r));
function chama(g, x, y, t, tam, verde) {
  const C = verde ? ['#1f8a62', '#38d08a', '#a8ffc8', '#ffffff'] : ['#b8371f', '#f2842a', '#ffd35a', '#fffbe0'], q = Math.floor(t * 9);
  if (tam <= 4) { const d = q % 5 === 0 ? 1 : 0; ret(g, C[1], x, y - 3, 1, 3); ret(g, C[2], x + d, y - 2, 1, 2); ret(g, C[3], x, y - 1, 1, 1); return; }
  for (let i = 0; i < tam; i++) {
    const l = Math.max(1, Math.round((1 - i / tam) * tam * .55 + hash(i, q) * 1.4)), d = Math.round(Math.sin(t * 7 + i * .7) * i / tam * 2), a = Math.round(x - l / 2 + d);
    ret(g, C[0], a, y - i, l, 1);
    if (l > 2) ret(g, C[1], a + 1, y - i, l - 2, 1);
    if (l > 4 && i < tam * .6) ret(g, C[i < tam * .3 ? 3 : 2], a + 2, y - i, l - 4, 1);
  }
}

const POEIRA = Array.from({ length: 46 }, (_, i) => ({ x: hash(i, 1) * 600, y: hash(i, 2) * 130, v: .3 + hash(i, 3), b: hash(i, 4) }));
const roda = (v, m) => ((v % m) + m) % m;
const faixa = (g, W, c, desl, y = 0) => { for (let x = -roda(Math.round(desl), c.width); x < W; x += c.width) g.drawImage(c, x, y); };
let LUZC;
// Desenha a masmorra inteira. o.atores(g) pinta os personagens entre o cenário e a névoa.
function desenhaMasmorra(g, W, cam, t, salas, o) {
  if (!LUZC || LUZC.width !== W) LUZC = novoCanvas(W, ALT);
  cam = Math.round(cam);
  const tema = salas.tema, vis = salas.filter(s => s.x + s.w > cam && s.x < cam + W), chefe = vis.find(s => s.w > MOD), extras = tema.fundo(g, W, cam, t, chefe);
  for (const s of vis) g.drawImage(s.c, s.x - cam, 0);
  // mapa de luz, multiplicado sobre o cenário
  const l = LUZC.getContext('2d'), acesas = [];
  l.globalCompositeOperation = 'source-over'; ret(l, tema.luz[chefe ? 1 : 0], 0, 0, W, ALT); l.globalCompositeOperation = 'lighter';
  for (const [cor, r, x, y] of extras) poeLuz(l, cor, r, x, y);
  for (const s of vis) for (const q of s.L) {
    const x = s.x + q.x - cam, tr = Math.floor(hash(Math.floor(t * 10), q.x + s.x) * 3);
    if (x < -110 || x > W + 110) continue;
    acesas.push({ ...q, x });
    if (q.t === 'tocha') poeLuz(l, q.verde ? '#2c9c74' : '#e88a42', 92 + tr * 3, x, q.y + 8);
    if (q.t === 'vela') poeLuz(l, q.verde ? '#1f7a5c' : '#b8642c', 38 + tr * 2, x, q.y);
    if (q.t === 'lanterna') poeLuz(l, '#d08a3c', 80 + tr, x, q.y + 6);
    if (q.t === 'janela') poeLuz(l, '#c87a30', 72 + tr, x, q.y);
    if (q.t === 'cogu') poeLuz(l, q.cor || '#2f9a94', q.r || 34, x, q.y);
    if (q.t === 'lua') poeLuz(l, '#5878b0', 80, x, q.y);
    if (q.t === 'luar') poeLuz(l, '#7896c0', 150, x, q.y + 40);
  }
  if (o.luzParty != null) poeLuz(l, tema.party, 100, o.luzParty, 100);
  if (o.fogueira != null) poeLuz(l, '#ff9a48', 120 + Math.floor(hash(Math.floor(t * 9), 1) * 3) * 4, o.fogueira, 118);
  g.globalCompositeOperation = 'multiply'; g.drawImage(LUZC, 0, 0);
  // feixes de luar e halos
  g.globalCompositeOperation = 'lighter';
  for (const q of acesas) if (q.t === 'lua' || q.t === 'luar') {
    const f = q.t === 'luar' ? 1.5 : 1, y0 = q.t === 'luar' ? 0 : 14;
    g.fillStyle = '#9cc4ee';
    for (let k = 0; k < 3; k++) { g.globalAlpha = .07 + .025 * Math.sin(t * .7 + k * 2); const a = q.x - 20 * f + k * 15 * f; for (let y = y0; y < PES + 10; y++) g.fillRect(Math.round(a - (y - y0) * .42), y, Math.round((9 + (y - y0) * .06) * f), 1); }
  }
  g.globalAlpha = 1;
  for (const q of acesas) { if (q.t === 'tocha') poeLuz(g, q.verde ? '#1a5a44' : '#7a3a18', 26, q.x, q.y - 2); if (q.t === 'vela') poeLuz(g, q.verde ? '#14463a' : '#5a3014', 12, q.x, q.y - 1); if (q.t === 'lanterna' || q.t === 'janela') poeLuz(g, '#6a3a14', q.t === 'janela' ? 22 : 17, q.x, q.y); if (q.t === 'cogu') poeLuz(g, q.halo || '#164844', 13, q.x, q.y); }
  g.globalCompositeOperation = 'source-over';
  for (const q of acesas) { if (q.t === 'tocha') chama(g, q.x, q.y + 1, t + q.x, 9, q.verde); if (q.t === 'vela') chama(g, q.x, q.y + 1, t + q.x, 3, q.verde); }
  tema.frenteAtores(g, W, cam, t, vis);
  o.atores(g);
  g.globalAlpha = chefe ? .95 : .7; faixa(g, W, tema.nevoa, cam * 1.1 + t * 9, 92); g.globalAlpha = 1;
  tema.particulas(g, W, cam, t);
  faixa(g, W, tema.frente, cam * 1.5);
}
let VINH;
function vinheta(g, W) { // escurece as bordas, pontilhado
  if (!VINH || VINH.width !== W) {
    VINH = novoCanvas(W, ALT); const q = VINH.getContext('2d'), im = q.createImageData(W, ALT);
    for (let y = 0; y < ALT; y++) for (let x = 0; x < W; x++) { const d = (Math.abs(x / W - .5) * 2) ** 3 * .75 + Math.max(0, .18 - y / ALT) * 2.6, p = Math.max(0, Math.floor(d * 6 + BAYER[(y & 3) * 4 + (x & 3)] + .5)) / 6; im.data.set([5, 4, 10, Math.min(.85, p) * 255], (y * W + x) * 4); }
    q.putImageData(im, 0, 0);
  }
  g.drawImage(VINH, 0, 0);
}

// a lua rachou na noite em que o céu parou: falta um pedaço no alto. caco: devolve só o pedaço
const _lua = {};
function luaRachada(cor, mancha, caco) {
  const k = cor + !!caco; if (_lua[k]) return _lua[k];
  const c = novoCanvas(28, 28), g = c.getContext('2d'), DENTE = [0, 3, 1, 4, 1, 3, 0];
  for (let y = -13; y <= 13; y++) for (let x = -13; x <= 13; x++) {
    if (x * x + y * y > 13.4 ** 2 || (x - y > 9 + DENTE[(x + y + 28 >> 2) % 7]) !== !!caco) continue;
    const m = [[-7, -4, 5, 3], [2, 3, 6, 4], [-3, 7, 4, 2], [-10, 2, 3, 2]].some(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h);
    ret(g, m ? mancha : cor, x + 14, y + 14, 1, 1);
  }
  if (!caco) for (const [x, y] of [[4, -4], [3, -3], [3, -2], [2, -1], [1, 0], [1, 1], [0, 2], [-1, 3], [-1, 4], [0, 5]]) ret(g, '#5a5470', x + 14, y + 14, 1, 1);
  return _lua[k] = c;
}

// ---------- estrada (tela principal) ----------
const ESTR = {};
function montaEstrada() {
  const W = 512, R_CEU = rampa('#141433', '#1d1b45', '#2d2356', '#472c65', '#6b3868', '#974a62', '#c5654f', '#e68c4c', '#f7bd68'), R_ESTRELA = rampa('#b9b4d8', '#fff4dc');
  ESTR.ceu = pinta(W, 112, (x, y) => {
    const n = ruido(x / 64, y / 7, 11, 8) * .6 + ruido(x / 16, y / 3.5, 12, 32) * .4;
    if (y < 50 && hash(x, y, 5) > .9965) return [R_ESTRELA, hash(x, y, 6)];
    return [R_CEU, (y / 112) ** 1.25 + (n > .56 ? (n - .5) * .55 : 0)];
  });
  const serra = (s, alt, amp, R, v, extra) => pinta(W, 112, (x, y) => {
    if (extra && extra(x - 330, y)) return [R, v * .55];
    const h = alt - ruido(x / 64, 1, s, 8) * amp - ruido(x / 16, 2, s, 32) * amp * .45 - ruido(x / 4, 3, s, 128) * 3;
    return y > h ? [R, v + (ruido(x / 8 + y / 6, y / 9, s) - .5) * .25 + (y - h) / 260 + (y < h + 2 ? .12 : 0)] : null;
  });
  const castelo = (x, y) => {
    if (x < 0 || x > 62) return false;
    const t = (a, b, h) => x >= a && x < b && y > h - (((x - a) >> 1) % 2 ? 0 : 2), cone = (a, b, h) => x >= a && x < b && y > h - ((b - a) / 2 - Math.abs(x - (a + b - 1) / 2)) * 3;
    return t(0, 10, 52) || t(16, 30, 36) || cone(19, 28, 36) || t(10, 46, 62) || t(46, 60, 46) || cone(47, 59, 46);
  };
  ESTR.serra1 = serra(21, 92, 34, rampa('#2a2350', '#3a2c60', '#523869', '#74486e', '#9a5f70'), .5, castelo);
  for (const [x, y] of [[352, 46], [353, 54], [382, 56], [334, 60], [364, 68]]) ret(ESTR.serra1.getContext('2d'), '#ffd35a', x, y, 1, 2);
  ESTR.serra2 = serra(22, 106, 26, rampa('#181a38', '#222445', '#302f52', '#443d5e'), .45);
  const pinheiro = (g, x, y, h, R, s) => {
    for (let i = 0; i < h; i++) { const l = Math.max(1, Math.round(i * .3 * (.65 + .35 * ((i % 6) / 5)) + hash(i, s) * 1.5)); ret(g, R[1], x - l, y - h + i, l * 2, 1); ret(g, R[0], x - l, y - h + i, Math.ceil(l * .9), 1); if (i % 6 === 4) ret(g, R[2], x + (l >> 1), y - h + i, Math.ceil(l / 2), 1); }
    ret(g, R[0], x - 1, y, 3, 4);
  };
  const mata = (n, y, h0, h1, R, s) => { const c = novoCanvas(W, 130), g = c.getContext('2d'); for (let i = 0; i < n; i++) { const x = Math.floor(i * W / n + hash(i, s) * 14), h = Math.round(h0 + hash(i, s, 2) * (h1 - h0)); for (const d of [-W, 0, W]) pinheiro(g, x + d, y, h, R, i + s); } return c; };
  ESTR.mata1 = mata(34, 104, 22, 42, ['#141a30', '#1c263c', '#2a3850'], 3);
  ESTR.mata2 = mata(13, 110, 46, 86, ['#0d1420', '#15212a', '#27403c'], 9);
  const R_TERRA = rampa('#24182a', '#3a2632', '#563a3a', '#7a5444', '#a27654'), R_RELVA = rampa('#0e1a20', '#162a28', '#213f30', '#365a38', '#5a7a40', '#8c9a4e');
  ESTR.chao = pinta(W, ALT, (x, y) => {
    const borda = 106 + ruido(x / 16, 0, 31, 32) * 4;
    if (y < borda - (hash(x, 1, 8) > .6 ? 3 : hash(x, 2, 8) > .5 ? 1 : 0)) return null;
    const e1 = 117 + ruido(x / 32, 1, 32, 16) * 4, e2 = 139 + ruido(x / 32, 2, 33, 16) * 4;
    if (y > e1 && y < e2) { const roda = Math.abs(y - e1 - 6) < 1 || Math.abs(y - e2 + 5) < 1; return [R_TERRA, .52 + (ruido(x / 8, y / 2, 34, 64) - .5) * .5 - (roda ? .17 : 0) + (hash(x, y, 9) > .97 ? .3 : 0) - (y < e1 + 2 ? .2 : 0)]; }
    return [R_RELVA, .42 + (ruido(x / 8, y / 4, 35, 64) - .5) * .6 + (hash(x, Math.floor(y / 3), 12) > .8 ? .14 : 0) - (y > e2 ? (y - e2) * .006 : 0) + (y < borda + 1 ? .25 : 0)];
  });
  const g = ESTR.chao.getContext('2d'); ESTR.luz = [];
  for (let x = 40; x < 190; x += 18) { // cerca com falhas
    if (x === 112) continue;
    ret(g, TINTA, x - 1, 97, 5, 17); ret(g, '#47291a', x, 98, 3, 15); ret(g, '#744a2a', x + 2, 98, 1, 15);
    if (x < 172 && x !== 94) { ret(g, TINTA, x + 3, 101, 15, 4); ret(g, '#744a2a', x + 3, 102, 15, 2); ret(g, '#47291a', x + 3, 103, 15, 1); }
  }
  for (const x of [238, 478]) { // lampiões
    for (const [c, a, b, w, h] of [[TINTA, -1, 66, 5, 50], ['#353a4b', 0, 67, 3, 48], ['#596174', 2, 67, 1, 48], [TINTA, 2, 66, 12, 4], ['#353a4b', 3, 67, 10, 2], [TINTA, 7, 70, 8, 11], ['#f2a23a', 8, 72, 6, 7], ['#ffe9a0', 10, 73, 3, 5]]) ret(g, c, x + a, b, w, h);
    ESTR.luz.push([x + 11, 75]);
  }
  pintado(g, 34, 36, 300, 80, t => { t.membro(16, 8, 16, 34, 1.8, 1.8, M.madeira); t.poli([[4, 4], [26, 4], [32, 9], [26, 14], [4, 14]], M.madeira); t.linha(8, 8, 22, 8, '#24150f'); t.linha(8, 11, 18, 11, '#24150f'); });
  for (const x of [214, 356, 420]) pintado(g, 24, 18, x, 99, t => { t.poli([[2, 16], [4, 6], [11, 2], [19, 5], [22, 16]], P_ESC); t.linha(5, 6, 11, 3, '#527343'); });
  ESTR.frente = pinta(W, ALT, (x, y) => y > 176 - ruido(x / 32, 3, 41, 16) ** 2 * 30 - (hash(x, 4) > .5 ? 5 : 1) - hash(x >> 1, 5) * 5 ? [R_PEDRA, .05] : null);
  ESTR.carroca = [0, 1].map(q => {
    const t = new Tela(86, 78);
    t.poli([[10, 40], [72, 40], [68, 58], [14, 58]], M.madeira); t.linha(12, 46, 70, 46, '#24150f'); t.linha(13, 52, 69, 52, '#24150f');
    t.poli([[8, 40], [10, 20], [20, 10], [60, 10], [72, 20], [74, 40]], M.creme); for (const x of [22, 41]) t.linha(x, 11, x, 39, '#8f7a68');
    t.poli([[56, 18], [68, 22], [70, 40], [56, 40]], ['#100c14', '#1a1420', '#2c1f26', '#47291a']); t.poli([[28, 18], [37, 18], [37, 30], [32, 35], [28, 30]], M.rubro); t.linha(70, 50, 82, 54, '#744a2a', 2);
    for (const x of [24, 58]) { t.elip(x, 62, 11, 11, M.madeira); t.elip(x, 62, 7.5, 7.5, ['#100c14', '#100c14', '#1a1420', '#2c1f26']); for (let k = 0; k < 4; k++) t.linha(...polar(x, 62, k * 45 + q * 22, 8), ...polar(x, 62, k * 45 + q * 22 + 180, 8), '#75492c'); t.elip(x, 62, 2.5, 2.5, M.ferro); }
    t.linha(73, 18, 80, 18, '#8f5a22'); t.poli([[77, 20], [83, 20], [83, 28], [77, 28]], ['#c4681c', '#f2a23a', '#ffe07a', '#fffbe0']);
    t.contorno(); return t.canvas();
  });
}
function desenhaEstrada(g, W, cam, t, atores, semLua) {
  faixa(g, W, ESTR.ceu, cam * .02 + t * 1.2);
  const lx = Math.round(W * .7); if (!semLua) { poeLuz(g, '#8a5a78', 56, lx, 34, .7); g.drawImage(luaRachada('#ffe6bd', '#e8bd94'), lx - 14, 20); }
  faixa(g, W, ESTR.serra1, cam * .06); faixa(g, W, ESTR.serra2, cam * .14); faixa(g, W, ESTR.mata1, cam * .3);
  g.globalAlpha = .4; faixa(g, W, NEVOA, cam * .4 + t * 6, 62); g.globalAlpha = 1;
  faixa(g, W, ESTR.mata2, cam * .55); faixa(g, W, ESTR.chao, cam);
  g.globalCompositeOperation = 'lighter';
  for (let b = -roda(Math.round(cam), 512); b < W; b += 512) for (const [x, y] of ESTR.luz) { poeLuz(g, '#8a4a1c', 34 + Math.floor(hash(Math.floor(t * 8), x) * 3), b + x, y); poeLuz(g, '#3a2410', 50, b + x, 120); }
  g.globalCompositeOperation = 'source-over';
  atores(g);
  for (const p of POEIRA) if (Math.sin(t * 2 + p.b * 40) > .2) ret(g, p.b > .5 ? '#ffe07a' : '#c6e070', Math.round(roda(p.x - cam * (.6 + p.v * .5) + Math.sin(t * p.v + p.b * 9) * 14, W)), Math.round(70 + p.y * .6 + Math.sin(t * .8 + p.b * 30) * 6), 1, 1); // vaga-lumes
  faixa(g, W, ESTR.frente, cam * 1.5);
}

// ---------- mapa-múndi ----------
const LOCAIS = [
  { id: 'caravana', nome: 'Caravana', x: 86, y: 116 },
  { id: 'cripta', nome: 'Cripta dos Sinos Mudos', x: 152, y: 84 },
  { id: 'pantano', nome: 'Pântano da Lua Torta', x: 214, y: 122 },
  { id: 'torre', nome: 'Torre do Astrônomo', x: 268, y: 62 },
  { id: 'fornalha', nome: 'Fornalha do Rei', x: 340, y: 98 },
];
const ROTA = [[86, 116], [104, 108], [118, 94], [136, 90], [152, 84], [170, 94], [182, 112], [198, 120], [214, 122], [232, 112], [240, 88], [254, 74], [268, 62], [290, 66], [308, 84], [326, 94], [340, 98]];
let MAPA;
function montaMapa() {
  const alt = (x, y) => 1.02 - (((x - 212) / 190) ** 4 + ((y - 90) / 84) ** 4) * .75 + (ruido(x / 26, y / 22, 51) - .5) * .75 + (ruido(x / 9, y / 8, 52) - .5) * .28;
  const agua = rampa('#142450', '#1c3a70', '#285a94', '#3f86b8', '#8fd0dc'), grama = rampa('#1f4a38', '#2f6a3c', '#4a8a42', '#76ac4c', '#a8c860'), areia = rampa('#8a6a44', '#c09a5c', '#e2c684');
  const cinza = rampa('#241820', '#3a2628', '#583630', '#7a4a38', '#a0644a'), lama = rampa('#22302a', '#34483a', '#4c6044', '#6c7c50'), poca = rampa('#1c2a3a', '#2a4450', '#4a6a64');
  const lava = (x, y) => Math.hypot((x - 344) * .8, y - 88) < 40 + ruido(x / 8, y / 8, 57) * 9, brejo = (x, y) => Math.hypot((x - 214) * .7, y - 128) < 22 + ruido(x / 8, y / 8, 58) * 8;
  const c = pinta(420, ALT, (x, y) => {
    const a = alt(x, y);
    if (a < .4) return [agua, .12 + a * 1.1 + (y % 8 === 0 && ruido(x / 7, y, 53) > .6 ? .25 : 0) + (a > .375 ? .4 : 0)];
    if (a < .46) return [areia, .45 + (a - .4) * 6 + (hash(x, y, 3) - .5) * .2];
    const n = .55 + (ruido(x / 12, y / 10, 54) - .5) * .6 + (hash(x, y, 4) > .93 ? .16 : 0);
    if (lava(x, y)) return [cinza, n];
    if (brejo(x, y)) return [ruido(x / 5, y / 4, 55) > .6 ? poca : lama, n];
    return [grama, n];
  });
  MAPA = { c, mar: (x, y) => alt(x, y) < .34 };
  const g = c.getContext('2d');
  const longe = (x, y) => ROTA.every(([a, b], i) => { const q = ROTA[i + 1]; return Math.hypot(a - x, b - y) > 14 && (!q || Math.hypot((a + q[0]) / 2 - x, (b + q[1]) / 2 - y) > 10); });
  for (const [cor, d, t] of [['#6a4a34', -1, 4], ['#d8b27a', 0, 2]]) for (let i = 0; i < ROTA.length - 1; i++) { const [a, b] = ROTA[i], [p, q] = ROTA[i + 1], n = Math.hypot(p - a, q - b); for (let k = 0; k < n; k++) ret(g, cor, Math.round(a + (p - a) * k / n) + d, Math.round(b + (q - b) * k / n) + d, t, t); }
  const P_LAVA = ['#1c1218', '#3a2226', '#5c3832', '#8a5840'], FOGO = ['#b8371f', '#f2842a', '#ffd35a', '#ffffff'];
  const monte = (x, y, q, s) => pintado(g, 26, 22, x - 13, y - 20, t => { const h = 12 + s * 7; t.poli([[1, 21], [12, 21 - h], [24, 21]], q ? P_LAVA : ['#2c2c48', '#4c4c6c', '#76748c', '#b4aeb4']); t.poli([[9, 26 - h], [12, 21 - h], [15.5, 26 - h], [12, 28 - h]], q ? FOGO : ['#9aa4c0', '#c8d0e0', '#eef2f4', '#ffffff'], { semLinha: 1 }); });
  const arv = (x, y, m) => pintado(g, 14, 16, x - 7, y - 14, t => { t.membro(7, 10, 7, 14, 1, 1, M.madeira); t.elip(7, 6, 5, 5.4, m ? ['#1a2420', '#2c3c30', '#465440', '#66704e'] : ['#123428', '#1f5438', '#347a40', '#64a850']); });
  const coisas = [];
  for (let y = 14; y < 172; y += 8) for (let x = 12; x < 410; x += 10) {
    const px = x + Math.round(hash(x, y, 60) * 6), py = y + Math.round(hash(x, y, 61) * 4), a = alt(px, py), l = lava(px, py);
    if (a < .52 || !longe(px, py)) continue;
    const m = ruido(px / 30, py / 24, 62);
    if ((a > .72 && m > .58) || (l && m > .42)) coisas.push([py, () => monte(px, py, l, hash(x, y))]);
    else if (!l && ruido(px / 22, py / 18, 63) > .5) coisas.push([py, () => arv(px, py, brejo(px, py))]);
  }
  coisas.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
  pintado(g, 34, 30, 135, 59, t => { t.poli([[2, 28], [4, 12], [17, 3], [30, 12], [32, 28]], P_CLARA); t.poli([[11, 28], [11, 17], [17, 12], [23, 17], [23, 28]], ['#040308', '#07060c', '#100f1b', '#1a1a2b']); t.elip(17, 8, 2.4, 2.4, M.osso); t.px(16, 8, TINTA); t.px(18, 8, TINTA); for (const x of [8, 26]) { t.px(x, 20, '#ffb13a'); t.px(x, 19, '#ffe9a0'); } });
  pintado(g, 30, 22, 199, 104, t => { t.poli([[4, 12], [26, 12], [24, 20], [6, 20]], M.madeira); t.poli([[1, 13], [15, 2], [29, 13]], M.goblin); t.px(15, 16, '#ffd35a'); t.px(16, 16, '#ffd35a'); });
  pintado(g, 22, 42, 257, 24, t => { t.poli([[5, 12], [17, 12], [18, 40], [4, 40]], P_CLARA); t.poli([[3, 13], [11, 1], [19, 13]], M.roxo); for (const y of [17, 25, 33]) { t.px(11, y, '#ffd35a'); t.px(11, y + 1, '#ffd35a'); } });
  pintado(g, 44, 34, 318, 68, t => { for (const x of [2, 32]) t.poli([[x, 8], [x + 9, 8], [x + 9, 32], [x, 32]], P_LAVA); t.poli([[10, 14], [33, 14], [33, 32], [10, 32]], P_LAVA); t.poli([[17, 32], [17, 23], [22, 18], [27, 23], [27, 32]], FOGO); });
  g.imageSmoothingEnabled = false; g.drawImage(ESTR.carroca[0], 70, 92, 32, 29);
}
function desenhaMapa(g, W, t, party) {
  const ox = Math.round((W - 420) / 2);
  g.drawImage(MAPA.c, ox, 0);
  for (let i = 0; i < 60; i++) { const x = Math.round(hash(i, 1) * 416), y = Math.round(hash(i, 2) * 178); if (Math.sin(t * 1.4 + i) > .6 && MAPA.mar(x, y)) ret(g, '#8fd0dc', ox + x, y, 4, 1); }
  if (party) { ret(g, 'rgba(10,8,20,.5)', ox + party.x - 6, party.y + 1, 12, 2); const d = party.img.width / CEL.w; g.imageSmoothingEnabled = d > 1; g.drawImage(party.img, 14 * d, 20 * d, 64 * d, 72 * d, ox + party.x - 16, party.y - 33 - Math.floor(t * 4) % 2, 32, 36); g.imageSmoothingEnabled = false; }
  for (let i = 0; i < 4; i++) { // nuvens com sombra
    const x = Math.round((hash(i, 7) * 520 + t * (4 + i)) % 560 - 70 + ox), y = 14 + i * 45;
    for (const [c, a, dy] of [['#081024', .16, 16], ['#e8ecf4', .5, 0]]) { g.globalAlpha = a; ret(g, c, x, y + dy, 8, 4); ret(g, c, x + 8, y - 4 + dy, 7, 10); ret(g, c, x + 15, y - 7 + dy, 12, 13); ret(g, c, x + 27, y - 4 + dy, 8, 10); ret(g, c, x + 35, y + dy, 9, 4); }
    g.globalAlpha = 1;
  }
}
function montaCenarios() { montaCripta(); montaEstrada(); montaMapa(); }
