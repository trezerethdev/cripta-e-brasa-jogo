// Telas, animação e fluxo. As contas ficam em regras.js.
{
const $ = s => document.querySelector(s);
const tela = $('#tela'), palco = $('#palco');
const CALMO = matchMedia('(prefers-reduced-motion: reduce)').matches;
let W = 320, g, T = 0, moldura = { w: 320, h: ALT, u: 1, gira: false };

// ---------- estado salvo ----------
const CHAVE = 'cripta-e-brasa';
const precoCura = c => 40 * c.fora;
const inicial = (classe, ids) => ({ ...R.novaCarta(classe), skills: ids.map(id => ({ id, xp: 0 })) });
function novoEstado() {
  const c = [inicial('guerreiro', ['rasgo', 'arco', 'folego']), inicial('ladina', ['peconha', 'estocada', 'faca']), inicial('arcanista', ['fogo', 'gelo', 'raio']), inicial('curandeira', ['luz', 'clarao', 'julgamento']),
    inicial('guerreiro', ['rasgo', 'escudada', 'guarda'])]; // a 5ª carta já permite a primeira fusão
  c[4].nome = c[0].nome === 'Ulrico' ? 'Dante' : 'Ulrico';
  return { v: 1, ouro: 120, ferro: 10, cartas: c, time: c.slice(0, 4).map(x => x.id), arvore: {}, visto: Date.now(), descanso: 0, prof: 1, som: true, visu: {} };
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
if (!Number.isInteger(E.fogo) || E.fogo < 0) E.fogo = 0;
for (const k of ['treino', 'busca']) if (!Number.isFinite(E[k])) E[k] = 0;
if (!E.marcos || typeof E.marcos !== 'object') E.marcos = {};
if (!E.fases || typeof E.fases !== 'object') E.fases = {};
if (!E.arena || !Number.isFinite(E.arena.pts) || !Number.isFinite(E.arena.max)) E.arena = { pts: 0, max: 0 };
if (!Array.isArray(E.denuncias) || !E.denuncias.every(ehCodigo)) E.denuncias = []; // nomes que este jogador denunciou e não vê mais
if (!E.perfil || nameProblem(E.perfil.nome)) E.perfil = { nome: '', avatar: 'guerreiro' };
if (!R.CLASSES[E.perfil.avatar] && !R.UNICOS[E.perfil.avatar]) E.perfil.avatar = 'guerreiro';
let B = R.bonus(E.arvore, E.fogo);
const vis = c => c.vis || (c.classe ? R.skinDe(c) : c.tipo), tracoDe = c => R.TRACOS[c.traco], descanso = () => R.DESCANSO + (B.descanso || 0);
const salva = () => { try { localStorage.setItem(CHAVE, JSON.stringify(E)); } catch { /* idem */ } };
const arrumaTime = () => { E.time = R.formacao(E.time.map(carta).filter(Boolean)).map(c => c.id); };
const carta = id => E.cartas.find(c => c.id === id);
arrumaTime();
const timeApto = () => E.time.map(carta).filter(c => c && !c.fora);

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
  const time = E.time.map((id, i) => ({ c: carta(id), i })).filter(o => o.c && !o.c.fora), frente = time.length ? xEst(time[0].i) : 90;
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
      const c = carta(E.time[i]); if (!c || c.fora) continue;
      const bate = est.bate && est.bate.i === i, x = xEst(i) + (bate ? (i < 2 ? 12 : 4) : 0);
      sombra(x); pinta_(vis(c), bate ? (i < 2 ? 'ataque' : 'skill') : est.anda ? 'anda' + (Math.floor(T * 7 + i) % 4) : 'idle' + (Math.floor(T * 2 + i * .5) % 2), x);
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
  const r = R.rendaPorMin(E), fora = E.cartas.filter(c => c.fora).length;
  $('#topo').innerHTML = `${recursos()}<button class="rota-b" data-a="rotas">${img(icone(R.rotaDe(E).icone))}<span>Rota<small>${txtRenda(r)}</small></span></button><span class="meio"></span><button data-a="ajuda" aria-label="Ver o tutorial">?</button><button data-a="save">Save</button><button data-a="som" aria-label="Som">${img(icone(E.som ? 'som' : 'mudo'))}</button>`;
  diaNovo(); const prontas = missoesProntas() + R.marcosProntos(E).length;
  const podeFundir = E.cartas.length + R.BOOSTER > R.ROSTER_MAX || E.cartas.some(c => melhorPar(c) === 3); // só quando vale a pena olhar: par perfeito ou caravana cheia
  $('#base').innerHTML = `<nav class="menu"><button data-a="herois">${img(icone('espada'))}Heróis${fora ? `<i class="selo mal" style="font-style:normal">${fora}</i>` : ''}</button><button data-a="fusao">${img(icone('fogo'))}Fusão${podeFundir ? '<i class="selo" style="font-style:normal">!</i>' : ''}</button><button data-a="taverna">${img(icone('grito'))}Recrutar</button><button data-a="melhorias">${img(icone('martelo'))}Melhorias</button><button data-a="missoes">${img(icone('missao'))}Missões${prontas ? `<i class="selo" style="font-style:normal">${prontas}</i>` : ''}</button><button class="forte" data-a="mapa">Abrir mapa</button></nav>`;
  if (E.desc) janelaRetoma();
}

// ---------- mapa ----------
const grupo = { x: ROTA[0][0], y: ROTA[0][1], i: 0, indo: null };
const trancado = l => l.fechado || (l.id !== 'caravana' && !R.aberta(E, l.id));
function telaMapa() {
  modo = 'mapa'; $('#janela').hidden = true;
  $('#topo').innerHTML = `${recursos()}<span class="meio"></span>${E.prof > 1 ? `<button data-a="arena">${img(icone('escudo'))}Arena</button>` : ''}<button data-a="estrada">Voltar</button>`; $('#base').innerHTML = '';
  const ox = Math.round((W - 420) / 2);
  $('#unidades').innerHTML = LOCAIS.map(l => `<button class="nomelocal ${trancado(l) ? '' : 'forte'}" data-a="local" data-v="${l.id}" style="left:${Math.max(48, Math.min(W - 44, l.x + ox)) / 10}rem;top:${(l.y + 6) / 10}rem">${trancado(l) ? 'Trancado' : l.nome}</button>`).join('');
}
function tickMapa(dt) {
  if (grupo.indo == null) return;
  const d = ROTA[grupo.i + Math.sign(grupo.indo - grupo.i)] || ROTA[grupo.i], l = Math.hypot(d[0] - grupo.x, d[1] - grupo.y), v = dt * 60;
  if (l <= v) { [grupo.x, grupo.y] = d; grupo.i += Math.sign(grupo.indo - grupo.i); if (grupo.i === grupo.indo) { const f = grupo.fim; grupo.indo = null; f && f(); } } else { grupo.x += (d[0] - grupo.x) / l * v; grupo.y += (d[1] - grupo.y) / l * v; }
}
function vaiPara(id) {
  const l = LOCAIS.find(q => q.id === id);
  if (trancado(l)) { Som.toca('nega'); aviso(l.fechado ? `${l.nome}: ainda fechado nesta versão` : `${l.nome}: ${R.MASMORRAS[id].abre[1] > 2 ? `vença a profundidade ${R.MASMORRAS[id].abre[1] - 1}` : 'vença o chefe'} em ${R.MASMORRAS[R.MASMORRAS[id].abre[0]].nome} para abrir`); return; }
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
function janelaPreparo() {
  const m = R.MASMORRAS[onde], max = R.fundo(E, onde); prof = Math.min(prof, max);
  const fs = R.fasesDe(onde), feitas = R.vencidas(E, onde); fase = Math.min(fase ?? fs.length, proxFase(onde));
  const f = fs[fase], apto = timeApto(), risco = onde === 'cripta' && !feitas ? 0 : prof;
  janela(`<div class="cx media"><div class="cab"><h2>${m.nome}</h2>${apto.length ? selo(R.perigo(apto, B, onde, risco, 1, fase)) : ''}<button data-a="fecha">Fechar</button></div>
    ${fs.length > 1 ? `<div class="fases">${fs.map((q, i) => `<button data-a="fase" data-v="${i}" class="${i === fase ? 'sel' : ''} ${i < feitas ? 'ok' : ''} ${q.tipo}" ${i > feitas ? 'disabled' : ''} aria-label="Fase ${i + 1}: ${q.nome}">${img(rostoFase(onde, q))}<b>${i + 1}</b></button>`).join('<i></i>')}</div><p class="obj"><b>${f.nome}</b> ${objetivo(f)[1]}<span class="chs">${f.premio ? fase < feitas ? '' : premioFase(f.premio) : onde !== 'cripta' ? chip(['perola', 'estrela', 'brasa'].find(k => m[k]), prof === max ? '+2' : '+1', 'forte') : chip('carta', `+${B.relicario ? 2 : 1}`, 'forte') + (prof === max ? chip('badalo', '+1', 'forte') : '')}</span></p>` : `<p>${m.intro}</p>`}
    <div class="time">${[3, 2, 1, 0].map(i => { const c = carta(E.time[i]); return c ? `<button class="${c.fora ? 'fora' : ''}" data-a="herois" data-v="${c.id}" aria-label="Ver ou trocar ${c.nome}">${img(retrato(vis(c)))}${c.nome}<br>${c.fora || c.descansado ? `<em class="${c.fora ? '' : 'ok'}">${c.fora ? c.motivo : 'Descansado'}</em>` : `Nível ${c.nivel}`}</button>` : '<button data-a="herois" data-v="1" aria-label="Escolher um herói"><i class="vaga">+</i>Vazio</button>'; }).join('')}</div>
    <div class="centro">${fs.length > 1 && max < 2 ? '' : `<button data-a="prof" data-v="-1" ${prof <= 1 ? 'disabled' : ''} aria-label="Menos profundo">–</button><b>Profundidade ${prof}</b><button data-a="prof" data-v="1" ${prof >= max ? 'disabled' : ''} aria-label="Mais profundo">+</button>`}<button data-a="herois" data-v="1">Trocar time</button><button class="forte" data-a="entra" ${apto.length ? '' : 'disabled'}>Entrar com ${apto.length}</button></div>
    ${fs.length > 1 ? '' : `<p class="premio">${m.perola ? `${img(icone('perola'))} Vencer rende uma pérola: +${R.XP_PEROLA} de XP para uma habilidade` : m.brasa ? `${img(icone('brasa'))} Vencer rende uma brasa real: aumenta um atributo de um herói para sempre` : m.estrela ? `${img(icone('estrela'))} Vencer rende um fragmento de estrela: troca uma habilidade por outra` : `${img(icone('badalo'))} Vencer rende uma carta, e um badalo na profundidade mais funda`}</p>`}</div>`);
}

// ---------- janelas de gestão ----------
function janela(html) { const j = $('#janela'); j.innerHTML = html; j.hidden = false; }
let aberta = null, sel = null, sel2 = null, picks = [], tracoFica = null, entra = null, subiu = []; // entra: habilidade que vai trocar de lugar com uma das que ficam; subiu: o que a última fusão melhorou
const rolagem = (fn, todas) => { const y = [...document.querySelectorAll('#janela .rola')].map(r => r.scrollTop); fn(); [...document.querySelectorAll('#janela .rola')].forEach((r, i) => { if (!i || todas) r.scrollTop = y[i] || 0; }); };
// peça pequena de herói, igual em todas as telas: retrato, raridade na borda, nível e ferida. O resto fica no detalhe
const UP = '<em class="up"></em>'; // seta verde: isto sobe de nível
const falaPeca = c => [c.nome, R.CLASSES[c.classe].nome, `nível ${c.nivel}`, c.rar ? R.RARIDADES[c.rar].nome : '', E.time.includes(c.id) ? 'no time' : '', c.fora ? c.motivo : c.descansado ? 'descansado' : ''].filter(Boolean).join(', ');
function htmlPeca(c, cls = '', acao = 'sel', up = false, resto = '') {
  return `<button class="peca rar${c.rar || 0} ${c.fora ? 'fora' : ''} ${cls}" data-a="${acao}" data-v="${c.id}" aria-label="${falaPeca(c)}" ${cls.includes('nao') ? 'disabled' : ''}><span class="cara">${img(retrato(vis(c)))}<u>${c.nivel}${up ? UP : ''}</u>${c.fora ? `<i>${img(icone('sangue'))}${c.fora}</i>` : c.descansado ? `<i class="bom">${img(icone('fogo'))}</i>` : ''}</span>${resto}</button>`;
}
const ordenadas = () => [...E.cartas].sort((a, b) => (E.time.includes(b.id) - E.time.includes(a.id)) || a.classe.localeCompare(b.classe) || b.nivel - a.nivel);
function barraXp(xp, antes = xp) {
  const n = R.nivelSkill(xp), a = R.XP_SKILL[n - 1], z = R.XP_SKILL[n] ?? a + 1, pc = v => Math.max(0, Math.min(100, (v - a) / (z - a) * 100)), cheio = n >= R.XP_SKILL.length;
  return `<small class="xp">${cheio ? 'Nível máximo' : `XP ${xp - a}/${z - a}${xp > antes ? ` (+${xp - antes})` : ''}`}</small><div class="barra">${cheio ? '<i style="width:100%"></i>' : `<i style="width:${pc(antes)}%"></i><i class="mais" style="width:${pc(xp) - pc(antes)}%"></i>`}</div>`;
}
const chip = (ic, txt, cls = '') => `<span class="ch ${cls}">${img(icone(ic))}${txt}</span>`; // ícone com valor curto, no lugar de frase
const risco2 = (antes, depois) => `<s>${antes}</s>${depois}`;
const pontos = s => `<span class="pts">${s.em ? [1, 2, 3, 4].map(p => `<i class="${s.em.includes(p) ? 'e' : ''}"></i>`).join('') : ''}</span>`;
const htmlHab = (s, tag = 'div', attrs = '', xp, antes) => { const nv = R.nivelSkill(xp ?? s.xp), k = { ...R.S[s.id], nv, forca: s.forca }; return `<${tag} class="hab ${attrs.includes('true') ? 'on' : ''}" ${attrs}>${img(icone(k.icone))}<div><div class="linha"><b>${k.nome} ${antes != null && R.nivelSkill(antes) < nv ? `${R.nivelSkill(antes)} → ` : ''}${nv}</b>${pontos(k)}</div><span>${R.descreve(k)}</span>${xp != null ? barraXp(xp, antes) : ''}</div></${tag}>`; };

const htmlTraco = c => `<p class="traco">${img(icone(tracoDe(c).icone))}<b>${tracoDe(c).nome}</b> ${tracoDe(c).txt}</p>`;
const htmlFrase = c => (c.unico ? `<p class="frase">“${HISTORIA.FRASES[c.unico]}”</p>` : '');
const PC = ['defesa', 'critico', 'esquiva', 'resist', 'precisao']; // atributos em porcentagem
let hab = null, quemSai = false, doPreparo = false; // habilidade aberta no detalhe; quemSai: time cheio, esperando tocar em quem dá a vaga; Heróis aberto a partir do preparo
const botaoHab = (id, nv, acao, cls = '', extra = '', pre = '') => `<button class="bh ${cls}" data-a="${acao}" data-v="${id}" aria-pressed="${cls.includes('on')}" aria-label="${R.S[id].nome}, nível ${String(nv).replace('Nv ', '').replace('→', ' para ')}">${img(icone(R.S[id].icone))}<b>${pre}${nv}</b>${extra}</button>`;
function janelaHerois() {
  aberta = janelaHerois; const c = carta(sel) || carta(E.time.find(Boolean)) || E.cartas[0]; sel = c.id;
  const a = R.atributos(c, B), p = E.time.includes(c.id), reliquias = R.RELIQUIAS.filter(k => E[k]), v = k => `${Math.round(a[k])}${PC.includes(k) ? '%' : ''}`;
  if (!c.skills.some(s => s.id === hab)) hab = c.skills[0].id;
  const s = c.skills.find(x => x.id === hab), trata = c.fora ? `<button data-a="cura" ${E.ouro < precoCura(c) ? 'disabled' : ''}>Tratar ${preco(precoCura(c))}</button>` : '';
  if (p || E.time.length < 4) quemSai = false;
  const doTime = [3, 2, 1, 0].map(i => { const q = carta(E.time[i]); return q ? htmlPeca(q, `${q.id === c.id ? 'sel' : ''} ${quemSai ? 'pede' : ''}`, quemSai ? 'poe' : 'sel', false, `<b>${q.nome}</b>`) : '<i class="vaga">+</i>'; }).join('');
  const lista = k => k.map(([n, x]) => `<div>${n}<b>${x}</b></div>`).join(''), QUATRO = ['vida', 'dano', 'defesa', 'veloc'];
  janela(`<div class="cx cheia"><div class="cab"><h2>Heróis</h2><span>${E.cartas.length}/${R.ROSTER_MAX}</span>${reliquias.length ? `<button class="reliq" data-a="reliquias" aria-label="Trocar relíquias">${reliquias.map(k => img(icone(RELIQ[k][0]), RELIQ[k][1]) + E[k]).join('')}</button>` : ''}${c.fora ? recursos() : ''}<button data-a="fecha">${doPreparo ? 'Voltar' : 'Fechar'}</button></div>
    <div class="herois"><div class="esq"><div class="banca ${quemSai ? 'pede' : ''}"><div class="faixa-t">${img(icone('bandeira'))}<b>${quemSai ? 'Quem sai?' : 'Time'}</b></div>${doTime}</div><div class="rola pecas ${quemSai ? 'apaga' : ''}">${ordenadas().filter(q => !E.time.includes(q.id)).map(q => htmlPeca(q, q.id === c.id ? 'sel' : '')).join('')}</div></div>
    <div class="det"><div class="topo-h" style="--k:${R.CLASSES[c.classe].cor}"><div class="linha"><h3 class="rar${c.rar || 0}">${c.nome}</h3><span>Nv ${c.nivel}</span></div><div class="linha"><small>${R.CLASSES[c.classe].nome}${c.rar ? ` <em class="rar${c.rar}">${R.RARIDADES[c.rar].nome}</em>` : ''}</small><span class="ch">${tracoDe(c).etq}</span></div></div>
    ${c.fora ? `<div class="ferida"><span class="ch ruim">${img(icone('sangue'), c.motivo)}${c.fora} ${c.fora > 1 ? 'descidas' : 'descida'} ou ${c.fora * R.MIN_DESCANSO} min</span>${trata}</div>` : ''}<div class="chs quatro">${[['cura', 'vida'], ['espada', 'dano'], ['escudo', 'defesa'], ['bota', 'veloc']].map(([ic, k]) => `<span class="ch">${img(icone(ic), R.ATRIBUTOS[k])}${v(k)}</span>`).join('')}</div>
    <div class="rola"><div class="tres">${c.skills.map(k => botaoHab(k.id, R.nivelSkill(k.xp), 'abre', k.id === hab ? 'on' : '', '', 'Nv ')).join('')}</div>${htmlHab({ ...s, forca: R.forcaCura(c, B) }, 'div', '', s.xp)}
    ${E.perolas && R.nivelSkill(s.xp) < R.XP_SKILL.length ? `<button data-a="perola" data-v="${s.id}" aria-label="Usar pérola: +${R.XP_PEROLA} de XP">${chip('perola', `−1 → +${R.XP_PEROLA} XP`)}</button>` : ''}${E.estrelas && R.trocasDe(c, s.id).length ? `<button data-a="troca" data-v="${s.id}" aria-label="Trocar por outra habilidade">${chip('estrela', '−1 → Trocar habilidade')}</button>` : ''}
    ${c.nivel < R.NIVEL_MAX ? `<div><small class="xp">XP do herói ${c.xp}/${R.xpNivel(c.nivel)}</small><div class="barra"><i style="width:${c.xp / R.xpNivel(c.nivel) * 100}%"></i></div></div>` : ''}
    <div class="attrs">${lista(Object.entries(R.ATRIBUTOS).filter(([k]) => !QUATRO.includes(k)).map(([k, n]) => [k === 'ameaca' ? 'Atrai golpes' : n, v(k)]))}</div>${tracoDe(c).bon ? '' : htmlTraco(c)}${htmlFrase(c)}
    ${E.brasas && R.temperas(c) < R.TEMPERA_MAX ? `<button data-a="tempera">${img(icone('brasa'))}Temperar ${R.temperas(c)}/${R.TEMPERA_MAX}</button>` : R.temperas(c) ? chip('brasa', `Têmpera ${R.temperas(c)}/${R.TEMPERA_MAX}`) : ''}</div>
    <div class="pe">${p ? `<button data-a="tira" ${E.time.length > 1 ? '' : 'disabled'}>Tirar do time</button>` : quemSai ? '<button data-a="ficaTime">Cancelar</button>' : '<button class="forte" data-a="poe">Colocar no time</button>'}</div></div></div></div>`);
}
function janelaTempera() {
  const c = carta(sel), a = R.atributos(c, B), pc = k => (['defesa', 'critico', 'esquiva', 'resist', 'precisao'].includes(k) ? '%' : '');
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
function janelaSave() {
  aberta = janelaSave; salva();
  janela(`<div class="cx media"><div class="cab"><h2>Seu save</h2><button data-a="fecha">Fechar</button></div><p>O progresso fica neste aparelho. Copie o código e guarde em outro lugar, como uma conversa com você mesmo.</p><textarea id="codigo" rows="4" spellcheck="false" aria-label="Código do save">${btoa(unescape(encodeURIComponent(JSON.stringify(E))))}</textarea><div class="centro"><button data-a="copiaSave">Copiar código</button><button data-a="carregaSave">Carregar o código da caixa</button></div><p id="avisoSave">Para recuperar, cole um código na caixa e toque em Carregar.</p></div>`);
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
  const n = b ? R.funde(a, b, picks, B.mestre, tracoFica) : a, op = b ? R.opcoesFusao(a, b, B.mestre) : [], saem = op.filter(o => !picks.includes(o.id)), un = a.unico && R.UNICOS[a.unico].skill;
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
function janelaBooster() {
  const { l, v } = pacoteAberto, todas = v.every(Boolean);
  janela(`<div class="cx cheia"><div class="cab"><h2>${todas ? 'Novos heróis' : 'Toque para virar'}</h2>${todas ? recursos() : ''}${todas ? `${botaoBooster('Abrir outro')}<button data-a="taverna">Guardar</button>` : '<button data-a="vira" data-v="t">Virar todas</button>'}</div>
    <div class="oferta abre">${l.map((c, i) => v[i] ? `<div class="rar${c.rar} ${v[i] === 2 ? 'nova' : ''}" style="--k:${R.CLASSES[c.classe].cor}"><div class="t">${img(retrato(vis(c)))}<div><em>${R.RARIDADES[c.rar].nome}</em><h3>${c.nome}</h3>${c.unico ? R.UNICOS[c.unico].titulo : R.CLASSES[c.classe].nome}<br>Nível ${c.nivel}</div></div><div class="rola" style="flex:1">${htmlFrase(c)}${htmlTraco(c)}${c.skills.map(s => htmlHab(s)).join('')}</div></div>` : `<button class="verso" data-a="vira" data-v="${i}" aria-label="Virar a carta ${i + 1}"><img src="${arteBooster(1)}" alt=""></button>`).join('')}</div></div>`);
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
function topoCripta() {
  const r = exp.arena;
  $('#topo').innerHTML = `${r ? `<div class="rival">${img(retrato(r.avatar))}<div>${r.nome}${chip('fogo', luta ? luta.rival.chama : '')}</div></div>` : `<div class="rota" aria-label="Sala ${exp.i + 1} de ${exp.passos.length}">${exp.passos.map((p, i) => `<i class="${i < exp.i ? 'ok' : i === exp.i ? 'ja' : ''} ${['chefe', 'elite', 'item'].includes(p.t) ? p.t : ''}"></i>`).join('')}${itens()}</div>`}<div class="meio">${luta ? `<div class="fila">${[luta.atual, ...luta.fila].filter(Boolean).slice(0, W < 350 ? 5 : 7).map(u => `<i class="${u.lado}">${img(retrato(vis(u)), u.nome)}</i>`).join('')}</div>` : ''}</div>
    <button data-a="rapido" class="${rapido ? 'on' : ''}">${rapido ? '2x' : '1x'}</button>${luta ? `<button data-a="auto" class="${auto ? 'on' : ''}">Auto</button>` : ''}<button data-a="som" aria-label="Som">${img(icone(E.som ? 'som' : 'mudo'))}</button><button data-a="recuar">Recuar</button><div class="chama"></div>`;
  mostraChama();
}
// medidor da chama, com os dois gastos quando é a vez do jogador
// gasto que piora a luz pede um segundo toque: o primeiro (arma) só mostra como vai ficar
let arma = null;
const confirmaChama = o => { if (arma === o || R.luz(exp.chama) === R.luz(exp.chama - R.CHAMA[o])) { arma = null; return true; } arma = o; mostraChama(); return false; };
function mostraChama() {
  const e = $('#topo .chama'); if (!e) return;
  if (!vez) arma = null;
  const n = exp.chama, l = R.luz(n), k = R.LUZ.indexOf(l), K = R.CHAMA, fica = arma ? n - K[arma] : n, ve = R.LUZ.indexOf(R.luz(fica)), caido = luta && luta.caidos[luta.caidos.length - 1];
  e.className = `chama l${k}`;
  const zona = v => R.LUZ.indexOf(R.luz(v)), efeito = q => chip('caveira', `+${Math.round((R.LUZ[q].perigo - 1) * 100)}%`) + (exp.arena ? '' : chip('ouro', `+${Math.round((R.LUZ[q].saque - 1) * 100)}%`));
  const botao = (a, txt, on, pode) => `<button data-a="${a}" class="${on || arma === a ? 'on' : ''}" ${pode ? '' : 'disabled'}>${arma === a ? 'Confirmar' : txt}</button>`;
  e.innerHTML = `<div aria-label="Chama ${n} de ${K.max}">${img(icone('fogo'))}<span>${Array.from({ length: K.max }, (_, i) => `<i class="z${zona(i + 1)} ${i < n ? 'on' : ''} ${i < n && i >= fica ? 'gasta' : ''}"></i>`).join('')}</span><b>${arma ? risco2(n, fica) : n}</b></div>
    <small class="${ve ? '' : 'prox'}" aria-label="${ve ? '' : `Com ${R.LUZ[0].min - 1} de chama ou menos: `}inimigos mais fortes e saque maior">${ve ? '' : `<span>até ${R.LUZ[0].min - 1}</span>`}${efeito(ve || 1)}</small>${vez ? `<div>${botao('inflama', vez.u.brasa ? 'Inflamado' : `Inflamar ${K.inflama}`, vez.u.brasa, R.podeInflamar(luta, vez.u))}${caido ? botao('levanta', `Levantar ${caido.nome} ${K.levanta}`, 0, R.podeLevantar(luta)) : ''}</div>` : ''}`;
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
  const { onde, prof, fase, i, vida, ouro, ferro, xp, bonus, passos, chama, andar, premios } = exp;
  E.desc = { onde, prof, fase, i, cs: exp.cs.map(c => c.id), vida: { ...vida }, caiu: [...exp.caiu], ouro, ferro, xp, bonus, passos, chama, andar, premios }; salva();
}
function abreDescida(d) {
  const cs = d.cs.map(carta).filter(Boolean); onde = d.onde; prof = d.prof; fase = R.fasesDe(onde)[d.fase] ? d.fase : R.fasesDe(onde).length - 1; // descida de antes das fases: era a do chefe
  return { passos: R.MASMORRAS[d.onde].passos, chama: R.CHAMA.max, andar: 0, premios: semPremios(), ...d, fase, m: R.MASMORRAS[d.onde], cs, cam: d.i ? PARADA(d.i - 1) : 0, vida: { ...d.vida }, caiu: new Set(d.caiu), bonus: [].concat(d.bonus || []), prop: null, anda: false, ritmo: cs.map((c, i) => ({ c, i })) };
}
function janelaRetoma() {
  const d = E.desc, m = R.MASMORRAS[d.onde];
  janela(`<div class="cx" style="width:22rem"><h2 style="margin:0;font:400 1.7rem/1 'Jacquard 24',serif">O grupo espera você</h2><p>${m.nome}, ${R.fasesDe(d.onde).length > 1 && R.fasesDe(d.onde)[d.fase]?.nome || `profundidade ${d.prof}`}</p><div class="chs"><span class="ch">Sala ${d.i + 1}/${d.passos?.length || 7}</span>${preco(d.ouro, d.ferro)}</div><div class="centro"><button data-a="largaDescida">Voltar com metade</button><button class="forte" data-a="retoma">Continuar a descida</button></div></div>`);
}
async function abreCena(onde) {
  Som.musica(onde); Som.prepara([...timeApto().map(c => c.classe), R.MASMORRAS[onde].passos.at(-1).grupo[0]]); /* vozes baixadas antes da primeira fala */ sino(); modo = 'cripta'; $('#tocando').classList.remove('vai'); aberta = null; $('#janela').hidden = true; $('#unidades').innerHTML = ''; $('#base').innerHTML = '';
  salas = montadas[onde];
  if (!salas) { $('#carregando').classList.remove('some'); await new Promise(r => setTimeout(r, 560)); salas = montadas[onde] = montaSalas(onde); $('#carregando').classList.add('some'); }
}
async function expedicao(volta) {
  await abreCena(onde);
  const cs = timeApto();
  exp = volta ? abreDescida(volta) : { m: R.MASMORRAS[onde], fase: fase ??= proxFase(onde), passos: R.sorteiaDescida(onde, fase), chama: R.CHAMA.max, andar: 0, premios: semPremios(), onde, cs, prof, i: 0, cam: 0, vida: Object.fromEntries(cs.map(c => [c.id, R.atributos(c, B).vida])), caiu: new Set(), ouro: 0, ferro: 0, xp: 0, bonus: [], prop: null, anda: false, ritmo: cs.map((c, i) => ({ c, i })) };
  topoCripta(); faixa_(ehChefe() ? exp.m.nome : R.fasesDe(onde)[exp.fase].nome, ehChefe() ? `Profundidade ${prof}` : objetivo(R.fasesDe(onde)[exp.fase])[1]);
  let res = 'vitoria';
  try {
    do {
      for (; exp.i < exp.passos.length; exp.i++) {
        guardaDescida();
        const p = exp.passos[exp.i]; topoCripta(); exp.prop = p.t === 'evento' ? p.id : p.t === 'fogueira' ? 'fogueira' : p.t === 'item' && !p.pego ? 'item' : null; exp.cl = p.cl;
        if (exp.i) mudaChama(-1);
        if (exp.i && talvez(.35)) { const c = um(cs); diz(c, 'anda', xAnda(c)); }
        await caminha(PARADA(exp.i));
        if (p.t === 'item' && await pegaItem(p)) continue;
        if (p.grupo) { if (!await combate(p)) { res = 'derrota'; break; } if (p.t === 'item') achou(p); } else await evento(p);
      }
    } while (res === 'vitoria' && await desceMais());
  } catch (e) { if (e !== ABORTA) throw e; res = 'recuo'; }
  fimExpedicao(res);
}
const vidaTime = () => Math.round(exp.cs.reduce((s, c) => s + exp.vida[c.id] / R.atributos(c, B).vida, 0) / exp.cs.length * 100);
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
  const K = R.CHAMA, mais = Math.round((exp.andar + 1) * K.andarSaque * 100), risco = R.perigo(exp.cs, B, onde, exp.prof + 1, Math.min(1, vidaTime() / 100 + K.andarCura));
  $('#topo').innerHTML = '';
  const v = await escolha(`<div class="cx" style="width:25rem"><h2 style="margin:0;font:400 1.6rem/1 'Jacquard 24',serif">O caminho continua</h2>${estadoTime()}<div class="ops col"><button data-a="op" data-v="volta"><b>Voltar com tudo</b><span class="chs">${preco(exp.ouro, exp.ferro)}</span></button><button data-a="op" data-v="desce"><b>Descer à profundidade ${exp.prof + 1} ${selo(risco)}</b><span class="chs"><span class="ch forte">Saque +${mais}%</span>${chip('cura', `+${K.andarCura * 100}%`)}${chip('fogo', `+${K.andarChama}`)}<span class="ch ruim">Se cair: ${preco(risco2(exp.ouro, Math.round(exp.ouro / 2)))}</span></span></button></div></div>`);
  if (v !== 'desce') return false;
  premiaFase(); exp.prof++; prof = exp.prof; exp.andar++; exp.i = 0; exp.cam = 0; exp.passos = R.sorteiaDescida(onde, exp.fase);
  for (const c of exp.cs) { const m = R.atributos(c, B).vida; exp.vida[c.id] = Math.min(m, exp.vida[c.id] + Math.round(m * K.andarCura)); }
  exp.chama = Math.min(K.max, exp.chama + K.andarChama); sino(); faixa_(exp.m.nome, `Profundidade ${exp.prof}`);
  return true;
}
function caminha(ate) {
  const de = exp.cam, dur = Math.min(4200, (ate - de) * 8.5), t0 = T; exp.anda = true; exp.xProp = null;
  return new Promise((ok, nao) => { exp.passo = () => { if (exp.recua) { exp.passo = null; nao(ABORTA); return; } const k = Math.min(1, (T - t0) * 1000 * (rapido ? 2 : 1) / dur); exp.cam = de + (ate - de) * k; exp.ate = ate; if (k >= 1) { exp.passo = null; exp.anda = false; ok(); } }; });
}
const escolha = html => new Promise((ok, nao) => { janela(html); exp.escolhe = v => { exp.escolhe = null; $('#janela').hidden = true; exp.recua ? nao(ABORTA) : ok(v); }; });
const fatorSaque = () => exp.m.saque * R.forca(exp.prof) * (1 + (B.saque || 0) / 100) * R.luz(exp.chama).saque * (1 + R.CHAMA.andarSaque * exp.andar);
async function evento(p) {
  const cx = (t, txt, ops) => escolha(`<div class="cx evento ${ops.length > 3 ? 'larga' : ''}"><h2 style="margin:0;font:400 1.6rem/1 'Jacquard 24',serif">${t}</h2><p>${txt}</p>${estadoTime()}<div class="ops ${ops.length > 3 ? 'duas' : ''}">${ops.map(([v, n, s, off]) => `<button data-a="op" data-v="${v}" ${off ? 'disabled' : ''}><b>${n}</b><small>${s}</small></button>`).join('')}</div></div>`);
  const cura = f => { for (const c of exp.cs) { const m = R.atributos(c, B).vida, v = Math.min(m - exp.vida[c.id], Math.round(m * f)); exp.vida[c.id] += v; numero(xAnda(c), 66, `+${v}`, '#8ccf5a'); } Som.toca('luz'); };
  const ganha = (o, f) => { const m = fatorSaque(); o = Math.round(o * m); f = Math.round(f * m); exp.ouro += o; exp.ferro += f; numero(W * .68, 70, `+${o} ouro`, '#ffd35a'); if (f) numero(W * .68, 84, `+${f} ferro`, '#c8d0e0'); Som.toca('moeda'); };
  const machuca = f => { for (const c of exp.cs) { const d = Math.min(exp.vida[c.id] - 1, Math.round(R.atributos(c).vida * f)); exp.vida[c.id] -= d; numero(xAnda(c), 66, `-${d}`, '#ff6a5a'); } Som.toca('trevas'); };
  // todo risco é cara ou coroa; o seguro é só um pouco de chama
  const risco = bom => `50%: ${bom}. Ou −15% de vida`, lenha = n => ['fogo', n, '+2 de chama, sem risco'];
  const arrisca = (bom, ruim) => { if (R.chance(50)) bom(); else { machuca(.15); aviso(ruim); } };
  if (p.t === 'fogueira') {
    const cac = exp.cs.find(c => c.classe === 'cacador');
    const v = await cx('Fogueira', ({ pantano: 'Uma ilhota firme, com lenha quase seca.', torre: 'Um patamar vazio. As cadeiras quebradas queimam bem.', fornalha: 'Aqui nem precisa de lenha, basta chegar perto da parede.' }[exp.onde] ?? 'Um canto seco, longe do vento.') + ' Dá tempo de uma coisa só.', [['a', 'Descansar', `Cura ${45 + (B.fogueira || 0)}% da vida de todos`], ['b', 'Afiar as armas', `+${R.afia(exp.cs)} de dano até o fim da descida, cura 25%`], ['d', 'Alimentar a chama', `+${R.CHAMA.fogueira} de chama, cura 10%`], ...(cac ? [['c', `${cac.nome} traz o jantar`, 'Caçador: cura 30% e +3 de velocidade na próxima luta']] : [])]);
    if (v === 'a') cura(.45 + (B.fogueira || 0) / 100); else if (v === 'c') { cura(.3); exp.bonus.push({ stat: 'veloc', v: 3 }); } else if (v === 'd') { cura(.1); mudaChama(R.CHAMA.fogueira); } else { cura(.25); exp.bonus.push({ stat: 'dano', v: R.afia(exp.cs), fica: 1 }); }
  } else if (p.id === 'altar') {
    const v = await cx('Altar do sineiro', 'A tigela pede alguma coisa em troca.', [['a', 'Oferecer 40 de ouro', 'Cura 30% e +15% de defesa na próxima luta', E.ouro + exp.ouro < 40], ['b', 'Saquear as velas', risco('muito ferro')], lenha('Acender a tocha nas velas')]);
    if (v === 'a') { const d = Math.min(40, exp.ouro); exp.ouro -= d; E.ouro -= 40 - d; cura(.3); exp.bonus.push({ stat: 'defesa', v: 15 }); } else if (v === 'b') arrisca(() => ganha(0, 26), 'A cera quente cai em todo mundo'); else mudaChama(2);
  } else if (p.id === 'perdido') {
    const cheio = E.cartas.length >= R.ROSTER_MAX, K = 3, nome = R.CLASSES[p.cl].nome;
    const v = await cx('Alguém no escuro', `A tocha de alguém da classe ${nome} está quase no fim.`, [['a', 'Dividir a chama', cheio ? 'A caravana está cheia' : `Gasta ${K} de chama: entra para a caravana`, cheio || exp.chama < K], ['b', 'Seguir os rastros', risco('ouro e ferro')], lenha('Juntar as tochas')]);
    if (v === 'a') { const c = R.novaCarta(p.cl); mudaChama(-K); E.cartas.push(c); exp.premios.cartas.push(c.id); exp.prop = null; exp.i++; guardaDescida(); exp.i--; Som.toca('luz'); aviso(`${c.nome} (${nome}) vai esperar na caravana`); } else if (v === 'b') arrisca(() => ganha(80, 10), 'Os rastros levavam a uma armadilha'); else mudaChama(2);
  } else if (p.id === 'braseiro') {
    const v = await cx('Braseiro frio', 'Alguém descansou aqui, há muito tempo.', [['a', 'Acender e sentar em volta', 'Gasta 2 de chama: cura 35% de todos', exp.chama < 2], ['b', 'Revirar as cinzas', risco('+5 de chama')], ['c', 'Arrancar as grades', risco('muito ferro')]]);
    if (v === 'a') { mudaChama(-2); cura(.35); } else if (v === 'b') arrisca(() => mudaChama(5), 'Ainda havia brasa viva embaixo'); else arrisca(() => ganha(0, 24), 'O braseiro tomba em cima do grupo');
  } else {
    const bonus = (stat, v) => () => { exp.bonus.push({ stat, v }); Som.toca('luz'); numero(W * .4, 60, `+${v} ${R.ATRIBUTOS[stat]}`, '#7ec8ff'); };
    // [título, texto, riscos: [botão, prêmio, o que faz, aviso se der errado], botão da chama]
    const [t, txt, rs, fogo] = {
      sarcofago: ['Sarcófago lacrado', 'A tampa está riscada por dentro.', [['Abrir à força', 'ouro e ferro', () => ganha(90, 12), 'Lâminas saltam da tampa']], 'Fazer lenha da tampa'],
      canoa: ['Canoa encalhada', 'Há um baú no fundo alagado, e a água lá dentro se mexe sozinha.', [['Mergulhar o braço', 'ouro e ferro', () => ganha(90, 12), 'Sanguessugas sobem pelos braços de todo mundo']], 'Fazer lenha da canoa'],
      bau: ['Baú com dentes?', 'A tranca está molhada. Ele não devia estar respirando.', [['Abrir mesmo assim', 'ouro e ferro', () => ganha(90, 12), 'Era um baú com dentes']], 'Pôr fogo nele'],
      cadinho: ['Cadinho de ouro', 'Coroas antigas derretem devagar lá dentro.', [['Pescar uma coroa', 'muito ouro', () => ganha(130, 0), 'O ouro derretido respinga em todo mundo']], 'Acender a tocha nele'],
      luneta: ['Luneta apontada', 'A lente aponta para a próxima sala.', [['Olhar pela lente', '+20% de crítico na próxima luta', bonus('critico', 20), 'Alguma coisa olhou de volta'], ['Desmontar a luneta', 'ouro e ferro', () => ganha(60, 12), 'Uma mola escapa e chicoteia o grupo']], 'Queimar o tripé'],
      relogio: ['Relógio parado', 'O pêndulo treme, como se quisesse voltar.', [['Girar os ponteiros para trás', 'cura 50% de todos', () => cura(.5), 'Vocês envelhecem um mês em um segundo']], 'Queimar a caixa do relógio'],
      bigorna: ['Bigorna do Rei', 'O ferro em cima dela ainda está vermelho.', [['Temperar as armas no fogo', '+5 de dano na próxima luta', bonus('dano', 5), 'O ferro estoura em estilhaços'], ['Arrastar os lingotes', 'muito ferro', () => ganha(0, 24), 'Os lingotes ainda estavam em brasa']], 'Acender a tocha no ferro'],
      cogumelos: ['Roda de cogumelos', 'Os azuis brilham. Os vermelhos parecem observar.', [['Comer um punhado', 'cura 50% de todos', () => cura(.5), 'Eram os vermelhos']], 'Queimar os secos'],
    }[p.id];
    const v = await cx(t, txt, [...rs.map(([n, bom], i) => [i, n, risco(bom)]), lenha(fogo)]);
    if (v === 'fogo') mudaChama(2); else arrisca(rs[v][2], rs[v][3]);
  }
  await espera(1100);
}
const xAnda = c => { const i = exp.cs.indexOf(c); return 30 + (exp.cs.length - 1 - i) * 36; };

// ---------- combate ----------
const primeira = () => exp.onde === 'cripta' && !R.vencidas(E, 'cripta'); // até a primeira vitória: inimigos mais fracos e ninguém se fere
async function combate(p) {
  const us = exp.cs.map(c => R.uniHeroi(c, B, exp.vida[c.id])), dific = primeira() ? 0 : exp.prof;
  for (const { stat, v } of exp.bonus) for (const u of us) u.st.push({ t: 'buff', stat, v, n: 99 });
  exp.bonus = exp.bonus.filter(b => b.fica);
  luta = R.novaBatalha([...us], p.grupo.map(t => R.uniInimigo(t, dific)), ['luta', 'item'].includes(p.t) && { tipo: R.sorteia(p.grupo), prof: dific }, exp.chama);
  cena = { us: [...us, ...luta.i], fx: [], treme: 0 };
  if (p.t === 'chefe') { autoVolta = auto; auto = false; } else if (autoVolta) { auto = true; autoVolta = false; } // o Auto para no chefe e volta na luta comum
  us.forEach((u, i) => { u.x = xAnda(exp.cs[i]); u.vv = u.vida; u.pose = null; }); luta.i.forEach((u, i) => { u.x = W + 40 + i * 34; u.vv = u.vida; });
  topoCripta(); painel(null);
  Som.musica(p.t === 'chefe' ? 'chefe' : 'luta');
  if (p.t === 'chefe') { sino(); faixa_(...exp.m.chefe); if (autoVolta) aviso('O Auto parou no chefe. Ligue de novo se quiser'); await espera(1500); const c = luta.i.find(x => FALAS[x.tipo]?.luta); if (c) { diz(c, 'luta'); await espera(3200); } } else if (p.t === 'elite') { sino(); faixa_(luta.i.find(x => x.elite).nome, 'Elite'); await espera(1500); if (talvez(.6)) diz(um(us), 'luta'); } else { faixa_(p.t === 'item' ? 'Tem gente guardando' : 'Uma emboscada'); Som.toca('emboscada'); await espera(1000); if (talvez(.6)) diz(um(us), 'luta'); }
  if (!E.visu.luta) { E.visu.luta = 1; salva(); if (!comTutorial()) aviso('Toque numa habilidade e depois no alvo marcado'); }
  const res = await luta_();
  luta.atual = null; $('#unidades').innerHTML = ''; $('#base').innerHTML = '';
  for (const u of us) { if (u.vida <= 0) exp.caiu.add(u.id); exp.vida[u.id] = Math.min(u.max, Math.max(u.vida, Math.round(u.max * .3)) + Math.round(u.max * (B.curativo || 0) / 100)); }
  if (res === 'derrota') { exp.noAuto = auto; Som.toca('derrota'); await espera(900); luta = null; return false; }
  const f = R.forca(exp.prof), sq = fatorSaque(), chefe = p.t === 'chefe', k = R.SAQUE[p.t] || R.SAQUE.luta, o = Math.round(k.ouro * sq), fe = Math.round(k.ferro * sq);
  exp.ouro += o; exp.ferro += fe; exp.xp += Math.round(k.xp * f * exp.m.saque);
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
// inflama o herói da vez ou levanta o último que caiu
async function gastaChama(o, u) {
  const antes = R.luz(luta.chama); if (o && u.lado === 'h' && exp.escolhas) exp.escolhas.push(o);
  if (o === 'inflama' && R.inflama(luta, u)) { cena.fx.push({ t: 'fogo', x: u.x, t0: T }); numero(u.x, 56, 'Inflamado', '#f2a23a', 'peq'); Som.toca('fogo'); }
  else if (o === 'levanta') {
    const x = R.levanta(luta, u.lado); if (!x) return;
    x.caiu = 0; x.nasce = T; x.pose = null; x.vv = x.vida; if (!cena.us.includes(x)) cena.us.push(x); cena.fx.push({ t: 'luz', x: x.x, t0: T }); numero(x.x, 56, 'De pé!', '#f2a23a', 'peq'); Som.toca('luz');
  } else return;
  exp.chama = luta.chama; if (luta.rival) topoCripta(); else mostraChama(); avisaLuz(antes);
  if (auto || u.lado === 'i') await espera(420);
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
  const e = (u.tam > 1 ? 1.25 : n > 2 && u !== q ? 1.35 : 1.6) * c;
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
const AURA = { rainha: ['#c8b45a', -22, 62], astronomo: ['#6a4ac8', -46, 91] }; // luz da habilidade: cor e lugar em relação aos pés
async function golpe(u, s, alvo) {
  const d = u.lado === 'h' ? 1 : -1, lista = (R.emGrupo(s) ? R.alvos(luta, u, s) : [alvo]).sort((a, b) => (a.x - b.x) * d), entra = 150;
  faixaGolpe(u, s); u.pose = !s.mult ? 'skill' : SPR[vis(u)].prepara ? 'prepara' : 'ataque'; u.av = s.mult ? -5 : 0;
  cena.perto = { us: [u, ...lista.filter(x => x !== u)], t0: T, fx: s.fx };
  const gravado = Som.golpe(s.id, (entra + 90) / ritmo_() / 1000 + .045); if (!gravado) Som.toca('avanca');
  await espera(entra);
  if (s.mult) u.pose = 'ataque'; u.av = s.mult ? (SPR[vis(u)].prepara ? 4 : 19) : 3; if (!gravado) Som.toca(s.fx);
  for (const x of lista) cena.fx.push({ t: s.fx, x: x.x, u: x, t0: T, inv: u.lado === 'i' });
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
const COR_EF = { sangra: '#e0524a', veneno: '#8ccf5a', queima: '#f2a23a', atordoa: '#ffd35a', marca: '#ff8a70', fraco: '#b48af0', carga: '#ff9a3a', placa: '#b4bac8' };
async function mostra(ev) {
  const alto = {};
  for (const e of ev) {
    if (e.t === 'efeito' && e.e.t === 'carga' && (E.visu.carga || 0) < 3) { E.visu.carga = (E.visu.carga || 0) + 1; aviso(`${e.u.nome} prepara um golpe enorme: atordoe ou proteja o grupo`); }
    if (e.u.st.some(q => q.t === 'placa') && !E.visu.placa) { E.visu.placa = 1; aviso('Placas cortam o dano pela metade. Gelo e impacto quebram duas por golpe'); }
    const u = e.u, y = (u.tam > 1 ? 34 : 60) + (alto[u.id] = (alto[u.id] ?? -11) + 11);
    if (e.t === 'dano') { u.pose = 'hit'; u.flash = T; if (noPerto(u)) u.av = ARTE[u.tipo] && u.tam > 1 ? -18 : u.tam > 1 ? -7 : -20; cena.treme = e.crit ? 7 : e.dot ? 1.5 : 3.5; num_(u, y, e.crit ? `${e.v}!` : e.v, e.dot ? COR_EF[e.dot] : e.crit ? '#ffd35a' : '#ffffff', e.crit ? 'crit' : ''); if (e.crit) Som.toca('critico'); else if (e.dot) Som.toca('veneno'); }
    else if (e.t === 'erra') { u.esq = T; if (SPR[vis(u)].esquiva) u.pose = 'esquiva'; u.av = u.tam > 1 ? -12 : -26; num_(u, y, 'Esquivou', '#e8eef0', 'peq'); Som.toca('erra'); }
    else if (e.t === 'cura') { if (e.v) num_(u, y, `+${e.v}`, '#8ccf5a'); }
    else if (e.t === 'resiste') num_(u, y, 'Resistiu', '#b9c4d0', 'peq');
    else if (e.t === 'efeito') num_(u, y, e.e.t === 'buff' ? `${e.e.v > 0 ? '+' : ''}${e.e.v} ${R.ATRIBUTOS[e.e.stat]}` : { sangra: 'Sangrando', veneno: 'Envenenado', queima: 'Queimando', atordoa: 'Atordoado', marca: 'Marcado', fraco: 'Enfraquecido', carga: 'Preparando...', placa: `${e.e.n} placas` }[e.e.t], e.e.t === 'buff' ? (e.e.v > 0 ? '#7ec8ff' : '#b48af0') : COR_EF[e.e.t], 'peq');
    else if (e.t === 'perde') num_(u, y, 'Perde a vez', '#ffd35a', 'peq');
    else if (e.t === 'racha') { num_(u, y, 'Placas quebradas!', '#ffe9c0', 'peq'); Som.toca('quebra'); cena.treme = 4; cena.fx.push({ t: 'lascas', x: u.x, u, t0: T }); }
    else if (e.t === 'explode') { Som.toca('explode'); cena.treme = 5; cena.fx.push({ t: 'explode', x: u.x, u, t0: T }); await espera(160); }
    else if (e.t === 'furia') { faixa_('A coroa se acende', 'O Rei bate mais forte'); Som.toca('meteoro'); cena.treme = 6; await espera(700); }
    else if (e.t === 'quebra') num_(u, y, 'Golpe cancelado!', '#8ccf5a', 'peq');
    else if (e.t === 'apaga') num_(u, y, 'Bônus apagados', '#b48af0', 'peq');
    else if (e.t === 'limpa') num_(u, y, 'Purificado', '#fbf3d6', 'peq');
    else if (e.t === 'salvo') { num_(u, y, 'Última Brasa', '#f2a23a', 'peq'); Som.toca('fogo'); }
    else if (e.t === 'cai') { u.caiu = T; Som.toca('cai'); if (luta.rival) ; else if (u.lado === 'i') marca('abate'); else aviso(`${u.nome} caiu, mas volta ferido depois da luta`); await espera(200); }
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
  if (!u) { $('#base').innerHTML = '<div class="painel"></div>'; return; }
  const meu = u.lado === 'h' && !espera_, s = vez && u.skills[vez.k];
  const sts = u.st.map(e => e.t === 'buff' ? `${e.v > 0 ? '+' : ''}${e.v} ${R.ATRIBUTOS[e.stat]}` : `${R.NOME_EF[e.t]}${['marca', 'atordoa', 'carga'].includes(e.t) ? '' : e.t === 'fraco' ? ` -${e.v}%` : ' ' + e.v}`).join(', ');
  $('#base').innerHTML = `<div class="painel"><div class="quem">${img(retrato(vis(u)))}<div><b>${u.nome}</b><small>Vida ${u.vida}/${u.max}</small><small>${sts || (R.CLASSES[u.tipo]?.nome || '')}</small></div></div>
    <div class="acoes">${u.lado === 'h' ? u.skills.map((q, i) => `<button class="sk ${vez && vez.k === i ? 'on' : ''}" data-a="sk" data-v="${i}" aria-label="${q.nome}" ${meu && R.podeUsar(luta, u, q) ? '' : 'disabled'}>${img(icone(q.icone))}${pontos(q)}<em>${q.nv}</em>${u.cd[q.id] > 0 ? `<u>${u.cd[q.id]}</u>` : ''}</button>`).join('') + `<button class="sk mini" data-a="passa" aria-label="Passar a vez" ${meu ? '' : 'disabled'}>${img(icone('passar'))}</button>` : ''}</div>
    <div class="desc">${!meu ? `<b>${u.lado === 'i' ? 'Vez do inimigo' : 'Automático'}</b>` : s ? `<b>${s.nome}</b><span>${R.descreve(s)}</span>` : '<b>Sem alvo</b><span>Passe a vez</span>'}</div></div>`;
}
const diretos = s => R.emGrupo(s) || s.alvo === 'proprio';
function alvosVez() { return !vez || vez.k == null ? [] : R.alvos(luta, vez.u, vez.u.skills[vez.k]); }
function desenhaAlvos() {
  if (!vez) return;
  const ok = alvosVez(), s = vez.u.skills[vez.k];
  $('#unidades').innerHTML = [...luta.h, ...luta.i].map(u => {
    const pode = ok.includes(u), gde = u.tam > 1, l = gde ? 66 : 34, a = gde ? 92 : 62, p = pode && s && s.mult ? R.previsao(vez.u, u, s) : null;
    return `<button class="alvo ${pode ? 'pode' : ''} ${u.lado === 'h' ? 'amigo' : ''}" data-a="uni" data-v="${u.id}" aria-label="${u.nome}" style="left:${(xAlvoDe(u) - l / 2) / 10}rem;top:${(PES + 2 - a) / 10}rem;width:${l / 10}rem;height:${a / 10}rem">${p ? `<span>${p.acerto}%${gde ? ' · ' : '<br>'}${p.min === p.max ? p.min : `${p.min} a ${p.max}`}</span>` : ''}</button>`;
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
function unidade(u, fora) {
  const morto = u.caiu ? T - u.caiu : 0; if (morto > .7) return;
  if (!u.caiu && !fora) u.x += (xAlvoDe(u) - u.x) * Math.min(1, dtq * 9);
  u.avv = (u.avv || 0) + ((u.av || 0) - (u.avv || 0)) * Math.min(1, dtq * 22); u.vv += (u.vida - u.vv) * Math.min(1, dtq * 7);
  const d = u.lado === 'h' ? 1 : -1, x = u.x + u.avv * d, tremor = u.flash && T - u.flash < .2 ? Math.round(Math.sin(T * 90) * 2) : 0, andando = !u.caiu && !fora && Math.abs(xAlvoDe(u) - u.x) > 6;
  const fase = T * 1.8 + (u.id.charCodeAt(u.id.length - 1) % 7) * .3, pose = u.caiu ? 'hit' : u.pose || (andando ? 'anda' + (Math.floor(T * 8) % 4) : 'idle' + (Math.floor(fase) % 2));
  const alfa = u.caiu ? 1 - morto / .7 : u.nasce && T - u.nasce < .5 ? (T - u.nasce) * 2 : 1;
  sombra(x, u.tam > 1 ? 30 : 13);
  if (vez && vez.u === u) { const b = Math.floor(T * 3) % 2; ret(g, '#ffd35a', Math.round(x) - 13 - b, PES + 2, 4, 1); ret(g, '#ffd35a', Math.round(x) + 10 + b, PES + 2, 4, 1); }
  const vira = u.lado === 'i' && u.tipo in R.CLASSES; if (vira) { g.save(); g.translate(Math.round(x) * 2, 0); g.scale(-1, 1); } // herói rival olha para a esquerda
  const te = !u.caiu && u.esq ? T - u.esq : 9, salto = te < .24 && !(u.tam > 1) ? Math.sin(te / .24 * Math.PI) * 11 : 0, tomba = te < .5 && pose !== 'esquiva' ? Math.sin(te / .5 * Math.PI) * .2 : 0; // esquiva: salta para trás, inclina e deixa rastro
  if (te < .34) for (let i = 3; i; i--) { const k = i / 4; pinta_(vis(u), pose, u.x + (x - u.x) * (1 - k) + 5 * k * d, PES - Math.round(salto * (1 - k)), { alfa: (1 - te / .34) * (.5 - i * .1) }); }
  if (te < .4) for (let i = 0; i < 8; i++) { g.globalAlpha = 1 - te / .4; ret(g, i % 2 ? '#8a8078' : '#c8bca8', Math.round(u.x + (6 + hash(i, 5) * 8 + te * 46 * hash(i, 7)) * d), Math.round(PES - 1 - te * 26 * hash(i, 9)), i % 3 ? 2 : 3, 2); g.globalAlpha = 1; }
  if (tomba) { g.save(); g.translate(x, PES); g.rotate(-tomba * d); g.translate(-x, -PES); }
  pinta_(vis(u), pose, x + tremor, PES - Math.round(salto) + (u.caiu ? Math.round(morto * 14) : 0), { alfa, branco: u.flash && T - u.flash < .09 });
  if (tomba) g.restore();
  if (u.pose === 'skill' && AURA[u.tipo]) { g.globalCompositeOperation = 'lighter'; poeLuz(g, AURA[u.tipo][0], 34 + Math.round(Math.sin(T * 9) * 4), x + AURA[u.tipo][1], PES - AURA[u.tipo][2]); g.globalCompositeOperation = 'source-over'; } // a lua ou a esfera se acende
  if (vira) g.restore();
  if (u.caiu) return;
  if (u.tipo === 'rei' && u.furia === 0) for (const [a, b, n] of [[-24, 0, 16], [-15, 1, 10], [18, 1, 12], [27, 0, 17], [2, -84, 15]]) chama(g, Math.round(x + a), PES + b, T + a, n); // fúria
  if (R.carga(u)) { // brilho e faíscas sugadas para quem prepara um golpe
    const h = u.tam > 1 ? 46 : 32, f = u.tam > 1 ? 56 : 38; g.globalCompositeOperation = 'lighter'; poeLuz(g, Math.sin(T * 7) > 0 ? '#c05a1c' : '#8a3c14', f, x, PES - h); g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 18; i++) { const a = i * 2.4 + T, k = 1 - (T * .9 + i * .29) % 1, z = k > .5 ? 3 : 2; ret(g, i % 3 ? '#ffd35a' : '#ffffff', Math.round(x + Math.cos(a) * f * k), Math.round(PES - h + Math.sin(a) * f * k), z, z); }
  }
  const l = u.tam > 1 ? 52 : 26, bx = Math.round((fora ? x : u.x) - l / 2), by = PES + 3;
  ret(g, TINTA, bx - 1, by - 1, l + 2, 5); ret(g, '#3a1c24', bx, by, l, 3); ret(g, '#ffe9c0', bx, by, Math.round(l * Math.max(u.vv, u.vida) / u.max), 3); const v = Math.max(1, Math.round(l * Math.min(u.vv, u.vida) / u.max)); ret(g, u.lado === 'h' ? '#5fae4a' : '#c23a34', bx, by, v, 3); ret(g, u.lado === 'h' ? '#a6dc72' : '#f07a5a', bx, by, v, 1);
  const pl = R.placa(u); if (pl) for (let i = 0; i < pl.n; i++) { const a = Math.round(u.x - pl.n * 3.5) + i * 7, y = PES - 5; ret(g, TINTA, a - 1, y - 1, 8, 7); ret(g, '#6a6e80', a, y, 6, 4); ret(g, '#6a6e80', a + 1, y + 4, 4, 1); ret(g, '#d8dce6', a, y, 6, 1); ret(g, '#d8dce6', a, y, 1, 3); } // placas de pé sobre a barra de vida
  u.st.filter(e => e.t !== 'placa').forEach((e, i) => { const px = bx + i * 6, c = e.t === 'buff' ? (e.v > 0 ? '#7ec8ff' : '#b48af0') : COR_EF[e.t], y = PES - (u.tam > 1 ? 92 : 64); ret(g, TINTA, px - 1, y - 1, 6, 6); ret(g, c, px, y, 4, 4); ret(g, TINTA, px + 1, e.t === 'buff' ? (e.v > 0 ? y + 2 : y) : y + 1, 2, 2); });
}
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
    else if (exp.prop === 'item') { altar(g, Math.round(px - 30), PES + 2); vela(g, [], Math.round(px), PES - 26, 9); chama(g, Math.round(px + 1), PES - 35, T, 5); }
    if (fog) { for (const [a, b, c, d] of [[-14, 0, 12, -5], [-12, -5, 14, 0]]) { const t = 12; for (let i = 0; i <= t; i++) ret(g, i % 4 ? '#47291a' : '#744a2a', Math.round(px + a + (c - a) * i / t), Math.round(PES + b + (d - b) * i / t) - 2, 4, 4); } for (const [a, n] of [[-5, 15], [5, 17], [0, 25]]) chama(g, Math.round(px + a), PES - 4, T + a, n); g.globalCompositeOperation = 'lighter'; poeLuz(g, '#5a2810', 62, px, PES - 12); g.globalCompositeOperation = 'source-over'; }
    if (luta || cena.us.length) { const o = [...cena.us].filter(u => !u.caiu || T - u.caiu < .7); const f = cena.perto?.us || []; for (const u of o) if (!f.includes(u)) unidade(u, !luta || !luta[u.lado].includes(u)); cena.fx = cena.fx.filter(q => T - q.t0 < .5); for (const q of cena.fx) if (!f.includes(q.u)) desenhaFx(q.t, q.x, (T - q.t0) / .5, q.inv); }
    else for (const c of [...exp.cs].reverse()) { const i = exp.cs.indexOf(c), x = xAnda(c); sombra(x); pinta_(vis(c), exp.anda ? 'anda' + (Math.floor(T * (rapido ? 13 : 8) + i) % 4) : 'idle' + (Math.floor(T * 1.8 + i * .4) % 2), x); const l = 26, m = R.atributos(c, B).vida, bx = Math.round(x - 13); ret(g, TINTA, bx - 1, PES + 2, l + 2, 5); ret(g, '#3a1c24', bx, PES + 3, l, 3); ret(g, '#5fae4a', bx, PES + 3, Math.round(l * exp.vida[c.id] / m), 3); }
    if (exp.anda && Math.floor(T * 4) !== exp.ultPasso) { exp.ultPasso = Math.floor(T * 4); Som.toca('passo'); }
  } });
  vinheta(g, W);
  const breu = [0, .14, .3][R.LUZ.indexOf(R.luz(exp.chama))]; exp.breu = (exp.breu ?? breu) + (breu - (exp.breu ?? breu)) * Math.min(1, dtq * 3);
  if (exp.breu > .01) { g.globalAlpha = exp.breu; ret(g, '#04030a', 0, 0, W, ALT); g.globalAlpha = 1; }
  primeiroPlano();
  g.restore();
}
const semPremios = () => ({ badalos: 0, ouro: 0, ferro: 0, abriu: 0, perolas: 0, estrelas: 0, brasas: 0, cartas: [], fechadas: Object.keys(R.MASMORRAS).filter(id => !R.aberta(E, id)) });
// prêmio da fase atual; a do chefe tem o prêmio próprio, e as outras só pagam na primeira vitória
function premiaFase() {
  if (ehChefe()) return premiaChefe();
  const P = exp.premios, g = R.venceFase(E, exp.onde, exp.fase);
  if (exp.passos.some(p => p.t === 'elite')) marcaChefe(); else if (!exp.caiu.size) marca('intacto');
  if (g) { P.ouro += g.ouro; P.ferro += g.ferro; P.cartas.push(...g.cartas); for (const k in g.rel) P[k] += g.rel[k]; P.fase = exp.fase + 1; }
}
function marcaChefe() { marca('chefe'); if (!exp.caiu.size) marca('intacto'); for (const k of new Set(exp.cs.map(c => c.classe))) marca('classe', k); }
// prêmio do chefe do andar atual: entra na conta na hora e é somado para a tela final
function premiaChefe() {
  const { premios: P, prof: p, onde: id, m } = exp, nova = p === R.fundo(E, id), n = nova ? 2 : 1;
  marcaChefe();
  if (nova) { P.abriu = p + 1; if (id === 'cripta') { E.prof++; P.badalos++; } else E.fundo = { ...E.fundo, [id]: p + 1 }; }
  if (m.perola) { P.perolas += n; E.perolas = (E.perolas || 0) + n; }
  if (m.estrela) { P.estrelas += n; E.estrelas = (E.estrelas || 0) + n; }
  if (m.brasa) { P.brasas += n; E.brasas = (E.brasas || 0) + n; }
  if (id === 'cripta') for (let k = 0; k < (B.relicario ? 2 : 1); k++) if (E.cartas.length < R.ROSTER_MAX) { const c = R.novaCarta(); E.cartas.push(c); P.cartas.push(c.id); } else E.ouro += R.PRECO_CARTA;
}
function fimExpedicao(res) {
  const { cs, caiu } = exp, venceu = res === 'vitoria', f = venceu ? 1 : .5, ouro = Math.round(exp.ouro * f), ferro = Math.round(exp.ferro * f);
  luta = null; vez = null; cena = { us: [], fx: [], treme: 0 }; $('#unidades').innerHTML = ''; $('#base').innerHTML = ''; $('#topo').innerHTML = '';
  delete E.desc; E.ouro += ouro; E.ferro += ferro;
  const reserva = E.cartas.filter(c => !cs.includes(c) && c.nivel < R.NIVEL_MAX), xpRes = reserva.map(c => R.xpReserva(c, cs, exp.xp)); // antes do time subir de nível
  const subiu = cs.map(c => R.ganhaXp(c, exp.xp)), subiuRes = reserva.filter((c, i) => R.ganhaXp(c, xpRes[i])).length;
  const facil = primeira(), F = R.fasesDe(exp.onde), deFase = !ehChefe(); // antes de premiar: vencer abre a fase seguinte
  R.fechaRodada(E.cartas, cs.map(c => c.id), facil ? [] : res === 'derrota' ? cs.map(c => c.id) : [...caiu], B);
  if (venceu) premiaFase();
  const P = exp.premios, novas = P.cartas.map(carta).filter(Boolean);
  salva();
  janela(`<div class="cx fim" style="width:27rem"><div class="cab"><h2>${{ vitoria: deFase ? F[exp.fase].nome : tituloVitoria(), derrota: exp.m.derrota, recuo: 'Retirada' }[res]}</h2><span>${venceu ? preco(ouro, ferro) : preco(risco2(Math.round(exp.ouro), ouro), exp.ferro ? risco2(Math.round(exp.ferro), ferro) : 0)}</span>${venceu && deFase ? `<button data-a="volta">Caravana</button><button class="forte" data-a="proxima">Próxima fase</button>` : '<button class="forte" data-a="volta">Voltar à caravana</button>'}</div>
    ${venceu ? '' : `<p>Ninguém morreu.${facil && res === 'derrota' ? ' Aqui ninguém se fere: melhore o time e volte.' : exp.noAuto ? ' O Auto jogou a última luta: jogar você mesmo rende mais.' : ''}</p>`}<div class="chs">${venceu && deFase ? '<span class="ch forte">Fase vencida</span>' : ''}${premioFase({ ouro: P.ouro, ferro: P.ferro })}${P.fase ? `<span class="ch forte">Fase ${P.fase + 1} aberta: ${F[P.fase].nome}</span>` : ''}${[['badalos', 'badalo', 'Badalo'], ...R.RELIQUIAS.map(k => [k, ...RELIQ[k]])].filter(([k]) => P[k]).map(([k, ic, n]) => chip(ic, `+${P[k]} ${n}`, 'forte')).join('')}${P.abriu ? `<span class="ch forte">Profundidade ${P.abriu} aberta</span>` : ''}${P.fechadas.filter(id => R.aberta(E, id)).map(id => `<span class="ch forte">Novo no mapa: ${R.MASMORRAS[id].nome}</span>`).join('')}</div>
    <div class="time">${cs.map((c, i) => `<div>${img(retrato(vis(c)))}${c.nome}<br>Nível ${c.nivel}<em class="${c.fora ? '' : 'ok'}">${c.fora ? `${c.motivo} (${c.fora})` : subiu[i] ? 'Subiu de nível' : `+${exp.xp} XP`}</em></div>`).reverse().join('')}${novas.length > 2 ? '' : novas.map(premio => `<div style="background:var(--painel2)">${img(retrato(premio.classe))}${premio.nome}<em class="ok">Nova carta de ${R.CLASSES[premio.classe].nome}</em></div>`).join('')}</div>${novas.length > 2 ? `<p>Novas cartas: ${novas.map(c => `<b>${c.nome}</b> (${R.CLASSES[c.classe].nome})`).join(', ')}</p>` : ''}
    ${exp.xp && reserva.length ? `<div class="chs"><span class="ch">Reserva: ${[...new Set(xpRes)].sort((a, b) => a - b).map(v => `+${v}`).join(' ou ')} XP</span>${subiuRes ? `<span class="ch forte">${subiuRes} subi${subiuRes > 1 ? 'ram' : 'u'} de nível</span>` : ''}</div>` : ''}</div>`);
  Som.toca(venceu ? 'vitoria' : 'derrota'); exp.fim = true;
}

// ---------- arena ----------
// Perfil, ranking e servidor seguem o molde do MutaLab: chave anônima, um nome só e o servidor refaz a luta para conferir.
const ARENA_URL = ['localhost', '127.0.0.1'].includes(location.hostname) ? window.ARENA_TESTE || '' : location.hostname.endsWith('.github.io') ? 'https://phqlxuverrdppgoqxkxl.supabase.co/functions/v1/arena' : ''; // função no Supabase; vazio (link do Claude) = só rivais do jogo
let rivais = null, placar = null, abaArena = 'rivais', semRede = false, buscando = false;
const timeArena = () => R.formacao(E.time.map(carta).filter(Boolean)); // ferido também luta: a arena não machuca ninguém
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
  herois(v) { if (v) doPreparo = true; if (carta(v)) sel = v; quemSai = false; janelaHerois(); }, abre(v) { hab = v; rolagem(janelaHerois, true); }, melhorias: janelaMelhorias, taverna: janelaTaverna, missoes: janelaMissoes, estrada: telaEstrada, mapa: telaMapa,
  fusao() { sel = sel2 = entra = null; picks = []; subiu = []; janelaFusao(); },
  fecha() { if (doPreparo && aberta === janelaHerois) { doPreparo = false; aberta = null; janelaPreparo(); return; } doPreparo = false; aberta = null; modo === 'mapa' ? telaMapa() : telaEstrada(); },
  local: vaiPara,
  prof(v) { prof += +v; janelaPreparo(); },
  fase(v) { fase = +v; janelaPreparo(); },
  proxima() { const id = exp.onde, f = Math.min(exp.fase + 1, proxFase(id)); this.volta(); telaMapa(); onde = id; fase = f; const l = LOCAIS.find(q => q.id === id); grupo.i = ROTA.findIndex(p => p[0] === l.x && p[1] === l.y); [grupo.x, grupo.y] = ROTA[grupo.i]; janelaPreparo(); },
  entra() { expedicao(); },
  sel(v) { sel = v; rolagem(janelaHerois); },
  ficaTime() { quemSai = false; rolagem(janelaHerois, true); },
  poe(v) { if (!v && E.time.length > 3) { quemSai = true; rolagem(janelaHerois, true); return; } quemSai = false; E.time = [...E.time.filter(id => id !== v), sel]; arrumaTime(); salva(); rolagem(janelaHerois); },
  tira() { E.time = E.time.filter(id => id !== sel); salva(); rolagem(janelaHerois); },
  cura() { const c = carta(sel), v = precoCura(c); if (E.ouro < v) return; gasta(v); Object.assign(c, { fora: 0, motivo: '' }); Som.toca('luz'); salva(); rolagem(janelaHerois); },
  perola(id) { const s = carta(sel).skills.find(x => x.id === id), antes = R.nivelSkill(s.xp); if (!R.usaPerola(E, sel, id)) return; salva(); Som.toca('fusao'); rolagem(janelaHerois, true); if (R.nivelSkill(s.xp) > antes) aviso(`${R.S[id].nome} subiu para o nível ${antes + 1}`); },
  troca: janelaTroca, tempera: janelaTempera,
  temperar(k) { if (!R.tempera(E, sel, k)) return; salva(); Som.toca('fusao'); janelaHerois(); aviso(`${carta(sel).nome}: +${R.TEMPERA[k]} ${R.ATRIBUTOS[k]}`); },
  trocaPor(v) { if (!R.trocaSkill(E, sel, trocando, v)) return; salva(); Som.toca('fusao'); janelaHerois(); aviso(`${carta(sel).nome} aprendeu ${R.S[v].nome}`); },
  funde1(v) {
    const c = carta(v), a = carta(sel); entra = null; subiu = [];
    if (v === sel) { sel = sel2; sel2 = null; } else if (v === sel2) sel2 = null; else if (!a || a.classe !== c.classe) { sel = v; sel2 = null; } else sel2 = v;
    if (sel2 && carta(sel2).unico && !carta(sel).unico) { [sel, sel2] = [sel2, sel]; aviso('A carta mítica sempre fica'); }
    const un = sel && carta(sel).unico && R.UNICOS[carta(sel).unico].skill;
    picks = sel && sel2 ? R.opcoesFusao(carta(sel), carta(sel2), B.mestre).sort((x, y) => (y.id === un) - (x.id === un) || y.igual - x.igual || y.xp - x.xp): []; hab = null;
    if (picks.length) { const tem = o => R.S[o.id].mult, q = picks.slice(0, 3), at = picks.find(tem); if (at && !q.some(tem)) q[2] = at; picks = q.map(o => o.id); } // sempre sobra um ataque
    tracoFica = sel && carta(sel).traco; rolagem(janelaFusao);
  },
  tracoFica(v) { tracoFica = v; rolagem(janelaFusao); },
  pick(v) {
    const un = carta(sel).unico && R.UNICOS[carta(sel).unico].skill;
    if (v === un && entra) { aviso('A habilidade única não pode sair'); return; }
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
    pacoteAberto = { l, v: l.map(() => 0) }; sino(); janelaBooster();
  },
  vira(v) {
    const p = pacoteAberto, quais = v === 't' ? p.l.map((_, i) => i).filter(i => !p.v[i]) : [+v];
    p.v = p.v.map(x => (x ? 1 : 0)); for (const i of quais) p.v[i] = 2;
    const m = Math.max(...quais.map(i => p.l[i].rar)), u = quais.map(i => p.l[i]).find(c => c.unico);
    Som.toca(['toque', 'moeda', 'luz', 'fusao'][m]); janelaBooster(); if (u) aviso(`Mítica: ${u.nome}, ${R.UNICOS[u.unico].titulo}!`);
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
  arena() { exp = null; if (!E.perfil.nome && ARENA_URL) abaArena = 'perfil'; telaMapa(); const n = R.mediaNivel(timeArena()); if (!rivais || online() || rivais.some(q => q.cs.length !== timeArena().length || Math.abs(R.mediaNivel(q.cs) - n) > 1.5)) atualizaArena(); janelaArena(); },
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
  recuar() { if (!exp || exp.recua || exp.fim) return; exp.pergunta = exp.escolhe ? $('#janela').innerHTML : ''; janela(`<div class="cx" style="width:20rem"><h3>${exp.arena ? 'Desistir da luta?' : 'Recuar agora?'}</h3><div class="chs">${exp.arena ? (exp.vale ? `<span class="ch ruim">−${R.PONTOS.perde} pontos</span>` : '') : preco(risco2(Math.round(exp.ouro), Math.round(exp.ouro / 2)), exp.ferro ? risco2(Math.round(exp.ferro), Math.round(exp.ferro / 2)) : 0)}</div><div class="centro"><button data-a="fica">Continuar</button><button class="forte" data-a="foge">${exp.arena ? 'Desistir' : 'Recuar'}</button></div></div>`); },
  fica() { if (exp.pergunta) janela(exp.pergunta); else $('#janela').hidden = true; },
  foge() { exp.recua = true; $('#janela').hidden = true; if (vez) vez.fim(); else if (exp.escolhe) exp.escolhe(); },
  op(v) { if (exp.escolhe) exp.escolhe(v); },
  sk(v) {
    if (!vez) return; const k = +v;
    if (vez.k === k && diretos(vez.u.skills[k])) return confirma(alvosVez()[0]);
    vez.k = k; painel(vez.u); desenhaAlvos();
    if (diretos(vez.u.skills[k])) $('#base .desc').insertAdjacentHTML('beforeend', '<span class="dica"> Toque de novo para usar</span>');
  },
  passa() { if (vez) vez.fim({ passa: 1 }); },
  uni(id) {
    if (!vez) return; const u = [...luta.h, ...luta.i].find(x => x.id === id);
    if (alvosVez().includes(u)) return confirma(u);
    const st = u.st.map(e => e.t === 'buff' ? `${e.v > 0 ? '+' : ''}${e.v} ${R.ATRIBUTOS[e.stat]}` : R.NOME_EF[e.t]).join(', ');
    $('#base .desc').innerHTML = `<b>${u.nome} ${u.vida}/${u.max}</b><span>Defesa ${R.attr(u, 'defesa')}, Esquiva ${R.attr(u, 'esquiva')}, Resistência ${R.attr(u, 'resist')}${st ? `. ${st}` : ''}</span>`;
  },
  volta() { exp = null; fase = null; grupo.i = 0; [grupo.x, grupo.y] = ROTA[0]; telaEstrada(); },
  comeca() { $('#janela').hidden = true; telaEstrada(); }, // Continuar da janela "A caravana seguiu"
  cenaMais() { if (hist && T - hist.t0 > .35) passaCena(); },
  cenaPula() { if (hist) fechaCena(); },
  retoma() { onde = E.desc.onde; expedicao(E.desc); },
  largaDescida() { exp = abreDescida(E.desc); fimExpedicao('recuo'); },
  ajuda() { E.visu.tut = 0; salva(); },
  pulaGuia() { delete E.visu.tut; salva(); Guia.some(); aviso('Para rever, toque em ? na estrada'); },
};
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return;
  Som.inicia(); if (!['uni', 'fundir', 'booster', 'vira', 'acende'].includes(b.dataset.a)) Som.toca('toque'); ACOES[b.dataset.a](b.dataset.v);
  if (comTutorial() && Guia.METAS[E.visu.tut].acao === b.dataset.a) passaGuia();
});
addEventListener('keydown', ev => { if (ev.key === 'Escape' && aberta) ACOES.fecha(); });

// ---------- laço ----------
let ult = 0, seg = 0;
function quadro(ms) {
  requestAnimationFrame(quadro);
  const dt = Math.min(.05, (ms - ult) / 1000); ult = ms; T += dt; dtq = dt; seg += dt;
  if (seg > 1) { seg = 0; if (!document.hidden) { const s = R.passaTempo(E, Date.now()); atualizaRecursos(); salva(); if (s.cartas.length && modo === 'estrada') aviso(`Carta nova nos Vilarejos: ${s.cartas[0].nome}`); } }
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
