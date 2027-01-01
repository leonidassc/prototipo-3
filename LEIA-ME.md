# Cheguei! Protótipo 3: cara de app

Loja de demonstração. Nenhuma compra é real e tudo fica salvo só no navegador.

## Abrir
Dê dois cliques em `index.html`. Ele leva ao site pronto, que fica em `docs/index.html`.

## Contas de demonstração
| Quem | E-mail | Senha |
|---|---|---|
| Cliente | cliente@demo.com | cliente123 |
| Dona | dona@demo.com | dona123 |

O painel da dona fica em Perfil > Painel da dona, ou no endereço terminado em `#/dona`.
Cupom de teste: `CHEGUEI10`.

## Painel da dona
- **Início**: vendas de hoje, meta do mês, avisos e o que fazer agora
- **Pedidos**: quadro por etapa (ou lista). Arrastar pede confirmação, e dá para desfazer ou voltar uma etapa
- **Venda no balcão**: uma venda pode ter vários produtos, com um pagamento só. Registra a forma de pagamento, as parcelas e o desconto, calcula o troco e baixa o estoque. Dá para cancelar uma venda do dia, e os produtos voltam ao estoque
- **Números**: o que mais e menos sai, categorias, dias, entrega e clientes. **Vendas e pagamentos** lista todas as vendas por Pix, dinheiro, débito, crédito e parcelado, e em cada forma mostra quantas vendas e quanto dinheiro vieram do site e do balcão. **Por produto** mostra cada venda de um produto. **Descontos** mostra o que saiu em promoção, com cupom ou com desconto dado no balcão. Todas separam site e balcão
- **Clientes**: quem tem conta, quem comprou sem conta e quem a dona cadastrou (WhatsApp ou loja). Dá para adicionar, editar e ligar à venda no balcão. **Visitas ao site** mostra pessoas, produtos e categorias mais vistos (dados de exemplo mais o que for visto neste navegador)
- **Produtos**: agrupados por categoria; toque no nome para editar, dar desconto ou excluir. Na aba Categorias dá para criar, editar, excluir e entrar em cada uma
- **Estoque**: escreva o nome do produto e toque em "Repor" ou "Tirar" (quebrou, virou amostra, sumiu)
- **Estoque > Validade**: por categoria e por prazo: o que venceu, o que vence em 30 e em 90 dias. O que venceu não é vendido na loja
- **Reels**: vídeos curtos que aparecem na loja. O vídeo enviado fica só no navegador em que foi enviado
- **Promoções**: produtos em oferta, sugestões e cupom
- **Plano fidelidade**: cada R$ 1 em produtos vale 1 ponto para quem compra com conta, no site ou no balcão. A dona escolhe quantos pontos viram desconto, o prazo, os pontos de boas-vindas e o dobro no mês do aniversário, e vê na hora quanto a regra custa. A aba Clientes mostra quem está no plano, quem já pode trocar, quem tem pontos vencendo, quem faz aniversário no mês e quem ainda está fora. Em **Brindes e mimos**, a dona cadastra presentes que as clientes trocam por pontos, dá um mimo de graça para quem quiser e vê o que falta entregar. Também dá ou tira pontos de uma cliente, com motivo. Os pontos podem ser usados no carrinho e na venda no balcão
- **Frete e Pix**: preço das entregas, frete grátis e desconto do Pix

## Publicar no GitHub Pages
1. Envie a pasta para o GitHub, sem a `node_modules` (o `.gitignore` já cuida disso).
2. Em Settings > Pages, escolha "Deploy from a branch", a branch `main` e a pasta `/docs`.

## Mudar o código
```
npm install
npm run dev      # abre para editar
npm run build    # atualiza a pasta docs
```

- `src/dados.js`: produtos, categorias, textos e valores iniciais
- `src/loja.js`: regras de carrinho, pedido, pagamento e estoque
- `src/paginas/`: telas
- `src/graficos.js`: gráficos
- `public/videos/`: vídeos de exemplo dos reels
- `src/estilos/`: aparência (as cores ficam no começo de `base.css`)
- `public/logo.png`: logo

Depois de mudar `src/dados.js`, clique em "Reiniciar demonstração" (em Dados da loja, no painel, ou em Privacidade, na loja) para ver os dados novos.
