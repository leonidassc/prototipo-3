// Estado e regras da loja. Tudo fica no localStorage, em chaves "app:".
import { produtosIniciais, categoriasIniciais, contasIniciais, lojaInicial, pedidosExemplo, convidadas, PROCURA, validadeInicial, reelsIniciais } from './dados.js';
import { embaralhar, confere } from './lib/senha.js';
import { limparVideos } from './lib/videos.js';

const VERSAO = 3;
const DIA = 86400000;
const CHAVES = ['produtos', 'categorias', 'contas', 'pedidos', 'movimentos', 'loja', 'carrinho', 'favoritos', 'vistos', 'cupom', 'sessao', 'sessaoDona', 'rascunho', 'dia', 'reels', 'agenda', 'visitas', 'brindes', 'resgates'];
export const S = {};

const memoria = {}; // reserva, caso o navegador bloqueie o localStorage
const ler = (k) => { try { return JSON.parse(localStorage.getItem('app:' + k)); } catch { return memoria[k] ?? null; } };
export function salvar(...ks) {
  for (const k of ks) {
    try { localStorage.setItem('app:' + k, JSON.stringify(S[k])); } catch (e) {
      memoria[k] = S[k];
      if (e?.name === 'QuotaExceededError') throw new Error('Não há mais espaço no navegador. Use uma foto menor ou reinicie a demonstração.');
    }
  }
}

const agora = () => new Date().toISOString();
const inicioDoDia = (d = new Date()) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const uid = () => Math.random().toString(36).slice(2, 9);
export const semAcento = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/* ---------- Início e reinício ---------- */
export function carregar() {
  if (ler('versao') !== VERSAO || !ler('produtos')) return semear();
  for (const k of CHAVES) S[k] = ler(k);
  S.agenda ||= []; S.visitas ||= []; S.brindes ||= []; S.resgates ||= [];
  renovarExemplos(); exemplosPagamento(); exemplosDesconto(); exemplosClientes(); exemplosFidelidade(); exemplosBrindes();
}
export function reiniciar() {
  try { Object.keys(localStorage).filter((k) => k.startsWith('app:')).forEach((k) => localStorage.removeItem(k)); } catch { /* sem acesso */ }
  limparVideos().catch(() => {});
  semear();
}
function semear() {
  const hoje = Date.now();
  Object.assign(S, {
    produtos: produtosIniciais(), categorias: structuredClone(categoriasIniciais),
    contas: contasIniciais(embaralhar).map((c) => ({ ...c, criada: new Date(hoje + c.criada * DIA).toISOString() })),
    pedidos: [], movimentos: [], loja: { ...lojaInicial }, carrinho: [], favoritos: [], vistos: [],
    cupom: null, sessao: null, sessaoDona: null, rascunho: {}, dia: inicioDoDia().toISOString(), reels: structuredClone(reelsIniciais), agenda: [], visitas: [], brindes: [], resgates: [],
  });
  S.produtos.forEach((p, i) => p.vars.forEach((v) => { v.lotes = validadeInicial(p, v, i).map(([d, qtd]) => ({ ate: somaDias(d), qtd, exemplo: true })); }));
  pedidosExemplo.forEach((p, i) => S.pedidos.push(montarExemplo(p, i)));
  historicoExemplo();
  S.pedidos.sort((a, b) => b.em.localeCompare(a.em));
  // Os pedidos de exemplo já saíram do estoque inicial; só os não pagos ficam reservados.
  S.pedidos.filter((p) => p.status === 'aguardando').forEach((p) => p.itens.forEach((i) => { acharVar(i.pid, i.vid).v.reservado += i.qtd; }));
  const mov = (dias, tipo, pid, n, qtd, obs) => S.movimentos.push({ id: uid(), em: new Date(hoje - dias * DIA - 3600000).toISOString(), tipo, pid, vid: `${pid}-${n}`, qtd, obs, nome: produto(pid).nome, varNome: produto(pid).vars[n - 1].nome, valor: tipo === 'loja' ? -qtd * produto(pid).preco : 0, exemplo: true });
  mov(1, 'loja', 'gloss-beijo', 1, -2, ''); mov(2, 'entrada', 'scrunchie', 1, 20, 'Reposição'); mov(3, 'perda', 'esmalte-dupla', 1, -1, 'Frasco quebrado'); mov(5, 'entrada', 'batom-matte', 1, 12, 'Reposição');
  exemplosPagamento(); exemplosDesconto(); exemplosClientes(); exemplosFidelidade(); exemplosBrindes(); salvar(...CHAVES);
  try { localStorage.setItem('app:versao', JSON.stringify(VERSAO)); } catch { /* memória */ }
}
function montarExemplo([dias, quem, itens, ent, metodo, status, rastreio], i, extra = {}) {
  const c = quem.nome ? quem : S.contas.find((x) => x.id === quem);
  const base = extra.quando || Math.min(Date.now() - dias * DIA - (i + 1) * 60000, dias === 0 ? Date.now() - (4 - i) * 60000 : Infinity);
  const itensP = itens.split('|').map((t) => { const [pid, n, q] = t.split(':'); const p = produto(pid); const v = p.vars[n - 1]; return { pid, vid: v.id, nome: p.nome, varNome: v.nome, preco: p.preco, foto: p.fotos[0], pos: p.pos, qtd: +q }; });
  const e = opcoesEntrega(itensP.reduce((t, x) => t + x.preco * x.qtd, 0)).find((x) => x.id === ent);
  const passos = ['aguardando', 'pago', 'separando', 'pronto', 'enviado', 'entregue'].filter((s) => !(ent === 'retirada' && s === 'enviado'));
  const ate = status === 'cancelado' ? 1 : passos.indexOf(status) + 1;
  const folga = status === 'entregue' ? Math.min(7, Math.max(1, dias - 1)) * DIA * 0.8 / 6 : 15000;
  const hist = passos.slice(0, ate).map((s, k) => ({ status: s, em: new Date(base + (k > 1 ? k * folga * 1.2 : k * Math.min(folga, 180000))).toISOString() }));
  if (status === 'cancelado') hist.push({ status, em: new Date(base + 3600000).toISOString(), obs: 'Cancelado pela cliente' });
  const p = {
    cod: extra.cod || 'CHG-' + ['A7K2M', 'B4N9P', 'C3R8T', 'D6V2X', 'E9H4J', 'F2L7Q', 'G5S3W', 'H8Y6Z', 'J2A4C', 'K7D9E', 'L3F5G', 'M6H8K', 'N9J2L', 'P4M7R', 'Q8T3V', 'R5W6X'][i],
    em: new Date(base).toISOString(), contaId: c.id, cliente: { nome: c.nome, email: c.email, tel: c.tel },
    endereco: ent === 'retirada' ? null : { ...(c.enderecos[0] || { cep: '14730-000', rua: 'Rua do Exemplo', num: '10', comp: '', bairro: 'Centro', cidade: 'Monte Azul Paulista', uf: 'SP' }) },
    entrega: { id: e.id, nome: e.nome, preco: e.preco }, itens: itensP, cupom: null, desconto: 0,
    pagamento: { metodo, status: status === 'aguardando' ? 'pendente' : status === 'cancelado' ? 'nao_pago' : 'aprovado' },
    status, envio: { status: envioDe(status), rastreio: rastreio || '' }, historico: hist, exemplo: true, separados: [],
  };
  return p;
}
// Formas de pagamento e vendas no balcão de exemplo. Quem já tinha dados guardados recebe só isto, sem perder nada.
function exemplosPagamento() {
  if (S.loja.exPagamento) return;
  S.pedidos.filter((p) => p.exemplo && p.pagamento.metodo === 'cartao').forEach((p, i) => { p.pagamento.parcelas = Math.min(1 + (i % 3), maxParcelas(totais(p).total)); });
  S.movimentos.forEach((m) => { if (m.exemplo && m.tipo === 'loja' && !m.pag) m.pag = 'dinheiro'; });
  const vende = (dias, pid, n, qtd, pag, parcelas = 1) => { const p = produto(pid); const v = p?.vars[n - 1]; if (v) S.movimentos.push({ id: uid(), em: new Date(Date.now() - dias * DIA - 5400000).toISOString(), tipo: 'loja', pid, vid: v.id, nome: p.nome, varNome: v.nome, qtd: -qtd, obs: '', valor: qtd * p.preco, pag, parcelas, exemplo: true }); };
  vende(1, 'esmalte-dupla', 2, 1, 'pix'); vende(2, 'bolsa-rosa', 1, 1, 'credito', 3); vende(3, 'batom-matte', 2, 2, 'debito'); vende(4, 'scrunchie', 1, 3, 'dinheiro'); vende(6, 'perfume-rosa', 1, 1, 'credito', 2); vende(8, 'creme-maos', 1, 1, 'dinheiro'); vende(11, 'paleta-sombras', 1, 1, 'credito'); vende(15, 'gloss-beijo', 2, 2, 'pix');
  S.movimentos.sort((a, b) => b.em.localeCompare(a.em)); S.loja.exPagamento = true; salvar('pedidos', 'movimentos', 'loja');
}
// Descontos de exemplo: o preço cheio de cada item, alguns cupons e um desconto no balcão. Roda uma vez só.
function exemplosDesconto() {
  if (S.loja.exDesconto) return;
  const inicial = new Map(produtosIniciais().map((p) => [p.id, p])); const cheio = (pid, preco) => { const p = inicial.get(pid); return p?.de && p.preco === preco ? p.de : null; };
  const ex = S.pedidos.filter((p) => p.exemplo);
  ex.forEach((p) => p.itens.forEach((i) => { if (i.de === undefined) i.de = cheio(i.pid, i.preco); }));
  ex.filter((p) => p.status === 'entregue' && p.pagamento.metodo === 'pix' && !p.cupom && p.entrega.preco).forEach((p, i) => { if (i % 4 === 0) { p.cupom = 'CHEGUEI10'; p.desconto = Math.round(totais(p).subtotal * 0.1); } });
  S.movimentos.filter((m) => m.exemplo && m.tipo === 'loja').forEach((m) => {
    m.de = cheio(m.pid, m.valor / -m.qtd);
    if (m.pid === 'paleta-sombras' && !m.desc) { m.desc = 590; m.valor -= 590; }
  });
  S.loja.exDesconto = true; salvar('pedidos', 'movimentos', 'loja');
}
// Clientes cadastradas à mão e 30 dias de visitas ao site, de exemplo. Roda uma vez só.
function exemplosClientes() {
  if (S.loja.exClientes) return;
  const nova = (nome, n, canal, obs) => { const a = { id: 'a-' + uid(), nome, tel: `(17) 90000-02${n}`, email: '', canal, obs, criada: agora() }; S.agenda.push(a); return a; };
  const lucia = nova('Lúcia Exemplo', '01', 'whats', 'Pede pelo WhatsApp e busca no fim do dia.'); const marina = nova('Marina Modelo', '02', 'pessoal', 'Gosta de provar os tons na loja.'); nova('Nair Teste', '03', 'whats', '');
  const liga = (pid, a) => { const m = S.movimentos.find((x) => x.exemplo && x.tipo === 'loja' && x.pid === pid && !x.cliente); if (m) Object.assign(m, { cliente: a.id, quem: a.nome }); };
  liga('bolsa-rosa', lucia); liga('paleta-sombras', lucia); liga('batom-matte', marina); liga('creme-maos', marina);
  let semente = 77; const sorte = () => { semente = (semente * 1103515245 + 12345) % 2147483648; return semente / 2147483648; };
  const peso = { ...PROCURA, 'perfume-noite': 9, 'bolsa-limao': 4, 'paleta-sombras': 4 }; const lista = Object.entries(peso).filter(([id]) => produto(id)); const total = lista.reduce((t, [, p]) => t + p, 0);
  const sorteia = () => { let x = sorte() * total; return lista.find(([, p]) => (x -= p) <= 0)?.[0] || lista[0][0]; };
  const contas = ['ana@demo.com', 'cliente@demo.com', 'bia@demo.com', 'carla@demo.com'].filter((e) => S.contas.some((c) => c.email === e));
  for (let dias = 29; dias >= 0; dias--) for (let k = Math.round(14 + sorte() * 10); k > 0; k--) {
    const em = dias ? inicioDoDia(new Date(Date.now() - dias * DIA)).getTime() + (8 + sorte() * 14) * 3600000 : inicioDoDia().getTime() + sorte() * (Date.now() - inicioDoDia());
    const quem = contas.length && sorte() < 0.09 ? contas[Math.floor(sorte() * contas.length)] : null; const n = sorte() < 0.28 ? 0 : 1 + Math.floor(sorte() * 4);
    S.visitas.push({ em: new Date(em).toISOString(), vis: 'v' + Math.floor(sorte() * 260), quem, pids: [...new Set(Array.from({ length: n }, sorteia))], exemplo: true });
  }
  S.loja.exClientes = true; salvar('agenda', 'movimentos', 'visitas', 'loja');
}
// Liga o plano fidelidade e dá pontos às compras de exemplo de quem tem conta. Roda uma vez só.
function exemplosFidelidade() {
  for (const k of ['fielAtivo', 'fielPontos', 'fielValor', 'fielMeses', 'fielBoasVindas', 'fielNiver']) S.loja[k] ??= lojaInicial[k];
  if (S.loja.exFiel) return marcarPrazo();
  const ana = S.pedidos.find((p) => p.exemplo && p.contaId === 'c-ana' && p.status === 'enviado'); if (ana) ana.resgate = { pontos: 100, valor: 500 };
  S.pedidos.filter((p) => p.exemplo && p.contaId && p.pagamento.status === 'aprovado').forEach((p) => { p.pontos = pontosPedido(p); });
  S.loja.exFiel = true; salvar('pedidos', 'loja'); marcarPrazo();
}
// Três brindes e um mimo de exemplo. Roda uma vez só.
function exemplosBrindes() {
  if (S.loja.exBrindes) return;
  const b = (nome, desc, pontos, qtd, pid) => { const x = { id: 'g-' + uid(), nome, desc, pontos, qtd, pid: produto(pid) ? pid : '', ativo: true }; S.brindes.push(x); return x; };
  b('Trio de scrunchies', 'Três elásticos de cetim, cores sortidas.', 250, 8, 'scrunchie'); const gloss = b('Gloss Beijo de Vidro', 'Uma cor à sua escolha, conforme o estoque.', 350, 5, 'gloss-beijo'); b('Bomba de banho', 'Uma unidade da Arco-Íris.', 180, 10, 'bomba-banho');
  const bia = S.contas.find((c) => c.id === 'c-bia'); if (bia) { gloss.qtd--; S.resgates.push({ id: 'r-' + uid(), em: agora(), conta: bia.id, brinde: gloss.id, nome: gloss.nome, pontos: gloss.pontos, tipo: 'brinde', status: 'esperando' }); }
  S.loja.exBrindes = true; salvar('brindes', 'resgates', 'loja');
}
// Cada ponto guarda o prazo que valia quando foi ganho. Assim, mudar o prazo não encurta o que a cliente já tem.
function marcarPrazo() {
  const faltam = [...S.pedidos, ...S.movimentos].filter((x) => x.pontos && x.pontosMeses === undefined); if (!faltam.length) return;
  faltam.forEach((x) => { x.pontosMeses = S.loja.fielMeses; }); salvar('pedidos', 'movimentos', 'loja');
}
// 60 dias de vendas inventadas, sempre iguais, para os relatórios terem o que mostrar.
function historicoExemplo() {
  let semente = 20; const sorte = () => { semente = (semente * 1103515245 + 12345) % 2147483648; return semente / 2147483648; };
  const lista = Object.entries(PROCURA); const soma = lista.reduce((t, [, p]) => t + p, 0);
  const sorteia = () => { let x = sorte() * soma; return lista.find(([, p]) => (x -= p) <= 0)?.[0] || lista[0][0]; };
  const quem = [...convidadas, 'c-bia', 'c-carla']; const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; let n = 0;
  for (let dias = 60; dias >= 1; dias--) {
    const dia = inicioDoDia(new Date(Date.now() - dias * DIA)); const semana = [0.5, 0.7, 0.8, 1, 1.2, 1.9, 1.6][dia.getDay()];
    const quantos = Math.round(semana * (1.25 - dias / 120) * (0.5 + sorte()));
    for (let k = 0; k < quantos; k++) {
      const pids = [...new Set(Array.from({ length: 1 + Math.floor(sorte() * 2.7) }, sorteia))];
      const itens = pids.map((pid) => `${pid}:${1 + Math.floor(sorte() * produto(pid).vars.length)}:${sorte() > 0.85 ? 2 : 1}`).join('|');
      const s = sorte(); const ent = dias < 5 || s < 0.27 ? 'retirada' : s < 0.8 ? 'economica' : 'rapida';
      const status = sorte() < 0.05 ? 'cancelado' : 'entregue'; n++;
      const cod = `CHG-${L[n % 24]}${L[(n * 7) % 24]}${String(n).padStart(3, '0')}`;
      S.pedidos.push(montarExemplo([dias, quem[Math.floor(sorte() * quem.length)], itens, ent, sorte() < 0.62 ? 'pix' : 'cartao', status, ent !== 'retirada' && status === 'entregue' ? `CH0000${10000 + n}BR` : ''], 0, { cod, quando: dia.getTime() + (9 + sorte() * 11) * 3600000 }));
    }
  }
}
// Mantém o gráfico e as datas de exemplo sempre recentes, mesmo abrindo dias depois.
function renovarExemplos() {
  const dif = Math.round((inicioDoDia() - new Date(S.dia)) / DIA);
  if (dif <= 0) return;
  const anda = (iso) => new Date(new Date(iso).getTime() + dif * DIA).toISOString();
  S.pedidos.filter((p) => p.exemplo).forEach((p) => { p.em = anda(p.em); p.historico.forEach((h) => { h.em = anda(h.em); }); });
  S.movimentos.filter((m) => m.exemplo).forEach((m) => { m.em = anda(m.em); });
  S.visitas.filter((v) => v.exemplo).forEach((v) => { v.em = anda(v.em); });
  S.pedidos.sort((a, b) => b.em.localeCompare(a.em));
  S.produtos.forEach((p) => p.vars.forEach((v) => (v.lotes || []).forEach((l) => { if (l.exemplo) l.ate = somaDias(dif, l.ate); })));
  S.dia = inicioDoDia().toISOString();
  salvar('pedidos', 'movimentos', 'dia', 'produtos', 'visitas');
}

