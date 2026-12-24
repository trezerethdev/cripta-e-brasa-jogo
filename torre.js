// Torre do Astrônomo: inimigos, módulos de cenário, fundo e adereços. Carrega depois de pantano.js (usa liso e lanterna).
Object.assign(M, {
  latao: ['#3a2212', '#7a4e22', '#c0883a', '#f6d888'], noite: ['#12112e', '#262860', '#444a9c', '#8a96dc'], cristal: ['#27337e', '#5070d0', '#9cc8ff', '#ffffff'],
  astro: ['#0c0b20', '#191840', '#2c2c66', '#4c5094'], brilho: ['#2a8ab0', '#5ad0ea', '#c0f6ff', '#ffffff'], marte: ['#4a1a1c', '#8c3428', '#d06a3c', '#f8b870'],
});
const anelT = (t, cx, cy, rx, ry, c, rot = 0, de = 0, ate = 360) => { const R = rot * Math.PI / 180; for (let a = de; a < ate; a += 60 / Math.max(rx, ry)) { const u = Math.cos(a * Math.PI / 180) * rx, v = Math.sin(a * Math.PI / 180) * ry; t.px(cx + u * Math.cos(R) - v * Math.sin(R), cy + u * Math.sin(R) + v * Math.cos(R), c); } };

