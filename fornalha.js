// Fornalha do Rei: inimigos, módulos de cenário, fundo e adereços. Carrega depois de torre.js (usa liso, anelG e traco).
Object.assign(M, {
  brasa: ['#8f2416', '#e2611c', '#ffb83a', '#fff3b0'], carvao: ['#0e0b10', '#231d26', '#3e353f', '#665860'], basalto: ['#17141c', '#302b37', '#4f4753', '#7e727a'],
  cobre: ['#331410', '#74341e', '#b8643a', '#f0a878'], escama: ['#3a1018', '#7c2420', '#c44a26', '#f49048'], chapa: ['#1c1a26', '#3c3d4c', '#6a6e80', '#b4bac8'],
});
// língua de fogo desenhada na peça (x, y = base)
const fogoT = (t, x, y, l, h, o = 0) => { t.poli([[x - l, y], [x - l * .8, y - h * .45], [x - l * .2 + o, y - h], [x + l * .3, y - h * .5], [x + l * .7 + o, y - h * .72], [x + l, y]], ['#b8371f', '#e2611c', '#ff9a30', '#ffd35a'], { semLinha: 1 }); t.elip(x, y - h * .16, l * .5, h * .2, ['#ffb83a', '#ffd860', '#fff3b0', '#ffffff'], { semLinha: 1 }); };

