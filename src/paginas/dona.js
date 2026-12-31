import { h, ico, c, cx, btn, reais, campoReais, data, dataHora, campo, marcar, contas, miniItem, enderecoTxt, etiqueta, linhaTempo, vazio, foto, acoes, formularios, nav, toast, confirmar, painel, fecharPainel, plural, corCat, dia, mostrarErro, $, $$ } from '../ui.js';
import * as L from '../loja.js';
import { FAMILIAS } from '../dados.js';
import * as G from '../graficos.js';
import { capaReel } from './reels.js';
import { guardarVideo, apagarVideo, capaDoVideo } from '../lib/videos.js';
import { caixaDemo, avisoSenha } from './conta.js';
import sc from '../estilos/conta.module.css';
import s from '../estilos/dona.module.css';
const { S } = L;

/* ---------- Login próprio ---------- */
export const login = () => ({ titulo: 'Painel da dona', layout: 'login', html: h`<div class="${sc.estreito}"><img class="${sc.logo}" src="./logo.png" alt="" width="88" height="88"><h1>Painel da dona</h1><p>Só para quem cuida da loja.</p>${caixaDemo('dona')}
  <form data-f="entrarDona" class="${sc.form}">${campo('email', 'E-mail', { tipo: 'email', auto: 'username', largo: true })}${campo('senha', 'Senha', { tipo: 'password', auto: 'current-password', largo: true })}${avisoSenha()}${btn('Entrar no painel', { submit: true })}</form><p class="${sc.troca}"><a href="#/">Voltar para a loja</a></p></div>` });
formularios.entrarDona = (d) => { L.entrar(d.email, d.senha, 'ADMIN'); nav.atualizar(true); toast('Painel aberto'); };
acoes.sairDona = () => { L.sairDona(); nav.ir('#/dona'); nav.atualizar(true); };
const tela = (aba, titulo, html, extra) => ({ titulo, layout: 'dona', aba, html: h`<h1 class="${cx(s.h1, aba !== 'inicio' && s.h1Cel)}">${titulo}</h1>${html}`, ...extra });

/* ---------- Início ---------- */
const PROX = (p) => ({ pago: 'Começar a separar', separando: 'Já embalei', pronto: L.ehRetirada(p) ? 'Cliente retirou' : 'Colar rastreio e enviar', enviado: 'Marcar como entregue' })[p.status];
const cx100 = (n) => Math.max(0, Math.min(100, n));
const muda = (v) => (v == null ? '' : h`<em class="${cx(s.muda, v < 0 && s.caiu)}">${v > 0 ? 'Subiu' : v < 0 ? 'Caiu' : 'Igual,'} ${Math.abs(v)}%</em>`);
// Avisos em português claro, tirados dos números
const SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
function dicas(r) {
  const l = []; const vv = L.vencendo(30); const passou = vv.filter((x) => x.dias < 0); const perto = vv.filter((x) => x.dias >= 0);
  if (passou.length) l.push(['validade', 'rosa', passou.length === 1 ? `${passou[0].p.nome} venceu` : `${passou.length} produtos venceram`, `${plural(passou.reduce((t, x) => t + x.qtd, 0), 'unidade já não aparece', 'unidades já não aparecem')} na loja. Tire da prateleira e dê baixa.`, btn('Ver validade', { href: '#/dona/estoque?f=validade', tipo: 'claro' })]);
  if (perto.length) l.push(['validade', 'lilas', `${plural(perto.length, 'produto vence', 'produtos vencem')} em até 30 dias`, `O primeiro é ${perto[0].p.nome}, em ${dia(perto[0].ate)}. Uma promoção ajuda a vender a tempo.`, btn('Ver validade', { href: '#/dona/estoque?f=validade', tipo: 'claro' })]);
  const acaba = r.mais.slice(0, 8).filter((x) => x.dura <= 15).sort((a, b) => a.dura - b.dura)[0]; const [parado] = r.menos.filter((x) => !x.p.de);
  if (acaba) l.push(['alerta', 'rosa', `${acaba.p.nome} está acabando`, L.disponivel(acaba.p) ? `Nesse ritmo, o estoque dura uns ${plural(acaba.dura, 'dia', 'dias')}.` : 'É um dos que mais saem e já esgotou.', btn('Repor', { a: 'movimento', d: { tipo: 'entrada', pid: acaba.p.id, vid: [...acaba.p.vars].sort((a, b) => L.livre(a) - L.livre(b))[0].id }, tipo: 'claro' })]);
  if (parado) l.push(['etiqueta', 'roxo', `${parado.p.nome} quase não saiu`, `${parado.qtd ? `Vendeu ${parado.qtd} em ${r.dias} dias` : `Nenhuma venda em ${r.dias} dias`} e há ${reais(parado.parado)} parados na prateleira.`, btn('Fazer promoção', { a: 'promo', d: { id: parado.p.id }, tipo: 'claro' })]);
  const base = r.qtd ? r.valorItens / r.qtd : 0; const ideal = Math.round((base * 1.25) / 1000) * 1000;
  if (base && S.loja.freteGratis > base * 1.5) l.push(['caminhao', 'azul', 'O frete grátis pode estar longe demais', `A compra média tem ${reais(base)} em produtos e o grátis começa em ${reais(S.loja.freteGratis)}. Perto de ${reais(ideal)} pode animar mais gente a levar outro item.`, btn('Ver frete', { href: '#/dona/promocoes', tipo: 'claro' })]);
  const melhor = [...r.semana].sort((a, b) => b.total - a.total)[0];
  if (r.dias >= 28 && melhor.total) l.push(['relogio', 'lilas', `${SEMANA[melhor.d]} é seu melhor dia`, 'Bom momento para postar novidade no Instagram.', '']);
  return l.slice(0, 4);
}
const cartaoDica = ([i, cor, tit, txt, acao]) => h`<li class="${c['cor-' + cor]}"><i>${ico(i)}</i><div><b>${tit}</b><p>${txt}</p></div>${acao}</li>`;

export function inicio() {
  const v = L.vendasPorDia(14); const hoje = v.at(-1); const r = L.relatorio(30);
  const st = (...x) => S.pedidos.filter((p) => x.includes(p.status)); const separar = st('pago', 'separando').reverse(); const baixo = L.estoqueBaixo();
  const h0 = new Date(); h0.setHours(0, 0, 0, 0);
  const balcao = S.movimentos.filter((m) => m.tipo === 'loja' && new Date(m.em) >= h0).reduce((t, m) => t + (m.valor || 0), 0);
  const mes = L.vendasDoMes(); const pct = S.loja.meta ? Math.round((mes / S.loja.meta) * 100) : 0;
  const tarefa = (href, cor, i, n, txt) => h`<a href="${href}" class="${c['cor-' + cor]}"><i>${ico(i)}</i><b>${n}</b><span>${txt}</span></a>`;
  return tela('inicio', 'Hoje na loja', h`
    <div class="${s.topoInicio}">
      <section class="${s.principal}"><h2>Vendas do site hoje</h2><b>${reais(hoje.total)}</b><p>${plural(hoje.qtd, 'pedido pago', 'pedidos pagos')}${balcao ? `, mais ${reais(balcao)} no balcão` : ''}. Ontem foram ${reais(v.at(-2).total)}.</p>
        <div class="${s.meta}"><p><span>Meta do mês</span><button type="button" data-a="mudarMeta">Mudar</button></p><progress max="100" value="${cx100(pct)}" aria-label="Meta do mês"></progress><p><span>${reais(mes)} de ${reais(S.loja.meta)}</span><b>${pct}%</b></p></div></section>
      <div class="${s.numeros}">${tarefa('#/dona/pedidos?c=pago', 'roxo', 'caixa', separar.length, 'para separar')}${tarefa('#/dona/pedidos?c=pronto', 'azul', 'caminhao', st('pronto').length, 'prontos para sair')}${tarefa('#/dona/estoque?f=baixo', 'rosa', 'alerta', baixo.length, 'com estoque baixo')}${tarefa('#/dona/pedidos?c=aguardando', 'lilas', 'relogio', st('aguardando').length, 'esperando pagamento')}</div>
    </div>
    <nav class="${s.rapidas}" aria-label="Ações rápidas"><a href="#/dona/balcao" class="${c['cor-rosa']}"><i>${ico('loja')}</i>Venda no balcão</a><button type="button" data-a="editarProduto" class="${c['cor-roxo']}"><i>${ico('mais')}</i>Novo produto</button><button type="button" data-a="movimento" data-tipo="entrada" class="${c['cor-azul']}"><i>${ico('estoque')}</i>Entrada de estoque</button><a href="#/dona/promocoes" class="${c['cor-lilas']}"><i>${ico('etiqueta')}</i>Promoções e frete</a></nav>
    <section class="${s.dicas}"><h2>Vale a pena olhar</h2><ul>${dicas(r).map(cartaoDica)}</ul></section>
    <div class="${s.colunas} ${s.semLargo}">
      <section class="${c.caixa}"><div class="${s.topoCaixa}"><h2>Vendas em 14 dias</h2><a href="#/dona/numeros">Ver números</a></div><p class="${s.sub}">${reais(v.slice(-7).reduce((t, d) => t + d.total, 0))} nos últimos 7 dias. Inclui pedidos de exemplo.</p>${G.colunas(v)}</section>
      <section class="${c.caixa}"><div class="${s.topoCaixa}"><h2>Mais saem</h2><a href="#/dona/numeros">Ver todos</a></div>${G.ranking(r.mais.slice(0, 4).map((x) => ({ p: x.p, v: x.qtd, txt: `${x.qtd} un.`, sub: `${reais(x.valor)} em 30 dias` })))}</section>
      <section class="${c.caixa}"><div class="${s.topoCaixa}"><h2>Separar agora</h2><a href="#/dona/pedidos?c=pago">Abrir quadro</a></div>${separar.length ? h`<ul class="${s.fila}">${separar.slice(0, 4).map((p) => h`<li><a href="#/dona/pedido/${p.cod}"><b>${p.cliente.nome}</b><span>${p.cod}, ${plural(p.itens.reduce((t, i) => t + i.qtd, 0), 'item', 'itens')}</span></a>${btn(PROX(p), { a: 'avancar', d: { cod: p.cod }, tipo: 'claro' })}</li>`)}</ul>` : h`<p>Nada para separar. Aproveite o café.</p>`}</section>
      <section class="${c.caixa}"><div class="${s.topoCaixa}"><h2>Estoque baixo</h2><a href="#/dona/estoque?f=baixo">Ver todos</a></div>${baixo.length ? h`<ul class="${s.fila}">${baixo.slice(0, 4).map(({ p, v: o }) => h`<li><a href="#/dona/estoque?q=${encodeURIComponent(p.nome)}"><b>${p.nome}</b><span>${o.nome}: ${L.livre(o) ? plural(L.livre(o), 'restante', 'restantes') : 'esgotado'}</span></a>${btn('Repor', { a: 'movimento', d: { tipo: 'entrada', pid: p.id, vid: o.id }, tipo: 'claro' })}</li>`)}</ul>` : h`<p>Tudo abastecido.</p>`}</section>
    </div>`);
}
acoes.mudarMeta = () => painel('Meta do mês', h`<form data-f="meta" class="${sc.form}">${campo('meta', 'Quanto quer vender no site por mês? (R$)', { valor: campoReais(S.loja.meta), modo: 'decimal', largo: true })}${btn('Salvar meta', { submit: true })}</form>`);
formularios.meta = (d) => { L.salvarMeta(d); fecharPainel(); nav.atualizar(); toast('Meta salva'); };

