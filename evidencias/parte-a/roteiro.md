# Roteiro — Parte A (conflito de horário)

Massa: `npm run db:reset` e, pela API, Sala Guaíba (id 1) reservada em 10/12/2026 das 09:00 às 10:00
("Daily", responsável "Ana"). Mesma massa no ANTES (porta 3002) e no DEPOIS (porta 3001).

1. Abrir a página inicial → `01-inicio` (lista mostra a reserva existente)
2. Preencher Sala Guaíba, "Conflito QA", "QA", 10/12/2026, 09:30–10:30 → `02-formulario-preenchido`
3. Clicar em Reservar → `03-resultado` (A1, A10, A11: antes aceita; depois mostra a mensagem de conflito)
4. Conferir que o formulário continua preenchido → `04-formulario-mantido` (A12)
5. Rolar até a lista de reservas → `05-lista` (A2: depois continua com uma só reserva da Guaíba em 10/12)
6. Trocar o horário para 10:00–11:00 e Reservar → `06-encostada-aceita` (A6)
7. Preencher Sala Sinos, 10/12/2026, 09:00–10:00 e Reservar → `07-outra-sala-aceita` (A8)
