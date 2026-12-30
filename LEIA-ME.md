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
- `src/estilos/`: aparência (as cores ficam no começo de `base.css`)
- `public/logo.png`: logo

Depois de mudar `src/dados.js`, clique em "Reiniciar demonstração" no rodapé para ver os dados novos.