/* ---------- Validade ----------
   Cada opção guarda lotes [{ ate: '2027-03-31', qtd }]. O que não está em lote é estoque sem data.
   Na venda, sai primeiro o que vence antes. */
function somaDias(n, de) { const d = de ? new Date(de + 'T12:00') : new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
export const diasPara = (ate) => Math.round((new Date(ate + 'T12:00') - new Date(somaDias(0) + 'T12:00')) / DIA);
const lotes = (v) => v.lotes || (v.lotes = []);
export const vencidos = (v) => { const hoje = somaDias(0); return (v.lotes || []).reduce((t, l) => t + (l.ate < hoje ? l.qtd : 0), 0); };
export const semData = (v) => Math.max(0, v.estoque - (v.lotes || []).reduce((t, l) => t + l.qtd, 0));
function porLote(v, ate, qtd, exemplo) {
  if (!ate || !qtd) return;
  const l = lotes(v).find((x) => x.ate === ate && !!x.exemplo === !!exemplo);
  if (l) l.qtd += qtd; else v.lotes.push({ ate, qtd, ...(exemplo && { exemplo }) });
  v.lotes.sort((a, b) => a.ate.localeCompare(b.ate));
}
function sairDoEstoque(v, n) { // devolve de quais lotes saiu, para poder voltar em um cancelamento
  const hoje = somaDias(0); const saiu = []; const livres = semData(v);
  const tira = (l) => { const q = Math.min(l.qtd, falta); if (q > 0) { l.qtd -= q; falta -= q; saiu.push({ ...l, qtd: q }); } };
  let falta = n;
  lotes(v).filter((l) => l.ate >= hoje).forEach(tira);
  falta -= Math.min(falta, livres);
  v.lotes.forEach(tira);
  v.lotes = v.lotes.filter((l) => l.qtd > 0); v.estoque -= n;
  return saiu;
}
const lerValidade = (t) => {
  const d = String(t || '').trim(); if (!d) return '';
  if (!/^20\d\d-\d\d-\d\d$/.test(d)) throw new ErroCampo('validade', 'Confira a data de validade.');
  return d;
};
export const validades = () => S.produtos.flatMap((p) => p.vars.flatMap((v) => [
  ...Object.entries((v.lotes || []).reduce((m, l) => { m[l.ate] = (m[l.ate] || 0) + l.qtd; return m; }, {})).map(([ate, qtd]) => ({ p, v, ate, qtd, dias: diasPara(ate) })),
  ...(semData(v) ? [{ p, v, ate: '', qtd: semData(v), dias: Infinity }] : []),
])).sort((a, b) => (a.dias === b.dias ? 0 : a.dias - b.dias));
export const vencendo = (n = 30) => validades().filter((x) => x.dias <= n);
export function mudarValidade(pid, vid, de, para) {
  const { v } = acharVar(pid, vid); const nova = lerValidade(para); if (!v || nova === de) return;
  let qtd = de ? 0 : semData(v);
  if (de) v.lotes = lotes(v).filter((l) => { if (l.ate === de) qtd += l.qtd; return l.ate !== de; });
  porLote(v, nova, qtd); salvar('produtos');
}
export function baixarLote(pid, vid, ate) {
  const { p, v } = acharVar(pid, vid); const n = lotes(v).filter((l) => l.ate === ate).reduce((t, l) => t + l.qtd, 0);
  if (!n) return 0;
  if (v.estoque - n < v.reservado) throw new Error('Há pedidos esperando este produto. Resolva os pedidos antes de dar baixa.');
  v.lotes = v.lotes.filter((l) => l.ate !== ate); v.estoque -= n;
  registrar('perda', { pid, vid: v.id, nome: p.nome, varNome: v.nome }, -n, diasPara(ate) < 0 ? 'Venceu' : 'Retirado antes de vencer');
  salvar('produtos', 'movimentos'); return n;
}

/* ---------- Catálogo ---------- */
export const produto = (id) => S.produtos.find((p) => p.id === id);
export const categoria = (id) => S.categorias.find((c) => c.id === id);
export const catsAtivas = () => S.categorias.filter((c) => c.ativo);
export const noAr = (p) => !!p && p.ativo && !!categoria(p.cat)?.ativo;
export const vitrine = () => S.produtos.filter(noAr);
// O que já venceu continua na prateleira até dar baixa, mas não pode ser vendido.
export const livre = (v) => Math.max(0, v.estoque - v.reservado - vencidos(v));
export const disponivel = (p) => p.vars.reduce((t, v) => t + livre(v), 0);
export const precoPix = (c) => c - Math.round(c * S.loja.descPix / 100); // a mesma conta do pagamento
export function acharVar(pid, vid) { const p = produto(pid); return { p, v: p?.vars.find((x) => x.id === vid || x.id === `${pid}-${vid}`) }; }

export function buscar({ q = '', cat = '', faixa = '', oferta = '', estoque = '', ord = '' }) {
  const termos = semAcento(q).split(/\s+/).filter(Boolean);
  const [min, max] = faixa ? faixa.split('-').map(Number) : [0, 0];
  const r = vitrine().filter((p) => {
    if (cat && p.cat !== cat) return false;
    if (oferta && !p.de) return false;
    if (estoque && !disponivel(p)) return false;
    if (faixa && (p.preco < min * 100 || (max && p.preco > max * 100))) return false;
    const alvo = semAcento([p.nome, categoria(p.cat).nome, p.desc, ...p.vars.map((v) => v.nome)].join(' '));
    return termos.every((t) => alvo.includes(t));
  });
  const nome = (p) => (termos.length && termos.every((t) => semAcento(p.nome).includes(t)) ? 0 : 1);
  const ordens = {
    menor: (a, b) => a.preco - b.preco, maior: (a, b) => b.preco - a.preco,
    novos: (a, b) => b.novo - a.novo, nome: (a, b) => a.nome.localeCompare(b.nome, 'pt-BR'),
  };
  return r.sort(ordens[ord] || ((a, b) => (!disponivel(a) - !disponivel(b)) || nome(a) - nome(b)));
}
export function marcarVisto(id) {
  S.vistos = [id, ...S.vistos.filter((x) => x !== id)].slice(0, 10);
  salvar('vistos'); registrarVisita(id);
}
// Uma visita junta tudo o que foi aberto sem ficar 30 minutos parado. Neste protótipo só enxerga este navegador.
export function registrarVisita(pid) {
  const agoraMs = Date.now(); let v = S.visitas.findLast((x) => !x.exemplo);
  const nova = !v || agoraMs - new Date(v.ult) > 1800000; const quem = cliente()?.email || null;
  if (nova) { v = { em: agora(), vis: 'eu', quem, pids: [] }; S.visitas.push(v); S.visitas = S.visitas.filter((x) => agoraMs - new Date(x.em) < 90 * DIA); }
  if (quem) v.quem = quem; if (pid && !v.pids.includes(pid)) v.pids.push(pid);
  v.ult = agora(); try { salvar('visitas'); } catch { /* sem espaço: a visita não é essencial */ }
}

/* ---------- Contas ---------- */
export const cliente = () => S.contas.find((c) => c.id === S.sessao && c.perfil === 'CLIENTE') || null;
export const dona = () => S.contas.find((c) => c.id === S.sessaoDona && c.perfil === 'ADMIN') || null;
const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
export class ErroCampo extends Error { constructor(campo, msg) { super(msg); this.campo = campo; } }
export function exigir(dados, regras) {
  for (const [campo, msg, teste] of regras) {
    const v = String(dados[campo] ?? '').trim();
    if (!v || (teste && !teste(v))) throw new ErroCampo(campo, msg);
  }
}
export const regraEmail = ['email', 'Digite um e-mail válido, como nome@exemplo.com.', emailOk];
export const regraTel = ['tel', 'Digite o telefone com DDD, como (17) 90000-0000.', (v) => v.replace(/\D/g, '').length >= 10];

export function entrar(email, senha, perfil) {
  exigir({ email, senha }, [regraEmail, ['senha', 'Digite sua senha.']]);
  const c = S.contas.find((x) => x.email === email.trim().toLowerCase());
  if (!c) throw new ErroCampo('email', 'Não encontramos uma conta com este e-mail.');
  if (!confere(senha, c.senha)) throw new ErroCampo('senha', 'Senha incorreta. Confira e tente de novo.');
  if (perfil === 'ADMIN' && c.perfil !== 'ADMIN') throw new ErroCampo('email', 'Esta é uma conta de cliente e não abre o painel da loja.');
  if (perfil === 'CLIENTE' && c.perfil === 'ADMIN') throw new ErroCampo('email', 'Esta é a conta da loja. Entre pelo Painel da dona.');
  if (perfil === 'ADMIN') { S.sessaoDona = c.id; salvar('sessaoDona'); return c; }
  S.sessao = c.id;
  c.favoritos = [...new Set([...c.favoritos, ...S.favoritos])];
  S.favoritos = []; S.rascunho = {};
  salvar('sessao', 'contas', 'favoritos', 'rascunho');
  return c;
}
const mesOk = (m) => (+m >= 1 && +m <= 12 ? String(+m) : ''); // do aniversário, só o mês interessa
export function criarConta(d) {
  exigir(d, [['nome', 'Digite seu nome.'], regraEmail, regraTel, ['senha', 'A senha precisa ter pelo menos 6 caracteres.', (v) => v.length >= 6]]);
  const email = d.email.trim().toLowerCase();
  if (S.contas.some((c) => c.email === email)) throw new ErroCampo('email', 'Já existe uma conta com este e-mail. Tente entrar.');
  S.contas.push({ id: 'c-' + uid(), perfil: 'CLIENTE', nome: d.nome.trim(), email, tel: d.tel.trim(), senha: embaralhar(d.senha), enderecos: [], favoritos: [], criada: agora(), niver: mesOk(d.niver),
    bonus: S.loja.fielAtivo && S.loja.fielBoasVindas ? [{ em: agora(), n: S.loja.fielBoasVindas, titulo: 'Boas-vindas', meses: S.loja.fielMeses }] : [] });
  salvar('contas');
  return entrar(email, d.senha, 'CLIENTE');
}
export function sair() { S.sessao = null; S.rascunho = {}; salvar('sessao', 'rascunho'); }
export function sairDona() { S.sessaoDona = null; salvar('sessaoDona'); }
export function atualizarDados(d) {
  const c = cliente();
  exigir(d, [['nome', 'Digite seu nome.'], regraEmail, regraTel]);
  const email = d.email.trim().toLowerCase();
  if (S.contas.some((x) => x.email === email && x.id !== c.id)) throw new ErroCampo('email', 'Este e-mail já está em outra conta.');
  if (d.nova) {
    if (!confere(d.atual || '', c.senha)) throw new ErroCampo('atual', 'A senha atual não confere.');
    if (d.nova.length < 6) throw new ErroCampo('nova', 'A nova senha precisa ter pelo menos 6 caracteres.');
    c.senha = embaralhar(d.nova);
  }
  if (email !== c.email) trocarChave(c.email, email);
  Object.assign(c, { nome: d.nome.trim(), email, tel: d.tel.trim(), niver: c.niver || mesOk(d.niver) }); // depois de escolhido, só a loja muda o mês
  salvar('contas');
}
export const regrasEndereco = [
  ['cep', 'Digite o CEP com 8 números.', (v) => v.replace(/\D/g, '').length === 8], ['rua', 'Digite o nome da rua.'], ['num', 'Digite o número, ou S/N.'],
  ['bairro', 'Digite o bairro.'], ['cidade', 'Digite a cidade.'], ['uf', 'Escolha o estado.'],
];
export function salvarEndereco(d, id) {
  exigir(d, regrasEndereco);
  const c = cliente();
  const campos = Object.fromEntries(['apelido', 'cep', 'rua', 'num', 'comp', 'bairro', 'cidade', 'uf'].map((k) => [k, String(d[k] || '').trim()]));
  campos.apelido ||= 'Endereço';
  let e = c.enderecos.find((x) => x.id === id);
  if (e) Object.assign(e, campos); else { e = { id: uid(), ...campos }; c.enderecos.push(e); }
  if (d.principal || c.enderecos.length === 1) c.enderecos.forEach((x) => { x.principal = x === e; });
  salvar('contas');
  return e;
}
export function removerEndereco(id) {
  const c = cliente();
  c.enderecos = c.enderecos.filter((e) => e.id !== id);
  if (c.enderecos.length && !c.enderecos.some((e) => e.principal)) c.enderecos[0].principal = true;
  salvar('contas');
}

/* ---------- Favoritos ---------- */
export const favoritos = () => cliente()?.favoritos || S.favoritos;
export const ehFav = (id) => favoritos().includes(id);
export function alternarFav(id) {
  const c = cliente();
  const nova = ehFav(id) ? favoritos().filter((x) => x !== id) : [id, ...favoritos()];
  if (c) { c.favoritos = nova; salvar('contas'); } else { S.favoritos = nova; salvar('favoritos'); }
  return nova.includes(id);
}

/* ---------- Carrinho (não reserva estoque) ---------- */
export const qtdCarrinho = () => S.carrinho.reduce((t, i) => t + i.qtd, 0);
export function adicionar(pid, vid, qtd = 1) {
  const { p, v } = acharVar(pid, vid);
  if (!noAr(p) || !v) throw new Error('Este produto não está mais à venda.');
  const item = S.carrinho.find((i) => i.vid === v.id);
  const total = (item?.qtd || 0) + qtd;
  if (!livre(v)) throw new Error('Esta opção está esgotada.');
  if (total > livre(v)) throw new Error(`Só temos ${livre(v)} ${livre(v) === 1 ? 'unidade' : 'unidades'}${item ? `, e ${item.qtd} já ${item.qtd === 1 ? 'está' : 'estão'} no carrinho` : ''}.`);
  if (item) item.qtd = total; else S.carrinho.push({ pid, vid: v.id, qtd });
  salvar('carrinho');
}
export function mudarQtd(vid, qtd) {
  const i = S.carrinho.find((x) => x.vid === vid);
  if (!i) return;
  const { v } = acharVar(i.pid, vid);
  if (qtd > i.qtd && qtd > (v ? livre(v) : 0)) throw new Error('Não temos mais unidades desta opção.');
  if (qtd < 1) S.carrinho = S.carrinho.filter((x) => x !== i); else i.qtd = qtd;
  salvar('carrinho');
}
export const tirar = (vid) => mudarQtd(vid, 0);
export function linhas() {
  return S.carrinho.map((i) => {
    const { p, v } = acharVar(i.pid, i.vid);
    let erro = '';
    if (!noAr(p) || !v) erro = 'Este produto saiu da loja. Remova para continuar.';
    else if (!livre(v)) erro = 'Esgotou. Remova para continuar.';
    else if (livre(v) < i.qtd) erro = `Agora só ${livre(v) === 1 ? 'há 1 unidade' : `há ${livre(v)} unidades`}. Diminua a quantidade.`;
    return { ...i, p, v, erro };
  });
}
export function aplicarCupom(txt) {
  if (!S.loja.cupomAtivo || String(txt).trim().toUpperCase() !== S.loja.cupomCodigo) throw new ErroCampo('cupom', 'Este cupom não existe. Confira as letras.');
  S.cupom = S.loja.cupomCodigo; salvar('cupom');
}
export const cupomVale = () => !!S.cupom && S.loja.cupomAtivo && S.cupom === S.loja.cupomCodigo;
export function tirarCupom() { S.cupom = null; salvar('cupom'); }
export function resumo(entregaId) {
  const ls = linhas().filter((l) => l.p && l.v);
  const subtotal = ls.reduce((t, l) => t + l.p.preco * l.qtd, 0);
  const desconto = cupomVale() ? Math.round(subtotal * S.loja.cupomPct / 100) : 0;
  const base = subtotal - desconto;
  const e = entregaId ? opcoesEntrega(base).find((x) => x.id === entregaId) : null;
  const frete = e ? e.preco : 0;
  const troca = S.rascunho?.pontos ? trocaPossivel(base) : { pontos: 0, valor: 0 }; const liquido = base - troca.valor; // o frete grátis não muda por causa dos pontos
  return { subtotal, desconto, base, resgate: troca.valor, troca, liquido, frete, entrega: e, total: liquido + frete, falta: Math.max(0, S.loja.freteGratis - base) };
}

/* ---------- Plano fidelidade ----------
   O saldo é sempre calculado das compras, então cancelar ou reembolsar acerta os pontos sozinho.
   Além das compras, a conta guarda em "bonus" os pontos de boas-vindas e os ajustes da dona. */
export const pontosDe = (centavos) => Math.floor(Math.max(0, centavos) / 100);
export const mesNiver = (c, em = new Date()) => !!(S.loja.fielNiver && c?.niver && +c.niver === new Date(em).getMonth() + 1);
export const pontosGanha = (centavos, c = cliente()) => pontosDe(centavos) * (mesNiver(c) ? 2 : 1);
export const contaDe = (email) => S.contas.find((c) => c.perfil === 'CLIENTE' && c.email === email) || null;
export const pontosPedido = (p) => { const t = totais(p); return pontosGanha(t.subtotal - t.desconto - t.resgate, S.contas.find((c) => c.id === p.contaId) || null); };
const valeResgate = (p) => p.resgate && p.status !== 'cancelado' && p.pagamento.status !== 'reembolsado';
function venceEm(em, meses) { if (!meses) return null; const d = new Date(em); const dia = d.getDate(); d.setMonth(d.getMonth() + meses); if (d.getDate() !== dia) d.setDate(0); return d.toISOString(); }
// Refaz a conta na ordem em que tudo aconteceu: gasta primeiro o que vence antes e tira o que venceu
export function extratoPontos(c) {
  const l = []; const dobro = (x) => (x.pontosDobro ? ', em dobro' : '');
  (c.bonus || []).forEach((b) => l.push({ em: b.em, n: b.n, titulo: b.titulo, meses: b.meses }));
  S.pedidos.filter((p) => p.contaId === c.id).forEach((p) => {
    if (p.pontos && p.pagamento.status === 'aprovado') l.push({ em: p.historico.find((x) => x.status === 'pago')?.em || p.em, n: p.pontos, titulo: `Pedido ${p.cod}${dobro(p)}`, meses: p.pontosMeses });
    if (valeResgate(p)) l.push({ em: p.em, n: -p.resgate.pontos, titulo: `Desconto no pedido ${p.cod}` });
  });
  S.movimentos.filter((m) => m.tipo === 'loja' && m.cliente === c.email).forEach((m) => {
    if (m.resgate) l.push({ em: m.em, n: -m.resgate.pontos, titulo: 'Desconto na loja' });
    if (m.pontos) l.push({ em: m.em, n: m.pontos, titulo: `Compra na loja${dobro(m)}`, meses: m.pontosMeses });
  });
  S.resgates.filter((x) => x.conta === c.id && x.pontos && x.status !== 'cancelado').forEach((x) => l.push({ em: x.em, n: -x.pontos, titulo: `Brinde: ${x.nome}` }));
  l.sort((a, b) => a.em.localeCompare(b.em) || a.n - b.n);
  let lotes = []; let falta = 0; const linhas = [];
  const vencer = (ate) => { lotes.filter((x) => x.ate && x.ate <= ate).sort((a, b) => a.ate.localeCompare(b.ate)).forEach((x) => linhas.push({ em: x.ate, n: -x.resta, titulo: 'Pontos que venceram' })); lotes = lotes.filter((x) => !x.ate || x.ate > ate); };
  const gasta = (n) => { for (const x of lotes) { const q = Math.min(x.resta, n); x.resta -= q; n -= q; } lotes = lotes.filter((x) => x.resta); return n; };
  for (const x of l) {
    vencer(x.em); linhas.push({ em: x.em, n: x.n, titulo: x.titulo });
    if (x.n > 0) { lotes.push({ ate: venceEm(x.em, x.meses ?? S.loja.fielMeses), resta: x.n }); lotes.sort((a, b) => (a.ate || '9').localeCompare(b.ate || '9')); falta = gasta(falta); } else falta += gasta(-x.n);
  }
  vencer(agora());
  const prox = lotes.find((x) => x.ate);
  return { linhas: linhas.sort((a, b) => b.em.localeCompare(a.em)), saldo: lotes.reduce((t, x) => t + x.resta, 0), vence: prox ? { em: prox.ate, n: lotes.filter((x) => x.ate?.slice(0, 10) === prox.ate.slice(0, 10)).reduce((t, x) => t + x.resta, 0) } : null };
}
export const saldoPontos = (c) => extratoPontos(c).saldo;
export const valePontos = (saldo) => Math.floor(saldo / S.loja.fielPontos) * S.loja.fielValor;
export function trocaPossivel(base, c = cliente()) { // quantas trocas cabem no saldo e no valor da compra
  if (!c || !S.loja.fielAtivo) return { pontos: 0, valor: 0 };
  const n = Math.max(0, Math.min(Math.floor(saldoPontos(c) / S.loja.fielPontos), Math.floor((base - 1) / S.loja.fielValor)));
  return { pontos: n * S.loja.fielPontos, valor: n * S.loja.fielValor };
}
export function usarPontos(sim) { S.rascunho = { ...S.rascunho, pontos: !!sim }; salvar('rascunho'); }
export function resumoFidelidade() {
  const l = S.contas.filter((c) => c.perfil === 'CLIENTE').map((c) => { const { saldo, vence } = extratoPontos(c); return { c, saldo, vence, vale: valePontos(saldo) }; }).sort((a, b) => b.saldo - a.saldo || a.c.nome.localeCompare(b.c.nome));
  const trocou = [...S.pedidos.filter(valeResgate), ...S.movimentos.filter((m) => m.tipo === 'loja' && m.resgate)];
  return { contas: l, pessoas: l.filter((x) => x.saldo).length, podem: l.filter((x) => x.vale).length, aberto: l.reduce((t, x) => t + x.vale, 0), trocas: trocou.length, trocado: trocou.reduce((t, x) => t + x.resgate.valor, 0) };
}
export function salvarFidelidade(d) {
  const pontos = Math.floor(Number(d.fielPontos)); const valor = reaisOuErro(d, 'fielValor'); const boas = Number(String(d.fielBoasVindas).trim() || 0);
  if (!(pontos >= 10 && pontos <= 10000)) throw new ErroCampo('fielPontos', 'Digite um número entre 10 e 10.000.');
  if (!(valor > 0)) throw new ErroCampo('fielValor', 'Digite um valor maior que zero.');
  if (valor > pontos * 50) throw new ErroCampo('fielValor', `Alto demais: devolveria mais da metade do que a cliente gastou. Use até ${(pontos / 2).toLocaleString('pt-BR')} reais.`);
  if (!Number.isInteger(boas) || boas < 0) throw new ErroCampo('fielBoasVindas', 'Digite um número inteiro, ou 0 para não dar.');
  if (boas >= pontos) throw new ErroCampo('fielBoasVindas', `Use menos de ${pontos}. Assim ninguém cria conta só para pegar o desconto.`);
  Object.assign(S.loja, { fielPontos: pontos, fielValor: valor, fielMeses: +d.fielMeses || 0, fielBoasVindas: boas, fielNiver: !!d.fielNiver, fielAtivo: !!d.fielAtivo }); salvar('loja');
}
export function ajustarPontos(id, d) { // a dona dá ou tira pontos, sempre com um motivo que a cliente vê
  const c = S.contas.find((x) => x.id === id); const n = Number(d.pontos); const motivo = String(d.motivo || '').trim();
  if (!Number.isInteger(n) || n < 1 || n > 10000) throw new ErroCampo('pontos', 'Digite um número inteiro entre 1 e 10.000.');
  if (d.tipo === 'tirar' && n > saldoPontos(c)) throw new ErroCampo('pontos', `Ela só tem ${saldoPontos(c)}.`);
  if (!motivo) throw new ErroCampo('motivo', 'Escreva o motivo. A cliente vê no extrato.');
  (c.bonus ||= []).push({ em: agora(), n: d.tipo === 'tirar' ? -n : n, titulo: motivo, meses: S.loja.fielMeses }); salvar('contas'); return c;
}

/* ---------- Brindes e mimos ----------
   Brinde: a cliente troca por pontos. Mimo: a dona dá de graça. Os dois ficam em "resgates" até serem entregues. */
export const brinde = (id) => S.brindes.find((b) => b.id === id);
export const brindesNoAr = () => (S.loja.fielAtivo ? S.brindes.filter((b) => b.ativo && b.qtd > 0).sort((a, b) => a.pontos - b.pontos) : []);
export const resgatesDe = (contaId, status = 'esperando') => S.resgates.filter((x) => x.conta === contaId && (!status || x.status === status));
export function salvarBrinde(d, id) {
  const nome = String(d.nome || '').trim(); const pontos = Number(d.pontos); const qtd = Number(d.qtd);
  if (!nome) throw new ErroCampo('nome', 'Dê um nome ao brinde.');
  if (!Number.isInteger(pontos) || pontos < 1 || pontos > 100000) throw new ErroCampo('pontos', 'Digite um número inteiro maior que zero.');
  if (String(d.qtd).trim() === '' || !Number.isInteger(qtd) || qtd < 0) throw new ErroCampo('qtd', 'Digite quantos você tem. Pode ser 0.');
  const campos = { nome, desc: String(d.desc || '').trim(), pontos, qtd, pid: d.pid || '', ativo: !!d.ativo }; const b = id && brinde(id);
  if (b) Object.assign(b, campos); else S.brindes.push({ id: 'g-' + uid(), ...campos });
  salvar('brindes');
}
export function excluirBrinde(id) { S.brindes = S.brindes.filter((b) => b.id !== id); salvar('brindes'); } // o que já foi trocado continua para entregar
function resgatar(conta, x) { S.resgates.unshift({ id: 'r-' + uid(), em: agora(), conta, status: 'esperando', ...x }); salvar('brindes', 'resgates'); }
export function trocarBrinde(id) {
  recarregar('brindes', 'resgates', 'pedidos', 'movimentos', 'contas'); // outra aba pode ter mudado
  const c = cliente(); const b = brinde(id); if (!c) throw new Error('Entre na sua conta para trocar pontos.');
  if (!S.loja.fielAtivo || !b?.ativo || b.qtd < 1) throw new Error('Este brinde acabou. Escolha outro.');
  if (saldoPontos(c) < b.pontos) throw new Error('Seus pontos ainda não bastam para este brinde.');
  b.qtd--; resgatar(c.id, { brinde: b.id, nome: b.nome, pontos: b.pontos, tipo: 'brinde' }); return b;
}
export function darMimo(contaId, d) { // usa um brinde cadastrado ou qualquer coisa escrita na hora
  const b = d.brinde && brinde(d.brinde); const nome = b ? b.nome : String(d.nome || '').trim();
  if (!nome) throw new ErroCampo('nome', 'Escolha um brinde da lista ou escreva o que vai dar.');
  if (b && b.qtd < 1) throw new ErroCampo('brinde', 'Este brinde acabou.');
  if (b) b.qtd--; resgatar(contaId, { brinde: b ? b.id : '', nome, pontos: 0, tipo: 'mimo', recado: String(d.recado || '').trim() });
}
export function entregarResgate(id) { const x = S.resgates.find((y) => y.id === id); if (x?.status === 'esperando') { Object.assign(x, { status: 'entregue', entregueEm: agora() }); salvar('resgates'); } return x; }
export function cancelarResgate(id) { // os pontos voltam sozinhos, porque o saldo ignora o que foi cancelado
  const x = S.resgates.find((y) => y.id === id); if (x?.status !== 'esperando') return x;
  x.status = 'cancelado'; const b = brinde(x.brinde); if (b) b.qtd++; salvar('brindes', 'resgates'); return x;
}

/* ---------- Entrega ---------- */
const FERIADOS = ['1/1', '21/4', '1/5', '7/9', '12/10', '2/11', '15/11', '20/11', '25/12'];
export function diasUteis(n, de = new Date()) {
  const d = new Date(de);
  while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6 && !FERIADOS.includes(`${d.getDate()}/${d.getMonth() + 1}`)) n--; }
  return d;
}
export function opcoesEntrega(base) {
  const gratis = base >= S.loja.freteGratis;
  return [
    { id: 'economica', nome: 'Entrega econômica', preco: gratis ? 0 : S.loja.freteEconomico, de: 5, ate: 8 },
    { id: 'rapida', nome: 'Entrega rápida', preco: S.loja.freteRapido, de: 2, ate: 3 },
    { id: 'retirada', nome: 'Retirar na loja', preco: 0, de: 1, ate: 1 },
  ];
}

