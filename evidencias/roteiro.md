# Roteiro
Massa: `npm run db:seed` (Sala Guaíba com reservas; usar a data da reserva do seed)

## Parte A — conflito-horario
1. Reservar a Sala Guaíba em horário que sobrepõe reserva existente (ex.: 09:30–10:30) → print `a1-reserva-conflitante`
2. Clicar em Reservar e ver o resultado (depois: mensagem de conflito; antes: aceita) → print `a2-resultado`
3. Reservar encostando (início = fim da existente) → print `a3-encostando`

## Parte B — agenda-do-dia
4. Abrir a tela (sem escolher data) → print `b1-tela-inicial`
5. Escolher Sala Guaíba e a data da reserva do seed → print `b2-agenda` (antes: não existe agenda)
