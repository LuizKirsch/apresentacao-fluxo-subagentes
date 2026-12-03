# Especificação: conflito de horário e agenda do dia

Fontes: o pedido do humano (repassado pelo `team-lead`), `docs/contexto-produto.md`, `.claude/rules/backend.md`
e o código atual de `src/` e `public/`. O que essas fontes não respondem está em **Dúvidas em aberto**. Ali não se chuta.

## 1. Objetivo

Impedir que uma sala seja reservada num horário em que já está ocupada.
Deixar a pessoa ver a agenda do dia de uma sala para escolher um horário livre antes de reservar.

## 2. Partes independentes

Dados usados nos exemplos (salas do SEED): Sala Guaíba (id 1), Sala Sinos (id 2), Sala Jacuí (id 3), Aquário (id 4).
Datas: 10/12/2026 e 11/12/2026.

### Parte A: bloquear reserva em horário ocupado (dono: `dev-a`)

**O que entrega:** ao criar uma reserva, o sistema recusa se a mesma sala já tiver reserva que se sobrepõe ao horário pedido,
e a tela mostra uma mensagem que diz o que fazer.

**Arquivos que provavelmente toca:**
- `src/erros.js`: nova classe de erro com status 409 (ex.: `ErroConflito`), conforme `backend.md`
- `src/services/reservas.service.js`: seção "Criação e validações"
- `tests/reservas.test.js`
- `public/app.js`: provavelmente **nada**. O `api()` já joga a mensagem do backend em `#mensagem` com a classe `erro`.

**Contrato de API sugerido** (os devs confirmam no contrato de arquivo):
- `POST /api/reservas`: corpo igual ao de hoje.
- Horário ocupado → `409` com `{ "erro": "<mensagem>" }` (o handler atual de `server.js` já usa esse formato).
- Ordem de validação (`backend.md`): campos obrigatórios → formato → regras entre campos → conflito. Uma reserva inválida devolve 400 mesmo se o horário também estiver ocupado.

**O que é "ocupada":** uma reserva nova conflita com uma existente da **mesma sala** quando os intervalos se sobrepõem,
ou seja, quando `novoInicio < existenteFim` e `novoFim > existenteInicio` (comparando strings `AAAA-MM-DDTHH:MM`, sem `new Date()`).
Pela fórmula, uma reserva que só encosta na outra não conflita (D1, confirmada pelo humano).

**Critérios de aceite**

- **A1. Sobreposição parcial é bloqueada.**
  Dado a Sala Guaíba reservada das 09:00 às 10:00 em 10/12/2026,
  quando alguém tenta reservar a Sala Guaíba das 09:30 às 10:30 em 10/12/2026,
  então a API responde 409.
- **A2. Reserva bloqueada não é gravada.**
  Dado o cenário de A1,
  quando a tentativa é recusada,
  então a lista de reservas continua com uma única reserva da Sala Guaíba em 10/12/2026.
- **A3. Mesmo horário exato é bloqueado.**
  Dado a Sala Guaíba reservada das 09:00 às 10:00 em 10/12/2026,
  quando alguém tenta reservar a Sala Guaíba das 09:00 às 10:00 em 10/12/2026,
  então a API responde 409.
- **A4. Horário dentro de uma reserva existente é bloqueado.**
  Dado a Sala Guaíba reservada das 09:00 às 12:00 em 10/12/2026,
  quando alguém tenta reservar a Sala Guaíba das 10:00 às 11:00 em 10/12/2026,
  então a API responde 409.
- **A5. Horário que engloba uma reserva existente é bloqueado.**
  Dado a Sala Guaíba reservada das 10:00 às 11:00 em 10/12/2026,
  quando alguém tenta reservar a Sala Guaíba das 09:00 às 12:00 em 10/12/2026,
  então a API responde 409.
- **A6. Reserva que começa quando a outra termina é aceita.** *(D1, confirmada)*
  Dado a Sala Guaíba reservada das 09:00 às 10:00 em 10/12/2026,
  quando alguém reserva a Sala Guaíba das 10:00 às 11:00 em 10/12/2026,
  então a API responde 201.
- **A7. Reserva que termina quando a outra começa é aceita.** *(D1, confirmada)*
  Dado a Sala Guaíba reservada das 10:00 às 11:00 em 10/12/2026,
  quando alguém reserva a Sala Guaíba das 09:00 às 10:00 em 10/12/2026,
  então a API responde 201.
- **A8. Outra sala no mesmo horário é aceita.**
  Dado a Sala Guaíba reservada das 09:00 às 10:00 em 10/12/2026,
  quando alguém reserva a Sala Sinos das 09:00 às 10:00 em 10/12/2026,
  então a API responde 201.