// ---------- inimigos (olhando para a direita; o jogo espelha) ----------
Object.assign(DESENHO, {
  livro(t, pose) { // grimório que abre como uma boca
    const at = pose === 'ataque', hi = pose === 'hit', sk = pose === 'skill', k = pose.startsWith('anda') ? [0, -3, 0, 3][+pose[4]] : 0;
    const X = at ? 12 : hi ? -8 : 0, cy = -36 + (pose === 'idle1' ? 2 : 0) + k + (sk ? -7 : hi ? 5 : 0), ab = at ? 13 : sk ? 10 : hi ? 2 : 6;
    for (const [a, b, r] of [[-26, -8, 0], [-30, 6, 1], [-23, 14, 0]]) t.poli([[X + a, cy + b], [X + a + 6, cy + b - 2 + r * 3], [X + a + 7, cy + b + 4], [X + a + 1, cy + b + 6]], M.creme); // folhas soltas
    t.poli([[X - 15, cy + 2], [X - 11, cy - 1], [X + 15, cy + 4 + ab], [X + 18, cy + 9 + ab], [X - 11, cy + 9]], M.roxo); // capa de baixo
    t.poli([[X - 11, cy], [X + 14, cy + 1 + ab * .7], [X + 15, cy + 5 + ab], [X - 10, cy + 5]], M.creme);
    t.poli([[X - 9, cy - 2], [X + 11, cy - ab * .6], [X + 12, cy + 2 + ab * .7], [X - 8, cy + 2]], ['#16060f', '#2a0c18', '#4a1424', '#6a1c2c'], { semLinha: 1 });
    t.membro(X - 5, cy + 1, X + 13 + (at ? 8 : 0), cy + 3 + ab * .5, 2, 1.6, M.lingua);
    t.poli([[X - 11, cy - 5], [X + 15, cy - 6 - ab], [X + 14, cy - 1 - ab * .8], [X - 10, cy - 1]], M.creme);
    t.poli([[X - 15, cy - 2], [X - 13, cy - 9], [X + 14, cy - 13 - ab], [X + 18, cy - 7 - ab], [X - 11, cy - 4]], M.roxo); // capa de cima
    for (let i = 0; i < 5; i++) { const u = i / 4, x = X - 2 + u * 15; t.linha(x, cy - 1 - ab * (.35 + u * .5), x, cy + 1 - ab * (.35 + u * .5), '#ffffff'); t.linha(x + 1, cy + 1 + ab * (.3 + u * .45), x + 1, cy - 1 + ab * (.3 + u * .45), '#ffffff'); }
    t.membro(X - 14, cy - 7, X - 13, cy + 7, 2.4, 2.4, M.latao);
    for (const s of [-1, 1]) t.poli([[X + 12, cy + s * (9 + ab)], [X + 18, cy + s * (9 + ab) - (s < 0 ? 1 : 0)], [X + 17, cy + s * (6 + ab)]], M.latao, { semLinha: 1 });
    t.elip(X + 3, cy - 11 - ab * .6, 5.2, 4.8, M.osso); t.elip(X + 5, cy - 11 - ab * .6, 2.6, 3, M.olho, { semLinha: 1 }); t.linha(X + 6, cy - 13 - ab * .6, X + 6, cy - 9 - ab * .6, TINTA); t.linha(X - 2, cy - 15 - ab * .6, X + 7, cy - 14 - ab * .6, M.roxo[0], 2);
    t.linha(X - 12, cy + 8, X - 15, cy + 17 + k, M.rubro[2], 2); t.px(X - 15, cy + 19 + k, M.rubro[3]);
  },

  automato(t, pose) { // cavaleiro de corda: janela de vidro no peito e chave nas costas
    const b = corpo(pose), I = b.incl, Y = b.dy, sk = pose === 'skill', L = M.latao;
    t.membro(I - 12, -36 + Y, I - 22, -37 + Y, 1.4, 1.4, M.ferro); for (const d of [-5, 5]) { t.elip(I - 25, -37 + d + Y, 4, 4, L); t.elip(I - 25, -37 + d + Y, 1.6, 1.6, liso('#0b0910'), { semLinha: 1 }); }
    const [fx, fy] = M4(pose, [17, -21 + Y], [I + 8, -26], [16, -48], [8, -18]);
    t.membro(I + 8, -42 + Y, (I + 10 + fx) / 2 + 2, (-40 + fy) / 2 + 3, 3.4, 3, M.ferro); t.elip(fx, fy, 5, 5, L);
    for (const pe of [b.pt, b.pf]) { const s = pe === b.pf ? 1 : -1, x = pe[0] * .95; t.membro(s * 5, -20 + Y, x, -8 + pe[1], 3, 3, M.ferro); t.poli([[x - 5, pe[1] - 9], [x + 4, pe[1] - 9], [x + 9, pe[1] - 3], [x + 9, pe[1] + 1], [x - 5, pe[1] + 1]], L); }
    t.elip(I * .8, -32 + Y, 15, 14.5, L); t.linha(I * .8 - 14, -27 + Y, I * .8 + 14, -27 + Y, L[0]); t.linha(I * .8 - 12, -40 + Y, I * .8 + 12, -40 + Y, L[0]);
    for (const a of [-10, -5, 0, 5, 10]) t.px(I * .8 + a, -24 + Y, L[3]);
    t.elip(I + 5, -33 + Y, 6.4, 6.4, M.ferro); t.elip(I + 5, -33 + Y, 4.6, 4.6, sk ? M.chamaF : M.brilho, { semLinha: 1 }); t.linha(I + 5, -37 + Y, I + 5, -33 + Y, TINTA); t.linha(I + 5, -33 + Y, I + (sk ? 8 : 2), -31 + Y, TINTA); // relógio no peito
    if (sk) for (const [a, c, r] of [[-9, -56, 4], [-13, -63, 5], [-8, -70, 4]]) t.elip(I + a, c, r, r * .8, M.creme);
    t.membro(I - 8, -45 + Y, I - 9, -53 + Y, 2, 2.4, M.ferro); // chaminé
    const cx = I + 3 + b.cab, cy = -52 + Y;
    t.membro(cx - 5, cy + 5, cx + 5, cy + 5, 2, 2, M.ferro);
    t.poli([[cx - 8, cy + 4], [cx - 8, cy - 3], [cx - 4, cy - 9], [cx + 4, cy - 9], [cx + 8, cy - 3], [cx + 8, cy + 4]], L); t.linha(cx, cy - 13, cx, cy - 9, L[2]); t.elip(cx, cy - 14, 2, 2, M.marte);
    t.elip(cx + 5, cy - 2, 3.6, 3.6, M.ferro); t.elip(cx + 5.5, cy - 2, 2, 2, ['#b8371f', '#f2842a', '#ffd35a', '#fffbe0'], { semLinha: 1 });
    for (const a of [-4, -1, 2]) t.linha(cx + a, cy + 2, cx + a, cy + 3, L[0]);
    const [mx, my] = M4(pose, [-9, -18 + Y], [I + 27, -36], [-12, -62], [-20, -24]), ex = (I - 8 + mx) / 2 - 2, ey = (-41 + Y + my) / 2 + 4;
    t.membro(I - 8, -41 + Y, ex, ey, 4, 3.4, M.ferro); t.membro(ex, ey, mx, my, 3.4, 4, L); t.elip(mx, my, 6.6, 6.2, L); for (const a of [-3, 0, 3]) t.linha(mx + 3, my + a, mx + 5, my + a, L[0]);
    t.elip(I - 9, -42 + Y, 6.4, 5.6, L); t.px(I - 10, -43 + Y, '#ffffff');
  },

  prisma(t, pose) { // cristal vivo que protege os outros
    const at = pose === 'ataque', hi = pose === 'hit', sk = pose === 'skill', k = pose.startsWith('anda') ? [0, -2, 0, 2][+pose[4]] : 0;
    const X = at ? 9 : hi ? -7 : 0, cy = -38 + (pose === 'idle1' ? 2 : 0) + k + (sk ? -5 : 0), g = at || sk ? 2 : 0, C = M.cristal;
    anelT(t, X, cy, 22 + g, 7, M.latao[1], -18, 180, 360); anelT(t, X, cy - 1, 22 + g, 7, M.latao[2], -18, 180, 360);
    t.poli([[X, cy - 23 - g], [X + 12 + g, cy - 5], [X, cy + 21 + g], [X - 12 - g, cy - 5]], C);
    t.poli([[X, cy - 22 - g], [X + 4, cy - 3], [X, cy + 19 + g], [X - 5, cy - 3]], ['#5070d0', '#9cc8ff', '#d8f0ff', '#ffffff'], { semLinha: 1 });
    t.linha(X - 11, cy - 5, X - 5, cy - 3, '#ffffff'); t.linha(X - 5, cy - 3, X + 4, cy - 3, '#27337e'); t.linha(X + 4, cy - 3, X + 11, cy - 5, '#27337e');
    t.elip(X + 2, cy + 3, 4.6, 3.4, liso('#12112e'), { semLinha: 1 }); t.elip(X + 3, cy + 3, 2, 2.4, ['#f2a23a', '#ffd35a', '#fff0a0', '#ffffff'], { semLinha: 1 });
    anelT(t, X, cy, 22 + g, 7, M.latao[2], -18, 0, 180); anelT(t, X, cy - 1, 22 + g, 7, M.latao[3], -18, 0, 180);
    for (const [a, c, r] of [[-20, -14, 4], [19, 12, 4.6], [-16, 17, 3.4], [17, -18, 3]]) { const e = sk ? 1.2 : 1; t.poli([[X + a * e, cy + c * e - r * 1.5], [X + a * e + r * .7, cy + c * e], [X + a * e, cy + c * e + r * 1.5], [X + a * e - r * .7, cy + c * e]], C); }
    if (at) { t.membro(X + 14, cy + 2, X + 30, cy + 4, 2.4, 1, M.brilho); t.elip(X + 13, cy + 2, 4, 4, M.brilho); }
  },

  aprendiz(t, pose) { // máscara de lua e uma pilha de livros nas costas
    const b = corpo(pose), I = b.incl + 2, Y = b.dy + 3, o = pose === 'idle1' ? 1 : 0, sk = pose === 'skill', at = pose === 'ataque';
    for (const [a, c, w, m] of [[-19, -29, 15, M.rubro], [-18, -35, 13, M.verde], [-20, -41, 15, M.latao], [-18, -47, 12, M.roxo]]) { t.poli([[I + a, c + Y], [I + a + w, c + Y], [I + a + w, c + 6 + Y], [I + a, c + 6 + Y]], m); t.linha(I + a + 1, c + 4 + Y, I + a + w - 2, c + 4 + Y, M.creme[2]); }
    const [fx, fy] = M4(pose, [14, -27 + Y], [I + 17, -36], [15, -52], [6, -34]);
    braco(t, I + 4, -36 + Y, fx, fy, M.noite, M.morto, 3); t.membro(fx, fy + 8, fx, fy - 12, 1, 1, M.latao); // cetro de estrela
    const ex = fx, ey = fy - 16, r = sk || at ? 7 : 5; t.poli(Array.from({ length: 10 }, (_, i) => polar(ex, ey, -90 + i * 36, i % 2 ? r * .45 : r)), ['#f2a23a', '#ffd35a', '#fff0a0', '#ffffff']);
    t.poli([[I - 8, -41 + Y], [I + 6, -41 + Y], [I * .5 + 8, -24 + Y], [13, -2], [8, -5 + o], [3, 0], [-3, -4 - o], [-8, 0], [-13, -3], [I * .5 - 8, -24 + Y]], M.noite);
    t.poli([[I, -38 + Y], [I + 5, -38 + Y], [6, -4], [1, -6]], M.astro, { semLinha: 1 });
    for (const [a, c] of [[-6, -31], [-9, -18], [-5, -11], [9, -14], [-10, -7], [8, -27]]) { t.px(a + I * .5, c + Y, '#ffe9a0'); t.px(a + I * .5 + 1, c + Y, '#d29a38'); }
    t.linha(I * .5 - 8, -24 + Y, I * .5 + 8, -24 + Y, M.latao[2], 2);
    const cx = I + 4 + b.cab, cy = -48 + Y;
    t.poli([[cx - 10, cy + 9], [cx - 11, cy - 4], [cx - 5, cy - 12], [cx + 4, cy - 12], [cx + 8, cy - 5], [cx + 6, cy + 9]], M.noite);
    t.elip(cx + 2, cy, 8, 8.6, M.osso); t.elip(cx - 1, cy - 1, 4.4, 6.4, ['#766a64', '#a09680', '#b9ae92', '#d3caa6'], { semLinha: 1 });
    t.elip(cx + 2, cy - 1, 1.6, 2, liso('#0b0910'), { semLinha: 1 }); t.elip(cx + 7, cy - 1, 1.4, 2, liso('#0b0910'), { semLinha: 1 }); t.px(cx + 2, cy - 1, '#7ec8ff'); t.px(cx + 7, cy - 1, '#7ec8ff'); t.linha(cx + 3, cy + 5, cx + 6, cy + 5, '#3a3038'); t.px(cx + 2, cy + 4, '#3a3038');
    const [mx, my] = M4(pose, [-8, -20 + Y], [-10, -28], [-10, -44], [-16, -26]);
    braco(t, I - 5, -36 + Y, mx, my, M.noite, M.morto, 3.4);
  },

  astronomo(t, pose) { // chefe: manto de céu, cabeça de luneta e uma esfera armilar nas costas
    const b = corpo(pose), I = b.incl, Y = b.dy + (pose === 'idle1' ? 1 : 0), o = pose === 'idle1' ? 1 : 0, at = pose === 'ataque', sk = pose === 'skill', giro = { idle0: 0, idle1: 8, ataque: 30, skill: 45, hit: -20 }[pose] ?? 0;
    const hx = I - 7, hy = -56 + Y;
    for (const d of [0, 1]) { anelT(t, hx, hy, 29 + d, 29 + d, M.latao[2 + d]); anelT(t, hx, hy, 29, 9 + d, M.latao[1 + d], 35 + giro); anelT(t, hx, hy, 29, 9 + d, M.latao[1 + d], -40 + giro); }
    for (let k = 0; k < 12; k++) { const [a, c] = polar(hx, hy, k * 30 + giro, 29.5); t.elip(a, c, 1.8, 1.8, k % 3 ? M.latao : M.brilho, { semLinha: 1 }); }
    const [fx, fy] = M4(pose, [27, -34 + Y], [I + 27, -40], [24, -70], [12, -30]); // mão do planeta
    t.membro(I + 9, -55 + Y, (I + 9 + fx) / 2, (-55 + fy) / 2 + 6, 5.5, 6.5, M.astro); t.membro((I + 9 + fx) / 2, (-55 + fy) / 2 + 6, fx - 2, fy + 4, 6.5, 5, M.astro); t.elip(fx, fy + 3, 3, 2.6, M.morto);
    const r = sk ? 9 : 7; t.elip(fx + 1, fy - 7, r, r, M.marte); t.linha(fx - r + 2, fy - 8, fx + r - 1, fy - 6, M.marte[1]); anelT(t, fx + 1, fy - 7, r + 5, 3, M.latao[3], -18, 0, 180);
    t.poli([[I - 17, -60 + Y], [I - 4, -68 + Y], [I + 10, -62 + Y], [I + 16, -44 + Y], [17, -22], [25, -3 + o], [15, -8], [9, -1 - o], [-1, -7], [-9, 0], [-17, -6 + o], [-26, -2], [-20, -26]], M.noite);
    t.poli([[I, -58 + Y], [I + 10, -57 + Y], [12, -24], [15, -10], [8, -4], [1, -8], [-2, -26]], M.astro, { semLinha: 1 });
    for (const [a, c] of [[-12, -46], [-15, -30], [-18, -14], [-9, -20], [-12, -9], [-6, -36], [6, -14], [4, -34], [8, -44], [3, -22], [18, -9], [10, -28]]) { t.px(a + I * .6, c + Y, '#fff6d0'); if ((a + c) % 3 === 0) for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) t.px(a + I * .6 + p, c + Y + q, '#8a96dc'); }
    t.linha(6 + I * .6, -14 + Y, 3 + I * .6, -22 + Y, '#4c50a0'); t.linha(3 + I * .6, -22 + Y, 10 + I * .6, -28 + Y, '#4c50a0'); t.linha(10 + I * .6, -28 + Y, 4 + I * .6, -34 + Y, '#4c50a0'); // constelação
    t.linha(I * .5 - 17, -27 + Y, I * .5 + 16, -26 + Y, M.latao[1], 3); t.elip(I * .5 + 5, -25 + Y, 4, 4, M.lua); t.elip(I * .5 + 7, -26 + Y, 3, 3, M.astro, { semLinha: 1 });
    const cx = I + 7 + b.cab, cy = -67 + Y, d = sk ? -7 : at ? 3 : 0; // capuz e luneta
    t.poli([[cx - 1, cy + 5], [cx + 8, cy + 5], [cx + 7, cy + 18], [cx + 3, cy + 27 + o], [cx - 1, cy + 17]], M.osso);
    t.poli([[cx - 14, cy + 11], [cx - 15, cy - 3], [cx - 8, cy - 13], [cx + 3, cy - 14], [cx + 9, cy - 6], [cx + 8, cy + 7], [cx + 1, cy + 12]], M.noite); t.linha(cx + 3, cy - 14, cx + 9, cy - 6, M.latao[3]); t.linha(cx + 9, cy - 6, cx + 8, cy + 6, M.latao[2]);
    t.membro(cx + 2, cy, cx + 13, cy + d * .5, 4.4, 4.4, M.latao); t.membro(cx + 13, cy + d * .5, cx + 23, cy + d, 6, 6.4, M.latao); t.linha(cx + 12, cy - 6 + d * .5, cx + 12, cy + 6 + d * .5, M.latao[0]);
    t.elip(cx + 28, cy + d, 2.6, 5.6, at || sk ? ['#f2842a', '#ffd35a', '#fffbe0', '#ffffff'] : M.brilho);
    const [mx, my] = M4(pose, [-18, -28 + Y], [-16, -38], [-14, -74], [-26, -32]); // mão do compasso
    t.membro(I - 12, -55 + Y, (I - 12 + mx) / 2 - 3, (-55 + my) / 2 + 5, 7, 7, M.noite); t.membro((I - 12 + mx) / 2 - 3, (-55 + my) / 2 + 5, mx, my, 7.4, 5, M.noite); t.elip(mx, my + 1, 3.4, 3, M.morto);
    t.membro(mx, my, mx - 7, my + 21, 1.4, .7, M.latao); t.membro(mx, my, mx + 7, my + 21, 1.4, .7, M.latao); t.elip(mx, my - 1, 2.4, 2.4, M.latao);
    t.elip(I - 13, -58 + Y, 7.5, 6, M.latao); t.elip(I - 13, -58 + Y, 2.6, 2.6, M.brilho, { semLinha: 1 });
  },
});
ESPELHADOS.push('livro', 'automato', 'prisma', 'aprendiz', 'astronomo', 'automor', 'ultimahora');

