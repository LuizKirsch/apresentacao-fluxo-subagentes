// agenda.test.js
// Testes da Parte B: agenda do dia por sala (GET /api/salas/:id/agenda).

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

// Grava reservas direto no store: o teste de agenda não depende da regra de conflito.
function gravarReservas(reservas) {
  const db = store.ler();
  db.reservas = reservas.map((r, i) => ({ id: i + 1, salaId: 1, responsavel: 'Ana', ...r }));
  store.salvar(db);
}

const DIA = '2026-12-10';

function agendaDa(salaId, query = '') {
  return fetch(`${base}/salas/${salaId}/agenda${query}`);
}

test('[Parte B, critério 1] dado 2 reservas na Guaíba quando peço a agenda então vêm em ordem com título e responsável', async () => {
  gravarReservas([
    { titulo: 'Retro', inicio: `${DIA}T14:00`, fim: `${DIA}T15:00` },
    { titulo: 'Planning', inicio: `${DIA}T09:00`, fim: `${DIA}T10:00` }
  ]);
  const resposta = await agendaDa(1, `?data=${DIA}`);
  const agenda = await resposta.json();
  assert.equal(resposta.status, 200);
  assert.deepEqual(agenda.reservas.map((r) => r.titulo), ['Planning', 'Retro']);
  assert.equal(agenda.reservas[0].responsavel, 'Ana');
});

test('[Parte B, critério 1] agenda só traz reservas da sala e do dia pedidos', async () => {
  gravarReservas([
    { titulo: 'Outra sala', salaId: 2, inicio: `${DIA}T09:00`, fim: `${DIA}T10:00` },
    { titulo: 'Outro dia', inicio: '2026-12-11T09:00', fim: '2026-12-11T10:00' }
  ]);
  const agenda = await (await agendaDa(1, `?data=${DIA}`)).json();
  assert.deepEqual(agenda.reservas, []);
});

test('[Parte B, critério 2] dado reservas 09-10 e 14-15 então livres incluem 10:00-14:00', async () => {
  gravarReservas([
    { titulo: 'A', inicio: `${DIA}T09:00`, fim: `${DIA}T10:00` },
    { titulo: 'B', inicio: `${DIA}T14:00`, fim: `${DIA}T15:00` }
  ]);
  const agenda = await (await agendaDa(1, `?data=${DIA}`)).json();
  assert.deepEqual(agenda.livres, [
    { inicio: `${DIA}T08:00`, fim: `${DIA}T09:00` },
    { inicio: `${DIA}T10:00`, fim: `${DIA}T14:00` },
    { inicio: `${DIA}T15:00`, fim: `${DIA}T18:00` }
  ]);
});

test('[Parte B, critério 2] dia sem reservas fica livre no expediente inteiro', async () => {
  const agenda = await (await agendaDa(1, `?data=${DIA}`)).json();
  assert.deepEqual(agenda.livres, [{ inicio: `${DIA}T08:00`, fim: `${DIA}T18:00` }]);
});

test('[Parte B, critério 3] sem data a agenda é a de hoje', async () => {
  const agenda = await (await agendaDa(1)).json();
  const agora = new Date();
  const hoje = [
    agora.getFullYear(),
    String(agora.getMonth() + 1).padStart(2, '0'),
    String(agora.getDate()).padStart(2, '0')
  ].join('-');
  assert.equal(agenda.data, hoje);
});

test('[Parte B] sala inexistente devolve 404', async () => {
  assert.equal((await agendaDa(99, `?data=${DIA}`)).status, 404);
});

test('[Parte B] data em formato inválido devolve 400', async () => {
  assert.equal((await agendaDa(1, '?data=10/12/2026')).status, 400);
});

test('[Parte B] data inexistente no calendário devolve 400', async () => {
  const resposta = await agendaDa(1, '?data=2026-13-45');
  assert.equal(resposta.status, 400);
  assert.match((await resposta.json()).erro, /AAAA-MM-DD/);
});
