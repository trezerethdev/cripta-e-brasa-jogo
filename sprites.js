// Personagens e ícones em pixel art, desenhados por código.
// Para trocar pela arte final basta fazer SPR[tipo][pose] apontar para outro canvas/imagem
// do mesmo tamanho (pés em PE.x, PE.y). Poses: idle0 idle1 anda0..anda3 ataque skill hit.
const TINTA = '#0b0910';
const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const novoCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// rampas: escuro, sombra, base, luz
const M = {
  aco: ['#23283a', '#4a546d', '#8793a8', '#dfe6ea'], ferro: ['#1c1d29', '#353a4b', '#596174', '#98a3b0'],
  ouro: ['#4a2a18', '#8f5a22', '#d29a38', '#ffe28a'], pele: ['#5a2f2c', '#a4624a', '#dc9c74', '#f8d0a4'],
  rubro: ['#330f1c', '#641a26', '#a8322f', '#e0653f'], couro: ['#22150f', '#46291c', '#75492c', '#ad7a48'],
  verde: ['#10211f', '#1f4238', '#397051', '#74b074'], roxo: ['#191130', '#33235a', '#563f8c', '#9277c4'],
  azul: ['#10183a', '#213a73', '#3c66b4', '#86b8ea'], creme: ['#4a3a3a', '#8f7a68', '#d3c2a0', '#fbf3d6'],
  osso: ['#3a3038', '#766a64', '#b9ae92', '#efe8c8'], trapo: ['#17131c', '#2c2630', '#494049', '#71676a'],
  breu: ['#0c0a12', '#16131f', '#252031', '#3d364c'], pelo: ['#1f1618', '#3d2a2a', '#674a3e', '#967258'],
  madeira: ['#24150f', '#47291a', '#744a2a', '#a5763f'], goblin: ['#1c2a16', '#3b5424', '#6a8a34', '#a8bf54'],
  lobo: ['#20232e', '#424858', '#70798a', '#b0b9c4'], ferrugem: ['#42180f', '#8c3c1a', '#cc6c2a', '#f4b060'],
  vinho: ['#2c1230', '#60285a', '#9c4888', '#dc88b8'], cabeloR: ['#3a1410', '#742a18', '#b4502a', '#e88a48'], terra: ['#1c1414', '#352522', '#553c32', '#7c5c48'],
};

class Tela {
  constructor(w, h) { this.w = w; this.h = h; this.p = new Array(w * h).fill(null); this.dx = 0; this.dy = 0; }
  px(x, y, c) { x = Math.round(x + this.dx); y = Math.round(y + this.dy); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.p[y * this.w + x] = c; }
  linha(x1, y1, x2, y2, c, g = 1) {
    const n = Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))) || 1;
    for (let i = 0; i <= n; i++) for (let k = 0; k < g; k++) this.px(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n + k, c);
  }
  // Pinta uma forma com volume: a luz vem da frente-alto, a sombra cai atrás-baixo; contorno onde cobre outra peça.
  forma(dentro, rampa, o = {}, cx = [0, 0, 1e3, 1e3]) {
    const { w, h } = this, m = new Uint8Array(w * h);
    const x0 = Math.max(0, Math.floor(cx[0] + this.dx) - 1), y0 = Math.max(0, Math.floor(cx[1] + this.dy) - 1), x1 = Math.min(w, Math.ceil(cx[2] + this.dx) + 2), y1 = Math.min(h, Math.ceil(cx[3] + this.dy) + 2);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (dentro(x - this.dx, y - this.dy)) m[y * w + x] = 1;
    const tem = (x, y) => x >= 0 && y >= 0 && x < w && y < h && m[y * w + x];
    if (!o.semLinha) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++)
      if (!m[y * w + x] && this.p[y * w + x] && (tem(x - 1, y) || tem(x + 1, y) || tem(x, y - 1) || tem(x, y + 1))) this.p[y * w + x] = TINTA;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (m[y * w + x]) {
      let L = 0, D = 0;
      while (tem(x + L, y - L)) L++;
      while (tem(x - D, y + D)) D++;
      const r = (D - .5) / (D + L - 1 || 1) + (o.luz || 0);
      this.p[y * w + x] = rampa[r < .2 ? 0 : r < .45 ? 1 : r < .84 ? 2 : 3];
    }
  }
  elip(cx, cy, rx, ry, r, o) { this.forma((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, r, o, [cx - rx, cy - ry, cx + rx, cy + ry]); }
  poli(pts, r, o) {
    this.forma((x, y) => {
      let d = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y + .01) !== (yj > y + .01) && x < (xj - xi) * (y + .01 - yi) / (yj - yi) + xi) d = !d;
      }
      return d;
    }, r, o, [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))]);
  }
  membro(x1, y1, x2, y2, g1, g2, r, o) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    this.forma((x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / l2));
      return Math.hypot(x - x1 - dx * t, y - y1 - dy * t) <= g1 + (g2 - g1) * t;
    }, r, o, [Math.min(x1, x2) - Math.max(g1, g2), Math.min(y1, y2) - Math.max(g1, g2), Math.max(x1, x2) + Math.max(g1, g2), Math.max(y1, y2) + Math.max(g1, g2)]);
  }
  contorno() {
    const { w, h, p } = this, n = p.slice();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!p[y * w + x] &&
      ((x && p[y * w + x - 1]) || (x < w - 1 && p[y * w + x + 1]) || (y && p[(y - 1) * w + x]) || (y < h - 1 && p[(y + 1) * w + x]))) n[y * w + x] = TINTA;
    this.p = n;
  }
  canvas(espelha) {
    const c = novoCanvas(this.w, this.h), g = c.getContext('2d'), im = g.createImageData(this.w, this.h);
    this.p.forEach((v, i) => {
      if (!v) return;
      const k = espelha ? i - (i % this.w) + this.w - 1 - (i % this.w) : i, [r, gg, b] = hex(v);
      im.data.set([r, gg, b, 255], k * 4);
    });
    g.putImageData(im, 0, 0);
    return c;
  }
}

const CEL = { w: 104, h: 96 }, PE = { x: 46, y: 90 };
const POSES = ['idle0', 'idle1', 'anda0', 'anda1', 'anda2', 'anda3', 'ataque', 'skill', 'hit'];

// Esqueleto comum: pontos do corpo por pose. x relativo ao pé central, y negativo = para cima.
function corpo(pose) {
  const b = { incl: 0, dy: 0, pf: [7, 0], pt: [-7, 0], cab: 0, t: 0 };
  const passo = [[9, 0, -9, -1], [3, 0, -3, -4], [-8, -1, 9, 0], [-2, -4, 3, 0]];
  if (pose === 'idle1') b.dy = 1;
  if (pose.startsWith('anda')) { const [a, ay, c, cy] = passo[+pose[4]]; b.pf = [a, ay]; b.pt = [c, cy]; b.dy = +pose[4] % 2 ? -1 : 0; b.incl = 1; b.t = +pose[4]; }
  if (pose === 'ataque') Object.assign(b, { incl: 9, dy: 4, pf: [17, 0], pt: [-11, 0], cab: 2 });
  if (pose === 'skill') Object.assign(b, { incl: -2, dy: -1, pf: [8, 0], pt: [-8, 0], cab: -1 });
  if (pose === 'hit') Object.assign(b, { incl: -9, dy: 4, pf: [8, 0], pt: [-5, 0], cab: -4 });
  return b;
}
const M4 = (pose, idle, ataque, skill, hit) => pose === 'ataque' ? ataque : pose === 'skill' ? skill : pose === 'hit' ? hit : idle;
const polar = (x, y, ang, d) => [x + Math.cos(ang * Math.PI / 180) * d, y + Math.sin(ang * Math.PI / 180) * d];

function perna(t, b, pe, mat, bota, g = 3.6) {
  const qx = b.incl * .35 + (pe === b.pf ? 2 : -2), qy = -24 + b.dy, jx = (qx + pe[0]) / 2 + 2, jy = (qy + pe[1]) / 2;
  t.membro(qx, qy, jx, jy, g + .4, g - .4, mat);
  t.membro(jx, jy, pe[0], pe[1] - 4, g - .2, g - 1, bota);
  t.poli([[pe[0] - 3, pe[1] - 5], [pe[0] + 2, pe[1] - 5], [pe[0] + 7, pe[1] - 1], [pe[0] + 7, pe[1] + 1], [pe[0] - 3, pe[1] + 1]], bota);
}
function braco(t, sx, sy, mx, my, mat, mao, g = 3) {
  const ex = (sx + mx) / 2 - 2, ey = (sy + my) / 2 + 3;
  t.membro(sx, sy, ex, ey, g + .5, g - .3, mat);
  t.membro(ex, ey, mx, my, g - .3, g - .8, mat);
  t.elip(mx, my, 2.6, 2.6, mao);
}
function lamina(t, x, y, ang, comp, mat, larg = 2.2, guarda = M.ouro) {
  const [ax, ay] = polar(x, y, ang, comp), [gx, gy] = polar(x, y, ang, 4), [bx, by] = polar(x, y, ang + 180, 4);
  const [nx, ny] = polar(0, 0, ang + 90, larg), [cx, cy] = polar(x, y, ang, comp - 5);
  t.poli([[gx + nx, gy + ny], [cx + nx, cy + ny], [ax, ay], [cx - nx, cy - ny], [gx - nx, gy - ny]], mat);
  t.membro(bx, by, gx, gy, 1, 1, M.couro);
  t.membro(gx + nx * 2, gy + ny * 2, gx - nx * 2, gy - ny * 2, 1, 1, guarda);
}

// arco longo: f = para a frente, u = para baixo, girado por an; puxa = quanto a corda recua
function arcoLongo(t, mx, my, an, puxa, flecha) {
  const c = Math.cos(an * Math.PI / 180), s = Math.sin(an * Math.PI / 180), P = (f, u) => [mx + f * c - u * s, my + f * s + u * c];
  const L = [[-8, -20], [-3, -16], [1, -8], [2, 0], [1, 8], [-3, 16], [-8, 20]].map(p => P(...p)), mao = P(-puxa, 0);
  t.linha(...L[0], ...mao, '#d8d0b8'); t.linha(...mao, ...L[6], '#d8d0b8');
  for (let i = 0; i < 6; i++) t.membro(...L[i], ...L[i + 1], i > 1 && i < 4 ? 1.7 : 1.1, i > 1 && i < 4 ? 1.7 : 1.1, i > 1 && i < 4 ? M.couro : M.madeira);
  if (flecha) { t.linha(...mao, ...P(9, 0), M.madeira[3]); t.poli([P(8, -2), P(14, 0), P(8, 2)], M.aco, { semLinha: 1 }); t.linha(...P(-puxa, -1), ...P(3 - puxa, -1), M.rubro[3]); }
  return mao;
}
const LIQ = { verde: ['#1a6a3a', '#3fb050', '#9cf070', '#f0ffd0'], rosa: ['#7a1a5a', '#d0408a', '#ff90c0', '#fff0f8'], ambar: ['#a04a14', '#e88a2a', '#ffd060', '#fffbe0'] };
function frasco(t, x, y, cor, r = 3.8) {
  t.elip(x, y, r, r, LIQ[cor]); t.linha(x - 1, y - r - 2, x + 1, y - r - 2, '#cfe6ea', 2); t.linha(x - 1, y - r - 3, x + 1, y - r - 3, M.couro[3]); t.px(x - 1, y - 1, '#ffffff');
}

