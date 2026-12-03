// parte-b.qa.test.js
// QA da Parte B: casos de borda que os testes do dev não cobrem. Ver docs/especificacao.md, Parte B.

const { test, beforeEach, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('os');
const path = require('path');

// O banco precisa apontar para o arquivo temporário ANTES de carregar o app.
process.env.DB_PATH = path.join(os.tmpdir(), `parte-b-qa-${process.pid}.json`);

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

// Grava reservas direto no banco: a agenda não deve depender da validação de conflito da Parte A.
function gravarReservas(reservas) {
  const db = store.ler();
  db.reservas = reservas.map((reserva, indice) => ({ id: indice + 1, titulo: 'Reunião', responsavel: 'Ana', ...reserva }));
  store.salvar(db);
}

function consultarAgenda(salaId, data) {
  const consulta = data === undefined ? '' : `?data=${encodeURIComponent(data)}`;
  return fetch(`${base}/salas/${salaId}/agenda${consulta}`);
}


test('[Parte B, critério 8] dado a Sala Guaíba quando a data vem sem zero à esquerda (2026-12-1) então 400', async () => {
  const resposta = await consultarAgenda(1, '2026-12-1');
  assert.equal(resposta.status, 400);
  assert.equal((await resposta.json()).erro, 'Informe a data no formato AAAA-MM-DD.');
});

test('[Parte B, critério 8] dado a Sala Guaíba quando a data vem com hora (2026-12-10T09:00) então 400', async () => {
  const resposta = await consultarAgenda(1, '2026-12-10T09:00');
  assert.equal(resposta.status, 400);
  assert.equal((await resposta.json()).erro, 'Informe a data no formato AAAA-MM-DD.');
});

test('[Parte B, critério 8] dado a Sala Guaíba quando a data vem vazia (?data=) então 400', async () => {
  const resposta = await consultarAgenda(1, '');
  assert.equal(resposta.status, 400);
  assert.equal((await resposta.json()).erro, 'Informe a data no formato AAAA-MM-DD.');
});

test('[Parte B, critério 8] dado data repetida na URL (?data=a&data=b) então 400 e não erro 500', async () => {
  const resposta = await fetch(`${base}/salas/1/agenda?data=2026-12-10&data=2026-12-11`);
  assert.equal(resposta.status, 400);
  assert.equal((await resposta.json()).erro, 'Informe a data no formato AAAA-MM-DD.');
});

test('[Parte B, critério 7] dado id de sala que não é número quando consultar então 404', async () => {
  const resposta = await consultarAgenda('abc', '2026-12-10');
  assert.equal(resposta.status, 404);
  assert.equal((await resposta.json()).erro, 'Sala abc não encontrada.');
});

test('[Parte B, critério 3] dado reservas na mesma data em salas diferentes então cada agenda traz só a sua', async () => {
  gravarReservas([
    { salaId: 1, inicio: '2026-12-10T09:00', fim: '2026-12-10T10:00' },
    { salaId: 3, inicio: '2026-12-10T09:00', fim: '2026-12-10T10:00' }
  ]);
  const agendaDoAquario = await (await consultarAgenda(4, '2026-12-10')).json();
  const agendaDoJacui = await (await consultarAgenda(3, '2026-12-10')).json();
  assert.deepEqual(agendaDoAquario, []);
  assert.deepEqual(agendaDoJacui.map((reserva) => reserva.salaId), [3]);
});

test('[Parte B, critério 10] dado título com HTML quando consultar então a API devolve o texto sem alterar', async () => {
  gravarReservas([{ salaId: 1, titulo: '<b>teste</b>', inicio: '2026-12-10T09:00', fim: '2026-12-10T10:00' }]);
  const agenda = await (await consultarAgenda(1, '2026-12-10')).json();
  assert.equal(agenda[0].titulo, '<b>teste</b>');
});
