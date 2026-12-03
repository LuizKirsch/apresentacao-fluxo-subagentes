// conflito.test.js
// Parte A: bloqueio de reserva em horário já ocupado.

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

function reservar(dados) {
  return fetch(`${base}/reservas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados)
  });
}

function reservaEm({ salaId = 1, inicio, fim }) {
  return { salaId, titulo: 'Reunião', responsavel: 'Ana', inicio: `2026-12-10T${inicio}`, fim: `2026-12-10T${fim}` };
}

test('[Parte A, critério 1] dado sala ocupada 09:00-10:00 quando reservo 09:30-10:30 então 409 citando sala e horário', async () => {
  await reservar(reservaEm({ inicio: '09:00', fim: '10:00' }));
  const resposta = await reservar(reservaEm({ inicio: '09:30', fim: '10:30' }));
  assert.equal(resposta.status, 409);
  assert.equal(
    (await resposta.json()).erro,
    'A sala Guaíba já está reservada das 09:00 às 10:00. Escolha outro horário ou outra sala.'
  );
});

test('[Parte A, critério 2] dado sala ocupada 09:00-10:00 quando reservo 10:00-11:00 então cria (201)', async () => {
  await reservar(reservaEm({ inicio: '09:00', fim: '10:00' }));
  const resposta = await reservar(reservaEm({ inicio: '10:00', fim: '11:00' }));
  assert.equal(resposta.status, 201);
});

test('[Parte A, critério 3] dado sala ocupada 09:00-10:00 quando reservo outra sala no mesmo horário então cria (201)', async () => {
  await reservar(reservaEm({ inicio: '09:00', fim: '10:00' }));
  const resposta = await reservar(reservaEm({ salaId: 2, inicio: '09:00', fim: '10:00' }));
  assert.equal(resposta.status, 201);
});

test('[Parte A, critério 1] dado reserva 09:00-10:00 quando reservo 08:00-09:00 então cria (encosta antes)', async () => {
  await reservar(reservaEm({ inicio: '09:00', fim: '10:00' }));
  const resposta = await reservar(reservaEm({ inicio: '08:00', fim: '09:00' }));
  assert.equal(resposta.status, 201);
});

test('[Parte A, critério 1] dado reserva 09:00-10:00 quando reservo 08:00-11:00 (engloba) então 409', async () => {
  await reservar(reservaEm({ inicio: '09:00', fim: '10:00' }));
  const resposta = await reservar(reservaEm({ inicio: '08:00', fim: '11:00' }));
  assert.equal(resposta.status, 409);
});
