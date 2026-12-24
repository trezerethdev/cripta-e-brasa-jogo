// Telas, animação e fluxo. As contas ficam em regras.js.
{
const $ = s => document.querySelector(s);
const tela = $('#tela'), palco = $('#palco');
const POUCO = matchMedia('(prefers-reduced-motion: reduce)').matches; let CALMO = POUCO; // o aparelho pede menos movimento; o jogador pode escolher outra coisa (E.visu.mov)
const movimento = () => { CALMO = E.visu.mov == null ? POUCO : !E.visu.mov; document.documentElement.classList.toggle('calmo', CALMO); };
let W = 320, g, T = 0, moldura = { w: 320, h: ALT, u: 1, gira: false };

// ---------- estado salvo ----------
const CHAVE = 'cripta-e-brasa';
const inicial = (classe, ids) => ({ ...R.novaCarta(classe), skills: ids.map(id => ({ id, xp: 0 })) });
function novoEstado() {
  const c = [inicial('guerreiro', ['rasgo', 'arco', 'folego']), inicial('ladina', ['peconha', 'estocada', 'faca']), inicial('arcanista', ['fogo', 'gelo', 'raio']), inicial('curandeira', ['luz', 'clarao', 'julgamento']),
    inicial('guerreiro', ['rasgo', 'escudada', 'guarda'])]; // a 5ª carta já permite a primeira fusão
  c[4].nome = c[0].nome === 'Ulrico' ? 'Dante' : 'Ulrico';
  return { v: 1, ouro: 120, ferro: 10, cartas: c, time: c.slice(0, 4).map(x => x.id), arvore: {}, visto: Date.now(), prof: 1, som: true, visu: {} };
}
let E, salvoDaCopia = false;
// os traços de masmorra viraram traços de situação
const TRACO_VELHO = { sineiro: 'chefes', brejeiro: 'escuro', estudioso: 'abrealas', forjado: 'guarda' };
const ehCodigo = v => typeof v === 'string' && /^[0-9a-f-]{36}$/.test(v);
// save que não abre ou veio estragado devolve null
function leSave(txt) {
  if (/[<\\]/.test(txt)) return null; // um save de verdade nunca tem isso; um código colado não pode trazer HTML
  try { const e = JSON.parse(txt); return e && e.v === 1 && Number.isFinite(e.prof) && Number.isFinite(e.ouro) && Number.isFinite(e.ferro) && Array.isArray(e.time) && e.arvore && e.visu && Array.isArray(e.cartas) && e.cartas.length && e.cartas.every(c => R.CLASSES[c.classe] && (c.rar == null || Number.isInteger(c.rar) && R.RARIDADES[c.rar]) && (!c.unico || R.UNICOS[c.unico]?.classe === c.classe) && (c.traco == null || R.TRACOS[TRACO_VELHO[c.traco] ?? c.traco]?.txt) && c.skills.length && c.skills.every(s => R.S[s.id])) ? e : null; } catch { return null; }
}
try {
  const txt = localStorage.getItem(CHAVE); E = leSave(txt);
  if (E) localStorage.setItem(CHAVE + '-copia', txt); // cópia do último save bom, uma por abertura do jogo
  else if (txt) { E = leSave(localStorage.getItem(CHAVE + '-copia')); salvoDaCopia = !!E; localStorage.setItem(CHAVE + '-ruim', txt); }
} catch { /* sem armazenamento: joga sem salvar */ }
if (!E) E = novoEstado();
if (E.mel) { // saves de antes da árvore: devolve o que foi gasto nas melhorias antigas
  for (const n of Object.values(E.mel)) { E.ouro += 40 * n * (n + 1); E.ferro += 6 * n * (n + 1); }
  E.arvore = {}; delete E.mel;
}
if (Array.isArray(E.arvore)) { // saves da árvore sem níveis: devolve tudo (os badalos voltam sozinhos)
  E.arvore.forEach((_, n) => { E.ouro += Math.round(12 * (n + 1) ** 1.4) * 5; E.ferro += Math.round(6 * (n + 1) ** 1.4); });
  E.arvore = {};
}
for (const c of E.cartas) if (!c.unico) c.skin = R.skinDe(c); // saves de antes da skin gravada
for (const c of E.cartas) c.traco = TRACO_VELHO[c.traco] ?? c.traco ?? R.novoTraco(); // saves de antes dos traços, ou com os traços de masmorra
// save de antes das rotas e dos marcos, ou com valor estranho
if (!Object.keys(R.ROTAS).includes(E.rota)) E.rota = 'ouro';
movimento();
if (!Number.isInteger(E.fogo) || E.fogo < 0) E.fogo = 0;
for (const k of ['treino', 'busca']) if (!Number.isFinite(E[k])) E[k] = 0;
if (!E.marcos || typeof E.marcos !== 'object') E.marcos = {};
if (!E.fases || typeof E.fases !== 'object') E.fases = {};
if (!E.arena || !Number.isFinite(E.arena.pts) || !Number.isFinite(E.arena.max)) E.arena = { pts: 0, max: 0 };
if (!Array.isArray(E.denuncias) || !E.denuncias.every(ehCodigo)) E.denuncias = []; // nomes que este jogador denunciou e não vê mais
if (!E.perfil || nameProblem(E.perfil.nome)) E.perfil = { nome: '', avatar: 'guerreiro' };
if (!R.CLASSES[E.perfil.avatar] && !R.UNICOS[E.perfil.avatar]) E.perfil.avatar = 'guerreiro';
for (const c of E.cartas) { delete c.fora; delete c.motivo; delete c.descansado; } delete E.descanso; // ferimento e descanso saíram do jogo
R.arrumaArtes(E);
let B = R.bonus(E.arvore, E.fogo);
const vis = c => c.vis || (c.classe ? R.skinDe(c) : c.tipo), tracoDe = c => R.TRACOS[c.traco];
const salva = () => { try { localStorage.setItem(CHAVE, JSON.stringify(E)); } catch { /* idem */ } };
const arrumaTime = () => { E.time = R.formacao(E.time.map(carta).filter(Boolean)).map(c => c.id); };
const carta = id => E.cartas.find(c => c.id === id);
arrumaTime();
const timeApto = () => E.time.map(carta).filter(Boolean);

// ---------- utilidades de tela ----------
const img = (src, alt = '') => `<img src="${src}" alt="${alt}">`;
const preco = (ouro, ferro) => `<span class="preco">${img(icone('ouro'), 'ouro')}${ouro}${ferro ? img(icone('ferro'), 'ferro') + ferro : ''}</span>`;
const recursos = () => `<div class="recurso">${img(icone('ouro'), 'Ouro')}<span data-r="ouro">${Math.floor(E.ouro)}</span></div><div class="recurso">${img(icone('ferro'), 'Ferro')}<span data-r="ferro">${Math.floor(E.ferro)}</span></div>`;
const atualizaRecursos = () => { for (const e of document.querySelectorAll('[data-r]')) e.textContent = Math.floor(E[e.dataset.r]); };
let avisoT;
function aviso(txt) { $('#aviso').innerHTML = `<span>${txt}</span>`; clearTimeout(avisoT); avisoT = setTimeout(() => { $('#aviso').innerHTML = ''; }, 2200); }
function faixa_(txt, sub = '') { $('#faixa').innerHTML = `<div>${txt}${sub ? `<small>${sub}</small>` : ''}</div>`; }
function numero(x, y, txt, cor, cls = '') {
  const e = document.createElement('div'); e.className = 'num ' + cls; e.textContent = txt; e.style.cssText = `left:${x / 10}rem;top:${y / 10}rem;color:${cor}`;
  $('#flutua').append(e); setTimeout(() => e.remove(), 1100);
}
function ajusta() {
  let vw = innerWidth, vh = innerHeight;
  const gira = vh > vw && matchMedia('(pointer: coarse)').matches; // celular em pé: o jogo deita sozinho
  if (gira) [vw, vh] = [vh, vw];
  W = Math.max(310, Math.min(420, Math.round(vw / vh * ALT)));
  const u = Math.min(vw / W, vh / ALT);
  document.documentElement.style.fontSize = u * 10 + 'px';
  palco.style.width = W * u + 'px'; palco.style.height = ALT * u + 'px'; palco.style.transform = `translate(-50%,-50%)${gira ? ' rotate(90deg)' : ''}`;
  moldura = { w: W, h: ALT, u, gira };
  tela.width = W * 2; tela.height = ALT * 2; g = tela.getContext('2d'); g.scale(2, 2); g.imageSmoothingEnabled = false; // o dobro de pontos, para a arte final; as contas seguem em W x ALT
  if (modo === 'mapa') { const h = $('#janela').hidden; telaMapa(); $('#janela').hidden = h; } else if (luta) desenhaAlvos(); // o teclado do celular muda o tamanho: a janela aberta fica
}

// ---------- estrada ----------
let modo = 'estrada', salas;
const est = { cam: 0, anda: true, ini: [], prox: 2, golpe: 0, vez: 0, bate: null, ouroAnt: 0 };
const xEst = i => 112 + (3 - i) * 31; // i = posto-1
function tickEstrada(dt) {
  const time = E.time.map((id, i) => ({ c: carta(id), i })).filter(o => o.c), frente = time.length ? xEst(time[0].i) : 90;
  est.prox -= dt;
  if (!est.ini.length && est.prox <= 0) { const n = 1 + Math.floor(Math.random() * 2); est.ini = Array.from({ length: n }, (_, k) => ({ tipo: R.sorteia(['goblin', 'rato']), x: W + 30 + k * 34, vida: 2 + Math.floor(Math.random() * 2), hit: 0, morto: 0 })); est.ouroAnt = E.ouro; }
  const vivos = est.ini.filter(e => !e.morto), alvo = vivos[0];
  est.anda = !alvo || alvo.x > frente + 46;
  if (est.anda) est.cam += dt * 34;
  vivos.forEach((e, k) => { const para = frente + 44 + k * 34; if (e.x > para) e.x = Math.max(para, e.x - dt * 62); });
  for (const e of est.ini) { e.hit = Math.max(0, e.hit - dt); if (e.morto) e.morto += dt; }
  est.golpe -= dt;
  if (est.bate && est.golpe < .28) est.bate = null;
  if (alvo && !est.anda && est.golpe <= 0 && time.length) {
    est.golpe = .62; const q = time[est.vez++ % time.length]; est.bate = { i: q.i };
    alvo.hit = .22; if (modo === 'estrada' && $('#janela').hidden) Som.toca(q.i > 1 ? 'flecha' : 'corte');
    est.fx = { x: alvo.x, t: T };
    if (--alvo.vida <= 0) { alvo.morto = .01; const v = Math.max(1, Math.round(E.ouro - est.ouroAnt)); est.ouroAnt = E.ouro; if (modo === 'estrada' && $('#janela').hidden) { numero(alvo.x, 74, `+${v}`, '#ffd35a'); Som.toca('moeda'); } }
  }
  if (est.ini.length && est.ini.every(e => e.morto > .5)) { est.ini = []; est.prox = 2.5 + Math.random() * 3; }
}
function pinta_(tipo, pose, x, y = PES, o = {}) {
  const [a, b] = origem(tipo, x, y);
  if (o.alfa != null) g.globalAlpha = o.alfa;
  poeSprite(g, (o.branco ? BRANCO : SPR)[tipo][pose], a, b);
  g.globalAlpha = 1;
}
const sombra = (x, l = 13) => { g.globalAlpha = .4; ret(g, '#05040a', Math.round(x - l), PES - 1, l * 2, 3); ret(g, '#05040a', Math.round(x - l + 3), PES - 2, l * 2 - 6, 5); g.globalAlpha = 1; };
function cenaEstrada() {
  desenhaEstrada(g, W, est.cam, T, () => {
    g.drawImage(ESTR.carroca[est.anda ? Math.floor(T * 6) % 2 : 0], 4, PES - 73 + (est.anda ? Math.floor(T * 6) % 2 : 0));
    for (let i = 3; i >= 0; i--) {
      const c = carta(E.time[i]); if (!c) continue;
      const bate = est.bate && est.bate.i === i, x = xEst(i) + (bate ? (i < 2 ? 12 : 4) : 0);
      sombra(x); pinta_(vis(c), bate ? (SPR[vis(c)].solta ? ['skill', 'puxa2', 'ataque', 'solta', 'solta'][Math.min(4, Math.floor((.62 - est.golpe) / .07))] : i < 2 ? 'ataque' : 'skill') : est.anda ? 'anda' + (Math.floor(T * 7 + i) % 4) : 'idle' + (Math.floor(T * 2 + i * .5) % 2), x);
    }
    for (const e of est.ini) {
      if (e.morto > .5) continue;
      sombra(e.x); pinta_(e.tipo, e.morto || e.hit ? 'hit' : e.x > W - 20 || est.anda ? 'anda' + (Math.floor(T * 8) % 4) : Math.sin(T * 3 + e.x) > .9 ? 'ataque' : 'idle' + (Math.floor(T * 2) % 2), e.x, PES, { alfa: e.morto ? 1 - e.morto * 2 : 1, branco: e.hit > .14 });
    }
    if (est.fx && T - est.fx.t < .2) desenhaFx('corte', est.fx.x, (T - est.fx.t) / .2);
  });
}
const txtRenda = r => `+${r.ouro.toFixed(r.ouro < 10 ? 1 : 0)} ouro${r.xp ? `, +${r.xp.toFixed(1)} XP` : ''} por min`;
function telaEstrada() {
  modo = 'estrada'; Som.musica('menu'); $('#unidades').innerHTML = ''; $('#janela').hidden = true;
  const r = R.rendaPorMin(E);
  $('#topo').innerHTML = `${recursos()}<button class="rota-b" data-a="rotas">${img(icone(R.rotaDe(E).icone))}<span>Rota<small>${txtRenda(r)}</small></span></button><span class="meio"></span><button data-a="ajuda" aria-label="Ver o tutorial">?</button><button data-a="save">Save</button><button data-a="som" aria-label="Som">${img(icone(E.som ? 'som' : 'mudo'))}</button>`;
  diaNovo(); const prontas = missoesProntas() + R.marcosProntos(E).length;
  const podeFundir = E.cartas.length + R.BOOSTER > R.ROSTER_MAX || E.cartas.some(c => melhorPar(c) === 3); // só quando vale a pena olhar: par perfeito ou caravana cheia
  $('#base').innerHTML = `<nav class="menu"><button data-a="herois">${img(icone('espada'))}Heróis${arteLivre() ? '<i class="selo" style="font-style:normal">!</i>' : ''}</button><button data-a="fusao">${img(icone('fogo'))}Fusão${podeFundir ? '<i class="selo" style="font-style:normal">!</i>' : ''}</button><button data-a="taverna">${img(icone('grito'))}Recrutar</button><button data-a="melhorias">${img(icone('martelo'))}Melhorias</button><button data-a="missoes">${img(icone('missao'))}Missões${prontas ? `<i class="selo" style="font-style:normal">${prontas}</i>` : ''}</button><button class="forte" data-a="mapa">Abrir mapa</button></nav>`;
  if (E.desc) janelaRetoma();
}

// ---------- mapa ----------
const grupo = { x: ROTA[0][0], y: ROTA[0][1], i: 0, indo: null };
const trancado = l => l.fechado || (l.id !== 'caravana' && !R.aberta(E, l.id));
function telaMapa() {
  modo = 'mapa'; $('#janela').hidden = true;
  $('#topo').innerHTML = `${recursos()}<span class="meio"></span>${E.prof > 1 ? `<button data-a="arena">${img(icone('escudo'))}Arena</button>` : ''}<button data-a="estrada">Voltar</button>`; $('#base').innerHTML = '';
  const ox = Math.round((W - 420) / 2), falta = LOCAIS.find(l => trancado(l) && !l.fechado), segue = falta ? R.MASMORRAS[falta.id].abre[0] : LOCAIS.at(-1).id; // próximo passo: o lugar que abre o primeiro trancado
  $('#unidades').innerHTML = LOCAIS.map(l => `<button class="nomelocal ${trancado(l) ? 'preso' : ''} ${l.id === segue ? 'segue' : ''}" data-a="local" data-v="${l.id}" style="left:${Math.max(l.id === 'caravana' ? 28 : 48, Math.min(W - 48, l.x + ox)) / 10}rem;top:${(l.y + 6) / 10}rem">${trancado(l) ? `<b><i class="tranca"></i>${l.nome}</b>${l.fechado ? '' : `<small>${oQueAbre(l.id)}</small>`}` : l.id === 'caravana' ? l.nome : placaLocal(l, l.id === segue)}</button>`).join('');
}
function tickMapa(dt) {
  if (grupo.indo == null) return;
  const d = ROTA[grupo.i + Math.sign(grupo.indo - grupo.i)] || ROTA[grupo.i], l = Math.hypot(d[0] - grupo.x, d[1] - grupo.y), v = dt * 60;
  if (l <= v) { [grupo.x, grupo.y] = d; grupo.i += Math.sign(grupo.indo - grupo.i); if (grupo.i === grupo.indo) { const f = grupo.fim; grupo.indo = null; f && f(); } } else { grupo.x += (d[0] - grupo.x) / l * v; grupo.y += (d[1] - grupo.y) / l * v; }
}
// nível recomendado, igual em todas as telas: a cor diz se o time atual dá conta
const txtRec = (id, p, f) => { const n = R.nivelRec(id, p, f); return n > R.NIVEL_MAX ? `${R.NIVEL_MAX}+` : n; };
const perigoDe = (id, p, f) => (E.time.length ? R.perigo(timeApto(), B, id, primeira(id) ? 0 : p, 1, f) : 2);
const oQueAbre = id => { const [de, p] = R.MASMORRAS[id].abre; return `Vença o chefe: ${R.MASMORRAS[de].nome.split(' ')[0]}${p > 2 ? `,<br>profundidade ${p - 1}` : ''}`; };
function placaLocal({ id, nome }, segue) {
  const p = R.fundo(E, id), f = proxFase(id), fs = R.fasesDe(id), feitas = R.vencidas(E, id), tudo = feitas >= fs.length;
  return `<b>${nome}</b><span><em class="r${perigoDe(id, p, f)}">Nível ${txtRec(id, p, f)}</em>${tudo ? `<small>Profundidade ${p}</small>` : `<span class="passos" aria-label="${feitas} de ${fs.length} fases vencidas">${fs.map((_, i) => `<i class="${i < feitas ? 'ok' : i === feitas ? 'ja' : ''}"></i>`).join('')}</span>`}</span>${segue ? `<strong>Próxima: ${fs[f].nome}</strong>` : ''}`;
}
function vaiPara(id) {
  const l = LOCAIS.find(q => q.id === id);
  if (trancado(l)) { Som.toca('nega'); aviso(l.fechado ? `${l.nome}: ainda fechado nesta versão` : oQueAbre(id).replace('<br>', ' ')); return; }
  if (id !== 'caravana' && id !== onde) { onde = id; prof = R.fundo(E, id); fase = null; }
  grupo.indo = ROTA.findIndex(p => p[0] === l.x && p[1] === l.y); grupo.fim = id === 'caravana' ? telaEstrada : janelaPreparo;
  if (grupo.i === grupo.indo) { grupo.indo = null; grupo.fim(); }
}
const selo = p => `<span class="risco r${p}">${R.PERIGO[p]}</span>`; // quanto a descida ameaça o time atual
let onde = 'cripta', prof = 1, fase = null; // masmorra, profundidade e fase escolhidas; fase null = a mais avançada
const proxFase = id => Math.min(R.vencidas(E, id), R.fasesDe(id).length - 1);
const objetivo = f => ({ chegar: ['porta', 'Chegue ao final'], elite: ['caveira', `Elite: ${f.elite && R.INIMIGOS[f.elite.find(t => R.INIMIGOS[t].elite)].nome}`], item: [(f.item || 'vela').toLowerCase(), `Recolha 3 ${(f.item || '').toLowerCase()}s`], chefe: ['caveira', 'Vença o chefe'] })[f.tipo];
const rostoFase = (id, f) => f.tipo === 'chefe' ? retrato(R.MASMORRAS[id].passos.at(-1).grupo[0]) : f.tipo === 'elite' ? retrato(f.elite.find(t => R.INIMIGOS[t].elite)) : icone(objetivo(f)[0]);
const premioFase = p => `${p.cartas ? chip('carta', `+${p.cartas}`, 'forte') : ''}${p.ouro ? chip('ouro', `+${p.ouro}`, 'forte') : ''}${p.ferro ? chip('ferro', `+${p.ferro}`, 'forte') : ''}${R.RELIQUIAS.filter(k => p[k]).map(k => chip(RELIQ[k][0], `+${p[k]}`, 'forte')).join('')}`;
const pinos = n => `<span class="passos" aria-label="${Math.floor(n)} de ${R.ARTE_BARRA} vitórias">${Array.from({ length: R.ARTE_BARRA }, (_, i) => `<i class="${i < Math.floor(n) ? 'ok' : ''}"></i>`).join('')}</span>`; // vitórias até a próxima peça
const txtCorte = (id, p, f) => `Herói acima do nível ${R.nivelRec(id, p, f) + R.ACIMA}: XP e saque pela metade`;
function janelaPreparo() {
  const m = R.MASMORRAS[onde], max = R.fundo(E, onde); prof = Math.min(prof, max);
  const fs = R.fasesDe(onde), feitas = R.vencidas(E, onde); fase = Math.min(fase ?? fs.length, proxFase(onde));
  const f = fs[fase], apto = timeApto(), rec = R.nivelRec(onde, prof, fase), altos = R.fortes(apto, onde, prof, fase), corte = R.corte(apto, onde, prof, fase), nova = prof === max;
  const premio = f.premio ? (fase < feitas ? (R.artesFase(E, onde, fase).prox ? '' : '<small>Prêmio já recebido</small>') : premioFase(f.premio)) : (onde === 'cripta' ? chip('carta', `+${B.relicario && (corte === 1 || nova) ? 2 : 1}`, 'forte') + (nova ? chip('badalo', '+1', 'forte') : '') : chip(['perola', 'estrela', 'brasa'].find(k => m[k]), nova ? '+2' : '+1', 'forte')) + (corte < 1 && !nova && !(onde === 'cripta' && B.relicario) ? '<small class="ruim">1 a cada 2 vitórias</small>' : '');
  const { l: artes, prox: arte, feito } = R.artesFase(E, onde, fase), barraArte = arte && arte !== artes[0] ? pinos(feito) : '';
  const cor = c => (altos.includes(c) ? 'alto' : c.nivel >= Math.min(rec, R.NIVEL_MAX) ? 'bom' : c.nivel >= Math.min(rec, R.NIVEL_MAX) - 2 ? 'medio' : 'baixo');
  janela(`<div class="cx cheia preparo"><div class="cab"><h2>${m.nome}</h2>${max < 2 ? '' : `<div class="fundura"><button data-a="prof" data-v="-1" ${prof <= 1 ? 'disabled' : ''} aria-label="Menos profundo">–</button><b>Profundidade ${prof}</b><button data-a="prof" data-v="1" ${prof >= max ? 'disabled' : ''} aria-label="Mais profundo">+</button></div>`}<button data-a="fecha">Fechar</button></div>
    <div class="fases">${fs.map((q, i) => `<button data-a="fase" data-v="${i}" class="${i === fase ? 'sel' : ''} ${i < feitas ? 'ok' : ''} ${q.tipo}" ${i > feitas ? 'disabled' : ''} aria-label="Fase ${i + 1}: ${q.nome}, nível ${txtRec(onde, prof, i)}${i < feitas ? ', vencida' : i > feitas ? ', trancada' : ''}">${img(rostoFase(onde, q))}${i > feitas ? '<i class="tranca"></i>' : i < feitas ? '<i class="visto"></i>' : ''}<b>Nível ${txtRec(onde, prof, i)}</b></button>`).join('<i></i>')}</div>
    <div class="alvo-f"><div><h3>${f.nome}</h3><span>${objetivo(f)[1]}</span><span class="chs">${premio}${arte ? chip(arte, R.ARTEFATOS[arte].nome + barraArte, 'forte') : ''}</span></div><div class="rec"><small>Nível recomendado</small><b class="r${perigoDe(onde, prof, fase)}">${txtRec(onde, prof, fase)}</b>${apto.length ? selo(perigoDe(onde, prof, fase)) : ''}${rec > R.NIVEL_MAX ? '<small>com melhorias e habilidades fortes</small>' : ''}</div></div>
    <div class="parte"><div><div class="banca"><div class="faixa-t">${img(icone('bandeira'))}<b>Time</b></div>${[3, 2, 1, 0].map(i => { const c = carta(E.time[i]); return c ? htmlPeca(c, cor(c), 'herois', false, `<b>${c.nome}</b>`) : '<button class="vaga" data-a="herois" data-v="1" aria-label="Escolher um herói">+</button>'; }).join('')}</div>${altos.length ? `<p class="corte">${txtCorte(onde, prof, fase)}</p>` : ''}</div>
    <div class="vai"><button data-a="herois" data-v="1">Trocar time</button><button class="forte" data-a="entra" ${apto.length ? '' : 'disabled'}>Entrar</button></div></div></div>`);
}
// perigoso: mostra o que está em jogo antes de entrar
function janelaRisco() {
  const l = timeApto().map(c => c.nivel), a = Math.min(...l), z = Math.max(...l), rec = R.nivelRec(onde, prof, fase);
  janela(`<div class="cx aviso-r"><h2>Muito perigoso</h2><div class="contra"><div><small>Recomendado</small><b>${txtRec(onde, prof, fase)}</b></div><div><small>Seu time</small><b class="r2">${a === z ? a : `${a} a ${z}`}</b></div></div>${rec > R.NIVEL_MAX ? '<p>Faltam melhorias e habilidades fortes.</p>' : ''}<p>Se o grupo cair, perde todo o saque. Os heróis voltam vivos.</p><div class="centro"><button data-a="prepara">Voltar</button><button class="forte" data-a="entraJa">Entrar mesmo assim</button></div></div>`);
}

// ---------- janelas de gestão ----------
function janela(html) { const j = $('#janela'); j.innerHTML = html; j.hidden = false; }
let aberta = null, sel = null, sel2 = null, picks = [], tracoFica = null, entra = null, subiu = []; // entra: habilidade que vai trocar de lugar com uma das que ficam; subiu: o que a última fusão melhorou
const rolagem = (fn, todas) => { const y = [...document.querySelectorAll('#janela .rola')].map(r => r.scrollTop); fn(); [...document.querySelectorAll('#janela .rola')].forEach((r, i) => { if (!i || todas) r.scrollTop = y[i] || 0; }); };
// peça pequena de herói, igual em todas as telas: retrato, raridade na borda e nível. O resto fica no detalhe
const UP = '<em class="up"></em>'; // seta verde: isto sobe de nível
const falaPeca = c => [c.nome, R.CLASSES[c.classe].nome, `nível ${c.nivel}`, c.rar ? R.RARIDADES[c.rar].nome : '', E.time.includes(c.id) ? 'no time' : ''].filter(Boolean).join(', ');
function htmlPeca(c, cls = '', acao = 'sel', up = false, resto = '') {
  return `<button class="peca rar${c.rar || 0} ${cls}" data-a="${acao}" data-v="${c.id}" aria-label="${falaPeca(c)}" ${cls.includes('nao') ? 'disabled' : ''}><span class="cara">${img(retrato(vis(c)))}<u>${c.nivel}${up ? UP : ''}</u></span>${resto}</button>`;
}
const ordenadas = () => [...E.cartas].sort((a, b) => (E.time.includes(b.id) - E.time.includes(a.id)) || a.classe.localeCompare(b.classe) || b.nivel - a.nivel);
function barraXp(xp, antes = xp) {
  const n = R.nivelSkill(xp), a = R.XP_SKILL[n - 1], z = R.XP_SKILL[n] ?? a + 1, pc = v => Math.max(0, Math.min(100, (v - a) / (z - a) * 100)), cheio = n >= R.XP_SKILL.length;
  return `<small class="xp">${cheio ? 'Nível máximo' : `XP ${xp - a}/${z - a}${xp > antes ? ` (+${xp - antes})` : ''}`}</small><div class="barra">${cheio ? '<i style="width:100%"></i>' : `<i style="width:${pc(antes)}%"></i><i class="mais" style="width:${pc(xp) - pc(antes)}%"></i>`}</div>`;
}
const chip = (ic, txt, cls = '') => `<span class="ch ${cls}">${img(icone(ic))}${txt}</span>`; // ícone com valor curto, no lugar de frase
const risco2 = (antes, depois) => `<s>${antes}</s>${depois}`;
// quadradinhos das posições; soltos = acerta um deles, unidos numa barra = acerta todos de uma vez (verde: o próprio grupo)
const pontos = s => { const em = s.em || (s.alvo === 'grupo' ? '1234' : ''); return `<span class="pts ${R.emGrupo(s) ? 'junto' : ''} ${s.em ? '' : 'nosso'}">${em ? [1, 2, 3, 4].map(p => `<i class="${em.includes(p) ? 'e' : ''}"></i>`).join('') : ''}</span>`; };
const alcance = s => (s.alvo === 'grupo' ? 'Grupo todo' : s.alvo === 'aliado' ? 'Um aliado' : s.alvo === 'proprio' ? 'Só em si' : s.area ? `Até ${s.em.length} inimigos de uma vez` : 'Um inimigo');
const htmlHab = (s, tag = 'div', attrs = '', xp, antes) => { const nv = R.nivelSkill(xp ?? s.xp), k = { ...R.S[s.id], nv, forca: s.forca }; return `<${tag} class="hab ${attrs.includes('true') ? 'on' : ''}" ${attrs}>${img(icone(k.icone))}<div><div class="linha"><b>${k.nome} ${antes != null && R.nivelSkill(antes) < nv ? `${R.nivelSkill(antes)} → ` : ''}${nv}</b>${pontos(k)}</div><span>${R.descreve(k)}</span>${xp != null ? barraXp(xp, antes) : ''}</div></${tag}>`; };

const htmlTraco = c => `<p class="traco">${img(icone(tracoDe(c).icone))}<b>${tracoDe(c).nome}</b> ${tracoDe(c).txt}</p>`;
const htmlFrase = c => (c.unico ? `<p class="frase">“${HISTORIA.FRASES[c.unico]}”</p>` : '');
const PC = ['defesa', 'critico', 'esquiva', 'resist', 'precisao']; // atributos em porcentagem
let hab = null, quemSai = false, doPreparo = false; // habilidade aberta no detalhe; quemSai: time cheio, esperando tocar em quem dá a vaga; Heróis aberto a partir do preparo
const botaoHab = (id, nv, acao, cls = '', extra = '', pre = '') => `<button class="bh ${cls}" data-a="${acao}" data-v="${id}" aria-pressed="${cls.includes('on')}" aria-label="${R.S[id].nome}, nível ${String(nv).replace('Nv ', '').replace('→', ' para ')}">${img(icone(R.S[id].icone))}<b>${pre}${nv}</b>${extra}</button>`;
// o que é cada atributo: [ícone, explicação]
const ATRIB = { vida: ['cura', 'Quanto dano o herói aguenta'], dano: ['espada', 'Força dos ataques'], defesa: ['escudo', 'Corta essa parte do dano recebido'], esquiva: ['fumaca', 'Diminui a chance de ser acertado'], critico: ['punhal', 'Chance de um golpe bem mais forte'], precisao: ['mira', 'Chance de acertar, menos a Esquiva do alvo'], veloc: ['bota', 'Quem tem mais age antes'], resist: ['frasco', 'Evita veneno, sangramento, atordoar...'], ameaca: ['grito', 'Quanto maior, mais ele é atacado'] };
const fichaAtrib = v => `<div class="cx ficha"><div class="cab"><h3>Atributos</h3><button data-a="abre">Fechar</button></div><div class="rola">${Object.entries(ATRIB).map(([k, [ic, t]]) => `<div class="linha">${img(icone(ic))}<b>${R.ATRIBUTOS[k]}</b><b>${v(k)}</b><span>${t}</span></div>`).join('')}</div></div>`;
// habilidade tocada na tela de Heróis: tudo dela numa janelinha
// peça que cabe num encaixe vazio de quem está no time e não está com ninguém
const arteLivre = () => timeApto().some(c => [0, 1].some(i => !c.arte?.[i] && Object.keys(E.artes).some(k => R.cabeArte(c, i, k) && !R.donoArte(E, k))));
// encaixe do herói, ao lado das habilidades: só o ícone; o resto aparece na janelinha
const htmlEncaixe = (c, i) => { const k = c.arte?.[i], p = R.ARTEFATOS[k]; return `<button class="encaixe ${p ? 'cheio' : ''}" data-a="abre" data-v="arte${i}" aria-label="${p ? `${p.nome}: ${p.txt}` : `Encaixe ${i ? 'livre' : 'da classe'} vazio`}">${p ? img(icone(k)) : '<i class="vaga">+</i>'}</button>`; };
const ondeArte = p => `${R.MASMORRAS[p.de[0]].nome.split(' ')[0]}: ${R.fasesDe(p.de[0])[p.de[1]].nome}`;
// escolher a peça: as que ele tem primeiro; as que faltam ficam apagadas e dizem onde caem
const fichaArte = (c, i) => {
  const l = Object.keys(R.ARTEFATOS).filter(k => R.cabeArte(c, i, k) && c.arte?.[1 - i] !== k), tem = k => E.artes[k] ? 1 : 0, atual = c.arte?.[i];
  return `<div class="cx ficha artes"><div class="cab"><h3>${i ? 'Encaixe livre' : `Encaixe de ${R.CLASSES[c.classe].nome}`}</h3>${atual ? `<button data-a="veste" data-v="${i}">Tirar</button>` : ''}<button data-a="abre">Fechar</button></div><div class="rola">${l.sort((a, b) => (b === atual) - (a === atual) || tem(b) - tem(a)).map(k => { const p = R.ARTEFATOS[k], d = tem(k) && R.donoArte(E, k); return `<button class="${k === atual ? 'on' : ''}" data-a="veste" data-v="${i}-${k}" aria-pressed="${k === atual}" ${tem(k) ? '' : 'disabled'}>${img(icone(k))}<span><b>${p.nome}</b><small>${p.txt}</small></span>${!tem(k) ? `<em>${ondeArte(p)}</em>` : d && d !== c ? `<em>${img(retrato(vis(d)))}${d.nome}</em>` : ''}</button>`; }).join('')}</div></div>`;
};
const fichaHab = (c, s) => { const k = R.habDe(c, s, B); return `<div class="cx ficha"><div class="cab">${img(icone(k.icone))}<h3>${k.nome} ${k.nv}</h3><button data-a="abre">Fechar</button></div><div class="linha alc">${pontos(k)}<b>${alcance(k)}</b></div><p>${R.descreve(k)}</p>${barraXp(s.xp)}
  ${E.perolas && k.nv < R.XP_SKILL.length ? `<button data-a="perola" data-v="${s.id}" aria-label="Usar pérola: +${R.XP_PEROLA} de XP">${chip('perola', `−1 → +${R.XP_PEROLA} XP`)}</button>` : ''}${E.estrelas && R.trocasDe(c, s.id).length ? `<button data-a="troca" data-v="${s.id}" aria-label="Trocar por outra habilidade">${chip('estrela', '−1 → Trocar habilidade')}</button>` : ''}</div>`; };
let sobre = null; // janelinha aberta sobre Heróis: id da habilidade, 'atributos', 'arte0' ou 'arte1'
function janelaHerois() {
  aberta = janelaHerois; const c = carta(sel) || carta(E.time.find(Boolean)) || E.cartas[0]; sel = c.id;
  const a = R.atributos(c, B), p = E.time.includes(c.id), reliquias = R.RELIQUIAS.filter(k => E[k]), v = k => `${Math.round(a[k])}${PC.includes(k) ? '%' : ''}`;
  const s = c.skills.find(x => x.id === sobre);
  if (p || E.time.length < 4) quemSai = false;
  const doTime = [3, 2, 1, 0].map(i => { const q = carta(E.time[i]); return q ? htmlPeca(q, `${q.id === c.id ? 'sel' : ''} ${quemSai ? 'pede' : ''}`, quemSai ? 'poe' : 'sel', false, `<b>${q.nome}</b>`) : '<i class="vaga">+</i>'; }).join('');
  janela(`<div class="cx cheia"><div class="cab"><h2>Heróis</h2><span>${E.cartas.length}/${R.ROSTER_MAX}</span>${reliquias.length ? `<button class="reliq" data-a="reliquias" aria-label="Trocar relíquias">${reliquias.map(k => img(icone(RELIQ[k][0]), RELIQ[k][1]) + E[k]).join('')}</button>` : ''}<button data-a="fecha">${doPreparo ? 'Voltar' : 'Fechar'}</button></div>
    <div class="herois"><div class="esq"><div class="banca ${quemSai ? 'pede' : ''}"><div class="faixa-t">${img(icone('bandeira'))}<b>${quemSai ? 'Quem sai?' : 'Time'}</b></div>${doTime}</div><div class="rola pecas ${quemSai ? 'apaga' : ''}">${ordenadas().filter(q => !E.time.includes(q.id)).map(q => htmlPeca(q, q.id === c.id ? 'sel' : '')).join('')}</div></div>
    <div class="det"><div class="topo-h" style="--k:${R.CLASSES[c.classe].cor}"><div class="linha"><h3 class="rar${c.rar || 0}">${c.nome}</h3><span>Nv ${c.nivel}</span></div><div class="linha"><small>${R.CLASSES[c.classe].nome}${c.rar ? ` <em class="rar${c.rar}">${R.RARIDADES[c.rar].nome}</em>` : ''}</small><span class="ch">${tracoDe(c).etq}</span></div>${R.CLASSES[c.classe].regra ? `<small>${R.CLASSES[c.classe].regra}</small>` : ''}${c.nivel < R.NIVEL_MAX ? `<div class="barra" aria-label="XP ${c.xp} de ${R.xpNivel(c.nivel)}"><i style="width:${c.xp / R.xpNivel(c.nivel) * 100}%"></i></div>` : ''}</div>
    <div class="rola"><div class="tres ${Object.keys(E.artes).length ? 'mais' : ''}">${c.skills.map(k => botaoHab(k.id, R.nivelSkill(k.xp), 'abre', '', '', 'Nv ')).join('')}${Object.keys(E.artes).length ? htmlEncaixe(c, 0) + htmlEncaixe(c, 1) : ''}</div>
    <button class="attrs" data-a="abre" data-v="atributos" aria-label="Atributos: ver o que é cada um">${Object.keys(ATRIB).filter(k => k !== 'ameaca').map(k => `<span>${img(icone(ATRIB[k][0]))}${R.ATRIBUTOS[k]}<b>${v(k)}</b></span>`).join('')}</button>
    ${tracoDe(c).bon ? '' : htmlTraco(c)}${htmlFrase(c)}
    ${E.brasas && R.temperas(c) < R.TEMPERA_MAX ? `<button data-a="tempera">${img(icone('brasa'))}Temperar ${R.temperas(c)}/${R.TEMPERA_MAX}</button>` : R.temperas(c) ? chip('brasa', `Têmpera ${R.temperas(c)}/${R.TEMPERA_MAX}`) : ''}</div>
    <div class="pe">${p ? `<button data-a="tira" ${E.time.length > 1 ? '' : 'disabled'}>Tirar do time</button>` : quemSai ? '<button data-a="ficaTime">Cancelar</button>' : '<button class="forte" data-a="poe">Colocar no time</button>'}</div></div></div>${s || sobre && sobre in { atributos: 1, arte0: 1, arte1: 1 } ? `<div class="sobre"><button data-a="abre" aria-label="Fechar"></button>${s ? fichaHab(c, s) : sobre === 'atributos' ? fichaAtrib(v) : fichaArte(c, +sobre[4])}</div>` : ''}</div>`);
}
function janelaTempera() {
  const c = carta(sel), a = R.atributos(c, B), pc = k => (PC.includes(k) ? '%' : '');
  janela(`<div class="cx cheia"><div class="cab"><h2>Temperar</h2><button data-a="herois">Voltar</button></div><div class="linha"><b>${c.nome}</b>${chip('brasa', '−1')}<span class="ch" aria-label="${R.temperas(c)} de ${R.TEMPERA_MAX} têmperas">${Array.from({ length: R.TEMPERA_MAX }, (_, i) => `<i class="${i < R.temperas(c) ? 'on' : ''}"></i>`).join('')}</span></div>
    <div class="rola temperas">${Object.entries(R.TEMPERA).map(([k, v]) => `<button data-a="temperar" data-v="${k}"><b>${R.ATRIBUTOS[k]}</b><span>${Math.round(a[k])}${pc(k)} → ${Math.round(a[k] + v)}${pc(k)}</span></button>`).join('')}</div></div>`);
}
let trocando = null;
function janelaTroca(id) {
  trocando = id; const c = carta(sel), s = c.skills.find(x => x.id === id);
  janela(`<div class="cx cheia"><div class="cab"><h2>Trocar habilidade</h2><button data-a="herois">Voltar</button></div><div class="linha">${chip(R.S[id].icone, `<s>${R.S[id].nome}</s> → ?`)}${chip('estrela', '−1')}</div>
    <div class="rola" style="display:flex;flex-direction:column;gap:.35rem">${R.trocasDe(c, id).map(n => htmlHab({ id: n }, 'button', `data-a="trocaPor" data-v="${n}"`, s.xp)).join('')}</div></div>`);
}
// ---------- cópia do save ----------
// quem desligou as animações do aparelho veria o jogo quase parado sem saber por quê: pergunta uma vez
function janelaMovimento() { janela('<div class="cx pergunta-m"><h3>Ligar as animações do jogo?</h3><p>As animações deste aparelho estão desligadas, e o jogo está seguindo isso.</p><div class="centro"><button data-a="mov" data-v="0">Deixar desligadas</button><button class="forte" data-a="mov" data-v="1">Ligar</button></div></div>'); }
function janelaSave() {
  aberta = janelaSave; salva();
  janela(`<div class="cx media"><div class="cab"><h2>Seu save</h2><button data-a="mov" data-v="${CALMO ? 1 : 0}">Animações: ${CALMO ? 'desligadas' : 'ligadas'}</button><button data-a="fecha">Fechar</button></div><p>O progresso fica neste aparelho. Copie o código e guarde em outro lugar, como uma conversa com você mesmo.</p><textarea id="codigo" rows="4" spellcheck="false" aria-label="Código do save">${btoa(unescape(encodeURIComponent(JSON.stringify(E))))}</textarea><div class="centro"><button data-a="copiaSave">Copiar código</button><button data-a="carregaSave">Carregar o código da caixa</button></div><p id="avisoSave">Para recuperar, cole um código na caixa e toque em Carregar.</p></div>`);
}
let trocaSave = null;
// ---------- missões ----------
function diaNovo() { const v = R.missoesDoDia(E); if (v) aviso(`Prêmio das missões de ontem: +${v} ouro`); }
function marca(id, cl) { diaNovo(); const m = R.progride(E, id, cl); if (m) aviso(`Missão cumprida: ${R.textoMissao(m)}`); }
const missoesProntas = () => E.missoes.l.filter(m => R.cumprida(m) && !m.pego).length;
const linhaMeta = (nome, sub, feito, n, premio, fim) => `<div class="missao"><div><b>${nome}</b><small>${sub}</small><div class="barra"><i style="width:${feito / n * 100}%"></i></div></div>${premio}${fim}</div>`;
const RELIQ = { perolas: ['perola', 'Pérolas'], estrelas: ['estrela', 'Fragmentos de estrela'], brasas: ['brasa', 'Brasas reais'] };
const htmlPremio = p => `<span class="preco">${p.mitica ? 'Uma mítica' : ''}${p.ouro ? img(icone('ouro'), 'ouro') + p.ouro : ''}${R.RELIQUIAS.filter(k => p[k]).map(k => img(icone(RELIQ[k][0]), RELIQ[k][1]) + p[k]).join('')}</span>`;
const abas = v => `<div class="abas">${[['missoes', 'Do dia', missoesProntas()], ['marcos', 'Marcos', R.marcosProntos(E).length]].map(([a, n, q]) => `<button data-a="${a}" class="${a === v ? 'on' : ''}">${n}${q ? `<i class="selo" style="font-style:normal">${q}</i>` : ''}</button>`).join('')}</div>`;
function janelaMarcos() {
  aberta = janelaMarcos; diaNovo();
  const l = R.MARCOS.map(m => ({ m, a: R.marcoAtual(E, m) })), pronto = o => (o.a ? (o.a.feito >= o.a.n ? 2 : 1) : 0);
  janela(`<div class="cx media"><div class="cab"><h2>Marcos</h2>${abas('marcos')}<button data-a="fecha">Fechar</button></div><div class="rola">${l.sort((x, y) => pronto(y) - pronto(x)).map(({ m, a }) => a ? linhaMeta(m.nome, m.txt(a.n), a.feito, a.n, htmlPremio(a.premio), a.feito >= a.n ? `<button class="forte" data-a="pegaMarco" data-v="${m.id}">Receber</button>` : `<em>${a.feito}/${a.n}</em>`) : `<div class="missao pega"><div><b>${m.nome}</b><small>Todos os marcos cumpridos</small></div><span></span><em>Completo</em></div>`).join('')}</div></div>`);
}
function janelaRotas() {
  aberta = janelaRotas; const min = Math.max(1, Math.ceil(R.ROTAS.vilas.carta - (E.busca || 0)));
  const ganhos = (id, q) => { const g = R.rendaPorMin(E, q), h = v => `+${Math.round(v * 60)}/h`; return chip('ouro', h(g.ouro)) + chip('ferro', h(g.ferro)) + (g.xp ? `<span class="ch forte">${h(g.xp)} XP para todos</span>` : '') + (q.carta ? `<span class="ch forte">1 carta a cada ${q.carta / 60} h</span>` : ''); };
  janela(`<div class="cx media"><div class="cab"><h2>Rota da caravana</h2><button data-a="fecha">Fechar</button></div><div class="ops col">${Object.entries(R.ROTAS).map(([id, q]) => `<button data-a="rota" data-v="${id}" class="${E.rota === id ? 'on' : ''}" aria-pressed="${E.rota === id}"><b>${q.nome}</b><span class="chs">${ganhos(id, q)}</span>${q.carta && (E.rota === id || E.busca) ? `<span class="barra" aria-label="Faltam ${min} min para a próxima carta"><i style="width:${100 - min / q.carta * 100}%"></i></span>` : ''}</button>`).join('')}</div><p>Rende até com o jogo fechado. Profundidades vencidas: +${Math.round((R.fama(E) - 1) * 100)}%</p></div>`);
}
function janelaReliquias() {
  aberta = janelaReliquias;
  janela(`<div class="cx media"><div class="cab"><h2>Trocar relíquias</h2><button data-a="herois">Voltar</button></div><div class="ops">${R.RELIQUIAS.map(d => `<div class="missao troco"><div><b>${RELIQ[d][1]}</b><small>Você tem ${E[d] || 0}</small></div>${R.RELIQUIAS.filter(p => p !== d).map(p => `<button data-a="trocaRel" data-v="${d}-${p}" ${E[d] >= R.TROCO ? '' : 'disabled'} aria-label="Trocar ${R.TROCO} ${RELIQ[d][1]} por 1 ${RELIQ[p][1]}">${R.TROCO}${img(icone(RELIQ[d][0]))}→ 1${img(icone(RELIQ[p][0]))}</button>`).join('')}</div>`).join('')}</div></div>`);
}
function janelaMissoes() {
  aberta = janelaMissoes; diaNovo();
  janela(`<div class="cx media"><div class="cab"><h2>Missões</h2>${abas('missoes')}<button data-a="fecha">Fechar</button></div>${E.missoes.l.map((m, i) => { const n = R.MISSOES[m.id].n, ok = R.cumprida(m); return `<div class="missao ${m.pego ? 'pega' : ''}"><div><b>${R.textoMissao(m)}</b><div class="barra"><i style="width:${m.feito / n * 100}%"></i></div></div>${preco(m.ouro, m.ferro)}${m.pego ? '<em>Recebido</em>' : ok ? `<button class="forte" data-a="pegaMissao" data-v="${i}">Receber</button>` : `<em>${m.feito}/${n}</em>`}</div>`; }).join('')}</div>`);
}
const serve = (a, b) => a !== b && a.classe === b.classe && !(a.unico && b.unico && a.unico !== b.unico);
const sobem = (a, b) => a.skills.filter(s => { const x = b.skills.find(k => k.id === s.id); return x && Math.min(R.nivelSkill(s.xp), R.nivelSkill(x.xp)) < R.XP_SKILL.length; }).length; // iguais que ainda têm o que subir
const melhorPar = c => E.cartas.reduce((m, q) => (serve(c, q) ? Math.max(m, sobem(c, q)) : m), -1); // -1: não tem com quem fundir
// o que esta fusão joga fora e as regras não impedem. Lista vazia: funde direto
function perdas(a, b) {
  const l = [], op = R.opcoesFusao(a, b, B.mestre), sai = op.filter(o => !picks.includes(o.id) && R.nivelSkill(o.xp) >= 4), t = R.temperas(a) + R.temperas(b) - R.TEMPERA_MAX;
  if (b.unico) l.push(['estrela', `${b.nome}, mítica repetida, é gasta`]);
  if (E.time.includes(a.id) && E.time.includes(b.id)) l.push(['bandeira', 'O time perde um herói']);
  if (t > 0) l.push(['brasa', `−${t} têmpera${t > 1 ? 's' : ''}: o limite é ${R.TEMPERA_MAX}`]);
  for (const o of sai) l.push([R.S[o.id].icone, `Sai ${R.S[o.id].nome}, nível ${R.nivelSkill(o.xp)}`]);
  if (!picks.some(id => R.S[id].mult)) l.push(['espada', 'O herói fica sem nenhum ataque']);
  return l;
}
// habilidades de a que passam de nível se q for gasta
const sobeCom = (a, q) => R.opcoesFusao(a, q, B.mestre).filter(o => o.igual && R.nivelSkill(o.xp) > R.nivelSkill(a.skills.find(s => s.id === o.id).xp)).map(o => o.id);
function janelaFusao() {
  aberta = janelaFusao; const a = carta(sel), b = carta(sel2), nv = R.nivelSkill;
  const icones = (q, up, apaga) => `<span class="habs">${q.skills.map(s => `<span class="${apaga && !a.skills.some(x => x.id === s.id) ? 'apaga' : ''}">${img(icone(R.S[s.id].icone))}${up.includes(s.id) ? UP : ''}</span>`).join('')}</span>`;
  const naFusao = (q, cls, up, apaga) => htmlPeca(q, `cf ${cls}`, 'funde1', apaga && q.nivel > a.nivel, icones(q, up, apaga) + (E.time.includes(q.id) ? img(icone('bandeira'), 'No time') : ''));
  const cab = `<div class="cab">${a ? '<button data-a="fusao" aria-label="Voltar para todas as cartas">‹</button>' : ''}<h2>Fusão</h2>${a ? '' : `<span>${E.cartas.length}/${R.ROSTER_MAX}</span>`}<button data-a="fecha">Fechar</button></div>`;
  if (!a) { // por classe, começando pela que tem o melhor par; classe sem par fica no fim, apagada
    const g = {}; for (const c of E.cartas) (g[c.classe] ||= []).push([melhorPar(c), c]);
    const l = Object.entries(g).map(([k, q]) => [k, q.sort((x, y) => y[0] - x[0] || y[1].nivel - x[1].nivel)]).sort((x, y) => y[1][0][0] - x[1][0][0] || x[0].localeCompare(y[0]));
    janela(`<div class="cx cheia">${cab}<p>${l.some(x => x[1][0][0] >= 0) ? 'Escolha o herói que vai ficar mais forte' : 'Nenhum par: junte duas cartas da mesma classe'}</p><div class="rola pecas todas">${l.map(([k, q]) => `<h3>${R.CLASSES[k].nome}</h3>${q.map(([m, c]) => naFusao(c, m < 0 ? 'nao' : '', [])).join('')}`).join('')}</div></div>`);
    return;
  }
  // só quem serve, do melhor par para o pior; quem está no time e quem tem mais nível vai para o fim
  const l = E.cartas.filter(q => serve(a, q)).map(q => [q, sobeCom(a, q)]).sort(([x, i], [y, j]) => j.length - i.length || sobem(a, y) - sobem(a, x) || E.time.includes(x.id) - E.time.includes(y.id) || x.nivel - y.nivel);
  const n = b ? R.funde(a, b, picks, B.mestre, tracoFica) : a, op = b ? R.opcoesFusao(a, b, B.mestre) : [], saem = op.filter(o => !picks.includes(o.id)), un = R.fixaDe(a);
  if (![...n.skills, ...saem].some(s => s.id === hab)) hab = n.skills[0].id;
  const s = [...n.skills, ...saem].find(x => x.id === hab), t = R.temperas(n);
  const fica = x => { // o que a carta tinha e o que passa a ter
    const velho = a.skills.find(k => k.id === x.id)?.xp ?? b?.skills.find(k => k.id === x.id).xp, de = nv(velho), para = nv(x.xp), sobe = para > de || !b && subiu.includes(x.id);
    const z = R.XP_SKILL[para - 1], f = R.XP_SKILL[para], pc = v => (f ? Math.max(0, (v - z) / (f - z) * 100) : 100);
    return botaoHab(x.id, para > de ? `${de}→${para}` : `Nv ${para}`, 'pick', `${x.id === hab && !entra ? 'on' : ''} ${entra && x.id !== un ? 'pede' : ''}`, `${sobe ? UP : ''}<div class="barra"><i style="width:${pc(velho)}%"></i><i class="ganho" style="width:${pc(x.xp) - pc(velho)}%"></i></div>`);
  };
  janela(`<div class="cx cheia">${cab}<div class="funde"><div class="rola pecas">${l.map(([q, up]) => naFusao(q, q === b ? 'gasta' : '', up, true)).join('')}${l.length ? '' : `<p class="nada">Nenhuma outra carta de ${R.CLASSES[a.classe].nome}<button data-a="taverna">Recrutar</button></p>`}</div>
    <div class="det"><div class="fusao"><div class="par">${htmlPeca(n, 'sel', 'funde1', n.nivel > a.nivel)}<small>Fica</small></div><b class="seta"></b><div class="par vai">${b ? htmlPeca(b, 'gasta', 'funde1') : '<i class="vaga">?</i>'}<small>${b ? 'Vai embora' : 'Quem vai?'}</small></div>
    <div class="ops">${b && a.traco !== b.traco ? [a, b].map(c => `<button data-a="tracoFica" data-v="${c.traco}" class="${tracoFica === c.traco ? 'on' : 'sai'}" aria-pressed="${tracoFica === c.traco}" aria-label="Ficar com o traço ${tracoDe(c).nome}: ${tracoDe(c).txt}"><i class="bola"></i>${tracoDe(c).etq}</button>`).join('') : `<b>${n.nome}</b><span>${tracoDe(n).etq}</span>`}${b && R.temperas(b) ? chip('brasa', `Têmpera ${R.temperas(a)}→${t}`) : ''}</div></div>
    <div class="leva"><small>${b ? 'Ficam' : ''}</small><div class="tres">${n.skills.map(fica).join('')}</div></div>
    ${saem.length ? `<div class="leva"><small>Saem</small><div class="tres">${saem.map(x => botaoHab(x.id, `Nv ${nv(x.xp)}`, 'pick', entra === x.id ? 'on' : 'sai')).join('')}</div></div>` : ''}
    <div class="rodape"><div class="rola">${entra ? `<b class="pergunta">${R.S[entra].nome} entra no lugar de qual?</b><span>${R.descreve({ ...R.S[entra], nv: nv(s.xp) })}</span>` : htmlHab(s)}</div>${b ? `<button class="forte" data-a="${perdas(a, b).length ? 'confere' : 'fundir'}">Fundir</button>` : ''}</div></div></div></div>`);
}
function janelaConfere() {
  const a = carta(sel), b = carta(sel2);
  janela(`<div class="cx" style="width:22rem"><h3>Fundir mesmo assim?</h3><div class="ops">${perdas(a, b).map(([ic, x]) => chip(ic, x, 'ruim')).join('')}</div><p>Não dá para desfazer.</p><div class="centro"><button data-a="voltaFusao">Voltar</button><button class="forte" data-a="fundir">Fundir</button></div></div>`);
}
const pacote = () => R.precoBooster(E, B.desconto);
const botaoBooster = txt => { const cheio = E.cartas.length + R.BOOSTER > R.ROSTER_MAX; return cheio ? '<button class="forte" data-a="fusao">Cheio: fundir</button>' : `<button class="forte" data-a="booster" ${E.ouro < pacote() ? 'disabled' : ''}>${txt} ${preco(pacote())}</button>`; };
function janelaTaverna() {
  aberta = janelaTaverna; diaNovo(); const resta = R.GARANTIA - (E.azar || 0);
  janela(`<div class="cx cheia"><div class="cab"><h2>Recrutar</h2><span>${E.cartas.length}/${R.ROSTER_MAX}</span>${recursos()}<button data-a="fecha">Fechar</button></div><div class="loja"><div class="pac"><img src="${arteBooster()}" alt="Booster com 3 cartas">${botaoBooster('Abrir')}${pacote() > R.PRECO_BOOSTER - (B.desconto || 0) ? `<small>Amanhã ${preco(R.PRECO_BOOSTER - (B.desconto || 0))}</small>` : ''}</div>
    <div class="rola"><div class="chances">${R.RARIDADES.map((r, i) => `<div class="rar${i}"><b>${r.nome}</b><span>${r.chance}%</span></div>`).join('')}</div>
    <div><div class="linha"><b>${resta > 1 ? `Mítica em até ${resta} boosters` : 'O próximo traz uma mítica'}</b></div><div class="barra mitica"><i style="width:${(R.GARANTIA - resta) / R.GARANTIA * 100}%"></i></div></div>
    <div class="unicos">${Object.entries(R.UNICOS).map(([id, u]) => { const tem = E.cartas.some(c => c.unico === id); return `<div class="${tem ? 'tem' : ''}">${img(retrato(id), tem ? u.nome : 'Ainda não encontrado')}<b>${tem ? u.nome : '???'}</b><small>${R.CLASSES[u.classe].nome}</small></div>`; }).join('')}</div></div></div></div>`);
}
let pacoteAberto = null; // { l: cartas, v: quais já foram viradas }. As cartas já estão salvas na caravana: fechar aqui não perde nada
// o pacote fechado: três toques rasgam, e a cor da luz que vaza entrega a melhor carta aos poucos
function janelaPacote() {
  aberta = null; const faisca = Array.from({ length: 20 }, (_, i) => `<i style="--a:${i * 18}deg;--d:${7 + i % 5 * 2}rem"></i>`).join('');
  janela(`<div class="pacote p0"><div class="raios"></div><button data-a="rasga" aria-label="Rasgar o booster"><img class="corpo" src="${arteBooster()}" alt=""><img class="tira" src="${arteBooster()}" alt=""><u></u></button><div class="faiscas">${faisca}</div><b>Toque para rasgar</b></div>`);
}
function janelaBooster(chega) {
  const { l, v, virando } = pacoteAberto, todas = v.every(Boolean) && !virando;
  janela(`<div class="cx cheia"><div class="cab"><h2>${todas ? 'Novos heróis' : 'Toque para virar'}</h2>${todas ? recursos() : ''}${todas ? `${botaoBooster('Abrir outro')}<button data-a="taverna">Guardar</button>` : `<button data-a="vira" data-v="t" ${virando ? 'disabled' : ''}>Virar todas</button>`}</div>
    <div class="oferta abre ${chega ? 'chega' : ''}">${l.map((c, i) => v[i] ? `<div class="rar${c.rar} ${v[i] === 2 ? 'nova' : ''}" style="--k:${R.CLASSES[c.classe].cor}"><div class="t">${img(retrato(vis(c)))}<div><em>${R.RARIDADES[c.rar].nome}</em><h3>${c.nome}</h3>${c.unico ? R.UNICOS[c.unico].titulo : R.CLASSES[c.classe].nome}<br>Nível ${c.nivel}</div></div><div class="rola" style="flex:1">${htmlFrase(c)}${htmlTraco(c)}${c.skills.map(s => htmlHab(s)).join('')}</div></div>` : `<button class="verso rar${c.rar}" style="--i:${i}" data-a="vira" data-v="${i}" aria-label="Virar a carta ${i + 1}"><img src="${arteBooster(1)}" alt=""></button>`).join('')}</div></div>`);
}
const LADO = { ofensivo: [-1, -1], defensivo: [-1, 1], estrategico: [1, -1], loot: [1, 1] };
// posição do nó em % da árvore: tronco perto do centro, dois caminhos indo para a borda
function posNo(n) {
  const [sx, sy] = LADO[n.ramo];
  if (n.i === 0) return [50 + sx * 9, 50 + sy * 25];
  const c = (n.i - 1) % 4, fora = n.i <= 4;
  return [50 + sx * (17.5 + c * 9.2), 50 + sy * ((fora ? 37 : 13) + (c % 2 ? 2 : -2))];
}
let noSel = 'ofensivo0';
function janelaMelhorias() {
  aberta = janelaMelhorias;
  const A = E.arvore, aceso = R.arvoreCheia(A);
  const kf = R.custoFogo(E.fogo), fichaFogo = noSel === 'fogo' && `<div class="ficha"><div><b>Fogo da Caravana${E.fogo ? ` <small>nível ${E.fogo}</small>` : ''}</b><span>+1% de dano e vida por nível, sem limite</span></div>${aceso ? `<button class="forte" data-a="acende" ${E.ouro < kf.ouro || E.ferro < kf.ferro ? 'disabled' : ''}>Alimentar ${preco(kf.ouro, kf.ferro)}</button>` : '<em>Abre com a árvore completa</em>'}</div>`;
  const s = R.noDe(noSel) || R.NOS[0], nv = R.nivelNo(A, s.id), k = R.custoNo(A), bd = R.badalos(E), cheio = R.cheio(A, s.id);
  const falta = !R.liberado(A, s) ? 'Complete antes um nó vizinho' : s.mestre && bd < 1 ? 'Falta um badalo: vença uma profundidade nova na Cripta' : E.ouro < k.ouro ? 'Falta ouro' : E.ferro < k.ferro ? 'Falta ferro' : '';
  const fio = (a, b, on, cor) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" ${on ? `class="on" style="stroke:${cor}"` : ''}/>`;
  const fios = R.NOS.map(n => (n.de.length ? n.de : [null]).map(d => (d && d > n.id && n.i === 3 ? '' : fio(d ? posNo(R.noDe(d)) : [50, 50], posNo(n), A[n.id] && (!d || A[d]), R.RAMOS[n.ramo].cor))).join('')).join('');
  janela(`<div class="cx cheia"><div class="cab"><h2>Melhorias</h2><div class="recurso">${img(icone('badalo'), 'Badalos')}${bd}</div>${recursos()}<button data-a="fecha">Fechar</button></div>
    <div class="arvore"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${fios}</svg><button class="raiz ${noSel === 'fogo' ? 'sel' : ''}" data-a="no" data-v="fogo" aria-label="Fogo da Caravana">${img(icone('fogo'))}${E.fogo ? `<u>${E.fogo}</u>` : ''}</button>
    ${Object.entries(R.RAMOS).map(([id, r]) => `<b class="ramo" style="left:${50 + LADO[id][0] * 7}%;top:${50 + LADO[id][1] * 45}%;color:${r.cor}">${r.nome}</b>`).join('')}
    ${R.NOS.map(n => { const [x, y] = posNo(n), v = R.nivelNo(A, n.id), livre = R.liberado(A, n); return `<button class="no ${v ? 'aceso' : livre ? 'livre' : ''} ${v === n.max ? 'cheio' : ''} ${n.mestre ? 'mestre' : ''} ${n.id === noSel ? 'sel' : ''}" style="left:${x}%;top:${y}%;--c:${R.RAMOS[n.ramo].cor}" data-a="no" data-v="${n.id}" aria-label="${n.nome}, nível ${v} de ${n.max}"><i>${img(icone(n.icone))}</i>${n.mestre || !(v || livre) ? '' : `<u>${v}/${n.max}</u>`}</button>`; }).join('')}</div>
    ${fichaFogo || `<div class="ficha"><div><b style="color:${R.RAMOS[s.ramo].cor}">${s.nome}${s.max > 1 ? ` <small>nível ${nv} de ${s.max}</small>` : ''}</b><span>${R.descreveNo(s, nv || 1)}${nv && !cheio ? `. No próximo nível: ${Object.values(s.ef)[0] * (nv + 1)}${s.ef.veloc || s.ef.desconto || s.ef.mestre ? '' : '%'}` : ''}</span></div>${cheio ? '<em>Completo</em>' : `${falta ? `<em>${falta}</em>` : ''}<button class="forte" data-a="acende" ${falta ? 'disabled' : ''}>${nv ? 'Melhorar' : 'Acender'} ${preco(k.ouro, k.ferro)}${s.mestre ? `<span class="preco">${img(icone('badalo'), 'badalo')}1</span>` : ''}</button>`}</div>`}</div>`);
}

// ---------- tutorial ----------
const comTutorial = () => !!Guia.METAS[E.visu.tut];
function passaGuia() { if (!comTutorial()) return; if (++E.visu.tut >= Guia.METAS.length) { delete E.visu.tut; Guia.some(); aviso('Fim do tutorial. Boa caçada!'); } salva(); }
function tickGuia() {
  if (!comTutorial() || E.desc && !exp) return; // descida esperando: o tutorial continua dela
  const par = ordenadas().find((a, i, v) => v.some((b, j) => j > i && a.classe === b.classe)), k = R.custoNo(E.arvore);
  const c = { vez, exp, par: par && par.id, sel, podeAcender: E.ouro >= k.ouro && E.ferro >= k.ferro }, m = Guia.METAS[E.visu.tut];
  if (m.fim && m.fim(c) || m.turno && (!exp || exp.fim)) return passaGuia();
  Guia.mostra(m, c, moldura);
}

// ---------- expedição ----------
const ABORTA = Symbol('recuou');
let exp = null, luta = null, rapido = !!E.visu.rapido, auto = false, autoVolta = false, cena = { us: [], fx: [], treme: 0 };
const espera = ms => new Promise((ok, nao) => setTimeout(() => (exp && exp.recua ? nao(ABORTA) : ok()), rapido ? ms * .5 : ms));
const xHeroi = p => W / 2 - 26 - (p - 1) * Math.min(39, (W / 2 - 46) / 3), xIni = p => W / 2 + 26 + (p - 1) * Math.min(39, (W / 2 - 46) / 3);
const xAlvoDe = u => { const p = R.postos(luta, u), m = p.reduce((a, b) => a + b, 0) / p.length; return u.lado === 'h' ? xHeroi(m) : xIni(m); };
// itens da fase: conta os pontos já vencidos
const iconeItem = () => R.fasesDe(exp.onde)[exp.fase].item.toLowerCase(); // o ícone tem o nome do item
const itens = () => { const l = exp.passos.filter(p => p.t === 'item'); return l.length ? `<span class="itens" aria-label="Itens recolhidos">${l.map(p => `<b class="${exp.passos.indexOf(p) < exp.i || p.pego ? 'on' : ''}">${img(icone(iconeItem()))}</b>`).join('')}</span>` : ''; };
const sacola = () => (exp.achados.length ? chip('misterio', exp.achados.length, 'forte') : ''); // itens ainda sem identificar
function topoCripta() {
  const r = exp.arena;
  $('#topo').innerHTML = `${r ? `<div class="rival">${img(retrato(r.avatar))}<div>${r.nome}${chip('fogo', luta ? luta.rival.chama : '')}</div></div>` : `<div class="rota" aria-label="Sala ${exp.i + 1} de ${exp.passos.length}">${exp.passos.map((p, i) => `<i class="${i < exp.i ? 'ok' : i === exp.i ? 'ja' : ''} ${['chefe', 'elite', 'item'].includes(p.t) ? p.t : ''}"></i>`).join('')}${itens()}${sacola()}</div>`}<div class="meio">${luta ? `<div class="fila">${[luta.atual, ...luta.fila].filter(Boolean).slice(0, W < 350 ? 5 : 7).map(u => `<i class="${u.lado}">${img(cabecinha(vis(u)), u.nome)}</i>`).join('')}</div>` : ''}</div>
    <button data-a="rapido" class="${rapido ? 'on' : ''}">${rapido ? '2x' : '1x'}</button>${luta ? `<button data-a="auto" class="${auto ? 'on' : ''}">Auto</button>` : ''}<button data-a="som" aria-label="Som">${img(icone(E.som ? 'som' : 'mudo'))}</button><button data-a="recuar">Recuar</button>${luta ? '' : '<div class="chama"></div>'}`;
  mostraChama();
}
// medidor da chama, com os dois gastos quando é a vez do jogador
// gasto que piora a luz pede um segundo toque: o primeiro (arma) só mostra como vai ficar
let arma = null;
const confirmaChama = o => { if (arma === o || R.luz(exp.chama) === R.luz(exp.chama - R.CHAMA[o])) { arma = null; return true; } arma = o; mostraChama(); return false; };
function mostraChama() {
  const e = $('#palco .chama'); if (!e) return; // andando, no topo; na luta, na barra de baixo
  if (!vez) arma = null;
  const n = exp.chama, l = R.luz(n), k = R.LUZ.indexOf(l), K = R.CHAMA, fica = arma ? n - K[arma] : n, ve = R.LUZ.indexOf(R.luz(fica)), caido = luta && luta.caidos[luta.caidos.length - 1];
  e.className = `chama l${k}`;
  const zona = v => R.LUZ.indexOf(R.luz(v)), efeito = q => chip('caveira', `+${Math.round((R.LUZ[q].perigo - 1) * 100)}%`) + (exp.arena ? '' : chip('ouro', `+${Math.round((R.LUZ[q].saque - 1) * 100)}%`));
  e.innerHTML = `<div aria-label="Chama ${n} de ${K.max}">${img(icone('fogo'))}<b>${fica}</b><span>${Array.from({ length: K.max }, (_, i) => `<i class="z${zona(i + 1)} ${i < n ? 'on' : ''} ${i < n && i >= fica ? 'gasta' : ''}"></i>`).join('')}</span></div>${ve ? `<small aria-label="Inimigos mais fortes e saque maior">${efeito(ve)}</small>` : ''}`;
  // os poderes da chama ficam no canto da barra, do tamanho das habilidades
  const p = $('#base .poderes'); if (!p) return;
  const u = vez?.u, dono = u || luta.atual, brasa = dono?.brasa, botao = (a, ic, nome, custo, sub, on, pode) => `<button data-a="${a}" class="sk b-${a} ${on || arma === a ? 'on' : ''}" ${pode ? '' : 'disabled'} aria-label="${arma === a ? 'Confirmar ' : ''}${nome}: gasta ${custo} de chama. ${sub}">${img(icone(ic))}<b>${arma === a ? 'Confirmar' : nome}</b><small>${sub}</small>${on ? '' : `<em>−${custo}</em>`}</button>`;
  if (caido && u) $('#base .quem').innerHTML = botao('levanta', 'cura', 'Levantar', K.levanta, caido.nome, 0, R.podeLevantar(luta)); // no lugar da foto: as habilidades não mudam de lugar
  p.innerHTML = botao('inflama', 'fogo', brasa ? 'Inflamado' : 'Inflamar', K.inflama, `+${forcaBrasa(dono || {})}% dano`, brasa, u && R.podeInflamar(luta, u));
}
function mudaChama(n) {
  const antes = R.luz(exp.chama); exp.chama = Math.max(0, Math.min(R.CHAMA.max, exp.chama + n));
  if (n > 0) numero(W * .25, 60, `+${n} chama`, '#f2a23a');
  mostraChama(); avisaLuz(antes);
}
const avisaLuz = antes => { const l = R.luz(exp.chama); if (l.min < antes.min) { Som.toca('trevas'); aviso(l.nome); } };
const montadas = {};
// descida salva no começo de cada sala: fechar o jogo no meio volta para a sala em que o grupo estava
function guardaDescida() {
  const { onde, prof, fase, i, vida, ouro, ferro, xp, bonus, passos, chama, andar, premios, achados, niveis, cortou } = exp;
  E.desc = { onde, prof, fase, i, cs: exp.cs.map(c => c.id), vida: { ...vida }, caiu: [...exp.caiu], ouro, ferro, xp, bonus, passos, chama, andar, premios, achados, niveis, cortou }; salva();
}
// a sala do chefe diz a fase: em descida salva antes das fases o número é outro
const faseSalva = d => { const n = R.fasesDe(d.onde).length - 1; return d.fase < n && d.passos && !d.passos.some(p => p.t === 'chefe') ? d.fase : n; };
function abreDescida(d) {
  const cs = d.cs.map(carta).filter(Boolean); onde = d.onde; prof = d.prof; fase = faseSalva(d);
  return { passos: R.MASMORRAS[d.onde].passos, chama: R.CHAMA.max, andar: 0, premios: semPremios(), ...d, achados: Array.isArray(d.achados) ? d.achados.filter(a => R.ACHADOS[a?.rar] && Number.isFinite(a.ouro) && Number.isFinite(a.ferro)) : [], fase, m: R.MASMORRAS[d.onde], cs, cam: d.i ? PARADA(d.i - 1) : 0, vida: { ...d.vida }, caiu: new Set(d.caiu), bonus: [].concat(d.bonus || []), niveis: { ...niveisDe(cs), ...d.niveis }, prop: null, anda: false, ritmo: cs.map((c, i) => ({ c, i })) };
}
function janelaRetoma() {
  const d = E.desc, m = R.MASMORRAS[d.onde];
  janela(`<div class="cx" style="width:22rem"><h2 style="margin:0;font:400 1.7rem/1 'Jacquard 24',serif">O grupo espera você</h2><p>${m.nome}, ${R.fasesDe(d.onde)[faseSalva(d)].nome || `profundidade ${d.prof}`}</p><div class="chs"><span class="ch">Sala ${d.i + 1}/${d.passos?.length || 7}</span>${preco(d.ouro, d.ferro)}</div><div class="centro"><button data-a="largaDescida">${primeira(d.onde) ? 'Voltar com o saque' : d.luta ? 'Voltar sem o saque' : 'Voltar com metade'}</button><button class="forte" data-a="retoma">Continuar a descida</button></div></div>`);
}
async function abreCena(onde) {
  Som.musica(onde); Som.prepara([...timeApto().map(c => c.classe), R.MASMORRAS[onde].passos.at(-1).grupo[0]]); /* vozes baixadas antes da primeira fala */ sino(); modo = 'cripta'; $('#tocando').classList.remove('vai'); aberta = null; $('#janela').hidden = true; $('#unidades').innerHTML = ''; $('#base').innerHTML = '';
  salas = montadas[onde];
  if (!salas) { $('#carregando').classList.remove('some'); await new Promise(r => setTimeout(r, 560)); salas = montadas[onde] = montaSalas(onde); $('#carregando').classList.add('some'); }
}
async function expedicao(volta) {
  await abreCena(onde);
  const cs = timeApto();
  exp = volta ? abreDescida(volta) : { m: R.MASMORRAS[onde], fase: fase ??= proxFase(onde), passos: R.sorteiaDescida(onde, fase), chama: R.CHAMA.max, andar: 0, premios: semPremios(), onde, cs, prof, i: 0, cam: 0, vida: Object.fromEntries(cs.map(c => [c.id, R.atributos(c, B).vida])), caiu: new Set(), ouro: 0, ferro: 0, xp: 0, bonus: [], achados: [], niveis: niveisDe(cs), prop: null, anda: false, ritmo: cs.map((c, i) => ({ c, i })) };
  topoCripta(); faixa_(ehChefe() ? exp.m.nome : R.fasesDe(onde)[exp.fase].nome, ehChefe() ? `Profundidade ${prof}` : objetivo(R.fasesDe(onde)[exp.fase])[1]);
  if (!volta && !R.vencidas(E, onde) && exp.m.dica) aviso(exp.m.dica); // o que este mapa tem de diferente, só até vencer a primeira fase
  let res = 'vitoria';
  try {
    do {
      for (; exp.i < exp.passos.length; exp.i++) {
        guardaDescida(); await levantaCaidos();
        const p = exp.passos[exp.i]; topoCripta(); exp.prop = p.t === 'evento' ? p.id : p.t === 'fogueira' ? 'fogueira' : p.t === 'item' && !p.pego ? 'item' : null; exp.cl = p.cl;
        if (exp.i) mudaChama(-1);
        if (exp.i && talvez(.35)) { const c = um(vivos()); diz(c, 'anda', xAnda(c)); }
        await caminha(PARADA(exp.i));
        if (p.t === 'item' && await pegaItem(p)) continue;
        if (p.grupo) { if (!await combate(p)) { res = 'derrota'; break; } if (p.t === 'item') achou(p); } else await evento(p);
      }
    } while (res === 'vitoria' && await desceMais());
  } catch (e) { if (e !== ABORTA) throw e; res = emLuta() ? 'derrota' : 'recuo'; } // fugir no meio da luta conta como derrota
  fimExpedicao(res);
}
const niveisDe = cs => Object.fromEntries(cs.map(c => [c.id, c.nivel])); // nível de cada um na entrada: a estrada pode subir alguém no meio da descida
const corteEm = p => R.corte(exp.cs.map(c => ({ ...c, nivel: exp.niveis[c.id] })), exp.onde, p, exp.fase);
const cortaSaque = () => { const c = corteEm(exp.prof); if (c < 1) exp.cortou = exp.prof; return c; }; // cortou: para a tela de fim dizer o motivo
const vivos = () => exp.cs.filter(c => exp.vida[c.id] > 0); // quem caiu fica com vida 0 e fora da descida até ser levantado
const emLuta = () => luta && !R.fim(luta);
const parteSaque = res => (res === 'vitoria' || primeira() ? 1 : res === 'derrota' ? 0 : .5); // o que volta para a caravana
const vidaTime = () => Math.round(vivos().reduce((s, c) => s + exp.vida[c.id] / R.atributos(c, B).vida, 0) / vivos().length * 100);
// antes de cada sala: levantar quem caiu, se a chama der
async function levantaCaidos() {
  const K = R.CHAMA.levanta;
  for (let l; exp.chama >= K && (l = exp.cs.filter(c => !exp.vida[c.id])).length;) {
    const us = l.map(c => R.uniHeroi(c, B));
    const v = await escolha(`<div class="cx evento"><div class="cab"><h2>${l.length > 1 ? 'Caíram' : 'Caiu'}</h2>${estadoTime()}</div><div class="ops">${us.map((u, i) => `<button data-a="op" data-v="${i}"><b>Levantar ${u.nome}</b><span class="chs"><span class="ch dono">${img(cabecinha(vis(u)))}</span>${chip('fogo', `−${K}`, 'ruim')}<i class="rumo">→</i>${chip('cura', `${Math.round(R.vidaLevanta(u) / u.max * 100)}%`, 'bom')}</span></button>`).join('')}<button data-a="op" data-v="segue"><b>Seguir em ${vivos().length}</b></button></div></div>`);
    if (v === 'segue') return;
    exp.vida[us[v].id] = R.vidaLevanta(us[v]); mudaChama(-K); Som.toca('luz'); numero(xAnda(l[v]), 56, 'De pé!', '#f2a23a', 'peq'); guardaDescida(); await espera(700);
  }
}
const estadoTime = () => `<div class="chs">${chip('cura', `${vidaTime()}%`)}${chip('fogo', `${exp.chama}/${R.CHAMA.max}`)}</div>`; // vida e chama nas escolhas da descida
const ehChefe = () => R.fasesDe(exp.onde)[exp.fase].tipo === 'chefe';
// ponto de item: gasta chama e passa direto, ou luta com quem está em volta. true: pegou sem lutar
async function pegaItem(p) {
  const nome = R.fasesDe(exp.onde)[exp.fase].item, l = exp.passos.filter(q => q.t === 'item'), K = R.CUSTO_ITEM;
  const v = await escolha(`<div class="cx evento"><h2 style="margin:0;font:400 1.6rem/1 'Jacquard 24',serif">${nome} ${l.indexOf(p) + 1} de ${l.length}</h2>${estadoTime()}<div class="ops"><button data-a="op" data-v="chama" ${exp.chama < K ? 'disabled' : ''}><b>Abrir caminho com fogo</b><span class="chs">${chip('fogo', `−${K}`)}${chip(iconeItem(), '+1', 'forte')}</span></button><button data-a="op" data-v="luta"><b>Lutar</b><span class="chs">${p.grupo.map(t => img(retrato(t), R.INIMIGOS[t].nome)).join('')}${chip(iconeItem(), '+1', 'forte')}${chip('ouro', 'Saque')}</span></button></div></div>`);
  if (v !== 'chama') return false;
  mudaChama(-K); achou(p); await espera(900); return true;
}
function achou(p) { p.pego = true; exp.prop = null; Som.toca('luz'); numero(W * .68, 70, `+1 ${R.fasesDe(exp.onde)[exp.fase].item.toLowerCase()}`, '#ffd35a'); topoCripta(); }
// ---------- cenas da história ----------
let hist = null;
const sino = () => Som.toca(R.fundo(E, 'cripta') > 1 ? 'sino' : 'trevas'); // sem badalo o sino não toca
const saqueSeRecuar = () => { const f = parteSaque(emLuta() ? 'derrota' : 'recuo'), v = n => (f === 1 ? n : risco2(n, Math.round(n * f))); return preco(v(exp.ouro), exp.ferro ? v(exp.ferro) : 0) + (exp.achados.length ? `${sacola()}${f === 1 ? '' : `<small>${f ? 'valem metade' : 'se perdem'}</small>`}` : ''); };
const tituloVitoria = () => (exp.onde === 'cripta' && !exp.premios.badalos && exp.prof < R.fundo(E, 'cripta') ? 'O Coveiro recua' : exp.m.vitoria);
// conta em ordem as cenas ainda não vistas; rever mostra de novo sem marcar
async function conta(ks, rever) {
  ks = ks.filter(k => rever || !E.visu.hist?.[k]); if (!ks.length) return;
  const l = ks.flatMap(k => { const { onde: o, q } = HISTORIA.CENAS[k]; if (o) montadas[o] ||= montaSalas(o); return q.map(x => ({ q: x, salas: montadas[o] })); });
  const cs = exp?.cs || timeApto();
  await new Promise(ok => { hist = { l, i: -1, t0: 0, ok, time: (cs.length ? cs : E.cartas.slice(0, 4)).map(vis) }; palco.classList.add('contando'); $('#cena').hidden = false; passaCena(); });
  if (!rever) { E.visu.hist = { ...E.visu.hist }; for (const k of ks) E.visu.hist[k] = 1; salva(); }
}
function passaCena() {
  const q = hist.l[++hist.i]; hist.t0 = T; if (!q) return fechaCena();
  const e = $('#cena span'); e.textContent = q.q[0]; e.classList.remove('entra'); void e.offsetWidth; e.classList.add('entra'); if (q.q[2]) Som.toca(q.q[2]);
}
function fechaCena() { const { ok } = hist; hist = null; $('#cena').hidden = true; palco.classList.remove('contando'); ok(); }
// chefe vencido: voltar com tudo ou arriscar o saque num andar mais fundo. O que o chefe deu já fica guardado.
async function desceMais() {
  await conta(HISTORIA.depois(exp.onde, exp.fase, exp.prof, ehChefe()));
  if (!ehChefe()) return false;
  const K = R.CHAMA, mais = Math.round((exp.andar + 1) * K.andarSaque * 100), risco = R.perigo(vivos(), B, onde, exp.prof + 1, Math.min(1, vidaTime() / 100 + K.andarCura));
  $('#topo').innerHTML = '';
  const v = await escolha(`<div class="cx" style="width:25rem"><h2 style="margin:0;font:400 1.6rem/1 'Jacquard 24',serif">O caminho continua</h2>${estadoTime()}<div class="ops col"><button data-a="op" data-v="volta"><b>Voltar com tudo</b><span class="chs">${preco(exp.ouro, exp.ferro)}${sacola()}</span></button><button data-a="op" data-v="desce"><b>Descer à profundidade ${exp.prof + 1}</b><span class="chs"><span class="ch">Nível recomendado ${txtRec(onde, exp.prof + 1, exp.fase)}</span>${selo(risco)}${corteEm(exp.prof + 1) < 1 ? '<span class="ch ruim">XP e saque pela metade</span>' : ''}</span><span class="chs"><span class="ch forte">Saque +${mais}%</span>${chip('cura', `+${K.andarCura * 100}%`)}${chip('fogo', `+${K.andarChama}`)}<span class="ch ruim">Se cair: ${preco(risco2(exp.ouro, 0))}</span></span></button></div></div>`);
  if (v !== 'desce') return false;
  premiaFase(); exp.prof++; prof = exp.prof; exp.andar++; exp.i = 0; exp.cam = 0; exp.passos = R.sorteiaDescida(onde, exp.fase);
  for (const c of vivos()) { const m = R.atributos(c, B).vida; exp.vida[c.id] = Math.min(m, exp.vida[c.id] + Math.round(m * K.andarCura)); }
  exp.chama = Math.min(K.max, exp.chama + K.andarChama); sino(); faixa_(exp.m.nome, `Profundidade ${exp.prof}`);
  return true;
}
function caminha(ate) {
  const de = exp.cam, dur = Math.min(4200, (ate - de) * 8.5), t0 = T; exp.anda = true; exp.xProp = null;
  return new Promise((ok, nao) => { exp.passo = () => { if (exp.recua) { exp.passo = null; nao(ABORTA); return; } const k = Math.min(1, (T - t0) * 1000 * (rapido ? 2 : 1) / dur); exp.cam = de + (ate - de) * k; exp.ate = ate; if (k >= 1) { exp.passo = null; exp.anda = false; ok(); } }; });
}
const escolha = html => new Promise((ok, nao) => { janela(html); exp.escolhe = v => { exp.escolhe = null; $('#janela').hidden = true; exp.recua ? nao(ABORTA) : ok(v); }; });
const fatorSaque = () => exp.m.saque * R.forca(exp.prof) * (1 + (B.saque || 0) / 100) * R.luz(exp.chama).saque * (1 + R.CHAMA.andarSaque * exp.andar) * cortaSaque();
// preço e prêmio de uma opção de evento, em ícone e número
const chipsPaga = q => `${q.vida ? chip('cura', `−${q.vida}%`, 'ruim') : ''}${q.fogo ? chip('fogo', `−${q.fogo}`, 'ruim') : ''}${q.ouro ? chip('ouro', `−${q.ouro}`, 'ruim') : ''}`;
const chipsDa = (q, cl) => `${q.item ? chip('misterio', '+1', 'forte') : ''}${q.carta ? `<span class="ch dono">${img(cabecinha(cl))}+1 ${R.CLASSES[cl].nome}</span>${corteEm(exp.prof) < 1 ? '<span class="ch ruim">1 a cada 2</span>' : ''}` : ''}${q.cura ? chip('cura', `+${q.cura}%`, 'bom') : ''}${q.fogo ? chip('fogo', `+${q.fogo}`, 'bom') : ''}${q.bon ? `<span class="ch bom">+${q.bon[1]}${PC.includes(q.bon[0]) ? '%' : ''} ${R.ATRIBUTOS[q.bon[0]]}${q.bon[2] ? ' até o fim' : ' na próxima luta'}</span>` : ''}`;
const vidaMax = c => R.atributos(c, B).vida, custoVida = (c, v) => Math.round(vidaMax(c) * v / 100);
async function evento(p) {
  const cura = v => { for (const c of vivos()) { const n = Math.min(vidaMax(c) - exp.vida[c.id], custoVida(c, v)); exp.vida[c.id] += n; numero(xAnda(c), 66, `+${n}`, '#8ccf5a'); } Som.toca('luz'); };
  const pode = q => (!q.fogo || exp.chama >= q.fogo) && (!q.ouro || E.ouro + exp.ouro >= q.ouro) && (!q.vida || vivos().every(c => exp.vida[c.id] > custoVida(c, q.vida))); // ninguém cai pagando
  const paga = q => {
    if (q.vida) { for (const c of vivos()) { const n = custoVida(c, q.vida); exp.vida[c.id] -= n; numero(xAnda(c), 66, `−${n}`, '#ff6a5a'); } Som.toca('trevas'); }
    if (q.fogo) mudaChama(-q.fogo);
    if (q.ouro) { const d = Math.min(q.ouro, exp.ouro); exp.ouro -= d; E.ouro -= q.ouro - d; }
  };
  const recebe = q => {
    if (q.cura) cura(q.cura); if (q.fogo) mudaChama(q.fogo);
    if (q.item) { const m = fatorSaque(); exp.achados.push(R.novoAchado(q.item[0] * m, q.item[1] * m)); numero(W * .68, 70, '+1 item', '#ffd35a'); Som.toca('luz'); if (!E.visu.item) { E.visu.item = 1; aviso('Você descobre o que é no fim da fase'); } topoCripta(); }
    if (q.bon) { const [stat, v, fica] = q.bon; exp.bonus.push({ stat, v, ...(fica ? { fica } : {}) }); Som.toca('luz'); numero(W * .4, 60, `+${v} ${R.ATRIBUTOS[stat]}`, '#7ec8ff'); }
    if (q.carta && !R.meioPremio(E, 'perdido', 1, cortaSaque())) { exp.prop = null; aviso(`${R.CLASSES[p.cl].nome} preferiu seguir viagem`); } else if (q.carta) { const c = R.novaCarta(p.cl); E.cartas.push(c); exp.premios.cartas.push(c.id); exp.prop = null; exp.i++; guardaDescida(); exp.i--; Som.toca('luz'); aviso(`${c.nome} vai esperar na caravana`); }
  };
  const fogueira = p.t === 'fogueira', ev = fogueira ? {
    t: 'Fogueira', txt: ({ pantano: 'Uma ilhota firme, com lenha quase seca.', torre: 'Um patamar vazio. As cadeiras quebradas queimam bem.', fornalha: 'Aqui nem precisa de lenha, basta chegar perto da parede.' }[exp.onde] ?? 'Um canto seco, longe do vento.'),
    ops: [{ n: 'Sentar perto do fogo', da: { cura: 45 + (B.fogueira || 0) } }, { n: 'Afiar as armas', da: { cura: 25, bon: ['dano', R.afia(vivos()), 1] } }, { n: 'Alimentar a chama', da: { cura: 10, fogo: R.CHAMA.fogueira } }, ...(vivos().some(c => c.classe === 'cacador') ? [{ n: 'Caçar o jantar', da: { cura: 30, bon: ['veloc', 3] }, cl: 'cacador' }] : [])],
  } : R.EVENTOS[p.id];
  for (let vez_ = 0, so = null; ; vez_++) { // so: a opção em que o jogador está insistindo
    const ops = (so ? [so] : ev.ops).map(o => {
      const cl = o.cl === 'mesma' ? p.cl : o.cl, quem = !vez_ && cl && vivos().find(c => c.classe === cl), preco_ = vez_ ? { vida: o.mais[vez_ - 1] } : o.paga || {}, cheio = o.da.carta && E.cartas.length >= R.ROSTER_MAX;
      return { o, quem, cl, custo: quem ? {} : preco_, preco_, cheio, ok: !cheio && (quem || pode(preco_)) };
    });
    const htmlOp = ({ o, quem, cl, preco_, cheio, ok }, i) => `<button data-a="op" data-v="${i}" ${ok ? '' : 'disabled'}><b>${o.n}</b><span class="chs">${cheio ? '<span class="ch ruim">Caravana cheia</span>' : `${quem ? `<span class="ch dono">${img(cabecinha(vis(quem)))}${quem.nome}${o.paga ? ': de graça' : ''}</span>` : chipsPaga(preco_)}${o.paga ? '<i class="rumo">→</i>' : ''}${chipsDa(o.da, p.cl)}`}</span>${!quem && cl && !vez_ && !cheio ? `<small>${R.CLASSES[cl].nome} faz de graça</small>` : ''}</button>`;
    const v = await escolha(`<div class="cx evento ${ops.length > 3 ? 'larga' : ''}"><div class="cab"><h2>${ev.t}</h2>${estadoTime()}</div><p>${ev.txt}</p><div class="ops ${ops.length > 3 ? 'duas' : ''}">${ops.map(htmlOp).join('')}${so ? '<button data-a="op" data-v="para"><b>Parar por aqui</b></button>' : ''}</div></div>`);
    if (v === 'para') break;
    const { o, custo } = ops[v]; paga(custo); recebe(o.da);
    await espera(1100); so = o;
    if (!o.mais || vez_ >= o.mais.length) break;
  }
}
const xAnda = c => { const l = vivos(), i = l.indexOf(c); return 30 + (l.length - 1 - i) * 36; };

// ---------- combate ----------
const primeira = (o = exp.onde) => o === 'cripta' && !R.vencidas(E, 'cripta'); // até a primeira vitória: inimigos mais fracos e o saque não se perde
async function combate(p) {
  const cs = vivos(), us = cs.map(c => R.uniHeroi(c, B, exp.vida[c.id])), dific = primeira() ? 0 : exp.prof;
  for (const { stat, v } of exp.bonus) for (const u of us) u.st.push({ t: 'buff', stat, v, n: 99 });
  exp.bonus = exp.bonus.filter(b => b.fica);
  luta = R.novaBatalha([...us], p.grupo.map(t => R.uniInimigo(t, dific)), ['luta', 'item'].includes(p.t) && { tipo: R.sorteia(p.grupo), prof: dific }, exp.chama);
  cena = { us: [...us, ...luta.i], fx: [], treme: 0 };
  E.desc.luta = 1; salva(); // fechar o jogo no meio da luta e desistir também conta como derrota
  if (p.t === 'chefe') { autoVolta = auto; auto = false; } else if (autoVolta) { auto = true; autoVolta = false; } // o Auto para no chefe e volta na luta comum
  us.forEach((u, i) => { u.x = xAnda(cs[i]); u.vv = u.vida; u.pose = null; }); luta.i.forEach((u, i) => { u.x = W + 40 + i * 34; u.vv = u.vida; });
  topoCripta(); painel(null);
  Som.musica(p.t === 'chefe' ? 'chefe' : 'luta');
  if (p.t === 'chefe') { sino(); faixa_(...exp.m.chefe); if (autoVolta) aviso('O Auto parou no chefe. Ligue de novo se quiser'); await espera(1500); const c = luta.i.find(x => FALAS[x.tipo]?.luta); if (c) { diz(c, 'luta'); await espera(3200); } } else if (p.t === 'elite') { sino(); faixa_(luta.i.find(x => x.elite).nome, 'Elite'); await espera(1500); if (talvez(.6)) diz(um(us), 'luta'); } else { faixa_(p.t === 'item' ? 'Tem gente guardando' : 'Uma emboscada'); Som.toca('emboscada'); await espera(1000); if (talvez(.6)) diz(um(us), 'luta'); }
  if (!E.visu.luta) { E.visu.luta = 1; salva(); if (!comTutorial()) aviso('Toque numa habilidade e depois no alvo marcado'); }
  const res = await luta_();
  luta.atual = null; $('#unidades').innerHTML = ''; $('#base').innerHTML = '';
  for (const u of us) { if (u.vida <= 0) exp.caiu.add(u.id); exp.vida[u.id] = R.vidaDepois(u, B); }
  if (res === 'derrota') { exp.noAuto = auto; Som.toca('derrota'); await espera(900); luta = null; return false; }
  delete E.desc.luta; salva();
  const f = R.forca(exp.prof), sq = fatorSaque(), chefe = p.t === 'chefe', k = R.SAQUE[p.t] || R.SAQUE.luta, o = Math.round(k.ouro * sq), fe = Math.round(k.ferro * sq);
  exp.ouro += o; exp.ferro += fe; exp.xp += Math.round(k.xp * f * exp.m.saque * cortaSaque());
  marca('luta');
  Som.musica(exp.onde); Som.toca('vitoria'); faixa_(chefe ? tituloVitoria() : 'Caminho livre', `+${o} ouro, +${fe} ferro`); await espera(1700);
  luta = null; cena.us = []; topoCripta(); return true;
}
// turnos até um lado cair. Na arena, exp.escolhas guarda o que o jogador fez, para o servidor refazer a luta
async function luta_() {
  let res; const anota = q => { if (exp.escolhas) exp.escolhas.push(q); };
  while (!(res = R.fim(luta))) {
    const { u, ev, age } = R.proximo(luta); luta.atual = u; topoCripta();
    if (ev.length) { painel(null); await mostra(ev, u); await espera(380); endireita(); }
    if (!age || R.fim(luta)) continue;
    let d;
    if (u.lado === 'h' ? auto : luta.rival) await gastaChama(R.autoChama(luta, u), u);
    if (u.lado === 'h' && !auto) d = await vezDoJogador(u);
    else { painel(u, true); await espera(u.lado === 'i' ? 420 : 260); d = R.decide(luta, u); if (!d) d = u.lado === 'i' && !luta.rival && luta.i.length > 1 ? { mov: R.postos(luta, u)[0] > 2 ? -1 : 1 } : { passa: 1 }; }
    if (u.lado === 'h') anota(d.passa ? 'passa' : [u.skills.indexOf(d.s), d.alvo.id]);
    $('#unidades').innerHTML = ''; painel(u, true);
    if (d.passa) R.fimTurno(u); else if (d.mov) { R.troca(luta, u, d.mov); Som.toca('passo'); await espera(300); } else await golpe(u, d.s, d.alvo);
  }
  return res;
}
const forcaBrasa = u => Math.round((R.fogoDe(u) - 1) * 100) ; // quanto a mais o golpe inflamado causa ou cura
// inflama o herói da vez ou levanta o último que caiu
async function gastaChama(o, u) {
  const antes = R.luz(luta.chama); if (o && u.lado === 'h' && exp.escolhas) exp.escolhas.push(o);
  if (o === 'inflama' && R.inflama(luta, u)) { u.acende = T; cena.acende = T; cena.treme = 5; numero(u.x, 48, `+${forcaBrasa(u)}%`, '#ffd35a', 'crit'); Som.toca('inflama'); }
  else if (o === 'levanta') {
    const x = R.levanta(luta, u.lado); if (!x) return;
    x.caiu = 0; x.nasce = T; x.pose = null; x.vv = x.vida; if (!cena.us.includes(x)) cena.us.push(x); cena.fx.push({ t: 'luz', x: x.x, t0: T }); numero(x.x, 56, 'De pé!', '#f2a23a', 'peq'); Som.toca('luz');
  } else return;
  exp.chama = luta.chama; if (luta.rival) topoCripta(); else mostraChama(); avisaLuz(antes);
  if (auto || u.lado === 'i') await espera(o === 'inflama' ? 750 : 420);
}
// ---------- golpe em primeiro plano ----------
// Quem age e quem recebe saltam para a frente, grandes; o resto da cena desfoca e escurece até o golpe acabar.
const ritmo_ = () => (rapido ? 2 : 1), borrao = document.createElement('canvas');
// zoom que fecha devagar durante o golpe inteiro e dá um tranco no impacto
function camera() {
  const P = cena.perto; if (CALMO) return 1;
  const b = P.bate ? (T - P.bate) * ritmo_() : 9;
  return 1 + Math.min(1.5, (T - P.t0) * ritmo_()) * .05 + (P.dor ? Math.max(0, 1 - b / .18) * (P.crit ? .13 : .07) : 0);
}
function lugarPerto(u) { // onde o lutador fica no primeiro plano e com que tamanho
  const P = cena.perto, [q, ...alvos] = P.us, d = q.lado === 'h' ? 1 : -1, n = alvos.length, c = camera(), t = CALMO ? 0 : (T - P.t0) * ritmo_();
  const e = (u.tam > 1 ? 1.3 / porte(u) ** .7 : n > 2 && u !== q ? 1.35 : 1.6) * c;
  const x = u === q ? (n ? -W * .19 : 0) + t * 9 : W * .12 + (n > 1 ? alvos.indexOf(u) * Math.min(62, (W * .3 - 24) / (n - 1)) : 0) + t * 13; // todos deslizam devagar enquanto a pose dura
  return { x: W / 2 + d * x * c, y: 132, e };
}
const noPerto = u => cena.perto && !cena.perto.fim && cena.perto.us.includes(u);
// número sobre o lutador, esteja ele no lugar normal ou no primeiro plano
function num_(u, y, txt, cor, cls = '') { if (!noPerto(u)) return numero(u.x, y, txt, cor, cls); const p = lugarPerto(u); numero(p.x, Math.max(18, p.y - (PES - y) * p.e), txt, cor, cls + ' perto'); }
const COR_FX = { fogo: '#a04a1c', meteoro: '#a04a1c', gelo: '#2f68a8', raio: '#8a7a20', luz: '#8a7a40', veneno: '#3f7a3a', trevas: '#4a2c80', escudo: '#2f5aa0' };
function primeiroPlano() {
  const P = cena.perto; if (!P) return;
  const k = P.fim ? Math.max(0, 1 - (T - P.fim) * ritmo_() / .17) : Math.min(1, (T - P.t0) * ritmo_() / .15), s = k * k * (3 - 2 * k);
  // desfoque barato que funciona em todo celular: encolhe a tela e estica de volta
  borrao.width = Math.round(W / 3); borrao.height = ALT / 3; borrao.getContext('2d').drawImage(tela, 0, 0, borrao.width, borrao.height);
  const z = (1 + .14 * s) * (1 + (camera() - 1) * s); g.globalAlpha = s; g.imageSmoothingEnabled = true; g.drawImage(borrao, W / 2 * (1 - z), 110 * (1 - z), W * z, ALT * z); g.imageSmoothingEnabled = false;
  g.globalAlpha = .62 * s; ret(g, '#06040c', 0, 0, W, ALT); g.globalAlpha = 1;
  const alvo = P.us[1] || P.us[0], c = lugarPerto(alvo), t = P.bate ? (T - P.bate) * ritmo_() : -1, meio = [Math.round(c.x), Math.round(c.y - 34 * c.e)];
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = s; poeLuz(g, COR_FX[P.fx] || '#6a3020', t >= 0 && t < .3 ? 120 : 84, ...meio); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  if (P.dor && t >= 0 && t < .3) for (let i = 0; i < 18; i++) { // riscos do impacto
    const a = i * .349 + hash(i, 3) * .2, r0 = 40 + t * 260, r1 = r0 + 30 + hash(i, 4) * 60;
    for (let r = r0; r < r1; r += 3) ret(g, P.crit ? '#ffd35a' : '#fff4dc', Math.round(meio[0] + Math.cos(a) * r * 1.3), Math.round(meio[1] + Math.sin(a) * r), 3 * (1 - t / .3) + 1, 2);
  }
  const naFrente = (u, f) => { const p = lugarPerto(u), e = 1 + (p.e - 1) * s; g.save(); g.translate(u.x + (p.x - u.x) * s, PES + (p.y - PES) * s); g.scale(e, e); g.translate(-u.x, -PES); f(); g.restore(); };
  for (const u of [...P.us].reverse()) naFrente(u, () => unidade(u, true));
  for (const q of cena.fx) if (P.us.includes(q.u)) naFrente(q.u, () => desenhaFx(q.t, q.x, (T - q.t0) / .5, q.inv));
  if (P.dor && t >= 0 && t < .09 && !CALMO) { g.globalAlpha = P.crit ? .5 : .28; ret(g, '#fff4dc', 0, 0, W, ALT); g.globalAlpha = 1; }
}
// todo dano põe a pose de golpe levado, também o de veneno no começo do turno: quem mostra o dano chama isto no fim
const endireita = () => { for (const x of cena.us) { if (x.vida > 0) x.pose = null; x.av = 0; } };
const porte = u => (u.tam > 1 && ARTE[u.tipo] ? CHEFAO.esc : 1); // chefe com arte final ocupa mais a tela
const AURA = { rainha: ['#c8b45a', -22, 62], astronomo: ['#6a4ac8', -46, 91] }; // luz da habilidade: cor e lugar em relação aos pés
async function golpe(u, s, alvo) {
  const d = u.lado === 'h' ? 1 : -1, lista = (R.emGrupo(s) ? R.alvos(luta, u, s) : [alvo]).sort((a, b) => (a.x - b.x) * d), entra = 150;
  const arco = s.mult && SPR[vis(u)].solta ? ['puxa0', 'skill', 'puxa1', 'puxa2', 'puxa3', 'ataque', 'ataque'] : []; // o caçador saca, encaixa e mira
  faixaGolpe(u, s); u.pose = !s.mult ? s.pose || 'skill' : s.pose || arco[0] || (SPR[vis(u)].prepara ? 'prepara' : 'ataque'); u.av = s.mult ? -5 : 0;
  cena.perto = { us: [u, ...lista.filter(x => x !== u)], t0: T, fx: s.fx, brasa: u.brasa };
  const gravado = Som.golpe(s.id, ((arco.length ? arco.length * 70 : entra) + 90) / ritmo_() / 1000 + .045); if (!gravado) Som.toca('avanca');
  if (arco.length) { await espera(70); for (const q of arco.slice(1)) { u.pose = q; await espera(70); } } else await espera(entra);
  if (s.mult) u.pose = arco.length ? 'solta' : s.pose || 'ataque'; u.av = s.mult ? (arco.length ? -9 : SPR[vis(u)].prepara ? 4 : 19) : 3; if (!gravado) Som.toca(s.fx);
  for (const x of lista) cena.fx.push({ t: s.fx, x: x.x, u: x, t0: T, inv: u.lado === 'i' });
  if (u.brasa) for (const x of lista) cena.fx.push({ t: x.lado === u.lado ? 'fogo' : 'explode', x: x.x, u: x, t0: T });
  await espera(90);
  const ev = R.usa(luta, u, s, alvo), dor = ev.filter(e => e.t === 'dano' && !e.dot), crit = dor.some(e => e.crit);
  Object.assign(cena.perto, { bate: T, dor: dor.length > 0, crit });
  for (const { u: x } of dor) if (!cena.perto.us.includes(x) && cena.us.includes(x)) cena.perto.us.push(x); // quem apanhou por tabela também vem para a frente
  if (gravado) { if (!dor.length && ev.some(e => e.t === 'erra')) Som.corta(); } // todos esquivaram: a lâmina não acerta nada
  else if (dor.length) Som.toca('pancada');
  await mostra(ev, u);
  await espera(crit ? 1000 : 800); // a pose fica no ar enquanto a câmera fecha
  cena.perto.fim = T; await espera(170);
  endireita(); cena.perto = null; comenta(u, ev); await espera(130);
}

// ---------- falas ----------
// sorteio próprio: o de regras.js tem semente na Arena, e gastar um número dele faria o servidor chegar a outro resultado
let ultFala = -9; const ultimas = {}, um = l => l[Math.floor(Math.random() * l.length)], talvez = p => Math.random() < p;
// quem = carta ou lutador. As falas ficam em falas.js
function diz(quem, tipo, x = quem.x) {
  const k = FALAS[quem.unico]?.[tipo] ? quem.unico : quem.classe || quem.tipo, l = FALAS[k]?.[tipo]; if (!l) return;
  const id = k + tipo, i = ultimas[id] = l.length > 1 ? ((ultimas[id] ?? Math.floor(Math.random() * l.length)) + 1) % l.length : 0;
  for (const e of document.querySelectorAll('.fala')) e.remove();
  const e = document.createElement('div'), larg = Math.min(15, 1.6 + l[i][0].length * .46), a = Math.max(.4, Math.min(W / 10 - larg - .4, x / 10 - larg / 2));
  e.className = 'fala'; e.textContent = l[i][0]; e.style.cssText = `left:${a}rem;width:${larg}rem;bottom:${(ALT - (quem.tam > 1 ? 34 : 58)) / 10}rem;--p:${x / 10 - a}rem`;
  const seg = Math.max(2.4, (VOZES[`${k}-${tipo}-${i}`]?.[2] || 0) + .4); e.style.animationDuration = `${seg}s`; // o balão é a legenda: fica enquanto a voz dura
  $('#flutua').append(e); setTimeout(() => e.remove(), seg * 1000); ultFala = T; Som.voz(`${k}-${tipo}-${i}`);
}
// depois do golpe, no máximo uma pessoa comenta; queda e chefe caindo passam na frente
function comenta(u, ev) {
  const vivos = luta.h.filter(x => x.vida > 0), caiu = ev.filter(e => e.t === 'cai').map(e => e.u), chefe = caiu.find(x => FALAS[x.tipo]?.cai), amigo = caiu.find(x => x.lado === 'h');
  if (chefe && !(chefe.tipo === 'rei' && E.visu.hist?.fim)) return diz(chefe, 'cai'); // depois do final, quem luta é só a armadura
  if (amigo && vivos.length) return diz(um(vivos), 'queda');
  if (T - ultFala < 4) return;
  const ferido = ev.find(e => e.t === 'dano' && e.u.lado === 'h' && e.u.vida > 0 && e.u.vida < e.u.max * .35 && !e.u.gemeu)?.u, curado = ev.find(e => e.t === 'cura' && e.v > 0 && e.u !== u && e.u.lado === 'h')?.u;
  if (ferido) { ferido.gemeu = true; return diz(ferido, 'ferido'); }
  if (curado && talvez(.4)) return diz(curado, 'curado');
  if (u.lado !== 'h' || u.vida <= 0) return;
  if (caiu.length && talvez(.45)) diz(u, 'abate'); else if (ev.some(e => e.t === 'dano' && e.crit) && talvez(.6)) diz(u, 'critico');
}
function faixaGolpe(u, s) { const d = $('#base .desc'); if (d) d.innerHTML = `<b>${s.nome}</b><span>${u.nome}</span>`; }
const COR_EF = { sangra: '#e0524a', veneno: '#8ccf5a', queima: '#f2a23a', atordoa: '#ffd35a', marca: '#ff8a70', fraco: '#b48af0', carga: '#ff9a3a', placa: '#b4bac8', preso: '#b4bac8', elo: '#b4bac8', tranca: '#b4bac8' };
async function mostra(ev) {
  const alto = {};
  for (const e of ev) {
    if (e.t === 'efeito' && e.e.t === 'carga' && (E.visu.carga || 0) < 3) { E.visu.carga = (E.visu.carga || 0) + 1; aviso(`${e.u.nome} prepara um golpe enorme: atordoe ou proteja o grupo`); }
    if (e.u.st.some(q => q.t === 'placa') && !E.visu.placa) { E.visu.placa = 1; aviso('Placas cortam o dano pela metade. Gelo e impacto quebram duas por golpe'); }
    const u = e.u, y = (u.tam > 1 ? 34 : 60) + (alto[u.id] = (alto[u.id] ?? -11) + 11);
    if (e.t === 'dano') { u.pose = 'hit'; u.flash = T; if (noPerto(u)) u.av = ARTE[u.tipo] && u.tam > 1 ? -18 : u.tam > 1 ? -7 : -20; cena.treme = e.crit ? 7 : e.dot ? 1.5 : 3.5; num_(u, y, e.crit ? `${e.v}!` : e.v, e.dot ? COR_EF[e.dot] : e.crit ? '#ffd35a' : '#ffffff', e.crit ? 'crit' : ''); if (e.crit) Som.toca('critico'); else if (e.dot) Som.toca('veneno'); }
    else if (e.t === 'erra') { u.esq = T; if (SPR[vis(u)].esquiva) u.pose = 'esquiva'; u.av = u.tam > 1 ? -12 : -26; num_(u, y, e.boneco ? 'Espantalho!' : 'Esquivou', e.boneco ? '#ffd35a' : '#e8eef0', 'peq'); Som.toca('erra'); }
    else if (e.t === 'custo') num_(u, y, `−${e.v}`, '#e0524a');
    else if (e.t === 'chama') { num_(u, y, `${e.v > 0 ? '+' : '−'}${Math.abs(e.v)} chama`, '#f2a23a', 'peq'); exp.chama = luta.chama; if (luta.rival) topoCripta(); else mostraChama(); }
    else if (e.t === 'denovo') { num_(u, y, 'De novo!', '#ffd35a', 'peq'); topoCripta(); }
    else if (e.t === 'cura') { if (e.v) num_(u, y, `+${e.v}`, '#8ccf5a'); }
    else if (e.t === 'resiste') num_(u, y, 'Resistiu', '#b9c4d0', 'peq');
    else if (e.t === 'efeito') num_(u, y, e.e.t === 'buff' ? `${e.e.v > 0 ? '+' : ''}${e.e.v} ${R.ATRIBUTOS[e.e.stat]}` : { sangra: 'Sangrando', veneno: 'Envenenado', queima: 'Queimando', atordoa: 'Atordoado', marca: 'Marcado', fraco: 'Enfraquecido', carga: 'Preparando...', preso: 'Preso', elo: 'Acorrentado', tranca: 'Cela trancada', placa: `${e.e.n} placas` }[e.e.t], e.e.t === 'buff' ? (e.e.v > 0 ? '#7ec8ff' : '#b48af0') : COR_EF[e.e.t], 'peq');
    else if (e.t === 'perde') num_(u, y, 'Perde a vez', '#ffd35a', 'peq');
    else if (e.t === 'racha') { num_(u, y, 'Placas quebradas!', '#ffe9c0', 'peq'); Som.toca('quebra'); cena.treme = 4; cena.fx.push({ t: 'lascas', x: u.x, u, t0: T }); }
    else if (e.t === 'explode') { Som.toca('explode'); cena.treme = 5; cena.fx.push({ t: 'explode', x: u.x, u, t0: T }); await espera(160); }
    else if (e.t === 'furia') { faixa_('A coroa se acende', 'O Rei bate mais forte'); Som.toca('meteoro'); cena.treme = 6; await espera(700); }
    else if (e.t === 'quebra') num_(u, y, 'Golpe cancelado!', '#8ccf5a', 'peq');
    else if (e.t === 'apaga') num_(u, y, 'Bônus apagados', '#b48af0', 'peq');
    else if (e.t === 'limpa') num_(u, y, 'Purificado', '#fbf3d6', 'peq');
    else if (e.t === 'salvo') { num_(u, y, 'Última Brasa', '#f2a23a', 'peq'); Som.toca('fogo'); }
    else if (e.t === 'cai') { u.caiu = T; Som.toca('cai'); if (luta.rival) ; else if (u.lado === 'i') marca('abate'); else aviso(`${u.nome} caiu. Só a chama levanta`); await espera(200); }
    else if (e.t === 'invoca') { if (e.reforco) aviso('O barulho da luta atraiu mais um'); u.x = xAlvoDe(u); u.vv = u.vida; u.nasce = T; cena.us.push(u); cena.fx.push({ t: 'trevas', x: u.x, u, t0: T }); }
  }
}
let vez = null;
function vezDoJogador(u) {
  return new Promise((ok, nao) => {
    const util = s => R.podeUsar(luta, u, s), feridos = luta.h.some(x => x.vida > 0 && x.vida < x.max);
    let i = u.skills.findIndex(s => util(s) && (feridos || !s.cura)); if (i < 0) i = u.skills.findIndex(util); // não sugere cura com todos inteiros
    vez = { u, k: i >= 0 ? i : null, fim: v => { vez = null; mostraChama(); if (comTutorial() && Guia.METAS[E.visu.tut].turno && !exp.recua) passaGuia(); $('#unidades').innerHTML = ''; exp.recua ? nao(ABORTA) : ok(v); } };
    if (i < 0) aviso('Nenhuma habilidade alcança os inimigos agora: passe a vez');
    painel(u); desenhaAlvos(); mostraChama();
  });
}
function painel(u, espera_) {
  const barra = (foto, acoes, desc) => { $('#base').innerHTML = `<div class="painel"><div class="quem">${foto}</div><div class="acoes">${acoes}</div><div class="lado"><div class="chama"></div><div class="desc">${desc}</div></div><div class="poderes"></div></div>`; mostraChama(); };
  if (!u) return barra('', '', '');
  const meu = u.lado === 'h' && !espera_, s = vez && u.skills[vez.k];
  barra(img(retrato(vis(u)), u.nome),
    u.lado === 'h' ? u.skills.map((q, i) => `<button class="sk ${vez && vez.k === i ? 'on' : ''}" data-a="sk" data-v="${i}" aria-label="${q.nome}" ${meu && R.podeUsar(luta, u, q) ? '' : 'disabled'}>${img(icone(q.icone))}${pontos(q)}<em>${q.nv}</em>${u.cd[q.id] > 0 ? `<u>${u.cd[q.id]}</u>` : ''}</button>`).join('') + `<button class="sk mini" data-a="passa" aria-label="Passar a vez" ${meu ? '' : 'disabled'}>${img(icone('passar'))}</button>` : '',
    !meu ? `<b>${u.lado === 'i' ? `Vez de ${u.nome}` : 'Automático'}</b>` : s ? `<b>${s.nome}</b><span>${quantos(s)}${R.resumo(R.comFogo(luta, u, s), luta.i.some(R.placa))}</span>` : '<b>Sem alvo</b><span>Passe a vez</span>');
}
const quantos = s => { const n = R.emGrupo(s) ? alvosVez().length : 0; return n > 1 ? `<em>${s.alvo === 'grupo' ? 'Grupo todo' : `${n} alvos`}</em> · ` : ''; };
const diretos = s => R.emGrupo(s) || s.alvo === 'proprio';
function alvosVez() { return !vez || vez.k == null ? [] : R.alvos(luta, vez.u, vez.u.skills[vez.k]); }
function desenhaAlvos() {
  if (!vez) return;
  const ok = alvosVez(), s = vez.u.skills[vez.k], lado = u => (porte(u) > 1 ? [76, 101] : u.tam > 1 ? [66, 92] : [34, 62]);
  // habilidade em área: uma moldura só, em volta de todos que ela atinge
  const cerca = () => { const x0 = Math.min(...ok.map(u => xAlvoDe(u) - lado(u)[0] / 2)), x1 = Math.max(...ok.map(u => xAlvoDe(u) + lado(u)[0] / 2)), a = Math.max(...ok.map(u => lado(u)[1])); return `<i class="cerca ${s.em ? '' : 'amigo'}" style="left:${x0 / 10}rem;top:${(PES + 2 - a) / 10}rem;width:${(x1 - x0) / 10}rem;height:${a / 10}rem"></i>`; }, area = s && R.emGrupo(s) && ok.length > 1;
  $('#unidades').innerHTML = (area ? cerca() : '') + [...luta.h, ...luta.i].map(u => {
    const pode = ok.includes(u), gde = u.tam > 1, [l, a] = lado(u), p = pode && s && s.mult ? R.previsao(vez.u, u, R.comFogo(luta, vez.u, s)) : null;
    return `<button class="alvo ${pode ? 'pode' : ''} ${area ? 'emarea' : ''} ${porte(u) > 1 ? 'maior' : ''} ${vez.u.brasa ? 'quente' : ''} ${u.lado === 'h' ? 'amigo' : ''}" data-a="uni" data-v="${u.id}" aria-label="${u.nome}" style="left:${(xAlvoDe(u) - l / 2) / 10}rem;top:${(PES + 2 - a) / 10}rem;width:${l / 10}rem;height:${a / 10}rem">${p ? `<span>${p.acerto}%${gde ? ' · ' : '<br>'}${p.min === p.max ? p.min : `${p.min} a ${p.max}`}</span>` : ''}</button>`;
  }).join('');
}
function confirma(u) { const { k } = vez, a = vez.u; Som.toca('toque'); vez.fim({ s: a.skills[k], alvo: u }); }

function desenhaFx(t, x, k, inv) {
  const y = 98, d = inv ? -1 : 1; x = Math.round(x);
  const P = (c, a, b, w = 1, h = w) => ret(g, c, Math.round(x + a * d), Math.round(y + b), w, h);
  if (t === 'corte') for (let i = 0; i < 26; i++) { const a = -2.1 + i * .13, v = (i / 26 - k) * 3; if (v < .9 && v > -1.4) { const r = 24; P(v > .2 ? '#ffffff' : v > -.5 ? '#ffe9c0' : '#e0653f', Math.cos(a) * r * .7 - 2, Math.sin(a) * r, 3 - Math.abs(i - 13) / 7, 3); } }
  else if (t === 'impacto') for (let i = 0; i < 10; i++) { const a = i * .63, r = 6 + k * 20; P(k < .4 ? '#ffffff' : '#ffd35a', Math.cos(a) * r, Math.sin(a) * r, k < .5 ? 4 : 2); P('#c89058', Math.cos(a + .3) * r * .7, Math.sin(a + .3) * r * .7 + k * 10, 2); }
  else if (t === 'flecha') { for (let i = 0; i < 18; i++) P(i > 12 ? '#ffffff' : '#b9c4d0', -60 + k * 64 + i * 2, -4 - Math.abs(18 - i) * .1, 2, 1); if (k > .7) P('#ffffff', -3, -7, 7); }
  else if (t === 'fogo') { for (let i = 0; i < 4; i++) chama(g, x - 15 + i * 10, PES - 4 - k * 6, T + i, Math.round(30 * Math.sin(Math.min(1, k * 1.3) * Math.PI)) + 5); g.globalCompositeOperation = 'lighter'; poeLuz(g, '#8a3a14', 48, x, y); g.globalCompositeOperation = 'source-over'; }
  else if (t === 'meteoro') {
    const q = Math.min(1, k * 2.2), a = -44 * (1 - q), b = -100 * (1 - q) + 16;
    if (q < 1) { for (let i = 0; i < 16; i++) P(i < 4 ? '#ffd35a' : i < 9 ? '#f2842a' : '#8f2430', a - i * 2, b - i * 4.4, Math.max(2, 9 - i * .5)); P('#4a2418', a - 1, b - 1, 10); P('#fffbe0', a + 1, b + 4, 5); }
    else { const e = (k - .45) / .55; for (let i = 0; i < 20; i++) { const w = i * .314, r = 8 + e * 30; P(i % 3 ? '#f2842a' : '#ffd35a', Math.cos(w) * r, 20 + Math.sin(w) * r * .6 - e * 10, 6 - e * 5); } if (e < .3) for (let j = -10; j <= 10; j += 2) { const w = Math.round(Math.sqrt(100 - j * j) * 1.5); ret(g, Math.abs(j) < 7 ? '#ffffff' : '#ffe9a0', Math.round(x) - w, Math.round(y) + 12 + j, w * 2, 2); } g.globalCompositeOperation = 'lighter'; if (e < .8) poeLuz(g, '#a04a1c', 52, x, y + 10); g.globalCompositeOperation = 'source-over'; }
  }
  else if (t === 'explode') {
    const r = 10 + k * 34; g.globalCompositeOperation = 'lighter'; if (k < .85) poeLuz(g, k < .25 ? '#ffc070' : '#a04a1c', 66, x, y + 4); g.globalCompositeOperation = 'source-over';
    if (k < .3) for (let j = -14; j <= 14; j += 2) { const w = Math.round(Math.sqrt(196 - j * j) * 1.2); ret(g, Math.abs(j) < 9 ? '#fffbe0' : '#ffd35a', Math.round(x) - w, Math.round(y) + 4 + j, w * 2, 2); }
    for (let i = 0; i < 26; i++) { const a = i * 2.4, q = r * (.5 + hash(i, 5) * .6), z = Math.max(1, Math.round((6 + hash(i, 6) * 4) * (1 - k))); P(i % 4 === 0 ? '#3e353f' : i % 3 ? '#f2842a' : '#ffd35a', Math.cos(a) * q, 4 + Math.sin(a) * q * .8 + k * k * 12, z); }
  }
  else if (t === 'lascas') for (let i = 0; i < 16; i++) { const a = i * .393, q = 8 + k * (22 + hash(i, 4) * 18); P(i % 3 ? '#8a90a2' : '#e4e8f0', Math.cos(a) * q, Math.sin(a) * q * .8 + k * k * 30, 4 - k * 2, 3 - k * 2); }
  else if (t === 'gelo') for (let i = 0; i < 7; i++) { const h = 10 + hash(i, 5) * 22, v = Math.min(1, k * 2.5), q = k > .7 ? (k - .7) * 30 : 0; for (let j = 0; j < h * v; j++) P(j > h * .6 ? '#f2ffff' : i % 2 ? '#7ec8ff' : '#4f86c4', -16 + i * 5 + q * (i - 3) * .5, 28 - j, Math.max(1, 4 - j / h * 4), 1); }
  else if (t === 'raio') { let a = 0; for (let j = -98; j < 26; j += 4) { a += (hash(j, Math.floor(T * 24), x) - .5) * 9; P('#ffd35a', a - 1, j, 4, 4); P('#ffffff', a, j, 2, 4); } }
  else if (t === 'luz') { g.globalAlpha = .55 * (1 - k); ret(g, '#ffe9a0', x - 11, 0, 22, PES); ret(g, '#ffffff', x - 5, 0, 10, PES); g.globalAlpha = 1; for (let i = 0; i < 9; i++) P('#fff6d0', -14 + hash(i, 3) * 28, 26 - ((k + hash(i, 4)) % 1) * 56, 2, 2); }
  else if (t === 'veneno') for (let i = 0; i < 12; i++) { const v = (k + hash(i, 8)) % 1; P(i % 3 ? '#74b04a' : '#c8f080', -15 + hash(i, 6) * 30, 22 - v * 40, 4 - v * 3); }
  else if (t === 'trevas') for (let i = 0; i < 22; i++) { const a = i * .286 + k * 5, r = 24 * (1 - k * .75); P(i % 3 ? '#5d3f9c' : '#c8a8ee', Math.cos(a) * r, Math.sin(a) * r * 1.1, 4 - k * 2); }
  else if (t === 'escudo') for (let i = 0; i < 28; i++) { const a = i * .2244, r = 18 + Math.sin(k * 3.14) * 6; g.globalAlpha = 1 - k * .7; P(i % 4 ? '#58a0f0' : '#f2ffff', Math.cos(a) * r * .8, Math.sin(a) * r * 1.3, 2); g.globalAlpha = 1; }
  else if (t === 'fumaca') for (let i = 0; i < 12; i++) { g.globalAlpha = .7 * (1 - k); const r = 6 + k * 9; P(i % 2 ? '#596174' : '#98a3b0', -20 + hash(i, 2) * 34, 20 - hash(i, 3) * 40 - k * 8, r); g.globalAlpha = 1; }
}
// herói inflamado: brilho em camadas em volta do contorno, labaredas atrás e fagulhas subindo
const _brasa = new WeakMap();
function silhueta(im) {
  let c = _brasa.get(im); if (c) return c;
  c = novoCanvas(im.width, im.height); const q = c.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#ff7a1e'; q.fillRect(0, 0, c.width, c.height);
  _brasa.set(im, c); return c;
}
function aura(u, pose, x) {
  const s = CALMO ? 1 : T - (u.acende ?? -9), sobe = Math.min(1, s / .22), estouro = Math.max(0, 1 - s / .6), y = PES - 30, sil = silhueta(BRANCO[vis(u)][pose]), [a, b] = origem(vis(u), x, PES), p = CALMO ? 0 : Math.floor(T * 7) % 3;
  g.globalCompositeOperation = 'lighter';
  poeLuz(g, '#8a3410', 74, x, y - 6); poeLuz(g, '#d8641c', 44 + p * 2, x, y + 4); if (estouro) { g.globalAlpha = estouro; poeLuz(g, '#ffd08a', 96, x, y); g.globalAlpha = 1; }
  g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 9; i++) { const k = Math.abs(i - 4) / 4; chama(g, Math.round(x - 24 + i * 6), PES + 1, T + i * 1.7, Math.round((66 - k * k * 40 + hash(i, Math.floor(T * 8)) * 10) * sobe * (1 + estouro * .5)) + 5); }
  g.globalCompositeOperation = 'lighter';
  for (const [d, f] of [[5, .16], [3, .3], [1.5, .55]]) { g.globalAlpha = f; for (const [dx, dy] of [[-d, 0], [d, 0], [0, -d], [d * .7, -d * .7], [-d * .7, -d * .7]]) poeSprite(g, sil, a + dx, b + dy); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 16; i++) { const v = CALMO ? hash(i, 2) : (T * (.5 + hash(i, 3) * .6) + hash(i, 4)) % 1, z = v < .6 ? 2 : 1; ret(g, i % 3 ? '#ffb03a' : '#fff0b0', Math.round(x - 26 + hash(i, 5) * 52 + Math.sin(T * 4 + i) * 3), Math.round(PES - v * 84), z, z); }
  if (estouro) for (let i = 0; i < 22; i++) { const w = i * .286, r = 12 + (1 - estouro) * 62; ret(g, i % 2 ? '#ffd35a' : '#f2842a', Math.round(x + Math.cos(w) * r * 1.2), Math.round(y + Math.sin(w) * r * .8), 1 + estouro * 4, 1 + estouro * 4); }
}
function unidade(u, fora) {
  const morto = u.caiu ? T - u.caiu : 0; if (morto > .7) return;
  if (!u.caiu && !fora) u.x += (xAlvoDe(u) - u.x) * Math.min(1, dtq * 9);
  u.avv = (u.avv || 0) + ((u.av || 0) - (u.avv || 0)) * Math.min(1, dtq * 22); u.vv += (u.vida - u.vv) * Math.min(1, dtq * 7);
  const d = u.lado === 'h' ? 1 : -1, x = u.x + u.avv * d, tremor = u.flash && T - u.flash < .2 ? Math.round(Math.sin(T * 90) * 2) : 0, andando = !u.caiu && !fora && Math.abs(xAlvoDe(u) - u.x) > 6;
  const fase = T * 1.8 + (u.id.charCodeAt(u.id.length - 1) % 7) * .3, pose = u.caiu ? 'hit' : u.pose || (andando ? 'anda' + (Math.floor(T * 8) % 4) : 'idle' + (Math.floor(fase) % 2));
  const alfa = u.caiu ? 1 - morto / .7 : u.nasce && T - u.nasce < .5 ? (T - u.nasce) * 2 : 1;
  sombra(x, u.tam > 1 ? Math.round(30 * porte(u)) : 13);
  if (vez && vez.u === u) { const b = Math.floor(T * 3) % 2; ret(g, '#ffd35a', Math.round(x) - 13 - b, PES + 2, 4, 1); ret(g, '#ffd35a', Math.round(x) + 10 + b, PES + 2, 4, 1); }
  const vira = u.lado === 'i' && u.tipo in R.CLASSES; if (vira) { g.save(); g.translate(Math.round(x) * 2, 0); g.scale(-1, 1); } // herói rival olha para a esquerda
  const te = !u.caiu && u.esq ? T - u.esq : 9, salto = te < .24 && !(u.tam > 1) ? Math.sin(te / .24 * Math.PI) * 11 : 0, tomba = te < .5 && pose !== 'esquiva' ? Math.sin(te / .5 * Math.PI) * .2 : 0; // esquiva: salta para trás, inclina e deixa rastro
  if (te < .34) for (let i = 3; i; i--) { const k = i / 4; pinta_(vis(u), pose, u.x + (x - u.x) * (1 - k) + 5 * k * d, PES - Math.round(salto * (1 - k)), { alfa: (1 - te / .34) * (.5 - i * .1) }); }
  if (te < .4) for (let i = 0; i < 8; i++) { g.globalAlpha = 1 - te / .4; ret(g, i % 2 ? '#8a8078' : '#c8bca8', Math.round(u.x + (6 + hash(i, 5) * 8 + te * 46 * hash(i, 7)) * d), Math.round(PES - 1 - te * 26 * hash(i, 9)), i % 3 ? 2 : 3, 2); g.globalAlpha = 1; }
  if (tomba) { g.save(); g.translate(x, PES); g.rotate(-tomba * d); g.translate(-x, -PES); }
  if (u.brasa && !u.caiu) aura(u, pose, x + tremor);
  pinta_(vis(u), pose, x + tremor, PES - Math.round(salto) + (u.caiu ? Math.round(morto * 14) : 0), { alfa, branco: u.flash && T - u.flash < .09 });
  if (tomba) g.restore();
  if (u.pose === 'skill' && AURA[u.tipo]) { g.globalCompositeOperation = 'lighter'; poeLuz(g, AURA[u.tipo][0], 34 + Math.round(Math.sin(T * 9) * 4), x + AURA[u.tipo][1] * CHEFAO.esc, PES - AURA[u.tipo][2] * CHEFAO.esc); g.globalCompositeOperation = 'source-over'; } // a lua ou a esfera se acende
  if (vira) g.restore();
  if (u.caiu) return;
  if (u.tipo === 'rei' && u.furia === 0) for (const [a, b, n] of [[-24, 0, 16], [-15, 1, 10], [18, 1, 12], [27, 0, 17], [2, -84, 15]]) chama(g, Math.round(x + a), PES + b, T + a, n); // fúria
  if (R.carga(u)) { // brilho e faíscas sugadas para quem prepara um golpe
    const h = u.tam > 1 ? Math.round(46 * porte(u)) : 32, f = u.tam > 1 ? Math.round(56 * porte(u)) : 38; g.globalCompositeOperation = 'lighter'; poeLuz(g, Math.sin(T * 7) > 0 ? '#c05a1c' : '#8a3c14', f, x, PES - h); g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 18; i++) { const a = i * 2.4 + T, k = 1 - (T * .9 + i * .29) % 1, z = k > .5 ? 3 : 2; ret(g, i % 3 ? '#ffd35a' : '#ffffff', Math.round(x + Math.cos(a) * f * k), Math.round(PES - h + Math.sin(a) * f * k), z, z); }
  }
  const l = u.tam > 1 ? 52 : 26, bx = Math.round((fora ? x : u.x) - l / 2), by = PES + 3;
  ret(g, TINTA, bx - 1, by - 1, l + 2, 5); ret(g, '#3a1c24', bx, by, l, 3); ret(g, '#ffe9c0', bx, by, Math.round(l * Math.max(u.vv, u.vida) / u.max), 3); const v = Math.max(1, Math.round(l * Math.min(u.vv, u.vida) / u.max)); ret(g, u.lado === 'h' ? '#5fae4a' : '#c23a34', bx, by, v, 3); ret(g, u.lado === 'h' ? '#a6dc72' : '#f07a5a', bx, by, v, 1);
  const pl = R.placa(u); if (pl) for (let i = 0; i < pl.n; i++) { const a = Math.round(u.x - pl.n * 3.5) + i * 7, y = PES - 5; ret(g, TINTA, a - 1, y - 1, 8, 7); ret(g, '#6a6e80', a, y, 6, 4); ret(g, '#6a6e80', a + 1, y + 4, 4, 1); ret(g, '#d8dce6', a, y, 6, 1); ret(g, '#d8dce6', a, y, 1, 3); } // placas de pé sobre a barra de vida
  if (R.maduro(u) && luta?.[u.lado === 'i' ? 'h' : 'i'].some(x => x.skills.some(s => s.maduro))) foicinha(bx + l / 2 - 4, PES - (pl ? 14 : 5)); // maduro: hora de Ceifar (no meio, longe da mira e do vizinho)
  if (u.st.some(e => e.t === 'preso')) elos(u.x - (u.tam > 1 ? 22 : 11), u.x + (u.tam > 1 ? 22 : 11), 4);
  u.st.filter(e => !['placa', 'preso', 'elo'].includes(e.t)).forEach((e, i) => { const px = bx + i * 6, c = e.t === 'buff' ? (e.v > 0 ? '#7ec8ff' : '#b48af0') : COR_EF[e.t], y = PES - (u.tam > 1 ? Math.min(98, 92 * porte(u)) : 64); ret(g, TINTA, px - 1, y - 1, 6, 6); ret(g, c, px, y, 4, 4); ret(g, TINTA, px + 1, e.t === 'buff' ? (e.v > 0 ? y + 2 : y) : y + 1, 2, 2); });
}
// foice pequena na ponta da barra de vida
const FOICINHA = ['.yyyy...', 'yy..yyb.', '......b.', '.....b..', '.....b..', '....b...', '....b...'];
function foicinha(x, y) { for (const borda of [1, 0]) FOICINHA.forEach((l, j) => [...l].forEach((c, i) => { if (c !== '.') ret(g, borda ? TINTA : c === 'y' ? '#ffd35a' : '#c89058', x + i - borda, y + j - borda, 1 + borda * 2, 1 + borda * 2); })); }
// corrente no chão: em volta dos pés de quem está preso, ou unindo dois acorrentados
function elos(a, b, cai) { const n = Math.max(2, Math.round((b - a) / 5)); for (let i = 0; i <= n; i++) { const x = Math.round(a + (b - a) * i / n), y = Math.round(PES - 3 + Math.sin(i / n * Math.PI) * cai); ret(g, TINTA, x - 2, y - 1, 6, i % 2 ? 4 : 5); ret(g, '#b4bac8', x - 1, y, 4, i % 2 ? 2 : 3); if (!(i % 2)) ret(g, TINTA, x, y + 1, 2, 1); } }
// boneco da Ceifeira: baixo e à frente da fila, para não cobrir ninguém
function espantalho(x) { const P = (c, a, b, w, h) => ret(g, c, x + a, PES + b, w, h); sombra(x, 6); P(TINTA, -2, -25, 4, 27); P(TINTA, -9, -18, 18, 4); P('#5a3a20', -1, -24, 2, 25); P('#5a3a20', -8, -17, 16, 2); P(TINTA, -5, -17, 10, 11); P('#6a5230', -4, -16, 8, 9); P('#8a6c3a', -4, -16, 3, 9); P(TINTA, -4, -26, 8, 9); P('#a08048', -3, -25, 6, 7); P(TINTA, -2, -23, 1, 2); P(TINTA, 1, -23, 1, 2); P(TINTA, -6, -27, 12, 3); P('#3a2c22', -5, -27, 10, 2); }
let dtq = 0;
function cenaCripta() {
  if (exp.passo) exp.passo();
  const fog = exp.prop === 'fogueira', px = W * .68 + ((exp.ate ?? PARADA(exp.i)) - exp.cam);
  if (cena.treme > .2 && !CALMO) { g.save(); g.translate(Math.round(Math.sin(T * 80) * cena.treme), Math.round(Math.cos(T * 67) * cena.treme * .6)); cena.treme *= .86; } else g.save();
  desenhaMasmorra(g, W, exp.cam, T, salas, { luzParty: luta ? W * .25 : 90, fogueira: fog ? px : null, atores: () => {
    if (exp.prop === 'perdido') { sombra(px); g.save(); g.translate(Math.round(px) * 2, 0); g.scale(-1, 1); pinta_(exp.cl, 'idle' + (Math.floor(T * 1.8) % 2), px); g.restore(); chama(g, Math.round(px - 15), PES - 30, T, 4); }
    if (exp.prop === 'bau') bauDentes(g, Math.round(px), PES + 2, T);
    if (exp.prop === 'braseiro') braseiro(g, Math.round(px), PES + 2);
    if (exp.prop === 'canoa') canoa(g, Math.round(px), PES + 4);
    if (exp.prop === 'cogumelos') rodaCogumelos(g, Math.round(px), PES + 2, T);
    if (exp.prop === 'bigorna') bigorna(g, Math.round(px), PES + 4);
    if (exp.prop === 'cadinho') cadinho(g, Math.round(px), PES + 3, T);
    if (exp.prop === 'luneta') luneta(g, Math.round(px), PES + 3);
    if (exp.prop === 'relogio') relogioParado(g, Math.round(px), PES + 2, T);
    if (exp.prop === 'sarcofago') sarcofago(g, Math.round(px - 33), PES + 2);
    if (exp.prop === 'altar') { altar(g, Math.round(px - 30), PES + 2); for (const [a, b] of [[-24, 8], [-18, 5], [22, 7]]) vela(g, [], Math.round(px + a), PES - 26, b), chama(g, Math.round(px + a + 1), PES - 26 - b, T + a, 3); }
    if (exp.prop === 'item' && exp.onde === 'pantano') estacaCorda(g, Math.round(px), PES + 3);
    else if (exp.prop === 'item' && exp.onde === 'torre') pulpito(g, Math.round(px), PES + 3);
    else if (exp.prop === 'item' && exp.onde === 'fornalha') lanternaGancho(g, Math.round(px), PES + 3, T);
    else if (exp.prop === 'item') { altar(g, Math.round(px - 30), PES + 2); vela(g, [], Math.round(px), PES - 26, 9); chama(g, Math.round(px + 1), PES - 35, T, 5); }
    if (fog) { for (const [a, b, c, d] of [[-14, 0, 12, -5], [-12, -5, 14, 0]]) { const t = 12; for (let i = 0; i <= t; i++) ret(g, i % 4 ? '#47291a' : '#744a2a', Math.round(px + a + (c - a) * i / t), Math.round(PES + b + (d - b) * i / t) - 2, 4, 4); } for (const [a, n] of [[-5, 15], [5, 17], [0, 25]]) chama(g, Math.round(px + a), PES - 4, T + a, n); g.globalCompositeOperation = 'lighter'; poeLuz(g, '#5a2810', 62, px, PES - 12); g.globalCompositeOperation = 'source-over'; }
    if (luta || cena.us.length) { const o = [...cena.us].filter(u => !u.caiu || T - u.caiu < .7); const f = cena.perto?.us || []; for (const u of o) if (!f.includes(u)) unidade(u, !luta || !luta[u.lado].includes(u)); if (luta) { for (const u of luta.i.concat(luta.h)) { const e = u.st.find(q => q.t === 'elo'); if (e && u.x < e.par.x && e.par.vida > 0) elos(u.x, e.par.x, 5); } for (const l of ['h', 'i']) if (R.comBoneco(luta, l)) espantalho(Math.round(W / 2) + (l === 'h' ? -6 : 6)); } cena.fx = cena.fx.filter(q => T - q.t0 < .5); for (const q of cena.fx) if (!f.includes(q.u)) desenhaFx(q.t, q.x, (T - q.t0) / .5, q.inv); }
    else for (const c of vivos().reverse()) { const i = exp.cs.indexOf(c), x = xAnda(c); sombra(x); pinta_(vis(c), exp.anda ? 'anda' + (Math.floor(T * (rapido ? 13 : 8) + i) % 4) : 'idle' + (Math.floor(T * 1.8 + i * .4) % 2), x); const l = 26, m = R.atributos(c, B).vida, bx = Math.round(x - 13); ret(g, TINTA, bx - 1, PES + 2, l + 2, 5); ret(g, '#3a1c24', bx, PES + 3, l, 3); ret(g, '#5fae4a', bx, PES + 3, Math.round(l * exp.vida[c.id] / m), 3); }
    if (exp.anda && Math.floor(T * 4) !== exp.ultPasso) { exp.ultPasso = Math.floor(T * 4); Som.toca('passo'); }
  } });
  vinheta(g, W);
  const breu = [0, .14, .3][R.LUZ.indexOf(R.luz(exp.chama))]; exp.breu = (exp.breu ?? breu) + (breu - (exp.breu ?? breu)) * Math.min(1, dtq * 3);
  if (cena.acende && T - cena.acende < .35 && !CALMO) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5 * (1 - (T - cena.acende) / .35); ret(g, '#c0501a', 0, 0, W, ALT); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  if (exp.breu > .01) { g.globalAlpha = exp.breu; ret(g, '#04030a', 0, 0, W, ALT); g.globalAlpha = 1; }
  primeiroPlano();
  g.restore();
}
const semPremios = () => ({ badalos: 0, ouro: 0, ferro: 0, abriu: 0, perolas: 0, estrelas: 0, brasas: 0, cartas: [], artes: [], fechadas: Object.keys(R.MASMORRAS).filter(id => !R.aberta(E, id)) });
// prêmio da fase atual; a do chefe tem o prêmio próprio, e as outras só pagam na primeira vitória
function premiaFase() {
  if (['elite', 'chefe'].includes(R.fasesDe(exp.onde)[exp.fase].tipo)) { const k = R.ganhaArte(E, exp.onde, exp.fase, cortaSaque()); if (k) (exp.premios.artes ||= []).push(k); } // ||=: descida salva antes dos artefatos
  if (ehChefe()) return premiaChefe();
  const P = exp.premios, g = R.venceFase(E, exp.onde, exp.fase);
  if (exp.passos.some(p => p.t === 'elite')) marcaChefe(); else if (!exp.caiu.size) marca('intacto');
  if (g) { P.ouro += g.ouro; P.ferro += g.ferro; P.cartas.push(...g.cartas); for (const k in g.rel) P[k] += g.rel[k]; P.fase = exp.fase + 1; }
}
function marcaChefe() { marca('chefe'); if (!exp.caiu.size) marca('intacto'); for (const k of new Set(exp.cs.map(c => c.classe))) marca('classe', k); }
// prêmio do chefe do andar atual: entra na conta na hora e é somado para a tela final
function premiaChefe() {
  const { premios: P, prof: p, onde: id, m } = exp, nova = p === R.fundo(E, id), c_ = nova ? 1 : corteEm(p), rel = k => { const n = nova ? 2 : R.meioPremio(E, k, 1, c_); P[k] += n; E[k] = (E[k] || 0) + n; P.falta = !n; }; // a primeira vitória nunca é cortada
  marcaChefe();
  if (nova) { P.abriu = p + 1; if (id === 'cripta') { E.prof++; P.badalos++; } else E.fundo = { ...E.fundo, [id]: p + 1 }; }
  if (m.perola) rel('perolas');
  if (m.estrela) rel('estrelas');
  if (m.brasa) rel('brasas');
  const n = id === 'cripta' ? R.meioPremio(E, 'carta', B.relicario ? 2 : 1, c_) : 0; if (id === 'cripta') P.falta = !n;
  for (let k = 0; k < n; k++) if (E.cartas.length < R.ROSTER_MAX) { const c = R.novaCarta(); E.cartas.push(c); P.cartas.push(c.id); } else E.ouro += R.PRECO_CARTA;
}
function fimExpedicao(res) {
  const { cs, achados } = exp, venceu = res === 'vitoria', f = parteSaque(res), soma = k => Math.round((exp[k] + achados.reduce((t, a) => t + a[k], 0)) * f), ouro = soma('ouro'), ferro = soma('ferro');
  luta = null; vez = null; cena = { us: [], fx: [], treme: 0 }; $('#unidades').innerHTML = ''; $('#base').innerHTML = ''; $('#topo').innerHTML = '';
  delete E.desc; E.ouro += ouro; E.ferro += ferro;
  const reserva = E.cartas.filter(c => !cs.includes(c) && c.nivel < R.NIVEL_MAX), xpRes = reserva.map(c => R.xpReserva(c, cs, exp.xp)); // antes do time subir de nível
  const pc = c => (c.nivel < R.NIVEL_MAX ? c.xp / R.xpNivel(c.nivel) * 100 : 100), antes = cs.map(c => ({ nivel: c.nivel, pc: pc(c) }));
  cs.forEach(c => R.ganhaXp(c, exp.xp)); const subiuRes = reserva.filter((c, i) => R.ganhaXp(c, xpRes[i])).length;
  const facil = primeira(), F = R.fasesDe(exp.onde), deFase = !ehChefe(); // antes de premiar: vencer abre a fase seguinte
  if (venceu) premiaFase();
  const P = exp.premios, novas = P.cartas.map(carta).filter(Boolean);
  salva(); // daqui para baixo é só espetáculo: tudo já está guardado
  const conta = (ic, nome, n) => `<div class="ganho" data-e="${ic}">${img(icone(ic))}<b data-n="${n - Math.round(achados.reduce((t, a) => t + a[ic], 0) * f)}" data-fim="${n}">0</b><small>${nome}</small></div>`;
  const perdeu = (ic, n) => n ? `<div class="ganho perdeu" data-e="x">${img(icone(ic))}<b>−${n}</b></div>` : '';
  const vira = (rar, cara, nome, sub, a) => `<div class="ganho carta rar${rar}" data-e="vira" ${a ? `data-ouro="${Math.round(a.ouro * f)}" data-ferro="${Math.round(a.ferro * f)}"` : ''}><span class="gira"><i>${img(icone('misterio'))}</i>${cara}</span><b>${nome}</b><small>${sub}</small></div>`;
  const vale = a => ['ouro', 'ferro'].filter(k => a[k]).map(k => chip(k, `+${Math.round(a[k] * f)}`)).join(' ');
  const extra = `${(P.artes || []).map(k => chip(k, R.ARTEFATOS[k].txt)).join('')}${P.fase ? `<span class="ch forte">Fase ${P.fase + 1} aberta: ${F[P.fase].nome}</span>` : ''}${P.abriu ? `<span class="ch forte">Profundidade ${P.abriu} aberta</span>` : ''}${P.falta ? '<span class="ch">Prêmio do chefe: na próxima vitória</span>' : ''}${P.fechadas.filter(id => R.aberta(E, id)).map(id => `<span class="ch forte">Novo no mapa: ${R.MASMORRAS[id].nome}</span>`).join('')}${exp.xp && reserva.length ? `<span class="ch">Reserva: ${[...new Set(xpRes)].sort((a, b) => a - b).map(v => `+${v}`).join(' ou ')} XP${subiuRes ? `, ${subiuRes} subi${subiuRes > 1 ? 'ram' : 'u'} de nível` : ''}</span>` : ''}`;
  janela(`<div class="fimf ${venceu ? 'venceu' : 'perdeu'} corre"><div class="raios"></div>
    <header><small>${venceu ? (deFase ? 'Fase vencida' : `Profundidade ${exp.prof}`) : exp.recua || res === 'recuo' ? 'O grupo voltou' : 'O grupo caiu'}</small><h2>${{ vitoria: deFase ? F[exp.fase].nome : tituloVitoria(), derrota: exp.recua ? 'Fuga' : exp.m.derrota, recuo: 'Retirada' }[res]}</h2>${venceu ? '' : `<p>${f === 1 ? 'O saque veio inteiro.' : f ? 'Metade do saque ficou para trás.' : 'Todo o saque ficou para trás.'}${facil && res === 'derrota' ? ' Melhore o time e volte.' : exp.noAuto ? ' O Auto jogou a última luta: jogar você mesmo rende mais.' : ''}</p>`}${exp.cortou && (f || exp.xp) ? `<p class="corte">${txtCorte(exp.onde, exp.cortou, exp.fase)}</p>` : ''}</header>
    <div class="ganhos">${f ? conta('ouro', 'Ouro', ouro + P.ouro) : perdeu('ouro', exp.ouro) + perdeu('ferro', exp.ferro) + perdeu('misterio', achados.length)}${f && ferro + P.ferro ? conta('ferro', 'Ferro', ferro + P.ferro) : ''}${(f ? achados : []).map(a => vira(a.rar, img(icone(a.ic)), a.nome, vale(a), a)).join('')}${[['badalos', 'badalo', 'Badalo'], ...R.RELIQUIAS.map(k => [k, ...RELIQ[k]])].filter(([k]) => P[k]).map(([k, ic, n]) => vira(3, img(icone(ic)), `+${P[k]}`, n)).join('')}${(P.artes || []).map(k => vira(3, img(icone(k)), R.ARTEFATOS[k].nome, 'Artefato')).join('')}${novas.map(c => vira(c.rar || 0, img(retrato(vis(c))), c.nome, `${R.CLASSES[c.classe].nome}`)).join('')}</div>
    <div class="tropaf">${cs.map((c, i) => `<div data-e="xp" data-i="${i}">${img(retrato(vis(c)))}<div><b>${c.nome}</b><span>Nível <u>${antes[i].nivel}</u></span><div class="barra"><i style="width:${antes[i].pc}%"></i></div><small>${antes[i].nivel < R.NIVEL_MAX ? `+${exp.xp} XP` : 'Máximo'}</small></div></div>`).reverse().join('')}</div>
    <footer><div class="chs">${extra}</div>${venceu && deFase ? '<button data-a="volta">Caravana</button><button class="forte" data-a="proxima">Próxima fase</button>' : '<button class="forte" data-a="volta">Voltar à caravana</button>'}</footer></div>`);
  Som.toca(venceu ? 'vitoria' : 'derrota'); exp.fim = true; revela(cs, antes, pc);
}
// mostra o resultado em ordem: ouro e ferro contando, itens virando, experiência enchendo. Um toque pula para o fim
async function revela(cs, antes, pc) {
  const tela_ = $('.fimf'); let pula = CALMO; const vivo = () => document.contains(tela_), dorme = ms => (pula ? 0 : new Promise(ok => { const t = setTimeout(ok, ms); tela_.addEventListener('pula', () => { clearTimeout(t); ok(); }, { once: true }); }));
  tela_.addEventListener('pointerdown', () => { if (tela_.classList.contains('corre')) { pula = true; tela_.dispatchEvent(new Event('pula')); } });
  const nivel = (e, i) => { e.querySelector('u').textContent = cs[i].nivel; e.querySelector('.barra i').style.width = `${pc(cs[i])}%`; if (cs[i].nivel > antes[i].nivel) e.classList.add('subiu'); };
  await dorme(650);
  for (const e of tela_.querySelectorAll('.ganho')) {
    if (!vivo()) return; e.classList.add('entra'); e.parentNode.scrollLeft = e.offsetLeft - e.parentNode.clientWidth / 2; // descida longa: a fileira acompanha o item da vez
    const b = e.querySelector('[data-n]');
    if (b) { const n = +b.dataset.n; for (let k = 1; k <= 14 && !pula && vivo(); k++) { b.textContent = Math.round(n * (1 - (1 - k / 14) ** 2)); if (k % 2) Som.toca('tique'); await dorme(38); } b.textContent = n; if (!pula) Som.toca('moeda'); await dorme(120); }
    else if (e.classList.contains('perdeu')) await dorme(300);
    else { const raro = +e.className.match(/rar(\d)/)[1]; await dorme(260); if (raro && !pula) { e.classList.add('treme'); Som.toca('batida'); await dorme(260 + raro * 160); } e.classList.add('virou');
      for (const k of ['ouro', 'ferro']) { const v = +e.dataset[k], t = v && tela_.querySelector(`[data-e=${k}]`); if (t) { const x = t.querySelector('[data-n]'); x.textContent = +x.textContent + v; t.classList.remove('soma'); void t.offsetWidth; t.classList.add('soma'); } } // o item revelado entra na conta
      if (!pula) Som.toca(['toque', 'moeda', 'luz', 'luz'][raro]); await dorme(320); }
  }
  for (const x of tela_.querySelectorAll('[data-fim]')) x.textContent = x.dataset.fim; // sem sobra de arredondamento
  const l = [...tela_.querySelectorAll('.tropaf>div')];
  await Promise.all(l.map(async (e, k) => {
    const i = +e.dataset.i, barra = e.querySelector('.barra i'); e.classList.add('entra'); await dorme(150 + k * 110);
    for (let n = antes[i].nivel; n < cs[i].nivel && !pula && vivo(); n++) { barra.style.width = '100%'; await dorme(420); Som.toca('luz'); e.classList.add('subiu'); e.querySelector('u').textContent = n + 1; barra.style.transition = 'none'; barra.style.width = '0'; void barra.offsetWidth; barra.style.transition = ''; }
    nivel(e, i); await dorme(420);
  }));
  if (vivo()) tela_.classList.remove('corre');
}

