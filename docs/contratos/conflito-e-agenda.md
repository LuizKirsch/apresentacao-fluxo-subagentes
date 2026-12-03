# Contrato — conflito de horário (A) e agenda do dia (B)

| Arquivo | Trecho | Dono | O outro |
|---|---|---|---|
| src/erros.js | `ErroConflito` (409) | dev-a | só chama |
| src/services/reservas.service.js | seção "Criação e validações" | dev-a | só chama |
| src/services/reservas.service.js | seção "Consultas" (agenda) | dev-b | só chama |
| src/services/reservas.service.js | `module.exports` | quem editar por último, com EDITANDO | — |
| src/routes/api.routes.js | rota de agenda | dev-b | não toca |
| public/app.js, form em index.html | formulário de reserva / mensagem 409 | dev-a | não toca |
| public/agenda.js (novo), seção de agenda no index.html/style.css | tela de agenda | dev-b | EDITANDO antes de mexer no index.html |

## Funções compartilhadas
- `listarAgendaDaSala(salaId, data)` → agenda (ver especificacao.md Parte B). Escrita por dev-b. Dev-a não precisa dela: o conflito usa `store` direto no próprio trecho.

## Arquivos só de um dev
- dev-a: tests/conflito.test.js
- dev-b: tests/agenda.test.js, public/agenda.js