const DESENHO = {
  cacador(t, pose) { // pele de lobo na cabeça e arco longo
    const b = corpo(pose), at = pose === 'ataque', sk = pose === 'skill';
    if (at) Object.assign(b, { incl: 2, dy: 2, pf: [13, 0], pt: [-10, 0], cab: 1 });
    const I = b.incl, Y = b.dy + 1, o = b.t % 2;
    // aljava e pele nas costas
    for (const [a, c] of [[-19, 0], [-16, -2], [-13, -1]]) { t.linha(I + a, -53 + Y + c, I + a + 4, -42 + Y, M.madeira[3]); t.linha(I + a - 1, -54 + Y + c, I + a + 1, -50 + Y + c, M.rubro[3], 2); }
    t.membro(I - 13, -43 + Y, I - 8, -25 + Y, 3.8, 3.2, M.couro); t.linha(I - 16, -41 + Y, I - 10, -42 + Y, M.ouro[2]);
    t.poli([[I - 8, -44 + Y], [I + 4, -44 + Y], [0, -24], [-5, -13 - o], [-8, -17], [-12, -10 - o], [-14, -16], [-18 - (at ? 5 : o), -13], [-13, -30]], M.lobo, { luz: -.12 });
    const [mx, my, an] = M4(pose, [14, -27 + Y, 10], [I + 19, -38, 0], [I + 13, -44, -42], [6, -22, 28]);
    perna(t, b, b.pt, M.breu, M.couro, 3.3); perna(t, b, b.pf, M.trapo, M.couro, 3.5);
    t.linha(b.pf[0] - 2, -7, b.pf[0] + 2, -8, M.lobo[3], 2);
    // gibão
    t.poli([[I - 7, -42 + Y], [I + 7, -42 + Y], [I + 7, -32 + Y], [7 + I * .4, -16 + Y], [1, -13 + Y + o], [-7 + I * .4, -17 + Y], [I - 6, -30 + Y]], M.ferrugem);
    t.linha(I - 5, -40 + Y, I * .4 + 6, -25 + Y, M.couro[1], 2); t.linha(I * .4 - 6, -24 + Y, I * .4 + 7, -24 + Y, M.couro[0], 3); t.linha(I * .4 + 1, -24 + Y, I * .4 + 3, -24 + Y, M.ouro[3], 2);
    t.membro(I * .4 - 4, -21 + Y, I * .4 - 6, -13 + Y, 1.6, 1, M.lobo);
    // rosto, barba e a cabeça do lobo por cima
    const cx = I + 2 + b.cab, cy = -48 + Y;
    t.elip(cx + 2, cy + 1, 6, 6.5, M.pele);
    t.poli([[cx - 2, cy + 4], [cx + 8, cy + 4], [cx + 7, cy + 8], [cx + 3, cy + 11], [cx - 2, cy + 8]], M.pelo); t.linha(cx + 4, cy + 5, cx + 6, cy + 5, M.pele[1]);
    t.linha(cx + 4, cy, cx + 4, cy + 1, TINTA); t.linha(cx + 7, cy, cx + 7, cy + 1, TINTA);
    t.poli([[cx - 9, cy + 9], [cx - 10, cy - 2], [cx - 6, cy - 9], [cx + 2, cy - 11], [cx + 7, cy - 10], [cx + 14, cy - 8], [cx + 14, cy - 5], [cx + 4, cy - 4], [cx - 1, cy - 1], [cx - 2, cy + 9]], M.lobo);
    t.poli([[cx - 7, cy - 8], [cx - 7, cy - 17], [cx - 1, cy - 10]], M.lobo); t.poli([[cx - 1, cy - 9], [cx + 1, cy - 16], [cx + 5, cy - 9]], M.lobo);
    t.linha(cx + 5, cy - 8, cx + 6, cy - 8, '#ffd35a'); t.linha(cx + 13, cy - 8, cx + 14, cy - 8, TINTA, 2);
    for (const k of [6, 9, 12]) t.px(cx + k, cy - 4, '#ffffff');
    // arco e braços
    const pronto = at || sk, mao = arcoLongo(t, mx, my, an, at ? 19 : sk ? 17 : 8, pronto);
    braco(t, I + 4, -38 + Y, mx, my, M.ferrugem, M.couro, 2.8);
    const [hx, hy] = pronto ? mao : pose === 'hit' ? [-15, -26] : [-7 + b.t % 3, -21 + Y];
    braco(t, I - 4, -38 + Y, hx, hy, M.ferrugem, M.couro, 3); t.elip(I - 5, -40 + Y, 5, 3.8, M.lobo);
  },

  alquimista(t, pose) { // óculos de latão, avental e mochila de frascos
    const b = corpo(pose), I = b.incl, Y = b.dy + 2, o = b.t % 2, at = pose === 'ataque', sk = pose === 'skill';
    // mochila
    frasco(t, I - 17, -46 + Y, 'verde', 4.2); frasco(t, I - 10, -45 + Y, 'ambar', 3.4);
    t.poli([[I - 21, -42 + Y], [I - 5, -42 + Y], [I - 5, -22 + Y], [I - 20, -22 + Y]], M.madeira); t.linha(I - 20, -36 + Y, I - 6, -36 + Y, M.ouro[1], 2); t.elip(I - 16, -28 + Y, 3.6, 3.6, LIQ.rosa); t.linha(I - 20, -24 + Y, I - 12, -24 + Y, M.couro[1]);
    const [fx, fy] = M4(pose, [12, -29 + Y], [I + 10, -27], [14, -54], [5, -38]);
    braco(t, I + 4, -37 + Y, fx, fy, M.vinho, M.couro, 2.7);
    if (!at) frasco(t, fx + 2, fy - 4, sk ? 'rosa' : 'verde', sk ? 4.6 : 3.8);
    perna(t, b, b.pt, M.breu, M.couro, 3); perna(t, b, b.pf, M.trapo, M.couro, 3.1);
    // casaco e avental
    t.poli([[I - 6, -41 + Y], [I + 6, -41 + Y], [I * .5 + 6, -26 + Y], [10 + o, -11], [3, -9 + o], [-3, -8], [-11 - o - (at ? 4 : 0), -11], [I * .5 - 6, -26 + Y]], M.vinho);
    t.poli([[I, -38 + Y], [I + 5, -38 + Y], [I * .5 + 7, -25 + Y], [8, -10], [1, -9], [I * .5 + 1, -25 + Y]], M.couro, { semLinha: 1 });
    t.linha(I * .5 - 6, -26 + Y, I * .5 + 6, -26 + Y, M.couro[0], 2); t.px(I * .5 + 3, -26 + Y, M.ouro[3]);
    frasco(t, I * .5 - 4, -20 + Y, 'ambar', 2.4);
    // cabeça: coque claro e óculos
    const cx = I + 2 + b.cab, cy = -47 + Y;
    t.elip(cx - 7, cy - 8, 4.4, 4.2, M.cabeloR); t.linha(cx - 11, cy - 13, cx - 2, cy - 5, M.ouro[2]);
    t.elip(cx + 1, cy, 6.4, 6.6, M.pele);
    t.poli([[cx - 7, cy + 5], [cx - 8, cy - 3], [cx - 4, cy - 9], [cx + 3, cy - 10], [cx + 8, cy - 7], [cx + 7, cy - 5], [cx + 1, cy - 6], [cx - 2, cy - 1], [cx - 3, cy + 6]], M.cabeloR);
    t.linha(cx - 7, cy - 1, cx + 2, cy - 1, M.couro[0], 2);
    t.elip(cx + 3, cy - 1, 2.6, 2.6, M.ouro, { semLinha: 1 }); t.elip(cx + 8, cy - 1, 1.4, 2.6, M.ouro, { semLinha: 1 }); t.elip(cx + 3, cy - 1, 1.6, 1.6, ['#1f8a7a', '#48d0b0', '#a8ffe0', '#ffffff'], { semLinha: 1 }); t.linha(cx + 8, cy - 2, cx + 8, cy, '#a8ffe0');
    t.linha(cx + 4, cy + 4, cx + 6, cy + 4, M.rubro[2]);
    t.poli([[I - 5, -42 + Y], [I + 6, -42 + Y], [I + 5, -38 + Y], [I - 4, -38 + Y]], M.creme);
    // braço que arremessa
    const [mx, my] = M4(pose, [-8 + b.t % 3, -23 + Y], [I + 18, -42], [-12, -34], [-16, -26]);
    if (at) { frasco(t, mx + 8, my - 5, 'verde', 4.6); t.linha(mx + 1, my - 9, mx + 3, my - 11, LIQ.verde[2]); t.px(mx - 2, my - 10, LIQ.verde[1]); }
    braco(t, I - 4, -37 + Y, mx, my, M.vinho, M.couro, 2.9);
  },

  guerreiro(t, pose) {
    const b = corpo(pose), I = b.incl, Y = b.dy, o = b.t % 2;
    // capa
    t.poli([[I - 8, -44 + Y], [I + 2, -45 + Y], [0, -20], [-9 - o * 2, -6 + o], [-13 - o * 2, -9], [-18 - (pose === 'ataque' ? 8 : 0), -5 - o], [-15, -26]], M.rubro, { luz: -.15 });
    // escudo no braço de trás
    const [ex, ey] = M4(pose, [15, -27 + Y], [13, -30], [17, -24], [2, -22]);
    perna(t, b, b.pt, M.ferro, M.ferro, 3.8);
    perna(t, b, b.pf, M.aco, M.aco, 4);
    braco(t, I + 5, -40 + Y, ex, ey, M.ferro, M.ferro);
    // torso e saiote
    t.poli([[I - 9, -44 + Y], [I + 8, -44 + Y], [I + 9, -34 + Y], [6 + I * .4, -23 + Y], [-7 + I * .4, -23 + Y]], M.aco);
    t.poli([[I * .6 - 5, -40 + Y], [I * .6 + 7, -40 + Y], [I * .3 + 8, -14 + Y], [I * .3 + 2, -11 + Y], [I * .3 - 7, -15 + Y]], M.rubro);
    t.linha(I * .4 - 7, -25 + Y, I * .4 + 8, -25 + Y, M.couro[1], 3); t.px(I * .4 + 2, -24 + Y, M.ouro[3]); t.px(I * .4 + 3, -24 + Y, M.ouro[2]);
    // escudo
    t.poli([[ex - 6, ey - 11], [ex + 8, ey - 11], [ex + 8, ey + 3], [ex + 1, ey + 12], [ex - 6, ey + 3]], M.ferro);
    t.poli([[ex - 4, ey - 9], [ex + 6, ey - 9], [ex + 6, ey + 2], [ex + 1, ey + 9], [ex - 4, ey + 2]], M.rubro, { semLinha: 1 });
    t.linha(ex + 1, ey - 8, ex + 1, ey + 6, M.ouro[2]); t.linha(ex - 3, ey - 3, ex + 5, ey - 3, M.ouro[2]);
    // elmo com fresta e penacho
    const cx = I + 2 + b.cab, cy = -52 + Y;
    t.poli([[cx - 2, cy - 8], [cx - 8, cy - 14 + o], [cx - 15, cy - 9], [cx - 13, cy + 1 + o], [cx - 8, cy - 4]], M.rubro);
    t.poli([[cx - 7, cy - 5], [cx - 3, cy - 10], [cx + 4, cy - 10], [cx + 9, cy - 4], [cx + 8, cy + 6], [cx + 3, cy + 9], [cx - 6, cy + 7]], M.aco);
    t.linha(cx + 1, cy - 1, cx + 8, cy - 1, TINTA, 2); t.linha(cx + 5, cy + 2, cx + 5, cy + 6, M.ferro[0]);
    t.linha(cx - 2, cy - 9, cx + 6, cy - 3, M.ouro[2]); t.px(cx + 4, cy - 1, '#ffd36a');
    // braço da espada
    const [mx, my, a] = M4(pose, [-9 + b.t % 3, -24 + Y, -118], [I + 20, -33, 8], [4, -62, -62], [-20, -32, -150]);
    if (pose === 'ataque') lamina(t, mx, my, a, 30, M.aco, 2.6);
    else lamina(t, mx, my, a, 28, M.aco, 2.4);
    braco(t, I - 6, -39 + Y, mx, my, M.aco, M.ferro, 3.3);
    t.elip(I - 7, -41 + Y, 5.5, 4.6, M.aco); t.linha(I - 11, -38 + Y, I - 3, -38 + Y, M.ouro[1]);
  },

  ladina(t, pose) {
    const b = corpo(pose), I = b.incl + (pose === 'ataque' ? 2 : 1), Y = b.dy + 3, o = b.t % 2;
    t.poli([[I - 6, -42 + Y], [I + 3, -42 + Y], [-1, -22], [-9, -12 - o], [-13, -15], [-19 - (pose === 'ataque' ? 9 : o * 2), -9 - (pose === 'ataque' ? 8 : 0)], [-13, -28]], M.verde, { luz: -.2 });
    const [fx, fy, fa] = M4(pose, [15, -25 + Y, -35], [I + 10, -24, 35], [16, -44, -80], [4, -44, -60]);
    braco(t, I + 4, -38 + Y, fx, fy, M.couro, M.couro, 2.6); lamina(t, fx, fy, fa, 15, M.aco, 1.5, M.ferro);
    perna(t, b, b.pt, M.breu, M.couro, 3); perna(t, b, b.pf, M.trapo, M.couro, 3.1);
    t.poli([[I - 6, -41 + Y], [I + 6, -41 + Y], [I + 6, -32 + Y], [5 + I * .4, -20 + Y], [-5 + I * .4, -20 + Y], [I - 5, -31 + Y]], M.couro);
    t.linha(I - 4, -39 + Y, I * .4 + 5, -24 + Y, M.ouro[1]); t.linha(I * .4 - 5, -23 + Y, I * .4 + 5, -23 + Y, M.couro[0], 2);
    t.elip(I * .4 + 3, -19 + Y, 2.5, 3, M.couro); t.px(I * .4 + 3, -20 + Y, M.ouro[3]);
    // capuz, rosto, lenço
    const cx = I + 2 + b.cab, cy = -48 + Y;
    t.elip(cx + 2, cy + 1, 6, 6.5, M.pele);
    t.linha(cx - 2, cy + 3, cx + 8, cy + 3, M.rubro[2]); t.linha(cx - 1, cy + 4, cx + 7, cy + 4, M.rubro[1]); t.linha(cx, cy + 5, cx + 6, cy + 5, M.rubro[1]);
    t.linha(cx + 2, cy, cx + 6, cy, TINTA); t.px(cx + 3, cy, '#c8f7b0'); t.px(cx + 6, cy, '#c8f7b0');
    t.linha(cx + 1, cy - 3, cx + 5, cy - 5, M.cabeloR[2], 2);
    t.poli([[cx - 10, cy - 1], [cx - 5, cy - 9], [cx + 3, cy - 11], [cx + 9, cy - 6], [cx + 7, cy - 5], [cx + 1, cy - 5], [cx - 1, cy + 1], [cx + 1, cy + 8], [cx - 7, cy + 8]], M.verde);
    const [mx, my, a] = M4(pose, [8, -20 + Y, 20], [I + 20, -34, -4], [-6, -58, -125], [-16, -22, 160]);
    lamina(t, mx, my, a, 17, M.aco, 1.7, M.ouro);
    braco(t, I - 4, -37 + Y, mx, my, M.verde, M.couro, 2.7);
  },

  arcanista(t, pose) {
    const b = corpo(pose), I = b.incl, Y = b.dy, o = b.t % 2;
    const [fx, fy] = M4(pose, [12, -27 + Y], [I + 14, -36], [15, -52], [5, -42]);
    braco(t, I + 4, -38 + Y, fx, fy, M.azul, M.pele, 2.8);
    if (pose === 'ataque' || pose === 'skill') { t.elip(fx + 5, fy - 2, 4.5, 4.5, ['#2a4ca0', '#58a0f0', '#a8e4ff', '#ffffff']); }
    t.poli([[b.pf[0] - 3, b.pf[1] - 5], [b.pf[0] + 7, b.pf[1] - 1], [b.pf[0] + 7, 1], [b.pf[0] - 3, 1]], M.couro);
    t.poli([[b.pt[0] - 3, b.pt[1] - 5], [b.pt[0] + 5, b.pt[1] - 1], [b.pt[0] + 5, 1], [b.pt[0] - 3, 1]], M.couro);
    // manto
    t.poli([[I - 7, -42 + Y], [I + 7, -42 + Y], [I * .5 + 7, -26 + Y], [Math.max(12 + o, b.pf[0] + 1), -3], [4, -5 + o], [-3, -2], [-12 - o, -4], [I * .5 - 7, -26 + Y]], M.azul);
    t.poli([[I + 1, -41 + Y], [I + 6, -41 + Y], [I * .5 + 5, -25 + Y], [8, -5], [2, -5]], M.roxo, { semLinha: 1 });
    t.linha(I + 1, -40 + Y, 2, -6, M.ouro[2]); t.linha(I * .5 - 6, -26 + Y, I * .5 + 7, -26 + Y, M.ouro[1], 2);
    t.px(-6, -8, M.ouro[3]); t.px(-8, -14, M.ouro[2]); t.px(-4, -17, M.ouro[2]);
    // barba, rosto e chapelão
    const cx = I + 2 + b.cab, cy = -48 + Y;
    t.elip(cx + 1, cy, 6, 6, M.pele);
    t.poli([[cx - 3, cy + 1], [cx + 8, cy + 1], [cx + 7, cy + 9], [cx + 3, cy + 16 + o], [cx - 2, cy + 8]], M.osso);
    t.px(cx + 4, cy - 2, TINTA); t.px(cx + 7, cy - 2, TINTA); t.linha(cx + 7, cy, cx + 8, cy, M.pele[1]);
    t.poli([[cx - 6, cy - 5], [cx - 5, cy - 14], [cx - 11, cy - 22], [cx - 4, cy - 22], [cx + 4, cy - 14], [cx + 8, cy - 5]], M.azul);
    t.elip(cx + 1, cy - 4, 13, 3, M.azul); t.linha(cx - 5, cy - 7, cx + 7, cy - 7, M.ouro[2], 2); t.px(cx + 3, cy - 7, '#a8e4ff'); t.px(cx + 3, cy - 6, '#58a0f0');
    // cajado
    const [mx, my, a] = M4(pose, [-11, -27 + Y, -86], [-10, -30, -50], [-12, -38, -95], [-18, -28, -125]);
    const [px, py] = polar(mx, my, a, 28), [qx, qy] = polar(mx, my, a + 180, 24);
    t.membro(qx, qy, px, py, 1.1, 1.5, M.madeira);
    const [rx, ry] = polar(px, py, a + 60, 4), [sx, sy] = polar(px, py, a - 60, 4);
    t.membro(px, py, rx, ry, 1.3, 1, M.madeira); t.membro(px, py, sx, sy, 1.3, 1, M.madeira);
    const [gx, gy] = polar(px, py, a, 4); t.elip(gx, gy, 3.4, 3.4, ['#1c3f9a', '#3f86e0', '#8fd6ff', '#f2ffff']);
    braco(t, I - 4, -38 + Y, mx, my, M.azul, M.pele, 3.4);
  },

  curandeira(t, pose) {
    const b = corpo(pose), I = b.incl, Y = b.dy + 1, o = b.t % 2;
    // véu / capa
    t.poli([[I - 7, -52 + Y], [I + 1, -54 + Y], [-4, -22], [-11 - o, -8], [-17, -11], [-12, -32]], M.ouro, { luz: -.2 });
    const [fx, fy] = M4(pose, [12, -30 + Y], [I + 12, -38], [14, -56], [4, -40]);
    braco(t, I + 3, -38 + Y, fx, fy, M.creme, M.pele, 2.8);
    t.poli([[b.pf[0] - 3, b.pf[1] - 5], [b.pf[0] + 6, b.pf[1] - 1], [b.pf[0] + 6, 1], [b.pf[0] - 3, 1]], M.couro);
    t.poli([[b.pt[0] - 3, b.pt[1] - 5], [b.pt[0] + 5, b.pt[1] - 1], [b.pt[0] + 5, 1], [b.pt[0] - 3, 1]], M.couro);
    t.poli([[I - 6, -41 + Y], [I + 6, -41 + Y], [I * .5 + 5, -27 + Y], [Math.max(11 + o, b.pf[0] + 1), -3], [2, -2], [-11 - o, -4], [I * .5 - 5, -27 + Y]], M.creme);
    t.poli([[I, -40 + Y], [I + 5, -40 + Y], [7, -4], [1, -4]], M.rubro, { semLinha: 1 });
    t.linha(I * .5 - 5, -27 + Y, I * .5 + 5, -27 + Y, M.ouro[2], 2); t.linha(3, -20, 5, -20, M.ouro[3]); t.linha(4, -22, 4, -16, M.ouro[3]);
    const cx = I + 2 + b.cab, cy = -47 + Y;
    t.elip(cx + 1, cy, 6, 6.5, M.pele);
    t.px(cx + 4, cy, TINTA); t.px(cx + 7, cy, TINTA); t.px(cx + 4, cy - 2, M.couro[1]); t.linha(cx + 4, cy + 4, cx + 5, cy + 4, M.rubro[2]);
    t.linha(cx, cy - 5, cx + 6, cy - 4, M.cabeloR[2], 2);
    t.poli([[cx - 8, cy + 9], [cx - 8, cy - 4], [cx - 2, cy - 10], [cx + 5, cy - 9], [cx + 8, cy - 5], [cx + 1, cy - 5], [cx - 1, cy + 1], [cx, cy + 9]], M.creme);
    t.linha(cx - 6, cy - 6, cx + 7, cy - 6, M.ouro[2]);
    // cajado-lanterna
    const [mx, my, a] = M4(pose, [-10, -27 + Y, -97], [I + 8, -36, -18], [-8, -44, -95], [-16, -28, -120]);
    const [px, py] = polar(mx, my, a, 26), [qx, qy] = polar(mx, my, a + 180, 23);
    t.membro(qx, qy, px, py, 1.1, 1.1, M.ouro); const lado = pose === 'ataque' ? 6 : -6;
    t.membro(px, py, px + lado, py - 1, 1, 1, M.ouro);
    const lx = px + lado, ly = py + 6;
    t.poli([[lx - 4, ly - 4], [lx + 4, ly - 4], [lx + 3, ly + 5], [lx - 3, ly + 5]], ['#c4681c', '#f2a23a', '#ffe07a', '#fffbe0']);
    t.linha(lx - 4, ly - 4, lx + 4, ly - 4, M.ouro[1], 2); t.linha(lx - 3, ly + 5, lx + 3, ly + 5, M.ouro[1]);
    braco(t, I - 4, -38 + Y, mx, my, M.creme, M.pele, 3.1);
  },

  // --- inimigos (desenhados olhando para a direita e espelhados) ---
  esqueleto(t, pose, arq) {
    const b = corpo(pose), I = b.incl + 1, Y = b.dy + 2;
    const ossoPerna = pe => { t.membro(I * .3 + (pe === b.pf ? 2 : -2), -22 + Y, pe[0] + 1, pe[1] - 11, 1.8, 1.6, M.osso); t.membro(pe[0] + 1, pe[1] - 11, pe[0], pe[1] - 2, 1.6, 1.3, M.osso); t.linha(pe[0] - 1, pe[1], pe[0] + 5, pe[1], M.osso[2], 1); };
    if (!arq) { // escudo redondo quebrado
      const [ex, ey] = M4(pose, [14, -27 + Y], [8, -26], [16, -30], [2, -20]);
      t.membro(I + 4, -38 + Y, ex, ey, 1.6, 1.4, M.osso);
      ossoPerna(b.pt); ossoPerna(b.pf); dorso();
      t.elip(ex + 1, ey, 8, 9, M.madeira); t.elip(ex + 2, ey, 2.6, 2.8, M.ferro); t.linha(ex - 5, ey - 5, ex + 2, ey - 8, M.ferro[2]); t.linha(ex - 3, ey + 6, ex + 4, ey + 2, TINTA);
    } else { ossoPerna(b.pt); ossoPerna(b.pf); dorso(); }
    function dorso() {
      t.poli([[I - 4, -27 + Y], [I + 6, -27 + Y], [6, -11], [2, -15], [-2, -9], [-6, -13]], arq ? M.roxo : M.trapo);
      t.membro(I * .5, -23 + Y, I, -40 + Y, 1.5, 1.5, M.osso);
      for (let k = 0; k < 4; k++) t.linha(I - 5 + (k > 2 ? 1 : 0), -38 + Y + k * 3, I + 6 - (k > 2 ? 2 : 0), -39 + Y + k * 3, k % 2 ? M.osso[2] : M.osso[3], 1), t.linha(I - 5, -37 + Y + k * 3, I + 5, -38 + Y + k * 3, M.osso[0]);
      t.membro(I - 6, -40 + Y, I + 6, -41 + Y, 1.7, 1.7, M.osso);
      if (!arq) t.poli([[I - 9, -43 + Y], [I - 2, -44 + Y], [I - 2, -37 + Y], [I - 9, -35 + Y]], M.ferro);
    }
    const cx = I + 3 + b.cab, cy = -49 + Y;
    t.elip(cx, cy - 1, 7, 6.6, M.osso); t.poli([[cx - 1, cy + 3], [cx + 7, cy + 2], [cx + 6, cy + 8], [cx + 1, cy + 8]], M.osso);
    t.linha(cx + 1, cy - 2, cx + 2, cy - 2, TINTA, 3); t.linha(cx + 5, cy - 2, cx + 6, cy - 2, TINTA, 3);
    t.px(cx + 2, cy - 1, '#ff7b3a'); t.px(cx + 6, cy - 1, '#ff7b3a'); t.px(cx + 4, cy + 2, TINTA);
    for (let k = 0; k < 3; k++) t.px(cx + 2 + k * 2, cy + 5, TINTA);
    t.linha(cx - 5, cy - 4, cx - 2, cy - 1, M.osso[0]);
    if (arq) {
      t.poli([[cx - 9, cy + 5], [cx - 8, cy - 6], [cx - 1, cy - 10], [cx + 6, cy - 7], [cx, cy - 5], [cx - 3, cy], [cx - 2, cy + 7]], M.roxo);
      const [mx, my] = M4(pose, [12, -31 + Y], [I + 12, -37], [12, -44], [4, -24]);
      t.membro(I + 4, -39 + Y, mx, my, 1.6, 1.4, M.osso);
      const an = pose === 'skill' ? -35 : 0;
      for (let k = -5; k <= 5; k++) { const [ax, ay] = polar(mx - 6, my, k * 13 + an, 9), [zx, zy] = polar(mx - 6, my, (k + 1) * 13 + an, 9); if (k < 5) t.membro(ax + 1, ay * 1 + (ay - my) * .6, zx + 1, zy + (zy - my) * .6, 1.1, 1.1, M.madeira); }
      const puxa = pose === 'skill' || pose.startsWith('idle') ? 9 : 2;
      const [c1x, c1y] = polar(mx - 6, my, -65 + an, 9), [c2x, c2y] = polar(mx - 6, my, 65 + an, 9);
      t.linha(c1x, c1y + (c1y - my) * .6, mx - puxa, my, '#cfc8b0'); t.linha(mx - puxa, my, c2x, c2y + (c2y - my) * .6, '#cfc8b0');
      if (pose !== 'ataque' && pose !== 'hit') { const [tx, ty] = polar(mx, my, an, 8); t.linha(mx - puxa, my, tx, ty, M.madeira[3]); t.px(tx, ty, '#e8eef0'); }
      t.membro(I - 5, -39 + Y, mx - puxa - 1, my, 1.6, 1.4, M.osso);
    } else {
      const [mx, my, a] = M4(pose, [-8, -22 + Y, -60], [I + 18, -34, 14], [0, -58, -50], [-18, -30, -160]);
      lamina(t, mx, my, a, 24, ['#2a1c1c', '#5a3a30', '#93705a', '#cdbb9c'], 2, M.ferro);
      const ex = (I - 6 + mx) / 2 - 3, ey = (-39 + Y + my) / 2 + 2;
      t.membro(I - 6, -39 + Y, ex, ey, 1.7, 1.5, M.osso); t.membro(ex, ey, mx, my, 1.5, 1.5, M.osso);
    }
  },
  arqueiro(t, pose) { DESENHO.esqueleto(t, pose, true); },

  cultista(t, pose) {
    const b = corpo(pose), I = b.incl, Y = b.dy + 1, o = pose === 'idle1' ? 1 : 0;
    const [fx, fy] = M4(pose, [13, -32 + Y], [I + 14, -36], [13, -50], [6, -40]);
    braco(t, I + 4, -38 + Y, fx, fy, M.breu, M.osso, 3.2);
    t.poli([[fx - 2, fy - 2], [fx + 3, fy - 2], [fx + 3, fy - 8], [fx - 2, fy - 8]], M.creme); t.elip(fx + .5, fy - 11, 1.6, 2.6, ['#1a7a5a', '#38d08a', '#a8ffc8', '#fff']);
    t.poli([[I - 8, -43 + Y], [I + 7, -43 + Y], [I * .5 + 8, -22 + Y], [12, -1], [7, -4 + o], [2, 0], [-4, -3 - o], [-9, 0], [-14, -3], [I * .5 - 8, -24 + Y]], M.roxo, { luz: -.12 });
    t.poli([[I, -41 + Y], [I + 6, -41 + Y], [6, -3], [1, -6]], M.breu, { semLinha: 1 });
    t.linha(I * .5 - 8, -25 + Y, I * .5 + 8, -24 + Y, M.osso[1], 2); t.membro(I * .5 + 2, -22 + Y, 3, -14, .9, .9, M.osso);
    const cx = I + 3 + b.cab, cy = -48 + Y;
    t.poli([[cx - 9, cy + 9], [cx - 9, cy - 3], [cx - 5, cy - 12], [cx + 1, cy - 14], [cx + 8, cy - 5], [cx + 8, cy + 4], [cx + 4, cy + 9]], M.roxo);
    t.elip(cx + 3, cy, 4.6, 6, ['#050409', '#050409', '#0b0812', '#15101f'], { semLinha: 1 });
    t.linha(cx + 1, cy - 1, cx + 2, cy - 1, '#62ffb0'); t.linha(cx + 5, cy - 1, cx + 6, cy - 1, '#62ffb0'); t.px(cx + 1, cy - 2, '#1f8a62'); t.px(cx + 6, cy - 2, '#1f8a62');
    const [mx, my, a] = M4(pose, [-9, -21 + Y, 60], [I + 16, -30, 10], [-10, -52, -110], [-17, -26, 170]);
    lamina(t, mx, my, a, 14, M.osso, 1.6, M.ferro); braco(t, I - 5, -38 + Y, mx, my, M.roxo, M.osso, 3.6);
  },

  rato(t, pose) {
    const at = pose === 'ataque', hi = pose === 'hit', sk = pose === 'skill', k = pose.startsWith('anda') ? +pose[4] : 0;
    const X = at ? 12 : hi ? -8 : 0, Y = (pose === 'idle1' ? 1 : 0) + (at ? -7 : sk ? -4 : 0), p = [[0, 0], [4, -2], [0, 0], [-4, -2]][k];
    t.linha(X - 18, -10 + Y, X - 26, -7, M.pele[1], 2); t.linha(X - 26, -7, X - 33, -13 + (pose === 'idle1' ? 2 : 0), M.pele[1], 2);
    for (const [lx, s] of [[-10, -1], [9, -1]]) t.membro(X + lx, -10 + Y, X + lx + 4 + p[0] * s, at ? -3 : 0, 2.4, 1.4, M.breu);
    t.elip(X - 6, -13 + Y, 14, 9.5, M.pelo);
    t.elip(X + 7, -14 + Y, 9, 7.5, M.pelo);
    for (const [lx, s] of [[-13, 1], [6, 1]]) { t.membro(X + lx, -9 + Y, X + lx + 4 + p[0] * s, (at ? -2 : 0), 3, 1.5, M.pelo); t.linha(X + lx + 4 + p[0] * s, at ? -1 : 0, X + lx + 8 + p[0] * s, at ? -1 : 0, M.pele[2]); }
    for (let i = 0; i < 6; i++) t.linha(X - 15 + i * 4, -20 + Y - (i % 2), X - 17 + i * 4, -23 + Y - (i % 2), M.pelo[0], 1);
    const hy = -17 + Y - (sk ? 5 : 0);
    t.elip(X + 12, hy - 7, 3.6, 4, M.pele);
    t.poli([[X + 9, hy - 6], [X + 17, hy - 6], [X + 27, hy + 2], [X + 26, hy + 5], [X + 12, hy + 7], [X + 8, hy + 3]], M.pelo);
    t.elip(X + 9, hy - 6, 3, 3.6, M.pele);
    if (at || sk) t.poli([[X + 15, hy + 6], [X + 25, hy + 6], [X + 21, hy + 11], [X + 14, hy + 10]], M.rubro);
    t.linha(X + 23, hy + 5, X + 23, hy + 8, '#fff6d0'); t.linha(X + 21, hy + 5, X + 21, hy + 7, '#e8dcb0');
    t.px(X + 27, hy + 2, '#e88a7a'); t.linha(X + 16, hy - 2, X + 17, hy - 2, '#ff4a3a', 2); t.px(X + 17, hy - 2, '#ffd0a0');
  },

  goblin(t, pose) {
    t.dy += 2;
    const b = corpo(pose), I = b.incl, Y = b.dy + 8, o = b.t % 2;
    const [fx, fy] = M4(pose, [10, -20 + Y], [I + 6, -22], [12, -40], [2, -30]);
    braco(t, I + 4, -30 + Y, fx, fy, M.goblin, M.goblin, 2.2);
    for (const pe of [b.pt, b.pf]) { t.membro(pe === b.pf ? 2 : -2, -18 + Y, pe[0] * .8, pe[1] - 3, 2.4, 1.8, M.goblin); t.linha(pe[0] * .8 - 2, pe[1] - 1, pe[0] * .8 + 5, pe[1] - 1, M.goblin[1], 2); }
    t.poli([[I - 6, -33 + Y], [I + 6, -33 + Y], [7, -15 + Y], [2, -11 + Y + o], [-7, -15 + Y]], M.couro);
    t.linha(I - 5, -31 + Y, 5, -19 + Y, M.couro[3]);
    const cx = I + 2 + b.cab, cy = -39 + Y;
    t.poli([[cx - 4, cy], [cx - 17, cy - 7], [cx - 5, cy - 5]], M.goblin);
    t.elip(cx, cy, 8, 7, M.goblin); t.poli([[cx + 5, cy - 1], [cx + 13, cy + 2], [cx + 5, cy + 4]], M.goblin);
    t.linha(cx + 2, cy - 2, cx + 4, cy - 2, '#ffe25a', 2); t.px(cx + 4, cy - 1, TINTA); t.linha(cx, cy + 5, cx + 6, cy + 5, TINTA); t.px(cx + 2, cy + 4, '#fff'); t.px(cx + 5, cy + 4, '#fff');
    t.poli([[cx - 8, cy - 3], [cx - 3, cy - 10], [cx + 5, cy - 9], [cx + 7, cy - 4]], M.rubro);
    const [mx, my, a] = M4(pose, [-7, -18 + Y, -70], [I + 15, -24, 10], [-2, -44, -60], [-14, -22, -160]);
    const [qx, qy] = polar(mx, my, a, 17); t.membro(mx, my, qx, qy, 1.3, 3.6, M.madeira); braco(t, I - 4, -30 + Y, mx, my, M.goblin, M.goblin, 2.4);
  },

  coveiro(t, pose) { // chefe: corcunda enorme, pá de ferro, lápide acorrentada nas costas
    const b = corpo(pose), I = b.incl, Y = b.dy, o = pose === 'idle1' ? 1 : 0;
    // lápide
    t.poli([[I - 33, -66 + Y], [I - 26, -76 + Y], [I - 14, -76 + Y], [I - 8, -66 + Y], [I - 10, -30 + Y], [I - 30, -28 + Y]], M.ferro, { luz: -.1 });
    t.linha(I - 21, -70 + Y, I - 21, -54 + Y, M.ferro[0], 1); t.linha(I - 26, -65 + Y, I - 16, -65 + Y, M.ferro[0], 1); t.linha(I - 28, -48 + Y, I - 22, -42 + Y, TINTA);
    for (let k = 0; k < 4; k++) t.px(I - 30 + k * 2, -33 + Y - k, M.goblin[2]);
    const [fx, fy] = M4(pose, [22, -24 + Y], [I + 18, -34], [20, -62], [8, -22]);
    t.membro(I + 8, -56 + Y, (I + 8 + fx) / 2, (-56 + fy) / 2 + 5, 6, 5, M.trapo); t.membro((I + 8 + fx) / 2, (-56 + fy) / 2 + 5, fx, fy, 5, 3.5, M.pele);
    // pernas
    for (const pe of [b.pt, b.pf]) { const s = pe === b.pf ? 1 : -1; t.membro(s * 6, -26 + Y, pe[0] * 1.6, pe[1] - 5, 7, 5, pe === b.pf ? M.trapo : M.breu); t.poli([[pe[0] * 1.6 - 6, pe[1] - 8], [pe[0] * 1.6 + 5, pe[1] - 8], [pe[0] * 1.6 + 11, pe[1] - 2], [pe[0] * 1.6 + 11, 1], [pe[0] * 1.6 - 6, 1]], M.couro); }
    // tronco
    t.poli([[I - 18, -64 + Y], [I - 4, -72 + Y], [I + 12, -64 + Y], [I + 17, -46 + Y], [14, -22 + Y], [16, -12], [6, -16 + o], [0, -9], [-8, -15 - o], [-16, -10], [-15, -26 + Y]], M.trapo);
    t.poli([[I - 2, -60 + Y], [I + 12, -58 + Y], [I + 14, -44 + Y], [13, -26 + Y], [0, -25 + Y]], M.couro, { luz: -.05 });
    t.linha(-14, -27 + Y, 15, -26 + Y, M.couro[0], 4); t.elip(4, -25 + Y, 3.4, 3.2, M.ouro);
    for (let k = 0; k < 9; k++) { const x = I - 17 + k * 3.6, y = -64 + Y + k * 3.6; t.elip(x, y, 2.3, 1.6, M.ferro); } // corrente
    // caveiras no cinto
    t.elip(-8, -21 + Y, 3.6, 3.4, M.osso); t.px(-9, -21 + Y, TINTA); t.px(-7, -21 + Y, TINTA);
    // cabeça: capuz fundo, barba de raízes, olhos âmbar
    const cx = I + 13 + b.cab, cy = -66 + Y;
    t.poli([[cx - 13, cy + 10], [cx - 13, cy - 4], [cx - 6, cy - 13], [cx + 4, cy - 14], [cx + 11, cy - 5], [cx + 10, cy + 6], [cx + 3, cy + 12]], M.breu);
    t.elip(cx + 3, cy, 6, 8, ['#060409', '#060409', '#0d0910', '#1b1216'], { semLinha: 1 });
    t.poli([[cx - 2, cy + 5], [cx + 9, cy + 4], [cx + 7, cy + 15], [cx + 3, cy + 21 + o], [cx, cy + 14]], M.osso);
    t.linha(cx, cy - 2, cx + 2, cy - 1, '#ffb13a', 2); t.linha(cx + 6, cy - 1, cx + 8, cy - 2, '#ffb13a', 2); t.px(cx + 1, cy - 1, '#fff3c0'); t.px(cx + 7, cy - 1, '#fff3c0');
    // pá
    const [mx, my, a] = M4(pose, [-14, -30 + Y, -101], [I + 24, -36, 14], [0, -60, -158], [-24, -36, -115]);
    const [px, py] = polar(mx, my, a, pose === 'ataque' ? 14 : 34), [qx, qy] = polar(mx, my, a + 180, 26);
    t.membro(qx, qy, px, py, 1.7, 1.7, M.madeira);
    const n = polar(0, 0, a + 90, 7), e1 = polar(px, py, a, 4), e2 = polar(px, py, a, 15), e3 = polar(px, py, a, 21);
    t.poli([[px + n[0], py + n[1]], [e2[0] + n[0], e2[1] + n[1]], [e3[0], e3[1]], [e2[0] - n[0], e2[1] - n[1]], [px - n[0], py - n[1]]], M.ferro);
    t.linha(e1[0], e1[1], e2[0], e2[1], M.ferro[0]);
    const ex = (I - 13 + mx) / 2 - 4, ey = (-58 + my) / 2 + 4;
    t.membro(I - 12, -58 + Y, ex, ey, 8, 6, M.trapo); t.membro(ex, ey, mx, my, 5.5, 4, M.pele); t.elip(mx, my, 4.5, 4.5, M.pele);
    // lanterna verde
    t.linha(13, -25 + Y, 17, -22 + Y, M.ferro[2]); t.poli([[13, -21 + Y], [21, -21 + Y], [20, -11 + Y], [14, -11 + Y]], ['#1a7a5a', '#38d08a', '#a8ffc8', '#ffffff']); t.linha(13, -21 + Y, 21, -21 + Y, M.ferro[1], 2);
  },
};

