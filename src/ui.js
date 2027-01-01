import { h } from './lib/html.js';
import { ico } from './lib/icones.js';
import { S, livre, disponivel, precoPix, categoria, ehFav, nomeStatus, ErroCampo, semAcento } from './loja.js';
import c from './estilos/comum.module.css';
export { h, ico, c };

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const cx = (...n) => n.filter(Boolean).join(' ');

/* Formatos */
const fR = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const reais = (v) => fR.format(v / 100);
export const campoReais = (v) => (v == null ? '' : (v / 100).toFixed(2).replace('.', ','));
export const data = (d, o = { day: 'numeric', month: 'short' }) => new Date(d).toLocaleDateString('pt-BR', o).replace('.', '');
export const dataHora = (d) => `${data(d)}, ${new Date(d).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
export const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

/* Fotos: um nome da pasta /fotos ou uma imagem enviada pela dona */
export const src = (f, peq) => (String(f).startsWith('data:') ? f : `./fotos/${f}${peq && !/-2$/.test(f) ? '-p' : ''}.webp`);
export const dia = (iso) => data(iso + 'T12:00', { day: 'numeric', month: 'short', year: 'numeric' }).replace(/ de /g, ' ').replace('.', '');
export const foto = (f, { alt = '', pos, peq = true, cls = '', cedo } = {}) =>
  h`<img class="${cls}" src="${src(f, peq)}" alt="${alt}" ${pos ? h`style="object-position:${pos}"` : ''} ${cedo ? '' : h`loading="lazy"`} decoding="async">`;

/* Ações e formulários por delegação */
export const acoes = {};
export const formularios = {};
export const nav = { ir: null, atualizar: null, voltar: null };

/* Peças */
export const btn = (texto, { a, href, tipo = '', icone, d = {}, cls = '', submit, desligado } = {}) => {
  const classe = cx(c.btn, tipo && c[tipo], cls);
  const dados = Object.entries(d).map(([k, v]) => h` data-${k}="${v}"`);
  const dentro = h`${icone && ico(icone)}<span>${texto}</span>`;
  return href ? h`<a class="${classe}" href="${href}"${dados}>${dentro}</a>`
    : h`<button type="${submit ? 'submit' : 'button'}" class="${classe}"${a && h` data-a="${a}"`}${dados}${desligado && h` disabled`}>${dentro}</button>`;
};
export const coracao = (p) => h`<button type="button" class="${c.fav}" data-a="fav" data-fav="${p.id}" aria-pressed="${String(ehFav(p.id))}" aria-label="Favoritar ${p.nome}">${ico('coracao')}</button>`;
export const desc = (p) => (p.de ? Math.round((1 - p.preco / p.de) * 100) : 0);
export function preco(p, { grande } = {}) {
  return h`<div class="${cx(c.preco, grande && c.precoG)}">
    ${p.de && h`<s><span class="so-leitor">De </span>${reais(p.de)}</s>`}
    <strong>${reais(S.loja.descPix ? precoPix(p.preco) : p.preco)}${S.loja.descPix ? h`<small> no Pix</small>` : ''}</strong>
    ${S.loja.descPix ? h`<span>ou ${reais(p.preco)} no cartão</span>` : ''}
  </div>`;
}
export function cartao(p) {
  const n = disponivel(p);
  return h`<article class="${cx(c.cartao, !n && c.esgotado)}">
    <a href="#/produto/${p.id}" class="${c.cartaoFoto}" tabindex="-1" aria-hidden="true">${foto(p.fotos[0], { pos: p.pos })}
      ${!n ? h`<span class="${cx(c.selo, c.seloFim)}">Esgotado</span>` : p.de ? h`<span class="${c.selo}">${desc(p)}% off</span>` : ''}
    </a>
    ${coracao(p)}
    <div class="${c.cartaoTexto}">
      <h3><a href="#/produto/${p.id}">${p.nome}</a></h3>
      ${preco(p)}
    </div>
    ${n ? h`<button type="button" class="${c.maisBtn}" data-a="rapido" data-id="${p.id}" aria-label="Colocar ${p.nome} no carrinho">${ico('mais')}</button>` : ''}
  </article>`;
}
export const grade = (ps) => h`<div class="${c.grade}">${ps.map(cartao)}</div>`;
export const trilho = (ps, nome) => h`<div class="${c.trilho}" role="group" aria-label="${nome}" tabindex="0">${ps.map(cartao)}</div>`;
export const vazio = (icone, titulo, texto, acao) => h`<div class="${c.vazio}"><i>${ico(icone)}</i><h2>${titulo}</h2><p>${texto}</p>${acao}</div>`;
export const etiqueta = (p) => h`<span class="${cx(c.etiqueta, c['st-' + p.status])}">${nomeStatus(p)}</span>`;
export const aviso = (texto, tipo = '') => h`<p class="${cx(c.aviso, tipo && c[tipo])}">${ico(tipo === 'avisoRuim' ? 'alerta' : 'escudo')}<span>${texto}</span></p>`;
export const qtdBtn = (l) => h`<div class="${c.qtd}">
  <button type="button" data-a="qtd" data-vid="${l.vid}" data-n="${l.qtd - 1}" data-k="menos-${l.vid}" aria-label="${l.qtd === 1 ? 'Remover' : 'Diminuir'} ${l.p?.nome || 'item'}">${ico(l.qtd === 1 ? 'lixo' : 'menos')}</button>
  <output aria-label="Quantidade">${l.qtd}</output>
  <button type="button" data-a="qtd" data-vid="${l.vid}" data-n="${l.qtd + 1}" data-k="mais-${l.vid}" aria-label="Aumentar ${l.p?.nome || 'item'}" ${!l.v || l.qtd >= livre(l.v) ? h`disabled` : ''}>${ico('mais')}</button></div>`;
export const miniItem = (i) => h`<li class="${c.mini}">${foto(i.foto, { pos: i.pos })}<div><b>${i.nome}</b><span>${i.varNome}, ${plural(i.qtd, 'unidade', 'unidades')}</span></div><span>${reais(i.preco * i.qtd)}</span></li>`;
export const contas = (t, itens) => h`<dl class="${c.contas}">
  <div><dt>Produtos</dt><dd>${reais(t.subtotal)}</dd></div>
  ${t.desconto ? h`<div class="${c.bom}"><dt>Cupom</dt><dd>- ${reais(t.desconto)}</dd></div>` : ''}
  ${t.resgate ? h`<div class="${c.bom}"><dt>Pontos trocados</dt><dd>- ${reais(t.resgate)}</dd></div>` : ''}
  ${t.pix ? h`<div class="${c.bom}"><dt>Desconto do Pix</dt><dd>- ${reais(t.pix)}</dd></div>` : ''}
  ${itens?.semFrete ? '' : h`<div><dt>Entrega</dt><dd>${t.frete ? reais(t.frete) : 'Grátis'}</dd></div>`}
  <div class="${c.total}"><dt>Total</dt><dd>${reais(t.total)}</dd></div></dl>`;
export const linhaTempo = (p) => {
  const passos = (p.entrega.id === 'retirada' ? ['aguardando', 'pago', 'separando', 'pronto', 'entregue'] : ['aguardando', 'pago', 'separando', 'pronto', 'enviado', 'entregue']);
  const feitos = p.historico.filter((x) => !x.extra);
  const lista = p.status === 'cancelado' ? feitos.map((x) => x.status) : passos;
  const atual = lista.lastIndexOf(p.status);
  return h`<ol class="${c.tempo}">${lista.map((s, i) => {
    const f = feitos.find((x) => x.status === s);
    return h`<li class="${cx(i <= atual && c.feito, i === atual && c.agora, s === 'cancelado' && c.ruim)}" ${i === atual ? h`aria-current="step"` : ''}><i>${i <= atual ? ico(s === 'cancelado' ? 'fechar' : 'ok') : ''}</i>
      <div><b>${s === 'aguardando' && p.status !== 'aguardando' ? 'Pedido feito' : nomeStatus(p, s)}</b>${f ? h`<time datetime="${f.em}">${dataHora(f.em)}</time>` : ''}${f?.obs ? h`<span>${f.obs}</span>` : ''}</div></li>`;
  })}</ol>`;
};
export const enderecoTxt = (e) => h`${e.rua}, ${e.num}${e.comp ? `, ${e.comp}` : ''}<br>${e.bairro}, ${e.cidade}, ${e.uf}<br>CEP ${e.cep}`;

/* Campos */
export function campo(nome, rotulo, { valor = '', tipo = 'text', dica, auto, modo, opcoes, linhas, largo, opcional, max, d } = {}) {
  const at = h`id="f-${nome}" name="${nome}" aria-describedby="e-${nome}" ${auto ? h`autocomplete="${auto}"` : ''} ${modo ? h`inputmode="${modo}"` : ''} ${max ? h`maxlength="${max}"` : ''} ${d ? h`data-mascara="${d}"` : ''}`;
  return h`<div class="${cx(c.campo, largo && c.largo)}"><label for="f-${nome}">${rotulo}${opcional ? h` <small>(opcional)</small>` : ''}</label>
    ${opcoes ? h`<select ${at}>${opcoes.map(([v, t]) => h`<option value="${v}" ${String(v) === String(valor) ? h`selected` : ''}>${t}</option>`)}</select>`
    : linhas ? h`<textarea ${at} rows="${linhas}">${valor}</textarea>` : h`<input ${at} type="${tipo}" value="${valor}">`}
    ${dica ? h`<small>${dica}</small>` : ''}<p class="${c.erro}" id="e-${nome}" data-erro="${nome}"></p></div>`;
}
/* Escolher um item escrevendo. itens: [{ v, t, sub, foto, pos }] */
export function campoItem(nome, rotulo, itens, valor = '', { opcional } = {}) {
  const at = itens.find((x) => x.v === valor);
  return h`<div class="${cx(c.campo, c.largo, c.acha)}" data-acha><label for="f-${nome}">${rotulo}${opcional ? h` <small>(opcional)</small>` : ''}</label><input type="hidden" name="${nome}" value="${valor}">
    <input id="f-${nome}" type="search" data-filtra role="combobox" aria-expanded="false" aria-controls="l-${nome}" aria-describedby="e-${nome}" autocomplete="off" enterkeyhint="done" placeholder="Escreva o nome" value="${at?.t || ''}">
    <div id="l-${nome}" class="${c.achados}" data-ops hidden>${itens.map((x) => h`<button type="button" tabindex="-1" data-a="achou" data-v="${x.v}" data-t="${x.t}">${x.foto ? foto(x.foto, { pos: x.pos }) : ''}<span><b>${x.t}</b>${x.sub}</span></button>`)}<p data-nada hidden>Nada com esse nome.</p></div><p class="${c.erro}" id="e-${nome}" data-erro="${nome}"></p></div>`;
}
export function filtrar(inp, tudo) { // mostra só o que combina com o que foi escrito
  const raiz = inp.closest('[data-acha]'); const ops = $('[data-ops]', raiz); const ps = tudo ? [] : semAcento(inp.value).split(/\s+/).filter(Boolean); let n = 0;
  $$('button', ops).forEach((b) => { const t = semAcento(b.dataset.t); b.hidden = !ps.every((x) => t.includes(x)); if (!b.hidden) n++; });
  $('[data-nada]', ops).hidden = n > 0; ops.hidden = false; if (inp.hasAttribute('aria-expanded')) inp.setAttribute('aria-expanded', 'true');
}
export function fecharAchados(menos) { $$('[data-acha] [role=combobox]').forEach((i) => { const r = i.closest('[data-acha]'); if (r !== menos) { $('[data-ops]', r).hidden = true; i.setAttribute('aria-expanded', 'false'); } }); }
acoes.achou = (el) => { const r = el.closest('[data-acha]'); $('[type=hidden]', r).value = el.dataset.v; const i = $('[data-filtra]', r); i.value = el.dataset.t; $('[data-erro]', r).textContent = ''; i.focus(); fecharAchados(); };
export const marcar = (nome, texto, ligado) => h`<label class="${c.marcar}"><input type="checkbox" name="${nome}" ${ligado ? h`checked` : ''}><span>${texto}</span></label>`;
export function mostrarErro(form, e) {
  $$('[data-erro]', form).forEach((x) => { x.textContent = ''; });
  $$('[aria-invalid]', form).forEach((x) => x.removeAttribute('aria-invalid'));
  if (!e) return;
  const alvo = e instanceof ErroCampo && $(`[data-erro="${e.campo}"]`, form);
  if (!alvo) return toast(e.message, { ruim: true });
  alvo.textContent = e.message;
  const inp = $(`[name="${e.campo}"]`, form);
  if (inp) { inp.setAttribute('aria-invalid', 'true'); inp.focus(); }
  alvo.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

/* Aviso rápido (fica acima de qualquer painel) */
let tToast;
export function toast(texto, { ruim, link, rotulo, acao } = {}) {
  const t = $('#toast');
  t.className = cx(c.toast, ruim && c.toastRuim);
  t.innerHTML = h`${ico(ruim ? 'alerta' : 'ok')}<span>${texto}</span>${link ? h`<a href="${link}">${rotulo}</a>` : ''}${acao ? h`<button type="button" data-a="${acao.a}" data-cod="${acao.cod}">${acao.rotulo}</button>` : ''}`;
  try { t.hidePopover(); } catch { /* já fechado */ }
  try { t.showPopover(); } catch { /* navegador antigo */ }
  clearTimeout(tToast);
  tToast = setTimeout(() => { try { t.hidePopover(); } catch { /* ok */ } }, acao ? 8000 : ruim ? 5500 : 3500);
}

/* Painel: sobe de baixo no celular, abre no centro no computador */
export function painel(titulo, html, { largo, aoAbrir } = {}) {
  fecharPainel();
  const d = document.createElement('dialog');
  d.className = cx(c.painel, largo && c.painelLargo);
  d.id = 'painel';
  d.setAttribute('aria-labelledby', 'painel-t');
  d.innerHTML = h`<div class="${c.painelTopo}"><h2 id="painel-t" tabindex="-1" autofocus>${titulo}</h2><button type="button" class="${c.redondo}" data-a="fecharPainel" aria-label="Fechar">${ico('fechar')}</button></div><div class="${c.painelCorpo}">${html}</div>`;
  d.addEventListener('click', (e) => { if (e.target === d) fecharPainel(); });
  d.addEventListener('close', () => d.remove());
  document.body.append(d);
  d.showModal();
  aoAbrir?.(d);
  return d;
}
export function fecharPainel() { const d = $('#painel'); if (d) { d.close(); d.remove(); } }
acoes.fecharPainel = fecharPainel;
export function confirmar(titulo, texto, sim, { perigo, extra, nao = 'Voltar' } = {}) {
  return new Promise((ok) => {
    let r = false;
    const d = painel(titulo, h`<form data-local><p>${texto}</p>${extra}<div class="${c.acoesPainel}">${btn(nao, { tipo: 'claro', a: 'fecharPainel' })}${btn(sim, { tipo: perigo ? 'perigo' : '', submit: true })}</div></form>`);
    d.addEventListener('submit', (e) => { e.preventDefault(); e.stopPropagation(); r = Object.fromEntries(new FormData(e.target)); r.sim = true; fecharPainel(); ok(r); });
    d.addEventListener('close', () => { if (!r) ok(false); });
  });
}
export const corCat = (id) => c['cor-' + (categoria(id)?.cor || 'rosa')];
