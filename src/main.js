import './estilos/base.css';
import { h, ico, c, cx, $, $$, acoes, formularios, nav, foto, reais, btn, toast, fecharPainel, confirmar, mostrarErro, corCat } from './ui.js';
import * as L from './loja.js';
import * as Loja from './paginas/loja.js';
import * as Check from './paginas/checkout.js';
import * as Conta from './paginas/conta.js';
import * as Dona from './paginas/dona.js';
import m from './estilos/moldura.module.css';

const { S } = L;
const app = $('#app');
const grande = matchMedia('(min-width: 900px)');
L.carregar();

/* ---------- Rotas ---------- */
const ROTAS = [
  [/^\/$/, Loja.inicio], [/^\/buscar$/, Loja.catalogo], [/^\/descobrir$/, Loja.descobrir], [/^\/produto\/(?<id>[\w-]+)$/, Loja.produto],
  [/^\/favoritos$/, Loja.favoritos], [/^\/carrinho$/, Loja.carrinho],
  [/^\/checkout\/(?<passo>\w+)$/, Check.etapa], [/^\/pagar\/(?<cod>[\w-]+)$/, Check.pagamento], [/^\/confirmado\/(?<cod>[\w-]+)$/, Check.confirmado],
  [/^\/perfil$/, Conta.perfil], [/^\/entrar$/, Conta.entrar], [/^\/criar-conta$/, Conta.criar], [/^\/pedidos$/, Conta.pedidos], [/^\/pedido\/(?<cod>[\w-]+)$/, Conta.pedido],
  [/^\/enderecos$/, Conta.enderecos], [/^\/dados$/, Conta.dados], [/^\/acompanhar(?:\/(?<cod>[^/]+))?$/, Conta.acompanhar],
  [/^\/trocas$/, Conta.trocas], [/^\/privacidade$/, Conta.privacidade], [/^\/contato$/, Conta.contato],
  [/^\/dona$/, Dona.inicio, 1], [/^\/dona\/pedidos$/, Dona.pedidos, 1], [/^\/dona\/pedido\/(?<cod>[\w-]+)$/, Dona.pedido, 1], [/^\/dona\/produtos$/, Dona.produtos, 1],
  [/^\/dona\/categorias$/, Dona.categorias, 1], [/^\/dona\/estoque$/, Dona.estoque, 1], [/^\/dona\/clientes$/, Dona.clientes, 1], [/^\/dona\/loja$/, Dona.dadosLoja, 1],
];
function lerUrl(hash = location.hash) {
  const [cam, qs = ''] = (hash.replace(/^#/, '') || '/').split('?');
  return { cam: cam || '/', q: Object.fromEntries(new URLSearchParams(qs)) };
}
function resolver({ cam, q }) {
  for (const [re, fn, daDona] of ROTAS) {
    const r = cam.match(re);
    if (r) return daDona && !L.dona() ? Dona.login() : fn({ ...r.groups, q });
  }
  return { titulo: 'Página não encontrada', topo: 'voltar', html: h`<div class="${c.vazio}"><i>${ico('busca')}</i><h1>Página não encontrada</h1><p>O endereço mudou ou não existe.</p>${btn('Ir para o início', { href: '#/' })}</div>` };
}

/* ---------- Molduras ---------- */
const selo = (n, tipo) => h`<em data-selo="${tipo}" ${n ? '' : h`hidden`}>${n}</em>`;
const campoBusca = (q) => h`<form class="${m.busca}" role="search" data-f="busca">${ico('busca')}<input type="search" name="q" data-busca data-k="busca" value="${q || ''}" placeholder="Buscar batom, perfume, bolsa" aria-label="Buscar produtos" autocomplete="off" enterkeyhint="search"><div class="${m.sugestoes}" data-sugestoes hidden></div></form>`;
const rodape = () => h`<footer class="${m.rodape}"><div><nav aria-label="Ajuda"><a href="#/acompanhar">Acompanhar pedido</a><a href="#/trocas">Trocas</a><a href="#/privacidade">Privacidade</a><a href="#/contato">Contato</a><a href="#/dona">Painel da dona</a></nav>
  <p>${S.loja.nome} ${S.loja.endereco}, ${S.loja.cidade}</p><p><b>Protótipo: nenhuma compra é real</b></p><button type="button" class="${c.link}" data-a="reiniciar">Reiniciar demonstração</button></div></footer>`;
const itemBarra = (href, i, t, on, extra) => h`<a href="${href}" ${on ? h`aria-current="page"` : ''}><span>${ico(i)}${extra}</span>${t}</a>`;

function molduraLoja(t, q) {
  const aba = t.aba;
  return h`<a class="pular" href="#conteudo" data-pular>Pular para o conteúdo</a>
  <header class="${cx(m.topo, m['topo-' + (t.topo || 'titulo')])}">
    ${S.loja.aviso ? h`<p class="${m.avisoTopo}">${S.loja.aviso}</p>` : ''}
    <div class="${m.linhaTopo}">
      ${['voltar', 'checkout'].includes(t.topo) ? h`<button type="button" class="${cx(c.redondo, m.voltar)}" data-a="voltar" aria-label="Voltar">${ico('voltar')}</button>` : ''}
      <a href="#/" class="${m.marca}" aria-label="${S.loja.nome}, ir para o início"><img src="./logo.png" alt="" width="48" height="48"><b>${S.loja.nome}</b></a>
      <p class="${m.tituloCel}" aria-hidden="true">${t.titulo}</p>
      ${t.topo === 'checkout' ? h`<p class="${m.seguro}">${ico('escudo')}Compra simulada</p>` : h`${campoBusca(q.q)}
      <nav class="${m.atalhos}" aria-label="Sua conta">${itemBarra('#/perfil', 'perfil', L.cliente() ? L.cliente().nome.split(' ')[0] : 'Entrar', aba === 'perfil')}${itemBarra('#/favoritos', 'coracao', 'Favoritos', aba === 'favoritos', selo(L.favoritos().length, 'fav'))}${itemBarra('#/carrinho', 'carrinho', 'Carrinho', aba === 'carrinho', selo(L.qtdCarrinho(), 'carrinho'))}</nav>`}
    </div>
    ${t.topo === 'checkout' ? '' : h`<nav class="${m.cats}" aria-label="Seções da loja"><a href="#/descobrir" ${aba === 'descobrir' ? h`aria-current="page"` : ''}>Descobrir</a>${L.catsAtivas().map((k) => h`<a href="#/buscar?cat=${k.id}" class="${corCat(k.id)}" ${q.cat === k.id ? h`aria-current="page"` : ''}>${k.nome}</a>`)}<a href="#/buscar?oferta=1" ${q.oferta && !q.cat ? h`aria-current="page"` : ''}>Ofertas</a></nav>`}
  </header>
  <main id="conteudo" class="${cx(m.principal, t.semRodape && m.cheio)}" tabindex="-1">${t.html}</main>
  ${t.semRodape ? '' : rodape()}
  ${t.layout === 'checkout' ? '' : h`<nav class="${m.barra}" aria-label="Menu principal">${itemBarra('#/', 'inicio', 'Início', aba === 'inicio')}${itemBarra('#/buscar', 'busca', 'Buscar', aba === 'buscar')}${itemBarra('#/favoritos', 'coracao', 'Favoritos', aba === 'favoritos', selo(L.favoritos().length, 'fav'))}${itemBarra('#/carrinho', 'carrinho', 'Carrinho', aba === 'carrinho', selo(L.qtdCarrinho(), 'carrinho'))}${itemBarra('#/perfil', 'perfil', 'Perfil', aba === 'perfil')}</nav>`}`;
}
function molduraDona(t) {
  const n = S.pedidos.filter((p) => ['pago', 'separando'].includes(p.status)).length;
  const it = [['', 'inicio', 'Início', 'inicio'], ['/pedidos', 'caixa', 'Pedidos', 'pedidos'], ['/produtos', 'etiqueta', 'Produtos', 'produtos'], ['/estoque', 'estoque', 'Estoque', 'estoque']];
  const link = ([u, i, r, a]) => itemBarra('#/dona' + u, i, r, t.aba === a, a === 'pedidos' ? selo(n, 'dona') : '');
  return h`<a class="pular" href="#conteudo" data-pular>Pular para o conteúdo</a><div class="${m.dona}">
    <aside class="${m.menuDona}"><a href="#/dona" class="${m.marca}"><img src="./logo.png" alt="" width="48" height="48"><b>Minha loja</b></a><nav aria-label="Painel da dona">${it.map(link)}${link(['/clientes', 'gente', 'Clientes', 'clientes'])}${link(['/loja', 'loja', 'Dados da loja', 'loja'])}</nav><div>${itemBarra('#/', 'olho', 'Ver a loja')}<button type="button" data-a="sairDona"><span>${ico('sair')}</span>Sair</button></div></aside>
    <div class="${m.corpoDona}"><header class="${m.topoDona}"><img src="./logo.png" alt="" width="36" height="36"><p>Painel da dona</p><a href="#/">Ver a loja</a></header><main id="conteudo" tabindex="-1">${t.html}</main>
    <footer class="${m.rodapeDona}"><b>Protótipo: nenhuma compra é real</b><button type="button" class="${c.link}" data-a="reiniciar">Reiniciar demonstração</button></footer></div>
    <nav class="${cx(m.barra, m.barraDona)}" aria-label="Menu do painel">${it.map(link)}<button type="button" data-a="maisDona" ${['clientes', 'loja'].includes(t.aba) ? h`aria-current="page"` : ''}><span>${ico('grade')}</span>Mais</button></nav></div>`;
}

/* ---------- Desenho ---------- */
let fundo = null;       // endereço que está atrás do painel de produto
let ultimo = null;      // último endereço desenhado
let porClique = false;  // navegação nova (vai ao topo) ou voltar do navegador (mantém a rolagem)
let passos = 0;
const rolagem = {};

function desenhar({ manter } = {}) {
  const u = lerUrl(); const ehProduto = u.cam.startsWith('/produto/');
  if (ehProduto && !grande.matches) return painelProduto(u, manter);
  const tinhaPainel = fecharProduto();
  const t = resolver(u);
  if (t.desvio) return void ir(t.desvio, true);
  nav.tela = { nome: t.nome, cam: u.cam, q: u.q, voltar: t.voltar };
  const aqui = location.hash || '#/';
  const mesmo = manter || (tinhaPainel && fundo === aqui);
  pintar(t, u, mesmo);
  if (!mesmo) { scrollTo(0, porClique ? 0 : rolagem[aqui] || 0); if (ultimo) $('#conteudo')?.focus({ preventScroll: true }); }
  porClique = false; fundo = aqui; ultimo = aqui;
}
function pintar(t, u, mesmo) {
  const y = scrollY; const foco = document.activeElement?.dataset?.k; const sel = foco && document.activeElement.selectionStart;
  const lados = mesmo ? $$('[data-feed], .' + c.trilho, app).map((x) => [x.scrollLeft, x.scrollTop]) : [];
  document.title = `${t.titulo} | ${S.loja.nome}`;
  document.body.dataset.tela = t.layout || 'loja';
  app.innerHTML = t.layout === 'dona' ? molduraDona(t) : molduraLoja(t.layout === 'login' ? { ...t, topo: 'voltar', voltar: '#/' } : t, u.q);
  $$('nav [aria-current=true]', app).forEach((x) => { const n = x.parentElement; if (n.scrollWidth > n.clientWidth) n.scrollLeft = x.offsetLeft - n.offsetLeft - 60; });
  if (!mesmo) return;
  $$('[data-feed], .' + c.trilho, app).forEach((x, i) => { if (lados[i]) [x.scrollLeft, x.scrollTop] = lados[i]; });
  scrollTo(0, y); voltarFoco(foco, sel);
}
function voltarFoco(k, sel, raiz = document) {
  if (!k) return; const el = $(`[data-k="${CSS.escape(k)}"]`, raiz); if (!el) return;
  el.focus({ preventScroll: true }); if (sel != null && el.setSelectionRange) try { el.setSelectionRange(sel, sel); } catch { /* campo sem cursor */ }
}
function painelProduto(u, manter) {
  if (!fundo || !app.innerHTML) { // chegou direto pelo link: mostra o início atrás
    fundo = '#/'; pintar(Loja.inicio(), { q: {} }); nav.tela = { cam: '/', q: {} };
  }
  const id = u.cam.split('/')[2]; const p = L.produto(id);
  if (!L.noAr(p)) { const t = Loja.produto({ id }); fecharProduto(); pintar(t, u); fundo = null; ultimo = location.hash; return; }
  let d = $('#produto');
  const foco = document.activeElement?.dataset?.k; const y = $('[data-corpo]', d || app)?.scrollTop || 0;
  if (!d) {
    d = document.createElement('dialog'); d.id = 'produto'; d.className = cx(c.painel, c.painelProduto); d.setAttribute('aria-label', 'Produto');
    d.addEventListener('cancel', (e) => { e.preventDefault(); voltar(); });
    d.addEventListener('click', (e) => { if (e.target === d) voltar(); });
    document.body.append(d); d.showModal();
  }
  d.innerHTML = h`<button type="button" class="${cx(c.redondo, c.fecharP)}" data-a="voltar" aria-label="Fechar produto" autofocus>${ico('fechar')}</button><div data-corpo class="${c.corpoProduto}">${Loja.conteudoProduto(p, true)}</div>`;
  document.title = `${p.nome} | ${S.loja.nome}`;
  if (manter) { $('[data-corpo]', d).scrollTop = y; voltarFoco(foco, null, d); } else { L.marcarVisto(id); $('.' + c.fecharP, d).focus(); }
  ultimo = location.hash; porClique = false;
}
function fecharProduto() { const d = $('#produto'); if (!d) return false; d.close(); d.remove(); return true; }

function ir(hash, trocar) {
  if (location.hash === hash || (hash === '#/' && !location.hash)) return desenhar();
  porClique = true; fecharPainel();
  if (trocar) { history.replaceState(null, '', hash); mudou(); } else { passos++; location.hash = hash; }
}
function voltar() {
  const destino = nav.tela?.voltar;
  if ($('#produto')) return passos > 0 ? history.back() : ir(fundo && !fundo.startsWith('#/produto') ? fundo : '#/', true);
  if (destino) return ir(destino);
  return passos > 0 ? history.back() : ir('#/');
}
function selos() {
  const n = { fav: L.favoritos().length, carrinho: L.qtdCarrinho() };
  $$('[data-selo]').forEach((x) => { const v = n[x.dataset.selo]; if (v == null) return; x.textContent = v; x.hidden = !v; });
}
Object.assign(nav, { ir, voltar, selos, atualizar: (zera) => desenhar({ manter: !zera }) });

let anterior = location.hash || '#/';
function mudou() {
  fecharPainel();
  desenhar();
  const u = lerUrl(); if (u.cam.startsWith('/produto/') && grande.matches && L.produto(u.cam.split('/')[2])) L.marcarVisto(u.cam.split('/')[2]);
  anterior = location.hash || '#/';
}
history.scrollRestoration = 'manual';
addEventListener('scroll', () => { if (!$('#produto') && anterior === (location.hash || '#/')) rolagem[anterior] = scrollY; }, { passive: true });
addEventListener('hashchange', mudou);
addEventListener('popstate', () => { if (!porClique) passos = Math.max(0, passos - 1); });
grande.addEventListener('change', () => { fecharProduto(); desenhar(); });
addEventListener('storage', (e) => { // outra aba mudou: loja e painel da dona ficam iguais
  if (e.key && !e.key.startsWith('app:')) return;
  L.recarregar();
  if ($('#painel') || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) && document.activeElement.type !== 'radio') { selos(); return; }
  desenhar({ manter: true });
});

/* ---------- Eventos ---------- */
document.addEventListener('click', async (e) => {
  const pular = e.target.closest('[data-pular]');
  if (pular) { e.preventDefault(); $('#conteudo').focus(); return; }
  const link = e.target.closest('a[href^="#/"]');
  if (link && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
    e.preventDefault(); try { $('#toast').hidePopover(); } catch { /* fechado */ }
    return ir(link.getAttribute('href'), 'troca' in link.dataset);
  }
  const el = e.target.closest('[data-a]');
  if (!el) { if (!e.target.closest('[data-f=busca]')) fecharSugestoes(); return; }
  try { await acoes[el.dataset.a]?.(el, e); } catch (x) { toast(x.message, { ruim: true }); }
});
document.addEventListener('submit', (e) => {
  const f = e.target; e.preventDefault();
  const d = Object.fromEntries(new FormData(f));
  try { mostrarErro(f); formularios[f.dataset.f]?.(d, f); } catch (x) { if (!(x instanceof L.ErroCampo)) console.warn(x); mostrarErro(f, x); }
});
document.addEventListener('change', (e) => {
  const t = e.target; const d = t.dataset;
  if (d.opcao) { Loja.escolher(d.opcao, t.value); desenhar({ manter: true }); }
  else if (d.metodo) Check.trocarMetodo(d.metodo, t.value);
  else if ('ordem' in d) ir(Loja.url(nav.tela.q, { ord: t.value }), true);
  else if (d.separar) { L.marcarSeparado(d.separar, t.value); desenhar({ manter: true }); }
  else if ('arquivo' in d) Dona.receberArquivo(t);
  else if (t.form?.id === 'filtros-lado') t.form.requestSubmit();
});
const mascaras = {
  tel: (n) => { n = n.slice(0, 11); if (n.length < 3) return n; const meio = n.length > 10 ? 7 : 6; return `(${n.slice(0, 2)}) ${n.slice(2, meio)}${n.length > meio ? '-' + n.slice(meio) : ''}`; },
  cep: (n) => { n = n.slice(0, 8); return n.length > 5 ? `${n.slice(0, 5)}-${n.slice(5)}` : n; },
};
let espera;
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.hasAttribute('aria-invalid')) { t.removeAttribute('aria-invalid'); const er = $(`[data-erro="${t.name}"]`, t.form); if (er) er.textContent = ''; }
  if (t.dataset.mascara && t.selectionStart === t.value.length) {
    t.value = mascaras[t.dataset.mascara](t.value.replace(/\D/g, ''));
    if (t.dataset.mascara === 'cep' && t.value.startsWith('14730')) { const cid = $('[name=cidade]', t.form); if (cid && !cid.value) cid.value = 'Monte Azul Paulista'; }
  }
  if ('busca' in t.dataset) {
    if (nav.tela.cam === '/buscar') { nav.tela.q = { ...nav.tela.q, q: t.value.trim() }; history.replaceState(null, '', Loja.url(nav.tela.q)); fundo = ultimo = anterior = location.hash; Loja.soResultados(nav.tela.q); } else sugerir(t);
  }
  if ('buscaDona' in t.dataset) { clearTimeout(espera); espera = setTimeout(() => { const q = new URLSearchParams(Object.entries({ ...nav.tela.q, q: t.value }).filter(([, v]) => v)); history.replaceState(null, '', `#${nav.tela.cam}${String(q) ? '?' + q : ''}`); fundo = ultimo = anterior = location.hash; desenhar({ manter: true }); }, 180); }
});
function sugerir(t) {
  const cx2 = $('[data-sugestoes]', t.form); const q = t.value.trim();
  if (q.length < 2) return fecharSugestoes();
  const r = L.buscar({ q }).slice(0, 5); const ks = L.catsAtivas().filter((k) => L.semAcento(k.nome).includes(L.semAcento(q)));
  cx2.innerHTML = h`${ks.map((k) => h`<a href="#/buscar?cat=${k.id}">${ico('grade')}<span>${k.nome}</span></a>`)}${r.map((p) => h`<a href="#/produto/${p.id}">${foto(p.fotos[0], { pos: p.pos })}<span>${p.nome}</span><b>${reais(p.preco)}</b></a>`)}${!r.length && !ks.length ? h`<p>Nada encontrado para “${q}”</p>` : ''}`;
  cx2.hidden = false;
}
function fecharSugestoes() { $$('[data-sugestoes]').forEach((x) => { x.hidden = true; }); }
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') fecharSugestoes();
  const caixa = e.target.closest?.('[data-f=busca]');
  if (caixa && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
    const it = [$('input', caixa), ...$$('[data-sugestoes]:not([hidden]) a', caixa)]; const i = it.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1);
    if (it[i]) { e.preventDefault(); it[i].focus(); }
  }
  if (e.target.matches?.('[data-feed]') && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp'].includes(e.key)) { e.preventDefault(); acoes.feed({ dataset: { n: /Down/.test(e.key) ? 1 : -1 } }); }
});
formularios.busca = (d) => { document.activeElement?.blur(); if (nav.tela.cam !== '/buscar') ir(Loja.url({ q: d.q.trim() })); };
acoes.voltar = voltar;
acoes.reiniciar = async () => {
  if (!(await confirmar('Reiniciar demonstração?', 'Apaga contas, pedidos e mudanças feitas neste navegador e volta tudo ao começo.', 'Reiniciar', { perigo: true }))) return;
  L.reiniciar(); fundo = null; ir('#/', true); toast('Demonstração reiniciada');
};
mudou();