const SPR = {}, BRANCO = {};
const ESPELHADOS = ['esqueleto', 'arqueiro', 'cultista', 'rato', 'goblin', 'coveiro', 'capitao', 'velador'];
// Heróis únicos: o desenho da classe com outros materiais (troca a paleta M só durante o desenho) e um adereço próprio
const GELO = ['#1c4a6a', '#4a9ac8', '#a0e0f8', '#ffffff'], PRATA = ['#3a3f58', '#7a84a8', '#bcc6e0', '#ffffff'], BRASA = ['#5a1410', '#c03a1a', '#f58a2a', '#ffe07a'], NEVE = ['#5a6078', '#98a2bc', '#d4dcea', '#ffffff'];
const cabeca = (pose, x, y) => { const b = corpo(pose); return [b.incl + 2 + b.cab + x, b.dy + y]; };
const ARTE_UNICO = {
  bastiao: ['guerreiro', { aco: M.ouro, ferro: ['#2a1a14', '#553a22', '#8a6234', '#c89a50'], rubro: M.azul, ouro: PRATA }, (t, p) => { // chifres de touro no elmo
    const [x, y] = cabeca(p, 1, -59); t.poli([[x - 5, y], [x - 11, y - 3], [x - 13, y - 11], [x - 8, y - 6], [x - 3, y - 4]], M.osso); t.poli([[x + 4, y], [x + 10, y - 3], [x + 13, y - 11], [x + 7, y - 6], [x + 2, y - 4]], M.osso); }],
  noturna: ['ladina', { verde: M.roxo, couro: M.trapo, aco: GELO, rubro: M.vinho, cabeloR: NEVE }, (t, p) => { // lua crescente presa ao capuz
    const [x, y] = cabeca(p, -6, -64); for (let a = 40; a <= 320; a += 10) { const [m, n] = polar(x, y, a, 6); t.linha(m, n, m, n + 1, a > 110 && a < 250 ? '#fff6c8' : '#e0b84a', 2); } }],
  aurea: ['alquimista', { vinho: M.ouro, madeira: M.roxo, cabeloR: NEVE, couro: ['#2a1420', '#5a2440', '#8a3a5a', '#c86a88'] }, (t, p) => { // coroa de frascos de luz
    const [x, y] = cabeca(p, 2, -62); t.linha(x - 6, y + 4, x + 6, y + 4, M.ouro[2], 2); for (const [k, h] of [[-6, 4], [-2, 7], [2, 7], [6, 4]]) { t.linha(x + k, y + 4, x + k, y + 4 - h, M.ouro[3]); t.elip(x + k, y + 3 - h, 1.6, 1.6, LIQ.rosa); } }],
  alvor: ['cacador', { lobo: NEVE, ferrugem: M.azul, pelo: NEVE, madeira: PRATA }, (t, p) => { // galhada de cervo
    const [x, y] = cabeca(p, 0, -62); for (const l of [-1, 1]) { const z = x + l * 3; t.membro(z, y + 3, z + l * 5, y - 7, 1.2, 1, M.osso); t.membro(z + l * 5, y - 7, z + l * 3, y - 14, 1, .7, M.osso); t.membro(z + l * 5, y - 7, z + l * 11, y - 11, 1, .7, M.osso); t.membro(z + l * 3, y - 3, z + l * 8, y - 3, .9, .6, M.osso); } }],
  geada: ['arcanista', { azul: GELO, roxo: M.azul, ouro: PRATA, osso: NEVE, madeira: PRATA }, (t, p) => { // cristais de gelo nas costas
    const b = corpo(p), x = b.incl - 8, y = b.dy - 40; for (const [dx, dy, h] of [[-3, 2, 13], [-8, 7, 11], [-11, 14, 8]]) t.poli([[x + dx + 3, y + dy + 2], [x + dx - 1, y + dy + 4], [x + dx - h * .6, y + dy - h], [x + dx + 2, y + dy - 3]], GELO); }],
  cinza: ['curandeira', { creme: M.trapo, ouro: BRASA, rubro: M.breu, cabeloR: NEVE }, (t, p) => { // auréola de brasa
    const [x, y] = cabeca(p, -1, -50); for (let a = 150; a <= 390; a += 8) { const [m, n] = polar(x, y, a, 14); t.linha(m, n, m, n, BRASA[2], 2); if (a % 40 < 8) { const [q, r] = polar(x, y, a, 18); t.linha(m, n, q, r, BRASA[3], 2); } } }],
};
// só existem na arte final (arte.js); o desenho daqui é o que aparece se ela falhar
DESENHO.infernal = DESENHO.arcanista; DESENHO.ceifeira = DESENHO.ladina; DESENHO.carcereiro = DESENHO.guerreiro; DESENHO.carcereiro2 = DESENHO.guerreiro; DESENHO.carcereiro3 = DESENHO.guerreiro;
for (const id in ARTE_UNICO) {
  const [base, troca, extra] = ARTE_UNICO[id];
  DESENHO[id] = (t, pose) => { const antes = { ...M }; Object.assign(M, troca); try { DESENHO[base](t, pose); } finally { Object.assign(M, antes); } extra(t, pose); };
}
// Elites: o desenho de um inimigo comum, maior e tingido. [base, cor]
const ELITES = { capitao: ['esqueleto', '#d8402c'], velador: ['cultista', '#ffb020'], sineiro: ['afogado', '#d08a30'], filhote: ['sapo', '#f0d860'], automor: ['automato', '#d8402c'], ultimahora: ['aprendiz', '#58b8ff'], cozinheiro: ['ferreiro', '#ffb020'], couracado: ['escoria', '#8fa8d8'] }, ELITE_ESC = 1.25;
function tinge(im, cor, w = im.width, h = im.height, e = 1, px = 0, py = 0) { // (px, py): ponto que fica parado ao aumentar
  const c = novoCanvas(w, h), g = c.getContext('2d'), k = w / im.width, poe = () => g.drawImage(im, px * k * (1 - e), py * k * (1 - e), w * e, h * e);
  g.imageSmoothingEnabled = false; poe();
  if (cor) { g.globalCompositeOperation = 'color'; g.globalAlpha = .55; g.fillStyle = cor; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'screen'; g.globalAlpha = .22; g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; poe(); }
  return c;
}
function montaSprites() {
  for (const tipo in DESENHO) {
    SPR[tipo] = {}; BRANCO[tipo] = {};
    for (const p of POSES) {
      const t = new Tela(CEL.w, CEL.h), inv = ESPELHADOS.includes(tipo);
      t.dx = PE.x; t.dy = PE.y;
      DESENHO[tipo](t, p); t.contorno();
      const c = SPR[tipo][p] = t.canvas(inv), b = BRANCO[tipo][p] = novoCanvas(CEL.w, CEL.h), g = b.getContext('2d');
      g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff4dc'; g.fillRect(0, 0, CEL.w, CEL.h);
    }
  }
  for (const id in ELITES) {
    const [base, cor] = ELITES[id], f = (im, k) => tinge(im, k, CEL.w * 2, CEL.h * 2, ELITE_ESC, CEL.w - 1 - PE.x, PE.y); SPR[id] = {}; BRANCO[id] = {};
    for (const p of POSES) { SPR[id][p] = f(SPR[base][p], cor); BRANCO[id][p] = f(BRANCO[base][p]); }
  }
  for (const t in R.SKINS) for (const v of R.SKINS[t].slice(1)) { SPR[v] = { ...SPR[t] }; BRANCO[v] = { ...BRANCO[t] }; } // se a arte final não carregar, fica o desenho da classe
}
// Arte final (arte.js): o dobro da definição, no mesmo espaço da tela. Quem ainda não tem segue desenhado por código.
const QUADROS_ARTE = [...POSES.slice(0, 6), 'ataque', 'skill', 'hit', 'esquiva'], QUADROS_ARCO = ['puxa0', 'puxa1', 'puxa2', 'puxa3', 'solta']; // os do arco vêm no fim da folha, só no caçador
// Chefe com arte final: quadro maior, porque o golpe alcança longe
const QUADROS_CHEFE = ['idle0', 'idle1', 'prepara', 'ataque', 'skill', 'hit', 'esquiva'], CHEFAO = { w: 376, h: 282, x: 74, y: 43, esc: 1.3 }; // esc: quanto o chefe com arte final é maior que os desenhados por código
async function carregaArte() {
  await Promise.all(Object.entries(ARTE).map(async ([tipo, src]) => {
    const im = new Image(); im.src = src; await im.decode();
    const chefe = im.height === CHEFAO.h, w = chefe ? CHEFAO.w : CEL.w * 2;
    const corta = i => { const c = novoCanvas(w, im.height); c.getContext('2d').drawImage(im, -i * c.width, 0); return c; };
    (chefe ? QUADROS_CHEFE : im.width > w * 10 ? [...QUADROS_ARTE, ...QUADROS_ARCO] : QUADROS_ARTE).forEach((p, i) => {
      const c = SPR[tipo][p] = corta(i), b = BRANCO[tipo][p] = novoCanvas(c.width, c.height), g = b.getContext('2d');
      g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff4dc'; g.fillRect(0, 0, c.width, c.height);
    });
    if (chefe) for (const S of [SPR, BRANCO]) for (let i = 0; i < 4; i++) S[tipo]['anda' + i] = S[tipo].idle0; // chefe não anda: desliza
  }));
}
const poeSprite = (g, im, x, y) => im.width === CHEFAO.w ? g.drawImage(im, x - CHEFAO.x, y - CHEFAO.y, CHEFAO.w / 2, CHEFAO.h / 2) : g.drawImage(im, x, y, CEL.w, CEL.h);
// Canto superior esquerdo do sprite dado o ponto dos pés
const origem = (tipo, x, y) => [Math.round(x - (ESPELHADOS.includes(tipo) ? CEL.w - 1 - PE.x : PE.x)), Math.round(y - PE.y)];