/* ---------- Pedidos ---------- */
export const ST = {
  aguardando: 'Aguardando pagamento', pago: 'Pago', separando: 'Separando', pronto: 'Pronto para envio',
  enviado: 'Enviado', entregue: 'Entregue', cancelado: 'Cancelado',
};
export const ST_PAG = { pendente: 'Pendente', recusado: 'Recusado', aprovado: 'Aprovado', nao_pago: 'Não foi pago', reembolsado: 'Reembolsado' };
export const ST_ENV = { esperando: 'Ainda não começou', preparando: 'Em preparação', pronto: 'Embalado', enviado: 'A caminho', entregue: 'Entregue', cancelado: 'Cancelado' };
export const ehRetirada = (p) => p.entrega.id === 'retirada';
export const nomeStatus = (p, s = p.status) => (ehRetirada(p) && s === 'pronto' ? 'Pronto para retirada' : ehRetirada(p) && s === 'entregue' ? 'Retirado' : ST[s]);
function envioDe(s) { return { separando: 'preparando', pronto: 'pronto', enviado: 'enviado', entregue: 'entregue', cancelado: 'cancelado' }[s] || 'esperando'; }
export const pedido = (cod) => S.pedidos.find((p) => p.cod === String(cod).trim().toUpperCase());
export function totais(p, metodo = p.pagamento.metodo) {
  const subtotal = p.itens.reduce((t, i) => t + i.preco * i.qtd, 0);
  const base = subtotal - p.desconto;
  const pct = p.pagamento.status === 'aprovado' || p.pagamento.status === 'reembolsado' ? (p.pagamento.descPix ?? S.loja.descPix) : S.loja.descPix;
  const resgate = p.resgate?.valor || 0; const liquido = base - resgate;
  const pix = metodo === 'pix' ? Math.round(liquido * pct / 100) : 0;
  return { subtotal, desconto: p.desconto, resgate, pix, frete: p.entrega.preco, total: liquido - pix + p.entrega.preco };
}
function mudar(p, status, obs) {
  p.status = status;
  p.envio.status = envioDe(status);
  p.historico.push({ status, em: agora(), ...(obs && { obs }) });
}
function codigo() {
  const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let c;
  do c = 'CHG-' + Array.from({ length: 5 }, () => L[Math.floor(Math.random() * L.length)]).join(''); while (pedido(c));
  return c;
}
export function confirmarPedido({ contato, endereco, entregaId }) {
  recarregar('produtos', 'pedidos'); // pega o estoque e os pontos mais novo, mesmo com outra aba aberta
  const ls = linhas();
  if (!ls.length) throw new Error('Seu carrinho está vazio.');
  if (ls.some((l) => l.erro)) throw new Error('Algum item mudou de estoque. Confira o carrinho.');
  const r = resumo(entregaId);
  ls.forEach((l) => { l.v.reservado += l.qtd; });
  const p = {
    cod: codigo(), em: agora(), contaId: cliente()?.id || null, cliente: { ...contato },
    endereco: entregaId === 'retirada' ? null : { ...endereco }, entrega: { id: r.entrega.id, nome: r.entrega.nome, preco: r.entrega.preco },
    itens: ls.map((l) => ({ pid: l.pid, vid: l.vid, nome: l.p.nome, varNome: l.v.nome, preco: l.p.preco, de: l.p.de || null, foto: l.p.fotos[0], pos: l.p.pos, qtd: l.qtd })),
    cupom: cupomVale() ? S.cupom : null, desconto: r.desconto, resgate: r.resgate ? r.troca : null, pagamento: { metodo: 'pix', status: 'pendente' }, status: 'aguardando',
    envio: { status: 'esperando', rastreio: '' }, historico: [{ status: 'aguardando', em: agora() }], separados: [],
  };
  S.pedidos.unshift(p);
  S.carrinho = []; S.cupom = null; S.rascunho = {};
  salvar('produtos', 'pedidos', 'carrinho', 'cupom', 'rascunho');
  return p;
}
function registrar(tipo, i, qtd, obs) {
  S.movimentos.unshift({ id: uid(), em: agora(), tipo, pid: i.pid, vid: i.vid, nome: i.nome, varNome: i.varNome, qtd, obs });
}
export const maxParcelas = (total) => (total >= 6000 ? 3 : total >= 4000 ? 2 : 1); // no site
export function pagar(cod, metodo, resultado, parcelas = 1) {
  const p = pedido(cod);
  if (p.status !== 'aguardando') throw new Error('Este pedido não está esperando pagamento.');
  p.pagamento.metodo = metodo; p.pagamento.parcelas = metodo === 'cartao' ? +parcelas || 1 : 1;
  p.pagamento.status = resultado;
  if (resultado === 'aprovado') {
    p.pagamento.descPix = S.loja.descPix; if (p.contaId && S.loja.fielAtivo) Object.assign(p, { pontos: pontosPedido(p), pontosMeses: S.loja.fielMeses, pontosDobro: mesNiver(S.contas.find((c) => c.id === p.contaId)) });
    p.itens.forEach((i) => {
      const { v } = acharVar(i.pid, i.vid);
      if (v) { i.lotes = sairDoEstoque(v, i.qtd); v.reservado -= i.qtd; }
      registrar('site', i, -i.qtd, `Pedido ${p.cod}`);
    });
    mudar(p, 'pago');
  }
  salvar('produtos', 'pedidos', 'movimentos');
}
export function cancelar(cod, { porCliente = false, devolver = true } = {}) {
  const p = pedido(cod);
  if (p.status === 'cancelado') return;
  if (porCliente && p.status !== 'aguardando') throw new Error('Depois do pagamento, fale com a loja para cancelar.');
  const pago = p.pagamento.status === 'aprovado';
  p.itens.forEach((i) => {
    const { v } = acharVar(i.pid, i.vid);
    if (!pago) { if (v) v.reservado = Math.max(0, v.reservado - i.qtd); return; }
    if (!devolver) return;
    if (v) { v.estoque += i.qtd; (i.lotes || []).forEach((l) => porLote(v, l.ate, l.qtd, l.exemplo)); }
    registrar('devolucao', i, i.qtd, `Pedido ${p.cod}`);
  });
  p.pagamento.status = pago ? 'reembolsado' : 'nao_pago';
  if (p.status !== 'entregue') mudar(p, 'cancelado', porCliente ? 'Cancelado pela cliente' : pago ? 'Cancelado e reembolsado pela loja' : 'Cancelado pela loja');
  else p.historico.push({ status: 'entregue', em: agora(), obs: 'Valor reembolsado pela loja', extra: true });
  salvar('produtos', 'pedidos', 'movimentos');
}
export function avancar(cod, rastreio) {
  const p = pedido(cod);
  const prox = { pago: 'separando', separando: 'pronto', pronto: ehRetirada(p) ? 'entregue' : 'enviado', enviado: 'entregue' }[p.status];
  if (!prox) throw new Error('Este pedido não tem próximo passo.');
  if (prox === 'enviado') {
    if (String(rastreio || '').trim().length < 5) throw new ErroCampo('rastreio', 'Cole o código de rastreio antes de marcar como enviado.');
    p.envio.rastreio = rastreio.trim().toUpperCase();
  }
  mudar(p, prox);
  salvar('pedidos');
  return p;
}
// Desfaz o último passo. O pagamento não volta: para isso existe cancelar e reembolsar.
export const etapaAnterior = (p) => (p.pagamento.status !== 'aprovado' ? null : { separando: 'pago', pronto: 'separando', enviado: 'pronto', entregue: ehRetirada(p) ? 'pronto' : 'enviado' }[p.status]);
export function voltarEtapa(cod) {
  const p = pedido(cod); const ant = etapaAnterior(p);
  if (!ant) throw new Error('Este pedido não tem passo para desfazer.');
  p.historico.splice(p.historico.findLastIndex((x) => x.status === p.status), 1);
  p.status = ant; p.envio.status = envioDe(ant); if (ant === 'pronto') p.envio.rastreio = '';
  salvar('pedidos'); return p;
}
export function marcarSeparado(cod, vid) {
  const p = pedido(cod);
  p.separados = p.separados.includes(vid) ? p.separados.filter((x) => x !== vid) : [...p.separados, vid];
  salvar('pedidos');
}
export function comprarDeNovo(cod) {
  const fora = []; let ok = 0;
  for (const i of pedido(cod).itens) {
    const { p, v } = acharVar(i.pid, i.vid);
    const ja = S.carrinho.find((x) => x.vid === i.vid)?.qtd || 0;
    const q = noAr(p) && v ? Math.min(i.qtd, livre(v) - ja) : 0;
    if (q > 0) { adicionar(i.pid, i.vid, q); ok += q; }
    if (q < i.qtd) fora.push(i.nome);
  }
  return { ok, fora };
}

