# Contrato — conflito de horário (Parte A) + agenda do dia (Parte B)

Fechado entre `dev-a` (Parte A) e `dev-b` (Parte B) antes de codar.

| Arquivo | Trecho | Dono | O outro |
|---|---|---|---|
| src/erros.js | classe `ErroConflito` (409) | dev-a | só lê |
| src/services/reservas.service.js | seção "Consultas" (`listarReservasDaSalaNoDia`, `consultarAgendaDoDia`) | dev-b | dev-a só chama `listarReservasDaSalaNoDia` |
| src/services/reservas.service.js | seção "Criação e validações" (`validarConflito`, chamada em `criarReserva`) | dev-a | só lê |
| src/services/reservas.service.js | `module.exports` | cada um adiciona só os próprios nomes, em ordem alfabética | via EDITANDO/LIBERADO |
| src/routes/api.routes.js | `GET /api/salas/:id/agenda?data=AAAA-MM-DD` | dev-b | dev-a não mexe (409 sai pelo handler de server.js) |
| public/app.js | submit do formulário e mensagem | dev-a | dev-a adiciona a chamada `carregarAgenda()` após sucesso e após erro |
| public/index.html | `<section>` da agenda + `<script src="agenda.js">` | dev-b | dev-a não pretende mexer |
| public/style.css | classes `agenda-*` no fim do arquivo | dev-b | dev-a não pretende mexer |

## Funções compartilhadas
- `listarReservasDaSalaNoDia(salaId, data)` → array novo com as reservas da sala cujo `inicio.slice(0, 10) === data`, ordenado por `inicio`. Garante: não devolve o array do banco. Escrita por: dev-b (primeiro).
- `carregarAgenda()` (global, `public/agenda.js`) → recarrega a agenda na tela. Escrita por: dev-b. Chamada por: dev-a no submit de `public/app.js` (no `try` antes de `elForm.reset()` e no `catch`), protegida com `typeof carregarAgenda === 'function'` para o app não quebrar antes da Parte B existir.

## Arquivos só de um dev
- dev-a: tests/conflito.test.js
- dev-b: tests/agenda.test.js, public/agenda.js

## Protocolo
Arquivo compartilhado: `EDITANDO <arquivo>` → `ok` → reler → editar em trechos pequenos → `npm test` → `LIBERADO <arquivo>`.
