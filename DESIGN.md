---
name: Donquiloxote
description: Cardápio digital em creme e âmbar, com a marca do impresso e a luz lateral do salão.
colors:
  ink: "#120d0a"
  paper: "#1c1410"
  cream: "#f4e5cb"
  muted: "#c4ae99"
  amber: "#e4b881"
  red: "#7e2d23"
  rule: "#49342a"
  platter: "#241811"
  bronze-rim: "#694d38"
  bronze-grain: "#a17b59"
typography:
  display:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "clamp(2.9rem, 5.35vw, 5.2rem)"
    fontWeight: 400
    lineHeight: 1.07
    letterSpacing: "-0.026em"
  body:
    fontFamily: "Source Sans 3, system-ui, sans-serif"
    fontSize: "clamp(1rem, .97rem + .14vw, 1.1rem)"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0.008em"
  display-mobile:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "clamp(2.3rem, 1.9rem + 2.6vw, 2.9rem)"
  display-landscape:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "clamp(2.15rem, 4.2vw, 3.05rem)"
  menu-heading:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "clamp(2rem, 3.9vw, 3.4rem)"
    lineHeight: 1.07
  category-heading:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "clamp(1.55rem, 2.7vw, 2.4rem)"
    lineHeight: 1.15
  product-name:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "clamp(1.2rem, 1.09rem + .36vw, 1.45rem)"
    lineHeight: 1.22
  ingredient-label:
    fontFamily: "Source Sans 3, system-ui, sans-serif"
    fontSize: "0.875rem"
    lineHeight: 1.3
  nav-label:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "clamp(.9375rem, .9rem + .14vw, 1.0625rem)"
    fontWeight: 400
    lineHeight: 1.3
  editorial-link:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "clamp(1rem, .94rem + .32vw, 1.15rem)"
    lineHeight: 1.2
  footer-note:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "clamp(1.05rem, 1rem + .38vw, 1.28rem)"
    lineHeight: 1.45
  action:
    fontFamily: "Source Sans 3, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.3
  price:
    fontFamily: "Source Sans 3, system-ui, sans-serif"
    fontSize: "clamp(1.03rem, .98rem + .18vw, 1.17rem)"
    fontWeight: 650
    lineHeight: 1.3
  feature-title:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "clamp(1.85rem, 3.35vw, 3rem)"
    lineHeight: 1.15
  feature-price:
    fontFamily: "Source Sans 3, system-ui, sans-serif"
    fontSize: "clamp(1.25rem, 1.8vw, 1.5rem)"
    fontWeight: 650
    lineHeight: 1.3
rounded:
  square: "0"
spacing:
  edge: "clamp(1rem, 4.8vw, 4.5rem)"
components:
  menu-cta:
    textColor: "{colors.amber}"
    height: "2.75rem"
---

# Design System — Donquiloxote

## Overview

O cavaleiro e as letras creme do cardápio impresso reaparecem sobre os tons escuros do salão. A luz âmbar dá volume à comida. As linhas vermelhas retomam a organização da carta impressa.

## Colors

Creme identifica títulos e texto de maior destaque. Âmbar sinaliza preços, foco e a categoria em consulta. Bronze delimita os filetes, e o bege mais suave aparece nos ingredientes e nas notas. A carta usa o tom de madeira ligeiramente mais claro que a abertura.

## Typography

Gloock 400 dá voz à assinatura, ao título da carta, aos atalhos de categoria e aos nomes. A assinatura lidera a escala em cada largura. O nome La Mancha ganha destaque dentro da carta pelo tamanho da foto e por uma escala própria.

Source Sans 3 sustenta a consulta. As descrições usam entrelinha de 1,5 e ocupam até 58 caracteres de referência, com quebras adaptadas à largura disponível. Notas compartilham a mesma entrelinha. Ações e rótulos têm peso seminegrito, e os preços em âmbar usam números alinhados de largura tabular. As licenças OFL acompanham as duas fontes em [public/fonts](public/fonts/).

## Layout

A abertura contrapõe texto e fotografia quando há espaço e passa à leitura vertical em função da largura disponível e da escala do texto. A navegação usa quatro colunas e passa a duas quando falta largura para os rótulos. Em paisagem baixa, a barra segue o fluxo da página. A carta usa uma coluna quando a área de conteúdo tem até 51 em. Nome e preço compartilham a primeira linha quando há espaço, e os ingredientes podem avançar abaixo da coluna de preço. Nas linhas mais estreitas, o valor fica abaixo da descrição.

## Elevation & Depth

A luz da abertura revela a profundidade do forno e da comida. A La Mancha servida tem uma superfície de apoio levemente mais clara. As demais superfícies usam mudanças de tom e filetes para marcar as divisões.

## Shapes

Os filetes dos links e as divisórias retomam o impresso. Os círculos das pizzas vêm das próprias imagens.

## Components

- O acesso principal à carta é um link em Gloock com seta, filete de bronze e foco visível.
- A abertura alterna as três pizzas de maior preço a cada oito segundos, com deslizamento horizontal no sentido da troca. As setas ladeiam a cena. A legenda leva ao item e divide a linha com a pausa.
- O índice fixo usa Gloock e um ponto âmbar para identificar a categoria em leitura. Os cabeçalhos mostram a contagem como texto secundário.
- Cada item alinha nome, ingredientes e preço. As miniaturas de pizza giram devagar e aceleram com a rolagem.
- Na seção Especiais, a La Mancha ocupa toda a largura da lista com foto, descrição e preço. O vapor sobe da pizza e se dissipa acima da imagem.
- Os atalhos do cabeçalho e a volta ao início usam Gloock e filetes finos. A nota do rodapé usa a mesma família com entrelinha de leitura.
- Com movimento reduzido, a abertura exibe as pizzas montadas com troca manual. Miniaturas e foto da La Mancha ficam estáticas.

## Do's and Don'ts

- Preserve a relação entre a marca original, os filetes vermelhos e a luz âmbar.
- Use imagens como apoio. Mantenha ingredientes e valores legíveis em HTML.
