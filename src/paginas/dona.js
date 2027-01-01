import { h, ico, c, cx, btn, reais, campoReais, data, dataHora, campo, marcar, contas, miniItem, enderecoTxt, etiqueta, linhaTempo, vazio, foto, acoes, formularios, nav, toast, confirmar, painel, fecharPainel, plural, corCat, dia, mostrarErro, campoItem, $, $$ } from '../ui.js';
import * as L from '../loja.js';
import { FAMILIAS } from '../dados.js';
import * as G from '../graficos.js';
import { pts, MESES, campoNiver, fotoBrinde } from '../pontos.js';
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
const tela = (aba, titulo, html, { lado, ...extra } = {}) => { const h1 = h`<h1 class="${cx(s.h1, aba !== 'inicio' && s.h1Cel)}">${titulo}</h1>`; return { titulo, layout: 'dona', aba, html: h`${lado ? h`<div class="${s.topoTela}">${h1}${lado}</div>` : h1}${html}`, ...extra }; };

/* ---------- Início ---------- */
const PROX = (p) => ({ pago: 'Começar a separar', separando: 'Já embalei', pronto: L.ehRetirada(p) ? 'Cliente retirou' : 'Colar rastreio e enviar', enviado: 'Marcar como entregue' })[p.status];
const cx100 = (n) => Math.max(0, Math.min(100, n));
const muda = (v) => (v == null ? '' : h`<em class="${cx(s.muda, v < 0 && s.caiu)}">${v > 0 ? 'Subiu' : v < 0 ? 'Caiu' : 'Igual,'} ${Math.abs(v)}%</em>`);
// Avisos em português claro, tirados dos números
const SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
function dicas(r) {
  const l = []; const vv = L.vencendo(30); const passou = vv.filter((x) => x.dias < 0); const perto = vv.filter((x) => x.dias >= 0);
  const nPerto = perto.length && `${plural(perto.length, 'produto vence', 'produtos vencem')} em até 30 dias. O primeiro é ${perto[0].p.nome}, em ${dia(perto[0].ate)}.`;
  if (passou.length) l.push(['validade', 'rosa', passou.length === 1 ? `${passou[0].p.nome} venceu` : `${passou.length} produtos venceram`, `Tire ${plural(passou.reduce((t, x) => t + x.qtd, 0), 'unidade', 'unidades')} da prateleira e dê baixa.${nPerto ? ` Mais ${nPerto}` : ''}`, btn('Ver validade', { href: '#/dona/estoque?f=validade', tipo: 'claro' })]);
  else if (nPerto) l.push(['validade', 'lilas', `${plural(perto.length, 'produto vence', 'produtos vencem')} em até 30 dias`, `O primeiro é ${perto[0].p.nome}, em ${dia(perto[0].ate)}. Uma promoção ajuda a vender a tempo.`, btn('Ver validade', { href: '#/dona/estoque?f=validade', tipo: 'claro' })]);
  const [parado] = r.menos.filter((x) => !x.p.de);
  if (parado) l.push(['etiqueta', 'roxo', `${parado.p.nome} quase não saiu`, `${parado.qtd ? `Vendeu ${parado.qtd} em ${r.dias} dias` : `Nenhuma venda em ${r.dias} dias`} e há ${reais(parado.parado)} parados na prateleira.`, btn('Fazer promoção', { a: 'promo', d: { id: parado.p.id }, tipo: 'claro' })]);
  const base = r.qtd ? r.valorItens / r.qtd : 0; const ideal = Math.round((base * 1.25) / 1000) * 1000;
  if (base && S.loja.freteGratis > base * 1.5) l.push(['caminhao', 'azul', 'O frete grátis pode estar longe demais', `A compra média tem ${reais(base)} em produtos e o grátis começa em ${reais(S.loja.freteGratis)}. Perto de ${reais(ideal)} pode animar mais gente a levar outro item.`, btn('Ver frete', { href: '#/dona/frete', tipo: 'claro' })]);
  const melhor = [...r.semana].sort((a, b) => b.total - a.total)[0];
  if (r.dias >= 28 && melhor.total) l.push(['relogio', 'lilas', `${SEMANA[melhor.d]} é seu melhor dia`, 'Bom momento para postar novidade no Instagram.', '']);
  return l.slice(0, 4);
}
const cartaoDica = ([i, cor, tit, txt, acao]) => h`<li class="${c['cor-' + cor]}"><i>${ico(i)}</i><div><b>${tit}</b><p>${txt}</p></div>${acao}</li>`;

export function inicio() {
  const v = L.vendasPorDia(14); const hoje = v.at(-1); const r = L.relatorio(30);
  const st = (...x) => S.pedidos.filter((p) => x.includes(p.status)); const separar = st('pago', 'separando').reverse(); const baixo = nBaixo();
  const h0 = new Date(); h0.setHours(0, 0, 0, 0);
  const balcao = S.movimentos.filter((m) => m.tipo === 'loja' && new Date(m.em) >= h0).reduce((t, m) => t + (m.valor || 0), 0);
  const mes = L.vendasDoMes(); const pct = S.loja.meta ? Math.round((mes / S.loja.meta) * 100) : 0;
  const tarefa = (href, cor, i, n, txt) => h`<a href="${href}" class="${c['cor-' + cor]}"><i>${ico(i)}</i><b>${n}</b><span>${txt}</span></a>`;
  return tela('inicio', 'Hoje na loja', h`
    <div class="${s.topoInicio}">
      <section class="${s.principal}"><h2>Vendas do site hoje</h2><b>${reais(hoje.total)}</b><p>${plural(hoje.qtd, 'pedido pago', 'pedidos pagos')}${balcao ? `, mais ${reais(balcao)} no balcão` : ''}. Ontem foram ${reais(v.at(-2).total)}.</p>
        <div class="${s.meta}"><p><span>Meta do mês</span><button type="button" data-a="mudarMeta">Mudar</button></p><progress max="100" value="${cx100(pct)}" aria-label="Meta do mês"></progress><p><span>${reais(mes)} de ${reais(S.loja.meta)}</span><b>${pct}%</b></p></div></section>
      <div class="${s.numeros}">${tarefa('#/dona/pedidos?c=pago', 'roxo', 'caixa', separar.length, 'para separar')}${tarefa('#/dona/pedidos?c=pronto', 'azul', 'caminhao', st('pronto').length, 'prontos para sair')}${tarefa('#/dona/estoque?f=baixo', 'rosa', 'alerta', baixo, 'com estoque baixo')}${tarefa('#/dona/pedidos?c=aguardando', 'lilas', 'relogio', st('aguardando').length, 'esperando pagamento')}</div>
    </div>
    <div class="${s.soCel}">${btn('Registrar venda no balcão', { href: '#/dona/balcao', icone: 'loja' })}</div>
    <section class="${s.dicas}"><h2>Vale a pena olhar</h2><ul>${dicas(r).map(cartaoDica)}</ul></section>
    <div class="${s.colunas} ${s.semLargo} ${s.solto}">
      <section class="${c.caixa}"><div class="${s.topoCaixa}"><h2>Vendas em 14 dias</h2><a href="#/dona/numeros">Ver números</a></div><p class="${s.sub}">${reais(v.slice(-7).reduce((t, d) => t + d.total, 0))} nos últimos 7 dias. Inclui pedidos de exemplo.</p>${G.colunas(v)}</section>
      <section class="${c.caixa}"><div class="${s.topoCaixa}"><h2>Separar agora</h2><a href="#/dona/pedidos?c=pago">Abrir quadro</a></div>${separar.length ? h`<ul class="${s.fila}">${separar.slice(0, 4).map((p) => h`<li><a href="#/dona/pedido/${p.cod}"><b>${p.cliente.nome}</b><span>${p.cod}, ${plural(p.itens.reduce((t, i) => t + i.qtd, 0), 'item', 'itens')}</span></a>${btn(PROX(p), { a: 'avancar', d: { cod: p.cod }, tipo: 'claro' })}</li>`)}</ul>` : h`<p>Nada para separar. Aproveite o café.</p>`}</section>
    </div>`);
}
acoes.mudarMeta = () => painel('Meta do mês', h`<form data-f="meta" class="${sc.form}">${campo('meta', 'Quanto quer vender no site por mês? (R$)', { valor: campoReais(S.loja.meta), modo: 'decimal', largo: true })}${btn('Salvar meta', { submit: true })}</form>`);
formularios.meta = (d) => { L.salvarMeta(d); fecharPainel(); nav.atualizar(); toast('Meta salva'); };

/* ---------- Números ---------- */
export function numeros({ q }) {
  if (q.v === 'vendas') return numVendas(q);
  if (q.v === 'produtos') return numProdutos(q);
  if (q.v === 'descontos') return numDescontos(q);
  const dias = q.d === '7' ? 7 : 30; const r = L.relatorio(dias); const est = r.pessoas.novas + r.pessoas.voltaram;
  const num = (cor, t, v, m, sub) => h`<div class="${c['cor-' + cor]}"><span>${t}</span><b>${v}</b>${muda(m)}${sub ? h`<small>${sub}</small>` : ''}</div>`;
  const caixa = (t, sub, dentro, cls) => h`<section class="${cx(c.caixa, cls)}"><h2>${t}</h2>${sub ? h`<p class="${s.sub}">${sub}</p>` : ''}${dentro}</section>`;
  return tela('numeros', 'Números', h`${abasN('')}${chips('#/dona/numeros', [['7', '7 dias'], ['30', '30 dias']], String(dias), 'd')}
    <div class="${s.kpis}">${num('roxo', 'Vendas do site', reais(r.total), r.var.total)}${num('rosa', 'Pedidos pagos', r.qtd, r.var.qtd, r.cancelados ? plural(r.cancelados, 'cancelado', 'cancelados') : '')}${num('azul', 'Valor médio por pedido', reais(r.ticket), r.var.ticket)}${num('lilas', 'Itens por pedido', r.qtd ? (r.itens / r.qtd).toFixed(1).replace('.', ',') : '0', null, `${r.unidades} unidades com o balcão`)}</div>
    <p class="${s.nota}">Subiu ou caiu em relação aos ${dias} dias anteriores. Inclui pedidos de exemplo.</p>
    <div class="${s.colunas}">
      ${caixa('Vendas por dia', '', G.linha(r.serie, r.serieAntes))}
      ${caixa('O que mais sai', 'Site e balcão, em unidades. Capriche nas fotos e não deixe faltar.', r.mais.length ? G.ranking(r.mais.slice(0, 6).map((x) => ({ p: x.p, v: x.qtd, txt: `${x.qtd} un.`, sub: `${x.pct}% do que saiu, ${reais(x.valor)}. ${L.disponivel(x.p) ? `Estoque para uns ${x.dura} dias` : 'Esgotado'}` }))) : h`<p>Nenhuma venda no período.</p>`)}
      ${caixa('O que menos sai', 'Tem estoque, mas quase não vende. Para baixar o preço, vá em Promoções.', G.ranking(r.menos.slice(0, 6).map((x) => ({ p: x.p, semPos: true, txt: x.qtd ? `${x.qtd} un.` : 'Nenhuma', sub: `${plural(L.disponivel(x.p), 'unidade parada', 'unidades paradas')}, ${reais(x.parado)}` }))))}
      ${caixa('Vendas por categoria', 'Valor dos produtos, antes de cupom, Pix e desconto no balcão.', G.deitadas(r.cats.map((x) => ({ nome: x.c.nome, v: x.valor, txt: reais(x.valor) }))))}
      ${dias === 30 ? caixa('Dias que mais vendem', 'Total em reais por dia da semana. Bom para saber quando postar.', G.semana(r.semana)) : ''}
      ${caixa('Como recebem', `Fretes cobrados: ${reais(r.frete.cobrado)}. Entregas grátis: ${r.frete.gratis} de ${r.frete.comEntrega}.`, h`${G.rosca([{ nome: 'Econômica', v: r.entrega.economica || 0 }, { nome: 'Rápida', v: r.entrega.rapida || 0 }, { nome: 'Retirada', v: r.entrega.retirada || 0 }], 'pedidos')}`)}
      ${caixa('Quem compra', 'Pessoas que compraram no período.', est ? G.rosca([{ nome: 'Já compraram antes', v: r.pessoas.voltaram }, { nome: 'Primeira compra', v: r.pessoas.novas }], 'pessoas') : h`<p>Ninguém no período.</p>`)}
    </div>`);
}

