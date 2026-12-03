# Contrato dev-a x dev-b

| Arquivo | Dono | Obs |
|---|---|---|
| `src/erros.js` | dev-a | adiciona `ErroConflito` (409) |
| `src/services/reservas.service.js` | compartilhado | dev-a: seção "Criação e validações" (`validarConflito`, `criarReserva`). dev-b: seção "Consultas" (`listarAgendaDaSala`). `module.exports` é compartilhado: usar EDITANDO/LIBERADO |
| `src/routes/api.routes.js` | dev-b | nova rota GET agenda. POST /reservas não muda (erro sobe pelo handler) |
| `public/*` | dev-b | tela da agenda |
| `tests/conflito.test.js` | dev-a | |
| `tests/agenda.test.js` | dev-b | |

Função usada pelos dois: nenhuma. Cada um escreve a sua (dev-a compara `inicio`/`fim` como string; dev-b filtra por `inicio.slice(0, 10)`).
Contrato de API: POST com conflito responde `409 { erro: <mensagem> }`; dev-b pode mostrar essa mensagem na tela.