// ---------- inimigos (olhando para a direita; o jogo espelha) ----------
Object.assign(DESENHO, {
  salamandra(t, pose) {
    const at = pose === 'ataque', hi = pose === 'hit', sk = pose === 'skill', o = pose === 'idle1' ? 1 : 0, p = pose.startsWith('anda') ? [4, 1, -4, -1][+pose[4]] : 0;
    const X = at ? 8 : hi ? -5 : 0, Y = o + (hi ? 3 : 0), S = M.escama;
    t.membro(X - 13, -15 + Y, X - 23, -8, 5.6, 4, S); t.membro(X - 23, -8, X - 29, -17 - o, 4, 2.4, S); t.membro(X - 29, -17 - o, X - 23, -26 - o, 2.4, 1.2, S); fogoT(t, X - 23, -25 - o, 4, 11, o);
    for (const [a, b, f] of [[-9, -3, -1], [9, 2, 1]]) { t.membro(X + a, -12 + Y, X + a + b - p * f + 3, -2, 3.4, 2.4, ['#26101a', '#541c1e', '#8c3222', '#b8542c']); }
    for (let k = 0; k < 5; k++) fogoT(t, X - 15 + k * 6, -23 + Y - Math.sin(k / 4 * 3.1) * 4, 4, (sk ? 15 : 9) + (k % 2) * 3, k % 2 ? 1 : -1);
    t.elip(X - 1, -17 + Y, 17, 9.5, S); t.poli([[X - 13, -10 + Y], [X + 11, -10 + Y], [X + 7, -6 + Y], [X - 9, -6 + Y]], M.brasa, { semLinha: 1 });
    for (const [a, b] of [[-11, -19], [-5, -21], [1, -20], [-8, -15], [4, -15]]) { t.linha(X + a, b + Y, X + a + 2, b + 2 + Y, M.carvao[1], 2); }
    for (const [a, b, f] of [[-9, -3, 1], [11, 3, -1]]) { t.membro(X + a, -13 + Y, X + a + b + p * f, -3, 4.4, 3, S); for (const d of [0, 3, 6]) t.linha(X + a + b + p * f + d - 2, -1, X + a + b + p * f + d, 0, M.osso[3]); }
    const cx = X + 17, cy = -26 + Y + (sk ? -6 : at ? 3 : 0), ab = at || sk ? 5 : 1;
    t.membro(X + 8, -19 + Y, cx - 4, cy + 2, 8, 6.5, S);
    for (const a of [-150, -120, -175]) { const [e, f] = polar(cx - 6, cy - 2, a, 14); t.poli([[cx - 7, cy - 5], [e, f], [cx - 5, cy + 3]], M.brasa); }
    t.poli([[cx - 4, cy + 3], [cx + 12, cy + 3 + ab], [cx + 10, cy + 7 + ab], [cx - 3, cy + 8]], S);
    t.poli([[cx - 8, cy + 3], [cx - 7, cy - 6], [cx, cy - 9], [cx + 8, cy - 4], [cx + 16, cy - 1], [cx + 15, cy + 3], [cx + 2, cy + 4]], S);
    if (ab > 1) { t.poli([[cx + 2, cy + 4], [cx + 13, cy + 4], [cx + 10, cy + 3 + ab], [cx, cy + 5]], M.brasa, { semLinha: 1 }); for (const d of [5, 9, 12]) t.linha(cx + d, cy + 3, cx + d, cy + 5, '#ffffff'); } else t.linha(cx + 3, cy + 4, cx + 14, cy + 3, TINTA);
    t.elip(cx + 2, cy - 4, 2.6, 2.4, M.olho, { semLinha: 1 }); t.linha(cx + 3, cy - 5, cx + 3, cy - 3, TINTA); t.px(cx + 13, cy - 1, TINTA);
  },

  carvao(t, pose) { // diabrete de carvão com pavio aceso
    const at = pose === 'ataque', hi = pose === 'hit', sk = pose === 'skill', o = pose === 'idle1' ? 1 : 0, n = pose.startsWith('anda') ? +pose[4] : 0, p = pose.startsWith('anda') ? [5, 1, -5, -1][n] : 0;
    const X = at ? 9 : hi ? -6 : 0, cy = -21 + o + (sk ? -4 : hi ? 3 : 0) - (n % 2 ? 2 : 0), C = M.carvao;
    for (const s of [-1, 1]) { t.membro(X + s * 5, cy + 9, X + s * 6 + p * s, -3, 2.4, 2, C); t.elip(X + s * 6 + p * s + 2, -2, 4, 2.4, C); }
    t.membro(X - 10, cy, X - 17, cy + (sk || at ? -11 : 7), 2.4, 2, C); t.elip(X - 17, cy + (sk || at ? -12 : 8), 3, 3, M.brasa);
    t.poli([[X - 14, cy + 2], [X - 11, cy - 9], [X - 2, cy - 14], [X + 8, cy - 12], [X + 14, cy - 3], [X + 13, cy + 7], [X + 4, cy + 13], [X - 8, cy + 11]], C);
    const R = sk || at ? '#fff3b0' : '#ffb83a'; for (const l of [[[-10, -5], [-6, -2], [-8, 4], [-3, 8]], [[-3, -12], [-1, -8], [-6, -2]], [[-3, 8], [3, 9], [6, 12]]]) l.forEach((a, i) => i && t.linha(X + l[i - 1][0], cy + l[i - 1][1], X + a[0], cy + a[1], i % 2 ? '#e2611c' : R));
    for (const a of [2, 9]) { t.poli([[X + a - 2, cy - 5], [X + a + 2, cy - 3], [X + a + 2, cy], [X + a - 2, cy]], M.brasa, { semLinha: 1 }); t.px(X + a + 1, cy - 2, '#ffffff'); }
    t.poli([[X, cy + 3], [X + 13, cy + 3], [X + 10, cy + (at ? 9 : 7)], [X + 3, cy + (at ? 9 : 7)]], M.brasa, { semLinha: 1 }); for (const a of [3, 7, 10]) t.linha(X + a, cy + 3, X + a, cy + 5, C[0]);
    for (const [a, b] of [[-7, -10], [8, -11]]) t.poli([[X + a - 2, cy + b + 2], [X + a + (a < 0 ? -3 : 3), cy + b - 6], [X + a + 3, cy + b + 1]], C);
    const [mx, my] = at ? [X + 24, cy - 1] : sk ? [X + 16, cy - 13] : hi ? [X + 12, cy + 9] : [X + 17, cy + 7]; t.membro(X + 11, cy + 1, mx, my, 2.4, 2, C); t.elip(mx, my, 3.4, 3.4, M.brasa);
    t.membro(X, cy - 13, X - 2, cy - 19, 1.2, 1, M.couro); t.membro(X - 2, cy - 19, X + 2, cy - 23, 1, 1, M.couro); fogoT(t, X + 2, cy - 22, sk ? 5 : 3.5, sk ? 15 : 10, o);
  },

  escoria(t, pose) { // golem de placas de ferro sobre lava
    const b = corpo(pose), I = b.incl, Y = b.dy, sk = pose === 'skill', at = pose === 'ataque', B = M.basalto, P = M.chapa;
    const [fx, fy] = M4(pose, [22, -14 + Y], [I + 12, -18], [20, -58], [12, -14]);
    t.membro(I + 11, -44 + Y, (I + 13 + fx) / 2 + 2, (-40 + fy) / 2, 5, 4, M.brasa); t.membro((I + 13 + fx) / 2 + 2, (-40 + fy) / 2, fx, fy, 5.4, 6.4, B); t.elip(fx, fy, 7, 6.4, B);
    for (const pe of [b.pt, b.pf]) { const s = pe === b.pf ? 1 : -1, x = pe[0] * 1.2 + s * 2; t.membro(s * 7, -20 + Y, x, -10 + pe[1], 4, 4, M.brasa); t.poli([[x - 7, pe[1] - 13], [x + 6, pe[1] - 13], [x + 9, pe[1] - 4], [x + 10, pe[1] + 1], [x - 7, pe[1] + 1]], B); t.poli([[x - 4, pe[1] - 12], [x + 6, pe[1] - 12], [x + 7, pe[1] - 6], [x - 4, pe[1] - 6]], P); }
    t.poli([[I - 17, -44 + Y], [I - 8, -55 + Y], [I + 10, -55 + Y], [I + 18, -43 + Y], [I * .6 + 13, -22 + Y], [I * .5 + 4, -16 + Y], [I * .5 - 10, -19 + Y], [I * .6 - 14, -30 + Y]], B);
    for (const l of [[[-12, -46], [-7, -40], [-10, -33], [-5, -27], [-7, -21]], [[14, -40], [9, -33], [11, -27], [5, -21]]]) l.forEach((a, i) => i && t.linha(I * .8 + l[i - 1][0], l[i - 1][1] + Y, I * .8 + a[0], a[1] + Y, i % 2 ? '#ffb83a' : '#e2611c', 2));
    t.poli([[I - 4, -50 + Y], [I + 12, -49 + Y], [I + 11, -32 + Y], [I + 4, -27 + Y], [I - 4, -32 + Y]], P); for (const [a, c] of [[-2, -48], [9, -47], [9, -34], [-2, -34]]) t.px(I + a, c + Y, P[3]); t.linha(I + 4, -47 + Y, I + 4, -30 + Y, P[0]);
    const cx = I + 8 + b.cab, cy = -58 + Y; t.poli([[cx - 7, cy + 6], [cx - 8, cy - 3], [cx - 2, cy - 8], [cx + 6, cy - 6], [cx + 9, cy + 1], [cx + 7, cy + 7]], B); t.poli([[cx - 7, cy - 3], [cx - 2, cy - 8], [cx + 6, cy - 6], [cx + 8, cy - 2]], P);
    t.linha(cx + 1, cy, cx + 7, cy, '#ffd35a', 2); t.px(cx + 6, cy, '#ffffff'); t.linha(cx, cy + 5, cx + 6, cy + 5, '#e2611c'); if (at || sk) t.linha(cx + 1, cy + 4, cx + 6, cy + 4, '#ffd35a');
    const [mx, my] = M4(pose, [-19, -13 + Y], [I + 29, -22], [-18, -62], [-24, -18]), ex = (I - 13 + mx) / 2 - 3, ey = (-46 + Y + my) / 2 + 2;
    t.membro(I - 12, -45 + Y, ex, ey, 5.4, 4.6, M.brasa); t.membro(ex, ey, mx, my, 6, 8, B); t.elip(mx, my, 9, 8, B); t.poli([[mx - 5, my - 6], [mx + 5, my - 7], [mx + 6, my + 1], [mx - 4, my + 2]], P); t.px(mx - 3, my - 4, P[3]); t.px(mx + 4, my - 4, P[3]);
    t.poli([[I - 23, -42 + Y], [I - 21, -52 + Y], [I - 12, -57 + Y], [I - 4, -51 + Y], [I - 5, -42 + Y]], P); for (const a of [-19, -13, -7]) t.poli([[I + a - 2, -52 + Y], [I + a, -60 + Y], [I + a + 2, -52 + Y]], P);
  },

  ferreiro(t, pose) { // ferreiro cego: venda nos olhos, avental, tenaz em brasa e martelo
    const b = corpo(pose), I = b.incl + 3, Y = b.dy + 2, sk = pose === 'skill', at = pose === 'ataque', PE_ = ['#4a2624', '#8c4e3c', '#c07a5a', '#e8ae88'];
    const [fx, fy] = M4(pose, [19, -24 + Y], [I + 15, -32], [19, -44], [8, -26]);
    const [tx, ty] = polar(fx, fy, M4(pose, -25, -5, -70, -10), 17); t.membro(fx, fy, tx, ty, 1.5, 1.5, M.ferro); t.membro(fx, fy + 3, tx, ty + 2, 1.2, 1.2, M.ferro); t.poli([[tx - 2, ty - 4], [tx + 7, ty - 4], [tx + 8, ty + 3], [tx - 1, ty + 3]], M.brasa);
    braco(t, I + 5, -38 + Y, fx, fy, PE_, PE_, 4);
    perna(t, b, b.pt, M.trapo, M.couro, 4); perna(t, b, b.pf, M.trapo, M.couro, 4);
    t.poli([[I - 13, -40 + Y], [I - 7, -49 + Y], [I + 6, -48 + Y], [I + 13, -38 + Y], [I * .5 + 12, -20 + Y], [I * .5 - 11, -20 + Y]], PE_);
    t.poli([[I - 2, -42 + Y], [I + 10, -42 + Y], [I * .6 + 13, -24 + Y], [13, -9 + Y], [-2, -8 + Y], [I * .5 - 5, -24 + Y]], M.couro); t.linha(I * .5 - 9, -24 + Y, I * .5 + 12, -24 + Y, M.couro[0], 2); t.elip(I * .5 + 8, -23 + Y, 2, 2, M.cobre); for (const [a, c] of [[4, -16], [7, -33], [1, -30]]) t.px(a + I * .5, c + Y, '#e2611c');
    const cx = I + 8 + b.cab, cy = -50 + Y;
    t.elip(cx, cy, 8, 8, PE_); t.poli([[cx - 1, cy + 3], [cx + 8, cy + 2], [cx + 9, cy + 9], [cx + 5, cy + 18], [cx, cy + 14], [cx - 4, cy + 8]], ['#3a2c2c', '#6a5a56', '#a49088', '#d8c8bc']); t.px(cx + 5, cy + 15, '#e2611c'); t.px(cx + 3, cy + 12, '#ffb83a');
    t.poli([[cx - 8, cy - 4], [cx + 8, cy - 4], [cx + 8, cy], [cx - 8, cy]], M.trapo); t.linha(cx - 8, cy - 2, cx - 14, cy + 2 + (at ? -4 : 0), M.trapo[2], 2); t.elip(cx + 8, cy + 1, 2.4, 2, PE_); t.linha(cx - 4, cy - 8, cx + 3, cy - 9, PE_[3]);
    const [mx, my] = M4(pose, [-13, -19 + Y], [I + 22, -34], [-9, -62], [-18, -24]), a = M4(pose, -110, 20, -60, -130), [hx, hy] = polar(mx, my, a, 17), [nx, ny] = polar(0, 0, a + 90, 8);
    t.membro(...polar(mx, my, a + 180, 5), hx, hy, 1.7, 1.7, M.madeira); t.membro(hx - nx, hy - ny, hx + nx, hy + ny, 5, 5, M.chapa); t.linha(hx - nx * .4, hy - ny * .4, hx + nx * .4, hy + ny * .4, '#e2611c');
    braco(t, I - 8, -40 + Y, mx, my, PE_, PE_, 5); t.elip(I - 9, -42 + Y, 6, 5.4, M.couro);
  },

  rei(t, pose) { // chefe: armadura-fornalha, coroa de fogo e marreta
    const b = corpo(pose), I = b.incl, Y = b.dy + (pose === 'idle1' ? 1 : 0), o = pose === 'idle1' ? 1 : 0, at = pose === 'ataque', sk = pose === 'skill', P = M.chapa, C = M.cobre, F = M.brasa;
    t.poli([[I - 16, -60 + Y], [I + 2, -62 + Y], [-4, -20], [-13, -2 + o], [-22, -6], [-30, -1 - o], [-36, -8], [-26, -34]], M.rubro); for (const x of [-32, -24, -16]) fogoT(t, x, -3, 4, 8 + o * 2, o);
    const [fx, fy] = M4(pose, [25, -28 + Y], [I + 12, -32], [27, -56], [14, -26]); // mão livre, em chamas
    t.membro(I + 13, -55 + Y, (I + 15 + fx) / 2 + 3, (-52 + fy) / 2 + 3, 6, 6, P); t.membro((I + 15 + fx) / 2 + 3, (-52 + fy) / 2 + 3, fx, fy, 6.4, 5, C); t.elip(fx, fy, 5, 5, P); fogoT(t, fx + 1, fy - 3, sk ? 8 : 5, sk ? 22 : 12, o);
    for (const pe of [b.pt, b.pf]) { const s = pe === b.pf ? 1 : -1, x = pe[0] * 1.5 + s * 3; t.membro(s * 8, -26 + Y, x, -12 + pe[1], 7, 6, P); t.poli([[x - 8, pe[1] - 15], [x + 7, pe[1] - 15], [x + 9, pe[1] - 5], [x + 14, pe[1] + 1], [x - 8, pe[1] + 1]], P); t.linha(x - 7, pe[1] - 14, x + 7, pe[1] - 14, C[3], 2); t.linha(x - 1, pe[1] - 9, x + 5, pe[1] - 9, '#e2611c'); }
    t.poli([[I - 19, -54 + Y], [I - 10, -65 + Y], [I + 12, -65 + Y], [I + 21, -53 + Y], [I * .6 + 16, -29 + Y], [I * .5 + 14, -20 + Y], [I * .5 - 15, -20 + Y], [I * .6 - 16, -31 + Y]], P);
    t.poli([[I * .5 - 15, -24 + Y], [I * .5 + 15, -24 + Y], [I * .5 + 19, -12 + Y], [I * .5 + 8, -9 + Y], [I * .5, -13 + Y], [I * .5 - 9, -9 + Y], [I * .5 - 18, -13 + Y]], P); for (const a of [-9, 0, 9]) t.linha(I * .5 + a, -21 + Y, I * .5 + a * 1.2, -12 + Y, P[0]); t.linha(I * .5 - 17, -14 + Y, I * .5 - 9, -10 + Y, C[3]); t.linha(I * .5 + 9, -10 + Y, I * .5 + 18, -13 + Y, C[3]); t.linha(I * .5 - 15, -24 + Y, I * .5 + 15, -24 + Y, M.ouro[2], 2);
    const px = I + 6, py = -43 + Y; t.elip(px, py, 11.4, 12, C); t.elip(px, py + 1, 8.6, 9.4, sk || at ? ['#e2611c', '#ffb83a', '#fff3b0', '#ffffff'] : F, { semLinha: 1 }); fogoT(t, px, py + 10, 7, 14, o); // boca da fornalha
    for (const a of [-5, 0, 5]) t.linha(px + a, py - 8, px + a, py + 9, P[0], 1); t.linha(px - 8, py + 1, px + 8, py + 1, P[0]); for (let k = 0; k < 8; k++) { const [x, y] = polar(px, py, k * 45 + 22, 10.4); t.px(x, y, C[3]); }
    const cx = I + 8 + b.cab, cy = -71 + Y; // elmo
    for (const [a, h] of [[-9, 13], [-3, 18], [4, 15], [9, 10]]) fogoT(t, cx + a, cy - 6, 4, h + (sk ? 4 : 0), o);
    t.poli([[cx - 9, cy + 9], [cx - 10, cy - 4], [cx - 5, cy - 9], [cx + 5, cy - 9], [cx + 10, cy - 3], [cx + 9, cy + 5], [cx + 4, cy + 11]], P);
    t.poli([[cx - 12, cy - 4], [cx - 13, cy - 13], [cx - 8, cy - 8], [cx - 5, cy - 15], [cx, cy - 8], [cx + 5, cy - 15], [cx + 8, cy - 8], [cx + 13, cy - 12], [cx + 12, cy - 3]], M.ouro); for (const a of [-7, 1, 8]) t.elip(cx + a, cy - 5, 1.5, 1.5, F, { semLinha: 1 });
    t.poli([[cx - 1, cy - 1], [cx + 9, cy], [cx + 9, cy + 2], [cx - 1, cy + 2]], F, { semLinha: 1 }); t.px(cx + 6, cy + 1, '#ffffff'); t.linha(cx + 4, cy + 3, cx + 4, cy + 9, P[0]); for (const a of [1, 7]) t.linha(cx + a, cy + 5, cx + a, cy + 8, '#e2611c');
    const [mx, my] = M4(pose, [-25, -33 + Y], [I + 18, -40], [-27, -36 + Y], [-31, -34]), a = M4(pose, 97, 34, 100, 112), [hx, hy] = polar(mx, my, a, M4(pose, 24, 25, 24, 24)), [nx, ny] = polar(0, 0, a + 90, 8);
    t.membro(...polar(mx, my, a + 180, 10), hx, hy, 2.2, 2.2, M.madeira); t.membro(hx - nx, hy - ny, hx + nx, hy + ny, 7, 7, P); for (const s of [-1, 1]) t.membro(hx + nx * s * 1.2, hy + ny * s * 1.2, hx + nx * s * 1.3, hy + ny * s * 1.3, 6.4, 5.6, M.ferro); t.elip(hx, hy, 4, 4, F);
    const ex = (I - 15 + mx) / 2 - 4, ey = (-54 + Y + my) / 2 + 3; t.membro(I - 14, -54 + Y, ex, ey, 6.6, 6, P); t.membro(ex, ey, mx, my, 7, 5, C); t.elip(mx, my, 5.4, 5.4, P);
    t.poli([[I - 27, -49 + Y], [I - 26, -60 + Y], [I - 16, -67 + Y], [I - 5, -60 + Y], [I - 6, -50 + Y]], P); t.linha(I - 26, -51 + Y, I - 7, -51 + Y, C[3], 2); for (const x of [-22, -15, -9]) t.poli([[I + x - 2, -61 + Y], [I + x - 1, -71 + Y], [I + x + 3, -61 + Y]], M.ouro);
  },
});
ESPELHADOS.push('salamandra', 'carvao', 'escoria', 'ferreiro', 'rei', 'cozinheiro', 'couracado');

