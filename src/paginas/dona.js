import { h, ico, c, cx, btn, reais, campoReais, data, dataHora, campo, marcar, contas, miniItem, enderecoTxt, etiqueta, linhaTempo, vazio, foto, acoes, formularios, nav, toast, confirmar, painel, fecharPainel, plural, corCat, $, $$ } from '../ui.js';
import * as L from '../loja.js';
import { FAMILIAS } from '../dados.js';
import { caixaDemo, avisoSenha } from './conta.js';
import sc from '../estilos/conta.module.css';
import s from '../estilos/dona.module.css';
const { S } = L;

/* ---------- Login próprio ---------- */
export const login = () => ({ titulo: 'Painel da dona', layout: 'login', html: h`<div class="${sc.estreito}"><img class="${sc.logo}" src="./logo.png" alt="" width="88" height="88"><h1>Painel da dona</h1><p>Só para quem cuida da loja.</p>${caixaDemo('dona')}
  <form data-f="entrarDona" class="${sc.form}">${campo('email', 'E-mail', { tipo: 'email', auto: 'username', largo: true })}${campo('senha', 'Senha', { tipo: 'password', auto: 'current-password', largo: true })}${avisoSenha()}${btn('Entrar no painel', { submit: true })}</form><p class="${sc.troca}"><a href="#/">Voltar para a loja</a></p></div>` });
formularios.entrarDona = (d) => { L.entrar(d.email, d.senha, 'ADMIN'); nav.atualizar(true); toast('Painel aberto'); };
acoes.sairDona = () => { L.sairDona(); nav.ir('#/dona'); nav.atualizar(true); };
const tela = (aba, titulo, html, extra) => ({ titulo, layout: 'dona', aba, html: h`<h1 class="${s.h1}">${titulo}</h1>${html}`, ...extra });

