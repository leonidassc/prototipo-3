import { h, ico, c, cx, btn, foto, reais, cartao, grade, trilho, vazio, preco, coracao, desc, data, plural, corCat, qtdBtn, contas, campo, aviso, acoes, formularios, nav, toast, painel, fecharPainel, $, $$ } from '../ui.js';
import * as L from '../loja.js';
import { fileira, reelDo } from './reels.js';
import { COMBINA } from '../dados.js';
import { usarPontos, convite, faixa, pts } from '../pontos.js';
import s from '../estilos/loja.module.css';
const { S } = L;

const secao = (titulo, link, dentro) => h`<section class="${s.secao}"><div class="${s.secaoTopo}"><h2>${titulo}</h2>${link ? h`<a href="${link}">Ver tudo</a>` : ''}</div>${dentro}</section>`;
export const barraFrete = (base) => {
  const meta = S.loja.freteGratis; const falta = Math.max(0, meta - base);
  return h`<div class="${s.frete}">${ico('caminhao')}<div><p>${falta ? h`Faltam <b>${reais(falta)}</b> para a entrega econômica sair grátis` : h`<b>Entrega econômica grátis!</b> Seu carrinho chegou lá.`}</p>
    <progress max="${meta || 1}" value="${meta ? Math.min(base, meta) : 1}" aria-label="Progresso para frete grátis"></progress></div></div>`;
};

/* ---------- Início ---------- */
export function inicio() {
  const v = L.vitrine().filter((p) => L.disponivel(p));
  const ofertas = v.filter((p) => p.de).sort((a, b) => desc(b) - desc(a));
  const novos = [...v].sort((a, b) => b.novo - a.novo).slice(0, 10);
  const vistos = S.vistos.map(L.produto).filter(L.noAr);
  const faixas = [['0-20', 'Até R$ 20', 'rosa'], ['20-40', 'De R$ 20 a R$ 40', 'azul'], ['40-60', 'De R$ 40 a R$ 60', 'roxo'], ['60-', 'Acima de R$ 60', 'lilas']];
  return { titulo: 'Início', aba: 'inicio', topo: 'inicio', html: h`
    <nav class="${s.stories}" aria-label="Categorias">
      <a href="#/descobrir" class="${c['cor-rosa']}"><span>${foto('cuidado', { cedo: true, peq: false, pos: '50% 45%' })}</span>Descobrir</a>
      ${L.reelsNoAr().length ? h`<a href="#/reels" class="${c['cor-roxo']}"><span class="${s.storyIco}">${ico('video')}</span>Reels</a>` : ''}
      ${L.catsAtivas().map((k) => h`<a href="#/buscar?cat=${k.id}" class="${corCat(k.id)}"><span>${foto(k.foto, { cedo: true, pos: k.foto === 'perfume-rosa' ? '10% 78%' : '' })}</span>${k.curto || k.nome}</a>`)}
      <a href="#/buscar?oferta=1" class="${c['cor-rosa']}"><span class="${s.storyIco}">${ico('etiqueta')}</span>Ofertas</a>
    </nav>
    <section class="${s.capa}">
      <div class="${s.capaFoto}">${foto('capa', { cedo: true, peq: false })}</div>
      <div class="${s.capaTexto}"><h1>Cheguei! E a make chegou junto.</h1><p>Maquiagem, perfume, bolsa e aquele mimo que você não estava procurando.</p>
        <div>${btn('Ver todos os produtos', { href: '#/buscar' })}</div></div>
    </section>
    <div class="${s.vantagens}">
      <p>${ico('pix')}<span><b>${S.loja.descPix}% de desconto</b> pagando no Pix</span></p>
      <p>${ico('caminhao')}<span><b>Entrega grátis</b> a partir de ${reais(S.loja.freteGratis)}</span></p>
      <p>${ico('loja')}<span><b>Retire na loja</b> sem pagar nada</span></p>
    </div>
    ${ofertas.length ? secao('Ofertas do dia', '#/buscar?oferta=1', trilho(ofertas, 'Ofertas do dia')) : ''}
    ${S.loja.cupomAtivo ? h`<button type="button" class="${s.cupom}" data-a="cupomRapido">${ico('etiqueta')}<span><b>${S.loja.cupomPct}% de desconto</b> com o cupom ${S.loja.cupomCodigo}</span><em>${L.cupomVale() ? 'Cupom ativo' : 'Usar cupom'}</em></button>` : ''}
    ${faixa()}
    ${L.reelsNoAr().length ? secao('Reels da loja', '#/reels', fileira()) : ''}
    ${secao('Achadinhos por preço', null, h`<div class="${s.faixas}">${faixas.map(([f, t, cor]) => { const n = L.buscar({ faixa: f }).length; return n ? h`<a class="${c['cor-' + cor]}" href="#/buscar?faixa=${f}"><b>${t}</b><span>${plural(n, 'produto', 'produtos')}</span></a>` : ''; })}</div>`)}
    ${secao('Acabou de chegar', '#/buscar?ord=novos', grade(novos))}
    <a href="#/descobrir" class="${s.convite}">${foto('oculos', { peq: false })}<div><h2>Passe para cima e descubra</h2><p>Um produto por vez, em tela cheia. Gostou, é só tocar no coração.</p><b>Abrir o Descobrir</b></div></a>
    ${vistos.length ? secao('Vistos por você', null, trilho(vistos, 'Vistos por você')) : ''}
    <section class="${s.fachada}">${foto('fachada', { peq: false, alt: 'Fachada cor-de-rosa da loja Cheguei!' })}<div><h2>Vem ver de perto</h2><p>${S.loja.endereco}, ${S.loja.cidade}</p><p>${S.loja.horario}</p>${btn('Falar com a loja', { href: '#/contato', tipo: 'claro' })}</div></section>` };
}

