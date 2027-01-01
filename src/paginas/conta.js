import { h, ico, c, cx, btn, reais, data, campo, marcar, aviso, contas, miniItem, enderecoTxt, etiqueta, linhaTempo, vazio, foto, acoes, formularios, nav, toast, confirmar, painel, fecharPainel, plural, $ } from '../ui.js';
import * as L from '../loja.js';
import { CONTAS_DEMO } from '../dados.js';
import { camposEndereco } from './checkout.js';
import { corpoFidelidade, pts, campoNiver, MESES } from '../pontos.js';
import s from '../estilos/conta.module.css';
const { S } = L;

/* ---------- Entrar e criar conta ---------- */
export const caixaDemo = (quem) => h`<div class="${s.demo}"><p><b>Conta de demonstração${quem === 'dona' ? ' da dona' : ''}</b><br>${CONTAS_DEMO[quem].email}<br>senha: ${CONTAS_DEMO[quem].senha}</p>${btn('Preencher', { a: 'preencher', d: { quem }, tipo: 'claro' })}</div>`;
export const avisoSenha = () => aviso('Demonstração: não use uma senha real.');
acoes.preencher = (el) => { const d = CONTAS_DEMO[el.dataset.quem]; $('#f-email').value = d.email; $('#f-senha').value = d.senha; $('form[data-f] button[type=submit]').focus(); };
export function entrar({ q }) {
  if (L.cliente()) return { desvio: '#/perfil' };
  const dep = q.depois ? `?depois=${q.depois}` : '';
  return { titulo: 'Entrar', aba: 'perfil', topo: 'voltar', pai: '#/perfil', html: h`<div class="${s.estreito}"><img class="${s.logo}" src="./logo.png" alt="" width="88" height="88"><h1>Que bom te ver</h1>${caixaDemo('cliente')}
    <form data-f="entrar" class="${s.form}"><input type="hidden" name="depois" value="${q.depois || ''}">${campo('email', 'E-mail', { tipo: 'email', auto: 'username', largo: true })}${campo('senha', 'Senha', { tipo: 'password', auto: 'current-password', largo: true })}${avisoSenha()}${btn('Entrar', { submit: true })}</form>
    <p class="${s.troca}">Primeira vez aqui? <a href="#/criar-conta${dep}">Criar conta</a></p></div>` };
}
export function criar({ q }) {
  if (L.cliente()) return { desvio: '#/perfil' };
  return { titulo: 'Criar conta', aba: 'perfil', topo: 'voltar', pai: '#/perfil', html: h`<div class="${s.estreito}"><h1>Criar conta</h1><p>Guarde favoritos, acompanhe seus pedidos${S.loja.fielAtivo ? ' e junte pontos que viram desconto' : ''}.</p>
    <form data-f="criar" class="${s.form}"><input type="hidden" name="depois" value="${q.depois || ''}">${campo('nome', 'Nome', { auto: 'name', largo: true })}${campo('email', 'E-mail', { tipo: 'email', auto: 'email', largo: true })}${campo('tel', 'Celular com DDD', { tipo: 'tel', auto: 'tel', modo: 'tel', d: 'tel', largo: true })}${campo('senha', 'Crie uma senha', { tipo: 'password', auto: 'new-password', largo: true, dica: 'Pelo menos 6 caracteres.' })}${S.loja.fielAtivo && S.loja.fielNiver ? campoNiver() : ''}${avisoSenha()}${btn('Criar conta', { submit: true })}</form>
    <p class="${s.troca}">Já tem conta? <a href="#/entrar${q.depois ? `?depois=${q.depois}` : ''}">Entrar</a></p></div>` };
}
const segue = (d, n, mais = '') => { toast(`Oi, ${n.split(' ')[0]}!${mais}`); nav.ir(d.depois === 'checkout' ? '#/checkout/contato' : '#/perfil', true); };
formularios.entrar = (d) => segue(d, L.entrar(d.email, d.senha, 'CLIENTE').nome);
formularios.criar = (d) => { const k = L.criarConta(d); const n = S.loja.fielAtivo ? L.saldoPontos(k) : 0; segue(d, k.nome, n ? ` Você já ganhou ${pts(n)}.` : ''); };
acoes.sair = () => { L.sair(); nav.ir('#/perfil'); nav.atualizar(); toast('Você saiu da conta'); };

