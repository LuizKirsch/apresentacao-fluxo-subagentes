// agenda.test.js
// Testes da Parte B: agenda do dia por sala.

const { test, beforeEach, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('os');
const path = require('path');

process.env.DB_PATH = path.join(os.tmpdir(), `agenda-teste-${process.pid}.json`);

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

// Grava reservas direto no banco para não depender da regra de conflito (Parte A).
function gravarReservas(reservas) {
  const db = store.ler();
  db.reservas = reservas.map((r, i) => ({ id: i + 1, titulo: 'Reunião', responsavel: 'Ana', ...r }));
  store.salvar(db);
}

test('[Parte B, critério 1] dado reservas de dias e salas diferentes quando consulto a agenda então vêm só as da sala e dia, por início', async () => {
  gravarReservas([
    { salaId: 1, inicio: '2026-12-10T14:00', fim: '2026-12-10T15:00' },
    { salaId: 1, inicio: '2026-12-10T09:00', fim: '2026-12-10T10:00' },
    { salaId: 1, inicio: '2026-12-11T09:00', fim: '2026-12-11T10:00' },
    { salaId: 2, inicio: '2026-12-10T09:00', fim: '2026-12-10T10:00' }
  ]);
  const resposta = await fetch(`${base}/salas/1/agenda?data=2026-12-10`);
  const agenda = await resposta.json();
  assert.equal(resposta.status, 200);
  assert.deepEqual(agenda.map((r) => r.inicio), ['2026-12-10T09:00', '2026-12-10T14:00']);
});

test('[Parte B, critério 2] dado sala sem reservas no dia quando consulto a agenda então 200 com lista vazia', async () => {
  const resposta = await fetch(`${base}/salas/1/agenda?data=2026-12-10`);
  assert.equal(resposta.status, 200);
  assert.deepEqual(await resposta.json(), []);
});

test('[Parte B, critério 3] dado data ausente quando consulto a agenda então 400', async () => {
  const resposta = await fetch(`${base}/salas/1/agenda`);
  assert.equal(resposta.status, 400);
  assert.match((await resposta.json()).erro, /data/i);
});

test('[Parte B, critério 3] dado data fora do formato quando consulto a agenda então 400', async () => {
  const resposta = await fetch(`${base}/salas/1/agenda?data=10/12/2026`);
  assert.equal(resposta.status, 400);
});

test('[Parte B, critério 3] dado sala inexistente quando consulto a agenda então 404', async () => {
  const resposta = await fetch(`${base}/salas/999/agenda?data=2026-12-10`);
  assert.equal(resposta.status, 404);
});
