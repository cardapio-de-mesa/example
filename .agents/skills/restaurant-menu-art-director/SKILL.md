---
name: restaurant-menu-art-director
description: Coordinate brand analysis, visual art direction, mobile-first UX, and quality control for distinctive restaurant digital menus. Use whenever creating or redesigning a restaurant menu.
---

# Direção de arte para cardápios digitais

Leia o [manual mestre](../../../Instruções_cardapio.md) na raiz do projeto. O cardápio é uma página de consulta aberta pelo QR Code na mesa. O atendimento e os pedidos ocorrem presencialmente.

1. **Recebimento.** Identifique o restaurante, examine os materiais disponíveis e solicite somente as informações necessárias que estiverem faltando. Use [análise de marca](references/brand-analysis.md) para registrar as fontes e lacunas.
2. **Análise da marca.** Crie `restaurants/<restaurante>/design/BRAND-DIRECTION.md` com o [modelo](templates/brand-direction-template.md). Fundamente as decisões nas evidências do estabelecimento.
3. **Direção de arte.** Documente as decisões em `design/DESIGN-SYSTEM.md` seguindo [direção de arte](references/art-direction.md). Use `frontend-design` para composição e linguagem visual e `ui-ux-pro-max` para apoiar decisões de design, usabilidade e acessibilidade.
4. **Experiência de consulta.** Defina hierarquia de conteúdo, categorias e comportamento responsivo com [experiência do cardápio](references/menu-ux.md). Aplique a aprovação prevista nas instruções do projeto quando cabível.
5. **Implementação.** Após as etapas de design, use Astro estático, TypeScript estrito, HTML semântico e CSS. Separe dados, apresentação, identidade, fotos e arquivos de entrega. Compartilhe código entre restaurantes preservando a composição própria de cada marca.
6. **Validação.** Siga [controle de qualidade](references/quality-control.md). Use `impeccable` para refinamento visual e `web-design-guidelines` para auditoria técnica. Registre evidências antes de declarar a entrega concluída.
7. **Entrega.** Valide o conteúdo com o restaurante, confirme o endereço definitivo e gere o QR Code em SVG ou PNG. Leia o código e confirme o destino. Registre arquivos, URL, testes e pendências.