/* ---------- Estoque e cadastro (dona) ---------- */
// Entrada ou perda. A venda no balcão tem função própria, logo abaixo.
export function movimentar(pid, vid, tipo, qtd, obs, validade) {
  const n = Math.floor(Number(qtd));
  if (!(n > 0)) throw new ErroCampo('qtd', 'Digite uma quantidade maior que zero.');
  const { p, v } = acharVar(pid, vid);
  if (!v) throw new ErroCampo('vid', 'Escolha uma opção do produto.');
  if (tipo !== 'entrada' && n > livre(v)) throw new ErroCampo('qtd', `Só há ${livre(v)} livre${livre(v) === 1 ? '' : 's'} para dar baixa.${v.reservado ? ` Outras ${v.reservado} estão reservadas em pedidos.` : ''}${vencidos(v) ? ` ${vencidos(v)} já venceram: dê baixa em Validade.` : ''}`);
  if (tipo === 'entrada') { const ate = lerValidade(validade); v.estoque += n; porLote(v, ate, n); } else sairDoEstoque(v, n);
  registrar(tipo, { pid, vid: v.id, nome: p.nome, varNome: v.nome }, tipo === 'entrada' ? n : -n, String(obs || '').trim());
  S.movimentos[0].valor = 0;
  salvar('produtos', 'movimentos');
}

