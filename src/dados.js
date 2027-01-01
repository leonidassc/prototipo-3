// Dados iniciais da demonstração. Preços em centavos.

export const FAMILIAS = { rosa: 'Rosa', azul: 'Azul', roxo: 'Roxo', lilas: 'Lilás', marinho: 'Azul escuro' };

export const categoriasIniciais = [
  { id: 'maquiagem', nome: 'Maquiagem', cor: 'rosa', foto: 'batom', ativo: true },
  { id: 'perfumes', nome: 'Perfumes e Body Splash', curto: 'Perfumes', cor: 'roxo', foto: 'perfume-rosa', ativo: true },
  { id: 'cabelos', nome: 'Cabelos', cor: 'azul', foto: 'scrunchie', ativo: true },
  { id: 'corpo', nome: 'Corpo e Banho', curto: 'Corpo', cor: 'marinho', foto: 'bomba', ativo: true },
  { id: 'bolsas', nome: 'Bolsas e Acessórios', curto: 'Bolsas', cor: 'lilas', foto: 'bolsa-rosa', ativo: true },
];

// [id, nome, categoria, preço, preço antigo, tipo da opção, opções "nome:estoque:cor", fotos, posição da foto, descrição, detalhes]
const P = [
  ['batom-matte', 'Batom Matte Chega Mais', 'maquiagem', 2490, 2990, 'Tom', 'Vermelho Festa:14:#B3182A|Rosa Recado:9:#D8456B|Coral Verão:6:#EE6A4A|Vinho Noite:0:#5E1526', ['batom', 'batom-2'], '50% 50%', 'Cor forte na primeira passada e acabamento sequinho que não resseca os lábios.', ['Acabamento matte', 'Conteúdo: 3,5 g', 'Embalagem com clique']],
  ['gloss-beijo', 'Gloss Beijo de Vidro', 'maquiagem', 1990, null, 'Tom', 'Rosé:18:#C9737A|Pêssego:11:#E79A84|Transparente:7:#F3E3E3', ['gloss'], '45% 22%', 'Brilho espelhado sem ficar grudento. Vai sozinho ou por cima do batom.', ['Conteúdo: 4 ml', 'Aplicador macio', 'Aroma suave de baunilha']],
  ['base-pele', 'Base Líquida Pele de Hoje', 'maquiagem', 4290, 4990, 'Tom', 'Claro 01:5:#EBC9AA|Médio 03:8:#D3A27A|Bronze 05:6:#A9714A|Escuro 07:4:#6B422B', ['base', 'base-2'], '70% 60%', 'Cobertura média que uniformiza e continua parecendo pele. Constrói bem em camadas.', ['Conteúdo: 30 ml', 'Cobertura média', 'Acabamento natural']],
  ['paleta-sombras', 'Paleta de Sombras Carnaval', 'maquiagem', 5990, null, 'Versão', '35 cores:7', ['sombras', 'sombras-2'], '35% 60%', 'Do nude ao azul elétrico, com opacos e cintilantes para brincar o ano inteiro.', ['35 cores', 'Opacas e cintilantes', 'Estojo resistente']],
  ['paleta-blush', 'Paleta Blush e Iluminador', 'maquiagem', 4590, 5490, 'Versão', 'Tons rosados:3|Tons terrosos:5', ['blush'], '50% 50%', 'Tudo para o rosto em um estojo só: blush, contorno e um brilho na medida.', ['Fácil de esfumar', 'Tons que se misturam', 'Boa para levar na bolsa']],
  ['kit-pinceis', 'Kit de Pincéis com Estojo', 'maquiagem', 8990, null, 'Tamanho', '12 peças:6', ['pinceis', 'pinceis-2'], '50% 60%', 'Pincéis de rosto e olhos, duas esponjas e um estojo que enrola e vai junto na viagem.', ['12 peças', 'Cerdas sintéticas macias', 'Estojo de tecido']],
  ['esmalte-dupla', 'Dupla de Esmaltes Entre Amigas', 'maquiagem', 1690, null, 'Tom', 'Rosa Queimado:20:#A84A57|Rosa Blush:12:#DB7F80', ['esmalte'], '50% 50%', 'Dois rosas que combinam entre si. Um para você e outro para a amiga, ou não.', ['2 frascos de 8 ml', 'Secagem rápida', 'Brilho cremoso']],
  ['perfume-noite', 'Perfume Noite Acesa', 'perfumes', 12990, 15990, 'Volume', '50 ml:5|100 ml:3', ['perfume-noite', 'perfume-noite-2'], '50% 55%', 'Âmbar, baunilha e um toque de especiarias. Um frasco lindo para deixar à mostra.', ['Borrifador de pera', 'Notas: âmbar e baunilha', 'Fragrância marcante']],
  ['perfume-rosa', 'Perfume Rosa Pequena', 'perfumes', 8990, null, 'Volume', '30 ml:9|60 ml:4', ['perfume-rosa'], '15% 72%', 'Floral leve de rosa e pera, delicado o bastante para o dia a dia.', ['Notas: rosa, pera e almíscar', 'Fragrância leve', 'Frasco de vidro']],
  ['body-splash', 'Body Splash Folha Fresca', 'perfumes', 3490, 3990, 'Volume', '120 ml:16|200 ml:8', ['splash'], '38% 55%', 'Banho tomado em forma de spray. Chá verde e flor branca para usar sem economia.', ['Notas: chá verde e flor branca', 'Perfume suave', 'Pode reaplicar durante o dia']],
  ['oleo-perfumado', 'Óleo Perfumado Mel e Laranja', 'perfumes', 3990, null, 'Volume', '30 ml:0', ['oleo-perfumado'], '50% 50%', 'Algumas gotas nos pulsos e no colo deixam a pele perfumada e com brilho discreto.', ['Conta-gotas de vidro', 'Notas: mel e laranja', 'Toque seco']],
  ['oleo-capilar', 'Óleo Capilar Ponta Feliz', 'cabelos', 3290, null, 'Volume', '30 ml:13|60 ml:6', ['oleo-capilar', 'oleo-capilar-2'], '50% 50%', 'Controla o frizz e dá brilho às pontas. Duas gotinhas já resolvem.', ['Para todos os tipos de cabelo', 'Use nas pontas úmidas ou secas', 'Não pesa']],
  ['scrunchie', 'Trio de Scrunchies de Cetim', 'cabelos', 1490, 1990, 'Cor', 'Terrosos:22:#9A5638|Rosados:15:#DB8C8E', ['scrunchie', 'scrunchie-2'], '50% 42%', 'Prendem sem marcar o cabelo e ainda viram pulseira.', ['3 unidades', 'Cetim macio', 'Elástico firme']],
  ['pente-madeira', 'Pente de Madeira Sem Pressa', 'cabelos', 1890, null, 'Tamanho', 'Único:17', ['pente'], '50% 45%', 'Dentes largos para desembaraçar com calma, sem puxar nem dar choque.', ['Madeira polida', '18 cm', 'Bom para cabelo úmido']],
  ['shampoo', 'Shampoo Nuvem de Coco', 'cabelos', 2790, null, 'Volume', '300 ml:10|500 ml:2', ['shampoo'], '55% 50%', 'Espuma cremosa e cheirinho de coco. Limpa sem ressecar.', ['Uso diário', 'Válvula prática', 'Perfume suave de coco']],
  ['sabonete-trio', 'Trio de Sabonetes da Feira', 'corpo', 2290, null, 'Versão', 'Aveia, pepino e limão:19', ['sabonete'], '50% 45%', 'Três barras, três aromas: aveia, pepino e limão. Também é um ótimo presentinho.', ['3 barras de 90 g', 'Espuma cremosa', 'Aromas frescos']],
  ['bomba-banho', 'Bombas de Banho Arco-Íris', 'corpo', 3590, 4290, 'Versão', 'Kit com 3:8', ['bomba', 'bomba-2'], '50% 50%', 'Jogue na banheira ou no escalda-pés e veja a água mudar de cor.', ['3 unidades de 100 g', 'Colore e perfuma a água', 'Boa para escalda-pés']],
  ['creme-maos', 'Creme para Mãos Abraço', 'corpo', 2590, null, 'Volume', '100 g:12|200 g:5', ['creme-maos'], '50% 62%', 'Textura rica que some rápido e deixa a mão macia, sem engordurar o celular.', ['Absorção rápida', 'Pote de vidro', 'Perfume suave']],
  ['mascara-carvao', 'Máscara Facial de Carvão', 'corpo', 3190, null, 'Volume', '80 g:0', ['carvao'], '50% 55%', 'Aquele momento de cuidado do domingo à noite. Aplique, espere dez minutos e enxágue.', ['Uso semanal', 'Textura cremosa', 'Pote de vidro']],
  ['bolsa-rosa', 'Bolsa Transversal Algodão-Doce', 'bolsas', 11990, 13990, 'Cor', 'Rosa:4:#EDB2B4', ['bolsa-rosa', 'bolsa-rosa-2'], '50% 50%', 'Pequena por fora e esperta por dentro. Cabe celular, carteira e o gloss.', ['Alça regulável', 'Pingente de franja', '20 × 17 × 7 cm']],
  ['bolsa-limao', 'Bolsa Redonda Limãozinho', 'bolsas', 9990, null, 'Cor', 'Amarela:3:#F6CB1C', ['bolsa-limao', 'bolsa-limao-2'], '50% 50%', 'Impossível passar despercebida. A bolsa que puxa assunto.', ['Alça longa', 'Fecho em zíper', '18 cm de diâmetro']],
  ['necessaire', 'Necessaire Confete', 'bolsas', 3990, 4590, 'Tamanho', 'P:10|M:7', ['necessaire'], '35% 50%', 'Forro estampado e fácil de limpar, para a make parar de sumir na bolsa.', ['Zíper reforçado', 'Forro lavável', 'P: 18 cm, M: 24 cm']],
  ['oculos-retro', 'Óculos de Sol Retrô', 'bolsas', 5990, null, 'Cor', 'Armação clara:9:#F4D9CF|Armação preta:6:#1D1A1C', ['oculos', 'oculos-2'], '50% 50%', 'Formato arredondado que combina com quase todo rosto.', ['Armação leve', 'Acompanha saquinho', 'Lentes escuras']],
  ['colar-camadas', 'Colar Três Camadas', 'bolsas', 3790, null, 'Cor', 'Dourado:11:#C99A4B', ['colar', 'colar-2'], '50% 50%', 'Já vem em camadas, então é só colocar um e parece que você pensou em três.', ['Banho dourado', 'Fecho regulável', 'De 40 a 55 cm']],
];

