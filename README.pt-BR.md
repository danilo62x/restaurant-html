# Restaurante / HTML

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

App de restaurante em HTML + Tailwind: cardápio com categorias e adicionais, carrinho, checkout (entrega/retirada), acompanhamento de pedido, e painel admin/cozinha (KDS) com dashboard, gestão de cardápio e pedidos por status. i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Cardápio com categorias, opções/adicionais e busca
- Carrinho + checkout (entrega/retirada), cupom e taxa
- Acompanhamento de pedido com timeline de status
- Painel cozinha (KDS) + dashboard com gráficos
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Cardápio: Categorias, itens e adicionais
- Carrinho & Checkout: Entrega/retirada, cupom
- Pedido: Timeline de status
- Cozinha (KDS): Pedidos por status

## Stack

- HTML5
- JavaScript
- Tailwind CSS v4
- ApexCharts

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `admin@restaurante.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.
Gera as páginas e assets otimizados em `dist/`. Os arquivos HTML também funcionam servidos direto por qualquer servidor estático.

## Estrutura do projeto

```
14 HTML pages at the root
assets/
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- React 19: https://github.com/danilo62x/restaurant-react
- Vue 3: https://github.com/danilo62x/restaurant-vue3
- Angular 19: https://github.com/danilo62x/restaurant-angular
- Laravel 11: https://github.com/danilo62x/restaurant-laravel

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