/* ---------- Busca e catálogo ---------- */
const ORD = [['', 'Mais relevantes'], ['menor', 'Menor preço'], ['maior', 'Maior preço'], ['novos', 'Novidades'], ['nome', 'Nome, de A a Z']];
const FAIXAS = [['', 'Qualquer preço'], ['0-20', 'Até R$ 20'], ['20-40', 'R$ 20 a R$ 40'], ['40-60', 'R$ 40 a R$ 60'], ['60-', 'Acima de R$ 60']];
export const url = (q, muda = {}) => { const p = new URLSearchParams(Object.entries({ ...q, ...muda }).filter(([, v]) => v)); return '#/buscar' + (String(p) ? '?' + p : ''); };
function filtros(q, id) {
  const radio = (nome, ops) => ops.map(([v, t]) => h`<label class="${c.marcar}"><input type="radio" name="${nome}" value="${v}" ${(q[nome] || '') === v ? h`checked` : ''}><span>${t}</span></label>`);
  return h`<form class="${s.filtros}" data-f="filtros" id="${id}">
    <fieldset><legend>Preço</legend>${radio('faixa', FAIXAS)}</fieldset>
    <fieldset><legend>Mostrar só</legend>
      <label class="${c.marcar}"><input type="checkbox" name="oferta" value="1" ${q.oferta ? h`checked` : ''}><span>Em oferta</span></label>
      <label class="${c.marcar}"><input type="checkbox" name="estoque" value="1" ${q.estoque ? h`checked` : ''}><span>Com estoque</span></label></fieldset>
    ${id === 'filtros-painel' ? btn('Ver produtos', { submit: true }) : ''}</form>`;
}
function resultados(q) {
  const r = L.buscar(q);
  const cat = L.categoria(q.cat);
  const ativos = [
    q.cat && cat && [cat.nome, 'cat'], q.faixa && [FAIXAS.find((f) => f[0] === q.faixa)?.[1] || 'Preço', 'faixa'],
    q.oferta && ['Em oferta', 'oferta'], q.estoque && ['Com estoque', 'estoque'], q.q && [`“${q.q}”`, 'q'],
  ].filter(Boolean);
  return h`<div class="${s.resTopo}"><p role="status">${plural(r.length, 'produto', 'produtos')}</p>
    <label class="${s.ordem}"><span class="so-leitor">Ordenar por</span><select data-ordem data-k="ordem">${ORD.map(([v, t]) => h`<option value="${v}" ${(q.ord || '') === v ? h`selected` : ''}>${t}</option>`)}</select></label></div>
    ${ativos.length ? h`<div class="${s.ativos}">${ativos.map(([t, k]) => h`<a href="${url(q, { [k]: '' })}" data-troca aria-label="Tirar filtro ${t}">${t}${ico('fechar')}</a>`)}</div>` : ''}
    ${r.length ? grade(r) : vazio('busca', 'Nada por aqui', 'Tente outra palavra ou tire algum filtro.', btn('Limpar tudo', { href: '#/buscar', tipo: 'claro' }))}`;
}
export function catalogo({ q }) {
  const cat = L.categoria(q.cat);
  return { titulo: cat?.nome || (q.oferta ? 'Ofertas' : 'Buscar'), aba: 'buscar', topo: 'busca', html: h`
    <nav class="${s.chips}" aria-label="Categorias"><a href="${url(q, { cat: '' })}" data-troca ${!q.cat ? h`aria-current="true"` : ''}>Tudo</a>${L.catsAtivas().map((k) => h`<a href="${url(q, { cat: k.id })}" data-troca class="${corCat(k.id)}" ${q.cat === k.id ? h`aria-current="true"` : ''}>${k.curto || k.nome}</a>`)}</nav>
    <div class="${s.catalogo}"><aside class="${s.lateral}"><h1>${cat?.nome || (q.oferta ? 'Ofertas' : 'Todos os produtos')}</h1>${filtros(q, 'filtros-lado')}</aside>
    <div><div class="${s.filtroCel}">${btn('Filtrar', { a: 'abrirFiltros', tipo: 'claro', icone: 'filtro' })}</div><div data-res>${resultados(q)}</div></div></div>` };
}
export function soResultados(q) { const r = $('[data-res]'); if (r) r.innerHTML = resultados(q); }
acoes.abrirFiltros = () => painel('Filtrar', filtros(nav.tela.q, 'filtros-painel'));
formularios.filtros = (d) => { fecharPainel(); nav.ir(url({ q: nav.tela.q.q, ord: nav.tela.q.ord, cat: nav.tela.q.cat, faixa: d.faixa, oferta: d.oferta, estoque: d.estoque }), true); };

