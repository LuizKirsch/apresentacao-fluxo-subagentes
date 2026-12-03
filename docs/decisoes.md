# Registro de decisões

Uma linha por decisão. Formato: `- [quem] decisão — motivo`
- [ux] Erro de conflito aparece em `#mensagem` (classe `erro`) e não limpa o formulário — a pessoa troca só horário ou sala, sem redigitar o resto.
- [ux] Agenda do dia é uma seção própria entre "Salas" e "Nova reserva", com seletor de sala e data — a pessoa vê os horários ocupados antes de preencher.
- [ux] Estados da agenda: carregando, vazio, erro e com dados, com textos fixos em `public/app.js` — a pessoa sempre sabe o que está acontecendo.
- [analista] Mensagem de conflito cita só o primeiro conflito (por início) — decisão do team-lead; mensagem curta.
- [analista] Reserva no passado continua permitida — decisão do team-lead; fora do escopo do pedido.
- [analista] Agenda sem `data` (ou formato inválido) devolve 400 — decisão do team-lead; explícito, sem fuso.
- [analista] Agenda mostra só reservas, sem faixas livres — decisão do team-lead; expediente não definido.
- [analista] Reservas antigas já conflitantes são ignoradas; a regra vale só para novas — decisão do team-lead.
- [analista] Agenda exibe título e responsável — decisão do team-lead; já são públicos na lista.
- [analista] Sobreposição estrita: fim 10:00 e início 10:00 não conflitam — decisão do team-lead; permite reuniões em sequência.
- [analista] Mensagem de conflito termina em "Escolha outro horário ou outra sala." — decisão do team-lead, texto da ux; aponta as duas saídas.
- [ux] Ajustes de 360px (`.linha` em uma coluna e tabela rolável) são necessários — `frontend.md` exige 360px.

