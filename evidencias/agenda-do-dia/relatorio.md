# Evidências — Parte B (agenda do dia)
ANTES: main @ 63dd484 · DEPOIS: feat/reserva-sem-conflito-agenda @ b84ba61 (instância QA na 3003, banco temporário; a 3006 do devops estava com código antigo e devolvia 500)

| Passo | Antes | Depois | Resultado |
|---|---|---|---|
| Ver agenda da Guaíba em 04/12 | ![](../antes/b1-agenda.png) | ![](depois/b1-agenda.png) | antes: sem agenda; agora: 09:00–10:00, 10:00–11:00, 15:00–16:30 em ordem |
| Dia sem reservas (05/12) | - | ![](depois/b2-vazio.png) | "Nenhuma reserva neste dia — a sala está livre o dia todo." |
| Título com HTML | - | ![](depois/b3-xss.png) | aparece como texto, sem executar |
| 360px | - | ![](depois/b4-360px.png) | ver observação 1 |

Critérios: B1 OK · B2 OK · B3 OK (API: sem data/formato errado 400; sala 99 ou "abc" 404; mensagens em português). Limpar a data mostra "Escolha uma data para ver a agenda."
Observações (não bloqueiam, viram pendência no PR):
1. 360px: a página ainda rola na horizontal (scrollWidth 607 com dados de teste; 422 já na main). Causa: `.grade-salas`/cards de sala, já existia antes.
2. `?data=2026-13-45` devolve 200 com lista vazia (formato ok, data inexistente). Spec só exige formato.
Problemas: nenhum.
Reteste 1 (0578175): em 360px o scrollWidth da página caiu de 607 para 360 (sem rolagem horizontal da página, mesmo com título longo); só a tabela de reservas rola dentro do próprio contêiner, como a UX definiu. Print: depois/b5-360px-corrigido.png. Observação 1 resolvida.