export const produtosIniciais = () =>
  P.map(([id, nome, cat, preco, de, tipo, ops, fotos, pos, desc, detalhes], i) => ({
    id, nome, cat, preco, de, tipo, fotos, pos, desc, detalhes, ativo: true, novo: 24 - i,
    vars: ops.split('|').map((o, k) => {
      const [n, est, cor] = o.split(':');
      return { id: `${id}-${k + 1}`, nome: n, estoque: +est, reservado: 0, cor: cor || null };
    }),
  }));

// Validade de exemplo, em dias a partir de hoje: "dias:quantidade". Os outros cosméticos ganham uma data distante.
const VENCE = {
  'creme-maos-1': '-6:2|75:10', 'base-pele-1': '18:3|320:2', 'body-splash-1': '24:6|210:10', 'gloss-beijo-2': '55:5|400:6', 'paleta-blush-1': '85:3',
};
const SEM_VALIDADE = ['kit-pinceis', 'scrunchie', 'pente-madeira'];
export function validadeInicial(p, v, i) { // devolve [[dias, quantidade]]
  if (p.cat === 'bolsas' || SEM_VALIDADE.includes(p.id) || !v.estoque) return [];
  return VENCE[v.id] ? VENCE[v.id].split('|').map((x) => x.split(':').map(Number)) : [[240 + ((i * 97 + v.nome.length * 31) % 420), v.estoque]];
}

