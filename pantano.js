// Pântano da Lua Torta: inimigos, módulos de cenário, fundo e adereços. Usa as ferramentas de sprites.js e cenario.js.
Object.assign(M, {
  lodo: ['#121d1a', '#283c30', '#506a3c', '#92a656'], morto: ['#14232a', '#2c474c', '#567870', '#9ab6a2'], alga: ['#0e1c16', '#1c3826', '#356038', '#6c9448'],
  chamaF: ['#12404e', '#1f7f8c', '#66d6c8', '#ecfff2'], lua: ['#5c5a3a', '#a89a58', '#ecdc94', '#fffbe0'], ferrugem: ['#241512', '#4c2a20', '#7e4a30', '#b07848'],
  lingua: ['#6a2436', '#a8405a', '#e07a88', '#ffc0b8'], olho: ['#8f5a22', '#d29a38', '#ffd35a', '#fff0a0'], bile: ['#3f7a3a', '#6ab04a', '#b8f070', '#f4ffd0'], ventre: ['#3a4432', '#71744a', '#b4ac6c', '#e6dca0'],
});
const liso = c => [c, c, c, c];

// ---------- inimigos (olhando para a direita; o jogo espelha) ----------
Object.assign(DESENHO, {
  sapo(t, pose) {
    const at = pose === 'ataque', hi = pose === 'hit', sk = pose === 'skill', k = pose.startsWith('anda') ? [0, -7, -10, -4][+pose[4]] : 0;
    const X = at ? 6 : hi ? -7 : 0, Y = k + (pose === 'idle1' || hi ? 1 : 0), p = k ? 1 : 0, L = M.lodo;
    t.membro(X + 3, -9 + Y, X + 7, k / 2 - 2, 3, 2, ['#0c1512', '#1c2c24', '#34482c', '#5a6c3a']);
    t.poli([[X - 18, -4 + Y], [X - 17, -14 + Y], [X - 6, -25 + Y], [X + 9, -25 + Y], [X + 17, -14 + Y], [X + 14, -4 + Y], [X, -1 + Y]], L);
    t.elip(X + 7, -8 + Y, 9, 6.5, M.creme, { semLinha: 1, luz: -.15 });
    t.elip(X - 11 - p * 4, -8 + Y, 8.5, 7.5, L);
    t.poli([[X - 18 - p * 6, -3 + k / 2], [X - 5 - p * 4, -4 + k / 2], [X + 1 - p * 4, k / 2], [X - 18 - p * 6, 1 + k / 2]], L);
    t.membro(X + 10, -11 + Y, X + 14, -3 + k / 2, 3.2, 2.2, L); t.linha(X + 12, k / 2, X + 19, k / 2, L[2]); t.linha(X + 13, k / 2 - 1, X + 17, k / 2 - 1, L[3]);
    const cx = X + 9, cy = -21 + Y - (sk ? 3 : 0);
    if (at) { t.poli([[cx + 2, cy + 2], [cx + 14, cy + 2], [cx + 12, cy + 9], [cx, cy + 9]], M.rubro); t.membro(cx + 8, cy + 5, cx + 29, cy + 1, 1.7, 1.5, M.lingua); t.elip(cx + 30, cy + 1, 3.4, 3, M.lingua); }
    if (sk) t.elip(cx + 5, cy + 10, 10, 7.5, M.creme);
    t.elip(cx + 2, cy, 12, 6.8, L); if (!at) t.linha(cx - 4, cy + 3, cx + 12, cy + 3, L[0]); t.px(cx + 12, cy - 2, TINTA);
    t.elip(cx - 3, cy - 6, 4.2, 4.2, L); t.elip(cx + 5, cy - 6, 4.2, 4.2, L); t.elip(cx + 6, cy - 6, 2.6, 2.6, M.olho, { semLinha: 1 }); t.linha(cx + 5, cy - 6, cx + 8, cy - 6, TINTA);
    t.px(cx - 2, cy - 6, '#ffd35a'); t.px(cx - 1, cy - 6, TINTA);
    for (const [a, b] of [[-12, -17], [-7, -21], [-3, -16], [-14, -10], [-9, -9]]) { t.px(X + a, b + Y, L[3]); t.px(X + a + 1, b + Y + 1, L[0]); }
  },

  fatuo(t, pose) {
    const at = pose === 'ataque', hi = pose === 'hit', sk = pose === 'skill', n = pose === 'idle1' ? 1 : pose.startsWith('anda') ? +pose[4] % 2 : 0;
    const X = at ? 14 : hi ? -8 : 0, Y = -31 + n * 2 + (sk ? -6 : 0), F = M.chamaF, s = sk ? 1.2 : 1, aberta = at || sk ? 2 : 0;
    for (const [a, b, r] of at ? [[-18, 3, 3], [-26, 6, 2], [-32, 9, 1.4]] : [[-13, 13 + n, 2.4], [12, 16 - n, 1.8], [-3, 23 + n, 1.5]]) t.elip(X + a, Y + b, r, r * 1.3, F);
    const d = at ? -12 : hi ? 8 : n ? 3 : -2; // a ponta da chama pende para trás
    t.poli([[X - 11 * s, Y + 5], [X - 13 * s, Y - 4], [X - 9 + d / 2, Y - 14 * s], [X - 5 + d / 2, Y - 10], [X + d, Y - 28 * s], [X + 5 + d / 3, Y - 13], [X + 10 + d / 2, Y - 19 * s], [X + 13 * s, Y - 3], [X + 11 * s, Y + 6], [X + 3, Y + 13], [X - 5, Y + 12]], F);
    t.poli([[X - 7, Y + 3], [X - 5, Y - 7], [X + d / 3, Y - 16 * s], [X + 5, Y - 7], [X + 9, Y + 2], [X + 4, Y + 10], [X - 4, Y + 9]], ['#66d6c8', '#a6f0dc', '#ecfff2', '#ffffff'], { semLinha: 1 });
    t.poli([[X, Y + 4], [X + 6, Y + 4], [X + 5, Y + 9 + aberta], [X + 1, Y + 9 + aberta]], M.osso, { semLinha: 1 }); t.elip(X + 2, Y - 1, 7, 6.4, ['#766a64', '#b9ae92', '#efe8c8', '#ffffff']);
    for (const a of [0, 6]) { t.elip(X + a, Y, 2.3, 2.6, liso('#0b2a33'), { semLinha: 1 }); t.px(X + a, Y, '#66fff0'); } t.px(X + 3, Y + 3, '#0b2a33');
    if (aberta) t.linha(X + 2, Y + 7, X + 5, Y + 7, TINTA, 2); else for (let i = 0; i < 3; i++) t.px(X + 1 + i * 2, Y + 6, TINTA);
    t.linha(X - 5, Y + 13, X - 8, Y + 19, F[2]); t.linha(X + 4, Y + 13, X + 2, Y + 18 + n, F[1]);
  },

  afogado(t, pose) {
    const b = corpo(pose), I = b.incl, Y = b.dy + 1, o = pose === 'idle1' ? 1 : 0, P = M.morto, geme = pose === 'skill' || pose === 'ataque';
    const [fx, fy] = M4(pose, [15, -27 + Y], [I + 8, -24], [20, -44], [9, -24]);
    braco(t, I + 8, -42 + Y, fx, fy, P, P, 4.4); if (pose === 'skill') for (const k of [-2, 0, 2]) t.linha(fx + 1, fy + k, fx + 6, fy + k * 1.6, P[2]);
    for (const pe of [b.pt, b.pf]) perna(t, b, pe, pe === b.pf ? M.trapo : M.breu, P, 5);
    t.poli([[I - 12, -46 + Y], [I + 10, -47 + Y], [I + 16, -33 + Y], [13, -18 + Y], [2, -14 + Y], [-11, -18 + Y], [I - 13, -32 + Y]], P);
    t.poli([[I - 12, -46 + Y], [I - 2, -47 + Y], [I + 1, -30 + Y], [-3, -17 + Y], [-12, -18 + Y]], M.trapo); t.poli([[I + 10, -47 + Y], [I + 15, -36 + Y], [13, -20 + Y], [8, -19 + Y], [I + 10, -34 + Y]], M.trapo);
    t.poli([[I - 16, -51 + Y], [I - 4, -53 + Y], [I - 1, -42 + Y], [I - 14, -39 + Y]], M.ferrugem); // ombreira com cracas
    for (const [a, c] of [[-13, -47], [-7, -49], [-5, -44], [-11, -42]]) t.elip(I + a, c + Y, 1.9, 1.7, M.osso);
    for (let k = 0; k < 8; k++) t.elip(I - 12 + k * 3.4, -39 + Y + k * 2.2 + (k % 2), 1.9, 1.4, M.ferrugem); // corrente no peito
    const cx = I + 5 + b.cab, cy = -54 + Y;
    t.elip(cx, cy, 8, 8.5, P); t.poli([[cx + 1, cy + 3], [cx + 8, cy + 3], [cx + 6, cy + (geme ? 13 : 10)], [cx, cy + 9]], P); t.linha(cx + 2, cy + 6, cx + 7, cy + 6, TINTA, geme ? 3 : 1);
    for (const a of [2, 6.5]) { t.elip(cx + a, cy - 1, 1.8, 1.8, liso('#0c1518'), { semLinha: 1 }); t.px(cx + a, cy - 1, '#e8f4c0'); }
    t.poli([[cx - 9, cy + 1], [cx - 8, cy - 7], [cx, cy - 11], [cx + 8, cy - 6], [cx + 3, cy - 5], [cx - 1, cy - 3], [cx - 3, cy + 4], [cx - 5, cy + 13 + o], [cx - 7, cy + 5]], M.alga); t.linha(cx + 9, cy - 5, cx + 9, cy + 1 + o, M.alga[1]);
    const [mx, my, a] = M4(pose, [-12, -20 + Y, 78], [I + 18, -36, 8], [-13, -28, 85], [-18, -28, 150]), [px, py] = polar(mx, my, a, pose === 'ataque' ? 14 : 17), n = polar(0, 0, a + 90, 1), q = polar(0, 0, a, 1);
    t.membro(mx, my, px, py, 1.8, 2.2, M.ferrugem); // âncora
    const lado = (s, d, e) => [px + n[0] * s * d + q[0] * e, py + n[1] * s * d + q[1] * e];
    for (const s of [-1, 1]) { t.membro(px, py, ...lado(s, 7, -2), 2.4, 2, M.ferrugem); t.poli([lado(s, 5, -3), lado(s, 10, -9), lado(s, 10, 0)], M.ferrugem); }
    braco(t, I - 9, -42 + Y, mx, my, P, P, 4.8);
    t.linha(I - 6, -18 + Y, I - 8, -9 + o, M.alga[2]); t.linha(I + 3, -15 + Y, I + 4, -7 - o, M.alga[3]);
  },

  bruxa(t, pose) {
    const b = corpo(pose), I = b.incl + 4, Y = b.dy + 3, o = pose === 'idle1' ? 1 : 0, sk = pose === 'skill';
    const [mx, my] = M4(pose, [17, -27 + Y], [I + 17, -31], [16, -42], [8, -26]), a = M4(pose, -86, -50, -88, -105);
    const [tx, ty] = polar(mx, my, a, 30), [bx, by] = polar(mx, my, a + 180, M4(pose, 24, 14, 30, 20)); // cajado com lua presa
    t.membro(bx, by, tx, ty, 1.5, 1.5, M.madeira); t.elip(tx, ty - 4, 6.5, 6.5, M.lua); t.elip(tx + 2.6, ty - 5.6, 4.8, 4.8, sk ? ['#66d6c8', '#a6f0dc', '#ecfff2', '#ffffff'] : ['#101820', '#101820', '#18242c', '#18242c'], { semLinha: 1 }); t.linha(tx - 3, ty + 2, tx - 4, ty + 9 + o, M.alga[3]);
    braco(t, I + 3, -35 + Y, mx, my, M.alga, M.morto, 3);
    t.poli([[I - 14, -33 + Y], [I - 9, -43 + Y], [I + 2, -44 + Y], [I + 8, -36 + Y], [11, -18 + Y], [13, -2], [8, -5 + o], [3, 0], [-2, -4 - o], [-8, 0], [-13, -3], [-12, -18 + Y]], M.alga);
    t.poli([[I, -37 + Y], [I + 6, -35 + Y], [8, -18 + Y], [6, -6], [1, -8], [0, -22 + Y]], M.trapo, { semLinha: 1 });
    for (let k = 0; k < 6; k++) { const x = -11 + k * 4; t.linha(x, -24 + Y + (k % 3) * 3, x - 1, -15 + Y + (k % 2) * 5 + o, M.alga[k % 2 ? 3 : 1]); }
    t.membro(-9, -21 + Y, 9, -20 + Y, 1.4, 1.4, M.couro); t.elip(-5, -17 + Y, 2.8, 3, M.lodo); t.elip(3, -16 + Y, 2.6, 3, M.ouro);
    const cx = I + 7 + b.cab, cy = -43 + Y; // crânio de cervo como máscara
    t.poli([[cx - 11, cy + 8], [cx - 11, cy - 4], [cx - 4, cy - 9], [cx + 4, cy - 6], [cx + 3, cy + 8], [cx - 4, cy + 12]], M.alga);
    for (const [x1, y1, x2, y2, e] of [[-5, -7, -12, -17, 1.4], [-12, -17, -10, -27, 1.2], [-12, -17, -19, -22, 1], [-10, -23, -5, -28, .9], [2, -7, 6, -17, 1.4], [6, -17, 4, -27, 1.2], [6, -17, 13, -22, 1], [4, -23, 9, -29, .9]]) t.membro(cx + x1, cy + y1, cx + x2, cy + y2, e, e * .7, M.osso);
    t.poli([[cx - 5, cy - 7], [cx + 4, cy - 7], [cx + 7, cy], [cx + 13, cy + 7], [cx + 11, cy + 10], [cx + 5, cy + 9], [cx - 3, cy + 4]], M.osso);
    t.elip(cx + 1.5, cy - 1.5, 2.3, 2.3, liso('#0a0f10'), { semLinha: 1 }); t.px(cx + 2, cy - 1, '#ffe25a'); t.px(cx + 1, cy - 2, '#ffe25a'); t.linha(cx + 10, cy + 7, cx + 12, cy + 8, TINTA);
    const [nx, ny] = M4(pose, [-11, -18 + Y], [-9, -24], [1, -47], [-15, -26]);
    braco(t, I - 9, -35 + Y, nx, ny, M.alga, M.morto, 3.4); if (sk) t.elip(nx, ny - 5, 3.4, 4, M.bile);
  },

  rainha(t, pose) { // chefe: sapa gigante com a lua engolida brilhando no ventre
    const at = pose === 'ataque', hi = pose === 'hit', sk = pose === 'skill', o = pose === 'idle1' ? 1 : 0, k = pose.startsWith('anda') ? [0, -4, -6, -2][+pose[4]] : 0;
    const X = at ? 4 : hi ? -2 : 0, Y = o + k + (at ? 3 : hi ? 2 : 0), L = M.lodo;
    t.membro(X + 14, -22 + Y, X + 24, -5, 7, 4.5, ['#0c1512', '#1c2c24', '#34482c', '#5a6c3a']);
    t.poli([[X - 42, -8], [X - 43, -28 + Y], [X - 34, -50 + Y], [X - 16, -62 + Y], [X + 8, -62 + Y], [X + 26, -46 + Y], [X + 31, -26 + Y], [X + 26, -6], [X, -1], [X - 24, -1]], L);
    t.elip(X + 9, -23 + Y, 21, 20, M.ventre, { semLinha: 1 });
    t.elip(X + 10, -23 + Y, 13.5, 13.5, M.lua, { semLinha: 1, luz: .2 }); t.elip(X + 15, -27 + Y, 10.5, 10.5, ['#71744a', '#8a8650', '#b4ac6c', '#c8bf7c'], { semLinha: 1 });
    for (const [a, c] of [[0, -20], [4, -13], [1, -27]]) t.elip(X + a, c + Y, 1.6, 1.3, ['#a89a58', '#a89a58', '#c8b870', '#c8b870'], { semLinha: 1 });
    t.elip(X - 26, -18 + Y, 17, 15.5, L); t.poli([[X - 44, -5], [X - 22, -7], [X - 10, -2], [X - 10, 1], [X - 44, 1]], L); for (const a of [-16, -12]) t.linha(X + a, -2, X + a + 6, 1, L[0]);
    const cx = X + 13, cy = -53 + Y - (sk ? 2 : 0);
    if (at || sk) { // boca aberta
      t.poli([[cx - 18, cy + 3], [cx + 28, cy + 2], [cx + 25, cy + 18], [cx + 6, cy + 23], [cx - 14, cy + 15]], ['#1c0a12', '#3a1220', '#641a26', '#8a2c38']);
      t.poli([[cx - 18, cy + 11], [cx + 4, cy + 18], [cx + 26, cy + 13], [cx + 22, cy + 21], [cx + 4, cy + 26], [cx - 14, cy + 20]], L);
      if (at) { t.membro(cx + 8, cy + 13, cx + 32, cy + 20, 4, 3.4, M.lingua); t.elip(cx + 34, cy + 20, 5, 5, M.lingua); } else t.elip(cx + 8, cy + 10, 6, 4.5, M.bile);
      for (let i = 0; i < 6; i++) t.linha(cx - 12 + i * 7, cy + 5, cx - 12 + i * 7, cy + 8, M.osso[3]);
    } else t.poli([[cx - 20, cy + 2], [cx + 28, cy + 2], [cx + 24, cy + 13], [cx + 4, cy + 17], [cx - 16, cy + 12]], M.ventre);
    t.poli([[cx - 23, cy + 5], [cx - 20, cy - 8], [cx - 6, cy - 14], [cx + 14, cy - 13], [cx + 27, cy - 5], [cx + 30, cy + 3], [cx + 20, cy + 6], [cx, cy + 7]], L);
    if (!(at || sk)) t.linha(cx - 19, cy + 6, cx + 29, cy + 4, L[0]); t.px(cx + 25, cy - 4, TINTA); t.px(cx + 22, cy - 5, TINTA);
    for (const [a, c, r] of [[-9, -14, 7], [11, -15, 7.5]]) { t.elip(cx + a, cy + c, r, r, L); t.elip(cx + a + 2, cy + c, r - 2.6, r - 2.6, M.olho, { semLinha: 1 }); t.linha(cx + a, cy + c, cx + a + 5, cy + c, TINTA, 2); t.linha(cx + a - r + 2, cy + c - 4, cx + a + r - 2, cy + c - 3, L[1], hi ? 4 : 2); }
    t.poli([[cx - 7, cy - 21], [cx - 10, cy - 29], [cx - 5, cy - 26], [cx - 1, cy - 33], [cx + 3, cy - 26], [cx + 8, cy - 30], [cx + 7, cy - 21]], M.ouro); t.elip(cx - 1, cy - 25, 2, 2.4, M.lua);
    for (const [a, c, r] of [[-34, -40, 2.6], [-26, -50, 3.2], [-15, -55, 2.4], [-38, -30, 2.2], [-23, -38, 2.6], [-30, -23, 2], [-20, -15, 2.4]]) t.elip(X + a, c + Y, r, r * .85, ['#3c4c2c', '#66783a', '#a0b258', '#d4e08a']);
    for (const [a, c, d, e] of [[-14, -58, -18, -44], [-22, -54, -27, -40], [-36, -44, -40, -30]]) t.linha(X + a, c + Y, X + d, e + o, M.alga[3]);
    const [mx, my] = at ? [X + 28, -10] : sk ? [X + 22, -8] : hi ? [X + 12, -12] : [X + 17, -5], ex = (X - 4 + mx) / 2 - 2, ey = (-30 + my) / 2 + 3;
    t.membro(X - 4, -30 + Y, ex, ey, 8, 6, L); t.membro(ex, ey, mx, my, 6, 4, L); for (const d of [-3, 1, 5]) t.membro(mx, my + 1, mx + 5 + d, my + 4, 1.7, 1.3, L);
  },
});
ESPELHADOS.push('sapo', 'fatuo', 'afogado', 'bruxa', 'rainha', 'sineiro', 'filhote');

