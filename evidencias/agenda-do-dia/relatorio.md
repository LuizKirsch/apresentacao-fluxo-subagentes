# Evidências — Parte B (agenda do dia)
ANTES: main @ f51c2d8 (porta 3002) · DEPOIS: feat/agenda-e-conflito @ 13d5242 (porta 3003; a 3001 ficou com código antigo)
Sem vídeo (só prints). Massa: db:seed (reservas em 04/12/2026).

| Passo | Antes | Depois | Resultado |
|---|---|---|---|
| Abrir a tela sem escolher data | ![](antes/b1-tela-inicial.png) | ![](depois/b1-tela-inicial.png) | ok: antes não havia agenda; agora mostra a agenda de hoje (03/12), "Livre o dia todo." |
| Escolher 04/12/2026 | (não existia) | ![](depois/b2-agenda.png) | ok: Guaíba com 3 reservas em ordem (título e responsável), livres 08–09, 11–15, 16:30–18, em verde x vermelho |

Critérios: B1 ✅ · B2 ✅ · B3 ✅
API: sala 99 e `abc` → 404; data `04-12-2026` → 400; sem data → hoje. npm test 18/18.

Pendências (não bloqueiam):
1. Data inexistente com formato válido (`?data=2026-13-45`) devolve 200 com agenda vazia; deveria ser 400.
2. Cartões da agenda saem em ordem alfabética (Aquário primeiro), diferente da lista de salas no topo.
3. Janela 08:00–18:00 é provisória (dúvida 1 da spec).