// Recorte do busto para cartas e retratos
const _ret = {}, ROSTO = { rainha: [217, 45], astronomo: [213, 60], infernal: [56, 40], ceifeira: [56, 46], carcereiro: [58, 40], carcereiro2: [58, 40], carcereiro3: [58, 40] };
function retrato(tipo) {
  if (_ret[tipo]) return _ret[tipo];
  if (ELITES[tipo]) return _ret[tipo] = tinge(recorta(ELITES[tipo][0]), ELITES[tipo][1]).toDataURL();
  if (ARTE[tipo] && SPR[tipo].idle0.width > CEL.w) { const c = novoCanvas(72, 72), [x, y] = ROSTO[tipo] || [60, 45]; c.getContext('2d').drawImage(SPR[tipo].idle0, -x, -y); return _ret[tipo] = c.toDataURL(); }
  return _ret[tipo] = recorta(tipo).toDataURL();
}
// Cabecinha da ordem de ataque: [centro x, centro y, raio] da cabeça no quadro parado, em pontos da arte final.
// Protótipo recortado do personagem; quando a arte própria chegar, basta devolver o desenho dela aqui.
const CABECA = { infernal: [92, 73, 19], ceifeira: [97, 75, 19], carcereiro: [95, 64, 20], carcereiro2: [95, 64, 20], carcereiro3: [95, 64, 20], cacador: [92, 72, 18], alquimista: [100, 82, 18], guerreiro: [100, 66, 21], ladina: [115, 84, 17], arcanista: [98, 66, 19], curandeira: [100, 77, 18], esqueleto: [108, 85, 16], arqueiro: [115, 80, 16], cultista: [109, 76, 19], rato: [81, 138, 20], goblin: [115, 118, 22], coveiro: [92, 48, 30], bastiao: [98, 66, 24], noturna: [98, 78, 26], aurea: [102, 74, 24], alvor: [106, 58, 28], geada: [97, 66, 26], cinza: [98, 76, 26], sapo: [93, 137, 22], fatuo: [114, 102, 28], afogado: [101, 70, 18], bruxa: [100, 80, 32], rainha: [261, 66, 31], livro: [106, 100, 36], automato: [108, 73, 20], prisma: [114, 94, 34], aprendiz: [98, 84, 20], astronomo: [245, 71, 26], salamandra: [76, 126, 22], carvao: [112, 128, 34], escoria: [98, 64, 18], ferreiro: [94, 84, 24], rei: [98, 30, 28], ladina2: [101, 87, 20], alquimista2: [92, 82, 22], cacador2: [90, 75, 17], arcanista2: [102, 68, 18], curandeira2: [86, 68, 20] }, _cab = {};
function cabecinha(tipo) {
  if (_cab[tipo]) return _cab[tipo];
  const [base, cor] = ELITES[tipo] || [tipo], [x, y, r] = CABECA[base] || [104, 80, 24], im = SPR[base].idle0, k = im.width > CEL.w ? 1 : 2, c = novoCanvas(r * 2 + 2, r * 2 + 2), g = c.getContext('2d');
  g.imageSmoothingEnabled = false; g.beginPath(); g.arc(r + 1, r + 1, r + 1, 0, 7); g.clip(); g.drawImage(im, r + 1 - x, r + 1 - y, im.width * k, im.height * k);
  return _cab[tipo] = (cor ? tinge(c, cor) : c).toDataURL();
}
function recorta(tipo) {
  const c = novoCanvas(36, 36), g = c.getContext('2d'), inv = ESPELHADOS.includes(tipo), y = { coveiro: 8, rato: 60, guerreiro: 23, cacador: 23, alquimista: 25, arcanista: 17, goblin: 40, sapo: 56, fatuo: 37, afogado: 22, bruxa: 24, rainha: 2, livro: 34, automato: 18, prisma: 34, aprendiz: 24, astronomo: 4, salamandra: 46, carvao: 48, escoria: 14, ferreiro: 24, rei: 0, bastiao: 20, noturna: 18, aurea: 19, alvor: 13, geada: 17, cinza: 22 }[tipo] ?? 24;
  g.drawImage(SPR[tipo].idle0, inv ? CEL.w - 1 - PE.x - ({ coveiro: 32, rato: 30, sapo: 28, fatuo: 19, bruxa: 27, rainha: 31, livro: 22, automato: 22, prisma: 18, aprendiz: 22, astronomo: 32, salamandra: 38, carvao: 18, escoria: 24, ferreiro: 26, rei: 26 }[tipo] ?? 20) : PE.x - 17, y, 36, 36, 0, 0, 36, 36);
  return c;
}

