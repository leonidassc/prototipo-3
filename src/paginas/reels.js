// Reels: vídeos curtos dos produtos, em tela cheia, passando para cima
import { h, ico, c, cx, btn, foto, reais, coracao, vazio, acoes, nav, $, $$ } from '../ui.js';
import * as L from '../loja.js';
import { urlVideo } from '../lib/videos.js';
import sl from '../estilos/loja.module.css';
import s from '../estilos/reels.module.css';
const { S } = L;

const parado = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let comSom = false;
export const capaReel = (r, opc = {}) => {
  const p = L.produto(r.pid);
  return r.capa ? h`<img src="${r.capa}" alt="" loading="lazy">` : r.video ? h`<img src="./videos/${r.video}.webp" alt="" loading="lazy">` : foto(p.fotos[0], { peq: false, pos: p.pos, ...opc });
};
const midia = (r, p) => (r.video || r.local
  ? h`<video ${r.local ? h`data-local="${r.id}"` : h`src="./videos/${r.video}.mp4"`} poster="${r.capa || `./videos/${r.video}.webp`}" loop muted playsinline preload="none" aria-label="Vídeo: ${p.nome}"></video>`
  : h`<div class="${s.fotoViva}">${foto(p.fotos[0], { peq: false, pos: p.pos, alt: p.nome })}</div>`);

export function reels({ id }) {
  const rs = L.reelsNoAr();
  if (!rs.length) return { titulo: 'Reels', aba: 'reels', topo: 'voltar', html: vazio('video', 'Nenhum vídeo ainda', 'Volte logo: a loja está preparando novidades.', btn('Descobrir produtos', { href: '#/descobrir' })) };
  return { titulo: 'Reels', aba: 'reels', topo: 'nenhum', semRodape: true, depois: () => irPara(id), sempre: ligar, html: h`<h1 class="so-leitor">Reels</h1>
    <button type="button" class="${sl.descVoltar}" data-a="voltar" aria-label="Voltar">${ico('voltar')}</button>
    <div class="${s.feed}" data-feed data-reels tabindex="0" role="region" aria-label="Vídeos de produtos. Use as setas para cima e para baixo.">
    ${rs.map((r) => { const p = L.produto(r.pid); const n = L.disponivel(p); return h`<article class="${s.reel}" data-reel="${r.id}">
      <div class="${s.tela}">${midia(r, p)}<button type="button" class="${s.toque}" data-a="reelPausa" aria-label="Pausar ou tocar">${ico('play')}</button></div>
      <div class="${s.info}">
        <div class="${s.fala}"><p>${r.texto || p.nome}</p>${r.local ? h`<button type="button" class="${s.som}" data-a="reelSom" aria-pressed="${String(comSom)}" aria-label="Som">${ico(comSom ? 'som' : 'mudo')}</button>` : ''}${coracao(p)}</div>
        <div class="${s.produto}"><a href="#/produto/${p.id}">${foto(p.fotos[0], { pos: p.pos })}<span><b>${p.nome}</b><span>${p.de ? h`<s>${reais(p.de)}</s> ` : ''}${reais(p.preco)}</span></span></a>${n ? btn('Comprar', { a: 'rapido', d: { id: p.id } }) : h`<em>Esgotado</em>`}</div>
      </div></article>`; })}</div>
    <div class="${sl.descSetas}"><button type="button" class="${c.redondo}" data-a="feed" data-n="-1" aria-label="Vídeo anterior">${ico('cima')}</button><button type="button" class="${c.redondo}" data-a="feed" data-n="1" aria-label="Próximo vídeo">${ico('baixo')}</button></div>` };
}
function irPara(id) { const f = $('[data-reels]'); const a = id && f && $(`[data-reel="${CSS.escape(id)}"]`, f); if (a) f.scrollTop = a.offsetTop - f.offsetTop; }

/* Só o vídeo que está na tela toca */
let olho = null;
async function tocar(a) {
  a.dataset.vivo = ''; const v = $('video', a); if (!v) return;
  if (v.dataset.local && !v.src) { const u = await urlVideo(v.dataset.local).catch(() => null); if (!u || !v.isConnected) return; v.src = u; }
  if (!('vivo' in a.dataset)) return;
  v.muted = !comSom; try { await v.play(); a.dataset.toca = ''; } catch { delete a.dataset.toca; }
}
const parar = (a) => { delete a.dataset.vivo; delete a.dataset.toca; $('video', a)?.pause(); };
function ligar() {
  olho?.disconnect(); const f = $('[data-reels]'); if (!f) return;
  olho = new IntersectionObserver((es) => es.forEach((e) => {
    const a = e.target;
    if (e.isIntersecting) {
      if (!parado() && !$('#produto')) tocar(a);
      if (nav.tela?.cam.startsWith('/reels') && !$('#produto')) nav.trocarUrl('#/reels/' + a.dataset.reel); // o voltar cai no mesmo vídeo
    } else parar(a);
  }), { root: f, threshold: 0.6 });
  $$('[data-reel]', f).forEach((a) => olho.observe(a));
}
export const pausarTudo = () => $$('[data-reel]').forEach(parar);
acoes.reelPausa = (el) => { const a = el.closest('[data-reel]'); if ('vivo' in a.dataset && ('toca' in a.dataset || !$('video', a))) parar(a); else tocar(a); };
acoes.reelSom = (el) => {
  comSom = !comSom; $$('[data-reels] video').forEach((v) => { v.muted = !comSom; });
  $$('[data-a=reelSom]').forEach((b) => { b.setAttribute('aria-pressed', String(comSom)); b.innerHTML = ico(comSom ? 'som' : 'mudo'); });
  const a = el.closest('[data-reel]'); if (!('toca' in a.dataset)) tocar(a);
};

/* Fileira de capas no início da loja */
export const fileira = () => h`<div class="${cx(c.trilho, s.fileira)}" role="group" aria-label="Reels" tabindex="0">${L.reelsNoAr().map((r) => h`<a href="#/reels/${r.id}">${capaReel(r)}<i>${ico('play')}</i><b>${L.produto(r.pid).nome}</b></a>`)}</div>`;
export const reelDo = (pid) => S.reels.find((r) => r.ativo && r.pid === pid && (r.video || r.local));
