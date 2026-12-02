# Experiência — Donquiloxote

## Conceito e decisão

O momento da abertura traz a luz da casa à tela. A leitura seguinte assume o ritmo do cardápio impresso, com ingredientes em texto e preços alinhados. A tarefa principal é ler e decidir.

**DEC-01.** Avaliadas duas composições. Na leitura editorial, a faixa do salão conduz diretamente à navegação e a uma lista serifada com preços em coluna. Em uma composição de vitrine, a foto de pizza ocuparia a abertura e os sabores apareceriam em blocos fotográficos. A primeira aproveita a evidência visual disponível, expõe as categorias mais cedo e atende a todos os 19 itens. A vitrine exigiria fotos autorizadas e identificadas de cada sabor.

## Referências e originalidade

**REF-01** é o [impresso](../brand/references/cardapio-impresso.png). Fornece filetes, títulos serifados e alinhamento de preços. **REF-02** é a [imagem do salão](../brand/references/ambiente.png). Fornece o contraste entre madeira escura e luz âmbar e a localização do forno para o recorte. Data, origem e direitos estão na [direção de marca](BRAND-DIRECTION.md).

No teste de substituição em papel, lista e navegação continuam estruturas comuns. A identidade vem de três decisões ligadas às referências: o recorte do forno organiza a abertura, o filete do impresso marca a passagem entre categorias, e a sequência Dom Quixote, Sancho Pança, La Mancha e Moinhos de Vento é o momento de assinatura. Na composição parada, marca, categoria, produto e preço preservam a hierarquia por tamanho, posição e contraste.

## Jornada e narrativa

| Etapa | O que aparece | Ação e adaptação |
| --- | --- | --- |
| Abertura | DONQUILOXOTE, Pizzaria Artesanal, frase enviada e faixa do salão se houver autorização. | Ler a identidade e alcançar as categorias. A faixa de imagem é mais curta no celular. |
| Escolha | Tradicionais, Especiais, Doces e Bebidas. | Tocar ou acionar por teclado. Âncoras nativas permitem abrir uma categoria diretamente e usar o histórico do navegador. |
| Consulta | Itens em listas, com retrato ilustrativo, descrição e preço alinhado à direita. | Rolar, comparar preços e ler ingredientes. No celular, uma coluna segue a ordem das categorias. No desktop, as pizzas usam duas ou três colunas e as bebidas têm um palco independente. |
| Fechamento | Quatro informações fornecidas pelo restaurante. | Confirmar tamanho, valor por pizza inteira e consultar a equipe sobre itens e alterações. |

## Estados e interação

A barra acompanha a rolagem conforme o espaço disponível. Os quatro rótulos cabem em uma linha nas larguras usuais, com alvos mínimos de 44 px. Em zoom ou largura reduzida, a barra pode quebrar em duas linhas. Em viewport de baixa altura, mantê-la no fluxo para preservar espaço de leitura. Compensar a altura real da barra nos destinos das âncoras. O foco por teclado fica visível e livre da barra.

O link correspondente à seção pode receber sublinhado e `aria-current="location"`. A indicação acompanha a âncora inicial, o toque, o histórico e a rolagem, mantendo uma única seção atual. As âncoras e listas continuam utilizáveis se o script falhar. Reserva de espaço e fundo sólido preservam a hierarquia se a mídia falhar. A orientação visual segue o [plano de movimento](MOTION.md).

## Contratos 3D

As bebidas compartilham um palco com malhas de latas, garrafas, copo e laranja. As referências de rótulo ficam em brand/references/bebidas. O fluxo e a superfície têm geometria produzida no navegador. A seleção mantém a área de cena, as âncoras e o conteúdo no HTML. Cada bebida tem uma imagem estática quando WebGL é indisponível.