- **A9. A mesma sala em outro dia é aceita.**
  Dado a Sala Guaíba reservada das 09:00 às 10:00 em 10/12/2026,
  quando alguém reserva a Sala Guaíba das 09:00 às 10:00 em 11/12/2026,
  então a API responde 201.
- **A10. A mensagem de conflito diz qual horário e qual sala estão ocupados e onde procurar outro horário.** *(D3 e D4 fechadas)*
  Dado o cenário de A1,
  quando a tentativa é recusada,
  então a mensagem é `O horário das 09:00 às 10:00 em 10/12/2026 já está reservado em Sala Guaíba. Escolha outro horário livre na agenda do dia abaixo.`
  (texto da `ux`, ver `docs/decisoes.md`. Substitui o modelo de `backend.md` porque "A Sala..." sairia errado para "Aquário".)
- **A10b. Com mais de um conflito, a mensagem cita a reserva que começa primeiro.** *(D4, fechada)*
  Dado a Sala Guaíba reservada das 09:00 às 10:00 e das 11:00 às 12:00 em 10/12/2026,
  quando alguém tenta reservar a Sala Guaíba das 09:30 às 11:30 em 10/12/2026,
  então a mensagem cita o horário `das 09:00 às 10:00`.
- **A11. A tela mostra a mensagem de conflito.**
  Dado o cenário de A1 preenchido no formulário "Nova reserva",
  quando a pessoa clica em "Reservar",
  então a mensagem de A10 aparece abaixo do botão, no estilo de erro.
- **A12. O formulário mantém o que foi digitado depois do conflito.**
  Dado o cenário de A11,
  quando a mensagem de conflito aparece,
  então sala, título, responsável, data, início e fim continuam preenchidos, para a pessoa só trocar o horário.
  (Já é o comportamento atual em caso de erro. O critério existe para ninguém quebrar isso.)
- **A13. Uma reserva inválida mostra o erro de validação, não o de conflito.**
  Dado a Sala Guaíba reservada das 09:00 às 10:00 em 10/12/2026,
  quando alguém tenta reservar a Sala Guaíba com início 09:30 e fim 09:00 em 10/12/2026,
  então a API responde 400 com `O horário de fim deve ser depois do início.`

### Parte B: agenda do dia de uma sala (dono: `dev-b`)

**O que entrega:** uma consulta que devolve as reservas de uma sala em um dia e uma área na tela que mostra essa agenda,
para a pessoa ver os horários ocupados antes de reservar.

**Arquivos que provavelmente toca:**
- `src/services/reservas.service.js`: seção "Consultas" (nova função, ex.: `listarAgendaDaSala(salaId, data)`)
- `src/routes/api.routes.js`: nova rota
- `public/agenda.js` (novo, conforme `frontend.md`), `public/index.html`, `public/style.css`
- `public/app.js`: só se precisar recarregar a agenda depois de criar uma reserva (ver Pontos de contato)
- `tests/reservas.test.js` ou um novo `tests/agenda.test.js`

**Contrato de API sugerido:**
- `GET /api/salas/:id/agenda?data=AAAA-MM-DD`
- `200` → lista das reservas da sala naquele dia, ordenada pelo início: `[{ id, salaId, titulo, responsavel, inicio, fim }]` (mesmo formato de `GET /api/reservas`). Dia sem reservas → `[]`.
- `400` → `data` ausente ou fora do formato `AAAA-MM-DD`.
- `404` → sala não existe (reaproveitar `buscarSala`).

**Critérios de aceite**

- **B1. A agenda lista as reservas da sala no dia.**
  Dado a Sala Guaíba com reservas das 14:00 às 15:00 e das 09:00 às 10:00 em 10/12/2026,
  quando alguém consulta a agenda da Sala Guaíba em 10/12/2026,
  então a resposta traz as duas reservas.
- **B2. A agenda vem em ordem de horário.**
  Dado o cenário de B1,
  quando alguém consulta a agenda da Sala Guaíba em 10/12/2026,
  então a reserva das 09:00 vem antes da reserva das 14:00.
- **B3. Reservas de outras salas não aparecem.**
  Dado a Sala Sinos reservada das 09:00 às 10:00 em 10/12/2026,
  quando alguém consulta a agenda da Sala Guaíba em 10/12/2026,
  então a reserva da Sala Sinos não aparece.
- **B4. Reservas de outros dias não aparecem.**
  Dado a Sala Guaíba reservada das 09:00 às 10:00 em 11/12/2026,
  quando alguém consulta a agenda da Sala Guaíba em 10/12/2026,
  então essa reserva não aparece.
- **B5. Um dia sem reservas devolve a agenda vazia.**
  Dado a Sala Jacuí sem reservas em 10/12/2026,
  quando alguém consulta a agenda da Sala Jacuí em 10/12/2026,
  então a API responde 200 com uma lista vazia.