// ---------- cenário ----------
const R_TORRE = rampa('#0a0916', '#141228', '#201d3e', '#322e58', '#484374', '#645f92', '#8a86b4', '#b4b2d0'), R_LATAO = rampa('#1c100c', '#3a2414', '#6a441e', '#a0702c', '#d4a046', '#f6d888');
const R_MARMA = rampa('#0b0a18', '#15142c', '#222046', '#343260', '#4c4a80', '#6c6aa0'), R_MARMB = rampa('#141024', '#2a2140', '#463a5c', '#685a7a', '#8e8098', '#b4a8b4');
const R_CEUT = rampa('#05061a', '#0a0c2c', '#121444', '#20205e', '#3a2e7a', '#5e4494', '#9064a8', '#d09ac0'), R_NUVEM = rampa('#14153a', '#20224e', '#34346c', '#504c8c', '#786cac', '#a894c4');
const R_MOGNO = rampa('#120a0c', '#241418', '#3e2420', '#5c382a', '#80543a', '#a87a50');
// anel de latão desenhado direto no canvas
const anelG = (g, cx, cy, rx, ry, c, rot = 0, esp = 1) => { const R = rot * Math.PI / 180; for (let a = 0; a < 6.283; a += .7 / Math.max(rx, ry)) { const u = Math.cos(a) * rx, v = Math.sin(a) * ry; ret(g, c, Math.round(cx + u * Math.cos(R) - v * Math.sin(R)), Math.round(cy + u * Math.sin(R) + v * Math.cos(R)), esp, esp); } };
const traco = (g, x1, y1, x2, y2, c, e = 1) => { const n = Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))) || 1; for (let i = 0; i <= n; i++) ret(g, c, Math.round(x1 + (x2 - x1) * i / n), Math.round(y1 + (y2 - y1) * i / n), e, e); };