// ---------- cenário ----------
const R_BAS = rampa('#0b090e', '#16121a', '#231d26', '#352c35', '#4c4048', '#6a5a5e', '#8e7c78'), R_CHAPA = rampa('#0e0d14', '#1e1e2a', '#343644', '#505464', '#787e8e', '#a8aeba'), R_COBRE = rampa('#1c0c0c', '#42201a', '#743a24', '#a85c34', '#dc9058', '#f8c898');
const R_LAVA = rampa('#5a120c', '#8c200e', '#c23c10', '#ea6a18', '#ff9c30', '#ffd058', '#fff0a8'), R_CAV = rampa('#0c0812', '#180c18', '#2a121c', '#44191e', '#6c2820', '#a04426', '#d87034');
const R_FOGO = rampa('#3a0e0c', '#7a1c10', '#c8441a', '#f08428', '#ffc44c', '#fff2b0');
let LAVA_T, CAV_T, COL1_T, COL2_T, NEVOA_F, FRENTE_F;
// retângulo de lava em movimento, sem recorte fora dele
function lavaEm(g, x, y, w, h, dx, dy) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  for (let b = y - 64 + roda(Math.round(dy), 64); b < y + h; b += 64) for (let a = x - 256 + roda(Math.round(dx), 256); a < x + w; a += 256) g.drawImage(LAVA_T, a, b);
  g.restore();
}
function paredeForja(s, W = MOD, fura) {
  const c = pinta(W, ALT, (x, y) => {
    if (y >= CHAO || (fura && fura(x, y))) return null;
    const luz = .6 + .4 * Math.min(1, y / 60);
    if (y >= 9 && y < 18) return [R_CHAPA, (.42 + (y === 9 ? .25 : y === 17 ? -.3 : 0) + (Math.abs(x % 14 - 6) + Math.abs(y - 13) < 2 ? .35 : 0) - (x % 56 === 0 ? .3 : 0)) * luz]; // cinta rebitada
    if (y >= CHAO - 12) { const a = x % 40, b = y - CHAO + 12; return [R_CHAPA, b === 0 ? .72 : b > 10 ? .1 : a === 0 ? .08 : a === 1 ? .55 : (a === 5 || a === 35) && (b === 3 || b === 8) ? .8 : .36 + (ruido(x / 5, y / 3, s) - .5) * .25]; }
    const bl = blocos(x, y, s, 17), q = y / CHAO * .5 + ruido(x / 15, y / 18, s + 30); if (bl < 0) return q > .98 ? [R_LAVA, .2 + (q - .98) * 2] : [R_BAS, .06]; return [R_BAS, bl * luz];
  });
  const fil = [0, 6, 15, 28, 46, 120], larg = [25, 40, 40, 50, 100];
  return pinta(W, ALT, (x, y) => {
    if (y < CHAO) return null;
    const p = y - CHAO, f = fil.findIndex((v, i) => p >= v && p < fil[i + 1]), l = larg[f], X = x + (f % 2) * l / 2, k = Math.floor(X / l), xx = X - k * l, borda = Math.min(1, x / 16, (W - x) / 16);
    const r = Math.abs(ruido(x / 17, y / 6, s + 8) - .5) / borda; if (r < .02 && p > 7) return [R_LAVA, .62 - r * 12]; if (r < .042 && p > 7) return [R_BAS, .1]; // rachadura em brasa
    let v = .4 + (hash(k % (W / l), f, s) - .5) * .18 + (ruido(x / 5, y / 2, s) - .5) * .22 - Math.abs(p - 17) * .005;
    if (p - fil[f] < 1 || xx < 1) v = .1; else if (p - fil[f] < 2) v += .15;
    return [R_BAS, p < 4 ? v * .55 : v];
  }, c);
}
// boca de forno em arco, com grade e carvões
function forno(g, L, F, x, meia, topo, s) {
  const W = meia * 2 + 20, dentro = (a, b, m, t) => dentroArco(a, b, W / 2, m, t) && b < CHAO - 12, c = pinta(W, CHAO, (a, b) => {
    if (dentro(a, b, meia, topo)) { const u = (CHAO - 12 - b) / (CHAO - 12 - topo); return [R_FOGO, .88 - u * .62 - Math.abs(a - W / 2) / meia * .16 + (ruido(a / 5, b / 7, s) - .5) * .4]; }
    if (dentro(a, b, meia + 7, topo - 9)) { const ang = Math.atan2(b - topo - meia, a - W / 2) * 8 / Math.PI, z = ang - Math.floor(ang); return [b > topo + meia * 1.4 ? R_BAS : R_COBRE, z < .08 || (b % 11 === 0 && b > topo + meia * 1.4) ? .08 : .46 + (a < W / 2 ? .1 : -.06) + (ruido(a / 3, b / 3, s) - .5) * .2]; }
    return null;
  });
  g.drawImage(c, x - W / 2, 0);
  for (let i = 0; i < meia * 2 - 2; i += 5) { const h = 3 + Math.floor(hash(i, s) * 5); ret(g, '#231d26', x - meia + 1 + i, CHAO - 12 - h, 6, h); ret(g, '#e2611c', x - meia + 2 + i, CHAO - 12 - h, 3, 1); }
  for (let a = -meia + 6; a < meia; a += 8) { ret(g, '#16121a', x + a, topo + Math.round(a * a / meia * .9) + 2, 2, CHAO - 14 - topo - Math.round(a * a / meia * .9)); } ret(g, '#16121a', x - meia + 1, CHAO - 32, meia * 2 - 2, 2);
  for (let a = -meia + 8; a < meia - 4; a += 11) F.push([x + a, CHAO - 14, 10 + Math.round(hash(a, s, 3) * 12)]);
  L.push({ x, y: CHAO - 34, t: 'janela' }, { x, y: CHAO - 6, t: 'cogu', cor: '#b85420', halo: '#5a2410', r: 60 });
}
const corrente = (g, x, y0, y1) => { for (let y = y0; y < y1; y += 4) { ret(g, '#0e0d14', x - 1, y, 4, 4); ret(g, '#505464', x, y, 2, 3); ret(g, '#a8aeba', x, y, 1, 1); } };
function cano(g, x, y, w, h) { // tubulação de cobre com flange
  const v = h > w, n = v ? w : h, C = ['#1c0c0c', '#743a24', '#dc9058', '#a85c34', '#743a24', '#42201a', '#1c0c0c'];
  for (let i = 0; i < n; i++) { const k = C[Math.floor(i / n * 7)]; v ? ret(g, k, x + i, y, 1, h) : ret(g, k, x, y + i, w, 1); }
  for (let a = 8; a < (v ? h : w) - 4; a += 26) for (let i = -1; i <= n; i++) { const k = C[Math.max(0, Math.min(6, Math.floor((i + 1) / (n + 2) * 7)))]; v ? ret(g, k, x + i, y + a, 1, 4) : ret(g, k, x + a, y + i, 4, 1); }
}