/* ---------- Números ---------- */
export function numeros({ q }) {
  const dias = q.d === '7' ? 7 : 30; const r = L.relatorio(dias); const est = r.pessoas.novas + r.pessoas.voltaram;
  const num = (cor, t, v, m, sub) => h`<div class="${c['cor-' + cor]}"><span>${t}</span><b>${v}</b>${muda(m)}${sub ? h`<small>${sub}</small>` : ''}</div>`;
  const caixa = (t, sub, dentro, cls) => h`<section class="${cx(c.caixa, cls)}"><h2>${t}</h2>${sub ? h`<p class="${s.sub}">${sub}</p>` : ''}${dentro}</section>`;
  return tela('numeros', 'Números', h`<div class="${s.barra}">${chips('#/dona/numeros', [['30', 'Últimos 30 dias'], ['7', 'Últimos 7 dias']], String(dias), 'd')}</div>
    <div class="${s.kpis}">${num('roxo', 'Vendas do site', reais(r.total), r.var.total)}${num('rosa', 'Pedidos pagos', r.qtd, r.var.qtd, r.cancelados ? plural(r.cancelados, 'cancelado', 'cancelados') : '')}${num('azul', 'Valor médio por pedido', reais(r.ticket), r.var.ticket)}${num('lilas', 'Itens por pedido', r.qtd ? (r.itens / r.qtd).toFixed(1).replace('.', ',') : '0', null, `${r.unidades} unidades com o balcão`)}</div>
    <p class="${s.nota}">Subiu ou caiu em relação aos ${dias} dias anteriores. Inclui pedidos de exemplo.</p>
    <div class="${s.colunas}">
      ${caixa('Vendas por dia', '', G.linha(r.serie, r.serieAntes))}
      ${caixa('O que mais sai', 'Site e balcão, em unidades. Capriche nas fotos e não deixe faltar.', r.mais.length ? G.ranking(r.mais.slice(0, 6).map((x) => ({ p: x.p, v: x.qtd, txt: `${x.qtd} un.`, sub: `${x.pct}% do que saiu, ${reais(x.valor)}. ${L.disponivel(x.p) ? `Estoque para uns ${x.dura} dias` : 'Esgotado'}` }))) : h`<p>Nenhuma venda no período.</p>`)}
      ${caixa('O que menos sai', 'Tem estoque, mas quase não vende. Bons candidatos a promoção.', G.ranking(r.menos.slice(0, 6).map((x) => ({ p: x.p, semPos: true, txt: x.qtd ? `${x.qtd} un.` : 'Nenhuma', sub: `${plural(L.disponivel(x.p), 'unidade parada', 'unidades paradas')}, ${reais(x.parado)}` })), { acao: (i) => btn(i.p.de ? 'Já em promoção' : 'Fazer promoção', { a: 'promo', d: { id: i.p.id }, tipo: 'claro' }) }))}
      ${caixa('Vendas por categoria', 'Valor dos produtos, sem descontos.', G.deitadas(r.cats.map((x) => ({ nome: x.c.nome, v: x.valor, txt: reais(x.valor) }))))}
      ${dias === 30 ? caixa('Dias que mais vendem', 'Total em reais por dia da semana. Bom para saber quando postar.', G.semana(r.semana)) : ''}
      ${caixa('Como pagam', '', G.rosca([{ nome: 'Pix', v: r.pagamento.pix || 0 }, { nome: 'Cartão', v: r.pagamento.cartao || 0 }], 'pedidos'))}
      ${caixa('Como recebem', `Fretes cobrados: ${reais(r.frete.cobrado)}. Entregas grátis: ${r.frete.gratis} de ${r.frete.comEntrega}.`, h`${G.rosca([{ nome: 'Econômica', v: r.entrega.economica || 0 }, { nome: 'Rápida', v: r.entrega.rapida || 0 }, { nome: 'Retirada', v: r.entrega.retirada || 0 }], 'pedidos')}${btn('Mudar fretes', { href: '#/dona/promocoes', tipo: 'claro' })}`)}
      ${caixa('Quem compra', 'Pessoas que compraram no período.', est ? G.rosca([{ nome: 'Já compraram antes', v: r.pessoas.voltaram }, { nome: 'Primeira compra', v: r.pessoas.novas }], 'pessoas') : h`<p>Ninguém no período.</p>`)}
    </div>`);
}