// ---------- ícones 12x12 ----------
const COR_IC = { '#': '#f2ead2', '+': '#b9a98a', '-': '#6f6258', r: '#e0524a', R: '#8f2430', g: '#8ccf5a', G: '#3f7a3a', b: '#7ec8ff', B: '#2f68c0', y: '#ffd35a', Y: '#d07a28', p: '#b48af0', P: '#5d3f9c' };
const ICONES = {
  lanca: '.........###/........#++#/.......#++#./.......+##../......Y++.../.....Yy...../....Yy....../...Yy......./..Yy......../.Yy........./Yy........../Y...........',
  foice: '..######..../.##++++##.../#++.....+#../#........+#./..........+-/..........--/.........YY./........YY../.......YY.../......YY..../.....YY...../....YY......',
  boneco: '....yyyy..../...yyyyyy.../..YYYYYYYY../....+##+..../....+##+..../yyYYYYYYYYyy/y..YyyyyY..y/...YyyyyY.../...YyyyyY.../..y..YY..y../.....YY...../.....YY.....',
  corrente: '.####......./#+..+#....../#.....#...../#.......#..../.#..##.#..../..##..#+##../....#+..#+#./....#.##..#./.....#.....#/......#....+#/.......#..+#./........###..',
  dupla: '.##......##./#++#....#++#/#..#....#..#/#..######..#/#..#++++#..#/.##-----.##./.##.-----##./#..#++++#..#/#..######..#/#..#....#..#/#++#....#++#/.##......##.',
  cadeado: '....####..../...#++++#.../..#+....+#../..#......#../..#......#../.YyyyyyyyyY./.Yyy#yyyyyY./.Yyyy--yyyY./.Yyyy--yyyY./.Yyyyy-yyyY./.YyyyyyyyyY./..YYYYYYYY..',
  missao: '............/.yyyyyyyy.../yY######Yy../.Y######Y.../..#rr###..../..#rr+++#.../..######..../..#gg###..../..#gg+++#.../..######Y.../..YyyyyyYy../...yyyyyyy..',
  espada: '..........##/.........##+/........##+./.......##+../......##+.../.....##+..../.-..#+...../.--#+....../..--......./.--.-....../--........../-...........',
  sangue: '......##..../.....##+..../....##+...../...##+.r..../..#.+.rr..../.-...rrrr.../-....rrRr.../....rrRRrr../....rrRRRr../....rrRRRr../.....rRRr.../......rr....',
  area: '....####..../..##++++##../.##......##./.#........#./#....##....#/#...#++#...#/....+..+..../.r........r./.rr......rr./..rrr..rrr../....rrrr..../............',
  cura: '............/..rr...rr.../.rrrr.rrrr../.r#rrrrrrR../.rrrr#rrrR../.rrr###rrR../..rrr#rrR.../...rrrrR..../....rrR...../.....R....../............/............',
  escudo: '.##########./.#++++++++-./.#+bb++bb+-./.#+bbbbbb+-./.#++bbbb++-./.#++bbbb++-./.#+bb++bb+-./..#+b++b+-../..#++++++-../...#++++-.../....#++-..../.....--.....',
  grito: '...y...y..../y...y.y...y./.y...y...y../....yyy...../..yyY#Yyy.../y..Y###Y..y./.yy#####yy../y..Y###Y..y./..yyY#Yyy.../....yyy...../.y...y...y../y...y.y...y.',
  bota: '...++++...../...+##-...../...+##-..y../...+##-.yy../...+##-yyyy./...+##-.yy../...+###+.y../..+#####+.../..+######+../..---------./............/............',
  veneno: '.....##...../....#..#..../....+..+..../...#....#.../..#......#../.#gggggggg#./.#gGggGggg#./.#ggggggGg#./..#gGgggg#../...######.../............/..g...g.....',
  punhal: '..........#./.........##./........##+./.......##+../......##+.../...y.#++..../...yy+....../....Yy....../...-.Yy...../..-........./.-........../............',
  faca: '............/##........../.###......-./..####...-../...####.-.../....###-..../.....-+...../....-.+Y..../...-...YY.../..-.....YY../.........Y../............',
  fumaca: '......++..../....++##+.../...+####+.../..+##+###+../.+###+-##+../.+##-..+#+../..+#-.-#+.../...--+##+.../....+#+-..../.....-...../....--....../............',
  gota: '.....b....../.....bb...../....bbb...../...b#bbb..../..b#bbbbb.../..b#bbbBb.../..bbbbbBb.../..bbbbBBb.../...bBBBb..../....bbb...../.y......y.../yyy....yyy..',
  sol: '.....yy...../.y...yy...y./..y......y../....yyyy..../...y####y.../yy.y####y.yy/yy.y####y.yy/...y####y.../....yyyy..../..y......y../.y...yy...y./.....yy.....',
  martelo: '..yyyyyyy.../.y##yyyyYY../.y#yyyyyYY../.yyyyyyyYY../..YYYYYYY.../....--....../....--....../....--....../....--....../....--....../....--....../....++......',
  fogo: '.....r....../.....rr...../..r.rrr...../..rrrYrr..../..rrYYYrr.r./.rrYYyYYrrr./.rYYyyyYYrr./.rYyy#yyYrr./.rYy###yYr../..rYy#yYrr../...rYYYrr.../....rrr.....',
  gelo: '.....b....../...b.b.b..../....b#b...../.b...b...b../..b.b#b.b.../bbb#b#b#bbb./..b.b#b.b.../.b...b...b../....b#b...../...b.b.b..../.....b....../............',
  raio: '......yyy.../.....yyy..../....yyy...../...yyy....../..yyyyyy..../....#yy...../...#yy....../...yy......./..yy......../..y........./.y........../............',
  olho: '............/............/...pppppp.../..p######p../.p##PPPP##p./p##PP..PP##p/p##PP..PP##p/.p##PPPP##p./..p######p../...pppppp.../............/...p.pp.p...',
  mao: '...p.p.p..../..p#p#p#p.../..p#p#p#p.../..p#p#p#p.p./..p#####pp#p/..p#######p./..p##PP##p../..p#PPPP#p../...p#PP#p.../....p##p..../.....pp...../............',
  vela: '.....r....../.....rr...../....rYr...../....rYYr..../.....Yy...../....####..../....###+..../....###+..../....###+..../....###+..../..--####--../...------...',
  carta: '...######.../...#++++#.../...#+yy+#.../...#yyyy#.../...#+yy+#.../...#+rr+#.../...#rrrr#.../...#rrrr#.../...#rrrr#.../...#++++#.../...######.../............',
  porta: '....####..../..##++++##../.##+----+##./.#+------+#./#+--------+#/#+--------+#/#+--------+#/#+------y-+#/#+--------+#/#+--------+#/#+--------+#/############',
  badalo: '.....##...../....#++#..../....#++#..../.....yy...../.....yY...../.....yY...../.....yY...../....yyYY..../...y#yyYY.../...yyyyYY.../....yYYY..../............',
  estrela: '.....##...../.....#y...../....#yy#..../....#yyY..../####yyyY####/.#yyyyyyyYY./..#yyyyyYY../...#yyyYY.../...#yyyYY.../..#yyY#yYY../..#yY..#YY../.##......##.',
  brasa: '............/.y...rr...y./.yy..rr..yy./.yYy.yy.yYy./.yYyyYYyyYy./.yyYrrrrYyy./.yYrryyrrYy./.yYrryyrrYy./.yyYrrrrYyy./.YYYYYYYYYY./............/............',
  flecha: '......+#####/.......+###/......-+###/.....-.+##+/....-...+#+/...-......+/..-........./.r-........./rrr........./Rrrr......../.Rr........./............',
  mira: '.....rr...../...rrrrrr.../..r..rr..r../.r...rr...r./.r........r./rrrr.##.rrrr/rrrr.##.rrrr/.r........r./.r...rr...r./..r..rr..r../...rrrrrr.../.....rr.....',
  bandeira: '............/..#rr..rrr../..#rrrrrrr../..#rRrrRrr../..#rrRRrrr../..#rrr.rr.../..#........./..#........./..#........./..#........./.###......../............',
  caveira: '...######.../..########../.##########./.##########./.#rr####rr#./.#rR####Rr#./.####--####./..###--###../...######.../...#+#+#+.../...+#+#+#.../............',
  armadilha: '............/.#..#..#..#./.##.##.##.##/..+#+#+#+#../.+-......-+./+-........-+/+-..-yy-..-+/.+--yYYy--+./..#+#+#+#+../.##.##.##.##/.#..#..#..#./............',
  frasco: '....YYYY..../....-##-..../.....++...../.....++...../....+##+..../...+#..#+.../..+#gggg#+../.+#gGgggg#+./.+#gggg#g#+./.+#gGgggg#+./..+######+../............',
  tonico: '....YYYY..../....-##-..../.....++...../.....++...../....+##+..../...+#..#+.../..+#rrrr#+../.+#rRrrrr#+./.+#rrrr#r#+./.+#rRrrrr#+./..+######+../............',
  página: '..#########./.#oooooooo##/.#o-----oo#/.#oooooooo#/.#o------o#/.#oooooooo#/.#o---ooyo#/.#oooooyyy#/.#o----oyo#/.#oooooooo#/.##########./............',
  misterio: '....yYYy..../.....--...../....YYYY..../...YYYYYY.../..YY####YY../.YYY#YY#YYY./.YYYYYY#YYY./.YYYYY##YYY./.YYYYYYYYYY./.YYYYY##YYY./..YYYYYYYY../...YYYYYY...',
  calice: '............/.++++++++++./.+########-./.+###+++#--./..+##++#--../...+###--.../....+#-...../.....+-...../.....+-...../.....+-...../...++##--.../..++++----..',
  coroa: '............/.r....r....r/.y....y....y/yYy..yYy..yY/.yy..yyy.yY./.yyyyyyyyyY./.yy#yyyyyyY./.yyryybyygY./.yyyyyyyyyY./.YYYYYYYYYY./.YyyyyyyyyY./............',
  gema: '............/...######.../..#bb##bb#../.#bbb##bbbB./#bbbb##bbbbB/bBBBBbbBBBBB/.bbbBbbBbbB./..bbbBbBbB../...bbBbBB.../....bbBB..../.....bB...../............',
  lanterna: '.....--...../....-..-..../.....--...../...######.../..########../...-.r..-.../...-.rr.-.../...-rYYr-.../...-rYyr-.../...-rYyr-.../..########../...######...',
  corda: '....--+...../....--+...../..yyyyyy..../.yyyYyyyy.../..YYYYYYY.../.yyyyYyyy.../..YYYYYYY.../.yyYyyyyyy../..YYYYY.yy../....--+..yy./....--+...y./....--+...yY',
  perola: '............/....####..../..##yyyy##../.#yyyyyyYY#./.#y##yyyyY#./#yy##yyyyYY#/#yyyyyyyyYY#/#yyyyyyyyYY#/.#yyyyyyYY#./.#YyyyyYYY#./..##YYYY##../....####....',
  passar: '.########.../.#++++++#.../..#++++#..../...#yy#...../....##....../....##....../...#.y#...../..#..y.#..../.#.yyyy.#.../.########.../............/............',
  ouro: '............/...yyyyy..../..y#yyyyY.../.y#yyYyyYY../.y#yY.yyYY../.yyyY.yyYY../.yyyY.yyYY../.yyyyYyyYY../..yyyyyYY.../...YYYYY..../............/............',
  ferro: '............/............/....######../...#++++++-./..#++++++--./.#######+--./.#+++++#--../.#+++++#-.../.-------..../............/............/............',
  som: '............/.....#...#../....##....#./.####..#..#./.####...#.#./.####...#.#./.####..#..#./....##....#./.....#...#../............/............/............',
  mudo: '............/.....#....../....##....../.####..r..r./.####...rr../.####...rr../.####..r..r./....##....../.....#....../............/............/............',
  // artefatos: o ícone tem o nome da peça em regras.js
  dente: 'YY......YY../.YY....YY.../..YYYYYY..../....yy....../...####...../...####+..../...###++..../....###+..../....##++..../.....#+...../.....#+...../......-.....',
  elmo: '...+++++..../..+#+++++.../.+#++++++-../.+#++++++-../.+++++++--../.---++---.../.-rr-+rr-.../.+--++--+.../.+++++++--../.++-+-+-+-../..+-+-+-..../...-----....',
  rosario: '...-.-.-..../..-.....-.../.Y.......Y../.-.......-../.Y.......Y../..-.....-.../...Y.-.Y..../.....y....../.....y....../...yyyyy..../.....y....../.....y......',
  adaga: '.....#....../....#b....../....#b....../...#bbB...../...#bbB...../...#bbB...../...#bbB...../...#bbB...../..YyyyyY..../.....-....../.....-....../.....Y......',
  prego: '..-+++++..../.-+####++.../..-+++++..../....#+....../....#+-...../....#+....../....#+-...../....#+....../....#+....../....r+....../....rr....../.....r......',
  cajado: '...pPPp...../..p.##.p..../..p#pp#p..../..p.pp.p..../...pPPp...../....YY....../....-Y....../...Y......../....YY....../....YY....../....Y-....../....YY......',
  cicuta: '....YY....../....++....../....++....../...+..+...../..+....+..../..+gg.g+..../.+gGggGg+.../.+ggggGg+.../.+gGgggg+.../..+gggg+..../...++++...../......g.....',
  avental: '..-......-../...-....-.../...YYYYYY.../...YyYYYY.../-..YYYYYY..-/.-YYYYYYYY-./..YYYYYYYY../..YY----YY../..YY-YY-YY../..YY----YY../..YYYYYYYY../...YYYYYY...',
  amuleto: '..Y......Y../..Y......Y../...Y....Y.../....Y..Y..../.....YY...../...######.../..########../..#rr##rr#../..#rr##rr#../...##--##.../...#+#+#+.../....+#+#....',
  aguabenta: '....####..../.....yy...../....+##+..../...+....+.../..+......+../..+bbybbb+../..+byyybb+../..+bbybbB+../..+bbybbB+../..+bbbbBB+../...+bbBB+.../....++++....',
  estandarte: 'yyyyyyyyyyy./.-rrrrrrr-../..rrrrrrr.../..rryyyrr.../..ryyRyyr.../..rryyyrr.../..rrryrrr.../..RrryrrR.../..rrrrrrr.../..rr.rr.r.../..r..r..r.../.....R......',
  arcopesado: '...YYY....../..#..YYY..../..#....YY.../..#.....YY../..#.....YY../..#.....-Y../..#.....-Y../..#.....YY../..#.....YY../..#....YY.../..#..YYY..../...YYY......',
  botas: '....YYYY..../....YYYY..../#...YyYY..../##..YYYY..../###.YYYY..../.###YYYY..../..##YYYYY.../....YyYYYY../....YYYYYYY./....YYYYYYY./....-------./............',
  mistura: '...y....r.../..r..y....../....rr..y.../...+##+...../....++....../...+..+...../..+pp.p+..../.+pPprpp+.../.+prpppP+.../.+ppPrpp+.../..+pppp+..../...++++.....',
  lente: '...yyyyy..../..yPPPPPy.../.yPPp##PPy../.yPp#PPPPy../.yPpPPPPPy../.yPPPPPPPy../.yPPPPPpPy../..yPPPPPy.../...yyyyyY.../........YY../.........YY./..........Y.',
  aljava: '.r..r..r..../.rr.rr.rr.../..#..#..#.../..#..#..#.../.YYYYYYYYY../.YyyyyyyyY../..YYYYYYY.../..YYyYyYY.../..YYYyYYY.../..YYyYyYY.../..YYYYYYY.../...-----....',
  toco: '.....r....../....rr....../....ryr...../....yy....../.....-....../...#####..../..##+###+.../..#++##++.../..###+###.../.-########-./.-+++++++-../...-----....',
  sineta: '.....--...../.....--...../.....YY...../.....yy...../....#yyY..../...#yyyyY.../...#yyyyY.../...yyyyyY.../..#yyyyyYY../..yyyyyyyY../.YYYYYYYYYY./.....++.....',
  capuz: '....PPPP..../...PppppP.../..PpppppPP../..PppPPpPP../.PppP..PpPP./.PpP....PPP./.PpP.gg.PPP./.PpP....PPP./.PppP..PPPP./.PpppPPPPPP./..PppPPPPP../...PPPPPP...',
  cicatriz: '.++++++++++./.+######+++./.+###r##++-./.+##r###++-./.+###r##++-./.+##rr##++-./.+###r##+--./..+#r##++-../..+##r#++-../...+##++-.../....+++-..../.....--.....',
  cinto: '............/............/YYYYYYYYYYYY/YyYYyyyyYYyY/YYYYyYYyYYYY/YYYYyyyyYYYY/.++..++..++./+rr++gg++bb+/+rr++gg++bb+/+rR++gG++bB+/.++..++..++./............',
  coruja: '.Y........Y./.YY......YY./.YYYYYYYYYY./YyyyYYYYyyyY/Yy##yYYy##yY/y####yy####y/y#--#yy#--#y/y#--#yy#--#y/y####yy####y/Yy##yYYy##yY/.YyyYrrYyyY./..YY.rr.YY..',
  moeda: '....yyyy..../..yy##yyyY../.y#yyyyyyY../.y#yy--yyYY./y#yy-..-yyYY/yyyy-..-yyYY/yyyyy--yyyYY/yyyyyyyyyyYY/.yyyyyyyyYY./.yyyyyyyYYY./..yYYYYYYY../....YYYY....',
  brasapresa: '.....--...../...------.../..-..--..-../.-..-rr-..-./.-.-ryyr-.-./.--ryyyyr--./.--ry##yr--./.-.ry##yr.-./.-.-ryyr-.-./..-.-rr-.-../...------.../.....--.....',
  chapeu: '............/....yyyy..../...yyYyyy.../...yYyyYy.../...yyyYyy.../...RRRRRR.../.yyYyyYyyYy./yYyyYyyYyyYy/.YYyyYyyYYY./...YYYYYY.../............/............',
  laminacurva: '...#####..../..##+++##.../.##+...+##../.#+......#+./##........#./#+........../#.........../#.....YY..../.....YrrY.../.....YrrY.../......YY..../............',
  semente: '............/...YYYYYY.../....rrrr..../...YYYYYY.../..YYyYYYYY../.YYyYYYYYYY./.YYYYYgYYYY./.YYYYggYYYY./.YYYYgYYYYY./.YYYYYYYYYY./..YYYYYYYY../...-.-..-...',
  grilhao: '..-......-../...######.../.-#+++++##-./..#+...+-#../.##.....-##./-#+.....-#--/.##.....-##./..#+...+-#../.-#-----##-./...######.../..-..rr..-../......r.....',
  chaves: '....yyyy..../...y....y.../..y......y../..y......y../...y....y.../...#yyyy+.../..##.#..++../..#..#...+../..#..##..+../..##.#...++./..#..##..+../..##.....++.',
  capuznegro: '....----..../...------.../..--------../..--------../.-##----##-./.-#r#--#r#-./.-##----##-./.----------./..--------../..---++---../...------.../....-..-....',
  fole: 'YY......YY../.YY....YY.../..YYyyYY..../.YRRRRRRY.../.YrrrrrrY.../.YRRRRRRY.../.YrrrrrrY.../..YYyyYY..../....++....../....++..r.../....+#.ryr../.....#rryrr.',
  oleo: '....YYYY..../....+--+..../....+--+..../...+----+.../..+------+../.+--#-----+./.+-#------+./.+--------+./.+--------+./..+------+../...++++++.../.....--.....',
  ferrete: '..........Y./.........YY./........YY../.......++.../......++..../.....++...../..rrrr+...../.rryyrr...../.ry..yr...../.ry..yr...../.rryyrr...../..rrrr......',
};
const _ic = {};
function icone(n) {
  if (_ic[n]) return _ic[n];
  const c = novoCanvas(14, 14), g = c.getContext('2d'), L = ICONES[n].split('/');
  L.forEach((l, y) => [...l].forEach((ch, x) => { if (COR_IC[ch]) { g.fillStyle = TINTA; g.fillRect(x + 1, y + 2, 1, 1); g.fillRect(x + 2, y + 1, 1, 1); g.fillRect(x, y + 1, 1, 1); g.fillRect(x + 1, y, 1, 1); } }));
  L.forEach((l, y) => [...l].forEach((ch, x) => { if (COR_IC[ch]) { g.fillStyle = COR_IC[ch]; g.fillRect(x + 1, y + 1, 1, 1); } }));
  return _ic[n] = c.toDataURL();
}
