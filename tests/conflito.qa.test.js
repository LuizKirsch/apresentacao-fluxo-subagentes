// conflito.qa.test.js
// Casos de borda da Parte A escritos pelo QA.

const { test, beforeEach, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('os');
const path = require('path');

process.env.DB_PATH = path.join(os.tmpdir(), `conflito-qa-${process.pid}.json`);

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
    body: JSON.stringify({ salaId, titulo: 'QA', responsavel: 'QA', inicio, fim }),
  });
}

async function contarReservas() {
  const resposta = await fetch(`${base}/reservas`);
  return (await resposta.json()).length;
}

test('A1: reserva que contém a existente é recusada com 409 e nada é gravado', async () => {
  await reservar(1, '2030-01-10T09:00', '2030-01-10T10:00');
  const resposta = await reservar(1, '2030-01-10T08:00', '2030-01-10T12:00');
  assert.equal(resposta.status, 409);
  assert.match((await resposta.json()).erro, /Sala Guaíba já está reservada das 09:00 às 10:00/);
  assert.equal(await contarReservas(), 1);
});

test('A1: reserva dentro da existente é recusada com 409', async () => {
  await reservar(1, '2030-01-10T09:00', '2030-01-10T10:00');
  const resposta = await reservar(1, '2030-01-10T09:15', '2030-01-10T09:45');
  assert.equal(resposta.status, 409);
});

test('A2: reserva terminando quando a existente começa é criada (201)', async () => {
  await reservar(1, '2030-01-10T09:00', '2030-01-10T10:00');
  const resposta = await reservar(1, '2030-01-10T08:00', '2030-01-10T09:00');
  assert.equal(resposta.status, 201);
});

test('A3: mesmo horário em outro dia é criado (201)', async () => {
  await reservar(1, '2030-01-10T09:00', '2030-01-10T10:00');
  const resposta = await reservar(1, '2030-01-11T09:00', '2030-01-11T10:00');
  assert.equal(resposta.status, 201);
});