// Reels de exemplo. "video" é um arquivo de public/videos; sem vídeo, usa a foto do produto em movimento.
export const reelsIniciais = [
  { id: 'r-batom', pid: 'batom-matte', video: 'batom', texto: 'O rosa que resolve qualquer produção.' },
  { id: 'r-sombra', pid: 'paleta-sombras', video: 'sombra', texto: 'Hoje é dia de caprichar no olho.' },
  { id: 'r-bolsa', pid: 'bolsa-rosa', video: null, texto: 'Pequena por fora, esperta por dentro.' },
  { id: 'r-base', pid: 'base-pele', video: 'base', texto: 'Um pouquinho no pincel já basta.' },
  { id: 'r-pinceis', pid: 'kit-pinceis', video: 'pinceis', texto: 'Um pincel para cada hora da make.' },
  { id: 'r-splash', pid: 'body-splash', video: null, texto: 'Cheirinho de banho tomado o dia todo.' },
  { id: 'r-abrindo', pid: 'batom-matte', video: 'abrindo', texto: 'Aquele momento de estrear um batom.' },
  { id: 'r-scrunchie', pid: 'scrunchie', video: null, texto: 'Prende sem marcar e ainda vira pulseira.' },
].map((r) => ({ ...r, local: false, capa: null, ativo: true }));

