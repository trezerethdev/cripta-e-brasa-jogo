// Regras puras do jogo: sem tela, sem DOM. Roda no navegador (global R) e no Node (teste.cjs).
const R = (() => {
  // sorteio trocável: a luta da arena usa uma semente, para o servidor poder refazer a mesma luta
  let sorte = Math.random;
  const comSorte = f => (b, ...a) => { const v = sorte; sorte = b.sorte || Math.random; try { return f(b, ...a); } finally { sorte = v; } };
  const gerador = n => () => { n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const rnd = (a, b) => a + sorte() * (b - a);
  const sorteia = l => l[Math.floor(sorte() * l.length)];
  const chance = p => sorte() * 100 < p;
  const limita = (v, a, b) => Math.max(a, Math.min(b, v));

  const ATRIBUTOS = {
    vida: 'Vida', dano: 'Dano', defesa: 'Defesa', critico: 'Crítico', esquiva: 'Esquiva',
    resist: 'Contra efeitos', precisao: 'Precisão', veloc: 'Velocidade', ameaca: 'Ameaça',
  };

  // em = postos atingidos; posto 1 é a linha de frente. Heróis usam tudo de qualquer lugar; só inimigos têm de (postos de uso).
  // alvo: inimigo | aliado | grupo | proprio
  // Bônus para o grupo é papel de apoio (Guerreiro, Clériga, Alquimista): Ladina, Caçador e Arcanista só fortalecem a si mesmos.
  // Ceifeira, Carcereiro e Infernal usam campos próprios: pose (quadro do golpe), maduro, poupa, sobra, livre, boneco, prende, elo, puxa, tranca, preso, prendeSolto, opc e semFogo, custo, chama, recolhe.
  const S = {
    // Guerreiro
    rasgo: { nome: 'Corte Rasgado', icone: 'sangue', fx: 'corte', em: '12', alvo: 'inimigo', mult: .85, ef: [{ t: 'sangra', v: 2, n: 3, ch: 110 }] },
    arco: { nome: 'Arco de Aço', icone: 'area', fx: 'corte', em: '12', alvo: 'inimigo', area: 1, mult: .65 },
    folego: { nome: 'Segundo Fôlego', icone: 'cura', fx: 'luz', alvo: 'proprio', cura: 10, recarga: 2 },
    escudada: { nome: 'Golpe de Escudo', icone: 'escudo', fx: 'impacto', em: '12', alvo: 'inimigo', mult: .55, recarga: 1, ef: [{ t: 'atordoa', n: 1, ch: 100 }], provoca: 20 },
    guarda: { nome: 'Grito de Guarda', icone: 'grito', fx: 'escudo', alvo: 'grupo', recarga: 3, ef: [{ t: 'buff', stat: 'defesa', v: 15, n: 3 }], provoca: 50 },
    investida: { nome: 'Investida', icone: 'bota', fx: 'impacto', em: '123', alvo: 'inimigo', mult: 1.1, ef: [{ t: 'fraco', v: 35, n: 2, ch: 110 }] },
    // Ladina
    peconha: { nome: 'Punhal Peçonhento', icone: 'veneno', fx: 'veneno', em: '123', alvo: 'inimigo', mult: .75, ef: [{ t: 'veneno', v: 3, n: 3, ch: 115 }] },
    estocada: { nome: 'Estocada Certeira', icone: 'punhal', fx: 'corte', em: '12', alvo: 'inimigo', mult: 1.15, crit: 15 },
    faca: { nome: 'Faca Arremessada', icone: 'faca', fx: 'flecha', em: '234', alvo: 'inimigo', mult: .9, prec: 5 },
    sombras: { nome: 'Passo das Sombras', icone: 'bota', fx: 'corte', em: '1234', alvo: 'inimigo', mult: 1.15, crit: 10 },
    fumaca: { nome: 'Bomba de Fumaça', icone: 'fumaca', fx: 'fumaca', alvo: 'proprio', recarga: 3, ef: [{ t: 'buff', stat: 'esquiva', v: 25, n: 3 }, { t: 'buff', stat: 'critico', v: 25, n: 3 }] },
    leque: { nome: 'Leque de Lâminas', icone: 'area', fx: 'flecha', em: '123', alvo: 'inimigo', area: 1, mult: .45 },
    // Clériga
    luz: { nome: 'Luz Suave', icone: 'cura', fx: 'luz', alvo: 'aliado', cura: 7 },
    bencao: { nome: 'Bênção do Lume', icone: 'grito', fx: 'luz', alvo: 'grupo', cura: 4, recarga: 3 },
    clarao: { nome: 'Clarão', icone: 'sol', fx: 'luz', em: '123', alvo: 'inimigo', mult: 1.1, recarga: 1, ef: [{ t: 'atordoa', n: 1, ch: 80 }] },
    purifica: { nome: 'Purificar', icone: 'gota', fx: 'luz', alvo: 'aliado', cura: 6, limpa: 1 },
    julgamento: { nome: 'Julgamento', icone: 'martelo', fx: 'luz', em: '1234', alvo: 'inimigo', fura: .5, mult: 1.45 },
    prece: { nome: 'Prece de Coragem', icone: 'espada', fx: 'luz', alvo: 'grupo', cura: 2, recarga: 3, ef: [{ t: 'buff', stat: 'dano', v: 3, n: 3 }] },
    // Arcanista
    fogo: { nome: 'Bola de Fogo', icone: 'fogo', fx: 'fogo', em: '12', alvo: 'inimigo', fura: .5, area: 1, mult: .55, ef: [{ t: 'queima', v: 2, n: 2, ch: 100 }] },
    gelo: { nome: 'Lança de Gelo', icone: 'gelo', fx: 'gelo', em: '1234', alvo: 'inimigo', fura: .5, mult: 1.05, ef: [{ t: 'buff', stat: 'veloc', v: -4, n: 2, ch: 110 }] },
    raio: { nome: 'Raio em Cadeia', icone: 'raio', fx: 'raio', em: '34', alvo: 'inimigo', fura: .5, area: 1, mult: .8 },
    maldicao: { nome: 'Maldição', icone: 'olho', fx: 'trevas', em: '1234', alvo: 'inimigo', mult: .8, ef: [{ t: 'marca', n: 3, ch: 120 }] },
    gravidade: { nome: 'Mão do Vazio', icone: 'mao', fx: 'trevas', em: '234', alvo: 'inimigo', mult: 1, dreno: .25 },
    barreira: { nome: 'Barreira Arcana', icone: 'escudo', fx: 'escudo', alvo: 'proprio', cura: 6, recarga: 3, ef: [{ t: 'buff', stat: 'defesa', v: 35, n: 3 }] },
    // Caçador: marca e depois abate (caca = dano extra em alvo marcado)
    tiro: { nome: 'Tiro Certeiro', icone: 'flecha', fx: 'flecha', em: '234', alvo: 'inimigo', mult: 1.15, prec: 10 },
    mira: { nome: 'Marca da Caça', icone: 'mira', fx: 'flecha', em: '1234', alvo: 'inimigo', mult: .65, ef: [{ t: 'marca', n: 3, ch: 125 }] },
    abate: { nome: 'Tiro de Abate', icone: 'caveira', fx: 'flecha', em: '1234', alvo: 'inimigo', mult: 1, caca: .5 },
    chuva: { nome: 'Chuva de Flechas', icone: 'area', fx: 'flecha', em: '234', alvo: 'inimigo', area: 1, mult: .45 },
    armadilha: { nome: 'Armadilha de Urso', icone: 'armadilha', fx: 'impacto', em: '12', alvo: 'inimigo', mult: .6, recarga: 2, ef: [{ t: 'atordoa', n: 1, ch: 95 }, { t: 'sangra', v: 2, n: 2, ch: 110 }] },
    uivo: { nome: 'Uivo de Caçada', icone: 'grito', fx: 'luz', alvo: 'proprio', recarga: 3, ef: [{ t: 'buff', stat: 'critico', v: 25, n: 4 }, { t: 'buff', stat: 'dano', v: 10, n: 4 }] },
    // Alquimista
    acido: { nome: 'Frasco de Ácido', icone: 'frasco', fx: 'veneno', em: '123', alvo: 'inimigo', mult: 1.05, fura: .5, ef: [{ t: 'buff', stat: 'defesa', v: -25, n: 3, ch: 120 }] },
    grego: { nome: 'Fogo Grego', icone: 'fogo', fx: 'fogo', em: '23', alvo: 'inimigo', area: 1, mult: .5, ef: [{ t: 'queima', v: 2, n: 2, ch: 100 }] },
    nevoa: { nome: 'Névoa Tóxica', icone: 'veneno', fx: 'veneno', em: '1234', alvo: 'inimigo', area: 1, mult: .35, recarga: 2, ef: [{ t: 'veneno', v: 2, n: 2, ch: 110 }] },
    tonico: { nome: 'Tônico Rubro', icone: 'tonico', fx: 'luz', alvo: 'aliado', ef: [{ t: 'buff', stat: 'dano', v: 4, n: 3 }, { t: 'buff', stat: 'defesa', v: 40, n: 3 }] },
    antidoto: { nome: 'Antídoto', icone: 'gota', fx: 'luz', alvo: 'aliado', limpa: 1, ef: [{ t: 'buff', stat: 'resist', v: 30, n: 3 }, { t: 'buff', stat: 'defesa', v: 50, n: 3 }] },
    pressa: { nome: 'Elixir da Pressa', icone: 'bota', fx: 'luz', alvo: 'grupo', recarga: 3, ef: [{ t: 'buff', stat: 'veloc', v: 4, n: 3 }, { t: 'buff', stat: 'dano', v: 3, n: 3 }] },
    // Habilidades dos míticos: só o herói único tem, e não entram no sorteio da classe. partilha = parte do dano cura o aliado mais ferido
    muralha: { nome: 'Muralha Viva', icone: 'escudo', fx: 'escudo', alvo: 'proprio', cura: 3, provoca: 50, recarga: 3, ef: [{ t: 'buff', stat: 'defesa', v: 15, n: 3 }] },
    vidro: { nome: 'Corte de Vidro', icone: 'punhal', fx: 'corte', em: '1234', alvo: 'inimigo', mult: .8, ef: [{ t: 'sangra', v: 2, n: 3, ch: 110 }, { t: 'veneno', v: 2, n: 3, ch: 110 }] },
    ouroliq: { nome: 'Ouro Líquido', icone: 'tonico', fx: 'luz', alvo: 'grupo', recarga: 3, ef: [{ t: 'buff', stat: 'critico', v: 8, n: 3 }, { t: 'buff', stat: 'defesa', v: 12, n: 3 }] },
    alcateia: { nome: 'Alcateia Branca', icone: 'mira', fx: 'flecha', em: '1234', alvo: 'inimigo', area: 1, mult: .35, recarga: 2, ef: [{ t: 'marca', n: 2, ch: 100 }] },
    inverno: { nome: 'Inverno Súbito', icone: 'gelo', fx: 'gelo', em: '1234', alvo: 'inimigo', fura: .5, area: 1, mult: .35, recarga: 4, ef: [{ t: 'atordoa', n: 1, ch: 50 }] },
    cinza: { nome: 'Fogo que Cura', icone: 'fogo', fx: 'fogo', em: '1234', alvo: 'inimigo', mult: .95, partilha: .7 },
    // Ceifeira
    ceifar: { nome: 'Ceifar', icone: 'foice', fx: 'corte', em: '12', alvo: 'inimigo', mult: .6, maduro: 1.6 },
    colheita: { nome: 'Colheita', icone: 'area', pose: 'skill', fx: 'corte', em: '123', alvo: 'inimigo', area: 1, mult: .5 },
    talo: { nome: 'Rente ao Chão', icone: 'sangue', fx: 'corte', em: '1234', alvo: 'inimigo', mult: 1.1, poupa: 1 },
    joio: { nome: 'Foice Longa', icone: 'espada', fx: 'corte', em: '123', alvo: 'inimigo', mult: .9, sobra: 1 },
    pedra: { nome: 'Pedra de Amolar', icone: 'grito', pose: 'idle0', fx: 'escudo', alvo: 'proprio', livre: 1, recarga: 3, ef: [{ t: 'buff', stat: 'dano', v: 2, n: 3 }, { t: 'buff', stat: 'critico', v: 6, n: 3 }] },
    espantalho: { nome: 'Espantalho', icone: 'boneco', pose: 'idle0', fx: 'fumaca', alvo: 'proprio', boneco: 1, recarga: 3 },
    // Carcereiro
    algema: { nome: 'Algemar', icone: 'corrente', fx: 'impacto', em: '1234', alvo: 'inimigo', mult: .85, prende: 3 },
    dupla: { nome: 'Corrente Dupla', icone: 'dupla', fx: 'impacto', em: '1234', alvo: 'inimigo', mult: .7, elo: 3 },
    arrasta: { nome: 'Arrastar', icone: 'mao', fx: 'impacto', em: '234', alvo: 'inimigo', mult: 1, puxa: 1, prende: 2, recarga: 1 },
    girada: { nome: 'Açoite de Ferro', icone: 'area', pose: 'skill', fx: 'impacto', em: '12', alvo: 'inimigo', area: 1, mult: .5 },
    cadeado: { nome: 'Trancar a Cela', icone: 'cadeado', pose: 'idle0', fx: 'escudo', alvo: 'proprio', provoca: 50, tranca: 4, recarga: 3, ef: [{ t: 'buff', stat: 'defesa', v: 30, n: 3 }] },
    sentenca: { nome: 'Sentença', icone: 'martelo', fx: 'impacto', em: '12', alvo: 'inimigo', mult: 1, preso: .4, prendeSolto: 2 },
    // Infernal
    lancada: { nome: 'Lançada', icone: 'lanca', fx: 'corte', em: '1234', alvo: 'inimigo', mult: 1.05, recolhe: 1 },
    emBrasa: { nome: 'Ponta em Brasa', icone: 'fogo', fx: 'fogo', em: '1234', alvo: 'inimigo', mult: 1.85, opc: 1, semFogo: .85, ef: [{ t: 'queima', v: 3, n: 3, ch: 110 }] },
    atravessa: { nome: 'Atravessar', icone: 'espada', fx: 'corte', em: '12', alvo: 'inimigo', area: 1, mult: .72 },
    varreFogo: { nome: 'Varrida de Fogo', icone: 'area', pose: 'skill', fx: 'fogo', em: '1234', alvo: 'inimigo', area: 1, mult: .54, opc: 1, semFogo: .35, ef: [{ t: 'queima', v: 2, n: 2, ch: 100 }] },
    pacto: { nome: 'Pacto', icone: 'sangue', fx: 'trevas', em: '1234', alvo: 'inimigo', mult: 1, custo: 10, chama: 2, recarga: 2 },
    aticar: { nome: 'Atiçar', icone: 'brasa', pose: 'skill', fx: 'fogo', em: '1234', alvo: 'inimigo', area: 1, mult: .3, chama: 2, recarga: 5 },
    // Inimigos
    e_corte: { nome: 'Lâmina Enferrujada', fx: 'corte', de: '123', em: '12', alvo: 'inimigo', mult: 1 },
    e_rasga: { nome: 'Corte Sujo', fx: 'corte', de: '12', em: '12', alvo: 'inimigo', mult: .6, ef: [{ t: 'sangra', v: 1, n: 3, ch: 90 }] },
    e_flecha: { nome: 'Flecha Fria', fx: 'flecha', de: '234', em: '234', alvo: 'inimigo', mult: 1 },
    e_chute: { nome: 'Chute de Osso', fx: 'impacto', de: '1', em: '1', alvo: 'inimigo', mult: .6, ef: [{ t: 'buff', stat: 'precisao', v: -10, n: 2, ch: 100 }] },
    e_morde: { nome: 'Mordida', fx: 'veneno', de: '1234', em: '123', alvo: 'inimigo', mult: .8, ef: [{ t: 'veneno', v: 1, n: 3, ch: 80 }] },
    e_sussurro: { nome: 'Sussurro Vil', fx: 'trevas', de: '1234', em: '1234', alvo: 'inimigo', mult: .8, ef: [{ t: 'buff', stat: 'precisao', v: -12, n: 2, ch: 100 }] },
    e_remenda: { nome: 'Remendo Profano', fx: 'trevas', de: '234', alvo: 'aliado', cura: 6, recarga: 2 },
    e_pa: { nome: 'Pá de Coveiro', fx: 'impacto', de: '12', em: '12', alvo: 'inimigo', mult: 1.1, ef: [{ t: 'buff', stat: 'defesa', v: -10, n: 2, ch: 100 }] },
    e_varre: { nome: 'Terra Revolta', fx: 'impacto', de: '12', em: '123', alvo: 'inimigo', area: 1, mult: .55, recarga: 2 },
    e_marca: { nome: 'Cova Aberta', fx: 'trevas', de: '1234', em: '1234', alvo: 'inimigo', mult: .4, recarga: 2, ef: [{ t: 'marca', n: 2, ch: 110 }] },
    e_levanta: { nome: 'Barulho da Pá', fx: 'trevas', de: '1234', alvo: 'proprio', invoca: 'esqueleto', recarga: 3 },
    e_ratos: { nome: 'Chamar os Ratos', fx: 'trevas', de: '1234', alvo: 'proprio', invoca: 'rato', recarga: 3 },
    // Pântano
    e_lingua: { nome: 'Língua Pegajosa', fx: 'impacto', de: '1234', em: '234', alvo: 'inimigo', mult: .8, ef: [{ t: 'buff', stat: 'veloc', v: -3, n: 2, ch: 100 }] },
    e_cuspe: { nome: 'Cuspe Ácido', fx: 'veneno', de: '1234', em: '12', alvo: 'inimigo', mult: .6, ef: [{ t: 'veneno', v: 2, n: 3, ch: 90 }] },
    e_lampejo: { nome: 'Lampejo Frio', fx: 'fogo', de: '1234', em: '1234', alvo: 'inimigo', mult: .75, ef: [{ t: 'queima', v: 2, n: 2, ch: 85 }] },
    e_ancora: { nome: 'Corrente Podre', fx: 'impacto', de: '12', em: '12', alvo: 'inimigo', mult: 1.1 },
    e_sufoca: { nome: 'Abraço do Fundo', fx: 'trevas', de: '12', em: '12', alvo: 'inimigo', mult: .6, recarga: 2, ef: [{ t: 'atordoa', n: 1, ch: 85 }] },
    e_miasma: { nome: 'Miasma', fx: 'veneno', de: '234', em: '1234', alvo: 'inimigo', area: 1, mult: .25, recarga: 2, ef: [{ t: 'veneno', v: 1, n: 3, ch: 95 }] },
    e_praga: { nome: 'Praga da Lua', fx: 'trevas', de: '1234', em: '1234', alvo: 'inimigo', mult: .8, ef: [{ t: 'buff', stat: 'resist', v: -20, n: 3, ch: 110 }] },
    e_caldo: { nome: 'Seiva Negra', fx: 'veneno', de: '234', alvo: 'aliado', cura: 7, recarga: 2 },
    e_engole: { nome: 'Engolir', fx: 'trevas', de: '12', em: '12', alvo: 'inimigo', mult: 1, dreno: .6, recarga: 2, ef: [{ t: 'atordoa', n: 1, ch: 95 }] },
    e_salto: { nome: 'Esmagar no Lodo', fx: 'impacto', de: '12', em: '12', alvo: 'inimigo', area: 1, mult: .65 },
    e_vomito: { nome: 'Chuva de Lodo', fx: 'veneno', de: '1234', em: '1234', alvo: 'inimigo', area: 1, mult: .3, recarga: 2, ef: [{ t: 'veneno', v: 1, n: 3, ch: 100 }] },
    e_ninhada: { nome: 'Filhos do Lodo', fx: 'veneno', de: '1234', alvo: 'proprio', invoca: 'sapo', recarga: 4 },
    e_puxa: { nome: 'Puxar para o Fundo', fx: 'trevas', de: '12', em: '12', alvo: 'inimigo', mult: .9, dreno: .5, recarga: 2, ef: [{ t: 'atordoa', n: 1, ch: 90 }] },
    // Torre: carrega = [golpe, ações até soltar]; atordoar antes disso cancela. apaga = tira os bônus do alvo
    e_dentada: { nome: 'Páginas Famintas', fx: 'corte', de: '1234', em: '1234', alvo: 'inimigo', mult: .8, ef: [{ t: 'sangra', v: 1, n: 3, ch: 95 }] },
    e_paginas: { nome: 'Páginas Cortantes', fx: 'corte', de: '1234', em: '123', alvo: 'inimigo', area: 1, mult: .35, recarga: 2 },
    e_punho: { nome: 'Punho de Engrenagem', fx: 'impacto', de: '1234', em: '12', alvo: 'inimigo', mult: .9 },
    e_corda: { nome: 'Dar Corda', fx: 'escudo', de: '1234', alvo: 'proprio', carrega: ['e_vapor', 1], recarga: 2 },
    e_vapor: { nome: 'Martelo de Vapor', fx: 'fogo', de: '1234', em: '12', alvo: 'inimigo', mult: 2 },
    e_raioluz: { nome: 'Raio Partido', fx: 'gelo', de: '1234', em: '234', alvo: 'inimigo', mult: .85, ef: [{ t: 'buff', stat: 'precisao', v: -10, n: 2, ch: 95 }] },
    e_refrata: { nome: 'Casca de Luz', fx: 'escudo', de: '1234', alvo: 'grupo', recarga: 3, ef: [{ t: 'buff', stat: 'defesa', v: 25, n: 2 }] },
    e_estrela: { nome: 'Estrela Cadente', fx: 'fogo', de: '1234', em: '234', alvo: 'inimigo', mult: .85, ef: [{ t: 'queima', v: 1, n: 3, ch: 95 }] },
    e_apaga: { nome: 'Apagar Estrelas', fx: 'trevas', de: '1234', em: '1234', alvo: 'inimigo', mult: .7, apaga: 1 },
    e_luneta: { nome: 'Olhar da Luneta', fx: 'raio', de: '1234', em: '1234', alvo: 'inimigo', mult: .8, ef: [{ t: 'marca', n: 2, ch: 105 }] },
    e_orbita: { nome: 'Planeta em Órbita', fx: 'impacto', de: '1234', em: '12', alvo: 'inimigo', area: 1, mult: .65, recarga: 1 },
    e_alinha: { nome: 'Alinhar os Astros', fx: 'trevas', de: '1234', alvo: 'proprio', carrega: ['e_meteoro', 2], recarga: 3 },
    e_meteoro: { nome: 'Chuva de Meteoros', fx: 'meteoro', de: '1234', em: '1234', alvo: 'inimigo', area: 1, mult: 1.3 },
    e_prismas: { nome: 'Lapidar Cristal', fx: 'escudo', de: '1234', alvo: 'proprio', invoca: 'prisma', recarga: 4 },
    // Fornalha: forja = placas que o alvo ganha
    e_lambida: { nome: 'Língua de Fogo', fx: 'fogo', de: '1234', em: '234', alvo: 'inimigo', mult: .8, ef: [{ t: 'queima', v: 1, n: 3, ch: 100 }] },
    e_rabada: { nome: 'Cauda em Brasa', fx: 'impacto', de: '1234', em: '12', alvo: 'inimigo', area: 1, mult: .55, recarga: 2 },
    e_brasada: { nome: 'Punhado de Brasa', fx: 'fogo', de: '1234', em: '1234', alvo: 'inimigo', mult: .8 },
    e_esmaga: { nome: 'Esmagar', fx: 'impacto', de: '1234', em: '12', alvo: 'inimigo', mult: 1.05 },
    e_respingo: { nome: 'Respingo de Escória', fx: 'fogo', de: '1234', em: '1234', alvo: 'inimigo', area: 1, mult: .35, recarga: 2 },
    e_tenaz: { nome: 'Tenaz em Brasa', fx: 'fogo', de: '1234', em: '34', alvo: 'inimigo', mult: .75, ef: [{ t: 'queima', v: 1, n: 2, ch: 90 }] },
    e_reforja: { nome: 'Reforjar', fx: 'escudo', de: '1234', alvo: 'aliado', forja: 2, recarga: 1 },
    e_fole: { nome: 'Soprar o Fole', fx: 'fogo', de: '1234', alvo: 'grupo', recarga: 3, ef: [{ t: 'buff', stat: 'dano', v: 2, n: 3 }] },
    e_marreta: { nome: 'Marreta Real', fx: 'impacto', de: '1234', em: '12', alvo: 'inimigo', mult: 1.1 },
    e_decreto: { nome: 'Decreto de Fogo', fx: 'fogo', de: '1234', em: '1234', alvo: 'inimigo', area: 1, mult: .4, recarga: 2, ef: [{ t: 'queima', v: 1, n: 2, ch: 85 }] },
    e_armadura: { nome: 'Vestir o Ferro', fx: 'escudo', de: '1234', alvo: 'proprio', forja: 4, recarga: 3 },
    e_atica: { nome: 'Atiçar a Fornalha', fx: 'fogo', de: '1234', alvo: 'proprio', invoca: 'carvao', recarga: 3 },
  };
  for (const id in S) S[id].id = id;

  const CLASSES = {
    guerreiro: { nome: 'Guerreiro', posto: 1, cor: '#b8413a', skills: ['rasgo', 'arco', 'folego', 'escudada', 'guarda', 'investida'],
      base: { vida: 34, dano: 8, defesa: 15, critico: 5, esquiva: 5, resist: 30, precisao: 92, veloc: 4, ameaca: 30 } },
    ladina: { nome: 'Ladina', posto: 2, cor: '#4f9a6a', skills: ['peconha', 'estocada', 'faca', 'sombras', 'fumaca', 'leque'],
      base: { vida: 28, dano: 8.4, defesa: 5, critico: 12, esquiva: 15, resist: 20, precisao: 95, veloc: 8, ameaca: 8 } },
    alquimista: { nome: 'Alquimista', posto: 3, cor: '#c060a8', skills: ['acido', 'grego', 'nevoa', 'tonico', 'antidoto', 'pressa'],
      base: { vida: 25, dano: 7.4, defesa: 0, critico: 6, esquiva: 10, resist: 35, precisao: 95, veloc: 7, ameaca: 7 } },
    cacador: { nome: 'Caçador', posto: 4, cor: '#c8743a', skills: ['tiro', 'mira', 'abate', 'chuva', 'armadilha', 'uivo'],
      base: { vida: 31, dano: 9.6, defesa: 5, critico: 10, esquiva: 10, resist: 25, precisao: 97, veloc: 7, ameaca: 15 } },
    arcanista: { nome: 'Arcanista', posto: 5, cor: '#5b7fd6', skills: ['fogo', 'gelo', 'raio', 'maldicao', 'gravidade', 'barreira'],
      base: { vida: 28, dano: 9.5, defesa: 4, critico: 8, esquiva: 8, resist: 25, precisao: 94, veloc: 7, ameaca: 10 } },
    curandeira: { nome: 'Clériga', posto: 6, cor: '#d9a441', skills: ['luz', 'bencao', 'clarao', 'purifica', 'julgamento', 'prece'],
      base: { vida: 24, dano: 6, defesa: 5, critico: 5, esquiva: 8, resist: 40, precisao: 92, veloc: 5, ameaca: 10 } },
    // regra: a mecânica que só esta classe tem; fixa: a habilidade que vem em toda carta
    ceifeira: { nome: 'Ceifeira', posto: 2.6, cor: '#c9a24a', fixa: 'ceifar', regra: 'Inimigo com menos da metade da vida fica maduro: derrube com Ceifar para agir de novo', skills: ['ceifar', 'colheita', 'talo', 'joio', 'pedra', 'espantalho'],
      base: { vida: 30, dano: 8.3, defesa: 2, critico: 10, esquiva: 10, resist: 25, precisao: 95, veloc: 7, ameaca: 12 } },
    carcereiro: { nome: 'Carcereiro', posto: 1.5, cor: '#7f8ea3', regra: 'Quem ele prende só alcança ele e bate 30% mais fraco', skills: ['algema', 'dupla', 'arrasta', 'girada', 'cadeado', 'sentenca'],
      base: { vida: 39, dano: 7.3, defesa: 17, critico: 5, esquiva: 2, resist: 35, precisao: 94, veloc: 4, ameaca: 26 } },
    infernal: { nome: 'Infernal', posto: 3.4, cor: '#a8324a', fixa: 'lancada', regra: 'Gasta chama para incendiar e recolhe o fogo de volta com a Lançada', skills: ['lancada', 'emBrasa', 'atravessa', 'varreFogo', 'pacto', 'aticar'],
      base: { vida: 32, dano: 9.5, defesa: 6, critico: 9, esquiva: 10, resist: 30, precisao: 95, veloc: 6, ameaca: 11 } },
  };

  const INIMIGOS = {
    rato: { nome: 'Rato da Cova', skills: ['e_morde'], base: { vida: 18, dano: 7, defesa: 0, critico: 5, esquiva: 12, resist: 10, precisao: 88, veloc: 7 } },
    esqueleto: { nome: 'Ossada', skills: ['e_corte', 'e_rasga'], base: { vida: 29, dano: 8.4, defesa: 10, critico: 5, esquiva: 3, resist: 25, precisao: 88, veloc: 3 } },
    arqueiro: { nome: 'Ossada Arqueira', skills: ['e_flecha', 'e_chute'], base: { vida: 21, dano: 8.4, defesa: 0, critico: 10, esquiva: 8, resist: 15, precisao: 90, veloc: 6 } },
    cultista: { nome: 'Velador', skills: ['e_sussurro', 'e_remenda'], base: { vida: 25, dano: 7, defesa: 0, critico: 5, esquiva: 8, resist: 35, precisao: 92, veloc: 5 } },
    // elites: um inimigo do mapa, maior, com um golpe que ensina o do chefe (marcar, chamar ajuda). A aparência está em ELITES, em sprites.js
    capitao: { nome: 'Capitão das Covas', elite: 1, acoes: 2, skills: ['e_corte', 'e_rasga', 'e_marca'], base: { vida: 120, dano: 11.5, defesa: 15, critico: 5, esquiva: 3, resist: 35, precisao: 92, veloc: 5 } },
    velador: { nome: 'Velador da Vela Alta', elite: 1, acoes: 2, skills: ['e_sussurro', 'e_ratos'], base: { vida: 72, dano: 8, defesa: 0, critico: 5, esquiva: 8, resist: 35, precisao: 94, veloc: 6 } },
    coveiro: { nome: 'O Coveiro', tam: 2, acoes: 2, skills: ['e_pa', 'e_varre', 'e_marca', 'e_levanta'], base: { vida: 105, dano: 7.2, defesa: 10, critico: 5, esquiva: 0, resist: 50, precisao: 92, veloc: 5 } },
    // Pântano: sapo alcança a retaguarda, fátuo desvia muito, afogado tem defesa alta (pede magia ou sangramento), bruxa envenena o grupo
    sapo: { nome: 'Sapo do Lodo', skills: ['e_lingua', 'e_cuspe'], base: { vida: 47, dano: 12, defesa: 5, critico: 5, esquiva: 6, resist: 20, precisao: 90, veloc: 5 } },
    fatuo: { nome: 'Fogo-Fátuo', skills: ['e_lampejo'], base: { vida: 31, dano: 14, defesa: 0, critico: 10, esquiva: 22, resist: 5, precisao: 92, veloc: 9 } },
    afogado: { nome: 'Afogado', skills: ['e_ancora', 'e_sufoca'], base: { vida: 61, dano: 14, defesa: 45, critico: 5, esquiva: 0, resist: 10, precisao: 88, veloc: 1 } },
    bruxa: { nome: 'Bruxa do Brejo', skills: ['e_miasma', 'e_praga', 'e_caldo'], base: { vida: 46, dano: 14, defesa: 0, critico: 5, esquiva: 10, resist: 35, precisao: 94, veloc: 6 } },
    sineiro: { nome: 'Sineiro Afogado', elite: 1, acoes: 2, skills: ['e_ancora', 'e_puxa'], base: { vida: 135, dano: 14, defesa: 30, critico: 5, esquiva: 0, resist: 35, precisao: 92, veloc: 4 } },
    filhote: { nome: 'Primogênito do Lodo', elite: 1, acoes: 2, skills: ['e_lingua', 'e_salto', 'e_ninhada'], base: { vida: 108, dano: 10.2, defesa: 5, critico: 5, esquiva: 4, resist: 35, precisao: 92, veloc: 6 } },
    rainha: { nome: 'A Rainha', tam: 2, acoes: 2, skills: ['e_engole', 'e_salto', 'e_vomito', 'e_ninhada'], base: { vida: 130, dano: 10.5, defesa: 5, critico: 5, esquiva: 0, resist: 45, precisao: 92, veloc: 5 } },
    // Torre: livro desvia e sangra, autômato prepara um soco enorme, prisma protege todos, aprendiz apaga bônus
    livro: { nome: 'Grimório Faminto', skills: ['e_dentada', 'e_paginas'], base: { vida: 54, dano: 18.9, defesa: 0, critico: 10, esquiva: 15, resist: 15, precisao: 94, veloc: 8 } },
    automato: { nome: 'Autômato de Latão', skills: ['e_punho', 'e_corda'], base: { vida: 99, dano: 22.3, defesa: 25, critico: 5, esquiva: 0, resist: 40, precisao: 92, veloc: 3 } },
    prisma: { nome: 'Prisma Errante', skills: ['e_raioluz', 'e_refrata'], base: { vida: 54, dano: 18.9, defesa: 0, critico: 5, esquiva: 8, resist: 25, precisao: 95, veloc: 7 } },
    aprendiz: { nome: 'Aprendiz Esquecido', skills: ['e_estrela', 'e_apaga'], base: { vida: 68, dano: 18.9, defesa: 0, critico: 8, esquiva: 8, resist: 30, precisao: 95, veloc: 5 } },
    automor: { nome: 'Autômato-Mor', elite: 1, acoes: 2, skills: ['e_punho', 'e_corda', 'e_orbita'], base: { vida: 230, dano: 18.5, defesa: 25, critico: 5, esquiva: 0, resist: 40, precisao: 94, veloc: 4 } },
    ultimahora: { nome: 'Aprendiz da Última Hora', elite: 1, acoes: 2, skills: ['e_luneta', 'e_estrela', 'e_prismas'], base: { vida: 145, dano: 12, defesa: 0, critico: 8, esquiva: 6, resist: 40, precisao: 96, veloc: 6 } },
    astronomo: { nome: 'O Astrônomo', tam: 2, acoes: 2, skills: ['e_luneta', 'e_orbita', 'e_alinha', 'e_prismas'], base: { vida: 189, dano: 11.4, defesa: 10, critico: 5, esquiva: 4, resist: 40, precisao: 96, veloc: 6 } },
    // Fornalha: placa = golpes que chegam fracos até ela quebrar; explode = fere os dois lados ao cair; furia = muda na metade da vida
    salamandra: { nome: 'Salamandra', skills: ['e_lambida', 'e_rabada'], base: { vida: 78, dano: 24.6, defesa: 5, critico: 8, esquiva: 10, resist: 20, precisao: 96, veloc: 7 } },
    carvao: { nome: 'Diabrete de Carvão', explode: 9, skills: ['e_brasada'], base: { vida: 42, dano: 22.2, defesa: 0, critico: 8, esquiva: 12, resist: 10, precisao: 96, veloc: 9 } },
    escoria: { nome: 'Golem de Escória', placa: 3, skills: ['e_esmaga', 'e_respingo'], base: { vida: 99, dano: 27.1, defesa: 10, critico: 5, esquiva: 0, resist: 40, precisao: 94, veloc: 2 } },
    ferreiro: { nome: 'Ferreiro Cego', skills: ['e_tenaz', 'e_reforja', 'e_fole'], base: { vida: 84, dano: 22.2, defesa: 5, critico: 5, esquiva: 5, resist: 35, precisao: 95, veloc: 5 } },
    cozinheiro: { nome: 'Cozinheiro Cego', elite: 1, acoes: 2, skills: ['e_tenaz', 'e_brasada', 'e_atica'], base: { vida: 190, dano: 16.5, defesa: 5, critico: 5, esquiva: 4, resist: 40, precisao: 96, veloc: 6 } },
    couracado: { nome: 'Golem Couraçado', elite: 1, acoes: 2, placa: 4, skills: ['e_esmaga', 'e_respingo', 'e_armadura'], base: { vida: 200, dano: 18, defesa: 10, critico: 5, esquiva: 0, resist: 45, precisao: 95, veloc: 3 } },
    rei: { nome: 'O Rei de Brasa', tam: 2, acoes: 2, placa: 4, furia: 2, skills: ['e_marreta', 'e_decreto', 'e_armadura', 'e_atica'], base: { vida: 228, dano: 13.5, defesa: 10, critico: 5, esquiva: 0, resist: 45, precisao: 97, veloc: 5 } },
  };

  const MASMORRAS = {
    cripta: {
      nome: 'Cripta dos Sinos Mudos', intro: 'O Coveiro arrancou os badalos dos sinos. Ninguém sabe por quê.',
      chefe: ['Coveiro dos Sinos', 'A sua cova já está aberta'], vitoria: 'Um badalo de volta', derrota: 'Derrota na cripta', saque: 1, forca: 54.7,
      // fases antes do chefe. salas: número = luta (0 fácil a 2 difícil, de passos e VARIA). forca: quanto a fase pesa no selo de perigo, medido em simulação
      fases: [
        { nome: 'O Portão', tipo: 'chegar', salas: [0, 'evento', 1, 'fogueira', 1], forca: .72, premio: { cartas: 1 } },
        { nome: 'Covas Rasas', tipo: 'elite', salas: [1, 'evento', 1, 'fogueira', 'elite'], elite: ['capitao', 'esqueleto', 'arqueiro'], forca: .96, premio: { cartas: 1 } },
        { nome: 'O Túmulo da Família', tipo: 'item', salas: [1, 'item', 'item', 'fogueira', 2, 'item'], item: 'Vela', guardas: [['esqueleto', 'arqueiro'], ['esqueleto', 'cultista'], ['cultista', 'arqueiro']], forca: .76, premio: { ouro: 150, ferro: 20 } },
        { nome: 'Capela Muda', tipo: 'elite', salas: [1, 'evento', 2, 'fogueira', 2, 'elite'], elite: ['esqueleto', 'velador', 'cultista'], forca: 1, premio: { cartas: 1 } },
      ],
      passos: [
        { t: 'luta', grupo: ['rato', 'esqueleto', 'rato'] },
        { t: 'evento', id: 'sarcofago' },
        { t: 'luta', grupo: ['esqueleto', 'esqueleto', 'arqueiro'] },
        { t: 'fogueira' },
        { t: 'luta', grupo: ['esqueleto', 'rato', 'cultista', 'arqueiro'] },
        { t: 'evento', id: 'altar' },
        { t: 'chefe', grupo: ['coveiro', 'cultista'] },
      ],
    },
    // abre ao vencer a cripta na profundidade 2; aqui o prêmio é pérola (XP de habilidade), não badalo nem carta
    pantano: {
      nome: 'Pântano da Lua Torta', intro: 'A lua caiu torta sobre o brejo, e a Rainha do Lodo engoliu os pedaços. Tudo aqui tem veneno.', abre: ['cripta', 2],
      chefe: ['Rainha do Lodo', 'Quem ela chama não volta da água'], vitoria: 'Um caco de lua', derrota: 'Derrota no brejo', saque: 1.5, forca: 88.4, perola: 1,
      fases: [
        { nome: 'Canoas Encalhadas', tipo: 'chegar', salas: [0, 'evento', 1, 'fogueira', 1], forca: .77, premio: { cartas: 1 } },
        { nome: 'Vila Afundada', tipo: 'elite', salas: [1, 'evento', 1, 'fogueira', 'elite'], elite: ['sineiro', 'sapo', 'fatuo'], forca: .96, premio: { perolas: 1 } },
        { nome: 'O Sino Afundado', tipo: 'item', salas: [1, 'item', 'item', 'fogueira', 2, 'item'], item: 'Corda', guardas: [['afogado', 'fatuo'], ['sapo', 'bruxa'], ['sapo', 'fatuo']], forca: .89, premio: { ouro: 300, ferro: 40 } },
        { nome: 'O Ninho', tipo: 'elite', salas: [1, 'evento', 2, 'fogueira', 2, 'elite'], elite: ['filhote', 'bruxa'], forca: 1.03, premio: { cartas: 1 } },
      ],
      passos: [
        { t: 'luta', grupo: ['sapo', 'fatuo', 'fatuo'] },
        { t: 'evento', id: 'canoa' },
        { t: 'luta', grupo: ['afogado', 'sapo', 'fatuo'] },
        { t: 'fogueira' },
        { t: 'luta', grupo: ['afogado', 'sapo', 'fatuo', 'bruxa'] },
        { t: 'evento', id: 'cogumelos' },
        { t: 'chefe', grupo: ['rainha', 'bruxa'] },
      ],
    },
    // abre ao vencer o pântano na profundidade 2; o prêmio é fragmento de estrela (troca uma habilidade)
    torre: {
      nome: 'Torre do Astrônomo', intro: 'Ele parou o céu para que o último dia nunca chegue. Quando um inimigo preparar um golpe, atordoe ou se proteja.', abre: ['pantano', 3],
      chefe: ['O Astrônomo', 'Ele sabe o dia da sua morte. É hoje'], vitoria: 'O céu andou uma hora', derrota: 'Derrota na torre', saque: 2, forca: 126.7, estrela: 1, dica: 'Inimigo preparando golpe: atordoe ou se proteja',
      fases: [
        { nome: 'Escada Apagada', tipo: 'chegar', salas: [0, 'evento', 1, 'fogueira', 1], forca: .79, premio: { cartas: 1 } },
        { nome: 'Sala das Engrenagens', tipo: 'elite', salas: [1, 'evento', 1, 'fogueira', 'elite'], elite: ['automor', 'livro', 'prisma'], forca: .93, premio: { estrelas: 1 } },
        { nome: 'Biblioteca da Conta', tipo: 'item', salas: [1, 'item', 'item', 'fogueira', 2, 'item'], item: 'Página', guardas: [['livro', 'livro'], ['livro', 'aprendiz'], ['automato', 'prisma']], forca: .91, premio: { ouro: 450, ferro: 60 } },
        { nome: 'O Relógio Parado', tipo: 'elite', salas: [1, 'evento', 2, 'fogueira', 2, 'elite'], elite: ['automato', 'ultimahora'], forca: 1.04, premio: { cartas: 1 } },
      ],
      passos: [
        { t: 'luta', grupo: ['livro', 'livro', 'prisma'] },
        { t: 'evento', id: 'luneta' },
        { t: 'luta', grupo: ['automato', 'livro', 'aprendiz'] },
        { t: 'fogueira' },
        { t: 'luta', grupo: ['automato', 'livro', 'aprendiz', 'prisma'] },
        { t: 'evento', id: 'relogio' },
        { t: 'chefe', grupo: ['astronomo', 'aprendiz'] },
      ],
    },
    // abre ao vencer a torre na profundidade 2; o prêmio é brasa real (têmpera: atributo permanente)
    fornalha: {
      nome: 'Fornalha do Rei', intro: 'O Rei veste uma armadura que nunca esfria. Gelo e impacto quebram duas placas, e sem placas o inimigo perde a vez.', abre: ['torre', 3],
      chefe: ['O Rei de Brasa', 'Ajoelhe, ou vire lenha'], vitoria: 'Uma brasa de volta', derrota: 'Derrota na fornalha', saque: 2.5, forca: 146, brasa: 1, dica: 'Gelo e impacto quebram 2 placas de uma vez',
      fases: [
        { nome: 'Portão das Carroças', tipo: 'chegar', salas: [0, 'evento', 1, 'fogueira', 1], forca: .78, premio: { cartas: 1 } },
        { nome: 'A Cozinha', tipo: 'elite', salas: [1, 'evento', 1, 'fogueira', 'elite'], elite: ['salamandra', 'cozinheiro', 'carvao'], forca: .95, premio: { brasas: 1 } },
        { nome: 'Lareira do Palácio', tipo: 'item', salas: [1, 'item', 'item', 'fogueira', 2, 'item'], item: 'Lanterna', guardas: [['salamandra', 'carvao'], ['salamandra', 'ferreiro'], ['escoria', 'carvao']], forca: .88, premio: { ouro: 600, ferro: 80 } },
        { nome: 'Forja de Áurea', tipo: 'elite', salas: [1, 'evento', 2, 'fogueira', 2, 'elite'], elite: ['couracado', 'carvao', 'ferreiro'], forca: 1, premio: { cartas: 1 } },
      ],
      passos: [
        { t: 'luta', grupo: ['salamandra', 'carvao', 'salamandra'] },
        { t: 'evento', id: 'bigorna' },
        { t: 'luta', grupo: ['escoria', 'carvao', 'ferreiro'] },
        { t: 'fogueira' },
        { t: 'luta', grupo: ['escoria', 'salamandra', 'carvao', 'ferreiro'] },
        { t: 'evento', id: 'cadinho' },
        { t: 'chefe', grupo: ['rei', 'ferreiro'] },
      ],
    },
  };
  // outros grupos que podem aparecer em cada luta; o último é o do chefe
  const VARIA = {
    cripta: [[['rato', 'rato', 'arqueiro'], ['esqueleto', 'esqueleto', 'rato'], ['rato', 'rato', 'rato']], [['esqueleto', 'rato', 'cultista'], ['esqueleto', 'arqueiro', 'arqueiro'], ['rato', 'rato', 'rato', 'arqueiro']],
      [['rato', 'rato', 'cultista', 'arqueiro'], ['esqueleto', 'cultista', 'cultista'], ['esqueleto', 'esqueleto', 'arqueiro', 'arqueiro']], [['coveiro', 'arqueiro']]],
    pantano: [[['sapo', 'sapo', 'fatuo'], ['fatuo', 'fatuo', 'fatuo'], ['afogado', 'fatuo']], [['sapo', 'sapo', 'bruxa'], ['afogado', 'fatuo', 'fatuo'], ['afogado', 'sapo', 'bruxa']],
      [['afogado', 'afogado', 'bruxa'], ['sapo', 'sapo', 'fatuo', 'bruxa'], ['afogado', 'fatuo', 'fatuo', 'bruxa']], [['rainha', 'fatuo']]],
    torre: [[['livro', 'livro', 'livro'], ['livro', 'aprendiz'], ['automato', 'prisma']], [['automato', 'prisma', 'aprendiz'], ['livro', 'livro', 'aprendiz'], ['automato', 'livro', 'prisma']],
      [['automato', 'automato', 'prisma'], ['livro', 'livro', 'aprendiz', 'prisma'], ['automato', 'livro', 'livro', 'aprendiz']], [['astronomo', 'livro']]],
    fornalha: [[['salamandra', 'salamandra'], ['carvao', 'carvao', 'ferreiro'], ['escoria', 'carvao']], [['salamandra', 'carvao', 'ferreiro'], ['escoria', 'salamandra', 'carvao'], ['escoria', 'carvao', 'carvao']],
      [['escoria', 'salamandra', 'salamandra'], ['escoria', 'escoria', 'ferreiro'], ['salamandra', 'salamandra', 'carvao', 'ferreiro']], [['rei', 'carvao']]],
  };
  const EVENTOS_GERAIS = ['perdido', 'bau', 'braseiro'];
  // Evento: o preço está sempre à vista e o prêmio é certo; o mistério é o que tem dentro do item. Sem sorteio de castigo.
  // paga e da: vida (% da vida de cada um), fogo, ouro, cura (%), item [ouro, ferro], bon [atributo, valor], carta.
  // cl: essa classe no time faz sem pagar. mais: preços em vida para insistir depois da primeira vez.
  const lenha = n => ({ n, da: { fogo: 2 } });
  const EVENTOS = {
    altar: { t: 'Altar do sineiro', txt: 'A tigela pede alguma coisa em troca.', ops: [{ n: 'Fazer uma oferenda', paga: { ouro: 40 }, da: { cura: 30, bon: ['defesa', 15] }, cl: 'curandeira' }, { n: 'Saquear as velas', paga: { vida: 8 }, da: { item: [0, 13] } }, lenha('Acender a tocha')] },
    perdido: { t: 'Alguém no escuro', txt: 'A tocha está quase no fim.', ops: [{ n: 'Dividir a chama', paga: { fogo: 3 }, da: { carta: 1 }, cl: 'mesma' }, { n: 'Seguir os rastros', paga: { vida: 10 }, da: { item: [60, 8] } }, lenha('Juntar as tochas')] },
    braseiro: { t: 'Braseiro frio', txt: 'Alguém parou aqui, há muito tempo.', ops: [{ n: 'Acender e sentar em volta', paga: { fogo: 2 }, da: { cura: 35 }, cl: 'curandeira' }, { n: 'Arrancar as grades', paga: { vida: 8 }, da: { item: [0, 13] } }, lenha('Juntar as brasas')] },
    sarcofago: { t: 'Sarcófago lacrado', txt: 'A tampa está riscada por dentro.', ops: [{ n: 'Abrir à força', paga: { vida: 10 }, da: { item: [60, 8] }, cl: 'guerreiro' }, lenha('Fazer lenha da tampa')] },
    canoa: { t: 'Canoa encalhada', txt: 'Há um baú no fundo alagado.', ops: [{ n: 'Mergulhar o braço', paga: { vida: 10 }, da: { item: [60, 8] }, cl: 'cacador' }, lenha('Fazer lenha da canoa')] },
    bau: { t: 'Baú de três trancas', txt: 'Cada tranca morde mais forte que a anterior.', ops: [{ n: 'Abrir uma tranca', paga: { vida: 8 }, da: { item: [45, 6] }, cl: 'ladina', mais: [12, 20] }, lenha('Pôr fogo nele')] },
    cadinho: { t: 'Cadinho de ouro', txt: 'Coroas antigas derretem devagar lá dentro.', ops: [{ n: 'Pescar uma coroa', paga: { vida: 8 }, da: { item: [60, 0] }, cl: 'alquimista', mais: [12, 20] }, lenha('Acender a tocha nele')] },
    luneta: { t: 'Luneta apontada', txt: 'A lente aponta para a próxima sala.', ops: [{ n: 'Olhar pela lente', paga: { fogo: 1 }, da: { bon: ['critico', 20] }, cl: 'arcanista' }, { n: 'Desmontar a luneta', paga: { vida: 10 }, da: { item: [50, 10] } }, lenha('Queimar o tripé')] },
    relogio: { t: 'Relógio parado', txt: 'O pêndulo treme, como se quisesse voltar.', ops: [{ n: 'Girar para trás', paga: { fogo: 3 }, da: { cura: 50 }, cl: 'arcanista' }, { n: 'Tirar as engrenagens', paga: { vida: 8 }, da: { item: [0, 13] } }, lenha('Queimar a caixa')] },
    bigorna: { t: 'Bigorna do Rei', txt: 'O ferro em cima dela ainda está vermelho.', ops: [{ n: 'Temperar as armas', paga: { fogo: 1 }, da: { bon: ['dano', 5] }, cl: 'guerreiro' }, { n: 'Arrastar os lingotes', paga: { vida: 8 }, da: { item: [0, 13] } }, lenha('Acender a tocha no ferro')] },
    cogumelos: { t: 'Roda de cogumelos', txt: 'Os azuis brilham. Os vermelhos parecem observar.', ops: [{ n: 'Cozinhar os azuis', paga: { fogo: 2 }, da: { cura: 40 }, cl: 'alquimista' }, { n: 'Cavar embaixo da roda', paga: { vida: 10 }, da: { item: [60, 8] } }, lenha('Queimar os secos')] },
  };
  // monta as 7 salas de uma descida: grupos, eventos e parte da ordem mudam; fogueira no meio e chefe no fim, sempre
  const CUSTO_ITEM = 3; // chama para pegar um item sem lutar
  const fasesDe = id => [...(MASMORRAS[id].fases || []), { nome: MASMORRAS[id].chefe[0], tipo: 'chefe', forca: 1 }];
  // fases já vencidas; vencer o chefe na profundidade 1 vence todas, e por isso saves antigos já entram com o mapa completo
  const vencidas = (e, id) => { const n = fasesDe(id).length, v = e.fases && e.fases[id]; return fundo(e, id) > 1 ? n : Number.isInteger(v) ? limita(v, 0, n - 1) : 0; };
  // prêmio da primeira vitória; devolve o que deu, ou null se a fase já tinha sido vencida
  function venceFase(e, id, i) {
    const f = fasesDe(id)[i]; if (f.tipo === 'chefe' || i !== vencidas(e, id)) return null;
    e.fases = { ...e.fases, [id]: i + 1 };
    const { cartas = 0, ouro = 0, ferro = 0 } = f.premio, novas = [];
    e.ouro += ouro; e.ferro += ferro;
    const rel = {}; for (const k of RELIQUIAS) if (f.premio[k]) { rel[k] = f.premio[k]; e[k] = (e[k] || 0) + rel[k]; }
    for (let k = 0; k < cartas; k++) if (e.cartas.length < ROSTER_MAX) { const c = novaCarta(); e.cartas.push(c); novas.push(c.id); } else e.ouro += PRECO_CARTA;
    return { ouro, ferro, cartas: novas, rel };
  }
  function sorteiaFase(id, f) {
    const { passos } = MASMORRAS[id], lutas = passos.filter(p => p.t === 'luta'), evs = embaralha([...passos.filter(p => p.t === 'evento').map(p => p.id), ...EVENTOS_GERAIS]);
    return f.salas.map(q => {
      if (q === 'evento') { const e = evs.pop(); return { t: 'evento', id: e, ...(e === 'perdido' ? { cl: sorteia(Object.keys(CLASSES)) } : {}) }; }
      return q === 'fogueira' ? { t: q } : q === 'item' ? { t: q, grupo: sorteia(f.guardas) } : q === 'elite' ? { t: q, grupo: f.elite } : { t: 'luta', grupo: sorteia([lutas[q].grupo, ...VARIA[id][q]]) };
    });
  }
  function sorteiaDescida(id, i) {
    const f = fasesDe(id)[i]; if (f && f.salas) return sorteiaFase(id, f);
    const { passos } = MASMORRAS[id], l = passos.filter(p => p.grupo).map((p, i) => ({ t: p.t, grupo: sorteia([p.grupo, ...VARIA[id][i]]) }));
    const ev = embaralha([...passos.filter(p => p.t === 'evento').map(p => p.id), ...EVENTOS_GERAIS]).slice(0, 2).map(e => ({ t: 'evento', id: e, ...(e === 'perdido' ? { cl: sorteia(Object.keys(CLASSES)) } : {}) }));
    return [l[0], ...(chance(50) ? [ev[0], l[1]] : [l[1], ev[0]]), { t: 'fogueira' }, ...(chance(50) ? [ev[1], l[2]] : [l[2], ev[1]]), l[3]];
  }

  // ---------- chama ----------
  // o grupo gasta a chama para bater mais forte ou levantar quem caiu; com pouca chama o perigo e o saque crescem
  const CHAMA = { max: 10, inflama: 2, levanta: 5, fogueira: 5, forca: 1.7, andarCura: .5, andarChama: 5, andarSaque: .5 };
  const LUZ = [{ nome: 'Chama viva', min: 6, perigo: 1, saque: 1 }, { nome: 'Chama fraca', min: 3, perigo: 1.1, saque: 1.2 }, { nome: 'Quase no escuro', min: 0, perigo: 1.25, saque: 1.5 }];
  const luz = n => LUZ.find(l => n >= l.min);
  // quem guarda a chama e os caídos de um lado: a batalha é do jogador; na arena, b.rival é o do outro time
  const dono = (b, l) => (l === 'h' ? b : b.rival), chamaDe = (b, l) => dono(b, l)?.chama;
  // pouca chama fortalece o outro lado e acende o traço de quem gosta do escuro
  const sombreia = b => { for (const l of ['h', 'i']) { const n = chamaDe(b, l), m = chamaDe(b, outro(l)); for (const u of b[l]) { u.sombra = m == null ? 1 : luz(m).perigo; u.escuro = n != null && luz(n) !== LUZ[0]; u.abre = b.rodada < 2; } } };
  const podeInflamar = (b, u) => chamaDe(b, u.lado) >= CHAMA.inflama && !u.brasa;
  const podeLevantar = (b, l = 'h') => chamaDe(b, l) >= CHAMA.levanta && dono(b, l).caidos.length > 0 && b[l].length > 0;
  function inflama(b, u) { if (!podeInflamar(b, u)) return false; dono(b, u.lado).chama -= CHAMA.inflama; u.brasa = true; sombreia(b); return true; }
  // vida de quem é levantado, na luta ou entre as salas: a árvore e o traço somam
  const vidaLevanta = u => Math.min(u.max, Math.round(u.max * (35 + (u.bon?.volta || 0) + (TRACOS[u.traco]?.volta || 0)) / 100));
  function levanta(b, l = 'h') {
    if (!podeLevantar(b, l)) return null;
    const d = dono(b, l), u = d.caidos.pop(); d.chama -= CHAMA.levanta; u.vida = vidaLevanta(u); u.st = []; u.brasa = false;
    b[l].push(u); b[l].sort((p, q) => d.ordem.indexOf(p) - d.ordem.indexOf(q)); sombreia(b);
    return u;
  }
  // Auto: levanta quem caiu e guarda o resto para o chefe, sem deixar escurecer antes da hora
  function autoChama(b, u) {
    if (podeLevantar(b, u.lado)) return 'levanta';
    const l = b[outro(u.lado)], acaba = l.reduce((t, x) => t + x.vida, 0) < l.reduce((t, x) => t + x.max, 0) * .4;
    return !b.reforco && podeInflamar(b, u) && (chamaDe(b, u.lado) - CHAMA.inflama >= LUZ[0].min || acaba) ? 'inflama' : null;
  }

  // profundidade aberta em cada masmorra (a da cripta fica em e.prof desde os primeiros saves)
  const fundo = (e, id) => id === 'cripta' ? e.prof : (e.fundo && e.fundo[id]) || 1;
  // afiar as armas na fogueira: dano extra até o fim da descida
  const afia = cs => 2 + Math.floor(cs.reduce((t, c) => t + c.nivel, 0) / cs.length / 5);
  // perigo de uma descida para este time: dano x vida do grupo contra a força da masmorra, medido em simulação com o Auto.
  // Fácil = vence umas 9 de cada 10; Arriscado = mais da metade; Perigoso = menos que isso
  const PERIGO = ['Fácil', 'Arriscado', 'Perigoso'];
  const pesoArte = p => p.peso ?? (p.bon ? 0 : .02); // peças que não aparecem em vida, dano, defesa e crítico: cada uma vale uns 2% a mais de força, medido em simulação
  const forcaTime = (cartas, bon = {}) => {
    const l = cartas.map(c => ({ c, a: atributos(c, bon) })), t = f => l.reduce((x, y) => x + f(y), 0);
    return Math.sqrt(t(({ c, a }) => a.dano * (1 + a.critico / 200) * c.skills.reduce((x, s) => x + 1 + (nivelSkill(s.xp) - 1) * .15, 0) / c.skills.length) * t(({ a }) => a.vida / (1 - a.defesa / 100))) * (1 + (mediaNivel(cartas) - 5) * .017 + cartas.flatMap(artesDe).reduce((x, p) => x + pesoArte(p), 0)); // precisão, esquiva e resistência também sobem com o nível
  };
  // melhorias que não aparecem em vida, dano, defesa e crítico, com o valor de cada uma no máximo; a árvore cheia vale uns 30% a mais de força, medido em simulação
  const APOIO = { curaP: 35, veloc: 3, esquiva: 7, resist: 15, dot: 100, carrasco: 1, fatal: 1, ultima: 1, curativo: 6, iniciativa: 1 };
  const apoio = bon => 1 + .3 * Object.entries(APOIO).reduce((t, [k, v]) => t + Math.min(1, (bon?.[k] || 0) / v), 0) / Object.keys(APOIO).length;
  const folga = (cartas, bon, id, prof, vida = 1, fase = fasesDe(id).length - 1) => forcaTime(cartas, bon) * apoio(bon) * Math.sqrt(vida) * (cartas.some(c => c.classe === 'curandeira') ? 1 : .92) / (MASMORRAS[id].forca * fasesDe(id)[fase].forca * forca(prof));
  const perigo = (cartas, bon, id, prof, vida, fase) => { const f = folga(cartas, bon, id, prof, vida, fase); return f >= 1.17 ? 0 : f >= 1 ? 1 : 2; };
  // nível recomendado: o menor em que o time padrão, sem melhorias e com habilidades na altura do nível, acha Fácil esta fase e todas as anteriores.
  // Vence umas 9 de cada 10 no Auto. Passa de NIVEL_MAX quando só nível não basta.
  const _rec = {}, XP_HAB_NIVEL = 45;
  function nivelRec(id, prof = 1, fase = fasesDe(id).length - 1) {
    const k = [id, prof, fase].join(); if (k in _rec) return _rec[k];
    for (let n = fase ? nivelRec(id, prof, fase - 1) : 0; ; n++) {
      const time = ['guerreiro', 'ladina', 'arcanista', 'curandeira'].map(classe => ({ classe, nivel: n, skills: [0, 1, 2].map(() => ({ xp: n * XP_HAB_NIVEL })) }));
      if (n >= 60 || perigo(time, {}, id, prof, 1, fase) === 0) return _rec[k] = n;
    }
  }
  // herói muito acima do recomendado: basta um no time para XP e saque caírem pela metade. Nível baixo não tem punição, só aviso
  const ACIMA = 3, CORTE = .5;
  const fortes = (cartas, id, prof, fase) => cartas.filter(c => c.nivel > nivelRec(id, prof, fase) + ACIMA);
  const corte = (cartas, id, prof, fase) => (fortes(cartas, id, prof, fase).length ? CORTE : 1);
  // prêmio contado em unidade: com corte, a metade fica guardada em e.meio até completar um inteiro (1 a cada 2 vitórias)
  function meioPremio(e, chave, n, corte = 1) {
    if (corte === 1) return n;
    const t = ((e.meio && e.meio[chave]) || 0) + n * corte, i = Math.floor(t);
    e.meio = { ...e.meio, [chave]: t - i };
    return i;
  }
  const aberta = (e, id) => { const a = MASMORRAS[id].abre; return !a || fundo(e, a[0]) >= a[1]; };

  // ---------- árvore de melhorias ----------
  // Cada nó: nome, ícone, níveis, ganho POR NÍVEL.
  // Em cada ramo o nó 0 é o tronco; 1-4 e 5-8 são dois caminhos, e o último de cada um (4 e 8) é um nó mestre, que também pede um badalo.
  const RAMOS = {
    ofensivo: { nome: 'Ofensivo', cor: '#e0524a', nos: [
      ['Gume', 'espada', 4, { danoP: 1 }],
      ['Braço Firme', 'martelo', 5, { danoP: 1 }], ['Ferida Aberta', 'sangue', 5, { dot: 20 }], ['Fúria', 'grito', 6, { danoP: 1 }], ['Carrasco', 'olho', 1, { carrasco: 1 }],
      ['Olho Vivo', 'faca', 3, { critico: 2 }], ['Mira', 'olho', 4, { precisao: 2 }], ['Ponto Fraco', 'punhal', 4, { critico: 1 }], ['Golpe Fatal', 'raio', 1, { fatal: 1 }]] },
    defensivo: { nome: 'Defensivo', cor: '#7ec8ff', nos: [
      ['Vigor', 'cura', 5, { vidaP: 1 }],
      ['Couraça', 'escudo', 3, { defesa: 1 }], ['Corpo de Pedra', 'cura', 7, { vidaP: 1 }], ['Muralha', 'escudo', 4, { defesa: 1 }], ['Última Brasa', 'fogo', 1, { ultima: 1 }],
      ['Pés Leves', 'bota', 3, { esquiva: 1 }], ['Sangue Frio', 'gelo', 5, { resist: 3, vidaP: 1 }], ['Reflexos', 'fumaca', 4, { esquiva: 1 }], ['Curativos', 'gota', 1, { curativo: 6 }]] },
    estrategico: { nome: 'Estratégico', cor: '#b48af0', nos: [
      ['Passo Rápido', 'bota', 1, { veloc: 1 }],
      ['Mãos de Cura', 'cura', 5, { curaP: 3 }], ['Ritmo', 'passar', 1, { veloc: 1 }], ['Fé', 'sol', 5, { curaP: 4 }], ['Iniciativa', 'raio', 1, { iniciativa: 1, veloc: 1 }],
      ['Boa Lenha', 'fogo', 5, { fogueira: 3 }], ['Enfermaria', 'gota', 6, { volta: 5 }], ['Fôlego', 'grito', 1, { volta: 15 }], ['Mestre das Cartas', 'mao', 1, { mestre: 30 }]] },
    loot: { nome: 'Loot', cor: '#ffd35a', nos: [
      ['Batedores', 'ouro', 5, { estrada: 2 }],
      ['Atalhos', 'bota', 5, { estrada: 3 }], ['Sucateiros', 'ferro', 6, { ferro: 5 }], ['Rota Comercial', 'ouro', 5, { estrada: 5 }], ['Vigília', 'sol', 1, { vigilia: 1 }],
      ['Bolsos Fundos', 'mao', 5, { saque: 3 }], ['Boa Fama', 'grito', 5, { desconto: 10 }], ['Pé de Cabra', 'martelo', 5, { saque: 4 }], ['Relicário', 'area', 1, { relicario: 1 }]] },
  };
  const TXT_NO = {
    danoP: v => `+${v}% de dano do grupo`, dot: v => `${v}% de chance de sangramento, veneno e queimadura causarem +1 por turno`, critico: v => `+${v}% de chance crítica`, precisao: v => `+${v}% de precisão`,
    carrasco: () => '+30% de dano em inimigos com menos de 35% da vida', fatal: () => 'Críticos causam o dobro do dano, em vez de 50% a mais',
    vidaP: v => `+${v}% de vida do grupo`, defesa: v => `+${v}% de defesa`, esquiva: v => `+${v}% de esquiva`, resist: v => `+${v}% de resistência a efeitos ruins`,
    ultima: () => 'Uma vez por luta, o primeiro herói que cairia fica com 1 de vida', curativo: v => `Todos curam ${v}% da vida depois de cada luta`,
    veloc: v => `+${v} de velocidade`, curaP: v => `Curas ${v}% mais fortes`, iniciativa: () => 'O grupo inteiro age primeiro na primeira rodada', fogueira: v => `A fogueira cura +${v}%`,
    volta: v => `Quem é levantado volta com +${v}% de vida`, mestre: v => `Na fusão, habilidades iguais ganham +${v} XP`,
    estrada: v => `+${v}% de ouro e ferro na estrada`, ferro: v => `+${v}% de ferro na estrada`, vigilia: () => 'A caravana rende por até 16 h com o jogo fechado, em vez de 8 h',
    saque: v => `+${v}% de ouro e ferro nas masmorras`, desconto: v => `O booster custa ${v} de ouro a menos`, relicario: () => 'O Coveiro dá duas cartas em vez de uma',
  };
  const NOS = Object.entries(RAMOS).flatMap(([ramo, r]) => r.nos.map(([nome, icone, max, ef], i) => {
    // os dois caminhos se ligam no terceiro nó (3 e 7), dando mais de uma rota
    const de = i === 0 ? [] : i === 1 || i === 5 ? [0] : i === 3 ? [2, 7] : i === 7 ? [6, 3] : [i - 1];
    return { id: ramo + i, ramo, i, nome, icone, max, ef, mestre: i === 4 || i === 8, de: de.map(d => ramo + d) };
  }));
  const noDe = id => NOS.find(n => n.id === id);
  const descreveNo = (no, nv) => Object.entries(no.ef).map(([k, v]) => TXT_NO[k](v * nv)).join(' e ');
  // estado.arvore = { id do nó: nível }
  const nivelNo = (arvore, id) => arvore[id] || 0;
  const cheio = (arvore, id) => nivelNo(arvore, id) >= noDe(id).max;
  const bonus = (arvore, fogo = 0) => { const b = fogo ? { danoP: fogo, vidaP: fogo } : {}; for (const [id, nv] of Object.entries(arvore)) for (const [k, v] of Object.entries(noDe(id).ef)) b[k] = (b[k] || 0) + v * nv; return b; };
  // o preço sobe a cada nível comprado, em qualquer ramo: espalhar pontos custa tanto quanto aprofundar
  const custoNo = arvore => { const n = Object.values(arvore).reduce((t, v) => t + v, 1); return { ouro: 20 * n, ferro: 2 * n }; };
  // um nó só abre quando um vizinho está no nível máximo
  const liberado = (arvore, no) => !cheio(arvore, no.id) && (!no.de.length || no.de.some(d => cheio(arvore, d)));
  // um badalo por profundidade vencida pela primeira vez; cada nó mestre gasta um
  const badalos = e => e.prof - 1 - NOS.filter(n => n.mestre && e.arvore[n.id]).length;
  function acende(e, id) {
    const no = noDe(id), k = custoNo(e.arvore);
    if (!no || !liberado(e.arvore, no) || e.ouro < k.ouro || e.ferro < k.ferro || (no.mestre && badalos(e) < 1)) return false;
    e.ouro -= k.ouro; e.ferro -= k.ferro; e.arvore[id] = nivelNo(e.arvore, id) + 1;
    return true;
  }

  // Fogo da Caravana: abre com a árvore completa e não tem fim. Cada nível: +1% de dano e de vida para todos
  const arvoreCheia = arvore => NOS.every(n => cheio(arvore, n.id));
  const custoFogo = (n = 0) => ({ ouro: 1000 * (n + 1), ferro: 100 * (n + 1) });
  function alimenta(e) {
    const k = custoFogo(e.fogo);
    if (!arvoreCheia(e.arvore) || e.ouro < k.ouro || e.ferro < k.ferro) return false;
    e.ouro -= k.ouro; e.ferro -= k.ferro; e.fogo = (e.fogo || 0) + 1;
    return true;
  }

  // ---------- cartas ----------
  const NOMES = {
    guerreiro: ['Bráulio', 'Teodor', 'Ulrico', 'Dante', 'Osvaldo', 'Gaspar'],
    ladina: ['Mirra', 'Vésper', 'Zilda', 'Corva', 'Nina', 'Salina'],
    alquimista: ['Dália', 'Petra', 'Ramona', 'Quitéria', 'Jade', 'Olga'],
    cacador: ['Tobias', 'Baltazar', 'Rufo', 'Simão', 'Elói', 'Caetano'],
    arcanista: ['Ícaro', 'Belmiro', 'Anselmo', 'Quirino', 'Lázaro', 'Orfeu'],
    curandeira: ['Aurora', 'Celeste', 'Irma Dalva', 'Serena', 'Lúcia', 'Perpétua'],
    ceifeira: ['Alzira', 'Joaquina', 'Trigueira'],
    carcereiro: ['Aldabra', 'Ferrão', 'Cadeno'],
    infernal: ['Lilit', 'Zara', 'Morgana'],
  };
  // Skin: sorteada quando o herói chega e gravada nele; daí em diante só muda se o jogador trocar. Mítica tem visual próprio.
  const SKINS = { guerreiro: ['guerreiro'], ladina: ['ladina', 'ladina2'], alquimista: ['alquimista', 'alquimista2'], cacador: ['cacador', 'cacador2'], arcanista: ['arcanista', 'arcanista2'], curandeira: ['curandeira', 'curandeira2'], ceifeira: ['ceifeira'], carcereiro: ['carcereiro', 'carcereiro2', 'carcereiro3'], infernal: ['infernal'] };
  // carta de antes da skin gravada: o nome decidia, e continua com o visual que já tinha
  const NOMES_B = ['Mirra', 'Zilda', 'Salina', 'Belmiro', 'Anselmo', 'Lázaro', 'Celeste', 'Lúcia', 'Irma Dalva', 'Baltazar', 'Simão', 'Caetano', 'Petra', 'Quitéria', 'Jade'];
  const skinDe = c => c.unico || (SKINS[c.classe].includes(c.skin) ? c.skin : SKINS[c.classe][+NOMES_B.includes(c.nome)] || c.classe);
  const XP_SKILL = [0, 100, 250, 450, 700]; // XP total para os níveis 1..5
  const nivelSkill = xp => XP_SKILL.filter(v => xp >= v).length;
  const NIVEL_MAX = 10;
  const xpNivel = n => 40 + n * 60 + n * n * 25;
  // ganho por luta na profundidade 1 da cripta; masmorra e profundidade multiplicam
  const SAQUE = { luta: { ouro: 45, ferro: 6, xp: 14 }, elite: { ouro: 90, ferro: 16, xp: 22 }, chefe: { ouro: 150, ferro: 30, xp: 34 } };
  // quem ficou ganha metade do XP; quem está 2 níveis ou mais atrás do time ganha inteiro, para alcançar
  const xpReserva = (c, foram, xp) => Math.round(xp * (c.nivel + 2 <= foram.reduce((t, x) => t + x.nivel, 0) / foram.length ? 1 : .5));
  const ROSTER_MAX = 40;
  // raridade é o nível em que a carta começa; o teto e os atributos são os mesmos para todas
  const RARIDADES = [{ nome: 'Comum', chance: 60, nivel: 0 }, { nome: 'Incomum', chance: 27, nivel: 2 }, { nome: 'Rara', chance: 10, nivel: 4 }, { nome: 'Mítica', chance: 3, nivel: 4 }];
  const MITICA = 3, BOOSTER = 3, GARANTIA = 20; // cartas por booster; mítica certa no 20º booster seguido sem nenhuma
  // heróis únicos, um por classe
  const UNICOS = {
    bastiao: { nome: 'Bastião', classe: 'guerreiro', titulo: 'o Último Muro', skill: 'muralha' }, noturna: { nome: 'Noturna', classe: 'ladina', titulo: 'a Lâmina de Vidro', skill: 'vidro' },
    aurea: { nome: 'Áurea', classe: 'alquimista', titulo: 'a Dourada', skill: 'ouroliq' }, alvor: { nome: 'Alvor', classe: 'cacador', titulo: 'o Cervo Branco', skill: 'alcateia' },
    geada: { nome: 'Geada', classe: 'arcanista', titulo: 'o Inverno Antigo', skill: 'inverno' }, cinza: { nome: 'Irmã Cinza', classe: 'curandeira', titulo: 'a Brasa Guardada', skill: 'cinza' },
  };

  // um traço por carta. bon soma nos atributos; lar vale contra os inimigos daquela masmorra; vinga, com menos da metade da vida
  const TRACOS = {
    chefes: { nome: 'Caça-chefes', icone: 'caveira', chefe: 20, etq: '+20% em chefe', txt: '+20% de dano contra chefes e elites' },
    escuro: { nome: 'Filho do escuro', icone: 'olho', escuro: 12, etq: '+12% no escuro', txt: '+12% de dano com a chama abaixo de 6' },
    abrealas: { nome: 'Abre-alas', icone: 'espada', abre: 30, etq: '+30% no início', txt: '+30% de dano na primeira rodada de cada luta' },
    guarda: { nome: 'Guarda da chama', icone: 'fogo', fogo: 50, etq: 'Inflamar +50%', txt: 'Quando inflama, causa e cura 120% a mais, em vez de 70%' },
    robusto: { nome: 'Robusto', icone: 'cura', bon: { vidaP: 8 }, etq: '+8% de vida', txt: '+8% de vida' },
    agil: { nome: 'Pés de gato', icone: 'bota', bon: { esquiva: 5 }, etq: '+5 Esquiva', txt: '+5 de Esquiva' },
    certeiro: { nome: 'Olho vivo', icone: 'mira', bon: { critico: 6 }, etq: '+6 Crítico', txt: '+6 de Crítico' },
    calejado: { nome: 'Calejado', icone: 'frasco', bon: { resist: 12 }, etq: '+12% contra efeitos', txt: '+12% contra efeitos ruins' },
    casca: { nome: 'Casca grossa', icone: 'escudo', bon: { defesa: 5 }, etq: '+5 Defesa', txt: '+5 de Defesa' },
    ligeiro: { nome: 'Sono leve', icone: 'raio', bon: { veloc: 1 }, etq: '+1 Velocidade', txt: '+1 de Velocidade' },
    vingativo: { nome: 'Vingativo', icone: 'sangue', vinga: 15, etq: '+15% ferido', txt: '+15% de dano com menos da metade da vida' },
    sortudo: { nome: 'Cai de pé', icone: 'gota', volta: 30, etq: 'Volta com +30%', txt: 'Quando é levantado, volta com +30% de vida' },
  };
  // ---------- artefatos ----------
  // Uma peça de cada na conta. c.arte = [encaixe da classe, encaixe livre]; o livre aceita peça comum ou outra da classe.
  // de = [masmorra, fase]: cada elite e chefe dá duas ou três, na ordem da lista. bon soma nos atributos; ini vale do começo da luta; mod muda as habilidades;
  // chefe, escuro, abre, vinga e fogo funcionam como nos traços; mata = % da vida recuperada ao derrotar
  const ARTEFATOS = {
    dente: { nome: 'Dente de Lobo', de: ['cripta', 1], mata: 20, txt: 'Ao derrotar um inimigo, recupera 20% da vida' },
    elmo: { nome: 'Elmo de Chumbo', classe: 'guerreiro', de: ['cripta', 1], bon: { defesa: 8, veloc: -2 }, txt: '+8% de Defesa, −2 de Velocidade' },
    rosario: { nome: 'Rosário Pesado', classe: 'curandeira', de: ['cripta', 3], peso: .05, bon: { curaP: 20, danoP: -20 }, txt: '+20% de cura, −20% de dano' },
    adaga: { nome: 'Adaga de Vidro', classe: 'ladina', de: ['cripta', 3], bon: { danoP: 24, vidaP: -8 }, txt: '+24% de dano, −8% de vida' },
    prego: { nome: 'Prego de Caixão', de: ['cripta', 4], chefe: 30, txt: '+30% de dano contra chefes e elites' },
    cajado: { nome: 'Cajado Trincado', classe: 'arcanista', de: ['cripta', 4], bon: { danoP: 20, defesa: -8 }, txt: '+20% de dano, −8% de Defesa' },
    cicuta: { nome: 'Frasco de Cicuta', classe: 'ladina', de: ['pantano', 1], mod: s => ({ ef: s.ef?.map(e => (DOTS.includes(e.t) ? { ...e, v: e.v + 3 } : e)) }), txt: 'Veneno e sangramento: +3 de dano por turno' },
    avental: { nome: 'Avental de Couro', classe: 'alquimista', de: ['pantano', 1], bon: { vidaP: 18, danoP: -8 }, txt: '+18% de vida, −8% de dano' },
    amuleto: { nome: 'Amuleto de Osso', de: ['pantano', 3], peso: .01, bon: { resist: 30, vidaP: 8 }, txt: '+30% contra efeitos ruins, +8% de vida' },
    aguabenta: { nome: 'Água Benta', classe: 'curandeira', de: ['pantano', 3], mod: s => (s.cura ? { limpa: 1 } : {}), txt: 'Toda cura também tira efeitos ruins' },
    estandarte: { nome: 'Estandarte Rasgado', classe: 'guerreiro', de: ['pantano', 4], ini: [['defesa', 20], ['ameaca', 40]], txt: 'Nos 2 primeiros turnos: +20% de Defesa e atrai os golpes' },
    arcopesado: { nome: 'Arco Pesado', classe: 'cacador', de: ['pantano', 4], bon: { danoP: 18, veloc: -2 }, txt: '+18% de dano, −2 de Velocidade' },
    botas: { nome: 'Botas do Mensageiro', de: ['torre', 1], peso: .02, bon: { veloc: 3 }, txt: '+3 de Velocidade' },
    mistura: { nome: 'Mistura Instável', classe: 'alquimista', de: ['torre', 1], mod: s => ({ ef: s.ef?.map(e => (DOTS.includes(e.t) ? { ...e, n: e.n + 2 } : e)) }), txt: 'Veneno e queimadura duram 2 turnos a mais' },
    lente: { nome: 'Lente Negra', classe: 'arcanista', de: ['torre', 3], mod: s => (s.fura ? { fura: 1, mult: s.mult * 1.2 } : {}), txt: 'Ataques que furam a Defesa ignoram toda ela e causam +20%' },
    aljava: { nome: 'Aljava Dupla', classe: 'cacador', de: ['torre', 3], mod: s => (s.area ? { mult: s.mult * 1.3 } : {}), txt: '+30% de dano nos ataques em área' },
    toco: { nome: 'Toco de Vela', de: ['torre', 4], escuro: 15, txt: '+15% de dano com a chama abaixo de 6' },
    sineta: { nome: 'Sineta de Prece', classe: 'curandeira', de: ['torre', 4], mod: s => (s.alvo === 'grupo' ? { recarga: s.recarga - 2 } : {}), txt: 'Habilidades de grupo recarregam 2 turnos antes' },
    capuz: { nome: 'Capuz da Emboscada', classe: 'ladina', de: ['fornalha', 1], abre: 50, txt: '+50% de dano na primeira rodada de cada luta' },
    cicatriz: { nome: 'Cicatriz de Ferro', classe: 'guerreiro', de: ['fornalha', 1], vinga: 60, txt: '+60% de dano com menos da metade da vida' },
    cinto: { nome: 'Cinto de Frascos', classe: 'alquimista', de: ['fornalha', 3], mod: s => (s.recarga ? { recarga: s.recarga - 1 } : {}), txt: 'Habilidades recarregam 1 turno antes' },
    coruja: { nome: 'Olho de Coruja', classe: 'cacador', de: ['fornalha', 3], mod: s => (s.mult ? { caca: (s.caca || 0) + .3 } : {}), txt: '+30% de dano no inimigo marcado' },
    moeda: { nome: 'Moeda Furada', de: ['fornalha', 4], ini: [['esquiva', 30]], txt: 'Nos 2 primeiros turnos: +30% de Esquiva' },
    brasapresa: { nome: 'Brasa Presa', classe: 'arcanista', de: ['fornalha', 4], fogo: 100, txt: 'Quando inflama, causa 100% a mais' },
    chapeu: { nome: 'Chapéu de Palha', classe: 'ceifeira', de: ['cripta', 3], bon: { vidaP: 10 }, mod: s => (s.maduro ? { firme: 1 } : {}), txt: '+10% de vida, e Ceifar não tira mais a sua Defesa' },
    grilhao: { nome: 'Grilhão de Espinhos', classe: 'carcereiro', de: ['cripta', 4], mod: s => (s.prende || s.elo ? { ef: [...(s.ef || []), { t: 'sangra', v: 3, n: 3, ch: 110 }] } : {}), txt: 'Prender ou acorrentar também faz sangrar' },
    fole: { nome: 'Fole de Couro', classe: 'infernal', de: ['pantano', 1], bon: { danoP: 12 }, mod: s => (s.recolhe ? { recolhe: s.recolhe + 1 } : {}), txt: '+12% de dano, e a Lançada recolhe 1 de chama a mais' },
    laminacurva: { nome: 'Lâmina Curva', classe: 'ceifeira', de: ['pantano', 3], mod: s => (s.maduro ? { maduro: s.maduro + .6 } : {}), txt: 'Ceifar causa +60% em inimigo maduro' },
    chaves: { nome: 'Molho de Chaves', classe: 'carcereiro', de: ['torre', 1], bon: { defesa: 3 }, mod: s => ({ ...(s.prende ? { prende: s.prende + 1 } : {}), ...(s.prendeSolto ? { prendeSolto: s.prendeSolto + 1 } : {}) }), txt: '+3% de Defesa, e prende por 1 ação a mais' },
    oleo: { nome: 'Óleo Negro', classe: 'infernal', de: ['torre', 3], mod: s => (s.mult ? { quente: .4 } : {}), txt: '+40% de dano em inimigo queimando' },
    semente: { nome: 'Saco de Sementes', classe: 'ceifeira', de: ['torre', 4], mod: s => (s.poupa || s.area ? { mult: s.mult * 1.25 } : {}), txt: '+25% de dano em Rente ao Chão e Colheita' },
    capuznegro: { nome: 'Capuz do Carrasco', classe: 'carcereiro', de: ['fornalha', 1], mod: s => (s.mult ? { preso: (s.preso || 0) + .6 } : {}), txt: '+60% de dano em inimigo preso ou acorrentado' },
    ferrete: { nome: 'Ferro de Marcar', classe: 'infernal', de: ['fornalha', 4], mod: s => (s.opc ? { mult: s.mult * 1.2, ef: s.ef.map(e => ({ ...e, v: e.v + 3 })) } : {}), txt: 'Golpes que gastam chama: +20% de dano e queimadura +3 por turno' },
  };
  const DOTS = ['sangra', 'veneno', 'queima'], ARTE_BARRA = 3; // vitórias de uma peça para a próxima do mesmo elite ou chefe
  const artesDe = c => (c.arte || []).map(k => ARTEFATOS[k]).filter(Boolean);
  // o encaixe aceita a peça? 0 = da classe, 1 = livre
  const cabeArte = (c, lugar, k) => Object.hasOwn(ARTEFATOS, k) && (ARTEFATOS[k].classe === c.classe || lugar === 1 && !ARTEFATOS[k].classe);
  const artesValidas = c => c.arte == null || Array.isArray(c.arte) && c.arte.length === 2 && c.arte.every((k, i) => k === null || cabeArte(c, i, k)) && (!c.arte[0] || c.arte[0] !== c.arte[1]);
  const donoArte = (e, k) => e.cartas.find(c => c.arte?.includes(k));
  // veste a peça, tirando de quem estava com ela; k null só tira
  function vesteArte(e, idCarta, lugar, k = null) {
    const c = e.cartas.find(x => x.id === idCarta);
    if (!c || ![0, 1].includes(lugar) || k !== null && !(e.artes?.[k] && cabeArte(c, lugar, k))) return false;
    if (k) { const d = donoArte(e, k); if (d) d.arte = d.arte.map(x => (x === k ? null : x)); }
    c.arte = [c.arte?.[0] ?? null, c.arte?.[1] ?? null]; c.arte[lugar] = k;
    return true;
  }
  // save velho, mexido ou colado: só fica peça que existe, que é da conta e que está em um herói só
  function arrumaArtes(e) {
    e.artes = Object.fromEntries(Object.keys(ARTEFATOS).filter(k => e.artes?.[k]).map(k => [k, 1]));
    e.arteVit = Object.fromEntries(Object.entries(e.arteVit || {}).filter(([, n]) => Number.isFinite(n) && n > 0));
    const usadas = new Set();
    for (const c of e.cartas) if (c.arte && !(artesValidas(c) && c.arte.every(k => k === null || e.artes[k] && !usadas.has(k) && usadas.add(k)))) delete c.arte;
  }
  // peças do elite ou chefe desta fase e quanto falta: { l: ids, prox: a próxima ou undefined, feito: vitórias na barra }
  function artesFase(e, id, fase) {
    const l = Object.keys(ARTEFATOS).filter(k => ARTEFATOS[k].de[0] === id && ARTEFATOS[k].de[1] === fase), n = e.arteVit?.[id + fase] || 0;
    const prox = l.find(k => !e.artes?.[k]);
    return { l, prox, feito: n ? limita(n - 1 - ARTE_BARRA * (l.indexOf(prox) - 1), 0, ARTE_BARRA) : 0 };
  }
  // conta a vitória; devolve a peça ganha ou null. A primeira nunca é cortada; as outras valem meia com o corte
  function ganhaArte(e, id, fase, corte = 1) {
    const { l, prox } = artesFase(e, id, fase); if (!prox) return null;
    const n = e.arteVit?.[id + fase] || 0, v = n ? n + corte : 1;
    e.arteVit = { ...e.arteVit, [id + fase]: v };
    if (v < 1 + ARTE_BARRA * l.indexOf(prox)) return null;
    e.artes = { ...e.artes, [prox]: 1 };
    return prox;
  }
  // bônus da árvore mais o das peças
  const bonDe = (c, bon) => artesDe(c).reduce((t, p) => { if (p.bon) { t = { ...t }; for (const k in p.bon) t[k] = (t[k] || 0) + p.bon[k]; } return t; }, bon);
  // habilidade como o herói a usa: nível, força da cura e o que as peças mudam
  const habDe = (c, s, bon) => artesDe(c).reduce((h, p) => (p.mod ? { ...h, ...p.mod(h) } : h), { ...S[s.id], nv: nivelSkill(s.xp), forca: forcaCura(c, bon) });

  const novoTraco = () => sorteia(Object.keys(TRACOS));
  // traço de dano: vale por situação, nunca por masmorra, para servir em qualquer mapa novo
  const multTraco = (u, x) => 1 + [TRACOS[u.traco], ...artesDe(u)].reduce((v, t) => v + (!t ? 0 : t.chefe && (x.tam > 1 || x.elite) ? t.chefe : t.escuro && u.escuro ? t.escuro : t.abre && u.abre ? t.abre : t.vinga && u.vida * 2 < u.max ? t.vinga : 0), 0) / 100;
  const fogoDe = u => CHAMA.forca + [TRACOS[u.traco], ...artesDe(u)].reduce((v, t) => v + (t?.fogo || 0), 0) / 100; // quanto rende inflamar
  const forcaFogo = u => (u.brasa ? fogoDe(u) : 1);

  function embaralha(l) {
    l = [...l];
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(sorte() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    return l;
  }

  let seq = 0;
  function novaCarta(classe = sorteia(Object.keys(CLASSES)), rar = 0, unico) {
    let ids;
    // toda carta vem com pelo menos um ataque, senão o herói nasce inútil
    do ids = embaralha(CLASSES[classe].skills).slice(0, 3); while (!ids.some(i => S[i].mult));
    const fixa = CLASSES[classe].fixa; if (fixa && !ids.includes(fixa)) ids[0] = fixa;
    if (unico) ids = [UNICOS[unico].skill, ...(S[ids[0]].mult ? ids.slice(0, 2) : [ids.find(i => S[i].mult), ids[0]])];
    return {
      id: Date.now().toString(36) + (seq++) + Math.floor(sorte() * 1e4), classe, nome: unico ? UNICOS[unico].nome : sorteia(NOMES[classe]), rar, ...(unico ? { unico } : { skin: SKINS[classe][Math.floor(Math.random() * SKINS[classe].length)] }), // Math.random e não sorte(): visual não mexe na semente das lutas
      nivel: RARIDADES[rar].nivel, xp: 0, skills: ids.map(id => ({ id, xp: 0 })), traco: novoTraco(),
    };
  }

  // o booster encarece a cada um aberto no dia e volta ao preço base no dia seguinte (o dia é o das missões)
  const PRECO_BOOSTER = 200, SOBE_BOOSTER = 50;
  const abertosHoje = e => (e.boo && e.missoes && e.boo.dia === e.missoes.dia ? e.boo.n : 0);
  const precoBooster = (e, desconto = 0) => PRECO_BOOSTER + SOBE_BOOSTER * abertosHoje(e) - desconto;
  // Abre um booster: põe as cartas na caravana e devolve a lista. e.azar conta os boosters seguidos sem mítica.
  function abreBooster(e) {
    if (e.cartas.length + BOOSTER > ROSTER_MAX) return null;
    const garante = (e.azar || 0) + 1 >= GARANTIA, l = [];
    for (let i = 0; i < BOOSTER; i++) {
      let r = sorte() * 100, rar = RARIDADES.findIndex(q => (r -= q.chance) < 0);
      if (garante && i === BOOSTER - 1 && !l.some(c => c.unico)) rar = MITICA;
      const tem = k => [...e.cartas, ...l].some(k);
      if (rar === MITICA) { // repete herói único só depois de juntar os seis
        const faltam = Object.keys(UNICOS).filter(u => !tem(c => c.unico === u)), u = sorteia(faltam.length ? faltam : Object.keys(UNICOS));
        l.push(novaCarta(UNICOS[u].classe, rar, u)); continue;
      }
      const falta = Object.keys(CLASSES).filter(k => !tem(c => c.classe === k)); // classe que o jogador não tem vem primeiro
      l.push(novaCarta(i === 0 && falta.length ? sorteia(falta) : undefined, rar));
    }
    e.azar = l.some(c => c.unico) ? 0 : (e.azar || 0) + 1;
    e.cartas.push(...l);
    if (e.missoes) e.boo = { dia: e.missoes.dia, n: abertosHoje(e) + 1 };
    return l;
  }

  // Habilidades disponíveis ao fundir: iguais somam XP e ganham XP_FUSAO, uma parte do próximo nível.
  const XP_FUSAO = 40;
  // a habilidade que define o herói: não sai na fusão nem na troca
  const fixaDe = c => (c.unico ? UNICOS[c.unico].skill : CLASSES[c.classe].fixa);
  function opcoesFusao(a, b, extra = 0) {
    const m = new Map();
    for (const s of a.skills) m.set(s.id, { id: s.id, xp: s.xp, igual: false });
    for (const s of b.skills) {
      const x = m.get(s.id);
      if (x) { x.xp += s.xp + XP_FUSAO + extra; x.igual = true; } else m.set(s.id, { id: s.id, xp: s.xp, igual: false });
    }
    return [...m.values()];
  }

  // metade do XP das habilidades que saem, dividida entre as 3 que ficam
  const repasse = (op, escolhidas) => Math.floor(op.reduce((t, o) => t + (escolhidas.includes(o.id) ? 0 : o.xp), 0) / 6);
  const iguais = (a, b) => a.skills.filter(s => b.skills.some(x => x.id === s.id)).length;

  function funde(a, b, escolhidas, extra, traco = a.traco) {
    if (a.classe !== b.classe || a.id === b.id) throw new Error('Só cartas diferentes da mesma classe se fundem');
    if (b.unico && b.unico !== a.unico) throw new Error('Carta mítica não pode ser gasta');
    if (a.skills.some(s => s.id === fixaDe(a)) && !escolhidas.includes(fixaDe(a))) throw new Error('A habilidade principal não pode sair');
    const todas = opcoesFusao(a, b, extra), op = todas.filter(o => escolhidas.includes(o.id)), mais = repasse(todas, escolhidas);
    if (op.length !== 3) throw new Error('Escolha exatamente 3 habilidades');
    if (traco !== a.traco && traco !== b.traco) throw new Error('O traço tem de ser de uma das duas cartas');
    const melhor = b.nivel > a.nivel || (b.nivel === a.nivel && b.xp > a.xp) ? b : a;
    return {
      ...a, traco, rar: Math.max(a.rar || 0, b.rar || 0), nivel: melhor.nivel, xp: melhor.xp, skills: op.map(({ id, xp }) => ({ id, xp: xp + mais })),
      ...(a.arte || b.arte ? { arte: [0, 1].map(i => a.arte?.[i] ?? b.arte?.[i] ?? null) } : {}), // o encaixe vazio fica com a peça da carta gasta
      ...(a.tempera || b.tempera ? { tempera: juntaTempera(a.tempera, b.tempera) } : {}),
    };
  }

  // pérola do pântano: XP direto numa habilidade, sem gastar carta
  const XP_PEROLA = 50;
  function usaPerola(e, idCarta, idSkill) {
    const c = e.cartas.find(x => x.id === idCarta), s = c && c.skills.find(x => x.id === idSkill);
    if (!s || !(e.perolas > 0) || nivelSkill(s.xp) >= XP_SKILL.length) return false;
    e.perolas--; s.xp += XP_PEROLA;
    return true;
  }

  // fragmento de estrela: troca uma habilidade por outra da classe, mantendo o XP
  function trocasDe(c, velha) {
    if (fixaDe(c) === velha) return [];
    const ids = c.skills.map(s => s.id), resto = ids.filter(i => i !== velha);
    return CLASSES[c.classe].skills.filter(n => !ids.includes(n) && [...resto, n].some(i => S[i].mult)); // sobra sempre um ataque
  }
  function trocaSkill(e, idCarta, velha, nova) {
    const c = e.cartas.find(x => x.id === idCarta), s = c && c.skills.find(x => x.id === velha);
    if (!s || !(e.estrelas > 0) || !trocasDe(c, velha).includes(nova)) return false;
    e.estrelas--; s.id = nova;
    return true;
  }

  // brasa real: aumenta um atributo para sempre, com limite por herói. c.tempera = { atributo: vezes }
  const TEMPERA = { vida: 4, dano: 1, defesa: 2, critico: 2, esquiva: 2, resist: 4, precisao: 2, veloc: 1 }, TEMPERA_MAX = 5;
  const temperas = c => Object.values(c.tempera || {}).reduce((t, v) => t + v, 0);
  function tempera(e, idCarta, k) {
    const c = e.cartas.find(x => x.id === idCarta);
    if (!c || !TEMPERA[k] || !(e.brasas > 0) || temperas(c) >= TEMPERA_MAX) return false;
    e.brasas--; c.tempera = { ...c.tempera, [k]: ((c.tempera || {})[k] || 0) + 1 };
    return true;
  }
  // na fusão as têmperas se somam até o limite, primeiro as da carta que fica
  function juntaTempera(a = {}, b = {}) {
    const t = {}; let n = 0;
    for (const o of [a, b]) for (const k in o) for (let i = 0; i < o[k] && n < TEMPERA_MAX; i++, n++) t[k] = (t[k] || 0) + 1;
    return t;
  }

  function ganhaXp(c, v) {
    if (c.nivel >= NIVEL_MAX) return 0;
    let subiu = 0;
    c.xp += v;
    while (c.nivel < NIVEL_MAX && c.xp >= xpNivel(c.nivel)) { c.xp -= xpNivel(c.nivel); c.nivel++; subiu++; }
    if (c.nivel >= NIVEL_MAX) c.xp = 0;
    return subiu;
  }

  // Ordem do grupo: a classe decide, tanque na frente e apoio atrás. Entre iguais, o de maior nível vai à frente.
  const formacao = cartas => [...cartas].sort((a, b) => CLASSES[a.classe].posto - CLASSES[b.classe].posto || b.nivel - a.nivel);

  // vida de quem sai de uma luta vencida: de pé, ninguém fica com menos de 30%; quem caiu fica fora (0) até alguém levantar
  const vidaDepois = (u, bon = {}) => u.vida <= 0 ? 0 : Math.min(u.max, Math.max(u.vida, Math.round(u.max * .3)) + Math.round(u.max * (bon.curativo || 0) / 100));

  function atributos(c, bon = {}) {
    bon = bonDe(c, bon);
    const b = CLASSES[c.classe].base, n = c.nivel, f = 1 + n * .1, q = k => ((c.tempera || {})[k] || 0) * TEMPERA[k], tr = TRACOS[c.traco]?.bon || {}, m = k => (bon[k] || 0) + (tr[k] || 0) + (k in TEMPERA ? q(k) : 0);
    return {
      vida: Math.round(b.vida * f * (1 + m('vidaP') / 100)) + q('vida'), dano: +(b.dano * f * (1 + m('danoP') / 100) + q('dano')).toFixed(1),
      defesa: b.defesa + n + m('defesa'), critico: b.critico + n + m('critico'), esquiva: b.esquiva + n + m('esquiva'), resist: b.resist + n * 2 + m('resist'), precisao: b.precisao + n + m('precisao'), veloc: b.veloc + m('veloc'), ameaca: b.ameaca,
    };
  }

  // ---------- combate ----------
  const forcaCura = (c, bon = {}) => (1 + c.nivel * .1) * (1 + (bonDe(c, bon).curaP || 0) / 100); // quanto o nível e a árvore somam às curas
  const uniHeroi = (c, bon = {}, vida) => {
    const a = atributos(c, bon);
    return { bon: bonDe(c, bon), arte: c.arte, id: c.id, tipo: c.classe, vis: skinDe(c), traco: c.traco, nome: c.nome, lado: 'h', a, max: a.vida, vida: Math.min(a.vida, vida ?? a.vida), tam: 1, acoes: 1, poder: 1 + c.nivel * .1,
      skills: c.skills.map(s => habDe(c, s, bon)), st: artesDe(c).flatMap(p => (p.ini || []).map(([stat, v]) => ({ t: 'buff', stat, v, n: 2 }))), cd: {} };
  };
  // profundidade 1 é a base; cada uma acima deixa os inimigos 12% mais fortes e o saque 12% maior, senão a cripta funda renderia mais que as outras
  const forca = prof => 1 + (prof - 1) * .12;
  const placas = n => ({ t: 'placa', n, v: n }), placa = u => u.st.find(e => e.t === 'placa');
  const uniInimigo = (tipo, prof = 1) => {
    const i = INIMIGOS[tipo], vida = Math.round(i.base.vida * forca(prof));
    return { prof, id: 'i' + (seq++), tipo, nome: i.nome, lado: 'i', a: { ...i.base, dano: i.base.dano * forca(prof) }, max: vida, vida, tam: i.tam || 1, elite: i.elite, acoes: i.acoes || 1, poder: forca(prof),
      skills: i.skills.map(id => ({ ...S[id], nv: 1 })), st: i.placa ? [placas(i.placa)] : [], cd: {}, explode: i.explode, furia: i.furia };
  };

  const tem = (u, k) => (u.bon && u.bon[k]) || 0; // bônus da árvore; inimigo não tem
  // reforco: inimigo que chega nas lutas comuns que demoram, para ninguém segurar o último vivo só para se curar
  const REFORCO = 7;
  const novaBatalha = (herois, inimigos, reforco, chama) => { const b = { h: herois, i: inimigos, reforco, chama, ordem: [...herois], caidos: [], fila: [], rodada: 0 }; sombreia(b); return b; };
  const outro = l => (l === 'h' ? 'i' : 'h');

  // Postos ocupados por uma unidade (inimigos grandes ocupam 2).
  function postos(b, u) {
    let p = 1;
    for (const x of b[u.lado]) { if (x === u) return Array.from({ length: u.tam }, (_, k) => p + k); p += x.tam; }
    return [];
  }
  const ocupa = (b, u, str) => postos(b, u).some(p => str.includes(p));
  const attr = (u, s) => u.a[s] + u.st.reduce((t, e) => t + (e.t === 'buff' && e.stat === s ? e.v : 0), 0);

  const presoPor = u => { const e = u.st.find(q => q.t === 'preso'); return e && e.por.vida > 0 ? e.por : null; }; // quem está na corrente só alcança quem prendeu
  const EF_BOM = e => (e.t === 'buff' && e.v > 0) || e.t === 'tranca';
  // habilidade que gasta chama: sem ela, sai fraca (semFogo) e não queima
  const comFogo = (b, u, s) => (s.opc && !(chamaDe(b, u.lado) >= s.opc) ? { ...s, opc: 0, mult: s.semFogo, ef: [] } : s);
  const custoVida = (u, s) => Math.round(u.max * (s.custo || 0) / 100);
  function alvos(b, u, s) {
    if (s.alvo === 'proprio') return [u];
    if (s.alvo === 'aliado' || s.alvo === 'grupo') return [...b[u.lado]];
    const l = b[outro(u.lado)], p = !s.area && presoPor(u); if (p && l.includes(p)) return [p];
    const ok = l.filter(x => ocupa(b, x, s.em));
    return ok.length ? ok : l.slice(-1); // ninguém nesses postos: acerta o último da fila, senão a luta pode nunca acabar
  }
  const lotado = (b, l) => b[l].reduce((t, u) => t + u.tam, 0) >= 4;
  const podeUsar = (b, u, s) => !(u.cd[s.id] > 0) && (!s.de || ocupa(b, u, s.de)) && alvos(b, u, s).length > 0 && !(s.invoca && lotado(b, u.lado)) && !(s.carrega && carga(u)) && !(s.custo && u.vida <= custoVida(u, s));
  const carga = u => u.st.find(e => e.t === 'carga'); // golpe em preparo
  const emGrupo = s => !!s.area || s.alvo === 'grupo';

  const multSkill = s => s.mult * (1 + (s.nv - 1) * .15);
  const curaSkill = (u, s) => Math.round(s.cura * u.poder * (1 + (s.nv - 1) * .2) * (1 + tem(u, 'curaP') / 100) * forcaFogo(u));
  const valorEf = (s, e) => e.t === 'buff' || e.t === 'fraco' ? Math.round(e.v * (1 + (s.nv - 1) * .15)) : e.v + Math.floor((s.nv - 1) / 2);

  const maduro = x => x.vida > 0 && x.vida < x.max / 2; // no ponto para a Ceifeira
  const defesaContra = (x, s) => { const d = limita(attr(x, 'defesa'), -50, 75); return d > 0 && s.fura ? d * (1 - s.fura) : d; };
  function previsao(u, x, s) {
    const acerto = u.brasa ? 100 : limita(attr(u, 'precisao') + (s.prec || 0) - attr(x, 'esquiva'), 25, 100);
    const d = attr(u, 'dano') * multSkill(s) * (placa(x) ? .5 : 1) * (1 - defesaContra(x, s) / 100) * (x.st.some(e => e.t === 'marca') ? 1.3 * (1 + (s.caca || 0)) : 1) * (tem(u, 'carrasco') && x.vida / x.max < .35 ? 1.3 : 1) * forcaFogo(u) * (1 - (u.st.find(e => e.t === 'fraco')?.v || 0) / 100) * (u.sombra || 1) * multTraco(u, x)
      * (s.maduro && maduro(x) ? 1 + s.maduro : 1) * (s.quente && x.st.some(e => e.t === 'queima') ? 1 + s.quente : 1) * (s.preso && x.st.some(e => e.t === 'preso' || e.t === 'elo') ? 1 + s.preso : 1) * (presoPor(u) ? .7 : 1);
    const teto = s.poupa ? x.vida - 1 : Infinity, val = k => Math.min(teto, Math.max(1, Math.round(d * k)));
    return { acerto, min: val(.85), max: val(1.15), critico: limita(attr(u, 'critico') + (s.crit || 0), 0, 100) };
  }

  function fere(b, x, v, ev, extra) {
    x.vida = Math.max(0, x.vida - v);
    ev.push({ t: 'dano', u: x, v, ...extra });
    if (x.vida === 0 && tem(x, 'ultima') && !b.salvo) { b.salvo = true; x.vida = 1; ev.push({ t: 'salvo', u: x }); }
    if (x.vida === 0 && b[x.lado].includes(x)) {
      b[x.lado].splice(b[x.lado].indexOf(x), 1);
      b.fila = b.fila.filter(f => f !== x); dono(b, x.lado)?.caidos.push(x);
      ev.push({ t: 'cai', u: x });
      if (x.explode) { // os dois primeiros do outro lado e todos os vizinhos, sem passar pelas placas
        ev.push({ t: 'explode', u: x });
        for (const y of [...b[outro(x.lado)].slice(0, 2), ...b[x.lado]]) if (y.vida > 0) fere(b, y, Math.round(x.explode * x.poder), ev);
      }
    } else if (x.furia && x.vida <= x.max / 2) {
      x.st.push({ t: 'buff', stat: 'dano', v: x.furia, n: 99 }); x.furia = 0; forja(x, 4, ev); ev.push({ t: 'furia', u: x });
    }
  }
  function forja(x, n, ev) {
    const p = placa(x); if (p) p.n = p.v = Math.max(p.n, n); else x.st.push(placas(n));
    ev.push({ t: 'efeito', u: x, e: placa(x) });
  }
  // gelo e impacto racham em dobro; a última placa quebrada faz perder a vez
  function racha(x, s, ev) {
    const p = placa(x); if (!p) return;
    p.n = p.v = p.n - (QUEBRA.includes(s.fx) ? 2 : 1);
    if (p.n > 0) return;
    x.st = x.st.filter(e => e !== p && e.t !== 'atordoa'); x.st.push({ t: 'atordoa', n: 1 }); ev.push({ t: 'racha', u: x });
  }
  const QUEBRA = ['gelo', 'impacto'];
  function cura(x, v, ev) { v = Math.min(v, x.max - x.vida); x.vida += v; ev.push({ t: 'cura', u: x, v }); }
  function desloca(b, u, d) { // d>0 recua, d<0 avança
    const l = b[u.lado], i = l.indexOf(u);
    if (i < 0) return false;
    const j = limita(i + d, 0, l.length - 1);
    l.splice(i, 1); l.splice(j, 0, u);
    return i !== j;
  }

  function aplicaEf(b, u, x, s, e, ev) {
    const ruim = u.lado !== x.lado;
    if (ruim && !chance(e.ch - attr(x, 'resist'))) { ev.push({ t: 'resiste', u: x }); return; }
    const dot = ['sangra', 'veneno', 'queima'].includes(e.t);
    const st = { t: e.t, n: e.n + (x === u && !s.livre ? 1 : 0), v: valorEf(s, e) + (dot && chance(tem(u, 'dot')) ? 1 : 0), stat: e.stat };
    // o mesmo efeito renova em vez de empilhar; sangramento, veneno e queimadura somam
    const velho = x.st.find(o => o.t === e.t && o.stat === e.stat && Math.sign(o.v) === Math.sign(st.v));
    if (velho && dot) { velho.v += st.v; velho.n = Math.max(velho.n, st.n); }
    else if (velho) { velho.v = st.v; velho.n = Math.max(velho.n, st.n); }
    else x.st.push(st);
    ev.push({ t: 'efeito', u: x, e: st });
  }

  // Executa a habilidade e devolve a lista de eventos, na ordem, para a tela animar.
  function usa(b, u, s, alvo) {
    const ev = [];
    const lista = emGrupo(s) ? alvos(b, u, s) : [alvo];
    if (s.recarga) u.cd[s.id] = s.recarga + 1;
    s = comFogo(b, u, s);
    if (s.custo) { u.vida -= custoVida(u, s); ev.push({ t: 'custo', u, v: custoVida(u, s) }); }
    const fogo = s.opc ? -s.opc : s.chama || 0, d = dono(b, u.lado);
    if (fogo && d?.chama != null) { const v = Math.min(CHAMA.max, d.chama + fogo) - d.chama; d.chama += v; sombreia(b); if (v) ev.push({ t: 'chama', u, v }); }
    if (s.tranca) { u.st = u.st.filter(e => e.t !== 'tranca'); const e = { t: 'tranca', n: s.tranca, v: 0 }; u.st.push(e); ev.push({ t: 'efeito', u, e }); }
    if (s.boneco) { b.boneco = { ...b.boneco, [u.lado]: b.rodada + 1 }; ev.push({ t: 'boneco', u }); }
    const prende = (x, n, por) => { x.st = x.st.filter(e => e.t !== 'preso'); const e = { t: 'preso', n, por, v: 0 }; x.st.push(e); ev.push({ t: 'efeito', u: x, e }); };
    for (const x of lista) {
      if (s.mult && x.vida <= 0) continue; // caiu no meio do golpe em área, pela corrente ou por explosão
      if (s.mult) {
        if (!emGrupo(s) && u.lado !== x.lado && comBoneco(b, x.lado)) { b.boneco[x.lado] = 0; ev.push({ t: 'erra', u: x, boneco: 1 }); continue; }
        const p = previsao(u, x, s), tinha = x.vida, posto = b[x.lado].indexOf(x);
        if (!chance(p.acerto)) { ev.push({ t: 'erra', u: x }); continue; }
        const crit = chance(p.critico);
        const v = Math.min(s.poupa ? x.vida - 1 : Infinity, Math.max(1, Math.round(rnd(p.min, p.max) * (crit ? (tem(u, 'fatal') ? 2 : 1.5) : 1))));
        const blindado = placa(x);
        fere(b, x, v, ev, { crit });
        if (blindado && blindado === placa(x) && x.vida > 0) racha(x, s, ev);
        if (s.sobra && x.vida === 0 && v > tinha && b[x.lado].length) fere(b, b[x.lado][Math.min(posto, b[x.lado].length - 1)], v - tinha, ev);
        const elo = x.st.find(e => e.t === 'elo'); if (elo && x.vida > 0 && b[x.lado].includes(elo.par) && elo.par.st.some(e => e.par === x)) fere(b, elo.par, Math.max(1, Math.round(v * .35)), ev);
        if (!s.area && u.vida > 0 && !presoPor(u) && x.st.some(e => e.t === 'tranca')) prende(u, 2, x);
        if (s.partilha && b[u.lado].length) { const m = [...b[u.lado]].sort((p, q) => p.vida / p.max - q.vida / q.max)[0]; if (m.vida < m.max) cura(m, Math.round(v * s.partilha), ev); }
        if (s.dreno) cura(u, Math.round(v * s.dreno), ev);
        if (x.vida === 0) { const m = artesDe(u).reduce((v, p) => v + (p.mata || 0), 0); if (m && u.vida > 0 && u.vida < u.max) cura(u, Math.round(u.max * m / 100), ev); continue; }
      }
      if (s.recolhe && d?.chama < CHAMA.max && x.st.some(e => e.t === 'queima')) { x.st = x.st.filter(e => e.t !== 'queima'); const v = Math.min(CHAMA.max - d.chama, s.recolhe); d.chama += v; sombreia(b); ev.push({ t: 'chama', u, v }); }
      if (s.apaga && x.st.some(e => e.t === 'buff' && e.v > 0)) { x.st = x.st.filter(e => e.t !== 'buff' || e.v < 0); ev.push({ t: 'apaga', u: x }); }
      const solto = !x.st.some(e => e.t === 'preso' || e.t === 'elo'), par = s.elo && b[x.lado].filter(y => y !== x).sort((p, q) => q.vida - p.vida)[0];
      if (s.prende || (s.elo && !par) || (s.prendeSolto && solto)) prende(x, s.prende || s.prendeSolto || 2, u); // o turno do preso gasta 1 ao começar: n 2 segura uma ação
      else if (par) { for (const y of b[x.lado]) y.st = y.st.filter(e => e.t !== 'elo'); for (const [p, q] of [[x, par], [par, x]]) { const e = { t: 'elo', n: s.elo * p.acoes, par: q, v: 0 }; p.st.push(e); ev.push({ t: 'efeito', u: p, e }); } }
      if (s.puxa && desloca(b, x, -3)) ev.push({ t: 'move', u: x });
      if (s.limpa) { x.st = x.st.filter(EF_BOM); ev.push({ t: 'limpa', u: x }); }
      if (s.cura) cura(x, curaSkill(u, s), ev);
      if (s.forja) forja(x, s.forja, ev);
      for (const e of s.ef || []) aplicaEf(b, u, x, s, e, ev);
    }
    if (s.provoca) { const e = { t: 'buff', stat: 'ameaca', v: s.provoca, n: 4 }; u.st = u.st.filter(x => x.stat !== 'ameaca'); u.st.push(e); ev.push({ t: 'efeito', u, e }); } // n 4: o próprio turno já gasta um
    if (u.lado === 'i' && s.mult && !s.area) b.ultimo = alvo;
    if (s.invoca) { const n = uniInimigo(s.invoca, u.prof); b[u.lado].push(n); sombreia(b); ev.push({ t: 'invoca', u: n }); }
    u.brasa = false;
    const c = carga(u);
    if (c && --c.n < 1) u.st.splice(u.st.indexOf(c), 1);
    if (s.carrega) { const e = { t: 'carga', s: s.carrega[0], n: s.carrega[1], v: 0 }; u.st.push(e); ev.push({ t: 'efeito', u, e }); }
    if (s.maduro && u.vida > 0) { // Ceifar: derrubou, age de novo até 2 vezes por rodada; o alvo ficou de pé, ela fica exposta
      if (alvo.vida > 0) s.firme || aplicaEf(b, u, u, { ...s, nv: 1 }, { t: 'buff', stat: 'defesa', v: -20, n: 1 }, ev);
      else if (b[outro(u.lado)].length && (u.colheR === b.rodada ? u.colheN : 0) < 2) { u.colheN = u.colheR === b.rodada ? u.colheN + 1 : 1; u.colheR = b.rodada; b.fila.unshift(u); u.extra = true; ev.push({ t: 'denovo', u }); }
    }
    if (s.livre) { b.fila.unshift(u); u.extra = true; } else fimTurno(u);
    return ev;
  }
  const comBoneco = (b, l) => b.boneco?.[l] >= b.rodada;
  function troca(b, u, d) { desloca(b, u, d); fimTurno(u); return [{ t: 'move', u }]; }
  function fimTurno(u) { u.st = u.st.filter(e => !['buff', 'marca', 'fraco', 'tranca'].includes(e.t) || --e.n > 0); }

  const fim = b => (!b.h.length ? 'derrota' : !b.i.length ? 'vitoria' : null);

  // Avança para o próximo da fila. Devolve quem age e os eventos de início de turno.
  function proximo(b) {
    const ev = [];
    if (!b.fila.length) {
      b.rodada++; sombreia(b);
      if (b.reforco && [REFORCO, REFORCO + 3].includes(b.rodada) && !lotado(b, 'i')) { const n = uniInimigo(b.reforco.tipo, b.reforco.prof); b.i.push(n); sombreia(b); ev.push({ t: 'invoca', u: n, reforco: 1 }); }
      const l = [];
      for (const u of [...b.h, ...b.i]) for (let k = 0; k < u.acoes; k++) l.push({ u, v: attr(u, 'veloc') + rnd(0, 6) - k * 5 + (b.rodada === 1 && tem(u, 'iniciativa') ? 50 : 0) });
      b.fila = l.sort((p, q) => q.v - p.v).map(p => p.u);
    }
    const u = b.fila.shift();
    if (u.extra) { u.extra = false; return { u, ev, age: true }; } // agir de novo não é turno novo: recarga, veneno e corrente não contam duas vezes
    for (const k in u.cd) if (u.cd[k] > 0) u.cd[k]--;
    for (const e of [...u.st]) if (['sangra', 'veneno', 'queima'].includes(e.t) && u.vida > 0) { fere(b, u, e.v, ev, { dot: e.t }); e.n--; } else if (e.t === 'preso' || e.t === 'elo') e.n--;
    const atordoado = u.st.some(e => e.t === 'atordoa');
    u.st = u.st.filter(e => e.t !== 'atordoa' && (e.n > 0));
    if (u.vida > 0 && atordoado) { ev.push({ t: 'perde', u }); if (carga(u)) { u.st = u.st.filter(e => e.t !== 'carga'); ev.push({ t: 'quebra', u }); } fimTurno(u); }
    return { u, ev, age: u.vida > 0 && !atordoado };
  }

  // Quanto um efeito vale para o Auto do jogador, em pontos de vida tirados do inimigo ou poupados do grupo.
  function valeEf(b, u, x, s, e) {
    const bate = l => l.reduce((t, y) => t + attr(y, 'dano') * y.acoes, 0) * .7, nossos = b[u.lado], deles = b[outro(u.lado)];
    const dot = ['sangra', 'veneno', 'queima'].includes(e.t), v = Math.abs(valorEf(s, e)) || 0, resto = Math.min(x.vida, bate(nossos) * 2);
    if (!dot && x.st.some(o => o.t === e.t && o.stat === e.stat && o.v * e.v >= 0 && o.n > 1)) return 0; // renovar cedo não soma
    if (u.lado !== x.lado) {
      const ch = limita(e.ch - attr(x, 'resist'), 0, 100) / 100;
      return ch * (e.t === 'atordoa' ? (carga(x) ? 16 : attr(x, 'dano') * .7) : e.t === 'fraco' ? attr(x, 'dano') * v / 100 * e.n * .4 : e.t === 'marca' ? resto * .1 : dot ? Math.min(resto, v * e.n * .8) : e.stat === 'defesa' ? resto * v / 200 : 1);
    }
    const turnos = Math.min(e.n, deles.reduce((t, y) => t + y.vida, 0) / bate(nossos));
    if (e.stat === 'dano') return v * .7 * turnos;
    if (e.stat === 'critico') return attr(x, 'dano') * v / 100 * .4 * turnos;
    if (e.stat === 'veloc') return .5 * turnos;
    return v / 100 * bate(deles) / nossos.length * (ocupa(b, x, '12') ? 1.3 : .7) * turnos * (deles.some(carga) ? 2 : 1); // defesa e esquiva
  }

  // Em quem o inimigo bate, entre os que o golpe alcança: 70% de ir no marcado; senão sorteia pelo peso da Ameaça,
  // que cai pela metade para quem acabou de apanhar, para o grupo inteiro de inimigos não descer em um só
  const pesoAlvo = (b, x) => attr(x, 'ameaca') * (b.ultimo === x ? .5 : 1);
  function escolheAlvo(b, l) {
    const marcado = l.filter(x => x.st.some(e => e.t === 'marca'));
    if (marcado.length && chance(70)) l = marcado;
    let r = sorte() * l.reduce((t, x) => t + pesoAlvo(b, x), 0);
    return l.find(x => (r -= pesoAlvo(b, x)) < 0) || l[l.length - 1];
  }

  // Serve aos inimigos e ao modo automático do jogador.
  function decide(b, u) {
    const c = carga(u);
    if (c && c.n === 1) { const s = { ...S[c.s], nv: 1 }; return { s, alvo: escolheAlvo(b, alvos(b, u, s)) }; }
    const heroi = u.tipo in CLASSES; // o rival da arena pensa como o Auto
    let pode = u.skills.filter(s => podeUsar(b, u, s));
    if (b.rodada > 40 && pode.some(s => s.mult)) pode = pode.filter(s => s.mult); // luta empatada em cura: só ataca
    if (!pode.length) return null;
    const eu = attr(u, 'dano'), nota = q => {
      const s = comFogo(b, u, q), l = alvos(b, u, s), pancada = b[outro(u.lado)].reduce((t, y) => t + attr(y, 'dano'), 0) / Math.max(1, b[outro(u.lado)].length);
      if (s.livre) return { x: u, v: 99 };
      if (s.boneco) return { x: u, v: comBoneco(b, u.lado) ? -1 : pancada * .9 };
      if (s.chama && !s.custo) return { x: l[0], v: ((chamaDe(b, u.lado) ?? 99) <= CHAMA.max - s.chama ? 11 : 0) + eu * .25 * l.length };
      if (s.invoca || s.carrega) return { v: 20, x: u };
      if (s.forja) { const x = l.filter(y => !placa(y)).sort((p, q) => q.max - p.max)[0]; return { v: x ? 20 : 0, x: x || u }; }
      if (s.mult) {
        const ps = l.map(x => {
          const p = previsao(u, x, s), d = Math.min(x.vida, (p.min + p.max) / 2) * p.acerto / 100;
          const sara = s.partilha ? Math.max(...b[u.lado].map(y => Math.min(y.max - y.vida, d * s.partilha) * (y.vida / y.max < .5 ? 1.8 : .7))) : s.dreno ? Math.min(u.max - u.vida, d * s.dreno) * (u.vida / u.max < .5 ? 1.8 : .7) : 0;
          const colhe = s.maduro ? (x.vida <= p.min ? eu * .7 : -eu * .25) : s.poupa && !maduro(x) && x.vida - d < x.max / 2 ? eu * .3 : 0;
          const fogo = s.recolhe && chamaDe(b, u.lado) < CHAMA.max ? x.st.reduce((t, e) => t + (e.t === 'queima' ? 6 - Math.min(x.vida, e.v * e.n) * .8 : 0), 0) : 0;
          return { x, v: d + sara + colhe + fogo + (x.vida <= p.min ? 4 : 0) + (placa(x) ? (QUEBRA.includes(s.fx) ? 6 : 3) : 0) + (s.ef || []).reduce((t, e) => t + (heroi ? (x.vida <= p.min ? 0 : valeEf(b, u, x, s, e) * p.acerto / 100) : e.ch - attr(x, 'resist') > 30 ? (e.t === 'atordoa' ? (carga(x) ? 16 : 4) : (e.v || 2) > 0 && e.n ? 2 : 1) : 0), 0) };
        });
        const mais = (s.chama && (chamaDe(b, u.lado) ?? 99) <= CHAMA.max - s.chama ? 11 : 0) + (s.prende ? eu * .55 : 0) + (s.elo && l.length > 1 ? eu * .6 : 0) + (s.prendeSolto ? eu * .3 : 0) - (s.opc ? (chamaDe(b, u.lado) - s.opc >= (b.reforco ? CHAMA.max - 1 : LUZ[0].min) ? 4 : 99) : 0) - custoVida(u, s) * (u.vida / u.max < .4 ? 1.6 : .5);
        const r = s.area ? { x: l[0], v: ps.reduce((t, p) => t + p.v, 0) } : ps.sort((p, q) => q.v - p.v)[0]; return { ...r, v: r.v + mais };
      }
      const falta = x => Math.min(x.max - x.vida, s.cura ? curaSkill(u, s) : 0) * (x.vida / x.max < .5 ? 1.8 : .7) + (s.limpa ? x.st.reduce((t, e) => t + (['sangra', 'veneno', 'queima'].includes(e.t) ? Math.min(x.vida, e.v * e.n * .8) : !EF_BOM(e) ? 2 : 0), 0) : 0) + (heroi ? (s.ef || []).reduce((t, e) => t + valeEf(b, u, x, s, e), 0) : 0);
      const ordem = [...l].sort((p, q) => falta(q) - falta(p));
      const bonus = !heroi && (s.ef || []).length ? 6 * (s.alvo === 'grupo' ? 1 : .6) : 0;
      return { x: heroi || s.cura || s.limpa ? ordem[0] : b[u.lado][0], v: bonus + (s.alvo === 'grupo' ? l.reduce((t, x) => t + falta(x), 0) : falta(ordem[0])) };
    };
    const ops = pode.map(s => ({ s, ...nota(s) })).sort((p, q) => q.v - p.v);
    if (heroi) return { s: ops[0].s, alvo: u.lado === 'i' && ops[0].s.mult && !ops[0].s.area ? escolheAlvo(b, alvos(b, u, ops[0].s)) : ops[0].x }; // o rival respeita a Ameaça, como todo inimigo
    // inimigo é de propósito menos esperto: sorteia o golpe e o alvo
    const s = sorteia(ops.filter(o => o.v > 1).concat(ops[0])).s;
    return { s, alvo: s.mult ? escolheAlvo(b, alvos(b, u, s)) : nota(s).x };
  }

  const NOME_EF = { sangra: 'Sangramento', veneno: 'Veneno', queima: 'Queimadura', atordoa: 'Atordoar', marca: 'Marcar', fraco: 'Enfraquecido', carga: 'Preparando golpe', placa: 'Placas', preso: 'Preso', elo: 'Acorrentado', tranca: 'Cela trancada' };
  // frase curta para o jogador: o que a habilidade faz, em quem e por quanto tempo
  function descreve(s) {
    const p = [], grupo = s.alvo === 'grupo', t = n => `por ${n} ${n > 1 ? 'turnos' : 'turno'}`, em = grupo ? ' para o grupo' : s.alvo === 'aliado' ? ' para um aliado' : '';
    if (s.mult) p.push(`${Math.round(multSkill(s) * 100)}% de dano${emGrupo(s) ? ' em cada alvo' : ''}`);
    if (s.fura) p.push(s.fura < 1 ? 'Ignora metade da Defesa' : 'Ignora a Defesa');
    if (s.prec) p.push(`+${s.prec} de Precisão`);
    if (s.crit) p.push(`+${s.crit}% de chance de crítico`);
    if (s.caca) p.push(`+${s.caca * 100}% de dano em alvo marcado`);
    if (s.partilha) p.push(`${Math.round(s.partilha * 100)}% do dano vira cura para o aliado mais ferido`);
    if (s.dreno) p.push(`Recupera vida: ${Math.round(s.dreno * 100)}% do dano causado`);
    if (s.cura) p.push(`${s.alvo === 'proprio' ? 'Recupera' : 'Cura'} ${Math.round(s.cura * (s.forca || 1) * (1 + (s.nv - 1) * .2))} de vida${grupo ? ' de cada aliado' : s.alvo === 'aliado' ? ' de um aliado' : ''}`);
    if (s.limpa) p.push(`Remove os efeitos ruins${grupo ? ' do grupo' : ''}`);
    const bom = (s.ef || []).filter(e => e.t === 'buff' && valorEf(s, e) > 0);
    if (bom.length) p.push(`${bom.map(e => `+${valorEf(s, e)} de ${ATRIBUTOS[e.stat]}`).join(' e ')}${em} ${t(bom[0].n)}`); // os bônus de uma habilidade duram todos o mesmo tempo
    for (const e of s.ef || []) {
      const v = valorEf(s, e); if (bom.includes(e)) continue;
      if (e.t === 'buff') p.push(`Alvo perde ${-v} de ${ATRIBUTOS[e.stat]} ${t(e.n)}`);
      else if (e.t === 'fraco') p.push(`Alvo causa ${v}% menos dano ${t(e.n)}`);
      else if (e.t === 'marca') p.push(`Marca: o alvo sofre 30% mais dano ${t(e.n)}`);
      else if (e.t === 'atordoa') p.push(`Até ${Math.min(100, e.ch)}% de chance de atordoar: o alvo perde a vez`);
      else p.push(`${NOME_EF[e.t]}: ${v} de dano por turno (${e.n} turnos)`);
    }
    if (s.provoca) p.push('Atrai os golpes inimigos');
    const PRESO = 'só alcança quem prendeu e bate 30% mais fraco', acoes = n => (n > 1 ? `${n} ações` : '1 ação');
    if (s.maduro) p.push(`+${Math.round(s.maduro * 100)}% de dano em alvo maduro (menos da metade da vida)`, 'Derrubou: age de novo, até 2 vezes por rodada', ...(s.firme ? [] : ['Não derrubou: perde 20 de Defesa até a próxima vez']));
    if (s.poupa) p.push('Nunca derruba: deixa com 1 de vida');
    if (s.recolhe) p.push(`Em alvo queimando, apaga o fogo e devolve ${s.recolhe} de chama`);
    if (s.sobra) p.push('Se derrubar, o dano que sobra passa ao próximo');
    if (s.livre) p.push('Não gasta a vez');
    if (s.boneco) p.push('Um boneco leva o próximo golpe de alvo único contra o grupo');
    if (s.puxa) p.push('Puxa para a frente');
    if (s.prende) p.push(`Prende por ${acoes(s.prende - 1)}: ${PRESO}`);
    if (s.elo) p.push('Liga a outro inimigo: 35% do dano de um passa ao outro');
    if (s.tranca) p.push(`Quem bater nele fica preso: ${PRESO}`);
    if (s.preso) p.push(`+${Math.round(s.preso * 100)}% de dano em alvo preso ou acorrentado`);
    if (s.quente) p.push(`+${Math.round(s.quente * 100)}% de dano em alvo queimando`);
    if (s.prendeSolto) p.push('Se estiver solto, fica preso por 1 ação');
    if (s.opc) p.push('Gasta 1 de chama; sem ela sai fraco e não queima');
    if (s.chama) p.push(`Devolve ${s.chama} de chama`);
    if (s.custo) p.push(`Custa ${s.custo}% da própria vida`);
    if (s.mult && QUEBRA.includes(s.fx)) p.push('Quebra 2 placas');
    if (s.recarga) p.push(`Recarrega em ${s.recarga} ${s.recarga > 1 ? 'turnos' : 'turno'}`);
    return p.join(' · ');
  }

  // versão da barra da luta, onde só cabem duas linhas: o dano já aparece em cima de cada alvo
  function resumo(s, comPlacas) {
    const p = [], t = n => `por ${n} ${n > 1 ? 'turnos' : 'turno'}`, verbo = { sangra: 'Sangra', veneno: 'Envenena', queima: 'Queima' };
    if (s.cura) p.push(`Cura ${Math.round(s.cura * (s.forca || 1) * (1 + (s.nv - 1) * .2))}`);
    if (s.fura) p.push('Fura a Defesa');
    if (s.prec) p.push(`+${s.prec} Precisão`);
    if (s.crit) p.push(`+${s.crit}% crítico`);
    if (s.caca) p.push(`+${s.caca * 100}% de dano no marcado`);
    if (s.partilha) p.push('Cura o mais ferido');
    if (s.dreno) p.push('Recupera vida');
    if (s.limpa) p.push('Tira efeitos ruins');
    const bom = (s.ef || []).filter(e => e.t === 'buff' && valorEf(s, e) > 0);
    if (bom.length) p.push(`${bom.map(e => `+${valorEf(s, e)} ${ATRIBUTOS[e.stat]}`).join(', ')} ${t(bom[0].n)}`);
    for (const e of s.ef || []) {
      const v = valorEf(s, e); if (bom.includes(e)) continue;
      if (e.t === 'buff') p.push(`−${-v} ${ATRIBUTOS[e.stat]} ${t(e.n)}`);
      else if (e.t === 'fraco') p.push(`Alvo bate ${v}% menos`);
      else if (e.t === 'marca') p.push('Alvo sofre +30%');
      else if (e.t === 'atordoa') p.push(`Atordoa ${Math.min(100, e.ch)}%`);
      else p.push(`${verbo[e.t]} ${v} ${t(e.n)}`);
    }
    if (s.provoca) p.push('Atrai golpes');
    if (s.maduro) p.push(`+${Math.round(s.maduro * 100)}% em maduro`, 'Derrubou: age de novo', ...(s.firme ? [] : ['Senão: −20 de Defesa']));
    if (s.poupa) p.push('Nunca derruba');
    if (s.recolhe) p.push(`Apaga o fogo: +${s.recolhe} de chama`);
    if (s.sobra) p.push('Sobra passa ao próximo');
    if (s.livre) p.unshift('Não gasta a vez');
    if (s.boneco) p.push('Leva o próximo golpe');
    if (s.puxa) p.push('Puxa');
    if (s.prende) p.push(`Prende por ${s.prende - 1}`);
    if (s.elo) p.push('Liga dois inimigos');
    if (s.tranca) p.unshift('Prende quem bater');
    if (s.preso) p.push(`+${Math.round(s.preso * 100)}% em preso`);
    if (s.quente) p.push(`+${Math.round(s.quente * 100)}% em queimando`);
    if (s.custo) p.push(`Custa ${s.custo}% da vida`);
    if (s.semFogo) p.unshift(s.opc ? '−1 de chama' : 'Sem chama: fraco');
    if (s.chama) p.unshift(`+${s.chama} de chama`);
    if (comPlacas && s.mult && QUEBRA.includes(s.fx)) p.push('Quebra 2 placas');
    if (!p.length && s.mult) p.push(`${Math.round(multSkill(s) * 100)}% de dano`);
    return p.join(' · ');
  }

  // ---------- achados ----------
  // item sem identificar: o jogador só descobre o que é no fim da fase. A média dos três graus é 1: o saque não muda, só a surpresa
  const ACHADOS = [
    { ch: 60, mult: .6, ic: 'calice', ouro: ['Cálice torto', 'Taça de prata', 'Taça rachada'], ferro: ['Taça de ferro', 'Cálice gasto', 'Copo de soldado'] },
    { ch: 30, mult: 1.2, ic: 'coroa', ouro: ['Coroa partida', 'Coroa sem dono', 'Coroa antiga'], ferro: ['Coroa de ferro', 'Coroa de guerra', 'Coroa fria'] },
    { ch: 10, mult: 2.8, ic: 'gema', ouro: ['Safira do Rei', 'Lágrima azul', 'Olho de vidro'], ferro: ['Cristal de aço', 'Gelo eterno', 'Pedra de Áurea'] },
  ];
  function novoAchado(ouro, ferro) {
    let d = sorte() * 100; const rar = Math.max(0, ACHADOS.findIndex(a => (d -= a.ch) < 0)), a = ACHADOS[rar];
    return { rar, ic: a.ic, nome: sorteia(a[ouro ? 'ouro' : 'ferro']), ouro: Math.round(ouro * a.mult), ferro: Math.round(ferro * a.mult) };
  }

  // ---------- missões diárias ----------
  // três por dia, uma de cada grupo: lutar, vencer chefe, cuidar da caravana
  const MISSOES = {
    luta: { g: 0, n: 5, txt: n => `Vença ${n} lutas` },
    abate: { g: 0, n: 15, txt: n => `Derrote ${n} inimigos` },
    chefe: { g: 1, n: 2, txt: n => `Vença ${n} chefes ou elites` },
    intacto: { g: 1, n: 1, txt: () => 'Vença uma fase sem ninguém cair' },
    classe: { g: 1, n: 1, txt: (n, cl) => `Vença um chefe ou elite com ${CLASSES[cl].nome} no time` },
    funde: { g: 2, n: 1, txt: () => 'Faça uma fusão', pode: e => e.cartas.some((a, i) => e.cartas.some((b, j) => j > i && a.classe === b.classe)) },
    melhora: { g: 2, n: 2, txt: n => `Acenda ${n} melhorias`, pode: e => NOS.some(n => liberado(e.arvore, n)) },
    recruta: { g: 2, n: 1, txt: () => 'Abra um booster', pode: e => e.cartas.length + BOOSTER <= ROSTER_MAX },
  };
  const PREMIO_MISSAO = [{ ouro: 60, ferro: 6 }, { ouro: 100, ferro: 12 }, { ouro: 60, ferro: 6 }];
  // o prêmio acompanha a melhor masmorra aberta, como o saque
  const escalaMissao = e => Math.max(...Object.keys(MASMORRAS).filter(id => aberta(e, id)).map(id => MASMORRAS[id].saque * forca(fundo(e, id))));
  const textoMissao = m => MISSOES[m.id].txt(MISSOES[m.id].n, m.cl);
  const cumprida = m => m.feito >= MISSOES[m.id].n;
  function pegaMissao(e, i) {
    const m = e.missoes && e.missoes.l[i];
    if (!m || m.pego || !cumprida(m)) return null;
    m.pego = true; e.ouro += m.ouro; e.ferro += m.ferro;
    return m;
  }
  // sorteia as missões quando o dia muda. Prêmio esquecido entra sozinho; devolve o ouro pago assim.
  // shortcut: usa o relógio do aparelho, trocar a data renova as missões; conferir em servidor se um dia houver um
  function missoesDoDia(e, d = new Date()) {
    const dia = [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-');
    if (e.missoes && e.missoes.dia === dia) return 0;
    const pago = (e.missoes ? e.missoes.l : []).reduce((t, _, i) => { const m = pegaMissao(e, i); return t + (m ? m.ouro : 0); }, 0), k = escalaMissao(e);
    e.missoes = { dia, l: PREMIO_MISSAO.map((p, g) => {
      const ids = Object.keys(MISSOES).filter(i => MISSOES[i].g === g), pode = ids.filter(i => !MISSOES[i].pode || MISSOES[i].pode(e)), id = sorteia(pode.length ? pode : ids);
      return { id, feito: 0, pego: false, ouro: Math.round(p.ouro * k), ferro: Math.round(p.ferro * k), ...(id === 'classe' ? { cl: sorteia(e.cartas).classe } : {}) };
    }) };
    return pago;
  }
  // devolve a missão que acabou de ser cumprida, se houver
  function progride(e, id, cl) {
    const m = e.missoes.l.find(x => x.id === id && (id !== 'classe' || x.cl === cl));
    if (!m || cumprida(m)) return null;
    m.feito++;
    return cumprida(m) ? m : null;
  }

  // ---------- arena ----------
  // Rival com os mesmos recursos do time do jogador (níveis, XP de habilidade, têmperas, míticas) em outra montagem.
  // d = quantos níveis cada herói tem a mais ou a menos. As cartas têm o formato das do jogador: amanhã podem vir de um servidor.
  const LUTAS_DIA = 10; // por dia valendo pontos: o ranking premia quem luta melhor, não quem luta mais
  const CHAMA_ARENA = 8, PONTOS = { facil: 10, igual: 20, dificil: 30, perde: 10 };
  const DONOS = ['Amaro', 'Benedita', 'Cosme', 'Dora', 'Estela', 'Firmino', 'Graça', 'Horácio', 'Iolanda', 'Jacinto', 'Leonor', 'Matias', 'Noêmia', 'Otília', 'Prudente', 'Romana'];
  const mediaNivel = cs => cs.reduce((t, c) => t + c.nivel, 0) / cs.length;
  // o time ainda pode enfrentar este rival? O nível não basta: habilidade, têmpera e peças também contam.
  // max trava só quem ficou forte demais, para ninguém sortear com um time fraco e lutar com outro
  const FORCA_IGUAL = 1.15, FORCA_MAX = 1.4;
  const rivalServe = (time, rival, max = FORCA_MAX) => rival.length === time.length && Math.abs(mediaNivel(rival) - mediaNivel(time)) <= 1.5 && forcaTime(time) / forcaTime(rival) <= max;
  function montaRival(cs, d) {
    const livres = embaralha(Object.keys(ARTEFATOS)), pega = (c, i) => { const j = livres.findIndex(k => cabeArte(c, i, k)); return j < 0 ? null : livres.splice(j, 1)[0]; }; // tantas peças quanto o time do jogador
    const classes = embaralha(Object.keys(CLASSES)), xps = embaralha(cs.flatMap(c => c.skills.map(s => s.xp)));
    const time = cs.map((m, i) => {
      const k = classes[i], u = m.unico && Object.keys(UNICOS).find(x => UNICOS[x].classe === k), c = novaCarta(k, m.rar || 0, u), t = Object.keys(TEMPERA);
      c.nivel = limita(m.nivel + d, 0, NIVEL_MAX); c.skills.forEach((s, j) => { s.xp = xps[i * 3 + j] || 0; });
      for (let n = temperas(m); n > 0; n--) { const q = sorteia(t); c.tempera = { ...c.tempera, [q]: ((c.tempera || {})[q] || 0) + 1 }; }
      if (m.arte?.some(Boolean)) c.arte = m.arte.map((k, j) => (k ? pega(c, j) : null));
      return c;
    });
    return { nome: sorteia(DONOS), avatar: time[0].unico || time[0].classe, cs: formacao(time) };
  }
  // diferença de nível entre os times: vale mais ganhar de quem está acima
  const pontosArena = (meus, deles) => { const d = mediaNivel(deles) - mediaNivel(meus); return d <= -.5 ? PONTOS.facil : d >= .5 ? PONTOS.dificil : PONTOS.igual; };
  // time que veio de fora (servidor ou aparelho de outra pessoa): refaz carta por carta só com valores possíveis; null se algo não existe
  function timeValido(l) {
    const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
    if (!Array.isArray(l) || !int(l.length, 1, 4)) return null;
    const cs = l.map((c, i) => {
      if (!c || !Object.hasOwn(CLASSES, c.classe) || !int(c.nivel, 0, NIVEL_MAX) || !int(c.rar ?? 0, 0, MITICA) || !Object.hasOwn(TRACOS, c.traco)) return null;
      if (c.unico != null && !(Object.hasOwn(UNICOS, c.unico) && UNICOS[c.unico].classe === c.classe)) return null;
      const sk = c.skills, da = c.unico ? [...CLASSES[c.classe].skills, UNICOS[c.unico].skill] : CLASSES[c.classe].skills;
      if (!Array.isArray(sk) || sk.length !== 3 || new Set(sk.map(s => s?.id)).size !== 3 || !sk.every(s => da.includes(s?.id) && int(s.xp, 0, 1e6))) return null;
      const t = Object.entries(c.tempera || {}); if (!t.every(([k, n]) => Object.hasOwn(TEMPERA, k) && int(n, 1, TEMPERA_MAX)) || temperas(c) > TEMPERA_MAX) return null;
      if (!artesValidas(c)) return null;
      return { id: 'c' + i, classe: c.classe, nome: c.unico ? UNICOS[c.unico].nome : NOMES[c.classe].includes(c.nome) ? c.nome : NOMES[c.classe][0], rar: c.rar || 0, ...(c.unico ? { unico: c.unico } : { skin: skinDe(c) }), nivel: c.nivel, xp: 0, skills: sk.map(s => ({ id: s.id, xp: Math.min(s.xp, XP_SKILL[XP_SKILL.length - 1]) })), traco: c.traco, ...(t.length ? { tempera: Object.fromEntries(t) } : {}), ...(c.arte?.some(Boolean) ? { arte: [...c.arte] } : {}), fora: 0, motivo: '' };
    });
    const pecas = cs.flatMap(c => c?.arte || []).filter(Boolean); if (new Set(pecas).size !== pecas.length) return null; // cada peça fica em um herói só
    return cs.every(Boolean) && new Set(cs.map(c => c.unico).filter(Boolean)).size === cs.filter(c => c.unico).length ? formacao(cs) : null;
  }
  // sem árvore e sem Fogo: só o que está nas cartas
  function batalhaArena(meus, deles, semente) {
    const uni = l => (c, i) => ({ ...uniHeroi(c), id: l + i, lado: l });
    const b = novaBatalha(meus.map(uni('h')), deles.map(uni('i')), null, CHAMA_ARENA); if (semente != null) b.sorte = gerador(semente);
    b.rival = { chama: CHAMA_ARENA, caidos: [], ordem: [...b.i] }; sombreia(b);
    return b;
  }
  // Refaz a luta com a mesma semente e as escolhas do jogador. true: venceu; false: perdeu ou largou; null: alguma escolha era impossível.
  // escolhas, em ordem: 'inflama', 'levanta', 'passa' ou [número da habilidade, id do alvo]
  const refazArena = (meus, deles, semente, escolhas) => {
    const b = batalhaArena(meus, deles, semente), api = { proximo: comSorte(proximo), decide: comSorte(decide), usa: comSorte(usa) }; let i = 0;
    while (!fim(b)) {
      const { u, age } = api.proximo(b); if (!age || fim(b)) continue;
      if (u.lado === 'i') {
        const o = autoChama(b, u); if (o === 'levanta') levanta(b, 'i'); else if (o) inflama(b, u);
        const d = api.decide(b, u); if (d) api.usa(b, u, d.s, d.alvo); else fimTurno(u); continue;
      }
      for (; escolhas[i] === 'inflama' || escolhas[i] === 'levanta'; i++) if (!(escolhas[i] === 'inflama' ? inflama(b, u) : levanta(b))) return null;
      const q = escolhas[i++]; if (q == null) return false;
      if (q === 'passa') { fimTurno(u); continue; }
      const s = Array.isArray(q) && u.skills[q[0]], x = s && podeUsar(b, u, s) && alvos(b, u, s).find(y => y.id === q[1]); if (!x) return null;
      api.usa(b, u, s, x);
    }
    return fim(b) === 'vitoria';
  };
  function pontuaArena(e, pontos, venceu) {
    const a = e.arena || { pts: 0, max: 0 }, pts = Math.max(0, a.pts + (venceu ? pontos : -PONTOS.perde)), mudou = pts - a.pts;
    e.arena = { ...e.arena, pts, max: Math.max(a.max, pts) };
    return mudou;
  }

  // ---------- marcos ----------
  // metas longas em sequência: e.marcos[id] conta quantas já foram pagas; o progresso sai do próprio save
  const PREMIO_FUNDO = m => [[3, { ouro: 400 * m.saque }], [5, { perolas: 2, estrelas: 1 }], [10, { mitica: 1 }], [15, { perolas: 5, estrelas: 3, brasas: 3 }], [25, { perolas: 8, estrelas: 5, brasas: 5 }]];
  const MARCOS = [
    ...Object.entries(MASMORRAS).map(([id, m]) => ({ id, nome: m.nome, txt: n => `Vença a profundidade ${n}`, val: e => fundo(e, id) - 1, metas: PREMIO_FUNDO(m) })),
    { id: 'nivel', nome: 'Veteranos', txt: n => (n > 1 ? `Tenha ${n} heróis no nível ${NIVEL_MAX}` : `Leve um herói ao nível ${NIVEL_MAX}`), val: e => e.cartas.filter(c => c.nivel >= NIVEL_MAX).length, metas: [[1, { brasas: 1 }], [4, { brasas: 2 }], [8, { brasas: 4 }]] },
    { id: 'miticas', nome: 'Heróis únicos', txt: n => `Reúna ${n > 1 ? `${n} míticas diferentes` : 'uma mítica'}`, val: e => new Set(e.cartas.map(c => c.unico).filter(Boolean)).size, metas: [[1, { estrelas: 1 }], [3, { estrelas: 2 }], [6, { perolas: 5, estrelas: 3, brasas: 3 }]] },
    { id: 'arena', nome: 'Arena', txt: n => `Chegue a ${n} pontos`, val: e => e.arena?.max || 0, metas: [[100, { ouro: 500 }], [250, { perolas: 2 }], [500, { estrelas: 3 }], [1000, { mitica: 1 }], [2000, { brasas: 5 }]] },
    { id: 'arvore', nome: 'Melhorias', txt: n => `Acenda ${n} níveis de melhoria`, val: e => Object.values(e.arvore).reduce((t, v) => t + v, 0), metas: [[25, { perolas: 1 }], [60, { estrelas: 2 }], [NOS.reduce((t, n) => t + n.max, 0), { brasas: 3 }]] },
  ];
  // o marco atual de cada sequência; null quando ela acabou
  const marcoAtual = (e, m) => { const p = m.metas[(e.marcos && e.marcos[m.id]) || 0]; return p ? { n: p[0], premio: p[1], feito: Math.min(p[0], m.val(e)) } : null; };
  const marcosProntos = e => MARCOS.filter(m => { const a = marcoAtual(e, m); return a && a.feito >= a.n; });
  const VALE_MITICA = 2500; // quem já tem as seis recebe ouro
  function pegaMarco(e, id) {
    const m = MARCOS.find(x => x.id === id), a = m && marcoAtual(e, m);
    if (!a || a.feito < a.n) return null;
    const g = { ...a.premio };
    if (g.mitica) {
      const faltam = Object.keys(UNICOS).filter(u => !e.cartas.some(c => c.unico === u));
      if (!faltam.length) { delete g.mitica; g.ouro = VALE_MITICA; }
      else if (e.cartas.length >= ROSTER_MAX) return { cheio: true };
      else { const u = sorteia(faltam); e.cartas.push(g.mitica = novaCarta(UNICOS[u].classe, MITICA, u)); }
    }
    for (const k of ['ouro', 'perolas', 'estrelas', 'brasas']) if (g[k]) e[k] = (e[k] || 0) + g[k];
    e.marcos = { ...e.marcos, [id]: ((e.marcos && e.marcos[id]) || 0) + 1 };
    return g;
  }
  // moeda de chefe que sobra vira a que falta
  const RELIQUIAS = ['perolas', 'estrelas', 'brasas'], TROCO = 3;
  function trocaReliquia(e, de, por) {
    if (de === por || !RELIQUIAS.includes(de) || !RELIQUIAS.includes(por) || !(e[de] >= TROCO)) return false;
    e[de] -= TROCO; e[por] = (e[por] || 0) + 1;
    return true;
  }

  // ---------- estrada (idle) ----------
  // a rota decide o que a caravana traz; carta: minutos por carta, incomum ou melhor
  const ROTAS = {
    ouro: { nome: 'Estrada do Comércio', icone: 'ouro', renda: 1 },
    treino: { nome: 'Trilha dos Veteranos', icone: 'espada', renda: .5, xp: .4 },
    vilas: { nome: 'Vilarejos', icone: 'grito', renda: .5, carta: 120 },
  };
  const rotaDe = e => ROTAS[e.rota] || ROTAS.ouro;
  // cada profundidade já vencida, em qualquer masmorra, rende 3% a mais na estrada
  const fama = e => 1 + .03 * Object.keys(MASMORRAS).reduce((t, id) => t + fundo(e, id) - 1, 0);
  const offlineMax = e => (bonus(e.arvore).vigilia ? 16 : 8) * 3600;
  function rendaPorMin(estado, rota = rotaDe(estado)) { // por minuto
    const ativos = estado.time.filter(id => estado.cartas.some(x => x.id === id)).length;
    const bon = bonus(estado.arvore), f = fama(estado), m = (.4 + .15 * ativos) * (1 + (bon.estrada || 0) / 100) * f * rota.renda;
    return { ouro: 6 * m, ferro: .6 * m * (1 + (bon.ferro || 0) / 100), xp: (rota.xp || 0) * f };
  }
  const PRECO_CARTA = 90; // carta que não cabe na caravana vira ouro
  function passaTempo(estado, agora) {
    const seg = limita((agora - estado.visto) / 1000, 0, offlineMax(estado));
    const r = rendaPorMin(estado), g = { seg, ouro: r.ouro * seg / 60, ferro: r.ferro * seg / 60, xp: 0, cartas: [], vendidas: 0 };
    estado.ouro += g.ouro; estado.ferro += g.ferro; estado.visto = agora;
    estado.treino = (estado.treino || 0) + r.xp * seg / 60;
    if (estado.treino >= 1) { g.xp = Math.floor(estado.treino); estado.treino -= g.xp; estado.cartas.forEach(c => ganhaXp(c, g.xp)); }
    const { carta } = rotaDe(estado);
    if (carta) for (estado.busca = (estado.busca || 0) + seg / 60; estado.busca >= carta; estado.busca -= carta) {
      if (estado.cartas.length < ROSTER_MAX) { const c = novaCarta(undefined, chance(27) ? 2 : 1); estado.cartas.push(c); g.cartas.push(c); } else { estado.ouro += PRECO_CARTA; g.vendidas++; }
    }
    return g;
  }

  return { ARTEFATOS, ARTE_BARRA, cabeArte, donoArte, vesteArte, arrumaArtes, artesFase, ganhaArte, habDe, fogoDe, forcaTime, rivalServe, FORCA_IGUAL, ACHADOS, novoAchado, SKINS, skinDe, LUTAS_DIA, mediaNivel, pontosArena, timeValido, refazArena, montaRival, batalhaArena, pontuaArena, PONTOS, chamaDe, forca, arvoreCheia, custoFogo, alimenta, MARCOS, marcoAtual, marcosProntos, pegaMarco, VALE_MITICA, RELIQUIAS, TROCO, trocaReliquia, ROTAS, rotaDe, fama, PRECO_CARTA, PRECO_BOOSTER, SOBE_BOOSTER, precoBooster, RARIDADES, MITICA, BOOSTER, GARANTIA, UNICOS, abreBooster, fasesDe, vencidas, venceFase, CUSTO_ITEM, sorteiaDescida, VARIA, CHAMA, LUZ, luz, inflama, levanta, podeInflamar, podeLevantar, autoChama, MISSOES, missoesDoDia, progride, pegaMissao, cumprida, textoMissao, ATRIBUTOS, S, CLASSES, INIMIGOS, MASMORRAS, fundo, aberta, XP_PEROLA, usaPerola, trocasDe, trocaSkill, carga, placa, TEMPERA, TEMPERA_MAX, temperas, tempera, RAMOS, NOS, noDe, descreveNo, nivelNo, cheio, XP_FUSAO, bonus, custoNo, liberado, badalos, acende, XP_SKILL, nivelSkill, NIVEL_MAX, xpNivel, xpReserva, TRACOS, novoTraco, repasse, iguais, ROSTER_MAX,
    novaCarta, formacao, opcoesFusao, funde, ganhaXp, vidaDepois, vidaLevanta, EVENTOS, SAQUE, PERIGO, folga, perigo, nivelRec, fortes, corte, meioPremio, ACIMA, CORTE, afia, atributos, forcaCura, uniHeroi, uniInimigo, novaBatalha, postos, attr, alvos, podeUsar, emGrupo,
    previsao, usa: comSorte(usa), troca, fimTurno, proximo: comSorte(proximo), decide: comSorte(decide), fim, descreve, resumo, rendaPorMin, passaTempo, chance, sorteia, NOME_EF, NOMES, comFogo, comBoneco, maduro, fixaDe };
})();
if (typeof module !== 'undefined') module.exports = R;