// ---------- cenário ----------
const R_LODO = rampa('#070c0c', '#0e1714', '#18261d', '#263a28', '#3a5332', '#55703c', '#7d9350'), R_AGUA = rampa('#071218', '#0c2028', '#15363e', '#235456', '#3f7c74', '#78b09a', '#d2eac2');
const R_CASCA = rampa('#08090b', '#131414', '#222320', '#36372c', '#50503c', '#70704e'), R_NOITE = rampa('#070b1a', '#0b162a', '#12283c', '#1b3e4e', '#2c5c5a', '#4c806a', '#86ae7c');
const R_IDOLO = rampa('#0c1413', '#1a2826', '#30443c', '#4c6452', '#728a68', '#a2b488');

// Galho que se divide. Devolve as pontas, para pendurar musgo e lanternas.
function galhos(g, x, y, ang, comp, esp, cores, s, nivel = 0, pontas = []) {
  let a = ang; const n = Math.max(2, Math.round(comp));
  for (let i = 0; i < n; i++) {
    a += (hash(i >> 2, s, nivel) - .5) * 15; x += Math.cos(a * Math.PI / 180); y += Math.sin(a * Math.PI / 180);
    const e = Math.max(1, Math.round(esp * (1 - i / n * .5))), px = Math.round(x - e / 2), py = Math.round(y - e / 2);
    ret(g, cores[0], px, py, e, e); if (e > 2 && cores[1]) ret(g, cores[1], px + e - 1, py, 1, 1);
  }
  if (nivel < 3 && comp > 7) for (const k of [-1, 1]) galhos(g, x, y, a + k * (20 + hash(s, nivel, k + 5) * 26), comp * (.55 + hash(s, nivel, k + 9) * .22), esp * .55, cores, s * 3 + k + 2, nivel + 1, pontas);
  else pontas.push([Math.round(x), Math.round(y)]);
  return pontas;
}
function barbas(g, pontas, s, c1 = '#24402c', c2 = '#44683a') {
  pontas.forEach(([x, y], i) => { if (hash(i, s) < .35) return; const n = 6 + Math.floor(hash(i, s, 2) * 14); for (let k = 0; k < n; k++) ret(g, k % 3 ? c1 : c2, x + (k % 5 === 4 ? 1 : 0), y + k, k < n / 2 ? 2 : 1, 1); });
}
function juncos(g, x, y, n, s, larg = 34) {
  for (let i = 0; i < n; i++) {
    const a = Math.round(x + hash(i, s) * larg), h = 10 + Math.round(hash(i, s, 2) * 20), d = (hash(i, s, 3) - .5) * 8;
    for (let k = 0; k < h; k++) ret(g, k > h * .6 ? '#6c8a44' : '#2c4a2c', Math.round(a + d * (k / h) ** 2), y - k, 1, 1);
    if (hash(i, s, 4) > .6) { ret(g, TINTA, Math.round(a + d) - 1, y - h - 5, 4, 7); ret(g, '#6a4630', Math.round(a + d), y - h - 4, 2, 5); }
  }
}
function cogumelos(g, L, x, y, s, n = 4, cor = '#2f9a94') {
  for (let i = 0; i < n; i++) {
    const a = Math.round(x + i * 5 + hash(i, s) * 3), h = 3 + Math.round(hash(i, s, 2) * 5), r = 2 + Math.round(hash(i, s, 3) * 2);
    ret(g, TINTA, a - 1, y - h, 3, h); ret(g, '#b8c8a8', a, y - h, 1, h); ret(g, TINTA, a - r - 1, y - h - 3, r * 2 + 3, 4); ret(g, '#2f9a94', a - r, y - h - 2, r * 2 + 1, 2); ret(g, '#8ff0d8', a - r + 1, y - h - 2, r, 1);
  }
  L.push({ x: x + n * 2.5, y: y - 5, t: 'cogu', cor });
}
function lanterna(g, L, x, y, fio) {
  ret(g, '#1c1a18', x + 2, y - fio, 1, fio); ret(g, TINTA, x - 2, y - 1, 9, 11); ret(g, '#7e4a30', x - 1, y, 7, 2); ret(g, '#7e4a30', x - 1, y + 7, 7, 2); ret(g, '#ffd35a', x, y + 2, 5, 5); ret(g, '#fffbe0', x + 1, y + 3, 2, 3); ret(g, '#4c2a20', x + 2, y + 2, 1, 5);
  L.push({ x: x + 2, y: y + 4, t: 'lanterna' });
}
// Chão contínuo entre módulos (ruído com período de 200): barro no caminho, água na beira de baixo.
function chaoPantano(s, W = MOD, poca = .64) {
  return pinta(W, ALT, (x, y) => {
    const topo = CHAO - 5 + (ruido(x / 10, 0, 91, 20) - .5) * 9, p = y - topo;
    if (p < 0) return null;
    const beira = 152 + (ruido(x / 12.5, 1, 92, 16) - .5) * 12;
    if (y > beira) return [R_AGUA, y < beira + 1.5 ? .02 : .2 + (ruido(x / 10, y / 2, 93, 20) - .5) * .22 - (y - beira) * .003];
    const lago = ruido(x / 22, y / 6, s + 40) * Math.min(1, x / 22, (W - x) / 22);
    if (p > 8 && y < 148 && lago > poca) return [R_AGUA, lago < poca + .02 ? .04 : .3 + (ruido(x / 8, y / 2, s) - .5) * .3];
    let v = .4 + (ruido(x / 8, y / 3, 94, 25) - .5) * .5 + (hash(x, y, 95) > .94 ? .18 : 0) - Math.abs(y - 128) * .004;
    if (p < 2) v += .24; else if (p < 9) v -= .12;
    return [ruido(x / 12.5, y / 5, 96, 16) > .52 ? R_LODO : R_PISO, v];
  });
}
function capim(g, s, W = MOD) {
  for (let x = 2; x < W - 2; x += 3) if (hash(x, s) > .45) { const y = Math.round(CHAO - 5 + (ruido(x / 10, 0, 91, 20) - .5) * 9), h = 3 + Math.round(hash(x, s, 2) * 5); for (let k = 0; k < h; k++) ret(g, k > h / 2 ? '#55703c' : '#263a28', x + (k > h / 2 ? Math.round(hash(x, s, 3) * 2) - 1 : 0), y - k, 1, 1); }
}
function tronco(g, x, meia, s, W = MOD) { // tronco retorcido até sair da tela, com raízes
  const c = pinta(W, CHAO + 12, (px, y) => {
    const eixo = x + Math.sin(y / 23 + s) * 5, larg = meia * (1 + ((y / CHAO) ** 7) * 1.5 + Math.max(0, 16 - y) * .035) + (ruido(y / 6, px > eixo ? 1 : 9, s) - .5) * 4 + (y > CHAO ? -(y - CHAO) * (hash(px >> 3, s) * 4) : 0), d = (px - eixo) / larg;
    if (Math.abs(d) > 1) return null;
    return [R_CASCA, .34 + d * .22 + (ruido(px / 2.2, y / 15, s) - .5) * .62 + (Math.abs(d) > .88 ? -.12 : 0) + (ruido(px / 9, y / 9, s + 3) > .68 ? .12 : 0)];
  });
  g.drawImage(c, 0, 0);
}
const CASCA = ['#1b1c1a', '#4a4a38'];