/* ---------- Perfil ---------- */
const meus = () => S.pedidos.filter((p) => p.contaId === S.sessao);
const linha = (href, icone, t, sub, cor = 'rosa') => h`<a href="${href}" class="${cx(s.linha, c['cor-' + cor])}"><i>${ico(icone)}</i><span><b>${t}</b>${sub}</span>${ico('ir')}</a>`;
const lateral = (atual) => h`<aside class="${s.lado}">${atual === 'perfil' ? '' : h`<p>Oi, <b>${L.cliente().nome.split(' ')[0]}</b></p>`}<nav aria-label="Minha conta">${[['perfil', 'Resumo', 'grade'], ['pedidos', 'Pedidos', 'caixa'], ['enderecos', 'Endereços', 'local'], ['favoritos', 'Favoritos', 'coracao'], ...(S.loja.fielAtivo ? [['fidelidade', 'Meus pontos', 'presente']] : []), ['dados', 'Meus dados', 'perfil']].map(([r, t, i]) => h`<a href="#/${r}" ${atual === r ? h`aria-current="page"` : ''}>${ico(i)}${t}</a>`)}<button type="button" data-a="sair">${ico('sair')}Sair</button></nav></aside>`;
const conta = (rota, titulo, dentro, extra = {}) => (L.cliente() ? { titulo, aba: 'perfil', topo: 'voltar', pai: '#/perfil', ...extra, html: h`<div class="${s.conta}">${lateral(rota)}<div>${titulo ? h`<h1 class="${cx(s.h1, s.h1Cel)}">${titulo}</h1>` : ''}${dentro()}</div></div>` } : { desvio: '#/entrar' });

export function perfil() {
  const cl = L.cliente();
  const geral = h`<div class="${s.linhas}">${S.loja.fielAtivo ? linha('#/fidelidade', 'presente', 'Plano fidelidade', cl ? `Você tem ${pts(L.saldoPontos(cl))}` : 'Junte pontos e ganhe desconto', 'roxo') : ''}${linha('#/acompanhar', 'busca', 'Acompanhar por código', 'Funciona mesmo sem conta', 'roxo')}${linha('#/trocas', 'repetir', 'Trocas e devoluções', 'Prazos e como pedir', 'azul')}${linha('#/contato', 'chat', 'Falar com a loja', S.loja.tel, 'rosa')}${linha('#/privacidade', 'escudo', 'Privacidade', 'O que guardamos', 'marinho')}${linha('#/dona', 'loja', 'Painel da dona', 'Área da loja, com login próprio', 'lilas')}</div>`;
  if (!cl) return { titulo: 'Perfil', aba: 'perfil', topo: 'titulo', html: h`<div class="${s.estreito}"><div class="${s.convida}"><img src="./logo.png" alt="" width="88" height="88"><h1>Seu cantinho na ${S.loja.nome}</h1><p>Entre para ver pedidos, endereços e favoritos em um lugar só${S.loja.fielAtivo ? ', e juntar pontos a cada compra' : ''}.</p>${btn('Entrar', { href: '#/entrar' })}${btn('Criar conta', { href: '#/criar-conta', tipo: 'claro' })}</div>${geral}</div>` };
  const ps = meus(); const ativo = ps.find((p) => !['entregue', 'cancelado'].includes(p.status));
  return { ...conta('perfil', '', () => h`
    <div class="${s.heroi}"><i aria-hidden="true">${cl.nome[0].toUpperCase()}</i><div><h1>Oi, ${cl.nome.split(' ')[0]}!</h1><p>${cl.email}</p></div></div>
    ${ativo ? h`<a href="#/pedido/${ativo.cod}" class="${s.agora}"><span>${foto(ativo.itens[0].foto, { pos: ativo.itens[0].pos })}</span><div>${etiqueta(ativo)}<b>Pedido ${ativo.cod}</b><span>${ativo.status === 'aguardando' ? 'Falta pagar para a loja separar' : ativo.envio.rastreio ? `Rastreio ${ativo.envio.rastreio}` : 'A loja está cuidando dele'}</span></div>${ico('ir')}</a>` : ''}
    <div class="${s.atalhos}">
      <a href="#/pedidos" class="${c['cor-rosa']}"><i>${ico('caixa')}</i><b>Pedidos</b><span>${plural(ps.length, 'pedido', 'pedidos')}</span></a>
      <a href="#/favoritos" class="${c['cor-roxo']}"><i>${ico('coracao')}</i><b>Favoritos</b><span>${plural(cl.favoritos.length, 'guardado', 'guardados')}</span></a>
      <a href="#/enderecos" class="${c['cor-azul']}"><i>${ico('local')}</i><b>Endereços</b><span>${plural(cl.enderecos.length, 'salvo', 'salvos')}</span></a>
      <a href="#/dados" class="${c['cor-lilas']}"><i>${ico('perfil')}</i><b>Meus dados</b><span>Nome, contato e senha</span></a></div>
    ${geral}<div class="${s.sairCel}">${btn('Sair da conta', { a: 'sair', tipo: 'claro', icone: 'sair' })}</div>`), titulo: 'Perfil', topo: 'titulo' };
}