function paredeTorre(s, W = MOD, fura) {
  const c = pinta(W, ALT, (x, y) => {
    if (y >= CHAO || (fura && fura(x, y))) return null;
    const luz = .58 + .42 * Math.min(1, y / 55);
    if (y >= 10 && y < 17) return [R_LATAO, (.52 + (x % 10 === 0 ? -.3 : 0) + (y === 10 ? .3 : y === 16 ? -.35 : 0) + (Math.abs((x % 20) - 5) + Math.abs(y - 13) < 2 ? .3 : 0)) * luz]; // friso
    if (y >= CHAO - 17) { const a = x % 25, b = y - CHAO + 17; return b < 2 ? [R_LATAO, b ? .3 : .75] : [R_MOGNO, a < 2 ? .7 - a * .3 : a > 22 ? .2 : b === 4 || b === 14 ? .2 : .44 + (ruido(x / 2, y / 8, s) - .5) * .25]; } // lambri
    const bl = blocos(x, y, s, 15); return [R_TORRE, bl < 0 ? .1 : bl * luz];
  });
  const fil = [0, 5, 13, 25, 42, 64, 120], larg = [20, 25, 25, 50, 50, 100];
  return pinta(W, ALT, (x, y) => { // mármore xadrez
    if (y < CHAO) return null;
    const p = y - CHAO, f = fil.findIndex((v, i) => p >= v && p < fil[i + 1]), l = larg[f], X = x + (f % 2) * l / 2, k = Math.floor(X / l), xx = X - k * l;
    let v = .5 + (ruido(x / 14 + y / 5, y / 4, s + 3) - .5) * .4 - Math.abs(p - 18) * .007;
    if (Math.abs(ruido(x / 12, y / 5, s + 8) - .5) < .012) v += .16; // veio
    if (p - fil[f] < 1 || xx < 1) return [R_LATAO, .34 - p * .003];
    if (p < 4) v *= .5;
    return [(k + f) & 1 ? R_MARMA : R_MARMB, v];
  }, c);
}
function livros(g, x, y, w, h, s) { // prateleira cheia, com falhas e livros tombados
  const C = [['#5a1c28', '#9c3838'], ['#1c3a4a', '#3a7284'], ['#2a4428', '#587a40'], ['#4a3414', '#a07830'], ['#34204e', '#6a4690'], ['#6a5a48', '#b4a080']];
  ret(g, '#08060e', x, y - h, w, h);
  for (let a = x + 1, i = 0; a < x + w - 3; i++) {
    const l = 2 + Math.floor(hash(i, s) * 4), q = hash(i, s, 2), al = Math.round(h * (.6 + hash(i, s, 3) * .35)), [e, c] = C[Math.floor(hash(i, s, 4) * 6)];
    if (q < .1) { a += 4; continue; }
    ret(g, e, a, y - al, l, al); ret(g, c, a, y - al, Math.max(1, l - 1), al); if (l > 2) { ret(g, '#d4a046', a, y - al + 2, l - 1, 1); ret(g, e, a, y - 3, l - 1, 1); } a += l + (q > .9 ? 1 : 0);
  }
  ret(g, '#5c382a', x - 1, y, w + 2, 2); ret(g, '#a87a50', x - 1, y, w + 2, 1); ret(g, '#120a0c', x - 1, y + 2, w + 2, 1);
}
function globo(g, x, y, r) { // globo celeste no pé de latão
  pintado(g, r * 2 + 12, r * 2 + 26, x - r - 6, y - r * 2 - 20, t => {
    const c = r + 6, m = r + 4; t.membro(c, m + r, c, m + r + 14, 1.6, 1.6, M.latao); t.poli([[c - 8, m + r + 18], [c - 3, m + r + 13], [c + 3, m + r + 13], [c + 8, m + r + 18]], M.latao);
    t.elip(c, m, r, r, M.noite); anelT(t, c, m, r + 2, r + 2, M.latao[2], 0, -60, 130); anelT(t, c, m, r, r * .3, M.latao[1], -20);
    for (let i = 0; i < 9; i++) { const [a, b] = polar(c, m, hash(i, r) * 360, hash(i, r, 2) * (r - 3)); t.px(a, b, '#ffe9a0'); }
  });
}
function cortina(g, x, y, h, d) { // veludo com estrelas, preso por um cordão
  for (let j = 0; j < h; j++) { const w = Math.round(17 - Math.sin(Math.min(1, j / (h * .72)) * Math.PI * .5) * 10 + Math.max(0, j - h * .72) * .5); for (let i = 0; i < w; i++) ret(g, ['#19143a', '#262058', '#3a3280', '#262058'][(i + (j >> 4)) % 4], d > 0 ? x + i : x - i, y + j, 1, 1); if (j % 9 === 4) ret(g, '#ffe9a0', x + d * (3 + (j % 4)), y + j, 1, 1); }
  ret(g, '#d4a046', d > 0 ? x : x - 8, Math.round(y + h * .7), 9, 2);
}

