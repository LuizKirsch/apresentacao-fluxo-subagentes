// parte-a.qa.test.js
// QA da Parte A: casos de borda que os testes do dev não cobrem. Ver docs/especificacao.md, Parte A.

const { test, beforeEach, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('os');
const path = require('path');

// O banco precisa apontar para o arquivo temporário ANTES de carregar o app.
process.env.DB_PATH = path.join(os.tmpdir(), `parte-a-qa-${process.pid}.json`);

const app = require('../src/server');
const store = require('../src/store');

let servidor;
let base;

before(async () => {
  servidor = app.listen(0);
  await new Promise((resolve) => servidor.once('listening', resolve));
  base = `http://127.0.0.1:${servidor.address().port}/api`;
});

after(() => servidor.close());

beforeEach(() => store.resetar());

// Atalho para criar reserva via POST na Sala Guaíba em 10/12/2026, com horário e sobrescritas.
function reservar({ inicio, fim, salaId = 1, data = '2026-12-10', ...resto }) {
  return fetch(`${base}/reservas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      salaId,
      titulo: 'Planning',
      responsavel: 'Ana',
      inicio: `${data}T${inicio}`,
      fim: `${data}T${fim}`,
      ...resto
    })
  });
}

test('[Parte A, critério 6 e 7] dado Guaíba 09:00–10:00 e 11:00–12:00 quando reservar 10:00–11:00 entre as duas então 201', async () => {
  await reservar({ inicio: '09:00', fim: '10:00' });
  await reservar({ inicio: '11:00', fim: '12:00' });
  const resposta = await reservar({ inicio: '10:00', fim: '11:00' });
  assert.equal(resposta.status, 201);
  assert.equal((await resposta.json()).inicio, '2026-12-10T10:00');
});

test('[Parte A, critério 10b] dado duas reservas engolidas por um pedido 08:00–13:00 então 409 citando a primeira', async () => {
  await reservar({ inicio: '11:00', fim: '12:00' });
  await reservar({ inicio: '09:00', fim: '10:00' });
  const resposta = await reservar({ inicio: '08:00', fim: '13:00' });
  assert.equal(resposta.status, 409);
  assert.match((await resposta.json()).erro, /das 09:00 às 10:00 em 10\/12\/2026/);
});

test('[Parte A, critério 1] dado salaId enviado como texto "1" quando conflitar então 409 igual ao número', async () => {
  await reservar({ inicio: '09:00', fim: '10:00' });
  const resposta = await reservar({ salaId: '1', inicio: '09:30', fim: '10:30' });
  assert.equal(resposta.status, 409);
  assert.match((await resposta.json()).erro, /Sala Guaíba/);
});

test('[Parte A, critério 10] dado o Aquário ocupado quando conflitar então a mensagem cita "em Aquário"', async () => {
  await reservar({ salaId: 4, inicio: '09:00', fim: '10:00' });
  const resposta = await reservar({ salaId: 4, inicio: '09:59', fim: '10:30' });
  assert.equal(resposta.status, 409);
  assert.match((await resposta.json()).erro, /já está reservado em Aquário\./);
});

test('[Parte A, critério 13] dado horário ocupado quando faltar o título então 400 de validação, não 409', async () => {
  await reservar({ inicio: '09:00', fim: '10:00' });
  const resposta = await reservar({ inicio: '09:00', fim: '10:00', titulo: '   ' });
  assert.equal(resposta.status, 400);
  assert.equal((await resposta.json()).erro, 'Informe o título da reunião.');
});

test('[Parte A] dado sala inexistente quando reservar então 404, não 409', async () => {
  const resposta = await reservar({ salaId: 99, inicio: '09:00', fim: '10:00' });
  assert.equal(resposta.status, 404);
  assert.equal((await resposta.json()).erro, 'Sala 99 não encontrada.');
});
