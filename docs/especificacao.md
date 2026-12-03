# Especificação — conflito de horário e agenda do dia

## 1. Objetivo
Impedir duas reservas da mesma sala em horários que se sobrepõem (A) e deixar ver a agenda do dia de cada sala para escolher um horário livre (B).

## 2. Partes

### Parte A — Bloqueio de conflito (backend)
Entrega: `criarReserva` recusa horário ocupado com erro 409.
Arquivos: `src/erros.js` (nova `ErroConflito`, status 409), `src/services/reservas.service.js` (seção "Criação e validações"), `tests/`. O front (`public/`) só exibe a mensagem já devolvida.
- **A1** Dado a Sala Guaíba reservada de 09:00 às 10:00 em 10/12, quando crio reserva na Guaíba de 09:30 às 10:30 no mesmo dia, então recebo 409 com "A Sala Guaíba já está reservada das 09:00 às 10:00. Escolha outro horário ou outra sala." e nada é gravado.
- **A2** Dado a mesma reserva de 09:00 às 10:00, quando crio outra na Guaíba de 10:00 às 11:00, então a reserva é criada (201).
- **A3** Dado a Guaíba reservada de 09:00 às 10:00, quando crio reserva em outra sala no mesmo horário, então é criada (201).

### Parte B — Agenda do dia por sala (endpoint + tela)
Entrega: `GET /api/salas/:id/agenda?data=AAAA-MM-DD` e tela com a agenda da sala escolhida.
Arquivos: `src/services/reservas.service.js` (seção "Consultas"), `src/routes/api.routes.js`, `public/*`, `tests/`.
- **B1** Dado a Guaíba com reservas às 14:00–15:00 e 09:00–10:00 em 10/12, quando consulto a agenda de 10/12, então 200 com as reservas só dessa sala e dia, ordenadas por início.
- **B2** Dado uma sala sem reservas no dia, quando consulto a agenda, então 200 com lista vazia, e a tela mostra "Sala livre o dia todo".
- **B3** Dado `data` ausente ou fora do formato, ou sala inexistente, quando consulto, então 400 (data) ou 404 (sala) com mensagem em português.

## 3. Pontos de contato
- `src/services/reservas.service.js`: A mexe em "Criação e validações", B em "Consultas" (seções distintas, mas mesmo arquivo: combinar `EDITANDO`).
- `src/erros.js` (A) e `api.routes.js` (B) — um dono cada.
- Mensagem de conflito usa o nome da sala (`buscarSala`) e os horários `HH:MM` (`slice(11, 16)`).
- Tela: formulário de reserva e agenda na mesma página `public/`; A não deve precisar mudar o front.

## 4. Dúvidas — RESOLVIDAS pelo team-lead
Todas as 6 recomendações abaixo foram aprovadas. Sobreposição é estrita (fim = início não conflita). Ver `docs/decisoes.md`.

1. **Mais de um conflito**: mensagem cita só o primeiro (por início) ou todos? Recomendo o primeiro: mensagem curta, usuário reconsulta a agenda.
2. **Reserva no passado** (hoje é 03/12/2026): permitir ou bloquear? Hoje é permitido e o pedido não menciona. Recomendo não mudar (fora do escopo); registrar como pendência.
3. **Agenda sem `data`**: erro 400 ou assume hoje? Recomendo 400 (explícito, sem fuso).
4. **Tela da agenda**: mostra só reservas ocupadas ou também faixas livres? Recomendo só reservas ocupadas em ordem (mínimo que cumpre "escolher horário livre"); faixas livres dependem de definir expediente (não definido em nenhum doc).
5. **Reservas já conflitantes no banco** (dados antigos): ignorar? Recomendo ignorar; só vale para novas.
6. **Agenda exibe título e responsável?** Recomendo sim (já são dados públicos na lista de reservas).