// ---------- arena ----------
// Perfil, ranking e servidor seguem o molde do MutaLab: chave anônima, um nome só e o servidor refaz a luta para conferir.
const ARENA_URL = ['localhost', '127.0.0.1'].includes(location.hostname) ? window.ARENA_TESTE || '' : location.hostname.endsWith('.github.io') ? 'https://phqlxuverrdppgoqxkxl.supabase.co/functions/v1/arena' : ''; // função no Supabase; vazio (link do Claude) = só rivais do jogo
let rivais = null, placar = null, abaArena = 'rivais', semRede = false, buscando = false;
const timeArena = () => R.formacao(E.time.map(carta).filter(Boolean));
let nomeOculto = false, denunciado = null;
const botaoDenuncia = q => (q.id && !q.eu && q.nome !== 'Viajante' ? `<button class="denuncia" data-a="denuncia" data-v="${q.id}" aria-label="Denunciar o nome ${q.nome}">${img(icone('bandeira'))}</button>` : '');
let restaOnline = null; // lutas do dia que ainda valem ponto, pela conta do servidor
const restam = () => { if (online()) return restaOnline ?? R.LUTAS_DIA; diaNovo(); return R.LUTAS_DIA - (E.arena.dia === E.missoes.dia ? E.arena.lutas || 0 : 0); };
const online = () => ARENA_URL && E.perfil.nome;
async function chama_(action, dados = {}) {
  if (!E.chave) { E.chave = [...crypto.getRandomValues(new Uint8Array(24))].map(n => n.toString(16).padStart(2, '0')).join(''); salva(); }
  const r = await fetch(ARENA_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, key: E.chave, ...dados }), signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw Object.assign(new Error(action), { status: r.status });
  return r.json();
}
// nada do que vem de fora entra na tela sem passar pelas mesmas regras do save
const deFora = q => { const id = ehCodigo(q.id) ? q.id : null; return { id, nome: E.denuncias.includes(id) ? 'Viajante' : q.nome }; };
const limpaRival = q => { const cs = R.timeValido(q?.cs); return cs && !nameProblem(q.nome) ? { ...deFora(q), avatar: R.CLASSES[q.avatar] || R.UNICOS[q.avatar] ? q.avatar : cs[0].classe, cs } : null; };
const limpaLinhas = l => (Array.isArray(l) ? l : []).slice(0, 50).filter(q => q && !nameProblem(q.nome) && Number.isFinite(q.pts)).map(q => ({ ...deFora(q), avatar: R.CLASSES[q.avatar] || R.UNICOS[q.avatar] ? q.avatar : 'guerreiro', pts: q.pts, eu: q.eu === true }));
const num = v => (Number.isFinite(v) ? v : null);
function recebe(d) {
  const l = Array.isArray(d.rivais) ? d.rivais.map(limpaRival) : []; rivais = l.length && l.every(Boolean) ? l : null;
  placar = { geral: { l: limpaLinhas(d.top), lugar: num(d.eu?.lugar), pts: num(d.eu?.pts) }, semana: { l: limpaLinhas(d.topSemana), lugar: num(d.eu?.lugarSemana), pts: num(d.eu?.semana) } };
  restaOnline = num(d.eu?.restam); nomeOculto = d.eu?.oculto === true;
  if (num(d.eu?.pts) != null) E.arena = { ...E.arena, pts: d.eu.pts, max: Math.max(E.arena.max, d.eu.pts) }; salva();
}
async function atualizaArena() {
  if (ARENA_URL && !E.perfil.nome) { rivais = null; return; } // sem nome não entra na arena entre jogadores
  if (!ARENA_URL) { rivais = [-1, 0, 1].map(d => R.montaRival(timeArena(), d)); return; }
  if (buscando) return; buscando = true; semRede = false; if (E.arena.pend) rivais = null; // resultado preso vai antes de outra luta
  try {
    if (E.arena.pend) { try { await chama_('fim', E.arena.pend); } catch (e) { if (!(e.status >= 400 && e.status < 500)) throw e; } delete E.arena.pend; salva(); } // luta que terminou sem rede
    recebe(await chama_('estado', { nome: E.perfil.nome, avatar: E.perfil.avatar, time: timeArena() }));
  } catch { semRede = true; }
  buscando = false; if (aberta === janelaArena) janelaArena();
}
const cabArena = () => `<div class="cab"><h2>Arena</h2><div class="abas">${[['rivais', 'Rivais'], ['ranking', 'Ranking'], ['perfil', 'Perfil']].map(([a, n]) => `<button data-a="abaArena" data-v="${a}" class="${a === abaArena ? 'on' : ''}">${n}</button>`).join('')}</div><button data-a="fecha">Fechar</button></div>`;
function janelaArena() {
  aberta = janelaArena; const m = R.MARCOS.find(x => x.id === 'arena'), alvo = R.marcoAtual(E, m), meus = timeArena(), resta = restam();
  const eu = `<div class="linha">${img(retrato(E.perfil.avatar))}<div><div class="linha">${nomeOculto ? '<b class="ch ruim">Troque seu nome</b>' : `<b>${E.perfil.nome || 'Sua caravana'}</b>`}<span class="ch ${resta ? '' : 'ruim'}" aria-label="${resta} de ${R.LUTAS_DIA} lutas valendo pontos hoje">${chip('espada', `${resta}/${R.LUTAS_DIA} hoje`)}</span><span>${E.arena.pts} pontos</span></div>${alvo ? `<div class="barra mitica"><i style="width:${alvo.feito / alvo.n * 100}%"></i></div>` : ''}</div>${alvo ? `<span class="ch">${alvo.n}: ${htmlPremio(alvo.premio)}</span>` : ''}</div>`;
  let corpo;
  if (abaArena === 'perfil') corpo = `<div class="linha"><input id="nomePerfil" maxlength="12" value="${E.perfil.nome}" placeholder="Seu nome" aria-label="Seu nome" autocomplete="off"><button class="forte" data-a="salvaPerfil">Salvar</button></div><small id="avisoPerfil">${nomeOculto ? 'Seu nome foi denunciado e está escondido. Escolha outro.' : ARENA_URL ? 'Nome, retrato e time aparecem para outros jogadores.' : ''}</small><div class="avatares">${[...Object.keys(R.CLASSES), ...Object.keys(R.UNICOS)].map(a => { const tem = R.CLASSES[a] || E.cartas.some(c => c.unico === a); return `<button data-a="avatar" data-v="${a}" class="${a === E.perfil.avatar ? 'on' : ''}" ${tem ? '' : 'disabled'} aria-label="${(R.CLASSES[a] || R.UNICOS[a]).nome}">${img(retrato(a))}</button>`; }).join('')}</div>${E.chave && ARENA_URL ? '<button data-a="saiRanking">Apagar meus dados do ranking</button>' : ''}`;
  else if (abaArena === 'ranking') {
    const p = placar?.[E.arena.aba === 'geral' ? 'geral' : 'semana'];
    corpo = !ARENA_URL ? '<p>O ranking entre jogadores ainda não foi ligado.</p>' : !E.perfil.nome ? '<p>Escolha um nome em Perfil para entrar no ranking.</p>' : semRede ? '<p>Sem conexão.</p><button data-a="arena">Tentar de novo</button>' : !p ? '<p>Buscando...</p>' : `<div class="linha"><div class="abas">${[['semana', 'Semana'], ['geral', 'Geral']].map(([a, n]) => `<button data-a="abaRank" data-v="${a}" class="${(E.arena.aba || 'semana') === a ? 'on' : ''}">${n}</button>`).join('')}</div><b>${p.lugar ? `Você: ${p.lugar}º` : 'Vença uma luta para entrar'}</b></div><div class="rola placar">${p.l.map((q, i) => `<div class="${q.eu ? 'eu' : ''}"><b>${i + 1}</b>${img(retrato(q.avatar))}<span>${q.nome}</span><em>${q.pts}</em>${botaoDenuncia(q)}</div>`).join('')}</div>`;
  } else if (online() && semRede) corpo = '<p>Sem conexão.</p><button data-a="arena">Tentar de novo</button>';
  else if (ARENA_URL && !E.perfil.nome) corpo = '<p>Escolha um nome em Perfil para lutar.</p>';
  else corpo = !rivais ? '<p>Buscando rivais...</p>' : `<div class="rivais">${rivais.map((q, i) => { const n = R.pontosArena(meus, q.cs), k = { [R.PONTOS.facil]: ['r0', 'Mais fraco'], [R.PONTOS.igual]: ['r1', 'Parelho'], [R.PONTOS.dificil]: ['r2', 'Mais forte'] }[n]; return `<div><div class="linha">${img(retrato(q.avatar))}<div><b>${q.nome}</b><span class="risco ${k[0]}">${k[1]}</span></div>${botaoDenuncia(q)}</div><div class="tropa">${[...q.cs].reverse().map(c => `<span>${img(retrato(vis(c)), R.CLASSES[c.classe].nome)}Nv ${c.nivel}</span>`).join('')}</div><button class="forte" data-a="desafia" data-v="${i}">${resta ? `Lutar +${n}` : 'Treinar'}</button></div>`; }).join('')}</div>`;
  janela(`<div class="cx cheia arena">${cabArena()}${abaArena === 'rivais' ? eu : ''}${corpo}</div>`);
}
async function lutaArena(r) {
  const cs = timeArena(); const pontos = R.pontosArena(cs, r.cs); const vale = restam() > 0; let partida = null, ok = false;
  if (vale && !online()) { E.arena.lutas = (E.arena.dia === E.missoes.dia ? E.arena.lutas || 0 : 0) + 1; E.arena.dia = E.missoes.dia; salva(); }
  if (vale && online()) {
    try { partida = await chama_('comeca', { i: rivais.indexOf(r), time: cs }); r = limpaRival(partida.rival); if (!r || !Number.isInteger(partida.semente)) throw 0; } catch (e) { aviso(e.status === 409 || e.status === 429 ? 'Os rivais mudaram. Escolha de novo' : 'Sem conexão'); rivais = null; atualizaArena(); return; }
  }
  const lugares = Object.keys(R.MASMORRAS).filter(id => R.aberta(E, id)), id = R.sorteia(lugares);
  exp = { arena: r, vale, escolhas: [], m: R.MASMORRAS[id], onde: id, passos: [], i: 6, cam: PARADA(6), ate: PARADA(6), cs, vida: {}, prop: null, anda: false, ouro: 0, ferro: 0 };
  await abreCena(id);
  luta = R.batalhaArena(partida ? R.timeValido(cs) : cs, r.cs, partida?.semente); exp.chama = luta.chama; cena = { us: [...luta.h, ...luta.i], fx: [], treme: 0 };
  luta.h.forEach((u, i) => { u.x = -20 - i * 34; }); luta.i.forEach((u, i) => { u.x = W + 40 + i * 34; }); for (const u of cena.us) { u.vv = u.vida; u.pose = null; }
  topoCripta(); painel(null); Som.musica('luta'); sino(); faixa_('Arena', `Contra ${r.nome}`);
  try { await espera(1300); ok = await luta_() === 'vitoria'; } catch (e) { if (e !== ABORTA) throw e; }
  luta.atual = null; vez = null; $('#unidades').innerHTML = ''; $('#base').innerHTML = ''; $('#topo').innerHTML = '';
  let mudou, enviado = true;
  if (partida) {
    const antes = E.arena.pts, fim = { id: partida.id, escolhas: exp.escolhas }; E.arena.pend = fim; salva();
    try { const d = await chama_('fim', fim); delete E.arena.pend; ok = d.venceu === true; recebe(d); mudou = E.arena.pts - antes; } catch (e) { enviado = false; if (e.status >= 400 && e.status < 500) delete E.arena.pend; }
  } else { if (vale) mudou = R.pontuaArena(E, pontos, ok); if (!online()) rivais = null; }
  luta = null; cena = { us: [], fx: [], treme: 0 }; exp.fim = true; salva(); Som.toca(ok ? 'vitoria' : 'derrota');
  janela(`<div class="cx fim" style="width:20rem"><h2 style="margin:0;font:400 2rem/1 'Jacquard 24',serif">${ok ? 'Vitória' : 'Derrota'}</h2><div class="centro">${img(retrato(r.avatar))}<b>${!vale ? 'Treino, sem pontos' : enviado ? `${mudou < 0 ? '−' : '+'}${Math.abs(mudou)} pontos` : 'Sem conexão: o resultado vai na próxima visita'}</b></div><div class="centro"><button data-a="volta">Sair</button><button class="forte" data-a="arena">Outro rival</button></div></div>`);
}