/* ---------- Venda no balcão ----------
   Uma venda tem um ou mais itens e um pagamento só. Cada item é um movimento de estoque,
   e todos os movimentos da mesma venda têm o mesmo código em "venda". */
export function lerDesconto(texto, bruto) {
  if (!String(texto || '').trim()) return 0;
  const n = /\d/.test(texto) ? paraCentavos(texto) : NaN;
  if (!(n >= 0)) throw new ErroCampo('desconto', 'Digite um valor em reais, como 5,00.');
  if (n && n >= bruto) throw new ErroCampo('desconto', 'O desconto precisa ser menor que o valor da venda.');
  return n;
}
export function registrarVenda({ itens, desconto, pag, parcelas = 1, cliente: chave, obs, usarPontos: trocar }) {
  // confere tudo antes de mexer no estoque, para nunca ficar meia venda
  const l = itens.map((i) => ({ ...acharVar(i.pid, i.vid), qtd: Math.floor(Number(i.qtd)) }));
  if (!l.length) throw new ErroCampo('vid', 'Escolha pelo menos um produto.');
  for (const { p, v, qtd } of l) {
    if (!v) throw new ErroCampo('vid', 'Um dos produtos não existe mais. Tire da venda e tente de novo.');
    if (!(qtd > 0) || qtd > livre(v)) throw new ErroCampo('vid', `${p.nome}, ${v.nome}: só há ${livre(v)} no estoque.`);
  }
  if (!pag) throw new ErroCampo('pag', 'Escolha como a cliente pagou.');
  const bruto = l.reduce((t, x) => t + x.p.preco * x.qtd, 0); const desc = lerDesconto(desconto, bruto);
  const k = chave && clientes().find((x) => x.chave === chave);
  const conta = k?.conta ? contaDe(k.chave) : null; const troca = trocar ? trocaPossivel(bruto - desc, conta) : { pontos: 0, valor: 0 };
  const venda = 'b-' + uid(); const em = agora(); let resta = desc; let restaF = troca.valor;
  l.forEach(({ p, v, qtd }, n) => { // o desconto e os pontos são da venda toda, então são divididos entre os itens
    const valor = p.preco * qtd; const d = n === l.length - 1 ? resta : Math.floor((desc * valor) / bruto); resta -= d;
    const fiel = n === l.length - 1 ? restaF : Math.floor((troca.valor * valor) / bruto); restaF -= fiel;
    const lotes = sairDoEstoque(v, qtd);
    registrar('loja', { pid: p.id, vid: v.id, nome: p.nome, varNome: v.nome }, -qtd, String(obs || '').trim());
    Object.assign(S.movimentos[0], { venda, em, lotes, valor: valor - d - fiel, fiel, de: p.de || null, desc: d, pag, parcelas: pag === 'credito' ? +parcelas || 1 : 1 }, k && { cliente: k.chave, quem: k.nome });
  });
  const pontos = conta && S.loja.fielAtivo ? pontosGanha(bruto - desc - troca.valor, conta) : 0;
  if (pontos) Object.assign(S.movimentos[0], { pontos, pontosMeses: S.loja.fielMeses, pontosDobro: mesNiver(conta) }); if (troca.pontos) S.movimentos[0].resgate = troca;
  salvar('produtos', 'movimentos');
  return vendasBalcao().find((x) => x.id === venda);
}
// Junta os movimentos de cada venda. Os mais antigos, sem código, valem como uma venda cada.
export function vendasBalcao() {
  const m = new Map();
  S.movimentos.filter((x) => x.tipo === 'loja').forEach((x) => { const id = x.venda || x.id; m.set(id, [...(m.get(id) || []), x]); });
  return [...m].map(([id, itens]) => {
    const { em, quem = '', cliente: dela = '', pag, parcelas = 1, obs } = itens[0]; const soma = (k) => itens.reduce((t, x) => t + (x[k] || 0), 0);
    return { id, em, quem, cliente: dela, pag, parcelas, obs, itens, qtd: -soma('qtd'), total: soma('valor'), desc: soma('desc'), fiel: soma('fiel'), pontos: soma('pontos') };
  });
}
// A venda sai dos números e dos pontos, os produtos voltam ao estoque e o histórico guarda os dois lados.
export function cancelarVenda(id) {
  const x = vendasBalcao().find((y) => y.id === id); if (!x) return;
  x.itens.forEach((m) => {
    const { v } = acharVar(m.pid, m.vid); m.tipo = 'cancelada';
    if (!v) return;
    v.estoque -= m.qtd; (m.lotes || []).forEach((l) => porLote(v, l.ate, l.qtd, l.exemplo));
    registrar('devolucao', m, -m.qtd, 'Venda no balcão cancelada');
  });
  salvar('produtos', 'movimentos');
}
export const paraCentavos = (t) => { const n = Number(String(t).replace(/[^\d,.]/g, '').replace(/\.(?=\d{3})/g, '').replace(',', '.')); return Number.isFinite(n) ? Math.round(n * 100) : NaN; };
export function salvarProduto(d, id) {
  const ehPreco = (v) => paraCentavos(v) > 0;
  exigir(d, [['nome', 'Dê um nome ao produto.'], ['cat', 'Escolha uma categoria.'], ['preco', 'Digite um preço, como 29,90.', ehPreco], ['desc', 'Escreva uma descrição curta.']]);
  const preco = paraCentavos(d.preco);
  const de = String(d.de || '').trim() ? paraCentavos(d.de) : null;
  if (de !== null && !(de > preco)) throw new ErroCampo('de', 'O preço antigo precisa ser maior que o preço atual.');
  const ops = d.vars.filter((v) => v.nome.trim());
  if (!ops.length) throw new ErroCampo('vars', 'Cadastre pelo menos uma opção, como "Único".');
  if (!d.foto) throw new ErroCampo('foto', 'Escolha uma foto.');
  let p = id ? produto(id) : null;
  const antes = structuredClone(S.produtos);
  if (!p) {
    p = { id: 'p-' + uid(), fotos: [], pos: '50% 50%', detalhes: [], ativo: true, novo: Math.max(...S.produtos.map((x) => x.novo), 0) + 1, vars: [] };
    S.produtos.unshift(p);
  }
  if (p.fotos[0] !== d.foto) { p.fotos = [d.foto]; p.pos = '50% 50%'; }
  Object.assign(p, { nome: d.nome.trim(), cat: d.cat, preco, de, desc: d.desc.trim(), tipo: (d.tipo || '').trim() || 'Opção', ativo: !!d.ativo });
  p.detalhes = String(d.detalhes || '').split('\n').map((x) => x.trim()).filter(Boolean);
  const novas = [];
  p.vars = ops.map((o) => {
    const velha = p.vars.find((v) => v.id === o.id);
    if (velha) return { ...velha, nome: o.nome.trim() };
    const v = { id: `${p.id}-${uid()}`, nome: o.nome.trim(), estoque: Math.max(0, Math.floor(+o.estoque || 0)), reservado: 0, cor: null, lotes: [] };
    porLote(v, /^20\d\d-\d\d-\d\d$/.test(o.validade) ? o.validade : '', v.estoque);
    novas.push(v); return v;
  });
  try { salvar('produtos'); } catch (e) { S.produtos = antes; salvar('produtos'); throw e; }
  novas.filter((v) => v.estoque).forEach((v) => registrar('entrada', { pid: p.id, vid: v.id, nome: p.nome, varNome: v.nome }, v.estoque, 'Estoque inicial'));
  salvar('movimentos');
  return p;
}
export function ligarProduto(id) { const p = produto(id); p.ativo = !p.ativo; salvar('produtos'); return p; }
export function excluirProduto(id) {
  const p = produto(id);
  if (p.vars.some((v) => v.reservado)) throw new Error('Este produto está reservado em um pedido. Resolva o pedido antes de excluir.');
  S.produtos = S.produtos.filter((x) => x !== p);
  const sem = (l) => l.filter((x) => x !== id);
  S.favoritos = sem(S.favoritos); S.vistos = sem(S.vistos); S.contas.forEach((c) => { c.favoritos = sem(c.favoritos); });
  const orfaos = S.reels.filter((r) => r.pid === id); S.reels = S.reels.filter((r) => r.pid !== id);
  salvar('produtos', 'favoritos', 'vistos', 'contas', 'reels');
  return { p, orfaos };
}
export function excluirCategoria(id, para) {
  const ps = S.produtos.filter((p) => p.cat === id);
  if (S.categorias.length < 2) throw new Error('A loja precisa de pelo menos uma categoria.');
  if (ps.length && (!categoria(para) || para === id)) throw new ErroCampo('para', 'Escolha para onde vão os produtos.');
  ps.forEach((p) => { p.cat = para; });
  S.categorias = S.categorias.filter((c) => c.id !== id);
  salvar('produtos', 'categorias');
}