/* Números: vendas, produtos e descontos, com filtro de dias e de onde vendeu */
const abasN = (v) => h`<nav class="${s.chips}" aria-label="O que ver">${[['', 'Resumo'], ['vendas', 'Vendas e pagamentos'], ['produtos', 'Por produto'], ['descontos', 'Descontos']].map(([k, t]) => h`<a href="#/dona/numeros${k ? `?v=${k}` : ''}" data-troca ${v === k ? h`aria-current="true"` : ''}>${t}</a>`)}</nav>`;
const periodo = (q) => (['1', '7'].includes(q.d) ? +q.d : 30);
const ONDE = { site: 'Site', balcao: 'Balcão' };
const onde = (q) => (ONDE[q.o] ? q.o : '');
const urlN = (q, muda) => `#/dona/numeros?${new URLSearchParams(Object.entries({ v: q.v, d: q.d, o: onde(q), p: q.p, pc: q.pc, q: q.q, ...muda }).filter(([, x]) => x))}`;
const filtrosN = (q) => h`<div class="${s.filtros}">${chips(urlN(q, { d: '', pc: '' }), [['1', 'Hoje'], ['7', '7 dias'], ['30', '30 dias']], String(periodo(q)), 'd')}${chips(urlN(q, { o: '', p: q.v === 'vendas' ? q.p : '', pc: '' }), [['', 'Site e balcão'], ['site', 'Só o site'], ['balcao', 'Só o balcão']], onde(q), 'o')}</div>`;
const selo = (o) => h`<em class="${cx(s.onde, o === 'balcao' && s.noBalcao)}">${ONDE[o]}</em>`;
const linhaVenda = (cod, dentro) => (cod ? h`<li><a href="#/dona/pedido/${cod}">${dentro}</a></li>` : h`<li><div>${dentro}</div></li>`);
const soma = (l, k) => l.reduce((t, x) => t + x[k], 0);
const blocoN = (q, k, t, valor, sub, extra = '') => h`<a href="${urlN(q, { p: k, pc: '' })}" data-troca ${(q.p || '') === k ? h`aria-current="true"` : ''}><span>${t}</span><b>${reais(valor)}</b><small>${sub}</small>${extra}</a>`;
// Listas longas mostram um pedaço e um botão, para a página ter um scroll só
const mostra = {};
function corta(chave, l, n = 10) {
  const m = mostra[chave] || n;
  return [l.slice(0, m), l.length > m ? h`<p class="${s.maisP}">${btn(`Mostrar mais (${l.length - m})`, { a: 'maisItens', d: { chave, m: m + n * 2, k: 'mais-itens' }, tipo: 'claro' })}</p>` : ''];
}
acoes.maisItens = (el) => { mostra[el.dataset.chave] = +el.dataset.m; nav.atualizar(); };
function numVendas(q) {
  const todas = L.vendas(periodo(q), onde(q)); const sem = todas.filter((x) => !x.grupo);
  // Com site e balcão juntos, cada forma de pagamento mostra quanto veio de cada lugar
  const porLugar = (l) => (onde(q) ? '' : h`<div class="${s.lugares}">${Object.keys(ONDE).map((o) => { const x = l.filter((y) => y.onde === o); return h`<p>${selo(o)}<span>${plural(x.length, 'venda', 'vendas')}</span><strong>${reais(soma(x, 'total'))}</strong></p>`; })}</div>`);
  const bloco = (k, t, l) => blocoN(q, k, t, soma(l, 'total'), `${plural(l.length, 'venda', 'vendas')}, ${plural(soma(l, 'qtd'), 'produto', 'produtos')}`, porLugar(l));
  const l = todas.filter((x) => (!q.p || (q.p === 'sem' ? !x.grupo : x.grupo === q.p)) && bate(`${x.cod || ''} ${x.quem || 'Venda no balcão'} ${x.itens.map((i) => i.nome).join(' ')}`, q.q));
  const [ls, mais] = corta(urlN(q), l); const desc = (x) => x.pix + x.itens.reduce((t, i) => t + L.descontoDe(i), 0);
  return tela('numeros', 'Números', h`${abasN('vendas')}${filtrosN(q)}
    <div class="${s.formas}">${bloco('', 'Tudo que vendeu', todas)}${L.FORMAS.map(([k, t]) => bloco(k, t, todas.filter((x) => x.grupo === k)))}${sem.length ? bloco('sem', 'Não informado', sem) : ''}</div>
    <p class="${s.nota}">Toque em uma forma de pagamento para ver só as vendas dela.</p>${campoBusca('Buscar cliente, código ou produto', q.q)}
    ${l.length ? h`<ul class="${s.vendas}" aria-label="Vendas">${ls.map((x) => linhaVenda(x.cod, h`<div><b>${x.quem || 'Venda no balcão'}</b><span>${x.itens.map((i) => `${i.qtd}x ${i.nome}`).join(', ')}</span><small>${selo(x.onde)}${x.cod ? `${x.cod}, ` : ''}${dataHora(x.em)}</small></div><p><b>${reais(x.total)}</b><span>${L.formaTxt(x.pag, x.parcelas)}</span>${x.parcelas > 1 ? h`<small>${x.parcelas}x de ${reais(Math.round(x.total / x.parcelas))}</small>` : ''}${desc(x) ? h`<small>${reais(desc(x))} de desconto</small>` : ''}</p>`))}</ul>${mais}` : vazio('numeros', 'Nenhuma venda aqui', 'Mude o período, o lugar, a forma de pagamento ou a busca.')}`);
}
const itensVendidos = (q) => L.vendas(periodo(q), onde(q)).flatMap((x, n) => x.itens.map((i) => ({ ...i, venda: n, em: x.em, quem: x.quem, cod: x.cod, onde: x.onde, forma: L.formaTxt(x.pag, x.parcelas) })));
const sanfona = (chave, topo, linhas) => h`<details data-grupo="${chave}" ${abertos.has(chave) ? h`open` : ''}><summary>${topo}${ico('baixo')}</summary><ul>${linhas}</ul></details>`;
const quemQuando = (i) => h`<div>${i.varNome}<span>${i.quem ? `${i.quem}, ` : ''}${dataHora(i.em)}</span>${selo(i.onde)}</div>`;
const divide = (l) => { const a = soma(l.filter((i) => i.onde === 'site'), 'qtd'); const b = soma(l, 'qtd') - a; return [a && `${a} no site`, b && `${b} no balcão`].filter(Boolean).join(' e '); };
/* Quanto saiu de cada produto e em quais vendas */
function numProdutos(q) {
  const vs = itensVendidos(q);
  const todos = S.produtos.map((p) => { const l = vs.filter((i) => i.pid === p.id); return { p, l, qtd: soma(l, 'qtd'), valor: soma(l, 'valor'), comDesc: soma(l.filter((i) => L.descontoDe(i)), 'qtd') }; }).sort((a, b) => b.qtd - a.qtd || b.valor - a.valor || a.p.nome.localeCompare(b.p.nome));
  const achou = todos.filter((x) => bate(x.p.nome, q.q)); const [ls, mais] = corta(urlN(q), achou);
  return tela('numeros', 'Números', h`${abasN('produtos')}${filtrosN(q)}<p class="${s.nota}"><b>${plural(soma(todos, 'qtd'), 'unidade vendida', 'unidades vendidas')}</b>${onde(q) || !vs.length ? '' : `: ${divide(vs)}`}. Toque em um produto para ver cada venda. Valores sem o desconto do Pix.</p>${campoBusca('Escreva o nome do produto', q.q)}
    ${achou.length ? h`<div class="${s.porProd}">${ls.map(({ p, l, qtd, valor, comDesc }) => { const topo = h`${foto(p.fotos[0], { pos: p.pos })}<div><b>${p.nome}</b><span>${qtd ? `${reais(valor)}. ${divide(l)}${comDesc ? `. ${comDesc} com desconto` : ''}` : 'Nenhuma venda no período'}</span></div><strong>${qtd}<small>un.</small></strong>`;
      return l.length ? sanfona('np-' + p.id, topo, l.map((i) => linhaVenda(i.cod, h`<b>${i.qtd}x</b>${quemQuando(i)}<p>${reais(i.valor)}<span>${i.forma}</span>${L.descontoDe(i) ? h`<span>${reais(L.descontoDe(i))} de desconto</span>` : ''}</p>`))) : h`<div class="${s.parado}">${topo}</div>`; })}</div>${mais}` : vazio('busca', 'Nenhum produto com esse nome', 'Tente só um pedaço do nome.')}`);
}
/* O que saiu com desconto: promoção, cupom, pontos ou desconto dado no balcão */
const TIPOS_D = [['promo', 'Promoção'], ['cupom', 'Cupom'], ['balcao', 'Desconto no balcão'], ['fiel', 'Pontos trocados']];
function numDescontos(q) {
  const tudo = itensVendidos(q); const comD = tudo.filter((i) => L.descontoDe(i)); const o = onde(q);
  const dado = (l, k) => l.reduce((t, i) => t + L.descontoDe(i, k), 0); const de = (k) => comD.filter((i) => L.descontoDe(i, k));
  const un = (l) => plural(soma(l, 'qtd'), 'unidade', 'unidades'); const pix = L.vendas(periodo(q), o).filter((x) => x.pix);
  // Quantas vendas em cada porcentagem. Em "Cupom", por exemplo, conta só a parte do cupom.
  const pct = (i) => Math.max(1, Math.round((L.descontoDe(i, q.p) / (i.valor + i.extra + i.fiel + (q.p && q.p !== 'promo' ? 0 : i.promo))) * 100));
  const faixas = new Map(); de(q.p).forEach((i) => faixas.set(pct(i), [...(faixas.get(pct(i)) || []), i]));
  const porPct = [...faixas].sort((a, b) => a[0] - b[0]).map(([n, l]) => ({ n, vendas: new Set(l.map((i) => i.venda)).size, l }));
  const grupos = new Map(); de(q.p).filter((i) => (!q.pc || pct(i) === +q.pc) && bate(i.nome, q.q)).forEach((i) => grupos.set(i.pid, [...(grupos.get(i.pid) || []), i]));
  const todos = [...grupos].map(([pid, l]) => ({ pid, l, p: L.produto(pid), qtd: soma(l, 'qtd') })).sort((a, b) => b.qtd - a.qtd || dado(b.l, q.p) - dado(a.l, q.p)); const [ls, mais] = corta(urlN(q), todos);
  return tela('numeros', 'Números', h`${abasN('descontos')}${filtrosN(q)}
    <div class="${cx(s.formas, s.formas4)}">${blocoN(q, '', 'Total de descontos', dado(comD), un(comD))}${TIPOS_D.filter(([k]) => !(o === 'site' && k === 'balcao') && !(o === 'balcao' && k === 'cupom')).map(([k, t]) => blocoN(q, k, t, dado(comD, k), un(de(k))))}</div>
    <p class="${s.nota}">${comD.length ? h`<b>${un(comD)} com desconto</b>, ${Math.round((soma(comD, 'qtd') / soma(tudo, 'qtd')) * 100)}% de tudo que saiu${o ? '' : `: ${divide(comD)}`}. Você recebeu ${reais(soma(comD, 'valor'))} por elas. ` : ''}${pix.length ? `O desconto do Pix fica à parte: ${reais(soma(pix, 'pix'))} em ${plural(pix.length, 'venda', 'vendas')} do site.` : ''}</p>
    ${porPct.length ? h`<section class="${s.faixasD}"><h2>Vendas em cada desconto</h2><div>${porPct.map((x) => { const on = +q.pc === x.n; return h`<a href="${urlN(q, { pc: on ? '' : x.n })}" data-troca ${on ? h`aria-current="true"` : ''}><b>${x.n}%</b><span>${plural(x.vendas, 'venda', 'vendas')}</span><small>${un(x.l)}</small></a>`; })}</div><p class="${s.nota}">Toque em uma porcentagem para ver só os produtos dela. Uma venda com dois descontos diferentes conta nos dois.</p></section>` : ''}
    ${campoBusca('Escreva o nome do produto', q.q)}
    ${todos.length ? h`<div class="${s.porProd}">${ls.map(({ pid, l, p, qtd }) => sanfona('nd-' + pid, h`${p ? foto(p.fotos[0], { pos: p.pos }) : ''}<div><b>${l[0].nome}</b><span>${reais(dado(l, q.p))} de desconto. ${divide(l)}</span></div><strong>${qtd}<small>un.</small></strong>`,
      l.map((i) => linhaVenda(i.cod, h`<b>${i.qtd}x</b>${quemQuando(i)}<p><s>${reais(i.valor + L.descontoDe(i))}</s> ${reais(i.valor)}<span>${TIPOS_D.filter(([k]) => L.descontoDe(i, k)).map(([, t]) => t).join(' e ')}</span></p>`))))}</div>${mais}` : vazio('etiqueta', 'Nada vendido com desconto aqui', 'Mude o período, o lugar, o tipo de desconto ou a busca.')}`);
}