const MODULOS_P = {
  arvore(s) {
    const L = [], c = chaoPantano(s), g = c.getContext('2d'); capim(g, s);
    const p = [...galhos(g, 84, 34, -158, 30, 9, CASCA, s), ...galhos(g, 112, 30, -24, 34, 9, CASCA, s + 5), ...galhos(g, 110, 56, -8, 22, 6, CASCA, s + 8)];
    tronco(g, 98, 17, s); barbas(g, p, s);
    ret(g, TINTA, 91, 58, 13, 16); ret(g, '#050607', 92, 56, 11, 20); ret(g, '#e8f070', 94, 64, 2, 2); ret(g, '#e8f070', 99, 64, 2, 2); // oco com olhos
    lanterna(g, L, 136, 50, 22); cogumelos(g, L, 58, CHAO + 4, s, 4); cogumelos(g, L, 118, CHAO + 8, s + 2, 5); juncos(g, 2, CHAO + 4, 7, s);
    return { c, L };
  },
  cabana(s) {
    const L = [], c = chaoPantano(s, MOD, .6), g = c.getContext('2d'); capim(g, s);
    for (const x of [52, 74, 124, 146]) { ret(g, TINTA, x - 1, 74, 6, 40); ret(g, '#3d2a20', x, 74, 4, 39); ret(g, '#6a4a34', x + 3, 74, 1, 39); }
    for (const [a, b] of [[53, 76], [125, 148]]) for (let k = 0; k < 24; k++) ret(g, '#2c1e18', a + k, 78 + k, 2, 2);
    pinta(MOD, ALT, (x, y) => { // paredes de tábua
      if (x < 46 || x > 154 || y < 36 || y > 76) return null;
      const f = Math.floor((x + (y > 56 ? 4 : 0)) / 9), xx = (x + (y > 56 ? 4 : 0)) % 9;
      if (y > 72) return [rampa('#120c0b', '#2c1e18', '#4e3626', '#745238', '#96704a'), y === 73 ? .85 : .45];
      return [rampa('#120c0b', '#241a18', '#3f2e26', '#5e4636', '#806448'), xx === 0 ? .05 : .48 + (hash(f, s) - .5) * .3 + (ruido(x / 2, y / 9, s) - .5) * .35 - (y < 42 ? .25 : 0)];
    }, c);
    pintado(g, 136, 46, 32, 0, t => { // telhado de palha torta
      t.poli([[2, 40], [26, 10], [64, 3], [104, 9], [133, 38], [120, 43], [96, 39], [70, 44], [40, 39], [18, 45]], ['#1a1a14', '#34321f', '#57502e', '#847844']);
      for (let i = 0; i < 46; i++) { const a = 14 + hash(i, s) * 108, b = 12 + hash(i, s, 2) * 22; t.linha(a, b, a + (a - 66) * .07, b + 8, hash(i, s, 3) > .5 ? '#34321f' : '#847844'); }
    });
    ret(g, TINTA, 59, 47, 26, 20); ret(g, '#ffb84a', 61, 49, 22, 16); ret(g, '#ffe9a0', 63, 51, 9, 9); ret(g, '#4e3626', 71, 49, 2, 16); ret(g, '#4e3626', 61, 56, 22, 2); ret(g, '#7a3a1c', 78, 58, 4, 7); ret(g, '#7a3a1c', 79, 55, 2, 3); // janela com vulto
    L.push({ x: 72, y: 57, t: 'janela' });
    ret(g, TINTA, 106, 42, 24, 32); ret(g, '#0a0808', 108, 44, 20, 30); for (let k = 0; k < 5; k++) ret(g, k % 2 ? '#4a2430' : '#6a3240', 108 + k * 4, 44, 4, 20 + (k * 7) % 9); // porta de trapo
    for (let k = 0; k < 7; k++) ret(g, '#6a4a34', 111, 78 + k * 5, 14, 2); ret(g, '#3d2a20', 110, 76, 2, 38); ret(g, '#3d2a20', 124, 76, 2, 38);
    lanterna(g, L, 158, 46, 10); for (const x of [92, 98]) { ret(g, '#4e3626', x + 3, 36, 1, 10); caveira(g, x, 45 + (x % 4) * 3, 0); }
    juncos(g, 160, CHAO + 3, 9, s); cogumelos(g, L, 18, CHAO + 5, s, 4); return { c, L };
  },
  pedras(s) {
    const L = [], c = chaoPantano(s), g = c.getContext('2d'); capim(g, s);
    const p = galhos(g, 6, 96, -62, 34, 8, CASCA, s + 1); barbas(g, p, s);
    for (const [x, h, w, k] of [[44, 48, 17, 1], [78, 68, 21, 2], [116, 60, 19, 3], [152, 42, 18, 4]]) {
      const y = CHAO + 4 - (k % 2) * 3;
      g.drawImage(pinta(w + 6, h + 2, (a, b) => { // menir
        const torto = (b / h - .5) * (k % 2 ? 5 : -4), d = (a - (w + 6) / 2 - torto) / (w / 2 * (.78 + b / h * .28 - (b < 5 ? (5 - b) * .12 : 0)));
        if (Math.abs(d) > 1) return null;
        const u = ruido(a / 5, b / 7, k + s);
        return [u > .6 && d < .2 ? R_MUSGO : R_IDOLO, .34 + d * .26 + (ruido(a / 2, b / 3, k) - .5) * .3 - (Math.abs(d) > .85 ? .15 : 0)];
      }), x, y - h);
      const cx = x + Math.round(w / 2) + 2, cy = y - Math.round(h * .62); // runa
      for (const [a, b, e, f] of [[[0, -6, 1, 13], [-3, -3, 7, 1], [-2, 4, 5, 1]], [[-3, -6, 7, 1], [-3, -6, 1, 8], [3, -6, 1, 8], [0, 0, 1, 8]], [[-3, 0, 7, 1], [0, -6, 1, 6], [-3, 3, 1, 4], [3, 3, 1, 4]], [[0, -5, 1, 11], [-3, -5, 4, 1], [0, 5, 4, 1]]][k - 1]) { ret(g, '#1f7f8c', cx + a, cy + b + 1, e, f); ret(g, '#a6f0dc', cx + a, cy + b, e, f); }
      L.push({ x: cx, y: cy, t: 'cogu', cor: '#2c8c98', r: 40 });
    }
    cogumelos(g, L, 100, CHAO + 8, s, 3); caveira(g, 70, CHAO + 4, 0); juncos(g, 168, CHAO + 4, 6, s, 28); return { c, L };
  },
  cais(s) {
    const L = [], c = chaoPantano(s, MOD, .5), g = c.getContext('2d'); capim(g, s);
    const p = galhos(g, 196, 60, -152, 28, 7, CASCA, s + 2); barbas(g, p, s);
    for (let k = 0; k < 12; k++) { const x = 34 + k * 11, y = CHAO - 10 + (k % 3); ret(g, TINTA, x - 1, y - 1, 12, 8); ret(g, ['#4e3626', '#5e4636', '#443024'][k % 3], x, y, 10, 5); ret(g, '#806448', x, y, 10, 1); ret(g, TINTA, x + 2, y + 2, 1, 1); }
    for (const [x, h] of [[36, 46], [80, 30], [122, 32], [164, 52]]) { ret(g, TINTA, x - 1, CHAO - h - 1, 7, h + 14); ret(g, '#3d2a20', x, CHAO - h, 5, h + 12); ret(g, '#745238', x + 4, CHAO - h, 1, h + 12); ret(g, '#24402c', x, CHAO + 2, 5, 10); }
    for (const [a, b, ya, yb] of [[38, 82, 64, 80], [82, 124, 80, 78], [124, 166, 78, 60]]) for (let x = a; x < b; x++) { const u = (x - a) / (b - a); ret(g, x % 3 ? '#8a7450' : '#5e4e38', x, Math.round(ya + (yb - ya) * u + Math.sin(u * Math.PI) * 9), 1, 2); }
    lanterna(g, L, 33, CHAO - 42, 2); lanterna(g, L, 168, CHAO - 46, 2);
    pintado(g, 40, 16, 84, CHAO - 28, t => { t.poli([[1, 4], [38, 4], [32, 13], [8, 13]], M.madeira); t.linha(4, 6, 35, 6, M.madeira[3]); }); // barco ao fundo
    juncos(g, 6, CHAO + 6, 10, s, 26); juncos(g, 176, CHAO + 5, 7, s + 3, 20); return { c, L };
  },
  idolo(s) {
    const L = [], c = chaoPantano(s), g = c.getContext('2d'); capim(g, s);
    const p = [...galhos(g, 28, 100, -74, 44, 10, CASCA, s + 4), ...galhos(g, 182, 102, -108, 40, 9, CASCA, s + 6)]; barbas(g, p, s);
    pintado(g, 92, 84, 54, CHAO - 78, t => { // sapo de pedra
      const P = ['#1a2826', '#30443c', '#4c6452', '#8a9c76'], Q = ['#121c1b', '#22332f', '#38503f', '#5c7456'];
      t.poli([[6, 70], [86, 70], [90, 82], [2, 82]], Q); t.poli([[12, 62], [80, 62], [82, 71], [10, 71]], P);
      t.poli([[16, 62], [18, 38], [30, 26], [62, 26], [74, 38], [76, 62]], P); t.elip(46, 48, 17, 13, Q); t.elip(22, 54, 10, 9, P); t.elip(70, 54, 10, 9, P);
      t.poli([[14, 30], [20, 16], [72, 16], [78, 30], [64, 38], [28, 38]], P); t.linha(20, 30, 72, 30, '#121c1b', 2); t.elip(28, 13, 9, 9, P); t.elip(64, 13, 9, 9, P);
      for (const x of [28, 64]) { t.elip(x, 13, 5, 5, M.chamaF, { semLinha: 1 }); t.linha(x - 3, 13, x + 3, 13, '#0b2a33', 2); }
      t.elip(46, 48, 8, 8, M.lua, { semLinha: 1 }); t.elip(49, 46, 6.5, 6.5, Q, { semLinha: 1 });
      for (let k = 0; k < 14; k++) t.elip(16 + hash(k, 3) * 60, 22 + hash(k, 4) * 44, 2.4, 1.6, M.alga, { semLinha: 1 });
    });
    for (const x of [82, 118]) L.push({ x, y: CHAO - 65, t: 'cogu', r: 42 });
    for (const [x, h] of [[58, 7], [64, 4], [130, 8], [136, 5], [142, 6]]) { vela(g, L, x, CHAO + 5, h); L[L.length - 1].verde = 1; }
    caveira(g, 70, CHAO + 2, 0); caveira(g, 120, CHAO + 4, 1); juncos(g, 150, CHAO + 4, 6, s, 30); return { c, L };
  },
  // clareira da chefe: lagoa aberta, sino afundado e ninho de ovos
  chefe(s) {
    const W = 460, L = [], c = chaoPantano(s, W, .72), g = c.getContext('2d');
    pinta(W, ALT, (x, y) => { // lagoa larga
      const d = ((x - 265) / 168) ** 2 + ((y - 106) / 13) ** 2 + (ruido(x / 9, y / 3, s) - .5) * .22;
      if (d > 1.08 || y < 90) return null;
      return d > 1 ? [R_LODO, .78] : [R_AGUA, .34 + (ruido(x / 14, y / 1.5, s) - .5) * .34 + (Math.abs(x - 262) < 34 - Math.abs(y - 104) ? .26 : 0)];
    }, c);
    capim(g, s, 90); for (const [x, a, n] of [[18, -58, 46], [440, -122, 46]]) barbas(g, galhos(g, x, 44, a, n, 11, CASCA, s + x), s);
    tronco(g, 14, 20, s, W); tronco(g, 446, 20, s + 2, W);
    for (const [x, y, r] of [[150, 98, 10], [186, 112, 13], [232, 96, 8], [318, 113, 14], [352, 99, 10], [392, 108, 11]]) pintado(g, r * 2 + 4, 12, x - r, y - 5, t => { t.elip(r + 1, 6, r, 3.6, M.alga); t.poli([[r + 1, 6], [r * 2 + 3, 3], [r * 2 + 3, 8]], liso('#15363e'), { semLinha: 1 }); if (r > 11) { t.elip(r - 3, 3, 3, 2.4, ['#8a4a6a', '#c87a98', '#f0b8c4', '#fff0ea']); t.px(r - 3, 2, '#ffd35a'); } });
    pintado(g, 46, 44, 116, CHAO - 44, t => { t.poli([[8, 42], [2, 30], [10, 12], [20, 4], [32, 8], [38, 22], [44, 42]], ['#1c2a22', '#34503c', '#5a7a54', '#a8a45c']); t.linha(6, 30, 40, 27, '#1c2a22', 2); t.membro(20, 5, 24, 1, 2, 2, M.ferrugem); t.linha(28, 14, 24, 24, '#0e1714', 2); t.elip(12, 34, 4, 2, M.alga, { semLinha: 1 }); }); // sino da cripta, meio afundado
    for (const [x, y, n] of [[60, 116, 9], [404, 118, 10]]) { for (let i = 0; i < n; i++) { const a = x + Math.round(hash(i, x) * 26), b = y - Math.round(hash(i, x, 2) * 7); pintado(g, 11, 11, a, b - 8, t => { t.elip(5, 5, 3.8, 3.8, ['#2c6a60', '#4aa08a', '#8fd8b0', '#e8ffe0']); t.px(5, 6, '#12302c'); t.px(6, 6, '#12302c'); }); } L.push({ x: x + 16, y: y - 4, t: 'cogu', cor: '#3aa088', r: 52 }); } // ovos
    juncos(g, 92, CHAO + 4, 8, s, 24); juncos(g, 366, CHAO + 3, 9, s + 1, 30); cogumelos(g, L, 34, CHAO + 4, s, 4); cogumelos(g, L, 420, CHAO + 2, s, 4); lanterna(g, L, 52, 48, 14);
    return { c, L, w: W };
  },
};

