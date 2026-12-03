# Especificação — conflito de horário e agenda do dia

## 1. Objetivo
Impedir reserva de sala já ocupada no horário e deixar ver a agenda do dia de cada sala para escolher um horário livre.

## 2. Partes

### Parte A — Bloquear conflito (backend)
Entrega: `criarReserva` recusa horário que se sobrepõe a reserva da mesma sala; erro 409 com mensagem que diz o que fazer.
Arquivos: `src/services/reservas.service.js` (seção "Criação e validações"), `src/erros.js` (novo `ErroConflito`, status 409), `tests/`; front: exibir a mensagem do 409 no formulário (`public/`).
Contrato: `POST /api/reservas` → `409 { erro: "A sala Guaíba já está reservada das 09:00 às 10:00. Escolha outro horário ou outra sala." }` (texto final do ux) (formato do corpo de erro: seguir o existente em `server.js`).
Regra decidida: sobreposição = `novoInicio < fimExistente && novoFim > inicioExistente`; fim = início **não** conflita. Só compara reservas da **mesma sala** e do mesmo dia.
- **A1** Dado a Sala Guaíba reservada 09:00–10:00 em 10/12, Quando crio reserva na Guaíba 09:30–10:30 em 10/12, Então recebo 409 com a mensagem citando a sala e o horário ocupado.
- **A2** Dado a Sala Guaíba reservada 09:00–10:00 em 10/12, Quando crio reserva na Guaíba 10:00–11:00 em 10/12, Então a reserva é criada (201).
- **A3** Dado a Sala Guaíba reservada 09:00–10:00 em 10/12, Quando crio reserva em outra sala 09:00–10:00 em 10/12, Então a reserva é criada (201).

### Parte B — Agenda do dia por sala (backend + tela)
Entrega: endpoint de agenda e tela com reservas e faixas livres/ocupadas; dia padrão = hoje.
Arquivos: `src/services/reservas.service.js` (seção "Consultas": `listarAgendaDaSala`), `src/routes/api.routes.js`, `public/*`, `tests/`.
Contrato: `GET /api/salas/:id/agenda?data=AAAA-MM-DD` (sem `data` = hoje) → `200 { salaId, data, reservas: [{id,titulo,responsavel,inicio,fim}] ordenadas por início, livres: [{inicio,fim}] }`; sala inexistente 404; data em formato inválido 400.
- **B1** Dado a Sala Guaíba com reservas 09:00–10:00 e 14:00–15:00 em 10/12, Quando peço a agenda da Guaíba em 10/12, Então vejo as 2 reservas em ordem de horário com título e responsável.
- **B2** Dado a mesma agenda, Quando vejo o dia, Então os horários livres aparecem distintos dos ocupados (livre: 10:00–14:00, entre outros).
- Tela (ux): lista única por sala em ordem cronológica, "Ocupado 09:00–10:00 · título · responsável" e "Livre 10:00–14:00"; dia sem reservas: "Livre o dia todo."; campo "Data da agenda" em DD/MM/AAAA.
- **B3** Dado que abro a tela sem escolher data, Quando ela carrega, Então mostra a agenda de hoje.

## 3. Pontos de contato
- `src/services/reservas.service.js`: A mexe em "Criação", B em "Consultas" — arquivo compartilhado, usar EDITANDO/LIBERADO.
- Função de sobreposição/lista de reservas da sala no dia: B pode reaproveitar o filtro "mesma sala + mesmo dia" de A (quem escrever primeiro expõe; combinar no contrato).
- `public/` (formulário e tela): A mostra o erro 409, B adiciona a agenda — combinar quem toca `app.js`/`index.html`.
- `src/erros.js`: só A.

## 4. Dúvidas em aberto (nada no pedido/contexto responde)
**Decididas provisoriamente pelo team-lead (humano confirma no fim):** 1) janela 08:00-18:00; 2) passado permitido; 5) mensagem cita só a primeira reserva conflitante (numeração abaixo: itens 1, 2 e 5). Itens 3 e 4 seguem as recomendações.

1. **Janela do dia para "horários livres"**: 00:00–24:00 ou expediente (ex.: 08:00–18:00)? Recomendo 08:00–18:00 configurável em constante; mas é valor de negócio, escalar. Padrão provisório: 08:00–18:00.
2. **Reserva no passado** (data/hora anterior a agora): permitir ou bloquear? Recomendo não mexer agora (fora do pedido) e manter permitido.
3. **Reserva idêntica de mesmo responsável/título**: tratar como conflito normal? Recomendo sim (sem exceção).
4. **Agenda de data passada ou sem reservas**: mostrar dia inteiro livre? Recomendo sim.
5. **Conflito com mais de uma reserva**: mensagem cita só a primeira (por horário)? Recomendo sim, por simplicidade.