/* ---------- Pedidos ---------- */
export const cartaoPedido = (p, base = '#/pedido/') => h`<article class="${s.ped}"><div class="${s.pedTopo}">${etiqueta(p)}<time datetime="${p.em}">${data(p.em)}</time></div>
  <a href="${base}${p.cod}" class="${s.pedMeio}"><div class="${s.pilha}">${p.itens.slice(0, 3).map((i) => foto(i.foto, { pos: i.pos }))}</div><div><b>${p.cod}</b><span>${p.itens[0].nome}${p.itens.length > 1 ? ` e mais ${p.itens.length - 1}` : ''}</span></div><strong>${reais(L.totais(p).total)}</strong></a>
  <div class="${s.pedBtns}">${p.status === 'aguardando' ? btn('Pagar agora', { href: '#/pagar/' + p.cod }) : btn('Comprar de novo', { a: 'deNovo', d: { cod: p.cod }, tipo: 'claro' })}${btn('Ver detalhes', { href: base + p.cod, tipo: 'claro' })}</div></article>`;
export const pedidos = () => conta('pedidos', 'Meus pedidos', () => { const ps = meus(); return ps.length ? h`<div class="${s.peds}">${ps.map((p) => cartaoPedido(p))}</div>` : vazio('caixa', 'Nenhum pedido ainda', 'Quando você comprar, tudo aparece aqui.', btn('Ver produtos', { href: '#/buscar' })); });
const corpoPedido = (p, dono) => h`
  <div class="${s.det}"><section class="${c.caixa}"><div class="${s.pedTopo}">${etiqueta(p)}<time datetime="${p.em}">Feito em ${data(p.em)}</time></div>${linhaTempo(p)}</section>
  <div class="${s.detLado}"><section class="${c.caixa}"><h2>Situação</h2><dl class="${c.contas}"><div><dt>Pagamento</dt><dd>${L.ST_PAG[p.pagamento.status]}${p.pagamento.status === 'aprovado' ? h` (${L.formaTxt(p.pagamento.metodo, p.pagamento.parcelas)})` : ''}</dd></div><div><dt>${L.ehRetirada(p) ? 'Retirada' : 'Envio'}</dt><dd>${L.ehRetirada(p) && p.envio.status === 'entregue' ? 'Retirado' : L.ST_ENV[p.envio.status]}</dd></div></dl>
    ${p.envio.rastreio ? h`<div class="${s.rastreio}"><span>Código de rastreio</span><b>${p.envio.rastreio}</b>${btn('Copiar', { a: 'copiar', d: { t: p.envio.rastreio }, tipo: 'claro', icone: 'copiar' })}</div>` : ''}
    ${p.status === 'aguardando' ? h`<div class="${c.acoesPainel}">${btn('Pagar agora', { href: '#/pagar/' + p.cod })}${btn('Cancelar pedido', { a: 'cancelarPedido', d: { cod: p.cod }, tipo: 'claro' })}</div>` : ''}
    ${p.status === 'pronto' && L.ehRetirada(p) ? aviso(h`Já pode buscar na ${S.loja.endereco}. Leve o código ${p.cod}.`) : ''}</section>
  <section class="${c.caixa}"><h2>Itens</h2><ul class="${c.lista}">${p.itens.map(miniItem)}</ul>${contas(L.totais(p))}${btn('Comprar de novo', { a: 'deNovo', d: { cod: p.cod }, tipo: 'claro', icone: 'repetir' })}</section>
  <section class="${c.caixa}"><h2>${p.entrega.nome}</h2><p>${p.endereco ? (dono ? enderecoTxt(p.endereco) : h`${p.endereco.cidade}, ${p.endereco.uf}<br><small>O endereço completo só aparece para quem entrou na conta.</small>`) : h`${S.loja.endereco}<br>${S.loja.cidade}`}</p></section></div></div>`;