const MODULOS_T = {
  janela(s) {
    const L = [], f = (x, y) => dentroArco(x, y, 100, 34, 18) && y < 84, c = paredeTorre(s, MOD, f), g = c.getContext('2d');
    pinta(MOD, ALT, (x, y) => dentroArco(x, y, 100, 38, 12) && y < 88 && !f(x, y) ? [R_LATAO, .5 + (x < 100 ? .12 : -.12) + (y > 85 ? .2 : 0)] : f(x, y) && (Math.abs(x - 100) < 1 || Math.abs(Math.abs(x - 100) - 17) < .6 || y === 50 || Math.abs(Math.hypot(x - 100, y - 50) - 12) < .7) ? [R_LATAO, .3] : null, c);
    cortina(g, 58, 16, 78, 1); cortina(g, 142, 16, 78, -1); L.push({ x: 106, y: 40, t: 'lua' });
    lanterna(g, L, 28, 44, 26); globo(g, 172, CHAO + 6, 11); for (const [x, h] of [[18, 7], [24, 4]]) vela(g, L, x, CHAO + 4, h);
    return { c, L };
  },
  estante(s) {
    const L = [], c = paredeTorre(s), g = c.getContext('2d');
    for (const [x, w] of [[14, 76], [104, 82]]) {
      ret(g, TINTA, x - 5, 20, w + 10, 88); ret(g, '#3e2420', x - 4, 21, w + 8, 86); ret(g, '#80543a', x - 4, 21, 2, 86); ret(g, '#a87a50', x - 6, 19, w + 12, 3); ret(g, '#5c382a', x - 6, 22, w + 12, 1);
      for (let k = 0; k < 4; k++) livros(g, x, 41 + k * 20, w, 17, s + k * 7 + x);
    }
    ret(g, '#08060e', 120, 45, 26, 16); caveira(g, 124, 54, 0); for (const [x, h] of [[136, 5], [141, 8]]) vela(g, L, x, 61, h);
    ret(g, '#08060e', 30, 65, 22, 16); pintado(g, 14, 16, 34, 64, t => { t.elip(6, 9, 5, 5, LIQ.verde); t.linha(5, 1, 7, 1, '#cfe6ea', 3); }); L.push({ x: 41, y: 74, t: 'cogu', cor: '#3a9a50', r: 30 });
    for (const x of [66, 80]) { traco(g, x, 22, x + 8, CHAO + 10, '#120a0c', 3); traco(g, x + 1, 22, x + 9, CHAO + 10, '#a0702c', 1); } for (let k = 0; k < 9; k++) ret(g, '#6a441e', 68 + k, 30 + k * 10, 14, 2); // escada de biblioteca
    for (let i = 0; i < 5; i++) ret(g, ['#9c3838', '#3a7284', '#a07830', '#6a4690', '#587a40'][i], 150 + (i % 2) * 2, CHAO + 8 - i * 4, 18 - i, 3); // pilha no chão
    lanterna(g, L, 96, 34, 18); return { c, L };
  },
  telescopio(s) {
    const L = [], f = (x, y) => ((x - 112) / 62) ** 2 + ((y - 58) / 38) ** 2 < 1, c = paredeTorre(s, MOD, f), g = c.getContext('2d');
    for (const [a, b, k] of [[62, 38, '#6a441e'], [63, 39, '#d4a046'], [64, 40, '#a0702c'], [65, 41, '#3a2414']]) anelG(g, 112, 58, a, b, k, 0, 2); for (const x of [81, 112, 143]) for (let y = 20; y < 96; y++) if (f(x, y)) ret(g, '#3a2414', x, y, 2, 1);
    L.push({ x: 120, y: 50, t: 'lua' });
    pintado(g, 128, 100, 30, 20, t => { // telescópio
      for (const x of [34, 52, 70]) t.membro(52, 52, x, 94, 1.8, 1.4, M.mogno || M.madeira); t.elip(52, 54, 6, 6, M.latao);
      t.membro(22, 70, 58, 46, 5, 6.5, M.latao); t.membro(58, 46, 94, 22, 8, 9.5, M.latao); t.membro(91, 24, 99, 19, 11, 11, M.latao); t.membro(17, 73, 22, 70, 3, 3.4, M.ferro);
      for (const [x, y] of [[40, 58], [72, 37], [84, 29]]) t.linha(x - 4, y - 7, x + 4, y + 7, M.latao[0]); t.elip(103, 16, 3.4, 8, M.brilho); t.membro(44, 44, 64, 30, 1.6, 1.6, M.latao);
    });
    for (const [x, h] of [[24, 8], [30, 5]]) vela(g, L, x, CHAO + 3, h); pintado(g, 34, 14, 148, CHAO - 2, t => { t.poli([[1, 3], [30, 1], [32, 10], [3, 12]], M.creme); t.linha(6, 5, 26, 4, M.noite[1]); t.linha(7, 8, 22, 7, M.noite[1]); }); // mapa caído
    return { c, L };
  },
  planetario(s) {
    const L = [], c = paredeTorre(s), g = c.getContext('2d'); coluna(g, -8, 18); coluna(g, 184, 18);
    pinta(MOD, ALT, (x, y) => { const r = Math.hypot(x - 100, (y - 54) * 1.1); return r > 45 || y >= CHAO - 17 || y < 17 ? null : r > 42 ? [R_LATAO, .5 + (x < 100 ? .2 : -.1)] : hash(x, y, s) > .985 ? [R_CEUT, .95] : [R_CEUT, .16 + (ruido(x / 16, y / 12, s) - .5) * .3 + (1 - r / 45) * .18]; }, c); // nicho de céu pintado
    ret(g, '#3a2414', 99, 0, 3, 46); ret(g, '#d4a046', 100, 0, 1, 46);
    for (const [r, k, e] of [[18, '#d4a046', .34], [31, '#a0702c', .34], [46, '#d4a046', .34], [64, '#a0702c', .32]]) { anelG(g, 100, 55, r, r * e, '#1c100c'); anelG(g, 100, 54, r, r * e, k); }
    pintado(g, 22, 22, 89, 43, t => { t.elip(11, 11, 8, 8, ['#e88a2a', '#ffd060', '#fff0a0', '#ffffff']); }); L.push({ x: 100, y: 54, t: 'janela' });
    for (const [a, b, r, m] of [[84, 57, 3, M.aco], [128, 48, 5, M.azul], [64, 64, 6, M.marte], [152, 67, 8, M.creme], [44, 45, 4, M.verde]]) pintado(g, r * 2 + 12, r * 2 + 4, a - r - 6, b - r - 2, t => { t.elip(r + 6, r + 2, r, r, m); if (r > 7) anelT(t, r + 6, r + 2, r + 4, 2.6, M.latao[3], -14, 0, 180); });
    for (const x of [22, 170]) tocha(g, L, x, 50); globo(g, 34, CHAO + 8, 8); return { c, L };
  },
  mapa(s) {
    const L = [], c = paredeTorre(s), g = c.getContext('2d');
    ret(g, '#1c100c', 36, 20, 128, 5); ret(g, '#d4a046', 34, 20, 132, 2); for (const x of [33, 164]) ret(g, '#f6d888', x, 19, 4, 5);
    pinta(MOD, ALT, (x, y) => { const b = 84 + Math.sin(x / 7) * 2; if (x < 42 || x > 158 || y < 24 || y > b) return null; return x < 45 || x > 155 || y > b - 3 ? [R_LATAO, .55] : [R_CEUT, .3 + Math.sin(x / 5) * .06 + (ruido(x / 6, y / 12, s) - .5) * .16]; }, c);
    anelG(g, 100, 52, 25, 25, '#6a441e'); anelG(g, 100, 52, 21, 21, '#a0702c'); for (let k = 0; k < 12; k++) { const [a, b] = polar(100, 52, k * 30, 21), [e, f] = polar(100, 52, k * 30, 25); traco(g, a, b, e, f, '#a0702c'); }
    for (const P of [[[54, 34], [62, 42], [58, 54], [70, 60], [66, 72]], [[128, 32], [140, 38], [148, 34], [142, 50], [134, 60], [146, 70]], [[88, 46], [96, 40], [106, 44], [112, 56], [102, 64], [90, 60], [88, 46]]]) P.forEach(([x, y], i) => { if (i) traco(g, ...P[i - 1], x, y, '#8a96dc'); }, 0) || P.forEach(([x, y]) => { ret(g, '#fff6d0', x - 1, y, 3, 1); ret(g, '#fff6d0', x, y - 1, 1, 3); });
    ret(g, TINTA, 61, CHAO - 17, 82, 7); ret(g, '#5c382a', 62, CHAO - 16, 80, 5); ret(g, '#a87a50', 62, CHAO - 16, 80, 1); for (const x of [66, 132]) { ret(g, TINTA, x - 1, CHAO - 11, 8, 22); ret(g, '#3e2420', x, CHAO - 11, 6, 20); ret(g, '#80543a', x + 5, CHAO - 11, 1, 20); } // mesa
    pintado(g, 30, 10, 70, CHAO - 23, t => { t.poli([[0, 6], [4, 1], [26, 1], [28, 6]], M.creme); t.linha(7, 3, 20, 3, M.couro[2]); }); for (let i = 0; i < 3; i++) ret(g, ['#9c3838', '#3a7284', '#a07830'][i], 108 + i, CHAO - 20 - i * 4, 15, 3); for (const [x, h] of [[100, 7], [128, 9], [133, 5]]) vela(g, L, x, CHAO - 17, h);
    for (const x of [18, 178]) tocha(g, L, x, 48); return { c, L };
  },
  relogio(s) {
    const L = [], c = paredeTorre(s), g = c.getContext('2d'), engre = (x, y, r, n, k) => { for (let i = 0; i < n; i++) { const [a, b] = polar(x, y, i * 360 / n, r + 1); ret(g, TINTA, Math.round(a) - 3, Math.round(b) - 3, 7, 7); } for (let i = 0; i < n; i++) { const [a, b] = polar(x, y, i * 360 / n, r + 1); ret(g, k[1], Math.round(a) - 2, Math.round(b) - 2, 5, 5); } pintado(g, r * 2 + 4, r * 2 + 4, x - r - 2, y - r - 2, t => { t.elip(r + 2, r + 2, r, r, k); t.elip(r + 2, r + 2, r * .62, r * .62, M.astro); t.membro(4, r + 2, r * 2, r + 2, 1.4, 1.4, k); t.membro(r + 2, 4, r + 2, r * 2, 1.4, 1.4, k); t.elip(r + 2, r + 2, 3, 3, M.ferro); }); };
    engre(46, 70, 20, 14, M.latao); engre(158, 40, 17, 12, M.ferro); engre(154, 78, 13, 10, M.latao);
    pinta(MOD, ALT, (x, y) => { const r = Math.hypot(x - 100, y - 54); return r > 37 ? null : r > 32 ? [R_LATAO, .5 + (100 - x + 54 - y) / 120] : r > 31 ? [R_LATAO, .05] : [rampa('#a86a24', '#e0a848', '#f8d888', '#fff6d0'), .85 - r / 70 + (ruido(x / 5, y / 5, s) - .5) * .16]; }, c);
    for (let k = 0; k < 12; k++) { const [a, b] = polar(100, 54, k * 30, 27); ret(g, '#3a2414', Math.round(a) - 1, Math.round(b) - 1, k % 3 ? 2 : 3, k % 3 ? 2 : 3); }
    traco(g, 100, 54, 100, 34, '#12112e', 2); traco(g, 100, 54, 113, 46, '#12112e', 2); ret(g, '#9c3838', 98, 52, 5, 5); L.push({ x: 100, y: 54, t: 'janela' });
    for (const [x, n] of [[84, 10], [114, 17]]) { ret(g, '#6a441e', x, 90, 1, n); pintado(g, 9, 14, x - 4, 88 + n, t => { t.poli([[1, 1], [7, 1], [7, 9], [4, 12], [1, 9]], M.latao); }); }
    for (const [x, h] of [[20, 6], [26, 9], [178, 6]]) vela(g, L, x, CHAO + 4, h); return { c, L };
  },
  // observatório no topo: cúpula aberta, telescópio gigante e o zodíaco no chão
  chefe(s) {
    const W = 460, L = [], lado = x => x < 46 || x > 414, beira = x => x < 46 ? 46 - x : x - 414;
    const c = paredeTorre(s, W, (x, y) => !lado(x) ? y < CHAO - 18 : y < 60 && beira(x) < (60 - y) * .22 + (ruido(y / 4, x > 200 ? 1 : 2, s) - .5) * 8), g = c.getContext('2d');
    for (let k = 0; k < 5; k++) for (let a = 0; a <= 1; a += .004) { const x = 46 + 368 * (k % 2 ? 1 - a : a), y = 92 - Math.sin(a * Math.PI * .5) * (120 + k * 8); if (k < 2 && y > -2 && a < .62) { ret(g, '#1c100c', Math.round(x) - 1, Math.round(y) - 1, 6, 5); ret(g, '#a0702c', Math.round(x), Math.round(y), 4, 3); ret(g, '#f6d888', Math.round(x), Math.round(y), 4, 1); } } // costelas da cúpula
    ret(g, '#08070e', 46, CHAO - 19, 368, 19); for (let x = 50; x < 412; x += 11) pintado(g, 10, 18, x, CHAO - 17, t => { t.poli([[3, 0], [6, 0], [8, 8], [6, 14], [7, 16], [2, 16], [3, 14], [1, 8]], P_CLARA); }); ret(g, '#1c100c', 44, CHAO - 23, 372, 6); ret(g, '#a0702c', 44, CHAO - 22, 372, 4); ret(g, '#f6d888', 44, CHAO - 22, 372, 1); ret(g, '#484374', 46, CHAO - 2, 368, 3); // balaustrada
    pintado(g, 190, 124, 40, -12, t => { // telescópio gigante
      t.poli([[56, 78], [84, 78], [96, 120], [44, 120]], M.ferro); t.elip(70, 80, 15, 15, M.latao); t.elip(70, 80, 8, 8, M.ferro); for (let k = 0; k < 8; k++) t.elip(...polar(70, 80, k * 45, 11.5), 1.4, 1.4, M.ouro, { semLinha: 1 });
      t.membro(22, 106, 62, 84, 7, 9, M.latao); t.membro(62, 84, 118, 50, 12, 14, M.latao); t.membro(118, 50, 164, 22, 16, 18, M.latao); t.membro(162, 23, 170, 18, 20, 20, M.latao); t.membro(12, 111, 22, 106, 4, 5, M.ferro);
      for (const [x, y, r] of [[64, 83, 12], [90, 67, 13], [118, 50, 16], [142, 35, 17]]) t.linha(x - r * .52, y - r * .86, x + r * .52, y + r * .86, M.latao[0], 2); t.elip(176, 14, 7, 17, M.brilho); t.membro(84, 48, 120, 26, 2.6, 2.6, M.latao);
    });
    L.push({ x: 216, y: 12, t: 'cogu', cor: '#4a90c8', r: 60 });
    for (const [r, k] of [[112, '#a0702c'], [104, '#6a441e'], [70, '#a0702c']]) { anelG(g, 268, 134, r, r * .17, '#1c100c', 0, 2); anelG(g, 268, 133, r, r * .17, k, 0, r > 110 ? 2 : 1); } for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; traco(g, 268 + Math.cos(a) * 70, 133 + Math.sin(a) * 12, 268 + Math.cos(a) * 104, 133 + Math.sin(a) * 17.6, '#a0702c'); ret(g, '#f6d888', Math.round(268 + Math.cos(a + .26) * 87) - 1, Math.round(133 + Math.sin(a + .26) * 15), 3, 2); }
    globo(g, 388, CHAO + 8, 15); livros(g, 418, 60, 38, 17, s); livros(g, 418, 80, 38, 17, s + 3); for (const [x, h] of [[226, 6], [232, 10], [344, 9], [350, 6], [356, 8], [60, 8]]) vela(g, L, x, CHAO + 3, h); tocha(g, L, 26, 52); tocha(g, L, 434, 28);
    return { c, L, w: W };
  },
};

