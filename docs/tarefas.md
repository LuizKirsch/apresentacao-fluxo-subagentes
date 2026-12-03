# Tarefas — conflito de horário + agenda do dia

Branch da funcionalidade: `feat/conflito-e-agenda` · Cópia da main para o QA: `.worktrees/antes`
Status: `a fazer` → `em andamento` → `concluída`. Cada dono atualiza a própria linha.

- Parte A — bloquear reserva em horário ocupado (backend + mensagem na tela).
- Parte B — agenda do dia de cada sala (API + tela).

| # | Tarefa | Dono | Depende de | Status |
|---|---|---|---|---|
| 1 | Especificar Parte A e Parte B com critérios de aceite (A1…, B1…) em `docs/especificacao.md` | analista | — | concluída |
| 2 | Preparar ambiente: Node, deps, banco populado, Playwright MCP, branch `feat/conflito-e-agenda`, `.worktrees/antes` | devops | — | concluída |
| 3 | Fechar contrato entre os devs em `docs/contratos/` | dev-a + dev-b | 1, 2 | concluída |
| 4 | Implementar Parte A — bloquear conflito de horário | dev-a | 3 | concluída |
| 5 | Implementar Parte B — agenda do dia da sala | dev-b | 3 | concluída |
| 6 | Testar Parte A + evidências antes/depois com vídeo (`evidencias/parte-a/`) | qa | 4 | concluída |
| 7 | Testar Parte B + evidências antes/depois com vídeo (`evidencias/parte-b/`) | qa | 5 | concluída |
| 8 | Revisar interface das Partes A e B | ux | 4, 5 | concluída |
| 9 | Conferir a branch e abrir o PR | dev-github | 6, 7, 8 | em andamento |

Pronto = "Definição de pronto" de `.claude/rules/geral.md`.
