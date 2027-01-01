import { h, ico, c, cx, btn, reais, data, campo, marcar, aviso, contas, miniItem, enderecoTxt, vazio, acoes, formularios, nav, toast, confirmar, plural, $ } from '../ui.js';
import * as L from '../loja.js';
import { convite, usarPontos, ganhou } from '../pontos.js';
import s from '../estilos/checkout.module.css';
const { S } = L;
const PASSOS = [['contato', 'Contato'], ['endereco', 'Endereço'], ['entrega', 'Entrega'], ['revisao', 'Revisão'], ['pagamento', 'Pagamento']];
export const UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');

const moldura = (passo, titulo, dentro, voltar) => {
  const i = PASSOS.findIndex((p) => p[0] === passo);
  return { titulo: 'Finalizar compra', topo: 'checkout', layout: 'checkout', voltar, html: h`<div class="${s.tudo}">
    <div class="${s.progresso}"><p>Etapa ${i + 1} de ${PASSOS.length}: <b>${PASSOS[i][1]}</b></p>
      <ol>${PASSOS.map(([, t], k) => h`<li class="${cx(k <= i && s.feito)}" ${k === i ? h`aria-current="step"` : ''}><span>${t}</span></li>`)}</ol></div>
    <h1>${titulo}</h1>${dentro}</div>` };
};
const rodape = (dentro) => h`<div class="${s.fixo}" data-fixo><div>${dentro}</div></div>`;

