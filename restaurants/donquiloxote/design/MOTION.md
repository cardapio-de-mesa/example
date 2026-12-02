# Movimento — Donquiloxote

## Linguagem e propósito

A rolagem é nativa. A animação acontece junto aos produtos. As pizzas compartilham um único ângulo, e as bebidas compartilham a geometria do copo. Cada produto tem seu próprio enquadramento na página.

| ID | Gatilho | Estados e comportamento | Interrupção e redução |
| --- | --- | --- | --- |
| MOT-01 | Toque ou acionamento de link | Âncoras nativas da navegação junto à abertura. A categoria atual é indicada por texto âmbar e um filete. | Os links funcionam com movimento reduzido. |
| MOT-03 | Lista de pizzas visível | Os 14 recortes giram juntos a 24°/s em repouso. O multiplicador cresce com a velocidade absoluta de rolagem, com amortecimento na entrada e no retorno e limite de 560°/s. | Movimento reduzido suspende o giro. A rotação também para fora da área visível. WebGL é dispensável para a rotação. |
| MOT-04 | O vídeo da bebida entra na área visível | As embalagens saem da mesa, inclinam sobre o copo e retornam à bancada. Líquido, nível e respingos são animados na mesma sequência. A meia laranja se comprime duas vezes, com o jato e o enchimento acompanhando os apertos. | Cada sequência tem 5 segundos em 640 × 480. O vídeo pausa ao sair da área visível, volta ao começo para a próxima passagem e o cartaz fica visível com movimento reduzido. |

Testar velocidade lenta e rápida no mesmo dispositivo emulado, igualdade das transformações, os cinco vídeos automáticos, fase ativa de cada jato, movimento reduzido e reprodução sem WebGL.
