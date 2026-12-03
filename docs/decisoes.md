# Registro de decisões

Uma linha por decisão. Formato: `- [quem] decisão — motivo`

- [ux] Mensagem de conflito: "O horário das HH:MM às HH:MM em DD/MM/AAAA já está reservado em <nome da sala>. Escolha outro horário livre na agenda do dia abaixo." — diz o que fazer; a frase fica correta para qualquer nome de sala ("Sala Guaíba", "Aquário"), sugestão do dev-a.
- [ux] Título da agenda: "<nome da sala> — DD/MM/AAAA" — o nome no seed já inclui "Sala", então "Agenda da sala X" duplicaria a palavra.
- [ux] Agenda do dia fica dentro de "Nova reserva", abaixo de #mensagem, e segue a sala e a data do próprio formulário — sem controles novos, para manter a reserva em menos de 30 s.
- [ux] Horário ocupado usa var(--destaque), não var(--erro) — é informação, não erro.
- [ux] Em erro, o formulário não é limpo — a pessoa só ajusta o horário e reenvia.

- [humano, via team-lead] D1: reservas que encostam (fim 10:00, início 10:00) não conflitam — permite reuniões em sequência.
- [humano, via team-lead] D2: a agenda do dia mostra só os horários ocupados, em ordem — não há expediente definido; simples acima de tudo.
- [humano, via team-lead] D3: a mensagem de conflito cita só a sala e o horário, sem responsável nem título — a agenda já mostra quem reservou.

- [analista] Especificação: D1, D2 e D3 incorporadas (A6, A7, A10 e Parte B) — confirmadas pelo humano via team-lead.
- [analista] A10 adota o texto da ux em vez do modelo do backend.md — o modelo quebrava com "Aquário" e não dizia onde olhar.
- [analista] D5 fechada pela ux: a agenda fica dentro de "Nova reserva" e segue a sala e a data do formulário — pergunta de interface, dona é a ux.
- [team-lead] D4: com vários conflitos, a mensagem cita só a primeira reserva por ordem de início — segue a D3 do humano (mensagem curta, só sala e horário); a agenda do dia mostra o resto.
- [analista] D4 incorporada à especificação como critério A10b — decisão do team-lead acima.
- [devops] "Antes" (main) roda na porta 3002, não na 3000: localhost:3000 nesta máquina é capturada por outro serviço (VM/WSL), que responde 404 no lugar do app.
- [team-lead] Pendência nº 4 da ux (agenda desalinhada do formulário após "Reserva criada!") fica fora deste PR — não gera reserva errada e exigiria nova rodada de QA; vai como pendência no PR.
