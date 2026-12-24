// Tutorial: uma lista de metas. Cada meta tem dicas [seletor, texto, título]; vale a primeira que o jogador consegue tocar agora.
// Nada fica bloqueado: se ele sair do caminho, o balão some ou aponta a volta. E.visu.tut guarda a meta atual.
const Guia = (() => {
  const FECHA = ['#janela [data-a=fecha]', 'Feche para continuar'];
  // acao: clique que conclui a meta. turno: conclui quando o jogador age na luta. c: { vez, exp, par, sel, podeAcender }
  const METAS = [
    { fim: c => c.exp, dicas: [['[data-a=entra]', 'Seu time está pronto. Entre na cripta'], ['[data-a=local][data-v=cripta]', 'Esta é a primeira masmorra. Toque nela'], FECHA, ['[data-a=mapa]', 'A caravana junta ouro sozinha. As aventuras ficam no mapa']] },
    { turno: 1, dicas: [['.alvo.pode:not(.amigo)', 'Toque no inimigo marcado para atacar. O balão mostra a chance de acerto e o dano'], ['.sk:not(.on):not(:disabled)', 'Toque numa habilidade'], ['.sk.on', 'Toque de novo para usar']] },
    { turno: 1, dicas: [['.acoes', 'Toque nas habilidades para ler cada uma. Os quadradinhos mostram as posições que ela alcança. Unidos em barra, acerta todas de uma vez']] },
    { turno: 1, dicas: [['.fila', 'Esta fila mostra quem age em seguida. Derrube primeiro quem vai bater antes']] },
    { turno: 1, dicas: [['[data-a=inflama]:not(:disabled)', 'Gaste chama: o próximo golpe sai mais forte e não erra. Só abaixo de 6 os inimigos ficam mais fortes']] },
    { turno: 1, dicas: [['#topo [data-a=auto]', 'Prefere assistir? O Auto joga por você e para no chefe, para você decidir']] },
    { acao: 'fundir', fim: c => !c.par, dicas: [['[data-a=fundir]:not(:disabled), [data-a=confere]', 'Toque em Fundir. As habilidades iguais ganham XP'], c => (c.sel ? ['[data-a=funde1]:not(.sel):not(.nao)', 'Agora a outra carta da mesma classe. Ela passa a chama e volta para casa'] : [`[data-a=funde1][data-v="${c.par}"]`, 'Esta carta fica. Toque nela']), FECHA, ['[data-a=fusao]', 'Você tem duas cartas da mesma classe. Junte as duas para fortalecer o herói']] },
    { acao: 'acende', fim: c => !c.podeAcender, dicas: [['[data-a=acende]:not(:disabled)', 'Acenda sua primeira melhoria. Ela vale para todos os heróis'], ['.no.livre', 'Escolha um nó aceso'], FECHA, ['[data-a=melhorias]', 'Gaste ouro e ferro em melhorias que ficam para sempre']] },
    { acao: 'taverna', dicas: [FECHA, ['[data-a=taverna]', 'Abra boosters: trazem heróis novos e cartas para fundir']] },
  ];
  // por que elementFromPoint: garante que o alvo está na tela e nada está por cima dele
  const acha = s => [...document.querySelectorAll(s)].find(e => {
    const r = e.getBoundingClientRect(); if (!r.width) return false;
    const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t && (e.contains(t) || t.contains(e) && t.matches('.rola,.grade'));
  });
  let caixa, antes = '';
  const some = () => { if (caixa) caixa.hidden = true; antes = ''; };
  // palco: { w, h, u (px por pixel da arte), gira }
  function mostra(meta, c, palco) {
    caixa ||= document.getElementById('guia');
    let el, txt, s;
    if (!meta.turno || c.vez) for (const d of meta.dicas) {
      [s, txt] = typeof d === 'function' ? d(c) : d; el = acha(s); if (el) break;
      const longe = document.querySelector('.rola ' + s); if (longe) { longe.scrollIntoView({ block: 'center' }); el = acha(s); if (el) break; } // carta fora da rolagem
    }
    if (!el) return some();
    if (antes !== txt && el.closest('.rola')) el.scrollIntoView({ block: 'center' });
    caixa.hidden = false;
    const r = el.getBoundingClientRect(), rem = palco.u * 10, cx = innerWidth / 2, cy = innerHeight / 2;
    let x = r.left + r.width / 2 - cx, y = r.top + r.height / 2 - cy, w = r.width, h = r.height;
    if (palco.gira) { [x, y] = [y, -x]; [w, h] = [h, w]; } // celular em pé: o palco está deitado
    x = x / rem + palco.w / 20; y = y / rem + palco.h / 20; w /= rem; h /= rem;
    const [anel, balao] = caixa.children, larg = 17, W = palco.w / 10, H = palco.h / 10, acima = y > H * .45;
    if (antes !== txt) { antes = txt; balao.firstElementChild.textContent = txt; }
    anel.style.cssText = `left:${x - w / 2 - .2}rem;top:${y - h / 2 - .2}rem;width:${w + .4}rem;height:${h + .4}rem`;
    if (s === '.acoes') { balao.style.cssText = `width:${larg}rem;left:.5rem;top:2.9rem`; return; } // não tapa os inimigos que ele vai tocar
    const alto = s.startsWith('.alvo') ? 2.3 : .7; // deixa livre a etiqueta de acerto
    balao.style.cssText = `width:${larg}rem;left:${Math.max(.5, Math.min(W - larg - .5, x - larg / 2))}rem;${acima ? `bottom:${H - (y - h / 2) + alto}rem` : `top:${y + h / 2 + .7}rem`}`;
  }
  return { METAS, mostra, some };
})();