/* ---------- Início ---------- */
const PROX = (p) => ({ pago: 'Começar a separar', separando: 'Já embalei', pronto: L.ehRetirada(p) ? 'Cliente retirou' : 'Colar rastreio e enviar', enviado: 'Marcar como entregue' })[p.status];
export function inicio() {
  const v = L.vendasPorDia(14); const hoje = v.at(-1);
  const separar = S.pedidos.filter((p) => ['pago', 'separando'].includes(p.status));
  const enviar = S.pedidos.filter((p) => p.status === 'pronto'); const baixo = L.estoqueBaixo();
  const h0 = new Date(); h0.setHours(0, 0, 0, 0);
  const balcao = S.movimentos.filter((m) => m.tipo === 'loja' && new Date(m.em) >= h0).reduce((t, m) => t + (m.valor || 0), 0);
  const semana = v.slice(-7).reduce((t, d) => t + d.total, 0);
  return tela('inicio', 'Hoje na loja', h`
    <div class="${s.numeros}">
      <section class="${s.principal}"><h2>Vendas do site hoje</h2><b>${reais(hoje.total)}</b><span>${plural(hoje.qtd, 'pedido pago', 'pedidos pagos')}${balcao ? `, mais ${reais(balcao)} no balcão` : ''}</span></section>
      <a href="#/dona/pedidos?f=separar" class="${c['cor-roxo']}"><i>${ico('caixa')}</i><b>${separar.length}</b><span>para separar</span></a>
      <a href="#/dona/pedidos?f=pronto" class="${c['cor-azul']}"><i>${ico('caminhao')}</i><b>${enviar.length}</b><span>para enviar ou entregar</span></a>
      <a href="#/dona/estoque?f=baixo" class="${c['cor-rosa']}"><i>${ico('alerta')}</i><b>${baixo.length}</b><span>com estoque baixo</span></a>
    </div>
    <div class="${s.rapidas}">${btn('Novo produto', { a: 'editarProduto', tipo: 'claro', icone: 'mais' })}${btn('Venda no balcão', { a: 'movimento', d: { tipo: 'loja' }, tipo: 'claro', icone: 'loja' })}${btn('Entrada de estoque', { a: 'movimento', d: { tipo: 'entrada' }, tipo: 'claro', icone: 'estoque' })}</div>
    <div class="${s.colunas}">
      <section class="${c.caixa}"><h2>Vendas do site nos últimos 14 dias</h2><p class="${s.sub}">${reais(semana)} nos últimos 7 dias. Inclui pedidos de exemplo.</p>${grafico(v)}</section>
      <section class="${c.caixa}"><div class="${s.topoCaixa}"><h2>Separar agora</h2><a href="#/dona/pedidos?f=separar">Ver todos</a></div>${separar.length ? h`<ul class="${s.fila}">${separar.slice(0, 4).map((p) => h`<li><a href="#/dona/pedido/${p.cod}"><b>${p.cliente.nome}</b><span>${p.cod}, ${plural(p.itens.reduce((t, i) => t + i.qtd, 0), 'item', 'itens')}</span></a>${btn(PROX(p), { a: 'avancar', d: { cod: p.cod }, tipo: 'claro' })}</li>`)}</ul>` : h`<p>Nada para separar. Aproveite o café.</p>`}</section>
      <section class="${c.caixa}"><div class="${s.topoCaixa}"><h2>Estoque baixo</h2><a href="#/dona/estoque?f=baixo">Ver todos</a></div>${baixo.length ? h`<ul class="${s.fila}">${baixo.slice(0, 5).map(({ p, v: o }) => h`<li><a href="#/dona/estoque?q=${encodeURIComponent(p.nome)}"><b>${p.nome}</b><span>${o.nome}: ${L.livre(o) ? `${plural(L.livre(o), 'restante', 'restantes')}` : 'esgotado'}</span></a>${btn('Repor', { a: 'movimento', d: { tipo: 'entrada', pid: p.id, vid: o.id }, tipo: 'claro' })}</li>`)}</ul>` : h`<p>Tudo abastecido.</p>`}</section>
    </div>`);
}
function grafico(v) {
  const max = Math.max(...v.map((d) => d.total), 100);
  const bruto = max / 100 / 3; const pot = 10 ** Math.floor(Math.log10(bruto)); const passo = [1, 2, 2.5, 5, 10].map((x) => x * pot).find((x) => x >= bruto) * 100;
  const teto = passo * 3; const pct = (x) => (x / teto) * 100;
  const pico = v.reduce((m, d, i) => (d.total > v[m].total ? i : m), 0);
  return h`<div class="${s.graf}" role="group" aria-label="Gráfico de vendas por dia. A tabela abaixo tem os mesmos valores.">
    <div class="${s.eixo}" aria-hidden="true">${[3, 2, 1, 0].map((k) => h`<span>${Math.round(k * passo / 100).toLocaleString('pt-BR')}</span>`)}</div>
    <div class="${s.barras}">${v.map((d, i) => h`<button type="button" class="${cx(i === 13 && s.hoje, i < 3 && s.dicaEsq, i > 10 && s.dicaDir)}" aria-label="${data(d.dia)}: ${reais(d.total)}, ${plural(d.qtd, 'pedido', 'pedidos')}"><i style="height:${pct(d.total).toFixed(1)}%"></i>${i === pico && d.total ? h`<em style="bottom:${pct(d.total).toFixed(1)}%">${Math.round(d.total / 100)}</em>` : ''}<span class="${s.dica}"><b>${reais(d.total)}</b>${data(d.dia)}, ${plural(d.qtd, 'pedido', 'pedidos')}</span></button>`)}</div>
    <div class="${s.dias}" aria-hidden="true">${v.map((d, i) => h`<span>${i === 13 ? 'hoje' : d.dia.getDate()}</span>`)}</div></div>
    <details class="${s.tabela}"><summary>Ver em tabela</summary><table><thead><tr><th scope="col">Dia</th><th scope="col">Pedidos</th><th scope="col">Vendas</th></tr></thead><tbody>${[...v].reverse().map((d) => h`<tr><td>${data(d.dia)}</td><td>${d.qtd}</td><td>${reais(d.total)}</td></tr>`)}</tbody></table></details>`;
}