// Adereços dos eventos
function canoa(g, x, y) {
  pintado(g, 78, 30, x - 39, y - 25, t => {
    t.poli([[1, 4], [14, 11], [62, 11], [76, 3], [66, 24], [56, 28], [20, 28], [9, 23]], M.madeira); t.poli([[14, 11], [62, 11], [58, 16], [18, 16]], liso('#120c0b'), { semLinha: 1 });
    t.linha(10, 18, 67, 18, M.madeira[0]); t.linha(14, 23, 62, 23, M.madeira[0]); t.poli([[34, 20], [44, 19], [42, 27], [36, 27]], liso('#0b0910'));
    t.poli([[22, 4], [34, 2], [38, 13], [20, 13]], M.couro); t.linha(22, 7, 36, 6, M.ouro[2]); t.elip(48, 10, 4, 3.4, M.ouro); t.linha(54, 12, 66, -2, M.madeira[2], 2);
    for (const a of [8, 26, 60]) t.linha(a, 19, a - 1, 27, M.alga[3]);
  });
}
function estacaCorda(g, x, y) { // corda grossa enrolada num mourão; a ponta desce para a água, onde está o sino
  pintado(g, 56, 52, x - 28, y - 46, t => {
    const C = ['#6a4a22', '#a07a3a', '#d0aa5c', '#f0d898'];
    t.membro(26, 8, 27, 46, 5, 6, M.madeira); t.elip(26, 8, 5, 2.4, [M.madeira[2], M.madeira[2], M.madeira[3], M.madeira[3]]); t.linha(24, 34, 24, 44, M.madeira[0]);
    for (const k of [0, 1, 2, 3]) { t.membro(18, 18 + k * 5, 34, 20 + k * 5, 2.4, 2.4, C); for (const a of [20, 25, 30]) t.linha(a, 17 + k * 5, a + 2, 20 + k * 5, C[0]); }
    t.membro(34, 35, 42, 41, 2.2, 2.2, C); t.membro(42, 41, 50, 49, 2.2, 2.2, C); for (const a of [29, 24]) t.linha(a, 44, a - 2, 50, M.alga[3]);
  });
}
function rodaCogumelos(g, x, y, t) {
  for (const [a, b, h, r, c] of [[-30, -7, 8, 5, 0], [-12, -11, 11, 6, 1], [10, -10, 9, 5, 0], [29, -6, 12, 6, 1], [-22, 1, 13, 7, 1], [0, 3, 10, 6, 0], [21, 2, 14, 8, 0]]) pintado(g, 22, 26, x + a - 11, y + b - 22, q => {
    q.membro(10, 22 - h, 10, 22, 2, 2.4, M.creme); q.poli([[10 - r, 23 - h], [10 - r * .7, 18 - h], [10, 15 - h], [10 + r * .7, 18 - h], [10 + r, 23 - h]], c ? M.rubro : ['#123a50', '#1f6a8c', '#46a8c8', '#b8f0f0']); q.px(9, 19 - h, '#fff0ea'); q.px(12, 21 - h, '#fff0ea');
  });
  g.globalCompositeOperation = 'lighter'; poeLuz(g, '#143c44', 46, x, y - 8); g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 6; i++) { const f = (t * .35 + i / 6) % 1; ret(g, '#8ff0d8', Math.round(x - 26 + hash(i, 4) * 52 + Math.sin(t + i) * 3), Math.round(y - 10 - f * 34), 1, 1); }
}

