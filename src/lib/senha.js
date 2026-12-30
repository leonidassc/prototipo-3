// SHA-256 em JavaScript puro: funciona até abrindo o arquivo direto do computador.
// É uma demonstração. Uma loja real confere a senha no servidor.
const K = [];
const H0 = [];
(function constantes() {
  const primo = (n) => { for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  const frac = (x) => ((x - Math.floor(x)) * 4294967296) | 0;
  for (let n = 2; K.length < 64; n++) {
    if (!primo(n)) continue;
    if (H0.length < 8) H0.push(frac(Math.sqrt(n)));
    K.push(frac(Math.cbrt(n)));
  }
})();
const gira = (x, n) => (x >>> n) | (x << (32 - n));

export function sha256(texto) {
  const b = [...new TextEncoder().encode(texto)];
  const bits = b.length * 8;
  b.push(0x80);
  while (b.length % 64 !== 56) b.push(0);
  b.push(0, 0, 0, 0, (bits >>> 24) & 255, (bits >>> 16) & 255, (bits >>> 8) & 255, bits & 255);
  const H = H0.slice();
  const w = new Array(64);
  for (let i = 0; i < b.length; i += 64) {
    for (let t = 0; t < 16; t++) w[t] = (b[i + t * 4] << 24) | (b[i + t * 4 + 1] << 16) | (b[i + t * 4 + 2] << 8) | b[i + t * 4 + 3];
    for (let t = 16; t < 64; t++) {
      const x = w[t - 15], y = w[t - 2];
      w[t] = (w[t - 16] + (gira(x, 7) ^ gira(x, 18) ^ (x >>> 3)) + w[t - 7] + (gira(y, 17) ^ gira(y, 19) ^ (y >>> 10))) | 0;
    }
    let [a, c, d, e, f, g, h, j] = H;
    for (let t = 0; t < 64; t++) {
      const t1 = (j + (gira(f, 6) ^ gira(f, 11) ^ gira(f, 25)) + ((f & g) ^ (~f & h)) + K[t] + w[t]) | 0;
      const t2 = ((gira(a, 2) ^ gira(a, 13) ^ gira(a, 22)) + ((a & c) ^ (a & d) ^ (c & d))) | 0;
      j = h; h = g; g = f; f = (e + t1) | 0; e = d; d = c; c = a; a = (t1 + t2) | 0;
    }
    [a, c, d, e, f, g, h, j].forEach((v, k) => { H[k] = (H[k] + v) | 0; });
  }
  return H.map((v) => (v >>> 0).toString(16).padStart(8, '0')).join('');
}

const mistura = (senha, sal) => { let h = sal + senha; for (let i = 0; i < 300; i++) h = sha256(sal + h); return h; };
export function embaralhar(senha) {
  const sal = Math.random().toString(36).slice(2, 12);
  return `${sal}$${mistura(senha, sal)}`;
}
export function confere(senha, guardada) {
  const [sal, h] = String(guardada).split('$');
  return mistura(senha, sal) === h;
}
