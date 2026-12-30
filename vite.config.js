import { defineConfig } from 'vite';

// Troca o <script type="module"> por um script comum, para que o
// docs/index.html também abra com dois cliques (sem servidor).
const abreSemServidor = () => ({
  name: 'abre-sem-servidor',
  enforce: 'post',
  transformIndexHtml: {
    order: 'post',
    handler: (html) =>
      html
        .replace(/<script type="module" crossorigin/g, '<script defer')
        .replace(/<link rel="stylesheet" crossorigin/g, '<link rel="stylesheet"'),
  },
});

// O index.html da raiz leva para docs/ quando aberto direto. Dentro do Vite isso não vale.
const semAtalho = () => ({
  name: 'sem-atalho',
  transformIndexHtml: { order: 'pre', handler: (html) => html.replace(/\s*<!-- atalho[\s\S]*?fim do atalho -->/, '') },
});

export default defineConfig(({ command }) => ({
  base: './',
  plugins: [semAtalho(), command === 'build' && abreSemServidor()],
  build: {
    outDir: 'docs',
    emptyOutDir: true,
    modulePreload: false,
    cssCodeSplit: false, // um arquivo .css separado
    rollupOptions: { output: { format: 'iife' } },
  },
}));
