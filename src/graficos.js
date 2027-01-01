// Gráficos em HTML e SVG, sem biblioteca. Cada um traz os valores também em texto ou tabela.
import { h, cx, reais, data, plural, foto } from './ui.js';
import g from './estilos/graficos.module.css';

export const CORES = ['#7b52c4', '#e0207f', '#2391c4']; // testadas para daltonismo e contraste
const curto = (v) => Math.round(v / 100).toLocaleString('pt-BR');
function escala(max) {
  const bruto = Math.max(max, 100) / 100 / 3; const pot = 10 ** Math.floor(Math.log10(bruto));
  return [1, 2, 2.5, 5, 10].map((x) => x * pot).find((x) => x >= bruto) * 100;
}
const eixo = (passo) => h`<div class="${g.eixo}" aria-hidden="true">${[3, 2, 1, 0].map((k) => h`<span>${curto(k * passo)}</span>`)}</div>`;
const lado = (i, n) => (i < n * 0.25 ? g.dicaEsq : i > n * 0.75 ? g.dicaDir : '');
const tabela = (cab, linhas) => h`<details class="${g.tabela}"><summary>Ver em tabela</summary><div tabindex="0" role="region" aria-label="Tabela"><table><thead><tr>${cab.map((t) => h`<th scope="col">${t}</th>`)}</tr></thead><tbody>${linhas.map((l) => h`<tr>${l.map((t) => h`<td>${t}</td>`)}</tr>`)}</tbody></table></div></details>`;

/* Colunas por dia */
export function colunas(v) {
  const passo = escala(Math.max(...v.map((d) => d.total))); const pct = (x) => ((x / (passo * 3)) * 100).toFixed(1); const n = v.length;
  const pico = v.reduce((m, d, i) => (d.total > v[m].total ? i : m), 0);
  return h`<div class="${g.graf}" role="img" aria-label="Vendas por dia. O maior dia foi ${data(v[pico].dia)}, com ${reais(v[pico].total)}.">${eixo(passo)}
    <div class="${g.area}" style="--n:${n}">${v.map((d, i) => h`<span class="${cx(g.col, i === n - 1 && g.hoje, lado(i, n))}" tabindex="-1"><i style="height:${pct(d.total)}%"></i>${i === pico && d.total ? h`<em style="bottom:${pct(d.total)}%">${curto(d.total)}</em>` : ''}<span class="${g.dica}"><b>${reais(d.total)}</b>${data(d.dia)}, ${plural(d.qtd, 'pedido', 'pedidos')}</span></span>`)}</div>
    <div class="${g.dias}" style="--n:${n}" aria-hidden="true">${v.map((d, i) => h`<span>${i === n - 1 ? 'hoje' : d.dia.getDate()}</span>`)}</div></div>
    ${tabela(['Dia', 'Pedidos', 'Vendas'], [...v].reverse().map((d) => [data(d.dia), d.qtd, reais(d.total)]))}`;
}