/* ---------- Descobrir ---------- */
export function descobrir() {
  const v = L.vitrine().filter((p) => L.disponivel(p));
  // Alterna as categorias para não repetir a mesma em seguida
  const g = L.catsAtivas().map((k) => v.filter((p) => p.cat === k.id)); const ps = [];
  while (g.some((x) => x.length)) g.forEach((x) => x.length && ps.push(x.shift()));
  return { titulo: 'Descobrir', aba: 'descobrir', topo: 'nenhum', semRodape: true, html: h`<h1 class="so-leitor">Descobrir</h1>
    <button type="button" class="${s.descVoltar}" data-a="voltar" aria-label="Voltar">${ico('voltar')}</button>
    <div class="${s.desc}" data-feed tabindex="0" role="region" aria-label="Produtos em tela cheia. Use as setas para cima e para baixo.">
    ${ps.map((p, i) => h`<article class="${cx(s.descItem, corCat(p.cat))}">
      <div class="${s.descFoto}">${foto(p.fotos[0], { peq: false, pos: p.pos, alt: p.nome, cedo: i < 1 })}</div>
      <div class="${s.descTexto}"><a class="${s.descCat}" href="#/buscar?cat=${p.cat}">${L.categoria(p.cat).nome}</a><h2><a href="#/produto/${p.id}">${p.nome}</a></h2><p>${p.desc}</p>${preco(p, { grande: true })}
        <div class="${s.descBtns}">${btn(p.vars.length > 1 ? 'Escolher e comprar' : 'Adicionar ao carrinho', { a: 'rapido', d: { id: p.id } })}${coracao(p)}</div></div>
    </article>`)}</div>
    <div class="${s.descSetas}"><button type="button" class="${c.redondo}" data-a="feed" data-n="-1" aria-label="Produto anterior">${ico('cima')}</button><button type="button" class="${c.redondo}" data-a="feed" data-n="1" aria-label="Próximo produto">${ico('baixo')}</button></div>` };
}
acoes.feed = (el) => { const f = $('[data-feed]'); const n = Math.round(f.scrollTop / f.clientHeight) + +el.dataset.n; f.scrollTo({ top: n * f.clientHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };

/* ---------- Produto ---------- */
const escolha = {}; // opção escolhida de cada produto
export function conteudoProduto(p, emPainel) {
  const n = L.disponivel(p);
  const vSel = p.vars.find((v) => v.id === escolha[p.id]) || p.vars.find((v) => L.livre(v)) || p.vars[0];
  const l = L.livre(vSel);
  const [a, b] = [L.diasUteis(5), L.diasUteis(8)];
  const comb = (COMBINA[p.id] || L.vitrine().filter((x) => x.cat === p.cat && x.id !== p.id).map((x) => x.id)).map(L.produto).filter((x) => L.noAr(x) && L.disponivel(x)).slice(0, 4);
  const T = emPainel ? 'h2' : 'h1';
  const botoes = l ? h`${btn('Adicionar ao carrinho', { a: 'por', d: { id: p.id, vid: vSel.id }, tipo: 'claro' })}${btn('Comprar agora', { a: 'comprar', d: { id: p.id, vid: vSel.id } })}`
    : h`<p class="${s.semEstoque}">${n ? 'Esta opção esgotou. Escolha outra acima.' : 'Esgotado no momento.'}</p>${n ? '' : btn('Ver parecidos', { href: `#/buscar?cat=${p.cat}&estoque=1`, tipo: 'claro' })}`;
  return h`<div class="${s.produto}">
    <div class="${s.fotos}" ${p.fotos.length > 1 ? h`tabindex="0" role="group" aria-label="Fotos do produto"` : ''}>${p.fotos.map((f, i) => foto(f, { peq: false, pos: i ? '' : p.pos, alt: i ? `${p.nome}, outra foto` : p.nome, cedo: !i }))}${coracao(p)}${p.fotos.length > 1 ? h`<span class="${s.contaFotos}">${p.fotos.length} fotos</span>` : ''}</div>
    <div class="${s.info}">
      <a class="${cx(s.infoCat, corCat(p.cat))}" href="#/buscar?cat=${p.cat}">${L.categoria(p.cat).nome}</a>
      ${T === 'h1' ? h`<h1>${p.nome}</h1>` : h`<h2 class="${s.nomeP}">${p.nome}</h2>`}
      ${preco(p, { grande: true })}
      <p class="${s.parcela}">No cartão, ${p.preco >= 6000 ? h`até 3x de ${reais(Math.ceil(p.preco / 3))} sem juros` : p.preco >= 4000 ? h`até 2x de ${reais(Math.ceil(p.preco / 2))} sem juros` : 'em 1x'} (condição de exemplo)</p>
      <fieldset class="${s.opcoes}"><legend>${p.tipo}: <b>${vSel.nome}</b></legend>${p.vars.map((v) => h`<label class="${cx(!L.livre(v) && s.fora)}"><input type="radio" name="opcao" value="${v.id}" data-opcao="${p.id}" data-k="op-${v.id}" ${v === vSel ? h`checked` : ''}><span>${v.cor ? h`<i style="background:${v.cor}"></i>` : ''}${v.nome}${!L.livre(v) ? h`<small>esgotado</small>` : ''}</span></label>`)}</fieldset>
      ${l && l <= S.loja.estoqueBaixo ? h`<p class="${s.poucas}">${l === 1 ? 'Última unidade' : `Últimas ${l} unidades`} em estoque</p>` : ''}
      <div class="${s.comprar}">${botoes}</div>
      ${reelDo(p.id) ? h`<a class="${s.verReel}" href="#/reels/${reelDo(p.id).id}">${ico('video')}Ver em vídeo</a>` : ''}
      <ul class="${s.promessas}"><li>${ico('caminhao')}<span>Chega entre <b>${data(a)}</b> e <b>${data(b)}</b> na entrega econômica</span></li><li>${ico('loja')}<span>Retire grátis na ${S.loja.endereco}</span></li>${S.loja.fielAtivo ? h`<li>${ico('presente')}<span><a href="#/fidelidade">Vale ${pts(L.pontosGanha(p.preco))}</a> comprando com conta</span></li>` : ''}<li>${ico('repetir')}<span><a href="#/trocas">Troca em até 7 dias</a></span></li></ul>
      <div class="${s.sobre}"><h3>Sobre o produto</h3><p>${p.desc}</p>${p.detalhes?.length ? h`<ul>${p.detalhes.map((d) => h`<li>${d}</li>`)}</ul>` : ''}<p class="${s.nota}">Produto fictício. A foto é ilustrativa.</p></div>
    </div>
    ${comb.length ? h`<div class="${s.combina}"><h3>Combina com este</h3>${trilho(comb, 'Combina com este')}</div>` : ''}
  </div>`;
}
export function produto({ id }) {
  const p = L.produto(id);
  if (!L.noAr(p)) return { titulo: 'Produto', topo: 'voltar', html: vazio('caixa', 'Produto não encontrado', 'Ele pode ter saído da loja.', btn('Ver todos os produtos', { href: '#/buscar' })) };
  return { titulo: p.nome, topo: 'voltar', html: h`<nav class="${s.trilha}" aria-label="Você está em"><a href="#/">Início</a>${ico('ir')}<a href="#/buscar?cat=${p.cat}">${L.categoria(p.cat).nome}</a>${ico('ir')}<span>${p.nome}</span></nav>${conteudoProduto(p)}` };
}
export function escolher(pid, vid) { escolha[pid] = vid; }
const avisaCarrinho = (nome) => toast(`${nome} está no carrinho`, { link: '#/carrinho', rotulo: 'Ver carrinho' });
acoes.por = (el) => { const p = L.produto(el.dataset.id); L.adicionar(p.id, el.dataset.vid); nav.selos(); avisaCarrinho(p.nome); };
acoes.comprar = (el) => {
  if (!S.carrinho.some((i) => i.vid === el.dataset.vid)) L.adicionar(el.dataset.id, el.dataset.vid);
  nav.selos(); nav.ir('#/checkout/contato');
};
acoes.rapido = (el) => {
  const p = L.produto(el.dataset.id);
  if (p.vars.length > 1) return nav.ir('#/produto/' + p.id);
  L.adicionar(p.id, p.vars[0].id); nav.selos(); avisaCarrinho(p.nome);
};
acoes.fav = (el) => {
  const liga = L.alternarFav(el.dataset.fav);
  $$(`[data-fav="${el.dataset.fav}"]`).forEach((b) => b.setAttribute('aria-pressed', String(liga)));
  nav.selos(); toast(liga ? 'Guardado nos favoritos' : 'Saiu dos favoritos');
  if (nav.tela.nome === 'favoritos') nav.atualizar();
};
acoes.cupomRapido = () => { if (L.cupomVale()) return nav.ir('#/carrinho'); L.aplicarCupom(S.loja.cupomCodigo); toast('Cupom ativo. O desconto aparece no carrinho.'); nav.atualizar(); };

/* ---------- Favoritos ---------- */
export function favoritos() {
  const ps = L.favoritos().map(L.produto).filter(L.noAr);
  return { titulo: 'Favoritos', nome: 'favoritos', aba: 'favoritos', topo: 'titulo', html: h`<h1 class="${s.tituloPag}">Favoritos</h1>${ps.length ? grade(ps) : vazio('coracao', 'Nenhum favorito ainda', 'Toque no coração dos produtos para guardar aqui.', btn('Descobrir produtos', { href: '#/descobrir' }))}` };
}

/* ---------- Carrinho ---------- */
export const formCupom = () => (L.cupomVale() ? h`<p class="${s.cupomOn}">${ico('etiqueta')}<span>Cupom <b>${S.cupom}</b> ativo</span><button type="button" class="${c.link}" data-a="tirarCupom">Tirar</button></p>`
  : h`<form data-f="cupom" class="${s.cupomForm}">${campo('cupom', 'Cupom de desconto', { max: 20 })}${btn('Aplicar', { tipo: 'claro', submit: true })}</form>`);
export function carrinho() {
  const ls = L.linhas();
  if (!ls.length) return { titulo: 'Carrinho', aba: 'carrinho', topo: 'titulo', html: h`<h1 class="${s.tituloPag}">Carrinho</h1>${vazio('carrinho', 'Seu carrinho está vazio', 'Que tal começar pelas ofertas do dia?', btn('Ver ofertas', { href: '#/buscar?oferta=1' }))}` };
  const r = L.resumo(); const ruim = ls.some((l) => l.erro);
  return { titulo: 'Carrinho', aba: 'carrinho', topo: 'titulo', html: h`<h1 class="${s.tituloPag}">Carrinho</h1>
    <div class="${s.duas}"><div>${barraFrete(r.base)}
      <ul class="${s.itens}">${ls.map((l) => h`<li class="${cx(s.item, l.erro && s.itemRuim)}">
        <a href="#/produto/${l.pid}" tabindex="-1" aria-hidden="true">${l.p ? foto(l.p.fotos[0], { pos: l.p.pos }) : ''}</a>
        <div><h2><a href="#/produto/${l.pid}">${l.p?.nome || 'Produto removido'}</a></h2><p>${l.v ? `${l.p.tipo}: ${l.v.nome}` : ''}</p>${l.erro ? h`<p class="${s.itemErro}">${ico('alerta')}${l.erro}</p>` : ''}</div>
        ${l.p ? h`<b>${reais(l.p.preco * l.qtd)}</b>` : ''}
        <div class="${s.itemQtd}">${qtdBtn(l)}<button type="button" class="${c.link}" data-a="tirar" data-vid="${l.vid}">Remover</button></div></li>`)}</ul><div class="${s.conviteCarrinho}">${convite(r.liquido, { depois: 'checkout' })}</div></div>
    <aside class="${cx(c.caixa, s.resumo)}"><h2>Resumo</h2>${formCupom()}${usarPontos(r)}${contas(r, { semFrete: true })}
      <p class="${s.pixDica}">${ico('pix')}No Pix fica <b>${reais(L.precoPix(r.liquido))}</b> mais a entrega</p>
      <p class="${s.nota}">Os produtos só ficam separados para você depois de confirmar o pedido.</p>
      <div class="${s.fixo}" data-fixo><p><span>Total</span><b>${reais(r.total)}</b></p>${ruim ? btn('Ajuste os itens acima', { desligado: true }) : btn('Continuar', { href: '#/checkout/contato' })}</div></aside></div>` };
}
acoes.qtd = (el) => { L.mudarQtd(el.dataset.vid, +el.dataset.n); nav.atualizar(); };
acoes.tirar = (el) => { L.tirar(el.dataset.vid); nav.atualizar(); toast('Item removido'); };
acoes.tirarCupom = () => { L.tirarCupom(); nav.atualizar(); };
formularios.cupom = (d) => { L.aplicarCupom(d.cupom); toast('Cupom aplicado'); nav.atualizar(); };
