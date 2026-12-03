# Registro de decisões

Uma linha por decisão. Formato: `- [quem] decisão — motivo`

- [ux] Mensagem de conflito: "A sala {nome} já está reservada das {HH:MM} às {HH:MM}. Escolha outro horário ou outra sala." — diz ao usuário o que fazer, não só o erro (princípio do produto).
- [ux] Em erro, o formulário não é limpo — quem reserva não redigita tudo em 30 segundos.
- [ux] Texto final do 409: "A sala {nome} já está reservada das {HH:MM} às {HH:MM}. Escolha outro horário ou outra sala." — dá duas saídas, e a especificação (Parte A) passa a usar este texto.
- [ux] Agenda mostra blocos "Ocupado" e "Livre" misturados em ordem cronológica, na mesma lista — o usuário lê o dia de uma vez, sem cruzar duas listas.
- [ux] Agenda do dia em cartões por sala, blocos ocupados em ordem cronológica, "Livre o dia todo." quando vazia — escolher horário livre olhando a agenda, sem clique extra nesta versão.

- [analista] PROVISÓRIA (team-lead; humano confirma no resumo final): janela da agenda 08:00-18:00 — expediente típico, valor em constante.
- [analista] PROVISÓRIA (team-lead): reserva no passado continua permitida — fora do pedido.
- [analista] PROVISÓRIA (team-lead): mensagem de conflito cita só a primeira reserva conflitante — simplicidade.
- [analista] Horários encostando (fim = início) não conflitam — decisão do team-lead; reuniões seguidas na mesma sala são normais.
- [devops] ANTES roda na porta 3002 (decisão do team-lead): a 3000 é ocupada por um serviço do WSL que responde "Hello World!" em localhost. Node 24 fica como está (.nvmrc pede 22); vira nota no PR.

