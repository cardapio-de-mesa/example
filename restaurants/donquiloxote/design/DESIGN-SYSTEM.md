# Sistema visual — Donquiloxote

## Abertura editorial e leitura

A fotografia da pizza junto ao forno ocupa toda a abertura. A logo é um recorte direto da imagem do cardápio impresso, com o fundo isolado e os traços e cores da arte fornecida. A abertura e o rodapé carregam o mesmo WebP transparente.

## Paleta

| Função | HEX | Aplicação |
| --- | --- | --- |
| Fundo | `#180F10` | Página, navegação e rodapé |
| Apoio | `#573631` | Filetes de separação |
| Principal e texto | `#FFF0D9` | Marca, títulos e texto de maior destaque |
| Texto secundário | `#D9C1AE` | Descrições e navegação |
| Destaque | `#EFB885` | Preços, contorno de foco e categoria atual |

O foco usa um contorno de 2 px com afastamento de 3 px. A categoria atual usa uma linha abaixo do texto e a mesma cor dos preços.

## Tipografia

- **Gloock**, peso 400 na marca, nos títulos e nos nomes dos produtos. O contraste entre hastes e serifas aproxima o cardápio de uma impressão editorial. Georgia como fallback. Marca até 61 px, categorias entre 28 e 38 px e nomes entre 18 e 23 px.
- **Source Sans 3**, peso 400 para descrições, 600 para navegação e 700 para preços. `system-ui` como fallback. Descrições de 16 px com entrelinha 1,5. Preços de 17–18 px com números tabulares e valor em uma linha. Navegação de 14–15 px com entrelinha 1,2.
- As duas fontes são servidas em WOFF2 local com as licenças OFL e `font-display: swap`. Conferir títulos longos com a fonte principal e com fallback.

## Composição e componentes

- Escala de espaçamento de 4, 8, 12, 16, 24, 32, 48 e 64 px. Margens de 16–24 px no celular, largura máxima de 1.120 px e respiro lateral de 40–64 px em telas largas.
- A abertura é seguida pelos links das categorias na mesma largura da lista. O rodapé fecha o cardápio com uma linha de separação e a assinatura central da casa. A partir de 960 px, as pizzas passam para duas colunas, com tradicionais à esquerda. Em 1.184 px ou mais, as três categorias ganham colunas próprias. As bebidas ocupam uma seção de largura total.
- Cada linha de pizza reúne recorte transparente, nome, descrição e preço alinhado à direita. O uso de imagens vistas de cima mantém o giro concentrado no centro do prato. O nome pode quebrar naturalmente. Usar os retratos WebP de 160 ou 256 px conforme a largura e densidade de tela, com carregamento sob demanda. O cardápio informa que as imagens são ilustrações geradas por IA.
- As especiais mantêm o mesmo padrão de leitura das demais categorias. O filete vermelho mais expressivo e a sequência dos quatro nomes fazem a distinção. Usar bordas retas e superfícies foscas. Reservar a maior ênfase visual para a abertura.
- As bebidas usam rótulos das referências enviadas, um copo alto de vidro e um cenário comum de madeira e reboco escurecido. Cada produto reúne sua cena, nome, preço e descrição. O [plano de movimento](MOTION.md) define o comportamento e as alternativas estáticas.
