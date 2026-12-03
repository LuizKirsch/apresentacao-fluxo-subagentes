# Evidências — Parte A (bloquear reserva em horário ocupado)

- Data: 2026-12-03 · QA: qa
- ANTES: main @ e10ff19 (`.worktrees/antes`, porta 3002) · DEPOIS: feat/conflito-e-agenda @ 739ffba (pasta principal, porta 3001)
- A porta do ANTES é 3002, e não 3000, porque `localhost:3000` nesta máquina é capturada pelo WSL (ver `docs/decisoes.md`).
- Vídeos: [antes](antes/video.webm) · [depois](depois/video.webm)
- Massa: banco zerado e Sala Guaíba reservada em 10/12/2026 das 09:00 às 10:00 ("Daily", Ana). Roteiro: [roteiro.md](roteiro.md)

| # | Passo | Antes | Depois | Resultado |
|---|---|---|---|---|
| 1 | Abrir a página | ![](antes/01-inicio.png) | ![](depois/01-inicio.png) | ✅ igual, com a agenda nova no depois |
| 2 | Preencher Guaíba, 10/12, 09:30–10:30 | ![](antes/02-formulario-preenchido.png) | ![](depois/02-formulario-preenchido.png) | ✅ igual |
| 3 | Reservar | ![](antes/03-resultado.png) | ![](depois/03-resultado.png) | ✅ antes aceitava ("Reserva criada!"); agora bloqueia com a mensagem de A10, em vermelho |
| 4 | Formulário depois do erro | ![](antes/04-formulario-mantido.png) | ![](depois/04-formulario-mantido.png) | ✅ depois mantém os seis campos (A12) |
| 5 | Lista de reservas | ![](antes/05-lista.png) | ![](depois/05-lista.png) | ✅ antes com duas reservas sobrepostas; depois só a original (A2) |
| 6 | Guaíba 10:00–11:00 (encostada) | ![](antes/06-encostada-aceita.png) | ![](depois/06-encostada-aceita.png) | ✅ aceita nos dois (A6) |
| 7 | Sinos 09:00–10:00 (outra sala) | ![](antes/07-outra-sala-aceita.png) | ![](depois/07-outra-sala-aceita.png) | ✅ aceita nos dois (A8) |

## Critérios de aceite
- [x] A1 — sobreposição parcial → 409 (`tests/conflito.test.js`, tela no passo 3)
- [x] A2 — recusada não é gravada (teste e passo 5)
- [x] A3 — mesmo horário exato → 409 (teste)
- [x] A4 — dentro de outra → 409 (teste)
- [x] A5 — engloba outra → 409 (teste; QA: engloba duas, em `tests/parte-a.qa.test.js`)
- [x] A6 — encostada depois → 201 (teste e passo 6; QA: encaixada entre duas)
- [x] A7 — encostada antes → 201 (teste)
- [x] A8 — outra sala → 201 (teste e passo 7)
- [x] A9 — outro dia → 201 (teste)
- [x] A10 — texto da ux (teste e passo 3; QA: "em Aquário")
- [x] A10b — vários conflitos citam o primeiro (teste; QA: pedido engolindo duas reservas)
- [x] A11 — mensagem abaixo do botão, com a classe `erro` (passo 3, conferida por `browser_evaluate`)
- [x] A12 — formulário mantido (passo 4, os seis campos conferidos por `browser_evaluate`)
- [x] A13 — validação antes do conflito (teste; QA: título em branco → 400; sala 99 → 404)

## Testes de QA
`tests/parte-a.qa.test.js` (6 testes). `npm test`: 42 de 42 passando.

## Revisão de padrões (`git diff main`)
Nenhum `PENDENTE` nem `console.log` novo. A regra está no service, a rota só repassa e o erro 409 usa `ErroConflito`.

## Problemas encontrados
Nenhum bloqueante. Observação de interface enviada à `ux`: depois de "Reserva criada!", o formulário volta para a primeira sala e fica sem data, mas a agenda continua mostrando a sala e a data anteriores (`depois/07-outra-sala-aceita.png`: o formulário está em "Sala Guaíba" e a agenda em "Sala Sinos — 10/12/2026").
