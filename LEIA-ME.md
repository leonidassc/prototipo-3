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
- **Pedidos**: quadro por etapa (ou lista)
- **Venda no balcão**: registra o que foi vendido na loja, fora do site, e baixa o estoque
- **Números**: o que mais e menos sai, categorias, dias, pagamento, entrega e clientes
- **Produtos**: agrupados por categoria; toque no nome para editar, pôr em promoção ou excluir
- **Categorias**: criar, editar, excluir (os produtos vão para outra) e entrar para adicionar produtos
- **Estoque**: entrada de mercadoria e "Tirar do estoque" (quebrou, virou amostra, sumiu)
- **Estoque > Validade**: o que venceu, o que vence em 30 e em 90 dias. O que venceu não é vendido na loja
- **Reels**: vídeos curtos que aparecem na loja. O vídeo enviado fica só no navegador em que foi enviado
- **Promoções e frete**: descontos, cupom, fretes e Pix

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

Depois de mudar `src/dados.js`, clique em "Reiniciar demonstração" no rodapé para ver os dados novos.