// ---------- ações ----------
const gasta = (o, f = 0) => { E.ouro -= o; E.ferro -= f; };
const ACOES = {
  som() { E.som = !E.som; Som.liga(E.som); salva(); modo === 'estrada' ? telaEstrada() : topoCripta(); },
  herois(v) { sobre = null; if (v) doPreparo = true; if (carta(v)) sel = v; quemSai = false; janelaHerois(); }, abre(v) { sobre = v; rolagem(janelaHerois, true); }, melhorias: janelaMelhorias, taverna: janelaTaverna, missoes: janelaMissoes, estrada: telaEstrada, mapa: telaMapa,
  fusao() { sel = sel2 = entra = null; picks = []; subiu = []; janelaFusao(); },
  fecha() { if (doPreparo && aberta === janelaHerois) { doPreparo = false; aberta = null; janelaPreparo(); return; } doPreparo = false; aberta = null; modo === 'mapa' ? telaMapa() : telaEstrada(); },
  local: vaiPara,
  prof(v) { prof += +v; janelaPreparo(); },
  fase(v) { fase = +v; janelaPreparo(); },
  proxima() { const id = exp.onde, f = Math.min(exp.fase + 1, proxFase(id)); this.volta(); telaMapa(); onde = id; fase = f; const l = LOCAIS.find(q => q.id === id); grupo.i = ROTA.findIndex(p => p[0] === l.x && p[1] === l.y); [grupo.x, grupo.y] = ROTA[grupo.i]; janelaPreparo(); },
  entra() { !primeira(onde) && perigoDe(onde, prof, fase) === 2 ? janelaRisco() : expedicao(); }, // na primeira Cripta o saque não se perde
  entraJa() { expedicao(); }, prepara: janelaPreparo,
  sel(v) { sel = v; sobre = null; rolagem(janelaHerois); },
  ficaTime() { quemSai = false; rolagem(janelaHerois, true); },
  poe(v) { if (!v && E.time.length > 3) { quemSai = true; rolagem(janelaHerois, true); return; } quemSai = false; E.time = [...E.time.filter(id => id !== v), sel]; arrumaTime(); salva(); rolagem(janelaHerois); },
  tira() { E.time = E.time.filter(id => id !== sel); salva(); rolagem(janelaHerois); },
  perola(id) { const s = carta(sel).skills.find(x => x.id === id), antes = R.nivelSkill(s.xp); if (!R.usaPerola(E, sel, id)) return; salva(); Som.toca('fusao'); rolagem(janelaHerois, true); if (R.nivelSkill(s.xp) > antes) aviso(`${R.S[id].nome} subiu para o nível ${antes + 1}`); },
  troca: janelaTroca, tempera: janelaTempera,
  veste(v) { const [i, k] = v.split('-'), c = carta(sel); if (!R.vesteArte(E, sel, +i, k && c.arte?.[i] !== k ? k : null)) return; sobre = null; salva(); Som.toca('fusao'); rolagem(janelaHerois, true); }, // tocar na que já está vestida tira
  temperar(k) { if (!R.tempera(E, sel, k)) return; salva(); Som.toca('fusao'); janelaHerois(); aviso(`${carta(sel).nome}: +${R.TEMPERA[k]} ${R.ATRIBUTOS[k]}`); },
  trocaPor(v) { if (!R.trocaSkill(E, sel, trocando, v)) return; sobre = null; salva(); Som.toca('fusao'); janelaHerois(); aviso(`${carta(sel).nome} aprendeu ${R.S[v].nome}`); },
  funde1(v) {
    const c = carta(v), a = carta(sel); entra = null; subiu = [];
    if (v === sel) { sel = sel2; sel2 = null; } else if (v === sel2) sel2 = null; else if (!a || a.classe !== c.classe) { sel = v; sel2 = null; } else sel2 = v;
    if (sel2 && carta(sel2).unico && !carta(sel).unico) { [sel, sel2] = [sel2, sel]; aviso('A carta mítica sempre fica'); }
    const un = sel && R.fixaDe(carta(sel));
    picks = sel && sel2 ? R.opcoesFusao(carta(sel), carta(sel2), B.mestre).sort((x, y) => (y.id === un) - (x.id === un) || y.igual - x.igual || y.xp - x.xp): []; hab = null;
    if (picks.length) { const tem = o => R.S[o.id].mult, q = picks.slice(0, 3), at = picks.find(tem); if (at && !q.some(tem)) q[2] = at; picks = q.map(o => o.id); } // sempre sobra um ataque
    tracoFica = sel && carta(sel).traco; rolagem(janelaFusao);
  },
  tracoFica(v) { tracoFica = v; rolagem(janelaFusao); },
  pick(v) {
    const un = R.fixaDe(carta(sel));
    if (v === un && entra) { aviso('A habilidade principal não pode sair'); return; }
    hab = v;
    if (sel2 && !picks.includes(v)) entra = entra === v ? null : v; // marca quem quer entrar; o próximo toque diz no lugar de qual
    else if (entra) { picks = picks.map(x => (x === v ? entra : x)); hab = entra; entra = null; }
    rolagem(janelaFusao);
  },
  confere: janelaConfere, voltaFusao: janelaFusao,
  fundir() {
    if (picks.length !== 3) return;
    const a = carta(sel), b = carta(sel2), n = R.funde(a, b, picks, B.mestre, tracoFica), ib = E.time.indexOf(b.id);
    if (ib >= 0) E.time.includes(a.id) ? E.time.splice(ib, 1) : (E.time[ib] = a.id);
    E.cartas = E.cartas.filter(c => c !== b).map(c => (c === a ? n : c)); arrumaTime(); salva(); Som.toca('fusao');
    subiu = n.skills.filter(s => R.nivelSkill(s.xp) > R.nivelSkill(a.skills.find(x => x.id === s.id)?.xp ?? s.xp)).map(s => s.id); sel = n.id; sel2 = null; picks = []; rolagem(janelaFusao); aviso(`${n.nome} renasce mais forte`); marca('funde'); salva();
  },
  booster() {
    const custo = pacote(); if (E.ouro < custo) return;
    const l = R.abreBooster(E); if (!l) return;
    gasta(custo); for (const c of l) if (E.time.length < 4) E.time.push(c.id); arrumaTime(); marca('recruta'); salva();
    pacoteAberto = { l, v: l.map(() => 0), rasgo: 0 }; sino(); janelaPacote();
  },
  rasga() {
    const p = pacoteAberto; if (p.rasgo > 2) return;
    p.rasgo++; Som.toca(p.rasgo < 3 ? 'rasga' : 'explode'); const e = $('.pacote'); e.className = `pacote p${p.rasgo} rar${Math.max(...p.l.map(c => c.rar))}`; void e.offsetWidth; e.classList.add('puxa');
    if (p.rasgo === 3) setTimeout(() => { if (pacoteAberto === p && $('.pacote')) janelaBooster(true); }, CALMO ? 200 : 850);
  },
  // uma carta por vez, da mais comum para a mais rara; quanto mais rara, maior a espera
  async vira(v) {
    const p = pacoteAberto; if (p.virando) return; p.virando = true;
    const quais = (v === 't' ? p.l.map((_, i) => i).filter(i => !p.v[i]) : [+v]).sort((a, b) => p.l[a].rar - p.l[b].rar), dorme = ms => new Promise(ok => setTimeout(ok, CALMO ? 60 : ms)), aberto = () => pacoteAberto === p && $('.abre');
    for (const i of quais) {
      const c = p.l[i], e = $(`.verso[data-v="${i}"]`); if (!e) break;
      e.closest('.abre').classList.add('foco'); e.classList.add('tensa');
      for (let k = 0; k < [1, 1, 2, 4][c.rar]; k++) { Som.toca(c.rar ? 'batida' : 'toque'); await dorme([220, 380, 430, 520][c.rar]); if (!aberto()) return; }
      p.v = p.v.map(x => (x ? 1 : 0)); p.v[i] = 2; Som.toca(['toque', 'moeda', 'luz', 'fusao'][c.rar]); if (c.rar === 3) Som.toca('explode'); janelaBooster();
      if (c.unico) aviso(`Mítica: ${c.nome}, ${R.UNICOS[c.unico].titulo}!`);
      await dorme([260, 420, 700, 1100][c.rar]); if (!aberto()) return;
    }
    p.virando = false; janelaBooster();
  },
  pegaMissao(i) { if (!R.pegaMissao(E, +i)) return; salva(); Som.toca('moeda'); janelaMissoes(); },
  save: janelaSave,
  async copiaSave() {
    const c = $('#codigo'); c.select(); let ok = false;
    try { await navigator.clipboard.writeText(c.value); ok = true; } catch { ok = document.execCommand('copy'); }
    aviso(ok ? 'Código copiado' : 'Não deu para copiar sozinho: copie o texto da caixa');
  },
  carregaSave() {
    let e = null; try { e = leSave(decodeURIComponent(escape(atob($('#codigo').value.trim())))); } catch { /* texto qualquer */ }
    if (!e) { Som.toca('nega'); $('#avisoSave').textContent = 'Este código não é um save válido. Nada foi mudado.'; return; }
    trocaSave = e; janela(`<div class="cx" style="width:22rem"><h3>Trocar o progresso deste aparelho?</h3><p>Agora: ${E.cartas.length} heróis, ${Math.floor(E.ouro)} de ouro, cripta ${E.prof}.</p><p>No código: ${e.cartas.length} heróis, ${Math.floor(e.ouro)} de ouro, cripta ${Math.floor(e.prof)}.</p><div class="centro"><button data-a="save">Cancelar</button><button class="forte" data-a="trocaSave">Trocar</button></div></div>`);
  },
  trocaSave() { if (!trocaSave) return; E = trocaSave; E.visto = Date.now(); salva(); location.reload(); },
  no(id) { noSel = id; janelaMelhorias(); },
  acende() { if (!(noSel === 'fogo' ? R.alimenta(E) : R.acende(E, noSel))) return; B = R.bonus(E.arvore, E.fogo); marca('melhora'); salva(); Som.toca(R.noDe(noSel)?.mestre ? 'fusao' : 'fogo'); janelaMelhorias(); },
  arena() { exp = null; if (!E.perfil.nome && ARENA_URL) abaArena = 'perfil'; telaMapa(); if (!rivais || online() || rivais.some(q => !R.rivalServe(timeArena(), q.cs))) atualizaArena(); janelaArena(); },
  abaArena(v) { abaArena = v; janelaArena(); }, abaRank(v) { E.arena.aba = v; salva(); janelaArena(); },
  avatar(v) { const nome = $('#nomePerfil').value; E.perfil.avatar = v; salva(); janelaArena(); $('#nomePerfil').value = nome; },
  salvaPerfil() {
    const nome = $('#nomePerfil').value.trim().normalize('NFC'), p = nameProblem(nome);
    if (p) { Som.toca('nega'); $('#avisoPerfil').textContent = p === 'blocked' ? 'Escolha outro nome.' : 'De 2 a 12 letras ou números, sem espaço.'; return; }
    E.perfil.nome = nome; salva(); aviso('Perfil salvo'); abaArena = 'rivais'; ACOES.arena();
  },
  saiRanking() { janela('<div class="cx" style="width:21rem"><h3>Apagar seus dados do ranking?</h3><p>Nome, pontos e time saem do servidor. Não dá para desfazer.</p><div class="centro"><button data-a="arena">Cancelar</button><button class="forte" data-a="apagaRanking">Apagar</button></div></div>'); },
  async apagaRanking() { if (buscando) { aviso('Aguarde um instante'); return; } try { await chama_('apaga'); } catch { aviso('Sem conexão: nada foi apagado'); return; } delete E.chave; E.arena = { pts: 0, max: E.arena.max }; E.perfil.nome = ''; rivais = placar = null; salva(); aviso('Dados apagados'); ACOES.arena(); },
  denuncia(id) {
    const q = [...(rivais || []), ...(placar?.semana.l || []), ...(placar?.geral.l || [])].find(x => x.id === id); if (!q) return;
    denunciado = id; aberta = null;
    janela(`<div class="cx" style="width:21rem"><h3>Denunciar este nome?</h3><div class="centro">${img(retrato(q.avatar))}<b>${q.nome}</b></div><div class="centro"><button data-a="abaArena" data-v="${abaArena}">Cancelar</button><button class="forte" data-a="mandaDenuncia">Denunciar</button></div></div>`);
  },
  async mandaDenuncia() {
    const id = denunciado; if (!id) return; denunciado = null;
    try { await chama_('denuncia', { id }); } catch (e) { if (e.status !== 409) { aviso('Sem conexão: tente de novo'); janelaArena(); return; } } // 409: o jogador já saiu
    E.denuncias = [...E.denuncias, id].slice(-200); salva();
    for (const q of [...(rivais || []), ...(placar?.semana.l || []), ...(placar?.geral.l || [])]) if (q.id === id) q.nome = 'Viajante';
    aviso('Denúncia enviada. Você não verá mais este nome'); janelaArena();
  },
  desafia(i) { const r = rivais?.[i]; if (r && (!exp || exp.fim)) { exp = null; lutaArena(r); } },
  marcos: janelaMarcos, rotas: janelaRotas, reliquias: janelaReliquias,
  rota(v) { if (!R.ROTAS[v]) return; E.rota = v; salva(); Som.toca('moeda'); telaEstrada(); janelaRotas(); },
  trocaRel(v) { if (!R.trocaReliquia(E, ...v.split('-'))) return; salva(); Som.toca('moeda'); janelaReliquias(); },
  pegaMarco(id) {
    const g = R.pegaMarco(E, id); if (!g) return;
    if (g.cheio) { Som.toca('nega'); aviso('Caravana cheia: funda cartas para receber a mítica'); return; }
    salva(); Som.toca(g.mitica ? 'fusao' : 'moeda'); rolagem(janelaMarcos); if (g.mitica) aviso(`Mítica: ${g.mitica.nome}, ${R.UNICOS[g.mitica.unico].titulo}!`);
  },
  inflama() { if (!vez || !R.podeInflamar(luta, vez.u) || !confirmaChama('inflama')) return; gastaChama('inflama', vez.u); painel(vez.u); desenhaAlvos(); },
  levanta() { if (!vez || !R.podeLevantar(luta) || !confirmaChama('levanta')) return; gastaChama('levanta', vez.u); topoCripta(); painel(vez.u); desenhaAlvos(); },
  rapido() { rapido = !rapido; E.visu.rapido = rapido; salva(); topoCripta(); },
  auto() { auto = !auto; autoVolta = false; topoCripta(); if (auto && vez) { const u = vez.u; vez.fim(R.decide(luta, u) || { passa: 1 }); } },
  recuar() { if (!exp || exp.recua || exp.fim) return; exp.pergunta = exp.escolhe ? $('#janela').innerHTML : ''; janela(`<div class="cx" style="width:20rem"><h3>${exp.arena ? 'Desistir da luta?' : 'Recuar agora?'}</h3><div class="chs">${exp.arena ? (exp.vale ? `<span class="ch ruim">−${R.PONTOS.perde} pontos</span>` : '') : saqueSeRecuar()}</div><div class="centro"><button data-a="fica">Continuar</button><button class="forte" data-a="foge">${exp.arena ? 'Desistir' : 'Recuar'}</button></div></div>`); },
  fica() { if (exp.pergunta) janela(exp.pergunta); else $('#janela').hidden = true; },
  foge() { exp.recua = true; $('#janela').hidden = true; if (vez) vez.fim(); else if (exp.escolhe) exp.escolhe(); },
  op(v) { if (exp.escolhe) exp.escolhe(v); },
  sk(v) {
    if (!vez) return; const k = +v;
    if (vez.k === k && diretos(vez.u.skills[k])) return confirma(alvosVez()[0]);
    vez.k = k; painel(vez.u); desenhaAlvos();
    if (diretos(vez.u.skills[k])) $('#base .desc b').insertAdjacentHTML('beforeend', '<span class="dica"> · Toque de novo</span>');
  },
  passa() { if (vez) vez.fim({ passa: 1 }); },
  uni(id) {
    if (!vez) return; const u = [...luta.h, ...luta.i].find(x => x.id === id);
    if (alvosVez().includes(u)) return confirma(u);
    const st = u.st.map(e => e.t === 'buff' ? `${e.v > 0 ? '+' : ''}${e.v} ${R.ATRIBUTOS[e.stat]}` : R.NOME_EF[e.t]).join(', ');
    $('#base .desc').innerHTML = `<b>${u.nome} ${u.vida}/${u.max}</b><span>Defesa ${R.attr(u, 'defesa')}, Esquiva ${R.attr(u, 'esquiva')}, Contra efeitos ${R.attr(u, 'resist')}${st ? `. ${st}` : ''}</span>`;
  },
  volta() { exp = null; fase = null; grupo.i = 0; [grupo.x, grupo.y] = ROTA[0]; telaEstrada(); },
  comeca() { $('#janela').hidden = true; telaEstrada(); }, // Continuar da janela "A caravana seguiu"
  cenaMais() { if (hist && T - hist.t0 > .35) passaCena(); },
  cenaPula() { if (hist) fechaCena(); },
  retoma() { onde = E.desc.onde; expedicao(E.desc); },
  largaDescida() { const emLuta = E.desc.luta; exp = abreDescida(E.desc); fimExpedicao(emLuta ? 'derrota' : 'recuo'); },
  mov(v) { E.visu.mov = +v; movimento(); salva(); if (aberta === janelaSave) janelaSave(); else $('#janela').hidden = true; },
  ajuda() { E.visu.tut = 0; salva(); },
  pulaGuia() { delete E.visu.tut; salva(); Guia.some(); aviso('Para rever, toque em ? na estrada'); },
};
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return;
  Som.inicia(); if (!['uni', 'fundir', 'booster', 'rasga', 'vira', 'acende', 'inflama'].includes(b.dataset.a)) Som.toca('toque'); ACOES[b.dataset.a](b.dataset.v);
  if (comTutorial() && Guia.METAS[E.visu.tut].acao === b.dataset.a) passaGuia();
});
addEventListener('keydown', ev => { if (ev.key === 'Escape' && aberta) aberta === janelaHerois && sobre ? ACOES.abre() : ACOES.fecha(); });