let CEU_P, LUA_P, MATA_P, MEIO_P, NEVOA_P, FRENTE_P;
TEMAS.pantano = {
  ordem: ['arvore', 'cais', 'pedras', 'arvore', 'cabana', 'idolo', 'cais', 'arvore', 'pedras', 'cabana', 'arvore', 'cais', 'idolo', 'pedras', 'arvore', 'cais'],
  modulos: MODULOS_P, luz: ['#84a69e', '#90acac'], party: '#b8884c',
  get nevoa() { return NEVOA_P; }, get frente() { return FRENTE_P; },
  monta() {
    if (CEU_P) return;
    CEU_P = pinta(512, 118, (x, y) => hash(x, y, 81) > .9965 && y < 60 ? [R_NOITE, .95] : [R_NOITE, .06 + (y / 118) ** 1.5 * .62 + (ruido(x / 32, y / 8, 82, 16) - .5) * .2]);
    LUA_P = pinta(64, 64, (x, y) => { // lua mordida: a Rainha comeu um pedaço
      const a = x - 32, b = y - 32, r = Math.hypot(a, b), mord = Math.min(Math.hypot(a - 22, b + 18) - 15, Math.hypot(a - 27, b + 1) - 8, Math.hypot(a - 7, b + 27) - 7);
      if (r > 25 || mord < 0) return null;
      const crat = [[-9, -7, 6], [4, 8, 7], [-13, 9, 4], [-2, -15, 3], [10, 0, 3]].some(([p, q, k]) => Math.hypot(a - p, b - q) < k);
      return [rampa('#6a7050', '#a0a070', '#d4cc90', '#f4ecb8', '#fffbe4'), .78 - (r / 25) ** 4 * .25 - (crat ? .26 : 0) - (mord < 1.5 ? .4 : 0) + (ruido(x / 6, y / 6, 83) - .5) * .2];
    });
    MATA_P = pinta(640, 122, (x, y) => y > 80 - ruido(x / 20, 0, 84, 32) * 20 ? [R_NOITE, .34 + (y - 70) / 170 + (ruido(x / 4, y / 4, 85, 160) - .5) * .06] : null);
    let g = MATA_P.getContext('2d'); for (let i = 0; i < 9; i++) galhos(g, 40 + i * 68, 84, -90 + (hash(i, 86) - .5) * 24, 24 + hash(i, 87) * 12, 4, ['#17343f'], i + 3);
    MEIO_P = pinta(720, 130, (x, y) => y > 98 - ruido(x / 20, 0, 88, 36) * 12 ? [R_NOITE, .17 + (ruido(x / 5, y / 4, 89, 144) - .5) * .1] : null);
    g = MEIO_P.getContext('2d'); for (let i = 0; i < 6; i++) barbas(g, galhos(g, 70 + i * 116, 100, -90 + (hash(i, 71) - .5) * 30, 34 + hash(i, 72) * 10, 8, ['#0c1c26', '#1c3a40'], i + 21), i, '#0f2630', '#1f4044');
    for (const x of [130, 366, 610]) { ret(g, '#f2a23a', x, 92, 2, 2); ret(g, '#ffe9a0', x, 92, 1, 1); } // luzes de cabanas longe
    NEVOA_P = fazNevoa([140, 190, 170]);
    FRENTE_P = pinta(560, ALT, (x, y) => y > 174 - ruido(x / 20, 4, 8, 28) * 12 ? [R_LODO, .03] : null);
    g = FRENTE_P.getContext('2d');
    for (const [x, n] of [[60, 9], [330, 11]]) for (let i = 0; i < n; i++) { const a = x + i * 6 + hash(i, x) * 4, h = 26 + hash(i, x, 2) * 34, d = (hash(i, x, 3) - .5) * 20; for (let k = 0; k < h; k++) ret(g, '#070d0d', Math.round(a + d * (k / h) ** 2), 178 - k, 2, 1); if (i % 3 === 0) ret(g, '#070d0d', Math.round(a + d) - 1, 170 - h, 4, 9); }
    barbas(g, galhos(g, 470, -4, 128, 34, 12, ['#070b0c', '#15201e'], 77), 5, '#070d0d', '#101c18');
  },
  fundo(g, W, cam, t) {
    faixa(g, W, CEU_P, cam * .04 + t * .8); const x = Math.round(W * .64 - cam * .012), y = 34;
    g.globalCompositeOperation = 'lighter'; poeLuz(g, '#2c4a44', 96, x, y); g.globalCompositeOperation = 'source-over'; g.drawImage(LUA_P, x - 32, y - 32);
    faixa(g, W, MATA_P, cam * .18); g.globalAlpha = .7; faixa(g, W, NEVOA_P, cam * .25 + t * 4, 56); g.globalAlpha = 1; faixa(g, W, MEIO_P, cam * .45); g.globalAlpha = .5; faixa(g, W, NEVOA_P, cam * .55 + t * 7, 66); g.globalAlpha = 1;
    return [['#8aa890', 110, x, y]];
  },
  frenteAtores(g, W, cam, t) { // brilhos na água da beira e reflexo da lua
    const lx = Math.round(W * .64 - cam * .012);
    for (let i = 0; i < 34; i++) { const y = 158 + Math.floor(hash(i, 5) * 20), x = roda(Math.round(hash(i, 6) * 600 - cam), W + 20) - 10; if (Math.sin(t * 1.6 + i * 2.1) > .35) ret(g, '#3f7c74', x, y, 3 + (i % 5), 1); }
    for (let y = 158; y < 178; y += 2) ret(g, y % 4 ? '#a8bc90' : '#6c9480', Math.round(lx - 5 + Math.sin(t * 2 + y) * 4), y, 6 + (y % 5), 1);
  },
  particulas(g, W, cam, t) { // vaga-lumes
    for (const p of POEIRA) {
      const b = Math.sin(t * 1.3 + p.b * 40), x = Math.round(roda(p.x - cam * p.v + Math.sin(t * .8 + p.b * 9) * 16, W)), y = Math.round(40 + p.y * .75 + Math.sin(t * p.v * 2 + p.b * 30) * 9);
      if (b < .1) continue;
      if (p.b > .5) { g.globalCompositeOperation = 'lighter'; poeLuz(g, '#2c3a10', 8, x, y); g.globalCompositeOperation = 'source-over'; ret(g, b > .7 ? '#f4ffb0' : '#b8d84a', x, y, 1, 1); }
      else ret(g, '#5a8478', x, y, 1, 1);
    }
  },
};