export const COMBINA = {
  'batom-matte': ['gloss-beijo', 'necessaire'], 'gloss-beijo': ['batom-matte', 'esmalte-dupla'],
  'base-pele': ['kit-pinceis', 'paleta-blush'], 'paleta-sombras': ['kit-pinceis', 'batom-matte'],
  'paleta-blush': ['base-pele', 'kit-pinceis'], 'kit-pinceis': ['paleta-sombras', 'necessaire'],
  'perfume-noite': ['colar-camadas', 'batom-matte'], 'perfume-rosa': ['creme-maos', 'bolsa-rosa'],
  'body-splash': ['creme-maos', 'sabonete-trio'], shampoo: ['oleo-capilar', 'pente-madeira'],
  'oleo-capilar': ['pente-madeira', 'scrunchie'], 'bolsa-rosa': ['oculos-retro', 'necessaire'],
  'bomba-banho': ['sabonete-trio', 'creme-maos'],
};

export const lojaInicial = {
  nome: 'Cheguei!',
  tel: '(17) 99187-9730',
  instagram: '@cheguei.loja',
  endereco: 'Rua São João, 118',
  cidade: 'Monte Azul Paulista, SP',
  horario: 'Segunda a sexta, 9h às 18h. Sábado, 9h às 13h. (horário de exemplo)',
  aviso: 'Pague no Pix e ganhe 5% de desconto',
  freteGratis: 14900,
  freteEconomico: 1490,
  freteRapido: 2490,
  descPix: 5,
  estoqueBaixo: 3,
  cupomCodigo: 'CHEGUEI10',
  cupomPct: 10,
  cupomAtivo: true,
  meta: 500000,
  fielAtivo: true, fielPontos: 100, fielValor: 500, fielMeses: 12, fielBoasVindas: 50, fielNiver: true, // plano fidelidade: R$ 1 = 1 ponto; 100 pontos = R$ 5
};

export const CONTAS_DEMO = {
  cliente: { email: 'cliente@demo.com', senha: 'cliente123' },
  dona: { email: 'dona@demo.com', senha: 'dona123' },
};

const E1 = { apelido: 'Casa', cep: '14730-000', rua: 'Rua das Acácias', num: '45', comp: 'Casa 2', bairro: 'Centro', cidade: 'Monte Azul Paulista', uf: 'SP' };
const E2 = { apelido: 'Trabalho', cep: '14700-000', rua: 'Avenida das Flores', num: '900', comp: '', bairro: 'Jardim Azul', cidade: 'Bebedouro', uf: 'SP' };

export const contasIniciais = (hash) => [
  { id: 'c-ana', perfil: 'CLIENTE', nome: 'Ana Exemplo', email: CONTAS_DEMO.cliente.email, tel: '(17) 90000-0001', senha: hash(CONTAS_DEMO.cliente.senha), enderecos: [{ id: 'e1', ...E1, principal: true }, { id: 'e2', ...E2 }], favoritos: ['perfume-rosa', 'bolsa-limao', 'gloss-beijo'], criada: -60 },
  { id: 'c-bia', perfil: 'CLIENTE', nome: 'Bia Modelo', email: 'bia@demo.com', tel: '(17) 90000-0002', senha: hash('bia12345'), enderecos: [{ id: 'e1', ...E2, principal: true }], favoritos: [], criada: -35 },
  { id: 'c-carla', perfil: 'CLIENTE', nome: 'Carla Teste', email: 'carla@demo.com', tel: '(17) 90000-0003', senha: hash('carla123'), enderecos: [], favoritos: [], criada: -20 },
  { id: 'c-dona', perfil: 'ADMIN', nome: 'Dona da Loja', email: CONTAS_DEMO.dona.email, tel: '', senha: hash(CONTAS_DEMO.dona.senha), enderecos: [], favoritos: [], criada: -90 },
];