// ---------- laço ----------
let ult = 0, seg = 0;
function quadro(ms) {
  requestAnimationFrame(quadro);
  const dt = Math.min(.05, (ms - ult) / 1000); ult = ms; T += dt; dtq = dt; seg += dt;
  if (seg > 1) { seg = 0; if (!document.hidden) { const s = R.passaTempo(E, Date.now()); atualizaRecursos(); salva(); if (POUCO && E.visu.mov == null && modo === 'estrada' && !hist && !exp && $('#janela').hidden && $('#carregando').classList.contains('some')) janelaMovimento(); if (s.cartas.length && modo === 'estrada') aviso(`Carta nova nos Vilarejos: ${s.cartas[0].nome}`); } }
  tickGuia(); palco.classList.toggle('golpe', !!cena?.perto && !cena.perto.fim);
  if (hist) { const q = hist.l[hist.i]; HISTORIA.desenha({ g, W, T, s: T - hist.t0, time: hist.time, salas: q.salas }, q.q); }
  else if (modo === 'estrada') { tickEstrada(dt); cenaEstrada(); }
  else if (modo === 'mapa') { tickMapa(dt); const c = timeApto()[0]; ret(g, '#142450', 0, 0, W, ALT); desenhaMapa(g, W, T, c && { x: Math.round(grupo.x), y: Math.round(grupo.y), img: SPR[vis(c)][grupo.indo != null ? 'anda' + (Math.floor(T * 8) % 4) : 'idle0'] }); }
  else if (exp && salas) cenaCripta();
}
document.addEventListener('visibilitychange', () => { Som.pausa(document.hidden || !E.som); if (document.hidden) salva(); else volta_(); });
function volta_() { // saque acumulado enquanto esteve fora
  const s = R.passaTempo(E, Date.now()); salva();
  if (s.seg > 120 && modo === 'estrada') { telaEstrada(); aberta = null; janela(`<div class="cx" style="width:19rem"><h2 style="margin:0;font:400 1.7rem/1 'Jacquard 24',serif">A caravana seguiu</h2><p>${s.seg >= 3600 ? `${Math.floor(s.seg / 3600)} h e ` : ''}${Math.floor(s.seg % 3600 / 60)} min de estrada renderam</p><div class="centro"><b>${preco(Math.floor(s.ouro), Math.floor(s.ferro))}</b></div>${s.xp ? `<div class="chs"><span class="ch forte">+${s.xp} XP para todos</span></div>` : ''}${s.cartas.length ? `<p>Cartas dos Vilarejos: ${s.cartas.map(c => `${c.nome} (${R.CLASSES[c.classe].nome})`).join(', ')}.</p>` : ''}${s.vendidas ? `<p>Caravana cheia: ${s.vendidas} ${s.vendidas > 1 ? 'cartas viraram' : 'carta virou'} ${s.vendidas * R.PRECO_CARTA} de ouro.</p>` : ''}<button class="forte" data-a="comeca">Continuar</button></div>`); }
}
// nome da música e da banda, só no menu
Som.aoTocar = (nome, banda) => { const d = $('#tocando'); d.innerHTML = `<i></i><i></i><i></i><b>${nome}</b><span>${banda}</span>`; d.classList.remove('vai'); void d.offsetWidth; d.classList.add('vai'); };
addEventListener('resize', ajusta);
setTimeout(async () => { // deixa a tela de carga aparecer antes do trabalho pesado
  montaSprites(); try { await carregaArte(); } catch { /* fica o desenho por código */ } montaCenarios(); Som.liga(E.som); ajusta(); telaEstrada(); volta_(); if (salvoDaCopia) setTimeout(() => aviso('O save estava estragado. Voltamos para a última cópia boa'), 900); requestAnimationFrame(quadro); $('#carregando').classList.add('some');
  if (!E.visu.intro) { E.visu.intro = 1; E.visu.tut = 0; salva(); }
  const ver = location.hash.slice(6); HISTORIA.CENAS[ver] ? conta([ver], true) : conta(['abertura']); // #cena=fim mostra uma cena sem jogar até ela
}, 60);
ajusta();
}
