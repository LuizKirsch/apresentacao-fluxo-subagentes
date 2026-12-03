# Evidências — Parte A (conflito de horário)
ANTES: main @ 63dd484 (porta 3002) · DEPOIS: feat/reserva-sem-conflito-agenda @ 887cf55 (texto final "...ou outra sala.") (instância QA na 3003, banco temporário)

| Passo | Antes | Depois | Resultado |
|---|---|---|---|
| Preencher Guaíba 04/12 09:30–10:30 | ![](../antes/a1-formulario.png) | ![](depois/a1-formulario.png) | igual |
| Clicar Reservar | ![](../antes/a2-resultado.png) | ![](depois/a2-resultado.png) | antes: "Reserva criada!"; agora: erro "A Sala Guaíba já está reservada das 09:00 às 10:00. Escolha outro horário.", formulário mantido |

Critérios: A1 OK · A2 OK · A3 OK (API manual + tests/conflito.test.js + tests/conflito.qa.test.js)
Bordas verificadas: contém, contido, encosta antes/depois, outro dia, outra sala; 409 não grava.
Observação (não bloqueia): texto diverge do sugerido pela UX ("sala"/"ou outra sala"); a spec manda o texto atual.
Problemas: nenhum.
Reteste 1 (887cf55): mensagem agora termina em 'ou outra sala.'; testes 19/19; sem outras mudanças.
