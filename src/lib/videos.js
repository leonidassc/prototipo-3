// Vídeos que a dona envia. São grandes demais para o localStorage, então ficam no IndexedDB deste navegador.
const NOME = 'app:videos';
const urls = new Map();
const abrir = () => new Promise((ok, erro) => {
  const r = indexedDB.open(NOME, 1);
  r.onupgradeneeded = () => r.result.createObjectStore('v');
  r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error);
});
async function usar(modo, fn) {
  const db = await abrir();
  try {
    return await new Promise((ok, erro) => {
      const t = db.transaction('v', modo); const r = fn(t.objectStore('v'));
      t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => erro(t.error);
    });
  } finally { db.close(); }
}
const soltar = (id) => { if (urls.has(id)) { URL.revokeObjectURL(urls.get(id)); urls.delete(id); } };
export const guardarVideo = (id, arq) => { soltar(id); return usar('readwrite', (o) => o.put(arq, id)); };
export const apagarVideo = (id) => { soltar(id); return usar('readwrite', (o) => o.delete(id)); };
export const limparVideos = () => { [...urls.keys()].forEach(soltar); return usar('readwrite', (o) => o.clear()); };
export async function urlVideo(id) {
  if (!urls.has(id)) { const b = await usar('readonly', (o) => o.get(id)); if (!b) return null; if (!urls.has(id)) urls.set(id, URL.createObjectURL(b)); }
  return urls.get(id);
}
// Tira uma foto do vídeo para usar como capa
export async function capaDoVideo(arq) {
  const u = URL.createObjectURL(arq); const v = document.createElement('video');
  v.muted = true; v.playsInline = true; v.preload = 'auto';
  const espera = (ev) => new Promise((ok, erro) => { const t = setTimeout(() => erro(new Error('tempo')), 8000); v.addEventListener(ev, () => { clearTimeout(t); ok(); }, { once: true }); v.addEventListener('error', () => { clearTimeout(t); erro(new Error('formato')); }, { once: true }); });
  try {
    const leu = espera('loadeddata'); v.src = u; await leu;
    if (!v.videoWidth) throw new Error('sem imagem');
    const foi = espera('seeked'); v.currentTime = Math.min(0.6, (v.duration || 1) / 2); await foi;
    const k = Math.min(1, 480 / v.videoWidth); const cv = document.createElement('canvas');
    cv.width = v.videoWidth * k; cv.height = v.videoHeight * k; cv.getContext('2d').drawImage(v, 0, 0, cv.width, cv.height);
    return cv.toDataURL('image/jpeg', 0.7);
  } finally { v.removeAttribute('src'); v.load(); URL.revokeObjectURL(u); }
}