export function pedido({ cod }) {
  const p = L.pedido(cod);
  return conta('pedidos', p ? `Pedido ${p.cod}` : 'Pedido', () => (p && p.contaId === S.sessao ? corpoPedido(p, true) : vazio('caixa', 'Pedido não encontrado', 'Ele não está nesta conta.', btn('Ver meus pedidos', { href: '#/pedidos' }))), { pai: '#/pedidos' });
}
acoes.deNovo = (el) => {
  const { ok, fora } = L.comprarDeNovo(el.dataset.cod); nav.selos();
  if (!ok) return toast('Estes produtos estão sem estoque agora.', { ruim: true });
  nav.ir('#/carrinho'); toast(fora.length ? `Alguns itens ficaram de fora por falta de estoque: ${[...new Set(fora)].join(', ')}` : 'Tudo no carrinho, com os preços de hoje', { ruim: !!fora.length });
};

/* ---------- Acompanhar sem conta ---------- */
export function acompanhar({ cod }) {
  const p = cod && L.pedido(decodeURIComponent(cod));
  const ex = S.pedidos.find((x) => x.status === 'enviado')?.cod;
  return { titulo: p ? `Pedido ${p.cod}` : 'Acompanhar pedido', aba: 'perfil', topo: 'voltar', pai: p ? '#/acompanhar' : '#/perfil', html: h`<div class="${p ? '' : s.estreito}"><h1 class="${cx(s.h1, s.h1Cel)}">${p ? `Pedido ${p.cod}` : 'Acompanhar pedido'}</h1>
    ${p ? corpoPedido(p, !!p.contaId && p.contaId === S.sessao) : h`${cod ? aviso(`Não encontramos o pedido ${decodeURIComponent(cod)}. Confira o código.`, 'avisoRuim') : h`<p>Digite o código que apareceu quando você fez o pedido.</p>`}
    <form data-f="acompanhar" class="${s.form}">${campo('cod', 'Código do pedido', { largo: true, dica: ex ? `Exemplo para testar: ${ex}` : '', max: 12 })}${btn('Acompanhar', { submit: true })}</form>`}</div>` };
}
formularios.acompanhar = (d) => {
  let k = d.cod.trim().toUpperCase().replace(/\s/g, '');
  if (!k) throw new L.ErroCampo('cod', 'Digite o código do pedido.');
  if (!k.startsWith('CHG-')) k = 'CHG-' + k.replace(/^CHG/, '');
  if (!L.pedido(k)) throw new L.ErroCampo('cod', 'Não encontramos este código. Ele começa com CHG e tem mais 5 letras ou números.');
  nav.ir('#/acompanhar/' + k);
};

/* ---------- Endereços e dados ---------- */
export const enderecos = () => conta('enderecos', 'Endereços', () => h`<div class="${s.ends}">${L.cliente().enderecos.map((e) => h`<article class="${c.caixa}"><h2>${e.apelido}${e.principal ? h` <span class="${c.etiqueta}">Principal</span>` : ''}</h2><p>${enderecoTxt(e)}</p><div class="${s.pedBtns}">${btn('Editar', { a: 'editarEnd', d: { id: e.id }, tipo: 'claro', icone: 'lapis' })}${btn('Excluir', { a: 'excluirEnd', d: { id: e.id }, tipo: 'claro', icone: 'lixo' })}</div></article>`)}</div>${btn('Novo endereço', { a: 'editarEnd', icone: 'mais' })}`);
acoes.editarEnd = (el) => {
  const e = L.cliente().enderecos.find((x) => x.id === el.dataset.id) || {};
  painel(e.id ? 'Editar endereço' : 'Novo endereço', h`<form data-f="endereco" class="${s.form}"><input type="hidden" name="id" value="${e.id || ''}">${campo('apelido', 'Apelido', { valor: e.apelido, dica: 'Por exemplo, Casa ou Trabalho.', largo: true })}${camposEndereco(e)}<div class="${c.largo}">${marcar('principal', 'Usar como endereço principal', e.principal)}</div>${btn('Salvar endereço', { submit: true })}</form>`);
};
formularios.endereco = (d) => { L.salvarEndereco(d, d.id); fecharPainel(); nav.atualizar(); toast('Endereço salvo'); };
acoes.excluirEnd = async (el) => { if (await confirmar('Excluir endereço?', 'Os pedidos antigos não mudam.', 'Excluir', { perigo: true })) { L.removerEndereco(el.dataset.id); nav.atualizar(); toast('Endereço excluído'); } };
export const dados = () => conta('dados', 'Meus dados', () => { const k = L.cliente(); return h`<form data-f="dados" class="${cx(s.form, c.caixa)}">${campo('nome', 'Nome', { valor: k.nome, auto: 'name', largo: true })}${campo('email', 'E-mail', { valor: k.email, tipo: 'email', auto: 'email', largo: true })}${campo('tel', 'Celular com DDD', { valor: k.tel, tipo: 'tel', auto: 'tel', d: 'tel', largo: true })}${!S.loja.fielAtivo || !S.loja.fielNiver ? '' : k.niver ? h`<p class="${c.largo}"><b>Mês do aniversário: ${MESES[k.niver - 1]}</b><br><small>Está errado? Fale com a loja para mudar.</small></p>` : campoNiver('', 'No mês do aniversário, suas compras valem pontos em dobro. Confira antes de salvar: depois, só a loja muda.')}<h2 class="${c.largo}">Trocar a senha</h2>${avisoSenha()}${campo('atual', 'Senha atual', { tipo: 'password', auto: 'current-password', opcional: true })}${campo('nova', 'Nova senha', { tipo: 'password', auto: 'new-password', opcional: true })}${btn('Salvar', { submit: true })}</form>`; });
formularios.dados = (d) => { L.atualizarDados(d); nav.atualizar(); toast('Dados salvos'); };