/* ---------- Pedidos ---------- */
const FILTROS = [['', 'Todos', () => true], ['aguardando', 'Aguardando pagamento', (p) => p.status === 'aguardando'], ['separar', 'Para separar', (p) => ['pago', 'separando'].includes(p.status)], ['pronto', 'Prontos', (p) => p.status === 'pronto'], ['enviado', 'Enviados', (p) => p.status === 'enviado'], ['entregue', 'Entregues', (p) => p.status === 'entregue'], ['cancelado', 'Cancelados', (p) => p.status === 'cancelado']];
const chips = (base, ops, atual) => h`<nav class="${s.chips}" aria-label="Filtros">${ops.map(([k, t, n]) => h`<a href="${base}${k ? `?f=${k}` : ''}" data-troca ${(atual || '') === k ? h`aria-current="true"` : ''}>${t}${n != null ? h` <span>${n}</span>` : ''}</a>`)}</nav>`;
const campoBusca = (rotulo, q) => h`<label class="${s.busca}">${ico('busca')}<span class="so-leitor">${rotulo}</span><input type="search" data-busca-dona data-k="busca-dona" placeholder="${rotulo}" value="${q || ''}"></label>`;
const bate = (t, q) => L.semAcento(q || '').split(/\s+/).every((x) => L.semAcento(t).includes(x));
export function pedidos({ q }) {
  const f = FILTROS.find((x) => x[0] === (q.f || '')) || FILTROS[0];
  const ps = S.pedidos.filter(f[2]).filter((p) => bate(`${p.cod} ${p.cliente.nome} ${p.cliente.email}`, q.q));
  return tela('pedidos', 'Pedidos', h`${chips('#/dona/pedidos', FILTROS.map(([k, t, fn]) => [k, t, S.pedidos.filter(fn).length]), q.f)}${campoBusca('Buscar por nome ou código', q.q)}
    ${ps.length ? h`<div class="${s.tab} ${s.tabPed}" role="table" aria-label="Pedidos"><div role="row" class="${s.cab}">${['Pedido', 'Cliente', 'Situação', 'Pagamento', 'Total', 'Próximo passo'].map((t) => h`<span role="columnheader">${t}</span>`)}</div>
    ${ps.map((p) => h`<div role="row"><span role="cell"><a href="#/dona/pedido/${p.cod}"><b>${p.cod}</b></a><small>${dataHora(p.em)}</small></span><span role="cell">${p.cliente.nome}<small>${p.entrega.nome}</small></span><span role="cell">${etiqueta(p)}</span><span role="cell" data-r="Pagamento">${L.ST_PAG[p.pagamento.status]}</span><span role="cell" data-r="Total"><b>${reais(L.totais(p).total)}</b></span><span role="cell">${PROX(p) ? btn(PROX(p), { a: 'avancar', d: { cod: p.cod }, tipo: 'claro' }) : btn('Ver pedido', { href: '#/dona/pedido/' + p.cod, tipo: 'claro' })}</span></div>`)}</div>`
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
    ${p.status !== 'cancelado' && p.pagamento.status !== 'reembolsado' ? btn(p.pagamento.status === 'aprovado' ? (p.status === 'entregue' ? 'Reembolsar' : 'Cancelar e reembolsar') : 'Cancelar pedido', { a: 'cancelarDona', d: { cod: p.cod }, tipo: 'perigoClaro' }) : ''}</div></div>`);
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
const abasP = (a) => h`<nav class="${s.chips}" aria-label="Seções"><a href="#/dona/produtos" ${a === 'p' ? h`aria-current="true"` : ''}>Produtos</a><a href="#/dona/categorias" ${a === 'c' ? h`aria-current="true"` : ''}>Categorias</a></nav>`;
const chave = (a, id, ligado, nome) => h`<button type="button" role="switch" class="${s.chave}" data-a="${a}" data-id="${id}" data-k="${a}-${id}" aria-checked="${String(ligado)}" aria-label="${nome} aparece na loja"><i></i><span>${ligado ? 'Na loja' : 'Escondido'}</span></button>`;
export function produtos({ q }) {
  const ps = S.produtos.filter((p) => bate(`${p.nome} ${L.categoria(p.cat)?.nome}`, q.q));
  return tela('produtos', 'Produtos', h`<div class="${s.barra}">${abasP('p')}${btn('Novo produto', { a: 'editarProduto', icone: 'mais' })}</div>${campoBusca('Buscar produto', q.q)}
    ${ps.length ? h`<div class="${s.cards}">${ps.map((p) => { const n = L.disponivel(p); return h`<article class="${cx(s.card, !p.ativo && s.apagado)}">${foto(p.fotos[0], { pos: p.pos })}<div><h2>${p.nome}</h2><p>${L.categoria(p.cat)?.nome}</p><p><b>${reais(p.preco)}</b>${p.de ? h` <s>${reais(p.de)}</s>` : ''}</p><p class="${cx(!n && s.vermelho)}">${n ? `${n} em estoque` : 'Esgotado'}</p></div><div class="${s.cardBtns}">${chave('ligarProduto', p.id, p.ativo, p.nome)}${btn('Editar', { a: 'editarProduto', d: { id: p.id }, tipo: 'claro', icone: 'lapis' })}</div></article>`; })}</div>` : vazio('busca', 'Nenhum produto encontrado', 'Tente outro nome.')}`);
}
acoes.ligarProduto = (el) => { const p = L.ligarProduto(el.dataset.id); nav.atualizar(); toast(p.ativo ? 'Voltou para a loja' : 'Escondido da loja'); };
const linhaVar = (v = {}) => h`<div class="${s.linhaVar}" data-var="${v.id || ''}"><label>Nome<input data-vn value="${v.nome || ''}" maxlength="30" placeholder="Rosa, 50 ml, Único"></label>${v.id ? h`<p>${plural(L.livre(v), 'livre', 'livres')}</p>` : h`<label>Quantidade<input data-ve type="number" min="0" inputmode="numeric" value="0"></label>`}<button type="button" class="${c.redondo}" data-a="tirarVar" aria-label="Remover opção ${v.nome || ''}">${ico('lixo')}</button></div>`;
const FOTOS = ['batom', 'gloss', 'base', 'sombras', 'blush', 'pinceis', 'esmalte', 'perfume-noite', 'perfume-rosa', 'splash', 'oleo-perfumado', 'oleo-capilar', 'scrunchie', 'pente', 'shampoo', 'sabonete', 'bomba', 'creme-maos', 'carvao', 'bolsa-rosa', 'bolsa-limao', 'necessaire', 'oculos', 'colar'];
const seletorFoto = (f) => h`<div class="${cx(s.foto, c.largo)}" data-foto><p>Foto</p><div class="${s.fotoAtual}">${f ? foto(f, {}) : h`<i>${ico('foto')}</i>`}</div><input type="hidden" name="foto" value="${f || ''}">
  <div class="${s.fotoBtns}"><label class="${cx(c.btn, c.claro)}">${ico('foto')}<span>Enviar foto</span><input type="file" accept="image/*" data-arquivo class="so-leitor"></label><details><summary>Usar uma das fotos de exemplo</summary><div class="${s.galeria}">${FOTOS.map((x) => h`<button type="button" data-a="usarFoto" data-f2="${x}" aria-label="Usar foto ${x}">${foto(x, {})}</button>`)}</div></details></div><p class="${c.erro}" data-erro="foto"></p></div>`;
acoes.editarProduto = (el) => {
  const p = L.produto(el.dataset.id);
  painel(p ? 'Editar produto' : 'Novo produto', h`<form data-f="produto" class="${sc.form}"><input type="hidden" name="id" value="${p?.id || ''}">${seletorFoto(p?.fotos[0])}
    ${campo('nome', 'Nome', { valor: p?.nome, largo: true, max: 70 })}${campo('cat', 'Categoria', { valor: p?.cat, largo: true, opcoes: S.categorias.map((k) => [k.id, k.nome + (k.ativo ? '' : ' (escondida)')]) })}
    ${campo('preco', 'Preço (R$)', { valor: campoReais(p?.preco), modo: 'decimal' })}${campo('de', 'Preço antigo (R$)', { valor: campoReais(p?.de), modo: 'decimal', opcional: true, dica: 'Preencha para mostrar como oferta.' })}
    ${campo('desc', 'Descrição', { valor: p?.desc, linhas: 3, largo: true, max: 300 })}${campo('detalhes', 'Detalhes, um por linha', { valor: p?.detalhes?.join('\n'), linhas: 3, largo: true, opcional: true })}
    ${campo('tipo', 'O que a cliente escolhe?', { valor: p?.tipo || '', largo: true, dica: 'Tom, Cor, Volume ou Tamanho.', max: 20 })}
    <div class="${cx(s.vars, c.largo)}"><p>Opções</p><div data-vars>${(p?.vars || [{}]).map(linhaVar)}</div><p class="${c.erro}" data-erro="vars"></p><button type="button" class="${c.link}" data-a="maisVar">Adicionar opção</button>${p ? h`<small>Para mudar a quantidade, use a tela Estoque.</small>` : ''}</div>
    <div class="${c.largo}">${marcar('ativo', 'Mostrar na loja', p ? p.ativo : true)}</div>${btn('Salvar produto', { submit: true })}</form>`, { largo: true });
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
  d.vars = $$('[data-var]', form).map((l) => ({ id: l.dataset.var, nome: $('[data-vn]', l).value, estoque: $('[data-ve]', l)?.value }));
  L.salvarProduto(d, d.id); fecharPainel(); nav.atualizar(); toast('Produto salvo. A loja já mudou.');
};

/* ---------- Categorias ---------- */
export const categorias = () => tela('produtos', 'Categorias', h`<div class="${s.barra}">${abasP('c')}${btn('Nova categoria', { a: 'editarCategoria', icone: 'mais' })}</div><div class="${s.cards}">${S.categorias.map((k) => h`<article class="${cx(s.card, s.cardCat, corCat(k.id), !k.ativo && s.apagado)}">${foto(k.foto, {})}<div><h2>${k.nome}</h2><p>${plural(S.produtos.filter((p) => p.cat === k.id).length, 'produto', 'produtos')}</p></div><div class="${s.cardBtns}">${chave('ligarCategoria', k.id, k.ativo, k.nome)}${btn('Editar', { a: 'editarCategoria', d: { id: k.id }, tipo: 'claro', icone: 'lapis' })}</div></article>`)}</div>`);
acoes.ligarCategoria = (el) => { const k = L.ligarCategoria(el.dataset.id); nav.atualizar(); toast(k.ativo ? 'Categoria de volta à loja' : 'Categoria e seus produtos escondidos'); };
acoes.editarCategoria = (el) => { const k = L.categoria(el.dataset.id); painel(k ? 'Editar categoria' : 'Nova categoria', h`<form data-f="categoria" class="${sc.form}"><input type="hidden" name="id" value="${k?.id || ''}">${seletorFoto(k?.foto)}${campo('nome', 'Nome', { valor: k?.nome, largo: true, max: 40 })}${campo('cor', 'Cor', { valor: k?.cor, opcoes: Object.entries(FAMILIAS), largo: true })}<div class="${c.largo}">${marcar('ativo', 'Mostrar na loja', k ? k.ativo : true)}</div>${btn('Salvar categoria', { submit: true })}</form>`); };
formularios.categoria = (d) => { L.salvarCategoria(d, d.id); fecharPainel(); nav.atualizar(); toast('Categoria salva'); };

/* ---------- Estoque ---------- */
const TIPO = { entrada: 'Entrada', perda: 'Perda', loja: 'Venda no balcão', site: 'Venda no site', devolucao: 'Devolução' };
export function estoque({ q }) {
  const abas = chips('#/dona/estoque', [['', 'Tudo'], ['baixo', 'Estoque baixo', L.estoqueBaixo().length], ['historico', 'Histórico']], q.f);
  const acts = h`<div class="${s.rapidas}">${btn('Entrada', { a: 'movimento', d: { tipo: 'entrada' }, icone: 'mais' })}${btn('Venda no balcão', { a: 'movimento', d: { tipo: 'loja' }, tipo: 'claro', icone: 'loja' })}${btn('Perda', { a: 'movimento', d: { tipo: 'perda' }, tipo: 'claro', icone: 'menos' })}</div>`;
  if (q.f === 'historico') return tela('estoque', 'Estoque', h`${acts}${abas}<ul class="${s.hist}">${S.movimentos.slice(0, 100).map((m) => h`<li><b class="${m.qtd > 0 ? s.verde : s.vermelho}">${m.qtd > 0 ? '+' : ''}${m.qtd}</b><div><b>${m.nome}</b><span>${m.varNome}. ${TIPO[m.tipo]}${m.obs ? `: ${m.obs}` : ''}</span></div><time datetime="${m.em}">${dataHora(m.em)}</time></li>`)}</ul>`);
  const ls = S.produtos.flatMap((p) => p.vars.map((v) => ({ p, v }))).filter(({ p, v }) => bate(`${p.nome} ${v.nome}`, q.q) && (q.f !== 'baixo' || (p.ativo && L.livre(v) <= S.loja.estoqueBaixo)));
  return tela('estoque', 'Estoque', h`${acts}${abas}${campoBusca('Buscar no estoque', q.q)}${ls.length ? h`<div class="${s.tab} ${s.tabEst}" role="table" aria-label="Estoque"><div role="row" class="${s.cab}">${['Produto', 'Na loja', 'Reservado', 'Livre', 'Ações'].map((t) => h`<span role="columnheader">${t}</span>`)}</div>${ls.map(({ p, v }) => h`<div role="row"><span role="cell" class="${s.celProd}">${foto(p.fotos[0], { pos: p.pos })}<span><b>${p.nome}</b><small>${v.nome}</small></span></span><span role="cell" data-r="Na loja">${v.estoque}</span><span role="cell" data-r="Reservado">${v.reservado}</span><span role="cell" data-r="Livre"><b class="${cx(L.livre(v) <= S.loja.estoqueBaixo && s.vermelho)}">${L.livre(v)}</b></span><span role="cell" class="${s.celBtns}">${btn('Repor', { a: 'movimento', d: { tipo: 'entrada', pid: p.id, vid: v.id }, tipo: 'claro' })}${L.livre(v) ? btn('Baixa', { a: 'movimento', d: { tipo: 'loja', pid: p.id, vid: v.id }, tipo: 'claro' }) : ''}</span></div>`)}</div>` : vazio('estoque', 'Nada por aqui', 'Nenhum item combina com esse filtro.')}`);
}
acoes.movimento = (el) => {
  const { tipo, pid, vid } = el.dataset;
  const ops = S.produtos.flatMap((p) => p.vars.map((v) => [`${p.id}|${v.id}`, `${p.nome}, ${v.nome} (${L.livre(v)})`])).sort((a, b) => a[1].localeCompare(b[1]));
  painel(pid && tipo !== 'entrada' ? 'Dar baixa' : TIPO[tipo], h`<form data-f="movimento" class="${sc.form}">${campo('vid', 'Produto', { opcoes: ops, valor: pid ? `${pid}|${vid}` : '', largo: true })}
    <fieldset class="${cx(s.tipos, c.largo)}"><legend>O que aconteceu?</legend>${['entrada', 'loja', 'perda'].map((t) => h`<label><input type="radio" name="tipo" value="${t}" ${t === tipo ? h`checked` : ''}><span>${TIPO[t]}</span></label>`)}</fieldset>
    ${campo('qtd', 'Quantidade', { tipo: 'number', valor: 1, modo: 'numeric', largo: true })}${campo('obs', 'Observação', { opcional: true, largo: true, max: 60 })}${btn('Registrar', { submit: true })}</form>`);
};
formularios.movimento = (d) => { const [pid, vid] = d.vid.split('|'); L.movimentar(pid, vid, d.tipo, d.qtd, d.obs); fecharPainel(); nav.atualizar(); toast(`${TIPO[d.tipo]} registrada`); };

/* ---------- Clientes ---------- */
export function clientes({ q }) {
  const cs = L.clientes().filter((k) => bate(`${k.nome} ${k.email} ${k.tel}`, q.q));
  return tela('clientes', 'Clientes', h`${campoBusca('Buscar cliente', q.q)}${cs.length ? h`<div class="${s.cards}">${cs.map((k) => h`<article class="${cx(s.card, s.cardCli)}"><i aria-hidden="true">${k.nome[0].toUpperCase()}</i><div><h2>${k.nome}</h2><p>${k.tel}</p><p>${k.conta ? 'Tem conta' : 'Comprou sem conta'}. ${plural(k.pedidos.length, 'pedido', 'pedidos')}, ${reais(k.gasto)} em compras</p></div><div class="${s.cardBtns}">${btn('Ver cliente', { a: 'verCliente', d: { email: k.email }, tipo: 'claro' })}</div></article>`)}</div>` : vazio('gente', 'Ninguém encontrado', 'Tente outro nome.')}`);
}
acoes.verCliente = (el) => { const k = L.clientes().find((x) => x.email === el.dataset.email); painel(k.nome, h`<p>${k.tel}<br>${k.email}</p><h3>Pedidos</h3>${k.pedidos.length ? h`<ul class="${s.fila}">${k.pedidos.map((p) => h`<li><a href="#/dona/pedido/${p.cod}"><b>${p.cod}</b><span>${data(p.em)}, ${reais(L.totais(p).total)}</span></a>${etiqueta(p)}</li>`)}</ul>` : h`<p>Ainda não comprou.</p>`}`); };

/* ---------- Dados da loja ---------- */
export const dadosLoja = () => { const l = S.loja; return tela('loja', 'Dados da loja', h`<form data-f="loja" class="${cx(sc.form, c.caixa, s.formLoja)}">${campo('nome', 'Nome da loja', { valor: l.nome, largo: true, max: 40 })}${campo('tel', 'Telefone', { valor: l.tel, tipo: 'tel', d: 'tel' })}${campo('instagram', 'Instagram', { valor: l.instagram })}${campo('endereco', 'Endereço', { valor: l.endereco, largo: true })}${campo('cidade', 'Cidade', { valor: l.cidade, largo: true })}${campo('horario', 'Horário', { valor: l.horario, linhas: 2, largo: true })}${campo('aviso', 'Aviso no topo do site', { valor: l.aviso, largo: true, opcional: true, max: 80 })}
  <h2 class="${c.largo}">Entrega e preços</h2>${campo('freteEconomico', 'Entrega econômica (R$)', { valor: campoReais(l.freteEconomico), modo: 'decimal' })}${campo('freteRapido', 'Entrega rápida (R$)', { valor: campoReais(l.freteRapido), modo: 'decimal' })}${campo('freteGratis', 'Grátis a partir de (R$)', { valor: campoReais(l.freteGratis), modo: 'decimal' })}${campo('descPix', 'Desconto no Pix (%)', { valor: l.descPix, tipo: 'number' })}${campo('estoqueBaixo', 'Avisar quando restar', { valor: l.estoqueBaixo, tipo: 'number', dica: 'Quantidade que conta como estoque baixo.', largo: true })}${btn('Salvar', { submit: true })}</form>`); };
formularios.loja = (d) => { L.salvarLoja(d); nav.atualizar(); toast('Dados salvos. A loja já mudou.'); };
acoes.maisDona = () => painel('Mais', h`<div class="${sc.linhas}">${[['#/dona/clientes', 'gente', 'Clientes'], ['#/dona/categorias', 'grade', 'Categorias'], ['#/dona/loja', 'loja', 'Dados da loja'], ['#/', 'olho', 'Ver a loja']].map(([u, i, t]) => h`<a class="${sc.linha}" href="${u}"><i>${ico(i)}</i><span><b>${t}</b></span>${ico('ir')}</a>`)}</div>${btn('Sair do painel', { a: 'sairDona', tipo: 'claro', icone: 'sair' })}`);