/* ---------- Promoções e frete ---------- */
export function promocoes() {
  const l = S.loja; const r = L.relatorio(30); const on = S.produtos.filter((p) => p.de); const sug = r.menos.filter((x) => !x.p.de).slice(0, 4);
  return tela('promocoes', 'Promoções e frete', h`<div class="${s.colunas} ${s.semLargo} ${s.solto}">
    <section class="${c.caixa}"><div class="${s.topoCaixa}"><h2>Em promoção agora</h2><b>${on.length}</b></div><p class="${s.sub}">Aparecem em “Ofertas do dia” na loja.</p>${on.length ? G.ranking(on.map((p) => ({ p, semPos: true, txt: `-${Math.round((1 - p.preco / p.de) * 100)}%`, sub: `De ${reais(p.de)} por ${reais(p.preco)}` })), { acao: (i) => btn('Mudar', { a: 'promo', d: { id: i.p.id }, tipo: 'claro' }) }) : h`<p>Nenhum produto em promoção.</p>`}</section>
    <div class="${sc.detLado}">
      <section class="${c.caixa}"><h2>Sugestões</h2><p class="${s.sub}">O que menos saiu em 30 dias.</p>${G.ranking(sug.map((x) => ({ p: x.p, semPos: true, txt: reais(x.p.preco), sub: `${x.qtd ? `Saiu ${x.qtd}` : 'Não saiu'}, ${L.disponivel(x.p)} em estoque` })), { acao: (i) => btn('Fazer promoção', { a: 'promo', d: { id: i.p.id }, tipo: 'claro' }) })}${btn('Escolher outro produto', { a: 'promo', tipo: 'claro', icone: 'mais' })}</section>
      <section class="${c.caixa}"><h2>Cupom de desconto</h2><form data-f="cupomDona" class="${sc.form}">${campo('cupomCodigo', 'Código', { valor: l.cupomCodigo, max: 20 })}${campo('cupomPct', 'Desconto (%)', { valor: l.cupomPct, tipo: 'number', modo: 'numeric' })}<div class="${c.largo}">${marcar('cupomAtivo', 'Cupom funcionando na loja', l.cupomAtivo)}</div>${btn('Salvar cupom', { submit: true })}</form></section>
      <section class="${c.caixa}"><h2>Frete e Pix</h2><p class="${s.sub}">Em 30 dias você cobrou ${reais(r.frete.cobrado)} em fretes e deu ${plural(r.frete.gratis, 'entrega grátis', 'entregas grátis')}. A compra média tem ${reais(r.qtd ? r.valorItens / r.qtd : 0)} em produtos.</p><form data-f="frete" class="${sc.form}">${campo('freteEconomico', 'Entrega econômica (R$)', { valor: campoReais(l.freteEconomico), modo: 'decimal' })}${campo('freteRapido', 'Entrega rápida (R$)', { valor: campoReais(l.freteRapido), modo: 'decimal' })}${campo('freteGratis', 'Grátis a partir de (R$)', { valor: campoReais(l.freteGratis), modo: 'decimal' })}${campo('descPix', 'Desconto no Pix (%)', { valor: l.descPix, tipo: 'number', modo: 'numeric' })}${btn('Salvar frete e Pix', { submit: true })}</form></section></div></div>`);
}
const previa = (p, pct) => { const novo = L.precoPromo(p, +pct || 0); return h`<span>De <s>${reais(p.de || p.preco)}</s></span><b>${reais(novo)}</b><span>No Pix, ${reais(L.precoPix(novo))}</span>`; };
acoes.promo = (el) => {
  const p = L.produto(el.dataset.id);
  if (!p) return painel('Qual produto?', h`<div class="${sc.linhas}">${S.produtos.filter((x) => x.ativo && !x.de).map((x) => h`<button type="button" class="${cx(sc.linha, s.linhaBtn)}" data-a="promo" data-id="${x.id}">${foto(x.fotos[0], { pos: x.pos })}<span><b>${x.nome}</b>${reais(x.preco)}, ${L.disponivel(x)} em estoque</span>${ico('ir')}</button>`)}</div>`);
  const pct = p.de ? Math.round((1 - p.preco / p.de) * 100) : 15;
  painel(p.nome, h`<form data-f="promo" class="${sc.form}"><input type="hidden" name="id" value="${p.id}"><fieldset class="${cx(s.tipos, s.pcts, c.largo)}"><legend>Quanto de desconto?</legend>${[10, 15, 20, 30].map((n) => h`<label><input type="radio" name="atalho" value="${n}" data-pct ${n === pct ? h`checked` : ''}><span>${n}%</span></label>`)}</fieldset>
    ${campo('pct', 'Outro valor (%)', { valor: pct, tipo: 'number', modo: 'numeric', largo: true })}<div class="${cx(s.previa, c.largo)}" data-previa="${p.id}" aria-live="polite">${previa(p, pct)}</div><p class="${c.largo}">Confira se o preço novo ainda cobre o que você pagou no produto.</p>${btn('Colocar em promoção', { submit: true })}</form>${p.de ? btn('Tirar da promoção', { a: 'tirarPromo', d: { id: p.id }, tipo: 'perigoClaro' }) : ''}`);
};
export function mexeuPromo(t) {
  if ('pct' in t.dataset) $('#f-pct').value = t.value; else $$('[data-pct]').forEach((x) => { x.checked = x.value === t.value; });
  const cxp = $('[data-previa]'); cxp.innerHTML = previa(L.produto(cxp.dataset.previa), $('#f-pct').value);
}
formularios.promo = (d) => { const p = L.fazerPromocao(d.id, d.pct); fecharPainel(); nav.atualizar(); toast(`${p.nome} agora por ${reais(p.preco)}`); };
acoes.tirarPromo = (el) => { L.tirarPromocao(el.dataset.id); fecharPainel(); nav.atualizar(); toast('Voltou ao preço normal'); };
formularios.cupomDona = (d) => { L.salvarCupom(d); nav.atualizar(); toast('Cupom salvo'); };
formularios.frete = (d) => { L.salvarFrete(d); nav.atualizar(); toast('Frete e Pix salvos. A loja já mudou.'); };