/* ---------- Plano fidelidade ---------- */
export const fidelidade = () => (!S.loja.fielAtivo ? { desvio: '#/' } : L.cliente() ? conta('fidelidade', 'Meus pontos', corpoFidelidade) : texto('Plano fidelidade', corpoFidelidade()));

/* ---------- Textos ---------- */
const texto = (titulo, dentro) => ({ titulo, aba: 'perfil', topo: 'voltar', pai: '#/perfil', html: h`<div class="${s.texto}"><h1>${titulo}</h1>${dentro}</div>` });
export const trocas = () => texto('Trocas e devoluções', h`${aviso('Texto de exemplo. Revise com um profissional antes de abrir a loja de verdade.')}<h2>Desistiu da compra?</h2><p>Em compras pela internet, você pode desistir em até 7 dias depois de receber. Devolva o produto sem uso e na embalagem original.</p><h2>Chegou com defeito?</h2><p>Fale com a gente em até 30 dias, com uma foto do produto e o código do pedido. Trocamos ou devolvemos o valor.</p><h2>Produto aberto</h2><p>Por higiene, maquiagem e cosméticos abertos só são trocados em caso de defeito ou alergia comprovada.</p><h2>Como pedir</h2><ol><li>Tenha o código do pedido em mãos.</li><li>Fale com a loja pelo telefone ${S.loja.tel}.</li><li>Leve até a loja ou combine o envio.</li></ol>${btn('Falar com a loja', { href: '#/contato' })}`);
export const privacidade = () => texto('Privacidade', h`${aviso('Texto de exemplo. Revise com um profissional antes de abrir a loja de verdade.')}<h2>Nesta demonstração</h2><p>Tudo o que você digita fica só neste navegador. Nada é enviado para a loja nem para a internet. Use dados inventados. As visitas e os produtos que você abre também ficam guardados aqui e aparecem no painel da dona.</p><h2>Na loja de verdade</h2><p>Usaríamos nome, contato e endereço apenas para entregar os pedidos e avisar sobre eles. O mês do aniversário é opcional e serviria só para os pontos em dobro. Com a sua permissão, também guardaríamos os produtos que você olhou, para a loja saber o que interessa mais. Dados de cartão ficariam com a empresa de pagamento, nunca com a loja.</p><h2>Apagar tudo</h2><p>Apaga contas, pedidos e favoritos deste navegador e volta tudo ao começo.</p>${btn('Reiniciar demonstração', { a: 'reiniciar', tipo: 'perigoClaro' })}`);
export const contato = () => texto('Falar com a loja', h`<div class="${s.contato}">${foto('fachada', { peq: false, alt: 'Fachada cor-de-rosa da loja Cheguei!' })}<div>
  <p>${ico('fone')}<span><b>Telefone</b><a href="tel:+55${S.loja.tel.replace(/\D/g, '')}">${S.loja.tel}</a></span></p>
  <p>${ico('foto')}<span><b>Instagram</b><a href="https://www.instagram.com/${S.loja.instagram.replace(/[^\w.]/g, '')}/" target="_blank" rel="noopener">${S.loja.instagram}</a></span></p>
  <p>${ico('local')}<span><b>Endereço</b>${S.loja.endereco}, ${S.loja.cidade}</span></p><p>${ico('relogio')}<span><b>Horário</b>${S.loja.horario}</span></p></div></div>`);