export function etapa({ passo }) {
  const r = S.rascunho || (S.rascunho = {}); const cli = L.cliente();
  if (!S.carrinho.length) return { titulo: 'Finalizar compra', topo: 'voltar', html: vazio('carrinho', 'Seu carrinho está vazio', 'Escolha um produto para finalizar a compra.', btn('Ver produtos', { href: '#/buscar' })) };
  if (L.linhas().some((l) => l.erro)) return { desvio: '#/carrinho' };
  if (passo !== 'contato' && !r.contato) return { desvio: '#/checkout/contato' };
  if ((passo === 'entrega' || passo === 'revisao') && !r.endereco && r.entregaId !== 'retirada') return { desvio: '#/checkout/endereco' };
  if (passo === 'revisao' && !r.entregaId) return { desvio: '#/checkout/entrega' };

  if (passo === 'contato') {
    const v = r.contato || cli || {};
    return moldura('contato', 'Como falamos com você?', h`
      ${cli ? h`<p class="${s.ola}">${ico('perfil')}<span>Você está comprando como <b>${cli.nome}</b>${S.loja.fielAtivo ? '. Esta compra junta pontos.' : ''}</span></p>` : S.loja.fielAtivo ? convite(L.resumo().liquido, { depois: 'checkout', livre: true }) : h`<p class="${s.ola}">${ico('perfil')}<span>Já tem conta? <a href="#/entrar?depois=checkout">Entre</a> para preencher tudo mais rápido. Ou continue sem conta.</span></p>`}
      <form data-f="ckContato" class="${s.form}">${campo('nome', 'Nome completo', { valor: v.nome, auto: 'name', largo: true })}${campo('email', 'E-mail', { valor: v.email, tipo: 'email', auto: 'email', largo: true, dica: 'O código do pedido aparece na tela. Nenhum e-mail é enviado.' })}${campo('tel', 'Celular com DDD', { valor: v.tel, tipo: 'tel', auto: 'tel', modo: 'tel', d: 'tel', largo: true })}
      ${rodape(btn('Continuar', { submit: true }))}</form>`, '#/carrinho');
  }
  if (passo === 'endereco') {
    const lista = cli?.enderecos || []; const novo = !lista.length || r.novoEnd;
    const e = r.endereco || {};
    return moldura('endereco', 'Para onde vai?', h`
      <button type="button" class="${s.retirar}" data-a="ckRetirar">${ico('loja')}<span><b>Prefiro retirar na loja</b>${S.loja.endereco}, sem pagar entrega</span>${ico('ir')}</button>
      ${lista.length ? h`<form data-f="ckEscolheEnd" class="${s.form}"><div class="${s.opcoes}">${lista.map((x) => h`<label><input type="radio" name="end" value="${x.id}" ${!novo && (e.id ? e.id === x.id : x.principal) ? h`checked` : ''}><span><b>${x.apelido}</b>${enderecoTxt(x)}</span></label>`)}</div>
        ${novo ? '' : h`<button type="button" class="${c.link}" data-a="ckNovoEnd">Usar outro endereço</button>${rodape(btn('Continuar', { submit: true }))}`}</form>` : ''}
      ${novo ? h`<form data-f="ckEndereco" class="${s.form}">${camposEndereco(e.id ? {} : e)}${cli ? h`<div class="${c.largo}">${marcar('guardar', 'Guardar este endereço na minha conta', true)}</div>` : ''}${rodape(btn('Continuar', { submit: true }))}</form>` : ''}`, '#/checkout/contato');
  }
  if (passo === 'entrega') {
    const ops = L.opcoesEntrega(L.resumo().base).filter((o) => r.endereco || o.id === 'retirada');
    return moldura('entrega', 'Como quer receber?', h`<form data-f="ckEntrega" class="${s.form}"><div class="${s.opcoes}">${ops.map((o, i) => h`<label><input type="radio" name="entrega" value="${o.id}" ${(r.entregaId || ops[0].id) === o.id ? h`checked` : ''}><span><b>${o.nome}</b>${o.id === 'retirada' ? `Pronto a partir de ${data(L.diasUteis(1))}, na ${S.loja.endereco}` : `Chega entre ${data(L.diasUteis(o.de))} e ${data(L.diasUteis(o.ate))}`}</span><em>${o.preco ? reais(o.preco) : 'Grátis'}</em></label>`)}</div>
      <p class="${s.nota}">Fretes simulados para a demonstração.</p>${rodape(btn('Continuar', { submit: true }))}</form>`, '#/checkout/endereco');
  }
  if (passo !== 'revisao') return { desvio: '#/checkout/contato' };
  const t = L.resumo(r.entregaId);
  const bloco = (titulo, href, dentro) => h`<section class="${s.bloco}"><div><h2>${titulo}</h2><a href="${href}" aria-label="Mudar ${titulo.toLowerCase()}">Mudar</a></div>${dentro}</section>`;
  return moldura('revisao', 'Tudo certo?', h`
    ${bloco('Itens', '#/carrinho', h`<ul class="${c.lista}">${L.linhas().map((l) => miniItem({ nome: l.p.nome, varNome: l.v.nome, preco: l.p.preco, qtd: l.qtd, foto: l.p.fotos[0], pos: l.p.pos }))}</ul>`)}
    ${bloco('Contato', '#/checkout/contato', h`<p>${r.contato.nome}<br>${r.contato.email}<br>${r.contato.tel}</p>`)}
    ${bloco('Entrega', '#/checkout/entrega', h`<p><b>${t.entrega.nome}</b><br>${r.entregaId === 'retirada' ? h`${S.loja.endereco}, ${S.loja.cidade}` : enderecoTxt(r.endereco)}</p>`)}
    <section class="${s.bloco}"><h2>Valores</h2>${usarPontos(t)}${contas(t)}<p class="${s.nota}">No Pix, o total cai para ${reais(t.total - (t.liquido - L.precoPix(t.liquido)))}. Você escolhe na próxima etapa.</p></section>
    ${rodape(h`<p><span>Total</span><b>${reais(t.total)}</b></p>${btn('Confirmar pedido', { a: 'ckConfirmar' })}`)}`, '#/checkout/entrega');
}
export const camposEndereco = (e = {}) => h`${campo('cep', 'CEP', { valor: e.cep, modo: 'numeric', auto: 'postal-code', d: 'cep' })}${campo('rua', 'Rua', { valor: e.rua, auto: 'address-line1', largo: true })}${campo('num', 'Número', { valor: e.num })}${campo('comp', 'Complemento', { valor: e.comp, opcional: true })}${campo('bairro', 'Bairro', { valor: e.bairro, largo: true })}${campo('cidade', 'Cidade', { valor: e.cidade, auto: 'address-level2' })}${campo('uf', 'Estado', { valor: e.uf || 'SP', opcoes: UFS.map((u) => [u, u]), auto: 'address-level1' })}`;

