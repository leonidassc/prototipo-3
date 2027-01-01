// Peças do plano fidelidade usadas na loja, no carrinho e no checkout.
import { h, ico, btn, reais, cx, campo, dia, foto, acoes, confirmar, nav, toast } from './ui.js';
import * as L from './loja.js';
import s from './estilos/pontos.module.css';
const { S } = L;
export const pts = (n) => `${n.toLocaleString('pt-BR')} ${n === 1 ? 'ponto' : 'pontos'}`;
export const regra = () => `A cada ${pts(S.loja.fielPontos)}, você ganha ${reais(S.loja.fielValor)} de desconto.`;
export const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
export const campoNiver = (valor = '', dica = 'No mês do aniversário, suas compras valem pontos em dobro.') => campo('niver', 'Mês do aniversário', { valor, opcional: true, largo: true, dica, opcoes: [['', 'Prefiro não dizer'], ...MESES.map((m, i) => [i + 1, m])] });
const prazo = (n) => (n === 12 ? '1 ano' : n === 24 ? '2 anos' : `${n} meses`);
const dataPts = (em) => dia(new Date(em).toLocaleDateString('sv-SE'));
const marco = () => h`<i class="${s.icone}">${ico('presente')}</i>`;

/* Para quem ainda não entrou: mostra o que ganha, mas a compra sem conta continua livre */
export const convite = (valor, { depois = '', livre } = {}) => (!S.loja.fielAtivo || L.cliente() ? '' : h`<section class="${s.convite}">${marco()}<div><h2>Compre com conta e ganhe pontos</h2><p>${valor ? h`Esta compra vale <b>${pts(L.pontosDe(valor))}</b>. ` : ''}${regra()}${S.loja.fielBoasVindas ? ` Criando a conta agora, você já começa com ${pts(S.loja.fielBoasVindas)}.` : ''}</p>
  <div class="${s.btns}">${btn('Criar conta grátis', { href: `#/criar-conta${depois && `?depois=${depois}`}` })}${btn('Já tenho conta', { href: `#/entrar${depois && `?depois=${depois}`}`, tipo: 'claro' })}</div>${livre ? h`<p class="${s.livre}">Prefere comprar sem conta? É só preencher abaixo. Só não junta pontos.</p>` : ''}</div></section>`);

/* Para quem entrou: trocar pontos por desconto nesta compra */
export function usarPontos(r) {
  const k = L.cliente(); if (!S.loja.fielAtivo || !k) return '';
  const saldo = L.saldoPontos(k); const t = L.trocaPossivel(r.base); const vale = L.pontosGanha(r.liquido, k);
  return h`<section class="${s.usar}">${t.pontos ? h`<label><input type="checkbox" data-usa-pontos data-k="usa-pontos" ${r.resgate ? h`checked` : ''}><span><b>Usar ${pts(t.pontos)}</b>e pagar ${reais(t.valor)} a menos. Você tem ${pts(saldo)}.</span></label>` : h`<p>${ico('presente')}<span>Você tem <b>${pts(saldo)}</b>. ${saldo < S.loja.fielPontos ? `Faltam ${pts(S.loja.fielPontos - saldo)} para ganhar ${reais(S.loja.fielValor)}.` : 'Esta compra é pequena demais para trocar pontos.'}</span></p>`}<small>Esta compra vale ${pts(vale)}${L.mesNiver(k) ? ', em dobro pelo seu aniversário' : ''}, que entram quando o pagamento cair.</small></section>`;
}
export const faixa = () => { if (!S.loja.fielAtivo) return ''; const k = L.cliente(); return h`<a href="#/fidelidade" class="${s.faixa}">${ico('presente')}<span><b>Plano fidelidade</b>${k ? `Você tem ${pts(L.saldoPontos(k))}` : `Compre com conta e junte pontos. ${regra()}`}</span>${ico('ir')}</a>`; };
/* No fim da compra */
export function ganhou(p) {
  if (!S.loja.fielAtivo) return '';
  const k = L.cliente(); if (!p.contaId) return k ? '' : h`<p class="${s.fim}">${ico('presente')}<span>Na próxima compra, <a href="#/criar-conta">crie uma conta</a> e junte pontos para ganhar desconto.</span></p>`;
  if (k?.id !== p.contaId) return '';
  return h`<p class="${s.fim}">${ico('presente')}<span>${p.pagamento.status === 'aprovado' ? h`Você ganhou <b>${pts(p.pontos || 0)}</b> e agora tem ${pts(L.saldoPontos(k))}. <a href="#/fidelidade">Ver pontos</a>` : h`Você ganha <b>${pts(L.pontosPedido(p))}</b> quando o pagamento cair.`}</span></p>`;
}
/* Brindes: trocar por pontos e acompanhar o que falta receber */
export const fotoBrinde = (b) => { const p = b && L.produto(b.pid); return p ? foto(p.fotos[0], { pos: p.pos }) : h`<i class="${s.semFoto}">${ico('presente')}</i>`; };
function vitrine(saldo) { // saldo null: quem ainda não entrou
  const l = L.brindesNoAr(); if (!l.length) return '';
  return h`<section class="${s.brindes}"><h2>Troque por brindes</h2><p>Retire na loja ou receba junto com o próximo pedido.</p><ul>${l.map((b) => h`<li>${fotoBrinde(b)}<div><b>${b.nome}</b>${b.desc ? h`<p>${b.desc}</p>` : ''}<strong>${pts(b.pontos)}</strong></div>${saldo === null ? '' : saldo >= b.pontos ? btn('Trocar', { a: 'trocarBrinde', d: { id: b.id, k: 'br-' + b.id } }) : h`<small>Faltam ${pts(b.pontos - saldo)}</small>`}</li>`)}</ul></section>`;
}
function aReceber(k) {
  const l = L.resgatesDe(k.id); if (!l.length) return '';
  return h`<section class="${s.receber}"><h2>Seus presentes</h2><ul>${l.map((x) => h`<li>${ico('presente')}<div><b>${x.nome}</b><span>${x.tipo === 'mimo' ? `Um mimo da loja para você${x.recado ? `: ${x.recado}` : '.'}` : `Trocado por ${pts(x.pontos)}.`}</span></div></li>`)}</ul><p>Retire na loja dizendo seu nome, ou receba junto com o próximo pedido.</p></section>`;
}
acoes.trocarBrinde = async (el) => {
  const b = L.brinde(el.dataset.id); const k = L.cliente(); if (!b || !k) return;
  if (!(await confirmar(`Trocar ${pts(b.pontos)}?`, `Você leva ${b.nome} e fica com ${pts(L.saldoPontos(k) - b.pontos)}.`, 'Trocar'))) return;
  L.trocarBrinde(b.id); nav.atualizar(); toast(`${b.nome} é seu!`);
};
/* Página do plano */
export function corpoFidelidade() {
  const l = S.loja; const k = L.cliente();
  const passos = h`<ol class="${s.passos}">${[['perfil', 'Entre na sua conta', `Criar é grátis${l.fielBoasVindas ? ` e já vale ${pts(l.fielBoasVindas)}` : ''}. Sem conta dá para comprar, mas não junta pontos.`], ['carrinho', 'Compre e junte', 'Cada R$ 1 em produtos vale 1 ponto, no site e na loja física.'], ['presente', 'Troque por desconto', `${regra()} No site, marque no carrinho. Na loja, peça no balcão.`]].map(([i, t, x]) => h`<li><i>${ico(i)}</i><div><b>${t}</b><p>${x}</p></div></li>`)}</ol>
  <section class="${s.regras}"><h2>Regras do plano</h2><dl>${[
    ['Quando os pontos entram?', 'Quando o pagamento é aprovado. Na loja física, diga seu nome no balcão.'],
    ['O que conta?', 'O valor dos produtos, depois de tirar cupom e pontos usados. A entrega não conta.'],
    ['Os pontos vencem?', l.fielMeses ? `Sim, ${prazo(l.fielMeses)} depois de ganhar. Usamos primeiro os que vencem antes. Se o prazo mudar, os pontos que você já tem não mudam.` : 'Não. Os pontos que você ganha hoje não vencem.'],
    ...(l.fielNiver ? [['E no meu aniversário?', 'No mês inteiro, suas compras valem pontos em dobro. Basta dizer o mês em Meus dados, antes de comprar.']] : []),
    ['E se eu cancelar ou devolver?', 'Os pontos daquela compra saem. Se você usou pontos nela, eles voltam com o mesmo prazo de antes.'],
    ['Como recebo um brinde?', 'Retire na loja dizendo seu nome, ou receba junto com o próximo pedido. Cada brinde vale enquanto houver estoque.'],
    ['Posso trocar por dinheiro?', 'Não. Eles valem como desconto em produtos ou brindes e não passam para outra pessoa.'],
  ].map(([a, b]) => h`<div><dt>${a}</dt><dd>${b}</dd></div>`)}</dl></section>`;
  if (!k) return h`<section class="${s.heroi}"><h2>Suas compras viram desconto</h2><p>${regra()}</p><div class="${s.btns}">${btn('Criar conta grátis', { href: '#/criar-conta' })}${btn('Já tenho conta', { href: '#/entrar', tipo: 'claro' })}</div></section>${vitrine(null)}${passos}`;
  const { saldo, linhas: hist, vence } = L.extratoPontos(k); const vezes = Math.floor(saldo / l.fielPontos); const resto = saldo % l.fielPontos;
  const aviso = l.fielNiver && (L.mesNiver(k) ? h`<p class="${s.fim}">${ico('presente')}<span><b>Feliz aniversário!</b> Este mês, suas compras valem pontos em dobro.</span></p>` : !k.niver ? h`<p class="${s.fim}">${ico('presente')}<span>Ganhe pontos em dobro no mês do seu aniversário. <a href="#/dados">Dizer o mês</a></span></p>` : '');
  return h`<section class="${s.heroi}"><p>Você tem</p><b class="${s.saldo}">${pts(saldo)}</b>${vezes ? h`<p>Já valem <b>${reais(vezes * l.fielValor)}</b> de desconto na próxima compra.</p>` : ''}
    <progress max="${l.fielPontos}" value="${resto}" aria-label="Pontos para o próximo desconto"></progress><p>Faltam ${pts(l.fielPontos - resto)} para ${vezes ? 'mais ' : 'ganhar '}${reais(l.fielValor)}.</p>${vence ? h`<p class="${s.vence}">${pts(vence.n)} ${vence.n === 1 ? 'vence' : 'vencem'} em ${dataPts(vence.em)}.</p>` : ''}</section>${aviso ? h`<div class="${s.avisoNiver}">${aviso}</div>` : ''}${aReceber(k)}${vitrine(saldo)}
    ${hist.length ? h`<section class="${s.hist}"><h2>Seus pontos</h2><ul>${hist.slice(0, 20).map((x) => h`<li><div><b>${x.titulo}</b><span>${new Date(x.em).toLocaleDateString('pt-BR')}</span></div><strong class="${cx(x.n < 0 && s.usou)}">${x.n > 0 ? '+' : ''}${x.n}</strong></li>`)}</ul></section>` : ''}<h2 class="${s.como}">Como funciona</h2>${passos}`;
}
