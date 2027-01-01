// Peças do plano fidelidade usadas na loja, no carrinho e no checkout.
import { h, ico, btn, reais, cx } from './ui.js';
import * as L from './loja.js';
import s from './estilos/pontos.module.css';
const { S } = L;
export const pts = (n) => `${n.toLocaleString('pt-BR')} ${n === 1 ? 'ponto' : 'pontos'}`;
export const regra = () => `A cada ${pts(S.loja.fielPontos)}, você ganha ${reais(S.loja.fielValor)} de desconto.`;
const marco = () => h`<i class="${s.icone}">${ico('presente')}</i>`;

/* Para quem ainda não entrou: mostra o que ganha, mas a compra sem conta continua livre */
export const convite = (valor, { depois = '', livre } = {}) => (!S.loja.fielAtivo || L.cliente() ? '' : h`<section class="${s.convite}">${marco()}<div><h2>Compre com conta e ganhe pontos</h2><p>${valor ? h`Esta compra vale <b>${pts(L.pontosDe(valor))}</b>. ` : ''}${regra()}</p>
  <div class="${s.btns}">${btn('Criar conta grátis', { href: `#/criar-conta${depois && `?depois=${depois}`}` })}${btn('Já tenho conta', { href: `#/entrar${depois && `?depois=${depois}`}`, tipo: 'claro' })}</div>${livre ? h`<p class="${s.livre}">Prefere comprar sem conta? É só preencher abaixo. Só não junta pontos.</p>` : ''}</div></section>`);

/* Para quem entrou: trocar pontos por desconto nesta compra */
export function usarPontos(r) {
  const k = L.cliente(); if (!S.loja.fielAtivo || !k) return '';
  const saldo = L.saldoPontos(k); const t = L.trocaPossivel(r.base); const vale = L.pontosDe(r.liquido);
  return h`<section class="${s.usar}">${t.pontos ? h`<label><input type="checkbox" data-usa-pontos data-k="usa-pontos" ${r.resgate ? h`checked` : ''}><span><b>Usar ${pts(t.pontos)}</b>e pagar ${reais(t.valor)} a menos. Você tem ${pts(saldo)}.</span></label>` : h`<p>${ico('presente')}<span>Você tem <b>${pts(saldo)}</b>. ${saldo < S.loja.fielPontos ? `Faltam ${pts(S.loja.fielPontos - saldo)} para ganhar ${reais(S.loja.fielValor)}.` : 'Esta compra é pequena demais para trocar pontos.'}</span></p>`}<small>Esta compra vale ${pts(vale)}, que entram quando o pagamento cair.</small></section>`;
}
export const faixa = () => { if (!S.loja.fielAtivo) return ''; const k = L.cliente(); return h`<a href="#/fidelidade" class="${s.faixa}">${ico('presente')}<span><b>Plano fidelidade</b>${k ? `Você tem ${pts(L.saldoPontos(k))}` : `Compre com conta e junte pontos. ${regra()}`}</span>${ico('ir')}</a>`; };
/* No fim da compra */
export function ganhou(p) {
  if (!S.loja.fielAtivo) return '';
  const k = L.cliente(); if (!p.contaId) return k ? '' : h`<p class="${s.fim}">${ico('presente')}<span>Na próxima compra, <a href="#/criar-conta">crie uma conta</a> e junte pontos para ganhar desconto.</span></p>`;
  if (k?.id !== p.contaId) return '';
  return h`<p class="${s.fim}">${ico('presente')}<span>${p.pagamento.status === 'aprovado' ? h`Você ganhou <b>${pts(p.pontos || 0)}</b> e agora tem ${pts(L.saldoPontos(k))}. <a href="#/fidelidade">Ver pontos</a>` : h`Você ganha <b>${pts(L.pontosPedido(p))}</b> quando o pagamento cair.`}</span></p>`;
}
/* Página do plano */
export function corpoFidelidade() {
  const l = S.loja; const k = L.cliente();
  const passos = h`<ol class="${s.passos}">${[['perfil', 'Entre na sua conta', 'Criar é grátis. Sem conta dá para comprar, mas não junta pontos.'], ['carrinho', 'Compre e junte', 'Cada R$ 1 em produtos vale 1 ponto, no site e na loja física. Entrega não conta.'], ['presente', 'Troque por desconto', `${regra()} É só marcar no carrinho.`]].map(([i, t, x]) => h`<li><i>${ico(i)}</i><div><b>${t}</b><p>${x}</p></div></li>`)}</ol><p class="${s.nota}">Os pontos entram quando o pagamento é aprovado. Se a compra for cancelada ou devolvida, os pontos dela saem. Na loja física, diga seu nome no balcão.</p>`;
  if (!k) return h`<section class="${s.heroi}"><h2>Suas compras viram desconto</h2><p>${regra()}</p><div class="${s.btns}">${btn('Criar conta grátis', { href: '#/criar-conta' })}${btn('Já tenho conta', { href: '#/entrar', tipo: 'claro' })}</div></section>${passos}`;
  const saldo = L.saldoPontos(k); const vezes = Math.floor(saldo / l.fielPontos); const resto = saldo % l.fielPontos; const hist = L.historicoPontos(k);
  return h`<section class="${s.heroi}"><p>Você tem</p><b class="${s.saldo}">${pts(saldo)}</b>${vezes ? h`<p>Já valem <b>${reais(vezes * l.fielValor)}</b> de desconto na próxima compra.</p>` : ''}
    <progress max="${l.fielPontos}" value="${resto}" aria-label="Pontos para o próximo desconto"></progress><p>Faltam ${pts(l.fielPontos - resto)} para ${vezes ? 'mais ' : 'ganhar '}${reais(l.fielValor)}.</p></section>
    ${hist.length ? h`<section class="${s.hist}"><h2>Seus pontos</h2><ul>${hist.slice(0, 20).map((x) => h`<li><div><b>${x.titulo}</b><span>${new Date(x.em).toLocaleDateString('pt-BR')}</span></div><strong class="${cx(x.n < 0 && s.usou)}">${x.n > 0 ? '+' : ''}${x.n}</strong></li>`)}</ul></section>` : ''}<h2 class="${s.como}">Como funciona</h2>${passos}`;
}