/* ---------- Promoções ---------- */
export function promocoes() {
  const l = S.loja; const r = L.relatorio(30); const on = S.produtos.filter((p) => p.de); const sug = r.menos.filter((x) => !x.p.de).slice(0, 4);
  return tela('promocoes', 'Promoções', h`<div class="${s.colunas} ${s.semLargo} ${s.solto}">
    <section class="${c.caixa}"><div class="${s.topoCaixa}"><h2>Em promoção agora</h2><b>${on.length}</b></div><p class="${s.sub}">Aparecem em “Ofertas do dia” na loja.</p>${on.length ? G.ranking(on.map((p) => ({ p, semPos: true, txt: `-${Math.round((1 - p.preco / p.de) * 100)}%`, sub: `De ${reais(p.de)} por ${reais(p.preco)}` })), { acao: (i) => btn('Mudar', { a: 'promo', d: { id: i.p.id }, tipo: 'claro' }) }) : h`<p>Nenhum produto em promoção.</p>`}</section>
    <div class="${sc.detLado}">
      <section class="${c.caixa}"><h2>Sugestões</h2><p class="${s.sub}">O que menos saiu em 30 dias.</p>${G.ranking(sug.map((x) => ({ p: x.p, semPos: true, txt: reais(x.p.preco), sub: `${x.qtd ? `Saiu ${x.qtd}` : 'Não saiu'}, ${L.disponivel(x.p)} em estoque` })), { acao: (i) => btn('Fazer promoção', { a: 'promo', d: { id: i.p.id }, tipo: 'claro' }) })}${btn('Escolher outro produto', { a: 'promo', tipo: 'claro', icone: 'mais' })}</section>
      <section class="${c.caixa}"><h2>Cupom de desconto</h2><form data-f="cupomDona" class="${sc.form}">${campo('cupomCodigo', 'Código', { valor: l.cupomCodigo, max: 20 })}${campo('cupomPct', 'Desconto (%)', { valor: l.cupomPct, tipo: 'number', modo: 'numeric' })}<div class="${c.largo}">${marcar('cupomAtivo', 'Cupom funcionando na loja', l.cupomAtivo)}</div>${btn('Salvar cupom', { submit: true })}</form></section>
    </div></div>`);
}
/* ---------- Plano fidelidade ---------- */
const custoPlano = (f) => { // mostra na hora quanto a regra custa, antes de salvar
  const v = (k) => f[k]?.value ?? f[k]; const pontos = Math.floor(+v('fielPontos')); const valor = L.paraCentavos(v('fielValor')); const niver = f.fielNiver?.checked ?? f.fielNiver;
  if (!(pontos > 0 && valor > 0)) return h`<p>Preencha os dois campos acima para ver quanto o plano custa.</p>`;
  const pct = valor / pontos; const t = (n) => `${n.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;
  return h`<p>A cliente gasta <b>${reais(pontos * 100)}</b> em produtos e ganha <b>${reais(valor)}</b>.</p><p>Você devolve <b>${t(pct)}</b>${niver ? h`, ou <b>${t(pct * 2)}</b> no mês do aniversário` : ''}.${S.loja.descPix ? ` No Pix, some mais ${t(S.loja.descPix)}.` : ''}</p>${pct > 10 ? h`<p class="${s.vermelho}">Passa de 10%. Confira se ainda sobra lucro nos produtos.</p>` : ''}`;
};
export const mexeuPlano = (f) => { $('[data-custo]', f).innerHTML = custoPlano(f.elements); };
// Quem aparece em cada filtro. "fora" são as que compram ou estão na agenda, mas não têm conta no site.
const FIEL = [['', 'No plano', () => true], ['podem', 'Podem trocar', (x) => x.vale], ['juntando', 'Ainda juntando', (x) => !x.vale], ['vencendo', 'Pontos vencendo', (x) => venceLogo(x)], ['niver', 'Aniversário no mês', (x) => L.mesNiver(x.c)], ['fora', 'Fora do plano']];
const venceLogo = (x) => x.vence && new Date(x.vence.em) - Date.now() < 30 * 864e5;
const abasF = (v) => h`<nav class="${s.chips}" aria-label="O que ver">${[['', 'Clientes'], ['brindes', 'Brindes e mimos', S.resgates.filter((x) => x.status === 'esperando').length], ['regras', 'Regras do plano']].map(([k, n, q]) => h`<a href="#/dona/fidelidade${k ? `?v=${k}` : ''}" data-troca ${v === k ? h`aria-current="true"` : ''}>${n}${q ? h` <span>${q}</span>` : ''}</a>`)}</nav>`;
function clientesFiel(q) {
  const l = S.loja; const f = L.resumoFidelidade(); const filtro = FIEL.find((x) => x[0] === (q.f || '')) || FIEL[0]; const fora = L.clientes().filter((k) => !k.conta); const ehFora = filtro[0] === 'fora';
  const achou = ehFora ? fora.filter((k) => bate(`${k.nome} ${k.tel} ${k.email}`, q.q)) : f.contas.filter((x) => filtro[2](x) && bate(`${x.c.nome} ${x.c.tel} ${x.c.email}`, q.q));
  const [cs, mais] = corta(`fiel-${filtro[0]}-${q.q || ''}`, achou, 10);
  const nome = (chave, n) => h`<button type="button" class="${s.nomeFiel}" data-a="verCliente" data-chave="${chave}">${n}</button>`;
  const noPlano = (x) => { const falta = l.fielPontos - (x.saldo % l.fielPontos);
    return h`<li>${nome(x.c.email, x.c.nome)}<p><b>${pts(x.saldo)}</b><span>${x.vale ? h`<em class="${cx(s.onde, s.noWhats)}">Pode trocar ${reais(x.vale)}</em>` : `Faltam ${pts(falta)} para ${reais(l.fielValor)}`}</span></p>
      <p class="${s.contatoFiel}"><span>${x.c.tel || 'Sem telefone'}</span>${venceLogo(x) ? h`<span class="${s.vermelho}">${pts(x.vence.n)} ${x.vence.n === 1 ? 'vence' : 'vencem'} em ${data(x.vence.em)}</span>` : ''}${L.mesNiver(x.c) ? h`<span>Aniversário este mês</span>` : ''}</p><div>${btn('Dar mimo', { a: 'darMimo', d: { id: x.c.id }, tipo: 'claro', icone: 'presente' })}${btn('Ajustar', { a: 'ajustarPontos', d: { id: x.c.id }, tipo: 'claro' })}</div></li>`; };
  const semPlano = (k) => h`<li>${nome(k.chave, k.nome)}<p><b>${nCompras(k) ? plural(nCompras(k), 'compra', 'compras') : 'Ainda não comprou'}</b><span>${k.gasto ? `${reais(k.gasto)} no total` : ''}</span></p><p class="${s.contatoFiel}"><span>${k.tel || 'Sem telefone'}</span></p></li>`;
  const cartao = (k, nomeC, v, sub) => h`<a href="#/dona/fidelidade${k ? `?f=${k}` : ''}" data-troca><span>${nomeC}</span><b>${v}</b><small>${sub}</small></a>`; const bloco = (nomeC, v, sub) => h`<div><span>${nomeC}</span><b>${v}</b><small>${sub}</small></div>`;
  return h`<div class="${cx(s.formas, s.formas4)}">${cartao('', 'No plano', f.contas.length, f.contas.length === 1 ? 'cliente com conta' : 'clientes com conta')}${cartao('podem', 'Já podem trocar', f.podem, f.podem === 1 ? 'cliente' : 'clientes')}${bloco('Descontos a usar', reais(f.aberto), 'se todas trocarem hoje')}${bloco('Já trocaram', reais(f.trocado), `em ${plural(f.trocas, 'compra', 'compras')}`)}</div>
    ${chips('#/dona/fidelidade', FIEL.map(([k, n, fn]) => [k, n, k === 'fora' ? fora.length : f.contas.filter(fn).length]), filtro[0])}${campoBusca('Buscar cliente', q.q)}
    <p class="${s.nota}">${ehFora ? 'Elas ainda não têm conta no site, por isso não juntam pontos. Conte do plano quando elas vierem à loja.' : 'Toda cliente que cria conta no site entra no plano. Toque no nome para ver as compras dela.'}</p>
    ${cs.length ? h`<ul class="${s.fiel}" aria-label="${filtro[1]}">${cs.map(ehFora ? semPlano : noPlano)}</ul>${mais}` : vazio('presente', 'Ninguém aqui agora', q.q ? 'Nenhuma cliente combina com a busca.' : 'Quando alguma cliente entrar neste grupo, ela aparece aqui.')}`;
}
export function planoFidelidade({ q }) {
  const l = S.loja; const v = ['regras', 'brindes'].includes(q.v) ? q.v : '';
  return tela('fidelidade', 'Plano fidelidade', h`${l.fielAtivo ? '' : h`<p class="${s.obsCli}"><b>O plano está desligado.</b> Ninguém ganha nem usa pontos, e a loja não fala dele.</p>`}${v === 'regras' ? regrasFiel(l) : v ? brindesFiel(l) : clientesFiel(q)}`, { lado: abasF(v) });
}
const regrasFiel = (l) => h`<section class="${cx(c.caixa, s.formLoja)}"><div class="${s.topoCaixa}"><h2>Regras do plano</h2>${l.fielAtivo ? h`<a href="#/fidelidade">Ver na loja</a>` : ''}</div><p class="${s.sub}">Cada R$ 1 em produtos vale 1 ponto, no site e no balcão, para quem tem conta.</p>
      <form data-f="fidelidade" class="${sc.form}">${campo('fielPontos', 'A cada quantos pontos?', { valor: l.fielPontos, tipo: 'number', modo: 'numeric' })}${campo('fielValor', 'Ganha desconto de (R$)', { valor: campoReais(l.fielValor), modo: 'decimal' })}<div class="${cx(s.obsCli, c.largo)}" data-custo aria-live="polite">${custoPlano({ ...l, fielValor: campoReais(l.fielValor) })}</div>
        ${campo('fielMeses', 'Os pontos vencem?', { valor: l.fielMeses, opcoes: [[0, 'Não vencem'], [6, 'Em 6 meses'], [12, 'Em 1 ano'], [24, 'Em 2 anos']] })}${campo('fielBoasVindas', 'Pontos ao criar conta', { valor: l.fielBoasVindas, tipo: 'number', modo: 'numeric' })}
        <div class="${c.largo}">${marcar('fielNiver', 'Pontos em dobro no mês do aniversário', l.fielNiver)}${marcar('fielAtivo', 'Plano fidelidade funcionando na loja', l.fielAtivo)}</div><p class="${cx(s.notaFiel, c.largo)}">Mudar o valor do desconto vale também para os pontos que as clientes já têm. Mudar o prazo vale só para os novos.</p>${btn('Salvar plano', { submit: true })}</form></section>`;
/* Brindes (trocados por pontos) e mimos (dados pela dona) */
const contaId = (id) => S.contas.find((x) => x.id === id);
const btnEntregue = (x) => btn('Entreguei', { a: 'entregarBrinde', d: { id: x.id }, icone: 'ok' });
function brindesFiel(l) {
  const fila = S.resgates.filter((x) => x.status === 'esperando' && contaId(x.conta)); const feitos = S.resgates.filter((x) => x.status === 'entregue' && contaId(x.conta)).sort((a, b) => b.entregueEm.localeCompare(a.entregueEm)); const [fs, mais] = corta('brindes', feitos, 5);
  const deQue = (x) => (x.tipo === 'mimo' ? 'Mimo' : pts(x.pontos));
  return h`<div class="${s.colunas} ${s.semLargo} ${s.solto}"><section class="${c.caixa}"><h2>Para entregar</h2><p class="${s.sub}">Entregue na loja ou coloque na caixa do próximo pedido dela.</p>
      ${fila.length ? h`<ul class="${cx(s.fila, s.filaBr)}">${fila.map((x) => h`<li><div><b>${x.nome}</b><span>${contaId(x.conta).nome}. ${deQue(x)}, ${data(x.em)}${x.recado ? h`<br>“${x.recado}”` : ''}</span></div><p>${btnEntregue(x)}${btn('Cancelar', { a: 'cancelarBrinde', d: { id: x.id }, tipo: 'claro' })}</p></li>`)}</ul>` : h`<p>Nada para entregar agora.</p>`}
      ${feitos.length ? h`<h2 class="${s.feitos}">Já entregues</h2><ul class="${s.fila}">${fs.map((x) => h`<li><div><b>${x.nome}</b><span>${contaId(x.conta).nome}. ${deQue(x)}, entregue em ${data(x.entregueEm)}</span></div></li>`)}</ul>${mais}` : ''}</section>
    <section class="${c.caixa}"><h2>Brindes do plano</h2><p class="${s.sub}">A cliente troca pontos por eles no site. Para dar de graça, use “Dar mimo” na aba Clientes.</p>
      ${S.brindes.length ? h`<ul class="${cx(s.fila, s.listaBr)}">${[...S.brindes].sort((a, b) => a.pontos - b.pontos).map((b) => h`<li>${fotoBrinde(b)}<div><b>${b.nome}</b><span>${pts(b.pontos)}. ${b.qtd ? `Tem ${b.qtd}` : h`<strong class="${s.vermelho}">Acabou</strong>`}${b.ativo ? '' : '. Escondido'}</span></div>${btn('Editar', { a: 'editarBrinde', d: { id: b.id }, tipo: 'claro' })}</li>`)}</ul>` : h`<p>Nenhum brinde ainda. Comece com algo barato, como uma amostra.</p>`}${btn('Novo brinde', { a: 'editarBrinde', icone: 'mais' })}</section></div>`;
}
acoes.editarBrinde = (el) => {
  const b = L.brinde(el.dataset.id); const l = S.loja;
  painel(b ? 'Editar brinde' : 'Novo brinde', h`<form data-f="brinde" class="${sc.form}"><input type="hidden" name="id" value="${b?.id || ''}">${campo('nome', 'Nome', { valor: b?.nome, largo: true, max: 50 })}${campo('pontos', 'Custa quantos pontos?', { valor: b?.pontos, tipo: 'number', modo: 'numeric' })}${campo('qtd', 'Quantos você tem?', { valor: b?.qtd, tipo: 'number', modo: 'numeric' })}
    <p class="${cx(s.obsCli, c.largo)}">${pts(l.fielPontos)} já valem ${reais(l.fielValor)} de desconto. Peça pontos parecidos com o que o brinde custa na loja.</p>${campo('desc', 'Descrição', { valor: b?.desc, opcional: true, largo: true, max: 80 })}
    ${campoItem('pid', 'Usar a foto de um produto', S.produtos.map((p) => ({ v: p.id, t: p.nome, sub: reais(p.preco), foto: p.fotos[0], pos: p.pos })).sort((x, y) => x.t.localeCompare(y.t)), b?.pid || '', { opcional: true })}<div class="${c.largo}">${marcar('ativo', 'Mostrar na loja', b ? b.ativo : true)}</div>
    <p class="${cx(s.notaFiel, c.largo)}">A quantidade do brinde é separada do estoque de produtos. Se tirar um da prateleira para virar brinde, dê baixa em Estoque.</p>${btn('Salvar brinde', { submit: true })}</form>${b ? btn('Excluir brinde', { a: 'excluirBrinde', d: { id: b.id }, tipo: 'perigoClaro' }) : ''}`);
};
formularios.brinde = (d) => { L.salvarBrinde(d, d.id); fecharPainel(); nav.atualizar(); toast('Brinde salvo'); };
acoes.excluirBrinde = async (el) => { const b = L.brinde(el.dataset.id); if (!(await confirmar(`Excluir ${b.nome}?`, 'Ele sai da loja. O que já foi trocado continua na lista para entregar.', 'Excluir', { perigo: true }))) return; L.excluirBrinde(b.id); nav.atualizar(); toast('Brinde excluído'); };
acoes.darMimo = (el) => {
  const k = contaId(el.dataset.id); const bs = S.brindes.filter((b) => b.qtd > 0);
  painel(`Mimo para ${k.nome}`, h`<p>É presente: não gasta os pontos dela. Aparece na conta dela em “Seus presentes”.</p><form data-f="mimo" class="${sc.form}"><input type="hidden" name="id" value="${k.id}">${bs.length ? campo('brinde', 'O que vai dar?', { largo: true, opcoes: [['', 'Outra coisa (escrever abaixo)'], ...bs.map((b) => [b.id, `${b.nome} (tem ${b.qtd})`])] }) : ''}${campo('nome', bs.length ? 'Se for outra coisa, o quê?' : 'O que vai dar?', { largo: true, max: 50, opcional: bs.length > 0 })}${campo('recado', 'Recado para ela', { largo: true, opcional: true, max: 80 })}${btn('Dar mimo', { submit: true, icone: 'presente' })}</form>`);
};
formularios.mimo = (d) => { L.darMimo(d.id, d); fecharPainel(); nav.atualizar(); toast('Mimo separado. Está em Brindes e mimos, para entregar.'); };
acoes.entregarBrinde = (el) => { const x = L.entregarResgate(el.dataset.id); if (el.form) contaVenda(el.form); else nav.atualizar(); toast(`${x.nome} entregue`); };
acoes.cancelarBrinde = async (el) => { const x = S.resgates.find((y) => y.id === el.dataset.id); if (!(await confirmar('Cancelar este presente?', x.pontos ? `Os ${pts(x.pontos)} voltam para ${contaId(x.conta).nome}.` : `${contaId(x.conta).nome} deixa de ver o mimo na conta.`, 'Cancelar presente', { perigo: true }))) return; L.cancelarResgate(x.id); nav.atualizar(); toast(x.pontos ? 'Cancelado. Os pontos voltaram.' : 'Mimo cancelado'); };
// Lembra de entregar o presente: na venda do balcão e no pedido que está saindo
const lembrete = (id) => L.resgatesDe(id).map((x) => h`<div class="${s.lembra}">${ico('presente')}<span><b>${x.nome}</b>${x.tipo === 'mimo' ? 'Mimo para entregar' : 'Brinde para entregar'}</span>${btn('Entreguei', { a: 'entregarBrinde', d: { id: x.id }, tipo: 'claro' })}</div>`);
acoes.ajustarPontos = (el) => {
  const k = S.contas.find((x) => x.id === el.dataset.id);
  painel(`Pontos de ${k.nome}`, h`<p>Ela tem <b>${pts(L.saldoPontos(k))}</b>.</p><form data-f="ajustarPontos" class="${sc.form}"><input type="hidden" name="id" value="${k.id}"><fieldset class="${cx(s.tipos, c.largo)}"><legend>O que fazer?</legend>${[['dar', 'Dar pontos'], ['tirar', 'Tirar pontos']].map(([v, t]) => h`<label><input type="radio" name="tipo" value="${v}" ${v === 'dar' ? h`checked` : ''}><span>${t}</span></label>`)}</fieldset>
    ${campo('pontos', 'Quantos pontos?', { tipo: 'number', modo: 'numeric', largo: true })}${campo('motivo', 'Motivo', { largo: true, max: 40, dica: 'A cliente vê no extrato. Por exemplo: Presente da loja.' })}${btn('Salvar', { submit: true })}</form>`);
};
formularios.ajustarPontos = (d) => { const k = L.ajustarPontos(d.id, d); fecharPainel(); nav.atualizar(); toast(`${k.nome} agora tem ${pts(L.saldoPontos(k))}`); };

/* ---------- Frete e Pix ---------- */
export function frete() {
  const l = S.loja; const r = L.relatorio(30); const f = r.frete;
  return tela('frete', 'Frete e Pix', h`<section class="${cx(c.caixa, s.formLoja)}"><p class="${s.obsCli}">Em 30 dias, ${plural(f.comEntrega, 'pedido foi', 'pedidos foram')} por entrega, ${f.gratis} com frete grátis. A compra média tem <b>${reais(r.qtd ? r.valorItens / r.qtd : 0)}</b> em produtos.</p>
    <form data-f="frete" class="${cx(sc.form, s.formFiel)}"><h2 class="${c.largo}">Frete</h2>${campo('freteEconomico', 'Entrega econômica (R$)', { valor: campoReais(l.freteEconomico), modo: 'decimal' })}${campo('freteRapido', 'Entrega rápida (R$)', { valor: campoReais(l.freteRapido), modo: 'decimal' })}${campo('freteGratis', 'Grátis a partir de (R$)', { valor: campoReais(l.freteGratis), modo: 'decimal', largo: true, dica: 'Vale para a entrega econômica. Um pouco acima da compra média anima a levar mais um item.' })}<h2 class="${c.largo}">Pix</h2>${campo('descPix', 'Desconto no Pix (%)', { valor: l.descPix, tipo: 'number', modo: 'numeric', largo: true })}${btn('Salvar frete e Pix', { submit: true })}</form></section>`);
}
const previa = (p, pct) => { const novo = L.precoPromo(p, +pct || 0); return h`<span>De <s>${reais(p.de || p.preco)}</s></span><b>${reais(novo)}</b><span>No Pix, ${reais(L.precoPix(novo))}</span>`; };
const pctDe = (p) => Math.round((1 - p.preco / p.de) * 100);
acoes.promo = (el) => {
  const p = L.produto(el.dataset.id);
  if (!p) return painel('Qual produto?', h`<div data-acha><label class="${s.busca}">${ico('busca')}<span class="so-leitor">Buscar produto</span><input type="search" data-filtra placeholder="Escreva o nome" autocomplete="off"></label><div class="${sc.linhas}" data-ops>${S.produtos.filter((x) => x.ativo && !x.de).map((x) => h`<button type="button" class="${cx(sc.linha, s.linhaBtn)}" data-a="promo" data-id="${x.id}" data-t="${x.nome}">${foto(x.fotos[0], { pos: x.pos })}<span><b>${x.nome}</b>${reais(x.preco)}, ${L.disponivel(x)} em estoque</span>${ico('ir')}</button>`)}<p data-nada hidden>Nada com esse nome.</p></div></div>`);
  const pct = p.de ? pctDe(p) : 15;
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
formularios.fidelidade = (d) => { L.salvarFidelidade(d); nav.atualizar(); toast(d.fielAtivo ? 'Plano fidelidade salvo. A loja já mudou.' : 'Plano fidelidade desligado'); };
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
  return tela('pedidos', 'Pedidos', h`<nav class="${s.abasQ}" aria-label="Etapas" data-rola>${cols.map(([k, t, l]) => h`<button type="button" class="${s['q-' + k]}" data-a="irColuna" data-c="${k}" data-k="col-${k}" ${k === ini ? h`aria-current="true"` : ''}>${t} <b>${l.length}</b></button>`)}</nav>
    <div class="${s.quadro}" data-quadro="${ini}" data-rola>${cols.map(([k, t, l]) => h`<section class="${cx(s.colQ, s['q-' + k])}" data-col="${k}" aria-label="${t}"><h2>${t}<b>${l.length}</b></h2><div data-rola>${l.length ? l.map((p) => h`<article class="${s.cartaoQ}" draggable="${String(!!(PROX(p) || L.etapaAnterior(p)))}" data-pega="${p.cod}">
      <a href="#/dona/pedido/${p.cod}" draggable="false"><b>${p.cliente.nome}</b><span>${p.cod}, ${faz(p.historico.at(-1).em)}</span></a><div class="${sc.pilha}">${p.itens.slice(0, 4).map((i) => foto(i.foto, { pos: i.pos }))}</div>
      <p><span>${plural(p.itens.reduce((a, i) => a + i.qtd, 0), 'item', 'itens')}</span><strong>${reais(L.totais(p).total)}</strong></p><p>${ico(L.ehRetirada(p) ? 'loja' : 'caminhao')}<span>${p.entrega.nome}</span></p>${PROX(p) ? btn(PROX(p), { a: 'avancar', d: { cod: p.cod } }) : ''}</article>`) : h`<p class="${s.vazioQ}">Nada nesta etapa</p>`}</div></section>`)}</div>
    <p class="${cx(s.nota, s.notaQ)}"><span>Arraste o cartão para a etapa do lado. Errou? Toque em Desfazer. </span>Entregues: últimos 7 dias. <a href="#/dona/pedidos?v=lista&f=cancelado">Ver cancelados</a></p>`, { lado: vista('q'), cheia: true, depois: () => irColuna(ini, true) });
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
  if (L.etapaAnterior(p) === destino) return acoes.voltarEtapa({ dataset: { cod } });
  if (prox !== destino) return toast(p.status === 'aguardando' ? 'Este pedido só anda depois do pagamento.' : prox ? `Um passo por vez. O próximo é “${L.nomeStatus(p, prox)}”.` : 'Este pedido já terminou. Só dá para voltar uma etapa.', { ruim: true });
  await acoes.avancar({ dataset: { cod, arrastou: '1', para: COLS.find(([k]) => k === destino)[1] } });
}
export function pedidos({ q }) {
  if (q.v !== 'lista' && !q.f) return quadro(q);
  const max = q.tudo ? Infinity : 30;
  const f = FILTROS.find((x) => x[0] === (q.f || '')) || FILTROS[0];
  const ps = S.pedidos.filter(f[2]).filter((p) => bate(`${p.cod} ${p.cliente.nome} ${p.cliente.email}`, q.q));
  return tela('pedidos', 'Pedidos', h`${chips('#/dona/pedidos?v=lista', FILTROS.map(([k, t, fn]) => [k, t, S.pedidos.filter(fn).length]), q.f)}${campoBusca('Buscar por nome ou código', q.q)}
    ${ps.length ? h`<div class="${s.tab} ${s.tabPed}" role="table" aria-label="Pedidos"><div role="row" class="${s.cab}">${['Pedido', 'Cliente', 'Situação', 'Pagamento', 'Total', 'Próximo passo'].map((t) => h`<span role="columnheader">${t}</span>`)}</div>
    ${ps.slice(0, max).map((p) => h`<div role="row"><span role="cell"><a href="#/dona/pedido/${p.cod}"><b>${p.cod}</b></a><small>${dataHora(p.em)}</small></span><span role="cell">${p.cliente.nome}<small>${p.entrega.nome}</small></span><span role="cell">${etiqueta(p)}</span><span role="cell" data-r="Pagamento">${L.ST_PAG[p.pagamento.status]}</span><span role="cell" data-r="Total"><b>${reais(L.totais(p).total)}</b></span><span role="cell">${PROX(p) ? btn(PROX(p), { a: 'avancar', d: { cod: p.cod }, tipo: 'claro' }) : btn('Ver pedido', { href: '#/dona/pedido/' + p.cod, tipo: 'claro' })}</span></div>`)}</div>${ps.length > max ? h`<p class="${s.maisP}">${btn(`Mostrar todos os ${ps.length}`, { href: `#/dona/pedidos?${new URLSearchParams({ ...q, v: 'lista', tudo: 1 })}`, tipo: 'claro' })}</p>` : ''}`
    : vazio('caixa', 'Nenhum pedido aqui', 'Quando houver pedidos nesta situação, eles aparecem nesta tela.')}`, { lado: vista('l') });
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
      ${p.status === 'pronto' && !L.ehRetirada(p) ? h`<form data-f="enviar"><input type="hidden" name="cod" value="${p.cod}">${campo('rastreio', 'Código de rastreio', { max: 30, dica: 'Para testar, use CH000000999BR.' })}${btn('Marcar como enviado', { submit: true, icone: 'caminhao' })}</form>` : PROX(p) ? btn(PROX(p), { a: 'avancar', d: { cod: p.cod }, icone: 'ok' }) : ''}${L.etapaAnterior(p) ? btn('Voltar uma etapa', { a: 'voltarEtapa', d: { cod: p.cod }, tipo: 'claro', icone: 'voltar' }) : ''}</section>
    <section class="${c.caixa}"><h2>Itens</h2>${sep ? h`<ul class="${s.separar}">${p.itens.map((i) => h`<li><label><input type="checkbox" data-separar="${p.cod}" value="${i.vid}" data-k="sep-${i.vid}" ${p.separados.includes(i.vid) ? h`checked` : ''}>${foto(i.foto, { pos: i.pos })}<span><b>${i.qtd} × ${i.nome}</b>${i.varNome}</span></label></li>`)}</ul>` : h`<ul class="${c.lista}">${p.itens.map(miniItem)}</ul>`}${contas(L.totais(p))}</section>${p.contaId && ['pago', 'separando', 'pronto'].includes(p.status) && L.resgatesDe(p.contaId).length ? h`<section class="${c.caixa}"><h2>Coloque na caixa também</h2>${lembrete(p.contaId)}</section>` : ''}</div>
    <div class="${sc.detLado}"><section class="${c.caixa}"><h2>Situação</h2><dl class="${c.contas}"><div><dt>Pagamento</dt><dd>${L.ST_PAG[p.pagamento.status]} (${L.formaTxt(p.pagamento.metodo, p.pagamento.parcelas)})</dd></div><div><dt>Envio</dt><dd>${L.ST_ENV[p.envio.status]}</dd></div>${p.envio.rastreio ? h`<div><dt>Rastreio</dt><dd>${p.envio.rastreio}</dd></div>` : ''}</dl>${linhaTempo(p)}</section>
    <section class="${c.caixa}"><h2>Cliente</h2><p><b>${p.cliente.nome}</b><br>${p.cliente.tel}<br>${p.cliente.email}</p><h2>${p.entrega.nome}</h2><p>${p.endereco ? enderecoTxt(p.endereco) : 'A cliente vem buscar na loja.'}</p></section>
    ${p.status !== 'cancelado' && p.pagamento.status !== 'reembolsado' ? btn(p.pagamento.status === 'aprovado' ? (p.status === 'entregue' ? 'Reembolsar' : 'Cancelar e reembolsar') : 'Cancelar pedido', { a: 'cancelarDona', d: { cod: p.cod }, tipo: 'perigoClaro' }) : ''}</div></div>`, { pai: '#/dona/pedidos' });
}
acoes.avancar = async (el) => {
  const p = L.pedido(el.dataset.cod);
  if (p.status === 'pronto' && !L.ehRetirada(p)) return painel('Enviar pedido', h`<form data-f="enviar"><p>${p.cliente.nome}, pedido ${p.cod}</p><input type="hidden" name="cod" value="${p.cod}">${campo('rastreio', 'Código de rastreio', { max: 30, dica: 'Para testar, use CH000000999BR.' })}${btn('Marcar como enviado', { submit: true, icone: 'caminhao' })}</form>`, { aoAbrir: (d) => $('#f-rastreio', d).focus() });
  const faltam = p.itens.filter((i) => !p.separados.includes(i.vid)).length;
  const { arrastou, para } = el.dataset;
  if (arrastou && !(p.status === 'separando' && faltam) && !(await confirmar(`Mover para “${para}”?`, `Pedido ${p.cod}, de ${p.cliente.nome}. A cliente vê essa mudança quando acompanha o pedido.`, 'Sim, mover', { nao: 'Não' }))) return;
  if (p.status === 'separando' && faltam && !(await confirmar('Já está tudo na caixa?', `${plural(faltam, 'item ainda não foi marcado', 'itens ainda não foram marcados')} como separado.`, 'Sim, embalei tudo'))) return;
  L.avancar(p.cod); nav.atualizar(); avisaPasso(p, `${p.cliente.nome.split(' ')[0]}: ${L.nomeStatus(p)}`);
};
const avisaPasso = (p, txt) => toast(txt, { acao: { a: 'desfazerPasso', cod: p.cod, rotulo: 'Desfazer' } });
acoes.desfazerPasso = (el) => { const p = L.voltarEtapa(el.dataset.cod); nav.atualizar(); toast(`Desfeito. Voltou para: ${L.nomeStatus(p)}`); };
acoes.voltarEtapa = async (el) => {
  const p = L.pedido(el.dataset.cod); const ant = L.etapaAnterior(p); if (!ant) return;
  const nome = COLS.find(([k]) => k === ant)[1];
  if (!(await confirmar(`Voltar para “${nome}”?`, `Pedido ${p.cod}, de ${p.cliente.nome}.${ant === 'pronto' && p.envio.rastreio ? ' O código de rastreio será apagado e você cola de novo depois.' : ''}`, 'Sim, voltar etapa', { nao: 'Não' }))) return;
  L.voltarEtapa(p.cod); nav.atualizar(); toast(`Voltou para: ${nome}`);
};
formularios.enviar = (d) => { const p = L.avancar(d.cod, d.rastreio); fecharPainel(); nav.atualizar(); avisaPasso(p, 'Enviado. A cliente já vê o rastreio.'); };
acoes.cancelarDona = async (el) => {
  const p = L.pedido(el.dataset.cod); const pago = p.pagamento.status === 'aprovado'; const saiu = ['enviado', 'entregue'].includes(p.status);
  const r = await confirmar(p.status === 'entregue' ? 'Reembolsar a cliente?' : 'Cancelar o pedido?', pago ? `Devolvemos ${reais(L.totais(p).total)} para ${p.cliente.nome} (reembolso simulado).${saiu ? '' : ' Os produtos voltam para o estoque.'}` : 'Os produtos reservados voltam a ficar livres para venda.', pago ? 'Reembolsar' : 'Cancelar pedido', { perigo: true, extra: pago && saiu ? marcar('voltou', 'Os produtos já voltaram para a loja. Devolver ao estoque.') : '' });
  if (!r) return;
  L.cancelar(p.cod, { devolver: !saiu || !!r.voltou }); nav.atualizar(); toast(pago ? 'Reembolso registrado' : 'Pedido cancelado');
};

