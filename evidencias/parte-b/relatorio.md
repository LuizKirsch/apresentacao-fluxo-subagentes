# Evidências — Parte B (agenda do dia da sala)

- Data: 2026-12-03 · QA: qa
- ANTES: main @ e10ff19 (`.worktrees/antes`, porta 3002) · DEPOIS: feat/conflito-e-agenda @ 739ffba (pasta principal, porta 3001)
- Vídeos: [antes](antes/video.webm) · [depois](depois/video.webm)
- Massa: banco zerado e, em 10/12/2026, Guaíba às 14:00 ("Revisão"), às 09:00 ("Planning da sprint", Ana) e às 11:00 ("&lt;b&gt;teste&lt;/b&gt;"), mais Sinos às 09:00; em 11/12/2026, Guaíba às 09:00. A massa foi criada com `fetch` em UTF-8. Roteiro: [roteiro.md](roteiro.md)

| # | Passo | Antes | Depois | Resultado |
|---|---|---|---|---|
| 1 | Abrir a página | ![](antes/01-inicio.png) | ![](depois/01-inicio.png) | ✅ depois mostra "Escolha uma data para ver os horários ocupados desta sala." |
| 2 | Guaíba + 10/12/2026 | ![](antes/02-agenda-guaiba.png) | ![](depois/02-agenda-guaiba.png) | ✅ antes não havia agenda; depois aparecem 09:00, 11:00 e 14:00 em ordem, sem a Sinos e sem o dia 11 |
| 3 | Jacuí, mesma data | ![](antes/03-agenda-vazia.png) | ![](depois/03-agenda-vazia.png) | ✅ depois mostra "Nenhuma reserva neste dia — a sala está livre o dia todo." |
| 4 | Reservar Guaíba 16:00–17:00 | ![](antes/04-agenda-atualizada.png) | ![](depois/04-agenda-atualizada.png) | ✅ depois a agenda ganha 16:00–17:00 sem recarregar a página |

## Critérios de aceite
- [x] B1 — lista as reservas do dia (teste e passo 2)
- [x] B2 — ordem de horário (teste e passo 2)
- [x] B3 — sem outras salas (teste e passo 2; QA: Aquário vazio e Jacuí só com a dela)
- [x] B4 — sem outros dias (teste e passo 2)
- [x] B5 — dia vazio → 200 `[]` (teste)
- [x] B6 — aviso de dia livre, sem tabela vazia (passo 3)
- [x] B7 — sala 99 → 404 (teste; QA: id `abc` → 404)
- [x] B8 — data inválida → 400 (teste; QA: `2026-12-1`, data com hora, vazia e repetida na URL, todas 400 e nenhuma 500)
- [x] B9 — horário, título e responsável (teste e passo 2)
- [x] B10 — `<b>teste</b>` aparece literal; `browser_evaluate` confirma que não há elemento `<b>` na agenda (passo 2)
- [x] B11 — reserva nova aparece na agenda (teste e passo 4)

## Testes de QA
`tests/parte-b.qa.test.js` (7 testes). `npm test`: 42 de 42 passando.

## Revisão de padrões (`git diff main`)
Nenhum `PENDENTE` nem `console.log` novo. A rota só repassa, a regra está em `consultarAgendaDoDia` e o texto do usuário passa por `escapar()` em `public/agenda.js`.

## Problemas encontrados
Nenhum. Nota de processo: a primeira gravação usou uma massa criada pelo curl do Git Bash, que mandou "ã" fora de UTF-8 e gravou "Revis�o" nas duas versões. A falha era da massa, não do app. As duas execuções foram regravadas com a massa em UTF-8.