/* ---------- Reels ---------- */
export const reel = (id) => S.reels.find((r) => r.id === id);
export const reelsNoAr = () => S.reels.filter((r) => r.ativo && noAr(produto(r.pid)));
export function salvarReel(d, id) {
  if (!produto(d.pid)) throw new ErroCampo('pid', 'Escolha um produto.');
  const antes = structuredClone(S.reels); let r = reel(id);
  if (!r) { r = { id: d.id, video: null, local: false, capa: null }; S.reels.unshift(r); }
  Object.assign(r, { pid: d.pid, texto: String(d.texto || '').trim(), ativo: !!d.ativo }, d.capa && { capa: d.capa, local: true, video: null });
  try { salvar('reels'); } catch (e) { S.reels = antes; salvar('reels'); throw e; }
  return r;
}
export function ligarReel(id) { const r = reel(id); r.ativo = !r.ativo; salvar('reels'); return r; }
export function excluirReel(id) { const r = reel(id); S.reels = S.reels.filter((x) => x !== r); salvar('reels'); return r; }
export const novoId = () => 'r-' + uid();
export function salvarCategoria(d, id) {
  exigir(d, [['nome', 'Dê um nome à categoria.']]);
  const nome = d.nome.trim();
  if (S.categorias.some((c) => c.id !== id && semAcento(c.nome) === semAcento(nome))) throw new ErroCampo('nome', 'Já existe uma categoria com este nome.');
  if (!d.foto) throw new ErroCampo('foto', 'Escolha uma foto.');
  const campos = { nome, cor: d.cor || 'rosa', foto: d.foto, ativo: !!d.ativo };
  const antes = structuredClone(S.categorias);
  const c = categoria(id);
  if (c) { if (c.nome !== nome) delete c.curto; Object.assign(c, campos); } else S.categorias.push({ id: 'cat-' + uid(), ...campos });
  try { salvar('categorias'); } catch (e) { S.categorias = antes; salvar('categorias'); throw e; }
}
export function ligarCategoria(id) { const c = categoria(id); c.ativo = !c.ativo; salvar('categorias'); return c; }
export function salvarLoja(d) {
  exigir(d, [['nome', 'Digite o nome da loja.'], regraTel, ['endereco', 'Digite o endereço.'], ['cidade', 'Digite a cidade.']]);
  const novo = {};
  novo.estoqueBaixo = Math.floor(Number(d.estoqueBaixo));
  if (!(novo.estoqueBaixo >= 0)) throw new ErroCampo('estoqueBaixo', 'Digite um número, como 3.');
  for (const k of ['nome', 'tel', 'instagram', 'endereco', 'cidade', 'horario', 'aviso']) novo[k] = String(d[k] || '').trim();
  Object.assign(S.loja, novo);
  salvar('loja');
}