- **B6. A tela avisa quando a sala está livre o dia todo.**
  Dado o cenário de B5,
  quando a pessoa abre a agenda da Sala Jacuí em 10/12/2026 na tela,
  então aparece `Nenhuma reserva neste dia — a sala está livre o dia todo.` (texto da `ux`), e não uma tabela vazia.
- **B7. Uma sala que não existe recebe uma resposta de não encontrada.**
  Dado que não existe sala com id 99,
  quando alguém consulta a agenda da sala 99 em 10/12/2026,
  então a API responde 404 com `Sala 99 não encontrada.`
- **B8. A consulta exige uma data válida.**
  Dado a Sala Guaíba,
  quando alguém consulta a agenda sem informar a data, ou com a data `10/12/2026`,
  então a API responde 400 com uma mensagem que pede a data no formato AAAA-MM-DD.
- **B9. A tela mostra o horário, o título e o responsável de cada reserva.**
  Dado a Sala Guaíba reservada das 09:00 às 10:00 em 10/12/2026 para "Planning da sprint" (responsável "Ana"),
  quando a pessoa abre a agenda da Sala Guaíba em 10/12/2026,
  então aparece `09:00–10:00`, "Planning da sprint" e "Ana".
- **B10. A tela mostra texto digitado pelo usuário como texto, sem executar HTML.**
  Dado uma reserva com o título `<b>teste</b>`,
  quando ela aparece na agenda,
  então a tela mostra literalmente `<b>teste</b>` (via `escapar()`).
- **B11. Uma reserva nova aparece na agenda sem recarregar a página.**
  Dado a agenda da Sala Guaíba em 10/12/2026 aberta na tela,
  quando a pessoa cria uma reserva da Sala Guaíba em 10/12/2026 pelo formulário,
  então a nova reserva aparece na agenda.

**Tela (D5, decidida pela `ux`):** a agenda fica dentro de "Nova reserva", logo abaixo de `#mensagem`, e acompanha a sala e a data
escolhidas no formulário, sem controles próprios. Título: `<nome da sala> — DD/MM/AAAA` (ex.: `Sala Guaíba — 10/12/2026`).
Outros textos da `ux`:
- sem data escolhida: `Escolha uma data para ver os horários ocupados desta sala.`
- enquanto carrega: `Carregando agenda…`
- se a API falhar, em `#mensagem` com a classe `erro`: `Não foi possível carregar a agenda. Tente de novo em instantes.`

## 3. Pontos de contato entre as partes

| Ponto | Quem precisa | Observação |
|---|---|---|
| `src/services/reservas.service.js` | A e B | A mexe em "Criação e validações", B em "Consultas". Os dois mexem na linha do `module.exports` (B exporta a função nova). Usar EDITANDO/LIBERADO. |
| Função "reservas de uma sala num dia" | A e B | A checagem de conflito só precisa das reservas da mesma sala no mesmo dia, porque toda reserva começa e termina no mesmo dia. É o mesmo filtro da agenda. Sugestão: B escreve essa função em "Consultas" e A a reaproveita. Se A não quiser esperar, filtra direto e troca depois. Os devs decidem no contrato. |
| `tests/reservas.test.js` | A e B | Os dois podem acrescentar testes. Sugestão: B cria `tests/agenda.test.js` e evita disputar o arquivo. |
| `public/app.js` (submit do formulário) | B (e A, se precisar) | B11 exige recarregar a agenda depois de criar uma reserva. Esse gancho fica no handler de submit, que é de `app.js`. |
| `public/index.html` | B | A não deve precisar mexer. |
| `src/erros.js` | A | Só A. |

## 4. Dúvidas em aberto

| # | Dúvida | Situação |
|---|---|---|
| D1 | Uma reserva que termina às 10:00 conflita com outra da mesma sala que começa às 10:00? | **Fechada (humano):** não conflita. Ver A6 e A7. |
| D2 | A agenda mostra só os horários ocupados ou também calcula os horários livres? | **Fechada (humano):** só os ocupados, em ordem. Não existe horário de funcionamento definido. |
| D3 | A mensagem de conflito mostra quem reservou e o título da reunião existente? | **Fechada (humano):** mostra só a sala e o horário. Ver A10. |
| D4 | Se o horário pedido conflita com mais de uma reserva, o que a mensagem cita? | **Fechada (team-lead):** cita só a reserva que começa primeiro. Ver A10b. |
| D5 | Onde a agenda aparece na tela e com que data começa? | **Fechada (ux):** dentro de "Nova reserva", seguindo a sala e a data do formulário. Ver "Tela" na Parte B. |

Fora de escopo (o pedido não pede, nada muda): reservas em datas passadas (hoje são aceitas), editar ou cancelar reservas,
horário de funcionamento, reservas duplicadas que já estejam no banco (continuam lá e aparecem na agenda).
