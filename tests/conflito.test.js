// conflito.test.js
// Testes da Parte A: bloqueio de reserva em horário ocupado.

const { test, beforeEach, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('os');
const path = require('path');

process.env.DB_PATH = path.join(os.tmpdir(), `conflito-teste-${process.pid}.json`);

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

function reservar(salaId, inicio, fim) {
  return fetch(`${base}/reservas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ salaId, titulo: 'Reunião', responsavel: 'Ana', inicio, fim })
  });
}

test('[Parte A, critério 1] dado sala ocupada quando horário se sobrepõe então 409 e nada é gravado', async () => {
  await reservar(1, '2026-12-10T09:00', '2026-12-10T10:00');
  const resposta = await reservar(1, '2026-12-10T09:30', '2026-12-10T10:30');
  assert.equal(resposta.status, 409);
  assert.equal(
    (await resposta.json()).erro,
    'A Sala Guaíba já está reservada das 09:00 às 10:00. Escolha outro horário ou outra sala.'
  );
  assert.equal(store.ler().reservas.length, 1);
});

test('[Parte A, critério 1] dado reserva de 09:00 às 10:00 quando nova está dentro dela então 409', async () => {
  await reservar(1, '2026-12-10T09:00', '2026-12-10T10:00');
  assert.equal((await reservar(1, '2026-12-10T09:15', '2026-12-10T09:45')).status, 409);
});

test('[Parte A, critério 2] dado reserva até 10:00 quando nova começa às 10:00 então 201', async () => {
  await reservar(1, '2026-12-10T09:00', '2026-12-10T10:00');
  assert.equal((await reservar(1, '2026-12-10T10:00', '2026-12-10T11:00')).status, 201);
});

test('[Parte A, critério 3] dado sala ocupada quando reservo outra sala no mesmo horário então 201', async () => {
  await reservar(1, '2026-12-10T09:00', '2026-12-10T10:00');
  assert.equal((await reservar(2, '2026-12-10T09:00', '2026-12-10T10:00')).status, 201);
});