// Adereços dos eventos
function luneta(g, x, y) {
  pintado(g, 84, 70, x - 40, y - 66, t => {
    for (const a of [26, 38, 52]) t.membro(38, 36, a, 66, 1.7, 1.3, M.madeira); t.elip(38, 37, 5, 5, M.latao);
    t.membro(12, 48, 40, 33, 4, 5, M.latao); t.membro(40, 33, 66, 18, 6.4, 7.4, M.latao); t.membro(64, 19, 69, 16, 9, 9, M.latao); t.elip(73, 14, 3, 6.6, M.brilho); t.linha(30, 33, 35, 42, M.latao[0]); t.linha(50, 21, 56, 32, M.latao[0]);
  });
  g.globalCompositeOperation = 'lighter'; poeLuz(g, '#1c4a78', 24, x + 33, y - 52); g.globalCompositeOperation = 'source-over';
}
function pulpito(g, x, y) { // livro aberto num púlpito, com a página da conta solta por cima
  pintado(g, 50, 60, x - 25, y - 56, t => {
    t.poli([[12, 58], [38, 58], [34, 51], [16, 51]], M.madeira); t.membro(25, 26, 25, 52, 4, 5, M.madeira); t.poli([[4, 24], [46, 24], [42, 31], [8, 31]], M.madeira);
    t.poli([[5, 15], [25, 20], [25, 26], [5, 22]], M.creme); t.poli([[45, 15], [25, 20], [25, 26], [45, 22]], M.creme); t.linha(25, 19, 25, 26, M.creme[0]); for (const k of [0, 3]) { t.linha(9, 18 + k, 21, 20 + k, M.creme[1]); t.linha(29, 20 + k, 41, 18 + k, M.creme[1]); }
    t.poli([[19, 2], [32, 4], [30, 15], [17, 13]], M.creme); t.linha(21, 6, 29, 7, M.rubro[2]); t.linha(20, 9, 28, 10, M.creme[1]);
  });
}
function relogioParado(g, x, y, t) {
  pintado(g, 44, 84, x - 22, y - 80, q => {
    q.poli([[4, 82], [40, 82], [37, 74], [7, 74]], M.madeira); q.poli([[9, 30], [35, 30], [35, 75], [9, 75]], M.madeira); q.poli([[4, 30], [4, 12], [22, 1], [40, 12], [40, 30]], M.madeira);
    q.poli([[13, 35], [31, 35], [31, 70], [13, 70]], liso('#0b0910')); q.elip(22, 18, 11, 11, M.latao); q.elip(22, 18, 8.6, 8.6, M.creme, { semLinha: 1 }); q.linha(22, 18, 22, 11, TINTA); q.linha(22, 18, 27, 20, TINTA); q.elip(22, 1, 2.6, 2.6, M.latao);
  });
  const a = Math.round(Math.sin(t * .6) * 1.5); ret(g, '#a0702c', x, y - 44, 1, 24); ret(g, TINTA, x - 4 + a, y - 22, 9, 9); ret(g, '#d4a046', x - 3 + a, y - 21, 7, 7); ret(g, '#f6d888', x - 2 + a, y - 20, 2, 2); // pêndulo quase parado
}