const guarda = (x) => { Object.assign(S.rascunho, x); L.salvar('rascunho'); };
formularios.ckContato = (d) => {
  L.exigir(d, [['nome', 'Digite seu nome completo.'], L.regraEmail, L.regraTel]);
  guarda({ contato: { nome: d.nome.trim(), email: d.email.trim().toLowerCase(), tel: d.tel.trim() } }); nav.ir('#/checkout/endereco');
};
acoes.ckRetirar = () => { guarda({ entregaId: 'retirada' }); nav.ir('#/checkout/revisao'); };
acoes.ckNovoEnd = () => { guarda({ novoEnd: true, endereco: null }); nav.atualizar(); };
const comEndereco = (e) => { guarda({ endereco: e, novoEnd: false, entregaId: S.rascunho.entregaId === 'retirada' ? null : S.rascunho.entregaId }); nav.ir('#/checkout/entrega'); };
formularios.ckEscolheEnd = (d) => { const e = L.cliente().enderecos.find((x) => x.id === d.end); if (!e) throw new Error('Escolha um endereço.'); comEndereco({ ...e }); };
formularios.ckEndereco = (d) => {
  L.exigir(d, L.regrasEndereco);
  comEndereco(L.cliente() && d.guardar ? { ...L.salvarEndereco({ ...d, apelido: d.rua }) } : Object.fromEntries(['cep', 'rua', 'num', 'comp', 'bairro', 'cidade', 'uf'].map((k) => [k, d[k].trim()])));
};
formularios.ckEntrega = (d) => { guarda({ entregaId: d.entrega }); nav.ir('#/checkout/revisao'); };
acoes.ckConfirmar = () => {
  const r = S.rascunho;
  try { const p = L.confirmarPedido(r); nav.selos(); nav.ir('#/pagar/' + p.cod, true); } catch (e) { toast(e.message, { ruim: true }); nav.ir('#/carrinho'); }
};

