# Qualidade — Donquiloxote

## Estado e autorização

Versão do sistema do estúdio: 1.0  
Etapa atual: abertura, índice, rodapé e vídeos verificados em prévia local
Autorização para implementar: CONCEDIDA  
Referência da autorização: resposta “sim” em 1º de dezembro de 2026 à pergunta sobre aprovação da direção visual e autorização para implementar.  
Revisão avaliada e data: carta do forno, 2 de dezembro de 2026
Próximo passo: confirmar o destino de publicação e o uso público da imagem do salão.

## Carta do forno

A abertura usa uma imagem editorial em toda a largura, com recorte próprio para telas estreitas. Os quatro links compõem um índice em papel e destacam a categoria atual. O rodapé leva a assinatura da marca. O bloco Informações e os controles de seleção e pausa foram removidos a pedido.

Cada bebida tem um vídeo silencioso independente, criado a partir das cenas Three.js e React Three Fiber. Os 110 quadros foram renderizados a 24 FPS, com duração aproximada de 4,6 segundos. O vídeo carrega quando entra na área visível. Se sair completamente da tela, volta ao início para a próxima passagem. O cartaz local fica visível com movimento reduzido.

| Verificação | Resultado |
| --- | --- |
| Prévia em Chromium | Reproduzidos os cinco vídeos com WebGL desativado. Conferida a seleção da categoria Bebidas por toque, além do enquadramento a 1099 e 390 px. |
| Layout | Verificados 320, 360, 390, 1099 e 1440 px, índice com quatro links, ausência de botões e rodapé no fim da página. |
| Conteúdo e carregamento | Nomes, descrições e preços conferidos com o catálogo. Os arquivos WebM pesam de 86.534 a 127.648 bytes e não foram solicitados antes de chegar à seção. Movimento reduzido preservou os cinco cartazes. |

[Abertura em 1099 px](../delivery/validation/carta-do-forno/abertura-1099.png) · [Abertura em 390 px](../delivery/validation/carta-do-forno/abertura-390.png) · [Bebidas](../delivery/validation/carta-do-forno/bebidas-1099.png) · [Laranja e rodapé](../delivery/validation/carta-do-forno/laranja-1099.png)

## Revisão anterior das pizzas sincronizadas e bebidas 3D

A revisão de 2 de dezembro de 2026 substitui o efeito de abertura pelo movimento no cardápio. As pizzas usam um único relógio de rotação. O palco de bebidas usa Three.js e React Three Fiber, com um copo compartilhado modelado a partir da referência e cinco animações selecionáveis.

| Verificação | Evidência e resultado |
| --- | --- |
| Imagens de pizzas | Confirmado canal alfa nos 14 recortes e nas variantes de 160 e 256 px. Todos os recortes receberam a mesma transformação no navegador. |
| Giro e pausa | Em repouso, 24°/s. Em um ensaio de rolagem, os picos foram 39,21°/s e 219,08°/s. O botão congelou o ângulo. |
| Despejo e suco | Verificados os cinco ciclos durante o fluxo e com o nível do líquido já subindo. A meia laranja se comprime e despeja suco sozinha. |
| Revisão visual | Ajustados o enquadramento, os reflexos do vidro e a transparência da água. As capturas mostram os recipientes, o jato e a superfície do líquido. |
| Responsividade e acessibilidade | Playwright e Chromium com WebGL de laboratório em larguras de 320, 360, 390 e 1440 px. Verificados seleção por toque a 390 px, pausa por teclado, movimento reduzido, imagem estática sem WebGL e dados comerciais. |
| Build | `npm run check` e `npm run build` passaram. O módulo 3D tem 745.971 bytes minificados e 197.555 bytes em gzip local. O Vite avisa sobre seu tamanho minificado. O módulo é carregado quando o palco entra na área visível. |

[Recortes](../delivery/validation/animacoes/pizzas-recortadas.png) · [360 px](../delivery/validation/animacoes/360px.png) · [390 px](../delivery/validation/animacoes/390px.png) · [1440 px](../delivery/validation/animacoes/1440px.png) · [Bebidas no celular](../delivery/validation/animacoes/bebidas-mobile.png) · [Cinco cenas 3D](../delivery/validation/animacoes/bebidas-3d.png)

## Revisão anterior com imagens e WebGL

O refinamento foi autorizado no pedido de 1º de dezembro de 2026. A abertura usa Three.js com React Three Fiber, carregados depois da página e somente com a abertura visível. O quadro aproxima a imagem e move as brasas conforme a rolagem nativa. A cena desenha sob demanda e conserva a foto estática como alternativa. As 19 ilustrações de produto estão em `products/` com variantes WebP de 160 e 256 px. Gloock substituiu a fonte de títulos. Source Sans 3 continua nos textos e preços.

| Verificação da revisão | Evidência e resultado |
| --- | --- |
| Build e tipos | `npm run check` e `npm run build` passaram. O detector de interface retornou zero ocorrências. |
| Cena WebGL | Chromium com renderizador WebGL de laboratório iniciou a cena nos layouts de 390 e 1440 px. Em 390 px, a rolagem mudou a profundidade de 0 para 0,449 e alterou os pixels amostrados da imagem. Ao voltar ao topo, a cena retornou a zero. |
| Conteúdo e imagens | Os 19 retratos carregaram no navegador. Nomes, preços, descrições e as quatro notas comerciais foram comparados com os dados fornecidos. |
| Responsividade | Verificados 320, 360, 390, 960 e 1440 CSS px. As capturas foram inspecionadas e a marca permaneceu em uma linha. |
| Acessibilidade e alternativas | Confirmados foco, teclado, texto a 200% e funcionamento sem JavaScript. Em movimento reduzido ou sem WebGL, a imagem estática apareceu e o módulo da cena ficou fora das requisições. |
| Peso dos recursos | Em 390 px com movimento reduzido, os corpos HTTP medidos somaram 191.997 bytes. O módulo opcional da cena mede 712.616 bytes minificados e 188.102 bytes ao comprimir localmente em gzip. O Vite sinalizou o tamanho minificado desse módulo, que carrega separadamente. As medições anteriores de LCP e CLS se referem à versão inicial. |