// Clientes de exemplo que compraram sem criar conta
const convidada = (nome, n) => ({ id: null, nome, email: nome.split(' ')[0].toLowerCase() + '@demo.com', tel: `(17) 90000-01${String(n).padStart(2, '0')}`, enderecos: [] });
export const convidadas = ['Duda Exemplo', 'Eva Modelo', 'Fernanda Teste', 'Gabi Exemplo', 'Helena Modelo', 'Isa Teste', 'Joana Exemplo', 'Karen Modelo'].map(convidada);

// Quanto cada produto costuma sair nas vendas de exemplo (quem não está aqui quase não vende)
export const PROCURA = {
  'batom-matte': 12, 'gloss-beijo': 11, scrunchie: 9, 'esmalte-dupla': 7, 'body-splash': 6, 'necessaire': 5, 'base-pele': 5, 'creme-maos': 4, 'colar-camadas': 4,
  'sabonete-trio': 3, 'oleo-capilar': 3, 'perfume-rosa': 2.5, 'oculos-retro': 2, shampoo: 2, 'paleta-blush': 2, 'bolsa-rosa': 1.5, 'pente-madeira': 1.2, 'bomba-banho': 1, 'kit-pinceis': 0.8, 'perfume-noite': 0.6,
};

// Pedidos de exemplo: [dias atrás, cliente, itens "produto:opção:qtd", entrega, pagamento, status, rastreio]
export const pedidosExemplo = [
  [0, 'c-ana', 'body-splash:1:1|creme-maos:1:1', 'economica', 'pix', 'pago'],
  [0, 'c-bia', 'kit-pinceis:1:1', 'rapida', 'cartao', 'pago'],
  [0, 'c-carla', 'scrunchie:1:2|pente-madeira:1:1', 'retirada', 'pix', 'separando'],
  [0, 'c-bia', 'esmalte-dupla:1:2', 'economica', 'pix', 'aguardando'],
  [1, 'c-carla', 'oculos-retro:2:1|colar-camadas:1:1', 'economica', 'cartao', 'pronto'],
  [2, 'c-ana', 'batom-matte:1:1|gloss-beijo:1:1|necessaire:2:1', 'rapida', 'pix', 'enviado', 'CH000000215BR'],
  [3, 'c-bia', 'bolsa-rosa:1:1|perfume-rosa:1:1', 'economica', 'cartao', 'enviado', 'CH000000198BR'],
  [4, 'c-carla', 'base-pele:2:1', 'retirada', 'pix', 'entregue'],
  [5, 'c-bia', 'perfume-noite:1:1|batom-matte:2:1', 'rapida', 'cartao', 'entregue', 'CH000000171BR'],
  [6, 'c-carla', 'sabonete-trio:1:2|bomba-banho:1:1', 'economica', 'pix', 'entregue', 'CH000000164BR'],
  [7, 'c-bia', 'paleta-sombras:1:1', 'retirada', 'pix', 'entregue'],
  [8, 'c-ana', 'bolsa-limao:1:1|oculos-retro:1:1', 'economica', 'cartao', 'entregue', 'CH000000142BR'],
  [10, 'c-carla', 'shampoo:1:1|oleo-capilar:1:1|pente-madeira:1:1', 'economica', 'pix', 'entregue', 'CH000000130BR'],
  [11, 'c-bia', 'paleta-blush:2:1', 'rapida', 'pix', 'cancelado'],
  [12, 'c-ana', 'perfume-rosa:1:1|creme-maos:2:1', 'economica', 'pix', 'entregue', 'CH000000117BR'],
  [13, 'c-carla', 'colar-camadas:1:2', 'retirada', 'cartao', 'entregue'],
];
