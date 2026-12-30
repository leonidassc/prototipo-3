// Modelo de HTML que escapa tudo o que vem de fora.
class Seguro { constructor(s) { this.s = s; } toString() { return this.s; } }
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const val = (v) => (v instanceof Seguro ? v.s : Array.isArray(v) ? v.map(val).join('') : v == null || v === false || v === true ? '' : esc(v));
export const h = (s, ...vs) => new Seguro(s.reduce((t, x, i) => t + x + (i < vs.length ? val(vs[i]) : ''), ''));
