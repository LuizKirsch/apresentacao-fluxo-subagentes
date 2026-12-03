# Evidências — Parte A (conflito de horário)
ANTES: main @ f51c2d8 (porta 3002) · DEPOIS: feat/agenda-e-conflito @ 13d5242 (porta 3003). Sem vídeo (só prints).

| Passo | Antes | Depois | Resultado |
|---|---|---|---|
| Guaíba 09:30–10:30 em 04/12 (preenchido) | ![](antes/a1-reserva-conflitante.png) | ![](depois/a1-reserva-conflitante.png) | ok |
| Clicar em Reservar | ![](antes/a2-resultado.png) | ![](depois/a2-resultado.png) | ok: antes "Reserva criada!" (dupla); agora "A sala Guaíba já está reservada das 09:00 às 10:00. Escolha outro horário ou outra sala." |
| Guaíba 11:00–12:00 (encosta no fim da Refinamento) | ![](antes/a3-encostando.png) | ![](depois/a3-encostando.png) | ok: criada nos dois |

Critérios: A1 ✅ · A2 ✅ · A3 ✅ (A3 também no npm test). npm test 18/18.