let CEU_T, PLANETA_T, NUV1_T, NUV2_T, NEVOA_T, FRENTE_T;
TEMAS.torre = {
  ordem: ['estante', 'janela', 'mapa', 'estante', 'telescopio', 'planetario', 'estante', 'janela', 'relogio', 'mapa', 'estante', 'telescopio', 'planetario', 'janela', 'relogio', 'estante'],
  modulos: MODULOS_T, luz: ['#7c7cae', '#8a8cc0'], party: '#c88848',
  get nevoa() { return NEVOA_T; }, get frente() { return FRENTE_T; },
  monta() {
    if (CEU_T) return;
    CEU_T = pinta(512, 118, (x, y) => {
      const e = hash(x, y, 61), n = ruido(x / 64 + y / 60, y / 30, 62, 8) * .6 + ruido(x / 16, y / 12, 63, 32) * .4, via = Math.max(0, 1 - Math.abs(y - 46 - Math.sin(x / 512 * 6.283) * 22) / 34);
      if (e > .993 - via * .012) return [R_CEUT, .7 + e * 20 % .3];
      return [R_CEUT, .1 + (y / 118) ** 2 * .3 + via * (n - .25) * .95];
    });
    const g0 = CEU_T.getContext('2d'); for (let i = 0; i < 16; i++) { const x = 8 + Math.floor(hash(i, 64) * 496), y = 6 + Math.floor(hash(i, 65) * 70), k = i % 3 ? '#c8d8ff' : '#ffe9c0'; ret(g0, k, x - 2, y, 5, 1); ret(g0, k, x, y - 2, 1, 5); ret(g0, '#ffffff', x, y, 1, 1); }
    PLANETA_T = novoCanvas(112, 64); const gp = PLANETA_T.getContext('2d'), aro = frente => { for (const [r, k] of [[50, '#8a76b0'], [47, '#d8b088'], [44, '#a07898'], [40, '#e8cca0']]) for (let a = 0; a < 6.283; a += .012) if ((Math.sin(a) > 0) === frente) { const u = Math.cos(a) * r, v = Math.sin(a) * r * .2; ret(gp, k, Math.round(56 + u * .97 + v * .24), Math.round(32 - u * .24 + v * .97), 1, 1); } };
    aro(false); pinta(112, 64, (x, y) => { const a = x - 56, b = y - 32, r = Math.hypot(a, b); return r > 25 ? null : [rampa('#2a1c48', '#54306a', '#944e80', '#d4808c', '#f4b8a0', '#fff0d8'), .62 - (a * .5 + b * .7) / 50 - (r / 25) ** 5 * .12 + Math.sin(b / 2.6 + a / 14) * .09]; }, PLANETA_T); aro(true);
    const nuv = (s, base, amp, v) => pinta(640, 64, (x, y) => { const h = base - ruido(x / 40, 0, s, 16) * amp - ruido(x / 10, 1, s, 64) * amp * .4; return y < h ? null : [R_NUVEM, v + (y < h + 3 ? .3 : y < h + 7 ? .14 : 0) - (y - h) * .005 + (ruido(x / 20, y / 7, s + 1, 32) - .5) * .2]; });
    NUV1_T = nuv(66, 34, 24, .42); NUV2_T = nuv(67, 44, 30, .22);
    NEVOA_T = fazNevoa([150, 140, 210]);
    FRENTE_T = pinta(640, ALT, (x, y) => y > 176 ? [R_TORRE, .04] : null); const g = FRENTE_T.getContext('2d'), k = '#07060f', b = '#17132c';
    for (const [x, n] of [[70, 7], [410, 5]]) for (let i = 0; i < n; i++) { const w = 34 - i * 2, d = Math.round((hash(i, x) - .5) * 7); ret(g, k, x + d, 172 - i * 6, w, 6); ret(g, b, x + d + 2, 172 - i * 6, w - 5, 1); } // pilhas de livros
    for (let a = 0; a < 6.283; a += .02) for (const r of [17, 18]) ret(g, k, Math.round(250 + Math.cos(a) * r), Math.round(148 + Math.sin(a) * r), 2, 2); anelG(g, 250, 148, 17, 5, k, 28, 2); anelG(g, 250, 148, 17, 5, k, -34, 2); ret(g, k, 248, 166, 5, 14); // esfera armilar
  },
  fundo(g, W, cam, t, chefe) {
    faixa(g, W, CEU_T, cam * .05 + t * .6);
    const x = Math.round(W * (chefe ? .8 : .6) - cam * .006 % 60), y = chefe ? 30 : 46; g.globalCompositeOperation = 'lighter'; poeLuz(g, '#3c2a58', 70, x, y); g.globalCompositeOperation = 'source-over'; g.drawImage(PLANETA_T, x - 56, y - 32);
    for (let i = 0; i < (chefe ? 4 : 2); i++) { const c = (t * .28 + i * .37) % 1.6; if (c < .22) { const p = c / .22, a = roda(i * 137 + Math.floor(t * .28 + i * .37) * 91, W), b = 6 + i * 11; for (let k = 0; k < 16; k++) ret(g, k < 3 ? '#ffffff' : k < 8 ? '#ffe9a0' : '#8a76c0', Math.round(a - p * 90 + k * 2), Math.round(b + p * 42 - k), k < 3 ? 2 : 1, 1); } } // estrelas cadentes
    faixa(g, W, NUV1_T, cam * .16 + t * 3, 52); faixa(g, W, NUV2_T, cam * .3 + t * 6, 58);
    return [['#8a78b8', chefe ? 120 : 60, x, y]];
  },
  frenteAtores() {},
  particulas(g, W, cam, t) { // pó de estrela subindo e páginas soltas
    POEIRA.forEach((p, i) => {
      const x = Math.round(roda(p.x - cam * p.v + Math.sin(t * p.v + p.b * 9) * 10, W)), y = Math.round(roda(p.y - t * p.v * 6, 140));
      if (i % 15 === 0) { const f = Math.sin(t * 2 + i); ret(g, '#8f8298', x, y, 5, 1 + Math.round(Math.abs(f) * 3)); ret(g, '#d3c8c0', x, y, 4, Math.round(Math.abs(f) * 3)); } else if (Math.sin(t * 1.7 + p.b * 30) > -.1) ret(g, p.b > .5 ? '#ffe0a0' : '#90a8f0', x, y, 1, 1);
    });
  },
};