const reaisOuErro = (d, k) => { const v = paraCentavos(d[k]); if (String(d[k]).trim() === '' || !(v >= 0)) throw new ErroCampo(k, 'Digite um valor em reais, como 14,90.'); return v; };
const pctOuErro = (d, k, min, max) => { const v = Math.round(Number(d[k])); if (d[k] === '' || !(v >= min && v <= max)) throw new ErroCampo(k, `Digite um número entre ${min} e ${max}.`); return v; };
export function salvarFrete(d) {
  const novo = Object.fromEntries(['freteGratis', 'freteEconomico', 'freteRapido'].map((k) => [k, reaisOuErro(d, k)]));
  novo.descPix = pctOuErro(d, 'descPix', 0, 50);
  Object.assign(S.loja, novo); salvar('loja');
}
export function salvarCupom(d) {
  const codigo = String(d.cupomCodigo || '').trim().toUpperCase();
  if (!/^[A-Z0-9]{3,20}$/.test(codigo)) throw new ErroCampo('cupomCodigo', 'Use de 3 a 20 letras e números, sem espaço.');
  Object.assign(S.loja, { cupomPct: pctOuErro(d, 'cupomPct', 1, 70), cupomCodigo: codigo, cupomAtivo: !!d.cupomAtivo }); salvar('loja');
}
export function salvarMeta(d) { S.loja.meta = reaisOuErro(d, 'meta'); salvar('loja'); }
export const precoPromo = (p, pct) => Math.round((p.de || p.preco) * (1 - pct / 100));
export function fazerPromocao(pid, pct) {
  const n = pctOuErro({ pct }, 'pct', 1, 70); const p = produto(pid); const cheio = p.de || p.preco;
  p.preco = precoPromo(p, n); p.de = cheio; salvar('produtos'); return p;
}
export function tirarPromocao(pid) { const p = produto(pid); if (p.de) { p.preco = p.de; p.de = null; salvar('produtos'); } return p; }