const MODULOS_F = {
  fornos(s) {
    const L = [], fogo = [], c = paredeForja(s), g = c.getContext('2d');
    cano(g, 94, 0, 12, 34); cano(g, 0, 24, 70, 8); cano(g, 130, 24, 70, 8); cano(g, 28, 30, 8, 28); cano(g, 164, 30, 8, 28);
    forno(g, L, fogo, 100, 30, 38, s); forno(g, L, fogo, 32, 14, 62, s + 1); forno(g, L, fogo, 168, 14, 62, s + 2);
    entulho(g, 58, CHAO + 8, s, 4); entulho(g, 128, CHAO + 6, s + 3, 5); return { c, L, fogo };
  },
  oficina(s) {
    const L = [], c = paredeForja(s), g = c.getContext('2d');
    ret(g, TINTA, 20, 33, 98, 5); ret(g, '#47291a', 21, 34, 96, 3); ret(g, '#a5763f', 21, 34, 96, 1);
    [[30, 'm'], [46, 'e'], [62, 't'], [78, 'e'], [92, 'm'], [108, 't']].forEach(([x, k]) => pintado(g, 18, 48, x - 9, 34, t => { // ferramentas penduradas
      if (k === 'm') { t.membro(9, 3, 9, 34, 1.4, 1.4, M.madeira); t.poli([[2, 32], [16, 32], [16, 41], [2, 41]], M.chapa); } else if (k === 'e') { t.poli([[7, 12], [11, 12], [11, 38], [9, 44], [7, 38]], M.aco); t.linha(4, 11, 14, 11, M.cobre[3], 2); t.linha(9, 3, 9, 10, M.couro[2], 2); } else { t.membro(9, 14, 5, 2, 1.2, 1, M.ferro); t.membro(9, 14, 13, 2, 1.2, 1, M.ferro); t.membro(9, 14, 5, 34, 1.4, 1.2, M.ferro); t.membro(9, 14, 13, 34, 1.4, 1.2, M.ferro); }
    }));
    for (const [x, y, m] of [[144, 40, M.rubro], [172, 52, M.azul], [146, 72, M.chapa]]) pintado(g, 26, 28, x - 13, y - 12, t => { t.poli([[3, 2], [23, 2], [23, 14], [13, 26], [3, 14]], M.chapa); t.poli([[6, 5], [20, 5], [20, 13], [13, 22], [6, 13]], m, { semLinha: 1 }); t.linha(13, 5, 13, 20, M.ouro[2], 2); t.linha(7, 10, 19, 10, M.ouro[2]); }); // escudos
    bigorna(g, 60, CHAO + 14); L.push({ x: 60, y: CHAO - 8, t: 'cogu', cor: '#a04a1c', halo: '#5a2410', r: 34 });
    pintado(g, 30, 26, 96, CHAO - 12, t => { t.poli([[3, 5], [26, 5], [23, 23], [6, 23]], M.madeira); t.linha(4, 10, 25, 10, M.ferro[2], 2); t.linha(5, 18, 24, 18, M.ferro[2], 2); t.elip(14, 5, 11, 3, M.azul); });
    for (let i = 0; i < 6; i++) { ret(g, TINTA, 150 + (i % 3) * 11 + (i > 2 ? 5 : 0), CHAO - 1 - (i > 2 ? 6 : 0), 11, 7); ret(g, '#787e8e', 151 + (i % 3) * 11 + (i > 2 ? 5 : 0), CHAO - (i > 2 ? 6 : 0), 9, 2); ret(g, '#343644', 151 + (i % 3) * 11 + (i > 2 ? 5 : 0), CHAO + 2 - (i > 2 ? 6 : 0), 9, 3); } // lingotes
    tocha(g, L, 128, 46); tocha(g, L, 12, 50); return { c, L };
  },
  cascata(s) {
    const L = [], f = (x, y) => dentroArco(x, y, 100, 40, 14) && y < CHAO - 6, c = paredeForja(s, MOD, f), g = c.getContext('2d');
    pinta(MOD, ALT, (x, y) => dentroArco(x, y, 100, 46, 6) && y < CHAO - 2 && !f(x, y) ? [R_CHAPA, .46 + (x < 100 ? .1 : -.12) + (y % 18 === 0 ? -.3 : 0)] : null, c);
    for (const x of [26, 174]) { corrente(g, x, 17, 60); pintado(g, 30, 28, x - 15, 56, t => { t.poli([[3, 6], [27, 6], [23, 22], [17, 26], [13, 26], [7, 22]], M.ferro); t.elip(15, 6, 12, 3, M.brasa); }); L.push({ x, y: 60, t: 'janela' }); } // braseiros
    ret(g, TINTA, 56, CHAO - 8, 88, 12); ret(g, '#505464', 57, CHAO - 7, 86, 2); ret(g, '#1e1e2a', 57, CHAO - 5, 86, 8); L.push({ x: 100, y: 66, t: 'cogu', cor: '#e07028', halo: '#6a2c10', r: 96 });
    return { c, L, lava: [[82, 0, 36, CHAO - 8, 1], [62, CHAO - 11, 76, 4, 0]] };
  },
  correntes(s) {
    const L = [], c = paredeForja(s), g = c.getContext('2d');
    for (const [x, y, r] of [[34, 44, 18], [58, 70, 11], [168, 40, 15]]) { for (let k = 0; k < 12; k++) { const [a, b] = polar(x, y, k * 30, r + 1); ret(g, '#0e0d14', Math.round(a) - 3, Math.round(b) - 3, 7, 7); ret(g, '#505464', Math.round(a) - 2, Math.round(b) - 2, 5, 5); } pintado(g, r * 2 + 4, r * 2 + 4, x - r - 2, y - r - 2, t => { t.elip(r + 2, r + 2, r, r, M.chapa); t.elip(r + 2, r + 2, r * .6, r * .6, M.carvao); t.membro(4, r + 2, r * 2, r + 2, 1.5, 1.5, M.chapa); t.membro(r + 2, 4, r + 2, r * 2, 1.5, 1.5, M.chapa); t.elip(r + 2, r + 2, 3, 3, M.cobre); }); }
    corrente(g, 84, 0, 34); corrente(g, 124, 0, 34); pintado(g, 66, 58, 72, 28, t => { t.poli([[8, 10], [58, 10], [54, 38], [44, 50], [22, 50], [12, 38]], M.basalto); t.linha(10, 18, 56, 18, M.cobre[2], 3); t.elip(33, 10, 25, 5, M.brasa); t.poli([[40, 12], [46, 12], [45, 28], [42, 33], [40, 26]], M.brasa, { semLinha: 1 }); for (const x of [13, 53]) t.elip(x, 9, 3, 4, M.ferro); });
    L.push({ x: 105, y: 36, t: 'janela' }); corrente(g, 160, 60, 66); pintado(g, 34, 46, 144, 64, t => { for (const x of [5, 13, 21, 29]) t.linha(x, 5, x, 40, M.ferro[2], 1); t.poli([[3, 2], [31, 2], [31, 6], [3, 6]], M.ferro); t.poli([[3, 39], [31, 39], [31, 43], [3, 43]], M.ferro); }); caveira(g, 152, 97, 0); ret(g, '#b9ae92', 161, 101, 9, 2);
    vela(g, L, 14, CHAO + 4, 8); vela(g, L, 20, CHAO + 5, 5); entulho(g, 60, CHAO + 8, s, 6); return { c, L };
  },
  estatua(s) {
    const L = [], fogo = [], c = paredeForja(s), g = c.getContext('2d');
    pinta(MOD, ALT, (x, y) => dentroArco(x, y, 100, 32, 18) && y < CHAO - 12 ? [R_BAS, y > CHAO - 14 ? .6 : .13 + Math.abs(x - 100) / 32 * .16 + (ruido(x / 4, y / 4, s) - .5) * .1] : dentroArco(x, y, 100, 38, 9) && y < CHAO - 12 ? [R_COBRE, .42 + (x < 100 ? .14 : -.08) + (y % 13 === 0 ? -.3 : 0)] : null, c);
    pintado(g, 76, 88, 62, 24, t => { // o rei em pedra, apoiado na marreta
      const B = M.basalto; t.poli([[14, 76], [62, 76], [66, 85], [10, 85]], B); t.poli([[22, 34], [30, 26], [46, 26], [54, 34], [52, 58], [58, 77], [18, 77], [24, 58]], B); t.poli([[30, 40], [46, 40], [43, 76], [33, 76]], M.carvao, { semLinha: 1 });
      t.elip(22, 32, 7, 6, B); t.elip(54, 32, 7, 6, B); t.membro(20, 36, 35, 50, 4, 3.4, B); t.membro(56, 36, 41, 50, 4, 3.4, B); t.membro(38, 46, 38, 70, 2, 2, M.chapa); t.poli([[27, 66], [49, 66], [49, 77], [27, 77]], M.chapa);
      t.poli([[30, 24], [30, 13], [46, 13], [46, 24], [38, 29]], B); t.poli([[27, 14], [26, 4], [32, 9], [38, 2], [44, 9], [50, 4], [49, 14]], M.cobre); t.linha(33, 18, 36, 19, '#ffb83a', 2); t.linha(40, 19, 43, 18, '#ffb83a', 2);
    });
    L.push({ x: 100, y: 44, t: 'cogu', cor: '#a8481c', halo: '#4a1c0c', r: 40 });
    for (const x of [30, 170]) { pintado(g, 30, 44, x - 15, CHAO - 36, t => { t.membro(15, 14, 15, 40, 2, 3, M.chapa); t.poli([[6, 41], [24, 41], [20, 36], [10, 36]], M.chapa); t.poli([[3, 4], [27, 4], [22, 15], [8, 15]], M.cobre); }); for (const a of [-6, 0, 6]) fogo.push([x + a, CHAO - 31, a ? 11 : 17]); L.push({ x, y: CHAO - 42, t: 'janela' }); }
    estandarte(g, 8, 20, 46, M.rubro); estandarte(g, 166, 20, 46, M.rubro); return { c, L, fogo };
  },
  mirante(s) {
    const L = [], f = (x, y) => x > 34 && x < 166 && y > 24 + Math.max(0, 12 - Math.min(x - 34, 166 - x)) && y < 88, c = paredeForja(s, MOD, f), g = c.getContext('2d');
    pinta(MOD, ALT, (x, y) => !f(x, y) && x > 28 && x < 172 && y > 18 && y < 93 ? [R_CHAPA, .44 + (y > 88 ? .2 : 0) + (x < 34 ? .12 : 0) + ((x + y) % 16 === 0 ? .25 : 0)] : null, c);
    for (const x of [56, 78, 100, 122, 144]) { ret(g, '#0e0d14', x - 2, 24, 5, 64); ret(g, '#343644', x - 1, 24, 3, 64); ret(g, '#787e8e', x - 1, 24, 1, 64); } for (const y of [46, 72]) { ret(g, '#0e0d14', 34, y - 1, 132, 4); ret(g, '#505464', 34, y, 132, 1); }
    L.push({ x: 100, y: 78, t: 'cogu', cor: '#c05c22', halo: '#4a1c0c', r: 90 }); tocha(g, L, 14, 46); tocha(g, L, 184, 46); ossos(g, 120, CHAO + 8, s); return { c, L };
  },
  // sala do trono: aberta sobre o lago de lava, com o trono-forno no meio
  chefe(s) {
    const W = 460, L = [], fogo = [], c = paredeForja(s, W, (x, y) => x > 30 && x < 430 && y < CHAO - 7), g = c.getContext('2d');
    pinta(W, ALT, (x, y) => { // teto de rocha com estalactites
      if (x <= 30 || x >= 430 || y > 40) return null; const h = 9 + ruido(x / 11, 1, s) ** 2 * 26 + (hash(x >> 1, 3, s) > .8 ? 4 : 0); return y < h ? [R_BAS, .36 - y / h * .22 + (y > h - 2 ? .12 : 0) + (ruido(x / 5, y / 4, s) - .5) * .2] : null;
    }, c);
    for (const x of [26, 118, 404]) { coluna(g, x, 22); ret(g, '#a85c34', x + 3, 52, 24, 3); ret(g, '#f8c898', x + 3, 52, 24, 1); }
    ret(g, '#0e0d14', 30, CHAO - 9, 400, 4); ret(g, '#787e8e', 30, CHAO - 8, 400, 1);
    pintado(g, 150, 124, 222, -4, t => { // trono
      const B = M.basalto; t.poli([[18, 112], [132, 112], [142, 123], [8, 123]], B); t.poli([[28, 98], [122, 98], [132, 112], [18, 112]], B);
      for (const [x, y, w] of [[34, 34, 9], [52, 16, 9], [75, 6, 11], [98, 16, 9], [116, 34, 9]]) { t.poli([[x - w, 100], [x - w, y + 16], [x, y], [x + w, y + 16], [x + w, 100]], x === 75 ? M.chapa : B); t.linha(x - w + 2, y + 22, x + w - 2, y + 22, M.cobre[2], 2); }
      t.poli([[50, 60], [75, 42], [100, 60], [100, 100], [50, 100]], M.cobre); t.poli([[56, 64], [75, 50], [94, 64], [94, 100], [56, 100]], M.brasa, { semLinha: 1 }); for (const x of [62, 69, 76, 83, 90]) t.linha(x, 60, x, 99, '#1c1a26', 2);
      for (const x of [30, 120]) { t.poli([[x - 9, 74], [x + 9, 74], [x + 9, 100], [x - 9, 100]], M.chapa); t.elip(x, 74, 9, 5, M.cobre); t.elip(x, 86, 3.4, 3.4, M.brasa); } t.elip(75, 26, 5, 5, M.brasa);
    });
    L.push({ x: 297, y: 70, t: 'cogu', cor: '#e07028', halo: '#6a2c10', r: 92 }, { x: 180, y: 90, t: 'cogu', cor: '#b04c1c', halo: '#2a1008', r: 80 });
    for (const x of [276, 288, 300, 312]) fogo.push([x, CHAO - 12, 14 + (x % 5) * 2]); for (const x of [200, 386]) { pintado(g, 30, 44, x - 15, CHAO - 30, t => { t.membro(15, 14, 15, 40, 2, 3, M.chapa); t.poli([[6, 41], [24, 41], [20, 36], [10, 36]], M.chapa); t.poli([[3, 4], [27, 4], [22, 15], [8, 15]], M.cobre); }); for (const a of [-6, 0, 6]) fogo.push([x + a, CHAO - 25, a ? 12 : 19]); L.push({ x, y: CHAO - 36, t: 'janela' }); }
    tocha(g, L, 14, 50); tocha(g, L, 444, 50); for (const x of [66, 80]) caveira(g, x, CHAO + 4 + (x % 3), x % 3);
    return { c, L, w: W, fogo, lava: [[150, 0, 22, CHAO - 9, 1], [374, 0, 14, CHAO - 9, 1]] };
  },
};

