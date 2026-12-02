# 🍀 Trevo Team: loja para o Switch

Prévia de como seria a **loja da Trevo Team** aberta no navegador do
Nintendo Switch, com os 3 jogos do site: **Pequeno Guardião**,
**Never Lost Bunny** e **The Treasure in the Deep**.

> Projeto de TCC. Os jogos, estúdios e a loja são **fictícios**.
> Não é uma loja de verdade e não vende nada.

Este repositório é separado do site principal
([trevo-team-tcc.vercel.app](https://trevo-team-tcc.vercel.app)). Ele é só
HTML, CSS e JavaScript, sem React e sem build, para funcionar no navegador
do Switch, que é mais antigo que os navegadores de computador.

---

## 🗺️ Páginas

| Endereço | O que é | Arquivos |
| --- | --- | --- |
| `/` | Loja com o visual da Trevo Team (fundo escuro, arcos nas cores de cada jogo) | `index.html`, `css/loja.css`, `js/loja.js` |
| `/eshop/` | A mesma loja no estilo de loja de console (fundo claro, menu na lateral). **Não tem link na página principal**: só abre quem tiver o endereço | `eshop/index.html`, `eshop/eshop.css`, `eshop/eshop.js` |

As duas usam os mesmos dados (`js/jogos.js`) e a mesma lista de desejos
(salva no navegador).

A página `/eshop/` é um **conceito**: lembra o jeito de uma loja de console,
mas não usa logo, nome nem imagens da loja oficial.

---

## 🎮 Como usar

| Ação | Teclado | Switch |
| --- | --- | --- |
| Escolher um jogo | ← → (e ↑ ↓) | Direcional ou cursor |
| Abrir | Enter | A ou toque |
| Voltar | Esc ou Backspace | B (voltar do navegador) |

O detalhe de cada jogo abre no endereço `#slug` (ex.: `/#never-lost`),
por isso o botão de voltar do navegador fecha o detalhe.

---

## 🚀 Como abrir no computador

Não precisa instalar nada: dê dois cliques no `index.html`.

Para testar como no servidor (com o endereço `/eshop/`), rode na pasta:

```bash
npx serve .
```

e abra `http://localhost:3000` e `http://localhost:3000/eshop/`.

## 🌐 Como publicar

- **Vercel:** importe o repositório e publique sem mudar nada (não tem
  comando de build). O `vercel.json` faz `/eshop` virar `/eshop/`.
- **GitHub Pages:** em *Settings → Pages*, escolha a branch `main` e a
  pasta `/ (root)`.

Para abrir no Switch, a loja precisa estar publicada num endereço `https://`.

---

## ✏️ Como atualizar os jogos

Os dados ficam em `js/jogos.js`. Eles são uma cópia dos jogos publicados
no Painel do site principal (de 02/12/2026). A loja **não** busca a API
sozinha, porque o navegador do Switch é antigo e a API só aceita pedidos do
site principal.

As artes e os personagens ficam em `img/jogos/<slug-do-jogo>/`. Só as fotos
do Never Lost e os logos do Estúdio Orvalho e do Estúdio Bakkisu ainda vêm
do servidor da API (os caminhos que começam com `/uploads/`). Se um jogo
mudar no Painel, troque o texto ou o caminho da imagem nesse arquivo.

---

## 🧩 Por que o código é "antigo"

O navegador do Switch usa uma versão antiga do WebKit. No site principal,
o degradê do header e a fonte não funcionavam nele. Por isso, aqui:

- **JavaScript em ES5:** `var` e `function`, sem `let`/`const`, sem arrow
  functions e sem `fetch`.
- **CSS sem recursos novos:** sem variáveis (`--cor`), `color-mix()`,
  `clamp()`, `aspect-ratio`, `inset`, `gap` no flexbox e `:focus-visible`.
  `flex`, `transform`, `transition` e degradês também têm o prefixo
  `-webkit-`.
- **Fonte dentro do projeto:** a Inter está em `fonts/` no formato WOFF, que
  navegadores antigos entendem. Ela tem só as letras do português, para
  ficar leve.
- **Tamanhos em `rem`:** em telas de 1080p (TV ou portátil), a página
  inteira cresce junto.

---

## 📁 Pastas

```
index.html          loja (visual Trevo Team)
css/loja.css
js/jogos.js         dados dos 3 jogos (usado pelas duas páginas)
js/loja.js
eshop/              loja no estilo de console (endereço alternativo)
fonts/              Inter (WOFF) + licença
img/                logos da Trevo Team
img/jogos/          artes e personagens dos 3 jogos
vercel.json
```

## 📄 Licenças

- Fonte **Inter**: SIL Open Font License 1.1 (`fonts/OFL.txt`).
- Logos, artes e textos: Trevo Team, projeto de TCC da Etec
  "Comendador João Rays" (Barra Bonita – SP).