/* ---------- Pedidos ---------- */
const FILTROS = [['', 'Todos', () => true], ['aguardando', 'Aguardando pagamento', (p) => p.status === 'aguardando'], ['separar', 'Para separar', (p) => ['pago', 'separando'].includes(p.status)], ['pronto', 'Prontos', (p) => p.status === 'pronto'], ['enviado', 'Enviados', (p) => p.status === 'enviado'], ['entregue', 'Entregues', (p) => p.status === 'entregue'], ['cancelado', 'Cancelados', (p) => p.status === 'cancelado']];
const chips = (base, ops, atual, par = 'f') => h`<nav class="${s.chips}" aria-label="Filtros">${ops.map(([k, t, n]) => h`<a href="${base}${k ? `${base.includes('?') ? '&' : '?'}${par}=${k}` : ''}" data-troca ${(atual || '') === k ? h`aria-current="true"` : ''}>${t}${n != null ? h` <span>${n}</span>` : ''}</a>`)}</nav>`;
const campoBusca = (rotulo, q) => h`<label class="${s.busca}">${ico('busca')}<span class="so-leitor">${rotulo}</span><input type="search" data-busca-dona data-k="busca-dona" placeholder="${rotulo}" value="${q || ''}"></label>`;
const bate = (t, q) => L.semAcento(q || '').split(/\s+/).every((x) => L.semAcento(t).includes(x));
const COLS = [['aguardando', 'Aguardando pagamento'], ['pago', 'Para separar'], ['separando', 'Separando'], ['pronto', 'Prontos'], ['enviado', 'Enviados'], ['entregue', 'Entregues']];
const vista = (a) => h`<nav class="${s.chips}" aria-label="Jeito de ver"><a href="#/dona/pedidos" data-troca ${a === 'q' ? h`aria-current="true"` : ''}>Quadro</a><a href="#/dona/pedidos?v=lista" data-troca ${a === 'l' ? h`aria-current="true"` : ''}>Lista</a></nav>`;
const faz = (iso) => { const m = Math.round((Date.now() - new Date(iso)) / 60000); return m < 60 ? `há ${Math.max(1, m)} min` : m < 1440 ? `há ${Math.floor(m / 60)} h` : `há ${plural(Math.floor(m / 1440), 'dia', 'dias')}`; };
function quadro(q) {
  const limite = Date.now() - 7 * 86400000;
  const de = (k) => { const l = S.pedidos.filter((p) => p.status === k && (k !== 'entregue' || new Date(p.historico.at(-1).em) > limite)); return k === 'entregue' ? l : l.reverse(); };
  const cols = COLS.map(([k, t]) => [k, t, de(k)]); const ini = q.c || cols.find(([k, , l]) => ['pago', 'separando', 'pronto'].includes(k) && l.length)?.[0] || 'pago';
  return tela('pedidos', 'Pedidos', h`${vista('q')}
    <nav class="${s.abasQ}" aria-label="Etapas" data-rola>${cols.map(([k, t, l]) => h`<button type="button" class="${s['q-' + k]}" data-a="irColuna" data-c="${k}" data-k="col-${k}" ${k === ini ? h`aria-current="true"` : ''}>${t} <b>${l.length}</b></button>`)}</nav>
    <div class="${s.quadro}" data-quadro="${ini}" data-rola>${cols.map(([k, t, l]) => h`<section class="${cx(s.colQ, s['q-' + k])}" data-col="${k}" aria-label="${t}"><h2>${t}<b>${l.length}</b></h2><div>${l.length ? l.map((p) => h`<article class="${s.cartaoQ}" draggable="${String(!!PROX(p))}" data-pega="${p.cod}">
      <a href="#/dona/pedido/${p.cod}" draggable="false"><b>${p.cliente.nome}</b><span>${p.cod}, ${faz(p.historico.at(-1).em)}</span></a><div class="${sc.pilha}">${p.itens.slice(0, 4).map((i) => foto(i.foto, { pos: i.pos }))}</div>
      <p><span>${plural(p.itens.reduce((a, i) => a + i.qtd, 0), 'item', 'itens')}</span><strong>${reais(L.totais(p).total)}</strong></p><p>${ico(L.ehRetirada(p) ? 'loja' : 'caminhao')}<span>${p.entrega.nome}</span></p>${PROX(p) ? btn(PROX(p), { a: 'avancar', d: { cod: p.cod } }) : ''}</article>`) : h`<p class="${s.vazioQ}">Nada nesta etapa</p>`}</div></section>`)}</div>
    <p class="${s.nota}">No computador, arraste o cartão para a próxima etapa. No celular, passe para o lado e use o botão. Entregues mostra só os últimos 7 dias. <a href="#/dona/pedidos?v=lista&f=cancelado">Ver cancelados</a></p>`, { depois: () => irColuna(ini, true) });
}
export function irColuna(k, jaEsta) {
  const q = $('[data-quadro]'); const col = $(`[data-col="${k}"]`, q); if (!col) return;
  const liso = !jaEsta && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  q.scrollTo({ left: col.offsetLeft - q.offsetLeft - parseFloat(getComputedStyle(q).paddingLeft), behavior: liso ? 'smooth' : 'auto' }); marcaAba(k);
}
function marcaAba(k) {
  $$('[data-a=irColuna]').forEach((b) => { const on = b.dataset.c === k; if (on) { b.setAttribute('aria-current', 'true'); b.parentElement.scrollLeft = b.offsetLeft - b.parentElement.offsetLeft - 60; } else b.removeAttribute('aria-current'); });
}
export function rolouQuadro(q) { // ao passar o dedo, a aba acompanha
  if (q.scrollWidth <= q.clientWidth + 4) return;
  const m = q.scrollLeft + q.clientWidth / 2 + q.offsetLeft; const col = $$('[data-col]', q).find((x) => x.offsetLeft + x.offsetWidth >= m);
  if (col && $('[data-a=irColuna][aria-current]')?.dataset.c !== col.dataset.col) marcaAba(col.dataset.col);
}
acoes.irColuna = (el) => irColuna(el.dataset.c);
export async function soltou(cod, destino) {
  const p = L.pedido(cod); if (!p || p.status === destino) return;
  const prox = { pago: 'separando', separando: 'pronto', pronto: L.ehRetirada(p) ? 'entregue' : 'enviado', enviado: 'entregue' }[p.status];
  if (prox !== destino) return toast(p.status === 'aguardando' ? 'Este pedido só anda depois do pagamento.' : `Um passo por vez. O próximo é “${L.nomeStatus(p, prox)}”.`, { ruim: true });
  await acoes.avancar({ dataset: { cod } });
}
export function pedidos({ q }) {
  if (q.v !== 'lista' && !q.f) return quadro(q);
  const max = q.tudo ? Infinity : 30;
  const f = FILTROS.find((x) => x[0] === (q.f || '')) || FILTROS[0];
  const ps = S.pedidos.filter(f[2]).filter((p) => bate(`${p.cod} ${p.cliente.nome} ${p.cliente.email}`, q.q));
  return tela('pedidos', 'Pedidos', h`${vista('l')}${chips('#/dona/pedidos?v=lista', FILTROS.map(([k, t, fn]) => [k, t, S.pedidos.filter(fn).length]), q.f)}${campoBusca('Buscar por nome ou código', q.q)}
    ${ps.length ? h`<div class="${s.tab} ${s.tabPed}" role="table" aria-label="Pedidos"><div role="row" class="${s.cab}">${['Pedido', 'Cliente', 'Situação', 'Pagamento', 'Total', 'Próximo passo'].map((t) => h`<span role="columnheader">${t}</span>`)}</div>
    ${ps.slice(0, max).map((p) => h`<div role="row"><span role="cell"><a href="#/dona/pedido/${p.cod}"><b>${p.cod}</b></a><small>${dataHora(p.em)}</small></span><span role="cell">${p.cliente.nome}<small>${p.entrega.nome}</small></span><span role="cell">${etiqueta(p)}</span><span role="cell" data-r="Pagamento">${L.ST_PAG[p.pagamento.status]}</span><span role="cell" data-r="Total"><b>${reais(L.totais(p).total)}</b></span><span role="cell">${PROX(p) ? btn(PROX(p), { a: 'avancar', d: { cod: p.cod }, tipo: 'claro' }) : btn('Ver pedido', { href: '#/dona/pedido/' + p.cod, tipo: 'claro' })}</span></div>`)}</div>${ps.length > max ? h`<p class="${s.maisP}">${btn(`Mostrar todos os ${ps.length}`, { href: `#/dona/pedidos?${new URLSearchParams({ ...q, v: 'lista', tudo: 1 })}`, tipo: 'claro' })}</p>` : ''}`
    : vazio('caixa', 'Nenhum pedido aqui', 'Quando houver pedidos nesta situação, eles aparecem nesta tela.')}`);
}
export function pedido({ cod }) {
  const p = L.pedido(cod);
  if (!p) return tela('pedidos', 'Pedido', vazio('caixa', 'Pedido não encontrado', 'Confira o código.', btn('Ver pedidos', { href: '#/dona/pedidos' })));
  const sep = ['pago', 'separando'].includes(p.status); const faltam = p.itens.filter((i) => !p.separados.includes(i.vid)).length;
  const passo = {
    aguardando: ['Esperando o pagamento', 'Os produtos estão reservados. Assim que a cliente pagar, o pedido entra na fila para separar.'],
    pago: ['Hora de separar', 'O pagamento caiu. Pegue os produtos na prateleira.'],
    separando: ['Separe e embale', faltam ? 'Marque cada item conforme for colocando na caixa.' : 'Tudo separado. Embale e toque no botão.'],
    pronto: L.ehRetirada(p) ? ['Esperando a cliente', `Peça o código ${p.cod} quando ela vier buscar.`] : ['Pronto para sair', 'Poste a caixa e cole aqui o código de rastreio.'],
    enviado: ['A caminho', 'Quando chegar, marque como entregue.'], entregue: ['Pedido concluído', 'A cliente já está com os produtos.'], cancelado: ['Pedido cancelado', p.historico.at(-1).obs || ''],
  }[p.status];
  return tela('pedidos', `Pedido ${p.cod}`, h`<div class="${sc.det}"><div class="${sc.detLado}">
    <section class="${cx(c.caixa, s.passo)}">${etiqueta(p)}<h2>${passo[0]}</h2><p>${passo[1]}</p>
      ${p.status === 'pronto' && !L.ehRetirada(p) ? h`<form data-f="enviar"><input type="hidden" name="cod" value="${p.cod}">${campo('rastreio', 'Código de rastreio', { max: 30, dica: 'Para testar, use CH000000999BR.' })}${btn('Marcar como enviado', { submit: true, icone: 'caminhao' })}</form>` : PROX(p) ? btn(PROX(p), { a: 'avancar', d: { cod: p.cod }, icone: 'ok' }) : ''}</section>
    <section class="${c.caixa}"><h2>Itens</h2>${sep ? h`<ul class="${s.separar}">${p.itens.map((i) => h`<li><label><input type="checkbox" data-separar="${p.cod}" value="${i.vid}" data-k="sep-${i.vid}" ${p.separados.includes(i.vid) ? h`checked` : ''}>${foto(i.foto, { pos: i.pos })}<span><b>${i.qtd} × ${i.nome}</b>${i.varNome}</span></label></li>`)}</ul>` : h`<ul class="${c.lista}">${p.itens.map(miniItem)}</ul>`}${contas(L.totais(p))}</section></div>
    <div class="${sc.detLado}"><section class="${c.caixa}"><h2>Situação</h2><dl class="${c.contas}"><div><dt>Pagamento</dt><dd>${L.ST_PAG[p.pagamento.status]} (${p.pagamento.metodo === 'pix' ? 'Pix' : 'cartão'})</dd></div><div><dt>Envio</dt><dd>${L.ST_ENV[p.envio.status]}</dd></div>${p.envio.rastreio ? h`<div><dt>Rastreio</dt><dd>${p.envio.rastreio}</dd></div>` : ''}</dl>${linhaTempo(p)}</section>
    <section class="${c.caixa}"><h2>Cliente</h2><p><b>${p.cliente.nome}</b><br>${p.cliente.tel}<br>${p.cliente.email}</p><h2>${p.entrega.nome}</h2><p>${p.endereco ? enderecoTxt(p.endereco) : 'A cliente vem buscar na loja.'}</p></section>
    ${p.status !== 'cancelado' && p.pagamento.status !== 'reembolsado' ? btn(p.pagamento.status === 'aprovado' ? (p.status === 'entregue' ? 'Reembolsar' : 'Cancelar e reembolsar') : 'Cancelar pedido', { a: 'cancelarDona', d: { cod: p.cod }, tipo: 'perigoClaro' }) : ''}</div></div>`, { pai: '#/dona/pedidos' });
}
acoes.avancar = async (el) => {
  const p = L.pedido(el.dataset.cod);
  if (p.status === 'pronto' && !L.ehRetirada(p)) return painel('Enviar pedido', h`<form data-f="enviar"><p>${p.cliente.nome}, pedido ${p.cod}</p><input type="hidden" name="cod" value="${p.cod}">${campo('rastreio', 'Código de rastreio', { max: 30, dica: 'Para testar, use CH000000999BR.' })}${btn('Marcar como enviado', { submit: true, icone: 'caminhao' })}</form>`, { aoAbrir: (d) => $('#f-rastreio', d).focus() });
  const faltam = p.itens.filter((i) => !p.separados.includes(i.vid)).length;
  if (p.status === 'separando' && faltam && !(await confirmar('Já está tudo na caixa?', `${plural(faltam, 'item ainda não foi marcado', 'itens ainda não foram marcados')} como separado.`, 'Sim, embalei tudo'))) return;
  L.avancar(p.cod); toast(`${p.cod}: ${L.nomeStatus(p)}`); nav.atualizar();
};
formularios.enviar = (d) => { L.avancar(d.cod, d.rastreio); fecharPainel(); nav.atualizar(); toast('Enviado. A cliente já vê o rastreio.'); };
acoes.cancelarDona = async (el) => {
  const p = L.pedido(el.dataset.cod); const pago = p.pagamento.status === 'aprovado'; const saiu = ['enviado', 'entregue'].includes(p.status);
  const r = await confirmar(p.status === 'entregue' ? 'Reembolsar a cliente?' : 'Cancelar o pedido?', pago ? `Devolvemos ${reais(L.totais(p).total)} para ${p.cliente.nome} (reembolso simulado).${saiu ? '' : ' Os produtos voltam para o estoque.'}` : 'Os produtos reservados voltam a ficar livres para venda.', pago ? 'Reembolsar' : 'Cancelar pedido', { perigo: true, extra: pago && saiu ? marcar('voltou', 'Os produtos já voltaram para a loja. Devolver ao estoque.') : '' });
  if (!r) return;
  L.cancelar(p.cod, { devolver: !saiu || !!r.voltou }); nav.atualizar(); toast(pago ? 'Reembolso registrado' : 'Pedido cancelado');
};

/* ---------- Produtos ---------- */
const abasP = (a) => h`<nav class="${s.chips}" aria-label="Seções"><a href="#/dona/produtos" data-troca ${a === 'p' ? h`aria-current="true"` : ''}>Produtos</a><a href="#/dona/estoque" data-troca ${a === 'e' ? h`aria-current="true"` : ''}>Estoque</a><a href="#/dona/categorias" data-troca ${a === 'c' ? h`aria-current="true"` : ''}>Categorias</a></nav>`;
const chave = (a, id, ligado, nome) => h`<button type="button" role="switch" class="${s.chave}" data-a="${a}" data-id="${id}" data-k="${a}-${id}" aria-checked="${String(ligado)}" aria-label="${nome} aparece na loja"><i></i><span>${ligado ? 'Na loja' : 'Escondido'}</span></button>`;
const abertos = new Set(); let primeira = true; // grupos abertos na tela Produtos
export const abriuGrupo = (el) => (el.open ? abertos.add(el.dataset.grupo) : abertos.delete(el.dataset.grupo));
const estoqueTxt = (p) => { const n = L.disponivel(p); return h`<span class="${cx(!n && s.vermelho)}">${n ? `${n} em estoque` : 'Esgotado'}</span>`; };
const linhaProd = (p) => h`<article class="${cx(s.linhaProd, !p.ativo && s.apagado)}">${foto(p.fotos[0], { pos: p.pos })}<div><h3><button type="button" data-a="editarProduto" data-id="${p.id}" data-k="ed-${p.id}" aria-label="Editar ${p.nome}">${p.nome}</button></h3><p><b>${reais(p.preco)}</b>${p.de ? h` <em>Promoção</em>` : ''} ${estoqueTxt(p)}</p></div>${chave('ligarProduto', p.id, p.ativo, p.nome)}</article>`;
export function produtos({ q }) {
  if (primeira) { primeira = false; (matchMedia('(min-width: 900px)').matches ? S.categorias : S.categorias.slice(0, 1)).forEach((k) => abertos.add(k.id)); }
  const grupos = S.categorias.map((k) => [k, S.produtos.filter((p) => p.cat === k.id && bate(`${p.nome} ${k.nome}`, q.q))]).filter(([, l]) => l.length || !q.q);
  return tela('produtos', 'Produtos', h`<div class="${s.barra}">${abasP('p')}${btn('Novo produto', { a: 'editarProduto', icone: 'mais' })}</div>${campoBusca('Buscar produto', q.q)}
    ${grupos.length ? h`<div class="${s.grupos}">${grupos.map(([k, l]) => { const fim = l.filter((p) => !L.disponivel(p)).length; return h`<details class="${cx(s.grupo, corCat(k.id))}" ${q.q ? '' : h`data-grupo="${k.id}"`} ${q.q || abertos.has(k.id) ? h`open` : ''}><summary>${foto(k.foto, {})}<div><h2>${k.nome}</h2><p>${plural(l.length, 'produto', 'produtos')}${fim ? `, ${plural(fim, 'esgotado', 'esgotados')}` : ''}${k.ativo ? '' : ', categoria escondida'}</p><p class="${s.nomes}">${l.map((p) => p.nome).join(', ')}</p></div>${ico('baixo')}</summary>
      <div>${l.map(linhaProd)}</div><footer><button type="button" class="${c.link}" data-a="editarProduto" data-cat="${k.id}">Adicionar produto</button><a class="${c.link}" href="#/dona/categoria/${k.id}">Abrir categoria</a></footer></details>`; })}</div>` : vazio('busca', 'Nenhum produto encontrado', 'Tente outro nome.')}`);
}
acoes.ligarProduto = (el) => { const p = L.ligarProduto(el.dataset.id); nav.atualizar(); toast(p.ativo ? 'Voltou para a loja' : 'Escondido da loja'); };
const linhaVar = (v = {}) => h`<div class="${s.linhaVar}" data-var="${v.id || ''}"><label>Nome<input data-vn value="${v.nome || ''}" maxlength="30" placeholder="Rosa, 50 ml, Único"></label>${v.id ? h`<p>${plural(L.livre(v), 'livre', 'livres')}</p>` : h`<label>Quantidade<input data-ve type="number" min="0" inputmode="numeric" value="0"></label><label class="${s.varData}">Validade, se tiver<input data-vd type="date"></label>`}<button type="button" class="${c.redondo}" data-a="tirarVar" aria-label="Remover opção ${v.nome || ''}">${ico('lixo')}</button></div>`;
const FOTOS = ['batom', 'gloss', 'base', 'sombras', 'blush', 'pinceis', 'esmalte', 'perfume-noite', 'perfume-rosa', 'splash', 'oleo-perfumado', 'oleo-capilar', 'scrunchie', 'pente', 'shampoo', 'sabonete', 'bomba', 'creme-maos', 'carvao', 'bolsa-rosa', 'bolsa-limao', 'necessaire', 'oculos', 'colar'];
const seletorFoto = (f) => h`<div class="${cx(s.foto, c.largo)}" data-foto><p>Foto</p><div class="${s.fotoAtual}">${f ? foto(f, {}) : h`<i>${ico('foto')}</i>`}</div><input type="hidden" name="foto" value="${f || ''}">
  <div class="${s.fotoBtns}"><label class="${cx(c.btn, c.claro)}">${ico('foto')}<span>Enviar foto</span><input type="file" accept="image/*" data-arquivo class="so-leitor"></label><details><summary>Usar uma das fotos de exemplo</summary><div class="${s.galeria}">${FOTOS.map((x) => h`<button type="button" data-a="usarFoto" data-f2="${x}" aria-label="Usar foto ${x}">${foto(x, {})}</button>`)}</div></details></div><p class="${c.erro}" data-erro="foto"></p></div>`;
acoes.editarProduto = (el) => {
  const p = L.produto(el.dataset.id); const cat = p?.cat || el.dataset.cat;
  painel(p ? 'Editar produto' : 'Novo produto', h`<form data-f="produto" class="${sc.form}"><input type="hidden" name="id" value="${p?.id || ''}">${seletorFoto(p?.fotos[0])}
    ${campo('nome', 'Nome', { valor: p?.nome, largo: true, max: 70 })}${campo('cat', 'Categoria', { valor: cat, largo: true, opcoes: S.categorias.map((k) => [k.id, k.nome + (k.ativo ? '' : ' (escondida)')]) })}
    ${campo('preco', 'Preço (R$)', { valor: campoReais(p?.preco), modo: 'decimal' })}${campo('de', 'Preço antigo (R$)', { valor: campoReais(p?.de), modo: 'decimal', opcional: true, dica: 'Preencha para mostrar como oferta.' })}
    ${campo('desc', 'Descrição', { valor: p?.desc, linhas: 3, largo: true, max: 300 })}${campo('detalhes', 'Detalhes, um por linha', { valor: p?.detalhes?.join('\n'), linhas: 3, largo: true, opcional: true })}
    ${campo('tipo', 'O que a cliente escolhe?', { valor: p?.tipo || '', largo: true, dica: 'Tom, Cor, Volume ou Tamanho.', max: 20 })}
    <div class="${cx(s.vars, c.largo)}"><p>Opções</p><div data-vars>${(p?.vars || [{}]).map(linhaVar)}</div><p class="${c.erro}" data-erro="vars"></p><button type="button" class="${c.link}" data-a="maisVar">Adicionar opção</button>${p ? h`<small>Para mudar a quantidade ou a validade, use a tela Estoque.</small>` : ''}</div>
    <div class="${c.largo}">${marcar('ativo', 'Mostrar na loja', p ? p.ativo : true)}</div>${btn('Salvar produto', { submit: true })}</form>${p ? h`<div class="${c.acoesPainel}">${btn(p.de ? 'Mudar promoção' : 'Fazer promoção', { a: 'promo', d: { id: p.id }, tipo: 'claro', icone: 'etiqueta' })}${btn('Excluir produto', { a: 'excluirProduto', d: { id: p.id }, tipo: 'perigoClaro', icone: 'lixo' })}</div>` : ''}`, { largo: true });
};
acoes.excluirProduto = async (el) => {
  const p = L.produto(el.dataset.id);
  if (!(await confirmar(`Excluir ${p.nome}?`, 'Ele sai da loja, do estoque e dos reels. Os pedidos antigos continuam iguais. Para tirar só por um tempo, use o botão “Na loja”.', 'Excluir produto', { perigo: true }))) return;
  const { orfaos } = L.excluirProduto(p.id); orfaos.filter((r) => r.local).forEach((r) => apagarVideo(r.id).catch(() => {}));
  nav.atualizar(); toast('Produto excluído');
};
acoes.maisVar = () => { const d = document.createElement('div'); d.innerHTML = linhaVar(); const n = d.firstElementChild; $('[data-vars]').append(n); $('input', n).focus(); };
acoes.tirarVar = (el) => {
  const l = el.closest('[data-var]'); const v = S.produtos.flatMap((p) => p.vars).find((x) => x.id === l.dataset.var);
  if (v?.reservado) throw new Error('Esta opção está reservada em um pedido. Resolva o pedido antes de remover.');
  l.remove();
};
const porFoto = (caixa, f) => { $('input[name=foto]', caixa).value = f; $('.' + s.fotoAtual, caixa).innerHTML = foto(f, {}); };
acoes.usarFoto = (el) => porFoto(el.closest('[data-foto]'), el.dataset.f2);
export async function receberArquivo(input) {
  const arq = input.files[0]; if (!arq) return;
  const u = URL.createObjectURL(arq);
  try {
    const im = new Image(); im.src = u; await im.decode();
    const k = Math.min(1, 800 / Math.max(im.naturalWidth, im.naturalHeight)); const cv = document.createElement('canvas');
    cv.width = im.naturalWidth * k; cv.height = im.naturalHeight * k; const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(im, 0, 0, cv.width, cv.height);
    porFoto(input.closest('[data-foto]'), cv.toDataURL('image/jpeg', 0.78));
  } catch { toast('Não consegui abrir esta foto. Tente um arquivo JPG ou PNG.', { ruim: true }); } finally { URL.revokeObjectURL(u); input.value = ''; }
}
formularios.produto = (d, form) => {
  d.vars = $$('[data-var]', form).map((l) => ({ id: l.dataset.var, nome: $('[data-vn]', l).value, estoque: $('[data-ve]', l)?.value, validade: $('[data-vd]', l)?.value }));
  L.salvarProduto(d, d.id); fecharPainel(); nav.atualizar(); toast('Produto salvo. A loja já mudou.');
};

/* ---------- Categorias ---------- */
export const categorias = () => tela('produtos', 'Categorias', h`<div class="${s.barra}">${abasP('c')}${btn('Nova categoria', { a: 'editarCategoria', icone: 'mais' })}</div><div class="${s.cards}">${S.categorias.map((k) => h`<article class="${cx(s.card, s.cardCat, corCat(k.id), !k.ativo && s.apagado)}"><a href="#/dona/categoria/${k.id}">${foto(k.foto, {})}<span><h2>${k.nome}</h2><span>${plural(S.produtos.filter((p) => p.cat === k.id).length, 'produto', 'produtos')}</span></span>${ico('ir')}</a><div class="${s.cardBtns}">${chave('ligarCategoria', k.id, k.ativo, k.nome)}<span>${btn('Editar', { a: 'editarCategoria', d: { id: k.id }, tipo: 'claro' })}<button type="button" class="${c.redondo}" data-a="excluirCategoria" data-id="${k.id}" aria-label="Excluir ${k.nome}">${ico('lixo')}</button></span></div></article>`)}</div><p class="${s.nota}">Toque em uma categoria para ver, editar e adicionar os produtos dela.</p>`);
export function categoria({ id }) {
  const k = L.categoria(id); const volta = { pai: '#/dona/categorias' };
  if (!k) return tela('produtos', 'Categoria', vazio('grade', 'Categoria não encontrada', 'Ela pode ter sido excluída.', btn('Ver categorias', { href: '#/dona/categorias' })), volta);
  const ps = S.produtos.filter((p) => p.cat === id);
  return tela('produtos', k.nome, h`<section class="${cx(s.topoCat, corCat(id))}">${foto(k.foto, {})}<div><p>${plural(ps.length, 'produto', 'produtos')}</p>${chave('ligarCategoria', id, k.ativo, k.nome)}</div><div class="${s.topoCatBtns}">${btn('Adicionar produto', { a: 'editarProduto', d: { cat: id }, icone: 'mais' })}${btn('Editar', { a: 'editarCategoria', d: { id }, tipo: 'claro' })}<button type="button" class="${c.redondo}" data-a="excluirCategoria" data-id="${id}" aria-label="Excluir categoria">${ico('lixo')}</button></div></section>
    ${ps.length ? h`<div class="${s.cards}">${ps.map((p) => h`<article class="${cx(s.card, !p.ativo && s.apagado)}">${foto(p.fotos[0], { pos: p.pos })}<div><h2>${p.nome}</h2><p><b>${reais(p.preco)}</b>${p.de ? h` <s>${reais(p.de)}</s>` : ''}</p><p>${estoqueTxt(p)}</p></div><p class="${s.descP}">${p.desc}</p><div class="${s.cardBtns}">${chave('ligarProduto', p.id, p.ativo, p.nome)}<span>${btn('Promoção', { a: 'promo', d: { id: p.id }, tipo: 'claro' })}${btn('Editar', { a: 'editarProduto', d: { id: p.id }, tipo: 'claro' })}</span></div></article>`)}</div>` : vazio('caixa', 'Nenhum produto ainda', 'Adicione o primeiro produto desta categoria.', btn('Adicionar produto', { a: 'editarProduto', d: { cat: id }, icone: 'mais' }))}`, volta);
}
acoes.excluirCategoria = (el) => {
  const k = L.categoria(el.dataset.id); const n = S.produtos.filter((p) => p.cat === k.id).length; const outras = S.categorias.filter((x) => x !== k);
  if (!outras.length) return toast('A loja precisa de pelo menos uma categoria.', { ruim: true });
  painel(`Excluir ${k.nome}?`, h`<form data-f="excluirCategoria" class="${sc.form}"><input type="hidden" name="id" value="${k.id}">${n ? h`<p class="${c.largo}">${n === 1 ? 'O produto dela não se perde.' : `Os ${n} produtos dela não se perdem.`} Escolha a nova categoria:</p>${campo('para', 'Mover para', { opcoes: outras.map((x) => [x.id, x.nome]), largo: true })}` : h`<p class="${c.largo}">Esta categoria está vazia.</p>`}<div class="${cx(c.acoesPainel, c.largo)}">${btn('Cancelar', { a: 'fecharPainel', tipo: 'claro' })}${btn('Excluir categoria', { submit: true, tipo: 'perigo' })}</div></form>`);
};
formularios.excluirCategoria = (d) => { L.excluirCategoria(d.id, d.para); fecharPainel(); if (nav.tela.cam === '/dona/categorias') nav.atualizar(); else nav.ir('#/dona/categorias', true); toast('Categoria excluída'); };
acoes.ligarCategoria = (el) => { const k = L.ligarCategoria(el.dataset.id); nav.atualizar(); toast(k.ativo ? 'Categoria de volta à loja' : 'Categoria e seus produtos escondidos'); };
acoes.editarCategoria = (el) => { const k = L.categoria(el.dataset.id); painel(k ? 'Editar categoria' : 'Nova categoria', h`<form data-f="categoria" class="${sc.form}"><input type="hidden" name="id" value="${k?.id || ''}">${seletorFoto(k?.foto)}${campo('nome', 'Nome', { valor: k?.nome, largo: true, max: 40 })}${campo('cor', 'Cor', { valor: k?.cor, opcoes: Object.entries(FAMILIAS), largo: true })}<div class="${c.largo}">${marcar('ativo', 'Mostrar na loja', k ? k.ativo : true)}</div>${btn('Salvar categoria', { submit: true })}</form>`); };
formularios.categoria = (d) => { L.salvarCategoria(d, d.id); fecharPainel(); nav.atualizar(); toast('Categoria salva'); };

/* ---------- Estoque ---------- */
const TIPO = { entrada: 'Entrada', perda: 'Saiu sem vender', loja: 'Venda no balcão', site: 'Venda no site', devolucao: 'Devolução' };
export function estoque({ q: q0 }) {
  const q = q0;
  const abas = chips('#/dona/estoque', [['', 'Tudo'], ['baixo', 'Estoque baixo', L.estoqueBaixo().length], ['validade', 'Validade', L.vencendo(30).length], ['historico', 'Histórico']], q.f);
  const acts = h`${abasP('e')}<div class="${s.acts}">${btn('Entrada', { a: 'movimento', d: { tipo: 'entrada' }, icone: 'mais' })}${btn('Tirar do estoque', { a: 'movimento', d: { tipo: 'perda' }, tipo: 'claro', icone: 'menos' })}</div>`;
  if (q.f === 'historico') return tela('estoque', 'Estoque', h`${acts}${abas}<ul class="${s.hist}">${S.movimentos.slice(0, 100).map((m) => h`<li><b class="${m.qtd > 0 ? s.verde : s.vermelho}">${m.qtd > 0 ? '+' : ''}${m.qtd}</b><div><b>${m.nome}</b><span>${m.varNome}. ${TIPO[m.tipo]}${m.obs ? `: ${m.obs}` : ''}</span></div><time datetime="${m.em}">${dataHora(m.em)}</time></li>`)}</ul>`);
  if (q.f === 'validade') return tela('estoque', 'Estoque', h`${acts}${abas}${campoBusca('Buscar na validade', q.q)}${listaValidade(q)}`);
  const ls = S.produtos.flatMap((p) => p.vars.map((v) => ({ p, v }))).filter(({ p, v }) => bate(`${p.nome} ${v.nome}`, q.q) && (q.f !== 'baixo' || (p.ativo && L.livre(v) <= S.loja.estoqueBaixo)));
  return tela('estoque', 'Estoque', h`${acts}${abas}${campoBusca('Buscar no estoque', q.q)}${ls.length ? h`<div class="${s.tab} ${s.tabEst}" role="table" aria-label="Estoque"><div role="row" class="${s.cab}">${['Produto', 'Na loja', 'Reservado', 'Livre', 'Ações'].map((t) => h`<span role="columnheader">${t}</span>`)}</div>${ls.map(({ p, v }) => h`<div role="row"><span role="cell" class="${s.celProd}">${foto(p.fotos[0], { pos: p.pos })}<span><b>${p.nome}</b><small>${v.nome}${v.lotes?.length ? `. ${L.diasPara(v.lotes[0].ate) < 0 ? 'Venceu' : 'Vence'} em ${dia(v.lotes[0].ate)}` : ''}</small></span></span><span role="cell" data-r="Na loja">${v.estoque}</span><span role="cell" data-r="Reservado">${v.reservado}</span><span role="cell" data-r="Livre"><b class="${cx(L.livre(v) <= S.loja.estoqueBaixo && s.vermelho)}">${L.livre(v)}</b></span><span role="cell" class="${s.celBtns}">${btn('Repor', { a: 'movimento', d: { tipo: 'entrada', pid: p.id, vid: v.id }, tipo: 'claro' })}${L.livre(v) ? btn('Tirar', { a: 'movimento', d: { tipo: 'perda', pid: p.id, vid: v.id }, tipo: 'claro' }) : ''}</span></div>`)}</div>` : vazio('estoque', 'Nada por aqui', 'Nenhum item combina com esse filtro.')}`);
}
const FAIXAS_V = [['v-ruim', 'Já venceram', (d) => d < 0], ['v-perto', 'Vencem em até 30 dias', (d) => d >= 0 && d <= 30], ['v-medio', 'Vencem de 31 a 90 dias', (d) => d > 30 && d <= 90], ['v-longe', 'Depois de 90 dias', (d) => d > 90 && d < Infinity], ['v-sem', 'Sem data de validade', (d) => d === Infinity]];
const quando = (x) => (x.dias === Infinity ? 'Sem data' : x.dias < 0 ? `Venceu há ${plural(-x.dias, 'dia', 'dias')}` : x.dias === 0 ? 'Vence hoje' : x.dias <= 90 ? `Vence em ${plural(x.dias, 'dia', 'dias')}` : `Vence em ${dia(x.ate)}`);
function listaValidade(q) {
  const todos = L.validades().filter(({ p, v }) => bate(`${p.nome} ${v.nome}`, q.q)); let algum = false;
  const item = (x) => { const d = { pid: x.p.id, vid: x.v.id, ate: x.ate }; return h`<li>${foto(x.p.fotos[0], { pos: x.p.pos })}<div><b>${x.p.nome}</b><span>${x.v.nome}, ${plural(x.qtd, 'unidade', 'unidades')}</span><strong>${quando(x)}</strong>${x.dias <= 90 ? h`<span>${dia(x.ate)}</span>` : ''}</div>
    <p>${x.dias < 0 ? btn('Dar baixa', { a: 'baixarLote', d }) : x.dias <= 90 ? btn(x.p.de ? 'Mudar promoção' : 'Fazer promoção', { a: 'promo', d: { id: x.p.id }, tipo: x.p.de ? 'claro' : '' }) : ''}${btn(x.ate ? 'Mudar data' : 'Pôr data', { a: 'mudarValidade', d, tipo: 'claro' })}</p></li>`; };
  return h`${FAIXAS_V.map(([cls, t, f], i) => {
    const l = todos.filter((x) => f(x.dias)); if (!l.length) return ''; algum = true;
    const lista = h`<ul class="${s.lotes}">${l.map(item)}</ul>`; const topo = h`${t} <em>${l.length}</em>`;
    return i < 3 || q.q ? h`<section class="${cx(s.faixaV, s[cls])}"><h2>${topo}</h2>${lista}</section>` : h`<details class="${cx(s.faixaV, s[cls])}" data-grupo="${cls}" ${abertos.has(cls) ? h`open` : ''}><summary><h2>${topo}</h2>${ico('baixo')}</summary>${lista}</details>`;
  })}${algum ? h`<p class="${s.nota}">Na venda, sai primeiro o que vence antes. O que já venceu não pode ser comprado na loja.</p>` : vazio('validade', 'Nada por aqui', 'Nenhum item combina com a busca.')}`;
}
acoes.baixarLote = async (el) => {
  const { pid, vid, ate } = el.dataset; const x = L.validades().find((y) => y.v.id === vid && y.ate === ate);
  if (!(await confirmar('Dar baixa no que venceu?', `${plural(x.qtd, 'unidade', 'unidades')} de ${x.p.nome}, ${x.v.nome}. A baixa fica anotada no histórico.`, 'Dar baixa', { perigo: true }))) return;
  L.baixarLote(pid, vid, ate); nav.atualizar(); toast('Baixa registrada');
};
acoes.mudarValidade = (el) => {
  const { pid, vid, ate } = el.dataset; const { p, v } = L.acharVar(pid, vid);
  painel('Validade', h`<form data-f="validade" class="${sc.form}"><p class="${c.largo}">${p.nome}, ${v.nome}</p><input type="hidden" name="pid" value="${pid}"><input type="hidden" name="vid" value="${vid}"><input type="hidden" name="de" value="${ate}">${campo('validade', 'Vence em', { tipo: 'date', valor: ate, largo: true, dica: 'Deixe vazio se este produto não vence.' })}${btn('Salvar data', { submit: true })}</form>`);
};
formularios.validade = (d) => { L.mudarValidade(d.pid, d.vid, d.de, d.validade); fecharPainel(); nav.atualizar(); toast('Validade salva'); };
// tipo: 'entrada' (chegou mercadoria) ou 'perda' (saiu sem vender). A venda no balcão tem tela própria.
const MOTIVOS = ['Quebrou ou vazou', 'Virou amostra', 'Sumiu ou foi roubado', 'Uso próprio ou presente', 'Contagem estava errada'];
const opcoesVar = (soLivres, txt) => S.produtos.flatMap((p) => p.vars.filter((v) => !soLivres || L.livre(v)).map((v) => [`${p.id}|${v.id}`, `${p.nome}, ${v.nome} (${txt(p, v)})`])).sort((a, b) => a[1].localeCompare(b[1]));
acoes.movimento = (el) => {
  const { tipo, pid, vid } = el.dataset; const entrada = tipo === 'entrada';
  painel(entrada ? 'Entrada de estoque' : 'Tirar do estoque', h`<form data-f="movimento" class="${sc.form}"><input type="hidden" name="tipo" value="${tipo}"><p class="${c.largo}">${entrada ? 'Use quando chegar mercadoria.' : h`Use quando um produto sai sem ser vendido. Se ele venceu, dê baixa em <a href="#/dona/estoque?f=validade">Validade</a>.`}</p>
    ${campo('vid', 'Produto', { opcoes: opcoesVar(!entrada, (p, v) => `tem ${L.livre(v)}`), valor: pid ? `${pid}|${vid}` : '', largo: true })}${entrada ? '' : campo('motivo', 'O que aconteceu?', { opcoes: MOTIVOS.map((m) => [m, m]), largo: true })}
    ${campo('qtd', 'Quantidade', { tipo: 'number', valor: 1, modo: 'numeric', largo: true })}${entrada ? campo('validade', 'Validade', { tipo: 'date', opcional: true, largo: true, dica: 'Está na embalagem. Deixe vazio se o produto não vence.' }) : ''}${campo('obs', 'Observação', { opcional: true, largo: true, max: 60 })}${btn(entrada ? 'Registrar entrada' : 'Tirar do estoque', { submit: true })}</form>`);
};
formularios.movimento = (d) => { const [pid, vid] = (d.vid || '').split('|'); L.movimentar(pid, vid, d.tipo, d.qtd, [d.motivo, d.obs?.trim()].filter(Boolean).join('. '), d.validade); fecharPainel(); nav.atualizar(); toast(d.tipo === 'entrada' ? 'Entrada registrada' : 'Baixa registrada'); };

/* ---------- Vendas no balcão ---------- */
export function balcao() {
  const h0 = new Date(); h0.setHours(0, 0, 0, 0);
  const vendas = S.movimentos.filter((m) => m.tipo === 'loja'); const deHoje = vendas.filter((m) => new Date(m.em) >= h0); const antes = vendas.filter((m) => new Date(m.em) < h0).slice(0, 30);
  const lista = (l) => h`<ul class="${s.hist}">${l.map((m) => h`<li><b>${-m.qtd}x</b><div><b>${m.nome}</b><span>${m.varNome}${m.obs ? `. ${m.obs}` : ''}</span></div><p><b>${reais(m.valor || 0)}</b><time datetime="${m.em}">${dataHora(m.em)}</time></p></li>`)}</ul>`;
  const ops = opcoesVar(true, (p, v) => `${reais(p.preco)}, tem ${L.livre(v)}`);
  return tela('balcao', 'Venda no balcão', h`<div class="${s.balcao}"><section class="${c.caixa}"><h2>Registrar venda</h2><p class="${s.sub}">Para o que você vendeu na loja, fora do site. O estoque baixa sozinho.</p>
    ${ops.length ? h`<form data-f="balcao" class="${sc.form}">${campo('vid', 'Produto', { opcoes: [['', 'Escolha o produto'], ...ops], largo: true })}${campo('qtd', 'Quantidade', { tipo: 'number', valor: 1, modo: 'numeric', largo: true })}${campo('obs', 'Observação', { opcional: true, largo: true, max: 60 })}${btn('Registrar venda', { submit: true })}</form>` : h`<p>Nenhum produto com estoque livre.</p>`}</section>
    <div><section class="${s.principal}"><h2>No balcão hoje</h2><b>${reais(deHoje.reduce((t, m) => t + (m.valor || 0), 0))}</b><p>${deHoje.length ? plural(deHoje.reduce((t, m) => t - m.qtd, 0), 'unidade vendida', 'unidades vendidas') : 'Nenhuma venda registrada ainda'}</p></section>
    ${deHoje.length ? h`<section><h2>Hoje</h2>${lista(deHoje)}</section>` : ''}${antes.length ? h`<section><h2>Dias anteriores</h2>${lista(antes)}</section>` : ''}</div></div>`);
}
formularios.balcao = (d) => { const [pid, vid] = (d.vid || '').split('|'); L.movimentar(pid, vid, 'loja', d.qtd, d.obs); nav.atualizar(); toast('Venda registrada'); };

/* ---------- Reels ---------- */
export const reels = () => tela('reels', 'Reels', h`<div class="${s.barra}"><p class="${s.sub2}">Vídeos curtos que aparecem no início da loja, com o botão de comprar.</p>${btn('Novo reel', { a: 'editarReel', icone: 'mais' })}</div>
  ${S.reels.length ? h`<div class="${s.reels}">${S.reels.map((r) => { const p = L.produto(r.pid); return h`<article class="${cx(s.cardReel, !r.ativo && s.apagado)}">${capaReel(r)}<div><h2>${p.nome}</h2><p>${r.texto}</p><small>${r.local ? 'Vídeo enviado por você' : r.video ? 'Vídeo de exemplo' : 'Foto em movimento'}</small></div><div class="${s.cardBtns}">${chave('ligarReel', r.id, r.ativo, `Reel de ${p.nome}`)}<span>${btn('Editar', { a: 'editarReel', d: { id: r.id }, tipo: 'claro' })}<button type="button" class="${c.redondo}" data-a="excluirReel" data-id="${r.id}" aria-label="Excluir reel de ${p.nome}">${ico('lixo')}</button></span></div></article>`; })}</div>` : vazio('video', 'Nenhum reel ainda', 'Grave um vídeo curto mostrando um produto e coloque aqui.')}
  <p class="${s.nota}">Nesta demonstração, o vídeo que você envia fica guardado só neste navegador.</p>`);
acoes.ligarReel = (el) => { const r = L.ligarReel(el.dataset.id); nav.atualizar(); toast(r.ativo ? 'Reel de volta à loja' : 'Reel escondido'); };
acoes.excluirReel = async (el) => { if (!(await confirmar('Excluir este reel?', 'O produto continua na loja. Só o vídeo sai.', 'Excluir', { perigo: true }))) return; const r = L.excluirReel(el.dataset.id); if (r.local) await apagarVideo(r.id).catch(() => {}); nav.atualizar(); toast('Reel excluído'); };
let videoNovo = null;
acoes.editarReel = (el) => {
  const r = L.reel(el.dataset.id); videoNovo = null;
  painel(r ? 'Editar reel' : 'Novo reel', h`<form data-f="reel" class="${sc.form}"><input type="hidden" name="id" value="${r?.id || ''}">${campo('pid', 'Produto que aparece', { valor: r?.pid || el.dataset.pid, largo: true, opcoes: S.produtos.map((p) => [p.id, p.nome]).sort((a, b) => a[1].localeCompare(b[1])) })}
    <div class="${cx(s.foto, s.video, c.largo)}"><p>Vídeo</p><div class="${s.fotoAtual}" data-capa>${r ? capaReel(r) : h`<i>${ico('video')}</i>`}</div><div><label class="${cx(c.btn, c.claro)}">${ico('video')}<span>${r ? 'Trocar vídeo' : 'Enviar vídeo'}</span><input type="file" accept="video/*" data-video-arq class="so-leitor"></label><small>Em pé, de até 60 segundos e 40 MB. Sem vídeo, a foto do produto aparece em movimento.</small></div><p class="${c.erro}" data-erro="video" role="status"></p></div>
    ${campo('texto', 'Frase curta', { valor: r?.texto, largo: true, max: 80, opcional: true })}<div class="${c.largo}">${marcar('ativo', 'Mostrar na loja', r ? r.ativo : true)}</div>${btn('Salvar reel', { submit: true })}</form>`);
};
export async function receberVideo(input) {
  const arq = input.files[0]; input.value = ''; if (!arq) return; const form = input.form; const erro = $('[data-erro=video]', form); const salvar = $('button[type=submit]', form);
  erro.textContent = ''; if (arq.size > 40 * 1048576) { erro.textContent = 'Este vídeo passa de 40 MB. Corte um pedaço menor.'; return; }
  salvar.disabled = true;
  try { const capa = await capaDoVideo(arq); videoNovo = { arq, capa }; $('[data-capa]', form).innerHTML = h`<img src="${capa}" alt="Capa do vídeo escolhido">`; } catch { erro.textContent = 'Não consegui abrir este vídeo. Tente um arquivo MP4.'; } finally { salvar.disabled = false; }
}
formularios.reel = async (d) => {
  const novo = videoNovo; const id = d.id || L.novoId();
  if (novo) try { await guardarVideo(id, novo.arq); } catch { throw new L.ErroCampo('video', 'O navegador não deixou guardar o vídeo. Tente um menor.'); }
  L.salvarReel({ ...d, id, capa: novo?.capa }, d.id); videoNovo = null; fecharPainel(); nav.atualizar(); toast('Reel salvo. Já está na loja.');
};

/* ---------- Clientes ---------- */
export function clientes({ q }) {
  const cs = L.clientes().filter((k) => bate(`${k.nome} ${k.email} ${k.tel}`, q.q));
  return tela('clientes', 'Clientes', h`${campoBusca('Buscar cliente', q.q)}${cs.length ? h`<div class="${s.cards}">${cs.map((k) => h`<article class="${cx(s.card, s.cardCli, c['cor-' + ['roxo', 'rosa', 'azul', 'lilas', 'marinho'][k.nome.charCodeAt(0) % 5]])}"><i aria-hidden="true">${k.nome[0].toUpperCase()}</i><div><h2>${k.nome}</h2><p>${k.tel}</p><p>${k.conta ? 'Tem conta' : 'Comprou sem conta'}. ${plural(k.pedidos.length, 'pedido', 'pedidos')}, ${reais(k.gasto)} em compras</p></div><div class="${s.cardBtns}">${btn('Ver cliente', { a: 'verCliente', d: { email: k.email }, tipo: 'claro' })}</div></article>`)}</div>` : vazio('gente', 'Ninguém encontrado', 'Tente outro nome.')}`);
}
acoes.verCliente = (el) => { const k = L.clientes().find((x) => x.email === el.dataset.email); painel(k.nome, h`<p>${k.tel}<br>${k.email}</p><h3>Pedidos</h3>${k.pedidos.length ? h`<ul class="${s.fila}">${k.pedidos.map((p) => h`<li><a href="#/dona/pedido/${p.cod}"><b>${p.cod}</b><span>${data(p.em)}, ${reais(L.totais(p).total)}</span></a>${etiqueta(p)}</li>`)}</ul>` : h`<p>Ainda não comprou.</p>`}`); };

/* ---------- Dados da loja ---------- */
export const dadosLoja = () => { const l = S.loja; return tela('loja', 'Dados da loja', h`<form data-f="loja" class="${cx(sc.form, c.caixa, s.formLoja)}">${campo('nome', 'Nome da loja', { valor: l.nome, largo: true, max: 40 })}${campo('tel', 'Telefone', { valor: l.tel, tipo: 'tel', d: 'tel' })}${campo('instagram', 'Instagram', { valor: l.instagram })}${campo('endereco', 'Endereço', { valor: l.endereco, largo: true })}${campo('cidade', 'Cidade', { valor: l.cidade, largo: true })}${campo('horario', 'Horário', { valor: l.horario, linhas: 2, largo: true })}${campo('aviso', 'Aviso no topo do site', { valor: l.aviso, largo: true, opcional: true, max: 80 })}
  ${campo('estoqueBaixo', 'Avisar quando restar', { valor: l.estoqueBaixo, tipo: 'number', dica: 'Quantidade que conta como estoque baixo.', largo: true })}${btn('Salvar', { submit: true })}</form><p class="${s.nota}">Fretes, cupom e desconto do Pix ficam em <a href="#/dona/promocoes">Promoções e frete</a>.</p>`); };
formularios.loja = (d) => { L.salvarLoja(d); nav.atualizar(); toast('Dados salvos. A loja já mudou.'); };
acoes.maisDona = () => painel('Mais', h`<div class="${sc.linhas}">${[['#/dona/balcao', 'loja', 'Venda no balcão', 'rosa'], ['#/dona/promocoes', 'etiqueta', 'Promoções e frete', 'rosa'], ['#/dona/estoque', 'estoque', 'Estoque', 'azul'], ['#/dona/estoque?f=validade', 'validade', 'Validade', 'rosa'], ['#/dona/reels', 'video', 'Reels', 'roxo'], ['#/dona/clientes', 'gente', 'Clientes', 'roxo'], ['#/dona/categorias', 'grade', 'Categorias', 'lilas'], ['#/dona/loja', 'loja', 'Dados da loja', 'marinho'], ['#/', 'olho', 'Ver a loja', 'rosa']].map(([u, i, t, k]) => h`<a class="${cx(sc.linha, c['cor-' + k])}" href="${u}"><i>${ico(i)}</i><span><b>${t}</b></span>${ico('ir')}</a>`)}</div>${btn('Sair do painel', { a: 'sairDona', tipo: 'claro', icone: 'sair' })}`);