/* ---------- Pagamento simulado ---------- */
let metodo = {}; let vezes = {};
export const trocarParcelas = (cod, n) => { vezes[cod] = +n; };
export function pagamento({ cod }) {
  const p = L.pedido(cod);
  if (!p) return { titulo: 'Pagamento', topo: 'voltar', html: vazio('caixa', 'Pedido não encontrado', 'Confira o código e tente de novo.', btn('Acompanhar pedido', { href: '#/acompanhar' })) };
  if (p.status !== 'aguardando') return { desvio: '#/acompanhar/' + p.cod };
  const m = metodo[p.cod] || p.pagamento.metodo; const t = L.totais(p, m);
  const parc = L.maxParcelas(t.total);
  return { ...moldura('pagamento', 'Como quer pagar?', h`
    ${p.pagamento.status === 'recusado' ? h`<div role="alert">${aviso('O pagamento foi recusado. Nada foi cobrado e seus produtos continuam reservados. Tente de novo ou troque a forma de pagamento.', 'avisoRuim')}</div>` : ''}
    <p class="${s.cod}">Pedido <b>${p.cod}</b>, ${plural(p.itens.reduce((q, i) => q + i.qtd, 0), 'item reservado', 'itens reservados')} para você</p>
    <fieldset class="${s.opcoes}"><legend class="so-leitor">Forma de pagamento</legend>
      <label><input type="radio" name="metodo" value="pix" data-metodo="${p.cod}" data-k="m-pix" ${m === 'pix' ? h`checked` : ''}>${ico('pix')}<span><b>Pix</b>${S.loja.descPix ? `${S.loja.descPix}% de desconto nos produtos` : 'Aprovação na hora'}</span><em>${reais(L.totais(p, 'pix').total)}</em></label>
      <label><input type="radio" name="metodo" value="cartao" data-metodo="${p.cod}" data-k="m-cartao" ${m === 'cartao' ? h`checked` : ''}>${ico('cartao')}<span><b>Cartão</b>${parc > 1 ? `Até ${parc}x sem juros` : 'Em 1x'}</span><em>${reais(L.totais(p, 'cartao').total)}</em></label></fieldset>
    ${m === 'cartao' && parc > 1 ? h`<div class="${s.vezes}" data-vezes="${p.cod}">${campo('parcelas', 'Em quantas vezes?', { valor: vezes[p.cod] || p.pagamento.parcelas || 1, opcoes: Array.from({ length: parc }, (_, k) => [k + 1, `${k + 1}x de ${reais(Math.ceil(t.total / (k + 1)))}${k ? ' sem juros' : ''}`]) })}</div>` : ''}
    <section class="${s.bloco}">${contas(t)}</section>
    <section class="${s.simula}"><h2>Simular o pagamento</h2><p>Isto é uma demonstração. Não pedimos número de cartão nem geramos Pix de verdade. Escolha o que deve acontecer:</p>
      ${btn('Aprovar pagamento', { a: 'pagar', d: { cod: p.cod, r: 'aprovado', m }, icone: 'ok' })}
      ${btn('Deixar pendente', { a: 'pagar', d: { cod: p.cod, r: 'pendente', m }, icone: 'relogio', tipo: 'claro' })}
      ${btn('Recusar pagamento', { a: 'pagar', d: { cod: p.cod, r: 'recusado', m }, icone: 'fechar', tipo: 'claro' })}</section>
    <button type="button" class="${cx(c.link, c.linkRuim)}" data-a="cancelarPedido" data-cod="${p.cod}">Cancelar este pedido</button>`, '#/acompanhar/' + p.cod) };
}
export const trocarMetodo = (cod, m) => { metodo[cod] = m; nav.atualizar(); };
acoes.pagar = (el) => {
  const { cod, r, m } = el.dataset;
  L.pagar(cod, m, r, $('#f-parcelas')?.value);
  if (r === 'recusado') { nav.atualizar(); scrollTo(0, 0); } else nav.ir('#/confirmado/' + cod, true);
};
acoes.cancelarPedido = async (el) => {
  const r = await confirmar('Cancelar o pedido?', 'Os produtos voltam para a loja e o pedido não poderá mais ser pago.', 'Cancelar pedido', { perigo: true });
  if (!r) return;
  L.cancelar(el.dataset.cod, { porCliente: true }); toast('Pedido cancelado');
  if (location.hash.startsWith('#/pagar')) nav.ir('#/acompanhar/' + el.dataset.cod, true); else nav.atualizar();
};
export function confirmado({ cod }) {
  const p = L.pedido(cod);
  if (!p) return { desvio: '#/acompanhar' };
  const pago = p.pagamento.status === 'aprovado';
  return { titulo: 'Pedido confirmado', topo: 'titulo', voltar: '#/', html: h`<div class="${s.festa}"><i class="${pago ? '' : s.espera}">${ico(pago ? 'ok' : 'relogio')}</i><h1>${pago ? 'Pedido confirmado!' : 'Pedido feito, falta pagar'}</h1>
    <p>${pago ? 'A loja já recebeu e vai começar a separar.' : 'Os produtos estão reservados. Pague quando quiser pelo botão abaixo.'}</p>
    <div class="${s.codigo}"><span>Guarde este código para acompanhar</span><b>${p.cod}</b>${btn('Copiar código', { a: 'copiar', d: { t: p.cod }, tipo: 'claro', icone: 'copiar' })}</div>
    ${ganhou(p)}<div class="${s.festaBtns}">${pago ? '' : btn('Pagar agora', { href: '#/pagar/' + p.cod })}${btn('Acompanhar pedido', { href: '#/acompanhar/' + p.cod, tipo: pago ? '' : 'claro' })}${btn('Continuar comprando', { href: '#/', tipo: 'claro' })}</div></div>` };
}
acoes.copiar = async (el) => { try { await navigator.clipboard.writeText(el.dataset.t); toast('Copiado'); } catch { toast(`Copie manualmente: ${el.dataset.t}`); } };
