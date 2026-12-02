# Instruções do projeto Cardápios

Leia [Instruções_cardapio.md](Instruções_cardapio.md) antes de trabalhar neste projeto. Esse manual é a referência principal para escopo, stack, direção de arte, validação e entrega de cardápios. A [skill de direção de arte](.agents/skills/restaurant-menu-art-director/SKILL.md) operacionaliza o manual.

- Use as cinco skills autorizadas no manual conforme a etapa. Preserve instalações existentes e mantenha mudanças de configuração restritas ao projeto.
- Inicie cada cardápio com os materiais do restaurante. Registre a análise da marca e o sistema visual, depois defina a experiência de consulta antes da implementação. Use os dados comerciais confirmados pelo restaurante.
- Para novos projetos de site premium, leia `C:/Users/JL/.codex/studio/README.md` e `C:/Users/JL/.codex/studio/WORKFLOW.md`. O primeiro site após a Fase 3 do estúdio exige aprovação explícita antes da implementação. A preparação da infraestrutura é uma etapa independente dessa aprovação.
- Valide dados, interface e navegação antes da entrega. Gere e teste o QR Code com o endereço definitivo de publicação.

O Codex 0.167.1 aplica as exclusões individuais quando elas são passadas à sessão. Para abrir o CLI com o isolamento deste projeto, execute `python scripts/start-codex.py` na raiz. No aplicativo desktop, siga a lista do manual mesmo quando outras skills aparecerem no catálogo.

O Chromium do Playwright é instalado dentro de `node_modules`. Use `PLAYWRIGHT_BROWSERS_PATH=0` ao instalar o navegador ou executar testes neste projeto.