// Adereços dos eventos
function bigorna(g, x, y) {
  pintado(g, 62, 50, x - 31, y - 46, t => {
    t.poli([[17, 28], [45, 28], [48, 47], [14, 47]], M.madeira); t.linha(16, 35, 46, 35, M.ferro[2], 2); t.poli([[22, 28], [26, 20], [36, 20], [40, 28]], M.chapa); t.poli([[2, 12], [14, 9], [52, 9], [52, 17], [42, 21], [20, 21], [12, 16]], M.chapa);
    t.poli([[24, 5], [46, 5], [48, 8], [24, 8]], M.brasa); t.membro(50, 2, 58, 24, 1.4, 1.4, M.madeira);
  });
}
function lanternaGancho(g, x, y, t) { // lanterna que não chegou a sair do palácio, num gancho de ferro
  pintado(g, 44, 70, x - 22, y - 66, q => {
    q.membro(12, 8, 12, 66, 2.4, 3, M.chapa); q.poli([[4, 68], [20, 68], [16, 62], [8, 62]], M.chapa); q.membro(12, 8, 30, 8, 2, 2, M.chapa); q.linha(30, 9, 30, 18, M.ferro[2]);
    q.poli([[24, 22], [30, 17], [36, 22]], M.cobre); q.poli([[23, 23], [37, 23], [36, 41], [24, 41]], M.chapa); q.poli([[26, 25], [34, 25], [34, 38], [26, 38]], M.brasa); q.poli([[22, 41], [38, 41], [36, 45], [24, 45]], M.cobre);
  });
  chama(g, x + 9, y - 30, t, 3);
}
function cadinho(g, x, y, t) {
  pintado(g, 72, 78, x - 36, y - 74, q => {
    for (const a of [8, 64]) q.membro(a, 12, a, 74, 2.6, 3, M.chapa); q.membro(6, 12, 66, 12, 2.6, 2.6, M.chapa); q.linha(20, 14, 20, 28, M.ferro[3], 2); q.linha(52, 14, 52, 28, M.ferro[3], 2);
    q.poli([[14, 28], [58, 28], [54, 48], [44, 58], [28, 58], [18, 48]], M.basalto); q.linha(16, 36, 56, 36, M.cobre[2], 3); q.elip(36, 28, 22, 5, M.brasa); q.poli([[26, 66], [46, 66], [50, 75], [22, 75]], M.carvao); q.linha(28, 67, 44, 67, '#ffb83a', 2);
  });
  for (let i = 0; i < 5; i++) { const f = (t * .8 + i * .37) % 1; ret(g, i % 2 ? '#ffd35a' : '#ff9a30', Math.round(x - 14 + hash(i, 7) * 28), Math.round(y - 46 - f * 22), 2, 2); } // bolhas
  g.globalCompositeOperation = 'lighter'; poeLuz(g, '#7a3010', 46, x, y - 46); g.globalCompositeOperation = 'source-over';
}

