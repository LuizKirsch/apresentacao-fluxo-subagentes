// agenda.test.js
// Testes da agenda do dia de uma sala (Parte B de docs/especificacao.md).

const { test, beforeEach, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('os');
const path = require('path');

// O banco precisa apontar para o arquivo temporário ANTES de carregar o app.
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

test('[Parte B, critério 1] dado a Sala Guaíba com duas reservas no dia, quando consulto a agenda, então vêm as duas', async () => {
  gravarReservas([
    { salaId: 1, inicio: '2026-12-10T14:00', fim: '2026-12-10T15:00' },
    { salaId: 1, inicio: '2026-12-10T09:00', fim: '2026-12-10T10:00' }
  ]);
  const resposta = await consultarAgenda(1, '2026-12-10');
  const agenda = await resposta.json();
  assert.equal(resposta.status, 200);
  assert.equal(agenda.length, 2);
});

test('[Parte B, critério 2] dado reservas às 14:00 e às 09:00, quando consulto a agenda, então a das 09:00 vem primeiro', async () => {
  gravarReservas([
    { salaId: 1, inicio: '2026-12-10T14:00', fim: '2026-12-10T15:00' },
    { salaId: 1, inicio: '2026-12-10T09:00', fim: '2026-12-10T10:00' }
  ]);
  const agenda = await (await consultarAgenda(1, '2026-12-10')).json();
  assert.deepEqual(agenda.map((reserva) => reserva.inicio), ['2026-12-10T09:00', '2026-12-10T14:00']);
});

test('[Parte B, critério 3] dado a Sala Sinos reservada, quando consulto a agenda da Sala Guaíba, então ela não aparece', async () => {
  gravarReservas([{ salaId: 2, inicio: '2026-12-10T09:00', fim: '2026-12-10T10:00' }]);
  const agenda = await (await consultarAgenda(1, '2026-12-10')).json();
  assert.deepEqual(agenda, []);
});

test('[Parte B, critério 4] dado a Sala Guaíba reservada em 11/12, quando consulto 10/12, então a reserva não aparece', async () => {
  gravarReservas([{ salaId: 1, inicio: '2026-12-11T09:00', fim: '2026-12-11T10:00' }]);
  const agenda = await (await consultarAgenda(1, '2026-12-10')).json();
  assert.deepEqual(agenda, []);
});

test('[Parte B, critério 5] dado a Sala Jacuí sem reservas, quando consulto a agenda, então recebo 200 com lista vazia', async () => {
  const resposta = await consultarAgenda(3, '2026-12-10');
  assert.equal(resposta.status, 200);
  assert.deepEqual(await resposta.json(), []);
});

test('[Parte B, critério 7] dado que a sala 99 não existe, quando consulto a agenda dela, então recebo 404', async () => {
  const resposta = await consultarAgenda(99, '2026-12-10');
  assert.equal(resposta.status, 404);
  assert.equal((await resposta.json()).erro, 'Sala 99 não encontrada.');
});

test('[Parte B, critério 8] dado a Sala Guaíba, quando consulto sem data, então recebo 400 pedindo AAAA-MM-DD', async () => {
  const resposta = await consultarAgenda(1);
  assert.equal(resposta.status, 400);
  assert.match((await resposta.json()).erro, /AAAA-MM-DD/);
});

test('[Parte B, critério 8] dado a Sala Guaíba, quando consulto com data 10/12/2026, então recebo 400 pedindo AAAA-MM-DD', async () => {
  const resposta = await consultarAgenda(1, '10/12/2026');
  assert.equal(resposta.status, 400);
  assert.match((await resposta.json()).erro, /AAAA-MM-DD/);
});

test('[Parte B, critério 9] dado uma reserva, quando consulto a agenda, então vêm horário, título e responsável', async () => {
  gravarReservas([
    { salaId: 1, titulo: 'Planning da sprint', responsavel: 'Ana', inicio: '2026-12-10T09:00', fim: '2026-12-10T10:00' }
  ]);
  const [reserva] = await (await consultarAgenda(1, '2026-12-10')).json();
  assert.deepEqual(reserva, {
    id: 1,
    salaId: 1,
    titulo: 'Planning da sprint',
    responsavel: 'Ana',
    inicio: '2026-12-10T09:00',
    fim: '2026-12-10T10:00'
  });
});

test('[Parte B, critério 11] dado a agenda da Sala Guaíba, quando crio uma reserva nela, então a agenda passa a trazê-la', async () => {
  await fetch(`${base}/reservas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      salaId: 1,
      titulo: 'Planning',
      responsavel: 'Luiz',
      inicio: '2026-12-10T09:00',
      fim: '2026-12-10T10:00'
    })
  });
  const agenda = await (await consultarAgenda(1, '2026-12-10')).json();
  assert.equal(agenda.length, 1);
  assert.equal(agenda[0].titulo, 'Planning');
});
