import { h } from './html.js';
const D = {
  inicio: '<path d="M4 11 12 4l8 7v8.5a.5.5 0 0 1-.5.5H15v-6H9v6H4.5a.5.5 0 0 1-.5-.5z"/>',
  busca: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  coracao: '<path d="M12 20S4 15.2 4 9.5A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.5C20 15.2 12 20 12 20z"/>',
  carrinho: '<path d="M5.5 8h13l1 12h-15z"/><path d="M8.5 10V7a3.5 3.5 0 0 1 7 0v3"/>',
  perfil: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-4 3.7-6 7.5-6s6.7 2 7.5 6"/>',
  descobrir: '<rect x="7" y="3.5" width="10" height="17" rx="2.5"/><path d="M3.5 7v10M20.5 7v10"/>',
  voltar: '<path d="M14.5 5 8 12l6.5 7"/>', ir: '<path d="M9.5 5 16 12l-6.5 7"/>',
  cima: '<path d="m5 14.5 7-6.5 7 6.5"/>', baixo: '<path d="m5 9.5 7 6.5 7-6.5"/>',
  fechar: '<path d="m6 6 12 12M18 6 6 18"/>', mais: '<path d="M12 5v14M5 12h14"/>', menos: '<path d="M5 12h14"/>',
  ok: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', filtro: '<path d="M4 7h16M7 12h10M10 17h4"/>',
  caminhao: '<path d="M3 6.5h11v10H3zM14 10h4l3 3.5v3h-7z"/><circle cx="7.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  loja: '<path d="M4.5 10v10h15V10M3 9l2-5h14l2 5c0 1.5-1.2 2.5-2.7 2.5S15 10.5 15 9c0 1.5-1.3 2.5-3 2.5S9 10.5 9 9c0 1.5-1.7 2.5-3.2 2.5S3 10.5 3 9z"/><path d="M10 20v-5h4v5"/>',
  caixa: '<path d="m4 8 8-4 8 4v8.5l-8 4-8-4z"/><path d="m4 8 8 4 8-4M12 12v8.5"/>',
  pix: '<path d="m12 3.5 8.5 8.5-8.5 8.5L3.5 12z"/><path d="M8 12h8"/>',
  cartao: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h3"/>',
  etiqueta: '<path d="M4 4.5h7.5L20 13l-7 7-8.5-8.5z"/><circle cx="8.3" cy="8.7" r="1.2"/>',
  relogio: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.5l3.5 2"/>',
  local: '<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  fone: '<path d="M6 3.5h3l1.5 4.5-2 1.5a12 12 0 0 0 6 6l1.5-2 4.5 1.5v3c0 1.4-1 2.5-2.5 2.5C10.5 20 4 13.5 3.5 6 3.5 4.5 4.6 3.5 6 3.5z"/>',
  lapis: '<path d="m4 20 1-4.5L16.5 4 20 7.5 8.5 19z"/>', lixo: '<path d="M5 7h14M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
  repetir: '<path d="M5 9.5A7.5 7.5 0 0 1 19 10M19 5v5h-5M19 14.5A7.5 7.5 0 0 1 5 14M5 19v-5h5"/>',
  sair: '<path d="M14 4.5H5v15h9M10 12h10.5M17 8.5l3.5 3.5-3.5 3.5"/>',
  gente: '<circle cx="9" cy="8.5" r="3.5"/><path d="M3 19.5c.6-3.4 2.8-5 6-5s5.4 1.6 6 5M15.5 5.3a3.5 3.5 0 0 1 0 6.4M17.5 15c2 .7 3.1 2.2 3.5 4.5"/>',
  grade: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
  estoque: '<path d="M4 20V9l8-5 8 5v11"/><path d="M8 20v-7h8v7M8 16.5h8"/>',
  escudo: '<path d="M12 3.5 5 6v5.5c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/><path d="m9 12 2.2 2.2L15 10.5"/>',
  copiar: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5v-3a1 1 0 0 0-1-1h-9a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h3"/>',
  foto: '<rect x="3.5" y="6" width="17" height="13" rx="2.5"/><circle cx="12" cy="12.5" r="3.5"/><path d="M8.5 6 10 4h4l1.5 2"/>',
  alerta: '<path d="M12 4 2.5 20h19z"/><path d="M12 10v4.5M12 17.2v.1"/>',
  olho: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  chat: '<path d="M4 5h16v11H11l-4.5 4V16H4z"/>', dinheiro: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.8"/>',
};
const brutos = Object.fromEntries(Object.entries(D).map(([k, v]) => {
  const t = [`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${v}</svg>`]; t.raw = t; return [k, h(t)];
}));
export const ico = (n) => brutos[n] || '';