TEMAS.fornalha = {
  ordem: ['oficina', 'fornos', 'mirante', 'correntes', 'cascata', 'oficina', 'estatua', 'mirante', 'fornos', 'correntes', 'oficina', 'cascata', 'estatua', 'fornos', 'mirante', 'estatua'],
  modulos: MODULOS_F, luz: ['#86707c', '#927480'], party: '#b87844',
  get nevoa() { return NEVOA_F; }, get frente() { return FRENTE_F; },
  monta() {
    if (LAVA_T) return;
    LAVA_T = pinta(256, 64, (x, y) => { // emenda nos dois sentidos: mistura a textura com ela mesma deslocada
      const n = Y => ruido(x / 16 + ruido(x / 32, Y / 9, 72, 8) * 2, Y / 5, 71, 16) * .65 + ruido(x / 8, Y / 3, 73, 32) * .35, k = y / 64, v = n(y) * (1 - k) + n(y - 64) * k, j = Math.hypot(k, 1 - k);
      return [R_LAVA, .52 + (v - .5) * 1.5 / j];
    });
    CAV_T = pinta(512, 118, (x, y) => {
      const n = ruido(x / 64, y / 16, 74, 8) * .6 + ruido(x / 16, y / 6, 75, 32) * .4, teto = 14 + ruido(x / 32, 0, 76, 16) * 26 + ruido(x / 8, 1, 76, 64) * 8;
      return y < teto ? [R_CAV, .05 + n * .12] : [R_CAV, .12 + (y / 118) ** 2 * .62 + (n - .5) * .4];
    });
    const gc = CAV_T.getContext('2d'); for (const [x, w, h] of [[70, 5, 60], [236, 3, 44], [330, 7, 70], [452, 4, 50]]) for (let y = 98 - h; y < 98; y++) { const d = Math.round(Math.sin(y / 9 + x) * 1.5); ret(gc, '#a83414', x + d - 1, y, w + 2, 1); ret(gc, '#ea6a18', x + d, y, w, 1); ret(gc, '#ffc44c', x + d + 1, y, Math.max(1, w - 3), 1); } // quedas ao longe
    const colunas = (s, n, R, v, cid) => { const c = novoCanvas(640, 118), g = c.getContext('2d'); pinta(640, 118, (x, y) => {
      for (let i = 0; i < n; i++) { const cx = (i + .5) * 640 / n + (hash(i, s) - .5) * 30, m = 9 + hash(i, s, 2) * 16, k = Math.abs(y - 60) / 60, l = m * (.45 + k * k * 1.4) + (ruido(y / 5, i, s) - .5) * 6; if (Math.abs(x - cx) < l) return [R, v + (x - cx) / l * -.14 + (ruido(x / 6, y / 7, s) - .5) * .24 + Math.max(0, y - 70) / 48 * .3]; }
      return null; }, c);
      if (cid) for (let i = 0; i < 22; i++) { const x = Math.floor(hash(i, s, 5) * 620), y = 62 + Math.floor(hash(i, s, 6) * 34); ret(g, '#ffb83a', x, y, 1, 2); } return c; };
    COL1_T = colunas(77, 7, rampa('#1c0e18', '#30141e', '#4c1e22', '#743026', '#a84a2a'), .34, 1); COL2_T = colunas(78, 4, rampa('#0e0a12', '#1a1018', '#2c181e', '#4a2422', '#7a3a26'), .3);
    NEVOA_F = fazNevoa([210, 110, 70]);
    FRENTE_F = pinta(640, ALT, (x, y) => y > 175 - ruido(x / 16, 2, 79, 40) ** 3 * 22 ? [R_BAS, .05] : null); const g = FRENTE_F.getContext('2d'), k = '#08060b';
    for (const x of [120, 440]) { for (let y = 132; y < 180; y++) ret(g, k, x - (y < 144 ? 15 : 4), y, y < 144 ? 30 : 8, 1); ret(g, '#1c1620', x - 14, 133, 27, 1); } // marretas fincadas
    for (let y = 0; y < 60; y += 6) { ret(g, k, 300 + (y % 12 ? 1 : 0), y, y % 12 ? 3 : 5, 7); } ret(g, k, 298, 60, 9, 4); ret(g, k, 304, 64, 3, 8); ret(g, k, 297, 70, 9, 3); // corrente com gancho
  },
  fundo(g, W, cam, t, chefe) {
    faixa(g, W, CAV_T, cam * .05); faixa(g, W, COL1_T, cam * .13); faixa(g, W, COL2_T, cam * .26);
    lavaEm(g, 0, 76, W, 36, -cam * .4 - t * 5, Math.sin(t * .5) * 3); g.globalAlpha = .35; ret(g, '#2a0c0c', 0, 76, W, 2); g.globalAlpha = 1;
    return [['#e07830', 150, W * .3, 104], ['#e07830', 150, W * .8, 104], ...(chefe ? [['#8a4a34', 160, W * .55, 40]] : [])].map(([c, r, x, y]) => [chefe ? c : '#5a2c18', r, x, y]);
  },
  frenteAtores(g, W, cam, t, vis) { // lava e fogo acesos por cima da luz
    for (const s of vis) {
      for (const [x, y, w, h, queda] of s.lava || []) {
        const a = s.x + x - cam; if (a > W || a + w < 0) continue;
        lavaEm(g, a, y, w, h, queda ? 0 : t * 12, queda ? t * 46 : 0);
        if (queda) { for (let j = 0; j < h; j += 3) { const e = Math.round(hash(j, Math.floor(t * 8)) * 2); ret(g, '#8c200e', a, y + j, 1 + e, 3); ret(g, '#8c200e', a + w - 1 - e, y + j, 1 + e, 3); } for (let i = 0; i < 6; i++) { const f = (t * 1.4 + i * .29) % 1; ret(g, i % 2 ? '#ffd058' : '#ff9c30', Math.round(a + w / 2 + Math.cos(i * 1.1) * (4 + f * w * .8)), Math.round(y + h - Math.sin(f * 3.14) * 14), 2, 2); } }
      }
      for (const [x, y, n] of s.fogo || []) { const a = s.x + x - cam; if (a > -20 && a < W + 20) chama(g, a, y, t + x, n); }
    }
  },
  particulas(g, W, cam, t) { // fagulhas subindo
    for (const p of POEIRA) { const y = roda(p.y - t * (8 + p.v * 14), 150), x = Math.round(roda(p.x - cam * p.v + Math.sin(t * 1.6 * p.v + p.b * 9) * 12, W)); if (Math.sin(t * 5 + p.b * 40) > -.5) ret(g, y < 40 ? '#8c3414' : p.b > .6 ? '#ffd35a' : '#f2842a', x, Math.round(y), p.b > .85 ? 2 : 1, 1); }
  },
};