/* ---------- Números do painel ---------- */
const pagoEm = (p) => p.historico.find((h) => h.status === 'pago')?.em;
export function vendasPorDia(n = 14) {
  const hoje = inicioDoDia();
  return Array.from({ length: n }, (_, i) => {
    const ini = new Date(hoje); ini.setDate(ini.getDate() - (n - 1 - i));
    const fim = new Date(ini); fim.setDate(fim.getDate() + 1);
    const ps = S.pedidos.filter((p) => p.pagamento.status === 'aprovado' && pagoEm(p) && new Date(pagoEm(p)) >= ini && new Date(pagoEm(p)) < fim);
    return { dia: ini, qtd: ps.length, total: ps.reduce((t, p) => t + totais(p).total, 0) };
  });
}
const variacao = (a, b) => (b ? Math.round((a / b - 1) * 100) : null);
function janela(ini, fim) {
  const dentro = (iso) => { const t = new Date(iso); return t >= ini && t < fim; };
  const pagos = S.pedidos.filter((p) => p.pagamento.status === 'aprovado' && pagoEm(p) && dentro(pagoEm(p)));
  const total = pagos.reduce((t, p) => t + totais(p).total, 0);
  return { pagos, total, valorItens: pagos.reduce((t, p) => t + totais(p).subtotal, 0), qtd: pagos.length, ticket: pagos.length ? Math.round(total / pagos.length) : 0, itens: pagos.reduce((t, p) => t + p.itens.reduce((q, i) => q + i.qtd, 0), 0), dentro };
}
// Tudo o que a tela Números mostra, dos últimos N dias e comparado com os N dias anteriores
export function relatorio(dias) {
  const fim = inicioDoDia(); fim.setDate(fim.getDate() + 1);
  const ini = new Date(fim); ini.setDate(ini.getDate() - dias); const antes = new Date(ini); antes.setDate(antes.getDate() - dias);
  const a = janela(ini, fim); const b = janela(antes, ini); const serie = vendasPorDia(dias * 2);
  const saida = new Map(S.produtos.map((p) => [p.id, { p, qtd: 0, valor: 0 }]));
  const soma = (pid, q, v) => { const s = saida.get(pid); if (s) { s.qtd += q; s.valor += v; } };
  a.pagos.forEach((p) => p.itens.forEach((i) => soma(i.pid, i.qtd, i.preco * i.qtd)));
  S.movimentos.filter((m) => m.tipo === 'loja' && a.dentro(m.em)).forEach((m) => soma(m.pid, -m.qtd, (m.valor || 0) + (m.desc || 0) + (m.fiel || 0)));
  const todos = [...saida.values()]; const unidades = todos.reduce((t, s) => t + s.qtd, 0);
  const mais = todos.filter((s) => s.qtd).sort((x, y) => y.qtd - x.qtd || y.valor - x.valor).map((s) => ({ ...s, pct: Math.round((s.qtd / unidades) * 100), dura: Math.floor(disponivel(s.p) / (s.qtd / dias)) }));
  const menos = todos.filter((s) => noAr(s.p) && disponivel(s.p)).sort((x, y) => x.qtd - y.qtd || disponivel(y.p) * y.p.preco - disponivel(x.p) * x.p.preco).map((s) => ({ ...s, parado: disponivel(s.p) * s.p.preco }));
  const conta = (f) => a.pagos.reduce((m, p) => { const k = f(p); m[k] = (m[k] || 0) + 1; return m; }, {});
  const cats = S.categorias.map((c) => ({ c, valor: todos.filter((s) => s.p.cat === c.id).reduce((t, s) => t + s.valor, 0), qtd: todos.filter((s) => s.p.cat === c.id).reduce((t, s) => t + s.qtd, 0) })).sort((x, y) => y.valor - x.valor);
  const semana = Array.from({ length: 7 }, (_, d) => ({ d, total: a.pagos.filter((p) => new Date(pagoEm(p)).getDay() === d).reduce((t, p) => t + totais(p).total, 0), qtd: a.pagos.filter((p) => new Date(pagoEm(p)).getDay() === d).length }));
  const jaComprou = new Set(S.pedidos.filter((p) => p.pagamento.status === 'aprovado' && pagoEm(p) && new Date(pagoEm(p)) < ini).map((p) => p.cliente.email));
  const quem = [...new Set(a.pagos.map((p) => p.cliente.email))];
  const cancelados = S.pedidos.filter((p) => p.status === 'cancelado' && a.dentro(p.historico.at(-1).em)).length;
  const comEntrega = a.pagos.filter((p) => p.entrega.id !== 'retirada');
  return {
    dias, ...a, antes: b, serie: serie.slice(dias), serieAntes: serie.slice(0, dias), var: { total: variacao(a.total, b.total), qtd: variacao(a.qtd, b.qtd), ticket: variacao(a.ticket, b.ticket), itens: variacao(a.itens, b.itens) },
    unidades, mais, menos, cats, semana, pagamento: conta((p) => p.pagamento.metodo), entrega: conta((p) => p.entrega.id),
    frete: { cobrado: comEntrega.reduce((t, p) => t + p.entrega.preco, 0), gratis: comEntrega.filter((p) => !p.entrega.preco).length, comEntrega: comEntrega.length },
    pessoas: { novas: quem.filter((e) => !jaComprou.has(e)).length, voltaram: quem.filter((e) => jaComprou.has(e)).length }, cancelados,
  };
}
// Todas as vendas dos últimos N dias, do site e do balcão, no mesmo formato
export const FORMAS = [['pix', 'Pix'], ['dinheiro', 'Dinheiro'], ['debito', 'Cartão de débito'], ['credito', 'Crédito à vista'], ['parcelado', 'Crédito parcelado']];
export const formaTxt = (pag, n) => (pag === 'pix' ? 'Pix' : pag === 'dinheiro' ? 'Dinheiro' : pag === 'debito' ? 'Cartão de débito' : pag ? (n > 1 ? `Crédito em ${n}x` : 'Crédito à vista') : 'Pagamento não informado');
const grupoPag = (pag, n) => (!pag ? '' : ['pix', 'dinheiro', 'debito'].includes(pag) ? pag : n > 1 ? 'parcelado' : 'credito');
// Cada item traz o que foi pago (valor), quanto a promoção baixou (promo) e quanto saiu no cupom ou no balcão (extra).
const itemVenda = (i, qtd, bruto, extra, tipoExtra, fiel = 0) => ({ pid: i.pid, nome: i.nome, varNome: i.varNome, qtd, valor: bruto - extra - fiel, fiel, promo: i.de ? Math.max(0, i.de * qtd - bruto) : 0, extra, tipoExtra: extra ? tipoExtra : '' });
function itensPedido(p) { // cupom e pontos valem para o pedido todo, então são divididos entre os itens
  const sub = totais(p).subtotal; const divide = (valor) => { let resta = valor; return p.itens.map((i, k) => { const x = k === p.itens.length - 1 ? resta : Math.floor(valor * i.preco * i.qtd / sub); resta -= x; return x; }); };
  const cupom = divide(p.desconto); const fiel = divide(p.resgate?.valor || 0);
  return p.itens.map((i, k) => itemVenda(i, i.qtd, i.preco * i.qtd, cupom[k], 'cupom', fiel[k]));
}
export const descontoDe = (i, tipo) => (tipo === 'promo' ? i.promo : tipo === 'fiel' ? i.fiel : tipo ? (i.tipoExtra === tipo ? i.extra : 0) : i.promo + i.extra + i.fiel);
export function vendas(dias, onde = '') {
  const ini = inicioDoDia(); ini.setDate(ini.getDate() - dias + 1); const l = [];
  S.pedidos.forEach((p) => { const em = p.pagamento.status === 'aprovado' && pagoEm(p); if (em && new Date(em) >= ini) l.push({ em, cod: p.cod, onde: 'site', quem: p.cliente.nome, itens: itensPedido(p), pix: totais(p).pix, total: totais(p).total, pag: p.pagamento.metodo, parcelas: p.pagamento.parcelas || 1 }); });
  vendasBalcao().forEach((v) => { if (new Date(v.em) >= ini) l.push({ em: v.em, onde: 'balcao', quem: v.quem, itens: v.itens.map((m) => itemVenda(m, -m.qtd, (m.valor || 0) + (m.desc || 0) + (m.fiel || 0), m.desc || 0, 'balcao', m.fiel || 0)), pix: 0, total: v.total, pag: v.pag, parcelas: v.parcelas }); });
  l.forEach((x) => { x.grupo = grupoPag(x.pag, x.parcelas); x.qtd = x.itens.reduce((t, i) => t + i.qtd, 0); });
  return l.filter((x) => !onde || x.onde === onde).sort((a, b) => b.em.localeCompare(a.em));
}
export function vendasDoMes() { const i = new Date(); i.setDate(1); i.setHours(0, 0, 0, 0); return janela(i, new Date(Date.now() + DIA)).total; }
export function estoqueBaixo() {
  return S.produtos.filter((p) => p.ativo).flatMap((p) => p.vars.filter((v) => livre(v) <= S.loja.estoqueBaixo).map((v) => ({ p, v }))).sort((a, b) => livre(a.v) - livre(b.v));
}
// Junta três origens: contas do site, compras sem conta e a agenda da dona. A chave é o e-mail ou, sem e-mail, o número da agenda.
export function clientes() {
  const m = new Map(); const novo = (x) => ({ tel: '', email: '', obs: '', canal: 'site', conta: false, manual: false, pedidos: [], balcao: [], ...x });
  S.contas.filter((c) => c.perfil === 'CLIENTE').forEach((c) => m.set(c.email, novo({ chave: c.email, nome: c.nome, email: c.email, tel: c.tel, conta: true, pontos: saldoPontos(c) })));
  S.pedidos.forEach((p) => {
    const chave = (p.contaId && S.contas.find((c) => c.id === p.contaId)?.email) || p.cliente.email.trim().toLowerCase();
    if (!m.has(chave)) m.set(chave, novo({ ...p.cliente, email: chave, chave }));
    m.get(chave).pedidos.push(p);
  });
  S.agenda.forEach((a) => { // o que a dona escreveu vale mais do que veio do site
    const chave = a.email || a.id; const campos = { nome: a.nome, tel: a.tel, canal: a.canal, obs: a.obs };
    if (m.has(chave)) Object.assign(m.get(chave), campos); else m.set(chave, novo({ ...campos, email: a.email, chave, manual: true }));
  });
  vendasBalcao().forEach((x) => { if (x.cliente) m.get(x.cliente)?.balcao.push(x); });
  return [...m.values()].map((c) => ({ ...c, gasto: c.pedidos.filter((p) => p.pagamento.status === 'aprovado').reduce((t, p) => t + totais(p).total, 0) + c.balcao.reduce((t, x) => t + x.total, 0) }))
    .sort((a, b) => b.gasto - a.gasto || a.nome.localeCompare(b.nome));
}
const naAgenda = (chave) => S.agenda.find((a) => (a.email || a.id) === chave);
function trocarChave(de, para) { // o e-mail mudou: agenda, vendas do balcão e visitas acompanham
  const a = naAgenda(de); if (a) { if (naAgenda(para)) S.agenda = S.agenda.filter((x) => x !== a); else a.email = para; }
  S.movimentos.forEach((m) => { if (m.cliente === de) m.cliente = para; }); S.visitas.forEach((v) => { if (v.quem === de) v.quem = para; });
  salvar('agenda', 'movimentos', 'visitas');
}
export function salvarCliente(d, chave) {
  exigir(d, [['nome', 'Digite o nome da cliente.']]);
  const todos = clientes(); const k = chave && todos.find((x) => x.chave === chave); const num = (t) => String(t || '').replace(/\D/g, '');
  const tel = String(d.tel || '').trim(); const email = k && !k.manual ? k.chave : String(d.email || '').trim().toLowerCase();
  if (tel && num(tel).length < 10) throw new ErroCampo(...regraTel.slice(0, 2));
  if (d.canal === 'whats' && !tel) throw new ErroCampo('tel', 'Para cliente do WhatsApp, digite o telefone com DDD.');
  if (email && !emailOk(email)) throw new ErroCampo(...regraEmail.slice(0, 2));
  const igual = (f) => todos.find((x) => x !== k && f(x));
  const t = tel && num(tel) !== num(k?.tel) && igual((x) => num(x.tel) === num(tel)); if (t) throw new ErroCampo('tel', `Este telefone já é de ${t.nome}.`);
  const e = email && igual((x) => x.chave === email); if (e) throw new ErroCampo('email', `Este e-mail já é de ${e.nome}.`);
  let a = k && naAgenda(chave);
  if (!a) { a = { id: 'a-' + uid(), criada: agora() }; S.agenda.push(a); }
  Object.assign(a, { nome: d.nome.trim(), tel, email, canal: d.canal || 'site', obs: String(d.obs || '').trim() });
  const conta = k?.conta && contaDe(chave); if (conta && 'niver' in d) { conta.niver = mesOk(d.niver); salvar('contas'); }
  const nova = a.email || a.id; S.movimentos.forEach((m) => { if (chave && m.cliente === chave) { m.cliente = nova; m.quem = a.nome; } });
  salvar('agenda', 'movimentos'); return nova;
}
export function excluirCliente(chave) {
  S.agenda = S.agenda.filter((a) => (a.email || a.id) !== chave);
  S.movimentos.forEach((m) => { if (m.cliente === chave) { delete m.cliente; delete m.quem; } });
  salvar('agenda', 'movimentos');
}

/* ---------- Visitas ao site ---------- */
const visitasDesde = (dias) => { const ini = inicioDoDia(); ini.setDate(ini.getDate() - dias + 1); return S.visitas.filter((v) => new Date(v.em) >= ini); };
function contarVistos(vs) {
  const n = new Map(); vs.forEach((v) => v.pids.forEach((id) => n.set(id, (n.get(id) || 0) + 1)));
  const produtos = [...n].map(([id, k]) => ({ p: produto(id), n: k })).filter((x) => x.p).sort((a, b) => b.n - a.n);
  const cats = S.categorias.map((c) => ({ c, n: produtos.reduce((t, x) => t + (x.p.cat === c.id ? x.n : 0), 0) })).filter((x) => x.n).sort((a, b) => b.n - a.n);
  return { produtos, cats };
}
export function visitasDe(chave, dias = 30) { const vs = visitasDesde(dias).filter((v) => v.quem === chave); return { visitas: vs.length, ultima: vs.reduce((m, v) => (v.em > m ? v.em : m), ''), ...contarVistos(vs) }; }
export function relatorioVisitas(dias) {
  const vs = visitasDesde(dias); const vendasSite = vendas(dias, 'site'); const { produtos, cats } = contarVistos(vs);
  produtos.forEach((x) => { x.vendeu = vendasSite.reduce((t, v) => t + v.itens.reduce((q, i) => q + (i.pid === x.p.id ? i.qtd : 0), 0), 0); });
  const alerta = produtos.slice(0, 10).filter((x) => x.n >= 20).sort((a, b) => a.vendeu / a.n - b.vendeu / b.n)[0];
  const quem = clientes().map((k) => ({ k, vs: vs.filter((v) => v.quem === k.chave) })).filter((x) => x.vs.length).map((x) => ({ k: x.k, visitas: x.vs.length, cat: contarVistos(x.vs).cats[0]?.c })).sort((a, b) => b.visitas - a.visitas);
  return { visitas: vs.length, pessoas: new Set(vs.map((v) => v.quem || v.vis)).size, olharam: vs.filter((v) => v.pids.length).length, vistos: vs.reduce((t, v) => t + v.pids.length, 0), vendas: vendasSite.length, produtos, cats, alerta, clientes: quem };
}

/* ---------- Outra aba mudou algo ---------- */
export function recarregar(...ks) { for (const k of ks.length ? ks : CHAVES) { const v = ler(k); if (v !== null || ['sessao', 'sessaoDona', 'cupom'].includes(k)) S[k] = v; } }