/* Linha: período atual contra o anterior */
export function linha(v, antes) {
  const n = v.length; const passo = escala(Math.max(...v.map((d) => d.total), ...antes.map((d) => d.total))); const y = (x) => 100 - (x / (passo * 3)) * 100; const x = (i) => ((i + 0.5) / n) * 100;
  const pts = (s) => s.map((d, i) => `${x(i).toFixed(2)},${y(d.total).toFixed(2)}`).join(' ');
  const cada = n > 10 ? 5 : 1;
  return h`<ul class="${g.legenda}"><li><i style="background:${CORES[0]}"></i>Estes ${n} dias</li><li><i class="${g.tracejado}"></i>${n} dias antes</li></ul>
    <div class="${g.graf}" role="img" aria-label="Linha de vendas dos últimos ${n} dias comparada com os ${n} dias anteriores.">${eixo(passo)}
    <div class="${g.area}" style="--n:${n}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="${x(0)},100 ${pts(v)} ${x(n - 1)},100" fill="${CORES[0]}" opacity=".12"/><polyline points="${pts(antes)}" fill="none" stroke="#8f899b" stroke-width="2" stroke-dasharray="5 5" vector-effect="non-scaling-stroke"/><polyline points="${pts(v)}" fill="none" stroke="${CORES[0]}" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>
      ${v.map((d, i) => h`<span class="${cx(g.ponto, lado(i, n))}" tabindex="-1"><u style="top:${y(d.total).toFixed(1)}%"></u><span class="${g.dica}"><b>${reais(d.total)}</b>${data(d.dia)}, ${plural(d.qtd, 'pedido', 'pedidos')}<br>Antes: ${reais(antes[i].total)}</span></span>`)}</div>
    <div class="${g.dias}" style="--n:${n}" aria-hidden="true">${v.map((d, i) => h`<span>${(n - 1 - i) % cada ? '' : i === n - 1 ? 'hoje' : d.dia.getDate()}</span>`)}</div></div>
    ${tabela(['Dia', 'Pedidos', 'Vendas', 'Antes'], v.map((d, i) => [data(d.dia), d.qtd, reais(d.total), reais(antes[i].total)]).reverse())}`;
}

/* Rosca: partes de um total (até 3) */
export function rosca(partes, centro) {
  const total = partes.reduce((t, p) => t + p.v, 0); if (!total) return h`<p>Ainda não há dados neste período.</p>`;
  const vivas = partes.filter((p) => p.v).length; const R = 40; const C = 2 * Math.PI * R; let acum = 0;
  return h`<div class="${g.rosca}"><div><svg viewBox="0 0 100 100" aria-hidden="true">${partes.map((p, i) => { const f = p.v / total; const vao = vivas > 1 ? 2 : 0; const s = h`<circle cx="50" cy="50" r="${R}" fill="none" stroke="${CORES[i]}" stroke-width="14" stroke-dasharray="${Math.max(0, f * C - vao).toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-acum * C).toFixed(2)}" transform="rotate(-90 50 50)"/>`; acum += f; return p.v ? s : ''; })}</svg><p><b>${total}</b>${centro}</p></div>
    <ul>${partes.map((p, i) => h`<li><i style="background:${CORES[i]}"></i><span>${p.nome}</span><b>${Math.round((p.v / total) * 100)}%</b><small>${p.v}</small></li>`)}</ul></div>`;
}

/* Barras deitadas */
export function deitadas(itens) {
  const max = Math.max(...itens.map((i) => i.v), 1);
  return h`<ul class="${g.deitadas}">${itens.map((i) => h`<li><div><span>${i.nome}</span><b>${i.txt}</b></div><p><i style="width:${((i.v / max) * 100).toFixed(1)}%"></i></p></li>`)}</ul>`;
}

/* Dias da semana */
export function semana(v) {
  const nomes = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']; const max = Math.max(...v.map((d) => d.total), 1);
  return h`<ul class="${g.semana}">${[1, 2, 3, 4, 5, 6, 0].map((k) => v[k]).map((d) => h`<li class="${cx(d.total === max && g.melhor)}"><b>${curto(d.total)}</b><p><i style="height:${((d.total / max) * 100).toFixed(1)}%"></i></p><span>${nomes[d.d]}</span></li>`)}</ul>`;
}

/* Ranking com foto */
export const ranking = (itens, { acao } = {}) => { const max = Math.max(...itens.map((i) => i.v), 1); return h`<ol class="${g.ranking}">${itens.map((i, k) => h`<li>${foto(i.p.fotos[0], { pos: i.p.pos })}<div><p><b>${i.semPos ? '' : `${k + 1}. `}${i.p.nome}</b><strong>${i.txt}</strong></p>${i.v != null ? h`<span class="${g.trilha}"><i style="width:${((i.v / max) * 100).toFixed(1)}%"></i></span>` : ''}<small>${i.sub}</small></div>${acao ? acao(i) : ''}</li>`)}</ol>`; };