/* ---------- Produtos ---------- */
const abasP = (a) => h`<nav class="${s.chips}" aria-label="Seções"><a href="#/dona/produtos" data-troca ${a === 'p' ? h`aria-current="true"` : ''}>Produtos</a><a href="#/dona/categorias" data-troca ${a === 'c' ? h`aria-current="true"` : ''}>Categorias</a></nav>`;
const chave = (a, id, ligado, nome) => h`<button type="button" role="switch" class="${s.chave}" data-a="${a}" data-id="${id}" data-k="${a}-${id}" aria-checked="${String(ligado)}" aria-label="${nome} aparece na loja"><i></i><span>${ligado ? 'Na loja' : 'Escondido'}</span></button>`;
const abertos = new Set(); let primeira = true; // grupos abertos na tela Produtos
export function abriuGrupo(el) {
  if (el.open) return void abertos.add(el.dataset.grupo);
  abertos.delete(el.dataset.grupo); if (el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' }); // fechou no meio da lista: volta para o título
}
// Na primeira vez: no computador abre tudo, no celular só o que for pedido
const jaAbriu = new Set();
function abrirNoInicio(tela, ids = []) {
  if (jaAbriu.has(tela)) return; jaAbriu.add(tela);
  (matchMedia('(min-width: 900px)').matches ? S.categorias.map((k) => k.id) : ids).forEach((id) => abertos.add(`${tela}-${id}`));
}
const grupoCat = (tela, k, resumo, dentro, buscando) => h`<details class="${cx(s.grupo, s.grupoE, corCat(k.id))}" ${buscando ? '' : h`data-grupo="${tela}-${k.id}"`} ${buscando || abertos.has(`${tela}-${k.id}`) ? h`open` : ''}><summary>${foto(k.foto, {})}<div><h2>${k.nome}</h2><p class="${s.resumoE}">${resumo}</p></div>${ico('baixo')}</summary>${dentro}</details>`;
const estoqueTxt = (p) => { const n = L.disponivel(p); return h`<span class="${cx(!n && s.vermelho)}">${n ? `${n} em estoque` : 'Esgotado'}</span>`; };
const linhaProd = (p) => h`<article class="${cx(s.linhaProd, !p.ativo && s.apagado)}">${foto(p.fotos[0], { pos: p.pos })}<div><h3><button type="button" data-a="editarProduto" data-id="${p.id}" data-k="ed-${p.id}" aria-label="Editar ${p.nome}">${p.nome}</button></h3><p><b>${reais(p.preco)}</b>${p.de ? h` <em>Promoção</em>` : ''} ${estoqueTxt(p)}</p></div>${chave('ligarProduto', p.id, p.ativo, p.nome)}</article>`;
export function produtos({ q }) {
  if (primeira) { primeira = false; (matchMedia('(min-width: 900px)').matches ? S.categorias : S.categorias.slice(0, 1)).forEach((k) => abertos.add(k.id)); }
  const grupos = S.categorias.map((k) => [k, S.produtos.filter((p) => p.cat === k.id && bate(`${p.nome} ${k.nome}`, q.q))]).filter(([, l]) => l.length || !q.q);
  return tela('produtos', 'Produtos', h`<div class="${s.barra}">${abasP('p')}${btn('Novo produto', { a: 'editarProduto', icone: 'mais' })}</div>${campoBusca('Buscar produto', q.q)}
    ${grupos.length ? h`<div class="${s.grupos}">${grupos.map(([k, l]) => { const fim = l.filter((p) => !L.disponivel(p)).length; return h`<details class="${cx(s.grupo, corCat(k.id))}" ${q.q ? '' : h`data-grupo="${k.id}"`} ${q.q || abertos.has(k.id) ? h`open` : ''}><summary>${foto(k.foto, {})}<div><h2>${k.nome}</h2><p>${plural(l.length, 'produto', 'produtos')}${fim ? `, ${plural(fim, 'esgotado', 'esgotados')}` : ''}${k.ativo ? '' : ', categoria escondida'}</p><p class="${s.nomes}">${l.map((p) => p.nome).join(', ')}</p></div>${ico('baixo')}</summary>
      <div>${l.map(linhaProd)}</div></details>`; })}</div>` : vazio('busca', 'Nenhum produto encontrado', 'Tente outro nome.')}`);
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
    ${campo('preco', 'Preço normal (R$)', { valor: campoReais(p?.de || p?.preco), modo: 'decimal' })}${campo('desconto', 'Desconto (%)', { valor: p?.de ? pctDe(p) : '', tipo: 'number', modo: 'numeric', opcional: true, dica: p?.de ? `Em promoção por ${reais(p.preco)}. Apague para voltar ao normal.` : 'Preencha só se for promoção.' })}
    ${campo('desc', 'Descrição', { valor: p?.desc, linhas: 3, largo: true, max: 300 })}${campo('detalhes', 'Detalhes, um por linha', { valor: p?.detalhes?.join('\n'), linhas: 3, largo: true, opcional: true })}
    ${campo('tipo', 'O que a cliente escolhe?', { valor: p?.tipo || '', largo: true, dica: 'Tom, Cor, Volume ou Tamanho.', max: 20 })}
    <div class="${cx(s.vars, c.largo)}"><p>Opções</p><div data-vars>${(p?.vars || [{}]).map(linhaVar)}</div><p class="${c.erro}" data-erro="vars"></p><button type="button" class="${c.link}" data-a="maisVar">Adicionar opção</button>${p ? h`<small>Para mudar a quantidade ou a validade, use a tela Estoque.</small>` : ''}</div>
    <div class="${c.largo}">${marcar('ativo', 'Mostrar na loja', p ? p.ativo : true)}</div>${btn('Salvar produto', { submit: true })}</form>${p ? h`<div class="${c.acoesPainel}">${btn('Excluir produto', { a: 'excluirProduto', d: { id: p.id }, tipo: 'perigoClaro', icone: 'lixo' })}</div>` : ''}`, { largo: true });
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
  const cheio = L.paraCentavos(d.preco); const pct = d.desconto === '' ? 0 : Number(d.desconto); const velho = L.produto(d.id);
  if (d.desconto !== '' && !(Number.isInteger(pct) && pct >= 1 && pct <= 70)) throw new L.ErroCampo('desconto', 'Use um número entre 1 e 70, ou deixe vazio.');
  if (pct && cheio > 0) { // mesmo preço e mesmo desconto: não mexe nos centavos
    const igual = velho?.de === cheio && pctDe(velho) === pct;
    d.de = campoReais(cheio); d.preco = campoReais(igual ? velho.preco : L.precoPromo({ preco: cheio }, pct));
  }
  L.salvarProduto(d, d.id); fecharPainel(); nav.atualizar(); toast('Produto salvo. A loja já mudou.');
};

/* ---------- Categorias ---------- */
export const categorias = () => tela('produtos', 'Categorias', h`<div class="${s.barra}">${abasP('c')}${btn('Nova categoria', { a: 'editarCategoria', icone: 'mais' })}</div><div class="${s.cards}">${S.categorias.map((k) => h`<article class="${cx(s.card, s.cardCat, corCat(k.id), !k.ativo && s.apagado)}"><a href="#/dona/categoria/${k.id}">${foto(k.foto, {})}<span><h2>${k.nome}</h2><span>${plural(S.produtos.filter((p) => p.cat === k.id).length, 'produto', 'produtos')}</span></span>${ico('ir')}</a><div class="${s.cardBtns}">${chave('ligarCategoria', k.id, k.ativo, k.nome)}<span>${btn('Editar', { a: 'editarCategoria', d: { id: k.id }, tipo: 'claro' })}<button type="button" class="${c.redondo}" data-a="excluirCategoria" data-id="${k.id}" aria-label="Excluir ${k.nome}">${ico('lixo')}</button></span></div></article>`)}</div><p class="${s.nota}">Toque em uma categoria para ver, editar e adicionar os produtos dela.</p>`);
export function categoria({ id }) {
  const k = L.categoria(id); const volta = { pai: '#/dona/categorias' };
  if (!k) return tela('produtos', 'Categoria', vazio('grade', 'Categoria não encontrada', 'Ela pode ter sido excluída.', btn('Ver categorias', { href: '#/dona/categorias' })), volta);
  const ps = S.produtos.filter((p) => p.cat === id);
  return tela('produtos', k.nome, h`<section class="${cx(s.topoCat, corCat(id))}">${foto(k.foto, {})}<div><p>${plural(ps.length, 'produto', 'produtos')}${k.ativo ? '' : ', categoria escondida'}</p></div>${btn('Novo produto', { a: 'editarProduto', d: { cat: id }, icone: 'mais' })}</section>
    ${ps.length ? h`<div class="${s.cards}">${ps.map((p) => h`<article class="${cx(s.card, !p.ativo && s.apagado)}">${foto(p.fotos[0], { pos: p.pos })}<div><h2>${p.nome}</h2><p><b>${reais(p.preco)}</b>${p.de ? h` <s>${reais(p.de)}</s>` : ''}</p><p>${estoqueTxt(p)}</p></div><p class="${s.descP}">${p.desc}</p><div class="${s.cardBtns}">${chave('ligarProduto', p.id, p.ativo, p.nome)}${btn('Editar', { a: 'editarProduto', d: { id: p.id }, tipo: 'claro' })}</div></article>`)}</div>` : vazio('caixa', 'Nenhum produto ainda', 'Toque em Novo produto para colocar o primeiro.')}`, volta);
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
const TIPO = { entrada: 'Entrada', perda: 'Saiu sem vender', loja: 'Venda no balcão', cancelada: 'Venda no balcão', site: 'Venda no site', devolucao: 'Devolução' };
const nBaixo = () => new Set(L.estoqueBaixo().map(({ p }) => p.id)).size;
const ehBaixo = (v) => L.livre(v) <= S.loja.estoqueBaixo;
function linhaEst(p, so = () => true) {
  const res = p.vars.reduce((t, v) => t + v.reservado, 0); const venc = p.vars.reduce((t, v) => t + L.vencidos(v), 0); const d = { pid: p.id };
  const obs = [res && plural(res, 'reservado em pedido', 'reservados em pedidos'), venc && plural(venc, 'vencido', 'vencidos')].filter(Boolean).join(', ');
  return h`<li>${foto(p.fotos[0], { pos: p.pos })}<div><h3>${p.nome}</h3><p class="${s.ops}">${p.vars.filter(so).map((v) => h`<span class="${cx(ehBaixo(v) && s.baixo)}">${v.nome} <b>${L.livre(v) || 'esgotado'}</b></span>`)}</p>${obs ? h`<small>${obs}</small>` : ''}</div>
    <p class="${s.estBtns}">${btn('Repor', { a: 'movimento', d: { ...d, tipo: 'entrada' }, tipo: 'claro', icone: 'mais' })}${btn('Tirar', { a: 'movimento', d: { ...d, tipo: 'perda' }, tipo: 'claro', icone: 'menos', desligado: !L.disponivel(p) })}</p></li>`;
}
export function estoque({ q }) {
  const abas = chips('#/dona/estoque', [['', 'Tudo'], ['baixo', 'Estoque baixo', nBaixo()], ['validade', 'Validade', L.vencendo(30).length], ['historico', 'Histórico']], q.f);
  if (q.f === 'historico') { const [ls, mais] = corta('hist-' + (q.q || ''), S.movimentos.filter((m) => bate(`${m.nome} ${m.varNome}`, q.q))); return tela('estoque', 'Estoque', h`${abas}<p class="${s.nota}">Tudo o que entrou e saiu, do mais novo para o mais antigo.</p>${campoBusca('Escreva o nome do produto', q.q)}<ul class="${s.hist}" aria-label="Histórico do estoque">${ls.map((m) => h`<li><b class="${m.qtd > 0 ? s.verde : s.vermelho}">${m.qtd > 0 ? '+' : ''}${m.qtd}</b><div><b>${m.nome}</b><span>${m.varNome}. ${TIPO[m.tipo]}${m.obs ? `: ${m.obs}` : ''}</span></div><time datetime="${m.em}">${dataHora(m.em)}</time></li>`)}</ul>${mais}`); }
  if (q.f === 'validade') return tela('estoque', 'Estoque', h`${abas}${campoBusca('Escreva o nome do produto', q.q)}${listaValidade(q)}`);
  const acha = (p) => bate(`${p.nome} ${p.vars.map((v) => v.nome).join(' ')}`, q.q); const nada = vazio('estoque', 'Nada por aqui', q.q ? 'Nenhum produto com esse nome.' : 'Nenhum produto com estoque baixo.');
  const busca = campoBusca('Escreva o nome do produto', q.q);
  if (q.f === 'baixo') { const l = S.produtos.filter((p) => p.ativo && p.vars.some(ehBaixo) && acha(p)).sort((a, b) => Math.min(...a.vars.map(L.livre)) - Math.min(...b.vars.map(L.livre))); return tela('estoque', 'Estoque', h`${abas}${busca}${l.length ? h`<ul class="${s.est}">${l.map((p) => linhaEst(p, ehBaixo))}</ul>` : nada}`); }
  const grupos = S.categorias.map((k) => [k, S.produtos.filter((p) => p.cat === k.id && acha(p))]).filter(([, l]) => l.length);
  abrirNoInicio('est');
  const resumo = (l) => { const n = l.filter((p) => p.ativo && p.vars.some(ehBaixo)).length; return h`<span>${plural(l.length, 'produto', 'produtos')}</span>${n ? h`<b class="${s.vermelho}">${n} com estoque baixo</b>` : ''}`; };
  return tela('estoque', 'Estoque', h`${abas}${busca}${grupos.length ? h`<div class="${s.gruposEst}">${grupos.map(([k, l]) => grupoCat('est', k, resumo(l), h`<ul class="${s.est}">${l.map((p) => linhaEst(p))}</ul>`, q.q))}</div>` : nada}`);
}
const PRAZOS = [['', 'Precisa de atenção', (d) => d <= 90], ['venceu', 'Já venceram', (d) => d < 0], ['30', 'Até 30 dias', (d) => d >= 0 && d <= 30], ['90', 'De 31 a 90 dias', (d) => d > 30 && d <= 90], ['sem', 'Sem data', (d) => d === Infinity], ['tudo', 'Todos', () => true]];
const corPrazo = (d) => (d < 0 ? s['v-ruim'] : d <= 30 ? s['v-perto'] : d <= 90 ? s['v-medio'] : '');
const quando = (x) => (x.dias === Infinity ? 'Sem data' : x.dias < 0 ? `Venceu há ${plural(-x.dias, 'dia', 'dias')}` : x.dias === 0 ? 'Vence hoje' : x.dias <= 90 ? `Vence em ${plural(x.dias, 'dia', 'dias')}` : `Vence em ${dia(x.ate)}`);
function listaValidade(q) {
  const acha = L.validades().filter(({ p, v }) => bate(`${p.nome} ${v.nome}`, q.q)); const pz = PRAZOS.find((x) => x[0] === (q.pz || '')) || PRAZOS[0];
  const l = q.q && !pz[0] ? acha : acha.filter((x) => pz[2](x.dias)); // ao buscar, procura em todas as datas
  const item = (x) => { const d = { pid: x.p.id, vid: x.v.id, ate: x.ate }; return h`<li class="${corPrazo(x.dias)}">${foto(x.p.fotos[0], { pos: x.p.pos })}<div><b>${x.p.nome}</b><span>${x.v.nome}, ${plural(x.qtd, 'unidade', 'unidades')}</span><strong>${quando(x)}</strong>${x.dias <= 90 ? h`<span>${dia(x.ate)}</span>` : ''}</div>
    <p>${x.dias < 0 ? btn('Dar baixa', { a: 'baixarLote', d }) : x.dias <= 90 ? btn(x.p.de ? 'Mudar promoção' : 'Fazer promoção', { a: 'promo', d: { id: x.p.id }, tipo: x.p.de ? 'claro' : '' }) : ''}${btn(x.ate ? 'Mudar data' : 'Pôr data', { a: 'mudarValidade', d, tipo: 'claro' })}</p></li>`; };
  const grupos = S.categorias.map((k) => [k, l.filter((x) => x.p.cat === k.id)]).filter(([, x]) => x.length);
  abrirNoInicio('val', grupos.filter(([, x]) => x.some((i) => i.dias < 0)).map(([k]) => k.id)); // no celular, já abre onde algo venceu
  const conta = (x, f) => x.filter((i) => f(i.dias)).length;
  const resumo = (x) => { const v = conta(x, (n) => n < 0); const p = conta(x, (n) => n >= 0 && n <= 30); const o = x.length - v - p; return h`${v ? h`<b class="${s.vermelho}">${plural(v, 'vencido', 'vencidos')}</b>` : ''}${p ? h`<b class="${s.perto}">${plural(p, 'vence', 'vencem')} em até 30 dias</b>` : ''}${o ? h`<span>${v || p ? plural(o, 'outro', 'outros') : plural(o, 'item', 'itens')}</span>` : ''}`; };
  return h`${chips('#/dona/estoque?f=validade', PRAZOS.map(([k, t, f]) => [k, t, conta(acha, f)]), pz[0], 'pz')}
    ${grupos.length ? h`<div class="${s.gruposEst}">${grupos.map(([k, x]) => grupoCat('val', k, resumo(x), h`<ul class="${s.lotes}">${x.map(item)}</ul>`, q.q))}</div><p class="${s.nota}">Na venda, sai primeiro o que vence antes. O que já venceu não pode ser comprado na loja.</p>` : vazio('validade', 'Nada por aqui', q.q ? 'Nenhum item combina com a busca.' : 'Nenhum produto neste prazo.')}`;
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
// tipo: 'entrada' (repor) ou 'perda' (tirar sem vender). A venda no balcão tem tela própria.
const MOTIVOS = ['Quebrou ou vazou', 'Virou amostra', 'Sumiu ou foi roubado', 'Uso próprio ou presente', 'Contagem estava errada'];
acoes.movimento = (el) => {
  const { tipo, pid } = el.dataset; const entrada = tipo === 'entrada'; const p = L.produto(pid);
  const ini = entrada ? [...p.vars].sort((a, b) => L.livre(a) - L.livre(b))[0] : p.vars.find((v) => L.livre(v));
  painel(entrada ? 'Repor estoque' : 'Tirar do estoque', h`<form data-f="movimento" class="${sc.form}"><input type="hidden" name="tipo" value="${tipo}"><div class="${cx(s.qual, c.largo)}">${foto(p.fotos[0], { pos: p.pos })}<p><b>${p.nome}</b>${entrada ? 'Chegou mercadoria nova.' : 'Saiu sem ser vendido.'}</p></div>
    <fieldset class="${cx(s.tipos, c.largo)}"><legend>${p.tipo}</legend>${p.vars.map((v) => h`<label><input type="radio" name="vid" value="${p.id}|${v.id}" ${v === ini ? h`checked` : ''} ${!entrada && !L.livre(v) ? h`disabled` : ''}><span>${v.nome}<small>tem ${L.livre(v)}</small></span></label>`)}</fieldset>
    ${campo('qtd', 'Quantidade', { tipo: 'number', valor: 1, modo: 'numeric', largo: true })}${entrada ? campo('validade', 'Validade', { tipo: 'date', opcional: true, largo: true, dica: 'Está na embalagem. Deixe vazio se o produto não vence.' }) : campo('motivo', 'O que aconteceu?', { opcoes: MOTIVOS.map((m) => [m, m]), largo: true })}
    ${campo('obs', 'Observação', { opcional: true, largo: true, max: 60 })}${btn(entrada ? 'Repor' : 'Tirar do estoque', { submit: true })}${entrada ? '' : h`<p class="${cx(c.largo, s.sub)}">Venceu? Dê baixa em <a href="#/dona/estoque?f=validade">Validade</a>.</p>`}</form>`);
};
formularios.movimento = (d) => { const [pid, vid] = (d.vid || '').split('|'); L.movimentar(pid, vid, d.tipo, d.qtd, [d.motivo, d.obs?.trim()].filter(Boolean).join('. '), d.validade); fecharPainel(); nav.atualizar(); toast(d.tipo === 'entrada' ? 'Estoque reposto' : 'Saiu do estoque'); };

/* ---------- Vendas no balcão ---------- */
let sacola = []; // o que está sendo vendido agora: [{ pid, vid, qtd }]
const linhasVenda = () => sacola.map((i) => ({ ...i, ...L.acharVar(i.pid, i.vid) })).filter((i) => i.v);
const itensTxt = (x) => x.itens.map((m) => `${-m.qtd}x ${m.nome}${m.varNome === 'Único' ? '' : `, ${m.varNome}`}`).join('. ');
const sacolaHtml = () => linhasVenda().map(({ p, v, qtd }) => {
  const b = (n, i, rot, k, fim) => h`<button type="button" data-a="qtdVenda" data-vid="${v.id}" data-n="${n}" data-k="${k}-${v.id}" aria-label="${rot} ${p.nome}, ${v.nome}" ${fim ? h`disabled` : ''}>${ico(i)}</button>`;
  return h`<li>${foto(p.fotos[0], { pos: p.pos })}<div><b>${p.nome}</b><span>${v.nome}</span><strong>${reais(p.preco * qtd)}</strong></div><div class="${c.qtd}">${qtd === 1 ? b(0, 'lixo', 'Tirar', 'vmenos') : b(qtd - 1, 'menos', 'Diminuir', 'vmenos')}<output aria-label="Quantidade">${qtd}</output>${b(qtd + 1, 'mais', 'Aumentar', 'vmais', qtd >= L.livre(v))}</div></li>`;
});
// Total e troco mudam enquanto ela digita, sem redesenhar o formulário
export function contaVenda(f) {
  const bruto = linhasVenda().reduce((t, i) => t + i.p.preco * i.qtd, 0); let desc = 0;
  try { desc = L.lerDesconto(f.elements.desconto.value, bruto); } catch { /* o aviso aparece ao registrar */ }
  const conta = L.contaDe(f.elements.cliente.value); const troca = L.trocaPossivel(bruto - desc, conta); const caixaP = $('[data-pontos]', f); const usa = !!troca.pontos && !!$('input', caixaP)?.checked;
  const foco = caixaP.contains(document.activeElement);
  const dizP = !S.loja.fielAtivo || !f.elements.cliente.value ? '' : !conta ? 'Ela não tem conta no site, então não junta pontos.' : troca.pontos ? marcar('usarPontos', `Usar ${pts(troca.pontos)} e tirar ${reais(troca.valor)}`, usa) : `Ela tem ${pts(L.saldoPontos(conta))}. ${bruto && L.saldoPontos(conta) >= S.loja.fielPontos ? 'A compra é pequena demais para trocar.' : `A cada ${pts(S.loja.fielPontos)}, ganha ${reais(S.loja.fielValor)}.`}`;
  caixaP.innerHTML = h`${dizP}${conta ? lembrete(conta.id) : ''}`;
  if (foco) $('input', caixaP)?.focus({ preventScroll: true });
  const resgate = usa ? troca.valor : 0; const total = bruto - desc - resgate; const veio = L.paraCentavos(f.elements.recebido.value); const falta = total - veio;
  $('[data-conta]', f).innerHTML = bruto ? h`<dl class="${c.contas}">${desc || resgate ? h`<div><dt>Produtos</dt><dd>${reais(bruto)}</dd></div>` : ''}${desc ? h`<div class="${c.bom}"><dt>Desconto</dt><dd>- ${reais(desc)}</dd></div>` : ''}${resgate ? h`<div class="${c.bom}"><dt>Pontos trocados</dt><dd>- ${reais(resgate)}</dd></div>` : ''}<div class="${c.total}"><dt>Total</dt><dd>${reais(total)}</dd></div></dl>` : '';
  $('[data-troco]', f).innerHTML = bruto && veio > 0 ? h`<span>${falta > 0 ? 'Ainda faltam' : 'Troco'}</span><b>${reais(Math.abs(falta))}</b>` : '';
  return { total, falta: veio > 0 && falta > 0 ? falta : 0 };
}
function mudouSacola(f) { $('[data-sacola]', f).innerHTML = sacolaHtml().join(''); contaVenda(f); }
acoes.qtdVenda = (el) => {
  const f = el.form; const { vid, k } = el.dataset; const n = +el.dataset.n; const i = sacola.find((x) => x.vid === vid); if (!i) return;
  if (n > 0) i.qtd = n; else sacola = sacola.filter((x) => x !== i);
  mudouSacola(f); const b = $(`[data-k="${CSS.escape(k)}"]`, f); (b && !b.disabled ? b : b?.parentElement.querySelector('button:not([disabled])') || $('#f-vid', f))?.focus({ preventScroll: true });
};
// Tocar em um produto já coloca na venda e deixa a busca pronta para o próximo
const achouPadrao = acoes.achou;
acoes.achou = (el) => {
  achouPadrao(el); const f = el.closest('form'); if (f?.dataset.f !== 'balcao') return;
  if (!el.closest('#l-vid')) return void contaVenda(f); // escolheu a cliente: mostra os pontos dela
  const [pid, vid] = el.dataset.v.split('|'); const i = sacola.find((x) => x.vid === vid); const busca = $('#f-vid', f);
  busca.value = ''; f.elements.vid.value = ''; if (matchMedia('(pointer: coarse)').matches) busca.blur(); // fecha o teclado do celular
  const { p, v } = L.acharVar(pid, vid);
  if (i && i.qtd >= L.livre(v)) return toast(`Só há ${L.livre(v)} de ${p.nome}, ${v.nome}`, { ruim: true });
  if (i) i.qtd++; else sacola.push({ pid, vid, qtd: 1 });
  mudouSacola(f);
};
export function balcao() {
  const h0 = new Date(); h0.setHours(0, 0, 0, 0);
  const deHoje = L.vendasBalcao().filter((x) => new Date(x.em) >= h0); const [ls, mais] = corta('balcao', deHoje, 4);
  const lista = h`<ul class="${s.vendas}">${ls.map((x) => h`<li><div><div><b>${x.quem || 'Venda no balcão'}</b><span>${itensTxt(x)}</span>${x.obs ? h`<span>${x.obs}</span>` : ''}<small>${dataHora(x.em)}</small></div><p><b>${reais(x.total)}</b><span>${L.formaTxt(x.pag, x.parcelas)}</span>${x.desc ? h`<small>${reais(x.desc)} de desconto</small>` : ''}${x.fiel ? h`<small>${reais(x.fiel)} em pontos</small>` : ''}<button type="button" class="${c.link}" data-a="cancelarVenda" data-id="${x.id}">Cancelar</button></p></div></li>`)}</ul>`;
  const ops = S.produtos.flatMap((p) => p.vars.filter((v) => L.livre(v)).map((v) => ({ v: `${p.id}|${v.id}`, t: `${p.nome}, ${v.nome}`, sub: `${reais(p.preco)}, tem ${L.livre(v)}`, foto: p.fotos[0], pos: p.pos }))).sort((a, b) => a.t.localeCompare(b.t));
  const quem = L.clientes().map((k) => ({ v: k.chave, t: k.nome, sub: k.tel || CANAIS[k.canal] })).sort((a, b) => a.t.localeCompare(b.t));
  return tela('balcao', 'Venda no balcão', h`<div class="${s.balcao}"><section class="${c.caixa}"><h2>Registrar venda</h2><p class="${s.sub}">Coloque tudo que a cliente está levando. O estoque baixa sozinho.</p>
    ${ops.length ? h`<form data-f="balcao" class="${sc.form}">${campoItem('vid', 'Adicionar produto', ops)}<ul class="${cx(s.sacola, c.largo)}" data-sacola aria-label="Produtos desta venda">${sacolaHtml()}</ul>
      <fieldset class="${cx(s.tipos, s.pagou, c.largo)}"><legend>Como a cliente pagou?</legend>${[['pix', 'Pix'], ['dinheiro', 'Dinheiro'], ['debito', 'Débito'], ['credito', 'Crédito']].map(([k, t]) => h`<label><input type="radio" name="pag" value="${k}"><span>${t}</span></label>`)}<p class="${c.erro}" data-erro="pag" role="status"></p></fieldset>
      <div class="${cx(s.soCredito, c.largo)}">${campo('parcelas', 'Parcelou?', { opcoes: [[1, 'Não, à vista'], ...Array.from({ length: 11 }, (_, k) => [k + 2, `Sim, em ${k + 2}x`])] })}</div>
      <div class="${cx(s.soDinheiro, c.largo)}">${campo('recebido', 'Quanto ela deu?', { opcional: true, modo: 'decimal' })}<p class="${s.troco}" data-troco role="status"></p></div>
      ${campo('desconto', 'Desconto em R$', { opcional: true, modo: 'decimal' })}${campo('obs', 'Observação', { opcional: true, max: 60 })}${campoItem('cliente', 'Cliente', quem, '', { opcional: true })}<div class="${cx(s.pontosV, c.largo)}" data-pontos></div><div class="${c.largo}" data-conta></div>${btn('Registrar venda', { submit: true })}</form>` : h`<p>Nenhum produto com estoque livre.</p>`}</section>
    <div><section class="${s.principal}"><h2>No balcão hoje</h2><b>${reais(soma(deHoje, 'total'))}</b><p>${deHoje.length ? `${plural(deHoje.length, 'venda', 'vendas')}, ${plural(soma(deHoje, 'qtd'), 'produto', 'produtos')}` : 'Nenhuma venda registrada ainda'}</p></section>
    ${deHoje.length ? h`<section><h2>Hoje</h2>${lista}${mais}</section>` : ''}<p class="${s.nota}">As vendas de outros dias ficam em <a href="#/dona/numeros?v=vendas&o=balcao">Números, Vendas e pagamentos</a>.</p></div></div>`, { junta: true, sempre: () => { const f = $('[data-f=balcao]'); if (f) contaVenda(f); } });
}
formularios.balcao = (d, f) => {
  if ($('#f-vid', f).value.trim()) throw new L.ErroCampo('vid', 'Toque no produto da lista para colocar na venda, ou apague o que escreveu.');
  if (!d.cliente && $('#f-cliente', f).value.trim()) throw new L.ErroCampo('cliente', 'Toque em um nome da lista ou deixe vazio. Cliente nova se cadastra em Clientes.');
  const { falta } = contaVenda(f); if (d.pag === 'dinheiro' && falta) throw new L.ErroCampo('recebido', `Ainda faltam ${reais(falta)}.`);
  const x = L.registrarVenda({ ...d, itens: linhasVenda() }); sacola = []; nav.atualizar();
  toast(`Venda de ${reais(x.total)} registrada${x.pontos ? `. ${x.quem} ganhou ${plural(x.pontos, 'ponto', 'pontos')}` : ''}`, { acao: { a: 'desfazerVenda', cod: x.id, rotulo: 'Desfazer' } });
};
const tiraVenda = (id) => { L.cancelarVenda(id); nav.atualizar(); toast('Venda cancelada. Os produtos voltaram ao estoque.'); };
acoes.desfazerVenda = (el) => tiraVenda(el.dataset.cod);
acoes.cancelarVenda = async (el) => {
  const x = L.vendasBalcao().find((y) => y.id === el.dataset.id); if (!x) return;
  if (await confirmar('Cancelar esta venda?', `${itensTxt(x)}. Total de ${reais(x.total)}. Os produtos voltam ao estoque e a venda sai dos Números.`, 'Cancelar venda', { perigo: true })) tiraVenda(x.id);
};

/* ---------- Reels ---------- */
export const reels = () => tela('reels', 'Reels', h`<div class="${s.barra}"><p class="${s.sub2}">Vídeos curtos que aparecem no início da loja, com o botão de comprar.</p>${btn('Novo reel', { a: 'editarReel', icone: 'mais' })}</div>
  ${S.reels.length ? h`<div class="${s.reels}">${S.reels.map((r) => { const p = L.produto(r.pid); return h`<article class="${cx(s.cardReel, !r.ativo && s.apagado)}">${capaReel(r)}<div><h2>${p.nome}</h2><p>${r.texto}</p><small>${r.local ? 'Vídeo enviado por você' : r.video ? 'Vídeo de exemplo' : 'Foto em movimento'}</small></div><div class="${s.cardBtns}">${chave('ligarReel', r.id, r.ativo, `Reel de ${p.nome}`)}<span>${btn('Editar', { a: 'editarReel', d: { id: r.id }, tipo: 'claro' })}<button type="button" class="${c.redondo}" data-a="excluirReel" data-id="${r.id}" aria-label="Excluir reel de ${p.nome}">${ico('lixo')}</button></span></div></article>`; })}</div>` : vazio('video', 'Nenhum reel ainda', 'Grave um vídeo curto mostrando um produto e coloque aqui.')}
  <p class="${s.nota}">Nesta demonstração, o vídeo que você envia fica guardado só neste navegador.</p>`);
acoes.ligarReel = (el) => { const r = L.ligarReel(el.dataset.id); nav.atualizar(); toast(r.ativo ? 'Reel de volta à loja' : 'Reel escondido'); };
acoes.excluirReel = async (el) => { if (!(await confirmar('Excluir este reel?', 'O produto continua na loja. Só o vídeo sai.', 'Excluir', { perigo: true }))) return; const r = L.excluirReel(el.dataset.id); if (r.local) await apagarVideo(r.id).catch(() => {}); nav.atualizar(); toast('Reel excluído'); };
let videoNovo = null;
acoes.editarReel = (el) => {
  const r = L.reel(el.dataset.id); videoNovo = null;
  painel(r ? 'Editar reel' : 'Novo reel', h`<form data-f="reel" class="${sc.form}"><input type="hidden" name="id" value="${r?.id || ''}">${campoItem('pid', 'Produto que aparece', S.produtos.map((p) => ({ v: p.id, t: p.nome, sub: reais(p.preco), foto: p.fotos[0], pos: p.pos })).sort((a, b) => a.t.localeCompare(b.t)), r?.pid || '')}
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
  if (!d.pid) throw new L.ErroCampo('pid', 'Escreva o nome e toque no produto.');
  const novo = videoNovo; const id = d.id || L.novoId();
  if (novo) try { await guardarVideo(id, novo.arq); } catch { throw new L.ErroCampo('video', 'O navegador não deixou guardar o vídeo. Tente um menor.'); }
  L.salvarReel({ ...d, id, capa: novo?.capa }, d.id); videoNovo = null; fecharPainel(); nav.atualizar(); toast('Reel salvo. Já está na loja.');
};

/* ---------- Clientes ---------- */
const CANAIS = { site: 'Site', whats: 'WhatsApp', pessoal: 'Na loja' };
const seloCanal = (k) => h`<em class="${cx(s.onde, k === 'whats' && s.noWhats, k === 'pessoal' && s.noBalcao)}">${CANAIS[k]}</em>`;
const abasC = (v) => h`<nav class="${s.chips}" aria-label="O que ver">${[['', 'Clientes'], ['visitas', 'Visitas ao site']].map(([k, t]) => h`<a href="#/dona/clientes${k ? `?v=${k}` : ''}" data-troca ${v === k ? h`aria-current="true"` : ''}>${t}</a>`)}</nav>`;
const nCompras = (k) => k.pedidos.length + k.balcao.length;
export function clientes({ q }) {
  if (q.v === 'visitas') return visitas(q);
  const todos = L.clientes(); const canal = CANAIS[q.f] ? q.f : '';
  const achou = todos.filter((k) => (!canal || k.canal === canal) && bate(`${k.nome} ${k.email} ${k.tel} ${k.obs}`, q.q)); const [cs, mais] = corta(`cli-${canal}-${q.q || ''}`, achou, 12);
  return tela('clientes', 'Clientes', h`<div class="${s.filtros}">${chips('#/dona/clientes', [['', 'Todos', todos.length], ...Object.entries(CANAIS).map(([k, t]) => [k, t, todos.filter((x) => x.canal === k).length])], canal)}</div>
    <div class="${s.buscaMais}">${campoBusca('Buscar cliente', q.q)}${btn('Adicionar cliente', { a: 'editarCliente', icone: 'mais' })}</div>
    <p class="${s.nota}">Aqui fica quem criou conta no site, quem comprou sem conta e quem você cadastrou.</p>
    ${cs.length ? h`<div class="${s.cards}">${cs.map((k) => h`<article class="${cx(s.card, s.cardCli, c['cor-' + ['roxo', 'rosa', 'azul', 'lilas', 'marinho'][k.nome.charCodeAt(0) % 5]])}"><i aria-hidden="true">${k.nome[0].toUpperCase()}</i><div><h2>${k.nome}</h2><p>${k.tel || 'Sem telefone'}</p><p>${seloCanal(k.canal)}${nCompras(k) ? `${plural(nCompras(k), 'compra', 'compras')}, ${reais(k.gasto)}` : 'Ainda não comprou'}</p></div><div class="${s.cardBtns}">${btn('Ver cliente', { a: 'verCliente', d: { chave: k.chave }, tipo: 'claro' })}${btn('Editar', { a: 'editarCliente', d: { chave: k.chave }, tipo: 'claro', icone: 'lapis' })}</div></article>`)}</div>${mais}` : vazio('gente', 'Ninguém encontrado', 'Tente outro nome ou adicione a cliente.')}`, { lado: abasC('') });
}
const cliente = (chave) => L.clientes().find((x) => x.chave === chave);
const vistosTxt = (l) => l.map((x) => `${x.p.nome} (${x.n}x)`).join(', ');
acoes.verCliente = (el) => {
  const k = cliente(el.dataset.chave); const v = L.visitasDe(k.chave);
  painel(k.nome, h`<p>${seloCanal(k.canal)}${k.conta ? 'Tem conta no site' : k.manual ? 'Cadastrada por você' : 'Comprou no site sem conta'}</p><p>${k.tel || 'Sem telefone'}${k.email ? h`<br>${k.email}` : ''}</p>${k.obs ? h`<p class="${s.obsCli}">${k.obs}</p>` : ''}
    ${k.conta && S.loja.fielAtivo ? h`<p><b>${plural(k.pontos, 'ponto', 'pontos')}</b> no plano fidelidade${L.valePontos(k.pontos) ? `, que valem ${reais(L.valePontos(k.pontos))}` : ''}${L.contaDe(k.chave)?.niver ? h`<br>Aniversário em ${MESES[L.contaDe(k.chave).niver - 1].toLowerCase()}` : ''}</p>` : ''}
    ${v.visitas ? h`<h3>No site, em 30 dias</h3><p>${plural(v.visitas, 'visita', 'visitas')}, a última em ${data(v.ultima)}.${v.cats.length ? ` Olha mais ${v.cats[0].c.nome}.` : ''}${v.produtos.length ? h`<br>Mais vistos: ${vistosTxt(v.produtos.slice(0, 3))}.` : ''}</p>` : ''}
    <h3>Compras</h3>${nCompras(k) ? h`<p>${reais(k.gasto)} no total</p><ul class="${s.fila}">${k.pedidos.map((p) => h`<li><a href="#/dona/pedido/${p.cod}"><b>${p.cod}</b><span>${data(p.em)}, ${reais(L.totais(p).total)}</span></a>${etiqueta(p)}</li>`)}${k.balcao.map((x) => h`<li><div><b>${itensTxt(x)}</b><span>${data(x.em)}, ${reais(x.total)}</span></div>${selo('balcao')}</li>`)}</ul>` : h`<p>Ainda não comprou.</p>`}
    ${btn('Editar cliente', { a: 'editarCliente', d: { chave: k.chave }, tipo: 'claro', icone: 'lapis' })}`);
};
acoes.editarCliente = (el) => {
  const k = cliente(el.dataset.chave); const doSite = k && !k.manual;
  painel(k ? 'Editar cliente' : 'Nova cliente', h`<form data-f="cliente" class="${sc.form}"><input type="hidden" name="chave" value="${k?.chave || ''}">${campo('nome', 'Nome', { valor: k?.nome, largo: true, max: 60 })}
    <fieldset class="${cx(s.tipos, c.largo)}"><legend>Ela compra mais por onde?</legend>${[['whats', 'WhatsApp'], ['pessoal', 'Na loja'], ['site', 'Site']].map(([v, t]) => h`<label><input type="radio" name="canal" value="${v}" ${v === (k?.canal || 'whats') ? h`checked` : ''}><span>${t}</span></label>`)}</fieldset>
    ${campo('tel', 'Telefone', { valor: k?.tel, tipo: 'tel', modo: 'tel', d: 'tel', opcional: true })}${doSite ? h`<p class="${s.emailCli}"><b>${k.email}</b><small>É o e-mail dela no site, não muda aqui.</small></p>` : campo('email', 'E-mail', { valor: k?.email, tipo: 'email', opcional: true })}
    ${k?.conta && S.loja.fielAtivo && S.loja.fielNiver ? campoNiver(L.contaDe(k.chave)?.niver, 'Para os pontos em dobro do plano fidelidade.') : ''}${campo('obs', 'Anotações', { valor: k?.obs, linhas: 2, opcional: true, largo: true, max: 200, dica: 'Por exemplo: prefere tons rosados, aniversário em maio.' })}${btn('Salvar cliente', { submit: true })}</form>${k?.manual ? btn('Excluir cliente', { a: 'excluirCliente', d: { chave: k.chave }, tipo: 'perigoClaro' }) : ''}`);
};
formularios.cliente = (d) => { const chave = L.salvarCliente(d, d.chave); fecharPainel(); nav.atualizar(); if (!d.chave) acoes.verCliente({ dataset: { chave } }); toast(d.chave ? 'Cliente atualizada' : 'Cliente adicionada'); };
acoes.excluirCliente = async (el) => {
  const k = cliente(el.dataset.chave);
  if (!(await confirmar(`Excluir ${k.nome}?`, 'As vendas dela continuam nos Números, mas sem o nome.', 'Excluir', { perigo: true }))) return;
  L.excluirCliente(k.chave); nav.atualizar(); toast('Cliente excluída');
};
/* Visitas ao site */
function visitas(q) {
  const r = L.relatorioVisitas(periodo(q)); const bloco = (t, v, sub) => h`<div><span>${t}</span><b>${v}</b><small>${sub}</small></div>`;
  const caixa = (t, sub, dentro) => h`<section class="${c.caixa}"><h2>${t}</h2><p class="${s.sub}">${sub}</p>${dentro}</section>`; const nada = h`<p>Nada no período.</p>`;
  return tela('clientes', 'Clientes', h`${chips('#/dona/clientes?v=visitas', [['1', 'Hoje'], ['7', '7 dias'], ['30', '30 dias']], String(periodo(q)), 'd')}
    <div class="${cx(s.formas, s.formas4)}">${bloco('Pessoas no site', r.pessoas, plural(r.visitas, 'visita', 'visitas'))}${bloco('Olharam algum produto', `${r.visitas ? Math.round((r.olharam / r.visitas) * 100) : 0}%`, `${r.olharam} de ${plural(r.visitas, 'visita', 'visitas')}`)}${bloco('Produtos por visita', (r.olharam ? r.vistos / r.olharam : 0).toFixed(1).replace('.', ','), 'entre quem olhou algum')}${bloco('Pedidos pagos no site', r.vendas, r.visitas ? `cerca de ${Math.round((r.vendas / r.visitas) * 100)} a cada 100 visitas` : 'nenhuma visita')}</div>
    <p class="${s.nota}">Visitas de exemplo, somadas ao que for visto neste navegador. ${r.alerta ? h`<b>${r.alerta.p.nome}</b> chama atenção: foi visto ${r.alerta.n} vezes e vendeu ${r.alerta.vendeu} no site. Vale conferir preço e fotos.` : ''}</p>
    <div class="${s.colunas} ${s.semLargo} ${s.solto}">
      ${caixa('Produtos mais vistos', 'Em quantas visitas cada um foi aberto.', r.produtos.length ? G.ranking(r.produtos.slice(0, 6).map((x) => ({ p: x.p, v: x.n, txt: `${x.n} vezes`, sub: x.vendeu ? `Vendeu ${x.vendeu} no site` : 'Não vendeu no site' }))) : nada)}
      <div class="${sc.detLado}">${caixa('Tipo de produto que mais olham', 'Produtos abertos, por categoria.', r.cats.length ? G.deitadas(r.cats.map((x) => ({ nome: x.c.nome, v: x.n, txt: plural(x.n, 'vez', 'vezes') }))) : nada)}
      ${caixa('Clientes que mais visitam', 'Só quem entrou na conta. Quem não entrou conta como visita sem nome.', r.clientes.length ? h`<ul class="${s.fila}">${r.clientes.slice(0, 5).map((x) => h`<li><div><b>${x.k.nome}</b><span>${plural(x.visitas, 'visita', 'visitas')}${x.cat ? `, olha mais ${x.cat.nome}` : ''}</span></div>${btn('Ver', { a: 'verCliente', d: { chave: x.k.chave }, tipo: 'claro' })}</li>`)}</ul>` : nada)}</div></div>`, { lado: abasC('visitas') });
}

/* ---------- Dados da loja ---------- */
export const dadosLoja = () => { const l = S.loja; return tela('loja', 'Dados da loja', h`<form data-f="loja" class="${cx(sc.form, c.caixa, s.formLoja)}">${campo('nome', 'Nome da loja', { valor: l.nome, largo: true, max: 40 })}${campo('tel', 'Telefone', { valor: l.tel, tipo: 'tel', d: 'tel' })}${campo('instagram', 'Instagram', { valor: l.instagram })}${campo('endereco', 'Endereço', { valor: l.endereco, largo: true })}${campo('cidade', 'Cidade', { valor: l.cidade, largo: true })}${campo('horario', 'Horário', { valor: l.horario, linhas: 2, largo: true })}${campo('aviso', 'Aviso no topo do site', { valor: l.aviso, largo: true, opcional: true, max: 80 })}
  ${campo('estoqueBaixo', 'Avisar quando restar', { valor: l.estoqueBaixo, tipo: 'number', dica: 'Quantidade que conta como estoque baixo.', largo: true })}${btn('Salvar', { submit: true })}</form><p class="${s.nota}">Os fretes e o desconto do Pix ficam em <a href="#/dona/frete">Frete e Pix</a>. O cupom fica em <a href="#/dona/promocoes">Promoções</a>.</p><section class="${cx(c.caixa, s.formLoja)}"><h2>Demonstração</h2><p class="${s.sub}">Apaga o que foi feito neste navegador e volta tudo ao começo.</p>${btn('Reiniciar demonstração', { a: 'reiniciar', tipo: 'perigoClaro' })}</section>`); };
formularios.loja = (d) => { L.salvarLoja(d); nav.atualizar(); toast('Dados salvos. A loja já mudou.'); };
acoes.maisDona = () => painel('Mais', h`<div class="${sc.linhas}">${[['#/dona/balcao', 'loja', 'Venda no balcão', 'rosa'], ['#/dona/promocoes', 'etiqueta', 'Promoções', 'lilas'], ['#/dona/fidelidade', 'presente', 'Plano fidelidade', 'rosa'], ['#/dona/frete', 'caminhao', 'Frete e Pix', 'azul'], ['#/dona/numeros', 'numeros', 'Números', 'azul'], ['#/dona/reels', 'video', 'Reels', 'roxo'], ['#/dona/clientes', 'gente', 'Clientes', 'roxo'], ['#/dona/loja', 'loja', 'Dados da loja', 'marinho']].map(([u, i, t, k]) => h`<a class="${cx(sc.linha, c['cor-' + k])}" href="${u}"><i>${ico(i)}</i><span><b>${t}</b></span>${ico('ir')}</a>`)}</div>${btn('Sair do painel', { a: 'sairDona', tipo: 'claro', icone: 'sair' })}`);