Capturas do refinamento em [360 px](../delivery/validation/refinamento/360px.png), [390 px](../delivery/validation/refinamento/390px.png), [rolagem](../delivery/validation/refinamento/390px-rolagem.png) e [1440 px](../delivery/validation/refinamento/1440px.png).

## Versão inicial

### Escopo

A compilação Astro gera a página inicial estática em `dist/`. A implementação segue o [sistema visual](DESIGN-SYSTEM.md), a [experiência](EXPERIENCE.md) e o [plano de movimento](MOTION.md). O escopo 3D é não aplicável. A imagem do salão enviada foi recortada em variantes WebP para a prévia. Cormorant Garamond e Source Sans 3 são servidas localmente com as licenças que acompanham os arquivos.

### Validação funcional e visual

| Requisito | Evidência e resultado |
| --- | --- |
| Conteúdo comercial | Chromium comparou na página os 19 nomes, descrições e valores formatados com os arquivos do restaurante. As quatro informações finais também foram comparadas. |
| Responsividade | Playwright verificou 320 × 720, 360 × 800, 390 × 844, 844 × 390, 960 × 800 e 1440 × 1000 CSS px. Nesses casos, o título coube em uma linha e a página ficou sem rolagem horizontal e sem erros de console ou rede no carregamento normal. |
| Navegação | Funcionaram as quatro âncoras, o histórico, a entrada direta em Especiais, a indicação da categoria durante a rolagem e os alvos de toque de pelo menos 44 × 44 px. A verificação confirmou que a barra deixa os títulos das seções visíveis. |
| Legibilidade e acesso | Teclado, foco visível, link de acesso direto ao cardápio, ampliação de texto a 200% e movimento reduzido foram testados. A consulta e as âncoras também funcionaram com JavaScript desativado e, em uma verificação independente, com as fontes e a foto bloqueadas. |
| Revisão visual | As capturas finais foram inspecionadas. O ajuste de escala corrigiu a quebra da marca no desktop, e as descrições passaram a ocupar a largura do item. O detector do Impeccable retornou zero ocorrências. A revisão de Web Interface Guidelines cobriu semântica, foco, âncoras, toque, mídia, tipografia e idioma aplicáveis. |
| Publicação | Prévia local em `http://127.0.0.1:4321/`. Endereço público, direito de publicação da imagem do salão e leitura do QR Code aguardam a etapa de publicação. |

Capturas finais em [360 px](../delivery/validation/360px.png), [390 px](../delivery/validation/390px.png), [1440 px](../delivery/validation/1440px.png) e na [entrada direta em Especiais](../delivery/validation/390px-especiais.png).

### Desempenho em laboratório

Medição na prévia de produção com Chromium 159, viewport de 390 × 844 px, cache frio, download de 1,6 Mbps, latência de 150 ms e CPU simulada a 4× de redução. A matriz de tamanhos foi executada em emulação no mesmo navegador.

| Indicador | Medida | Meta |
| --- | ---: | ---: |
| Transferência inicial de corpos de resposta | 88.747 bytes | Até 350.000 bytes |
| Imagem inicial em 390 px | 17.766 bytes | Até 120.000 bytes |
| Imagem inicial em 1440 px | 69.286 bytes | Até 200.000 bytes |
| Fontes locais | 66.512 bytes | Até 100.000 bytes |
| JavaScript inicial inline | 1.129 bytes | Até 10.000 bytes |
| LCP | 0,78 s | Até 2,5 s |
| CLS | 0,069 | Até 0,10 |

## Revisão da navegação, do rodapé e das bebidas

A versão estática foi verificada em Chromium a 320, 390, 1099 e 1440 px. Foram conferidos os quatro destinos, o estado ativo, os alvos de 44 px, a ausência de rolagem horizontal e a reprodução automática dos cinco vídeos WebM de 640 × 480 com WebGL desativado. Na preferência por movimento reduzido, a página exibiu os cartazes sem carregar os vídeos.

Capturas desta revisão em [navegação móvel](../delivery/validation/revisao-referencias/navegacao-390.png), [rodapé móvel](../delivery/validation/revisao-referencias/rodape-390.png), [garrafa de água](../delivery/validation/revisao-referencias/bebida-4.png) e [segundo aperto da laranja](../delivery/validation/revisao-referencias/orange-3.18.png).

## Logo e responsividade dos vídeos

A logo recuperada da referência do cardápio impresso foi verificada na abertura e no rodapé. No Chromium com WebGL desativado, a página apresentou 19 produtos e os cinco vídeos reproduziram automaticamente em todas as dimensões testadas, de 320 × 568 a 1440 × 900 px, incluindo celular em paisagem (844 × 390 px). Os vídeos mantiveram a proporção 4:3 dentro da largura disponível. Em movimento reduzido, as cinco imagens estáticas foram exibidas. A matriz usou telas emuladas e não abrangeu Safari em iPhone físico.

Capturas em [390 px](../delivery/validation/logo-responsivo/abertura-390.png), [1440 px](../delivery/validation/logo-responsivo/abertura-1440.png) e [suco em paisagem](../delivery/validation/logo-responsivo/bebida-5-844.png).

