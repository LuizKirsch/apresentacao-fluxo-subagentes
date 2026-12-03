// conflito.test.js
// Parte A: bloquear reserva em horário ocupado. Critérios em docs/especificacao.md, Parte A.

const { test, beforeEach, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('os');
const path = require('path');

// O banco precisa apontar para o arquivo temporário ANTES de carregar o app.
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

// Cria a reserva que já existe no cenário e confirma que ela entrou.
async function criarReservaExistente(dados) {
  const resposta = await reservar(dados);
  assert.equal(resposta.status, 201);
}

const MENSAGEM_A1 =
  'O horário das 09:00 às 10:00 em 10/12/2026 já está reservado em Sala Guaíba. ' +
  'Escolha outro horário livre na agenda do dia abaixo.';

test('[Parte A, critério 1] dado Guaíba 09:00–10:00 quando reservar 09:30–10:30 então 409', async () => {
  await criarReservaExistente({ inicio: '09:00', fim: '10:00' });
  const resposta = await reservar({ inicio: '09:30', fim: '10:30' });
  assert.equal(resposta.status, 409);
});

test('[Parte A, critério 1] dado Guaíba 09:00–10:00 quando reservar 08:30–09:30 então 409', async () => {
  await criarReservaExistente({ inicio: '09:00', fim: '10:00' });
  const resposta = await reservar({ inicio: '08:30', fim: '09:30' });
  assert.equal(resposta.status, 409);
});

test('[Parte A, critério 2] dado conflito recusado quando listar reservas então só existe a original', async () => {
  await criarReservaExistente({ inicio: '09:00', fim: '10:00' });
  await reservar({ inicio: '09:30', fim: '10:30' });
  const lista = await (await fetch(`${base}/reservas`)).json();
  assert.equal(lista.length, 1);
  assert.equal(lista[0].inicio, '2026-12-10T09:00');
});

test('[Parte A, critério 3] dado Guaíba 09:00–10:00 quando reservar o mesmo horário então 409', async () => {
  await criarReservaExistente({ inicio: '09:00', fim: '10:00' });
  const resposta = await reservar({ inicio: '09:00', fim: '10:00' });
  assert.equal(resposta.status, 409);
});

test('[Parte A, critério 4] dado Guaíba 09:00–12:00 quando reservar 10:00–11:00 então 409', async () => {
  await criarReservaExistente({ inicio: '09:00', fim: '12:00' });
  const resposta = await reservar({ inicio: '10:00', fim: '11:00' });
  assert.equal(resposta.status, 409);
});

test('[Parte A, critério 5] dado Guaíba 10:00–11:00 quando reservar 09:00–12:00 então 409', async () => {
  await criarReservaExistente({ inicio: '10:00', fim: '11:00' });
  const resposta = await reservar({ inicio: '09:00', fim: '12:00' });
  assert.equal(resposta.status, 409);
});

test('[Parte A, critério 6] dado Guaíba 09:00–10:00 quando reservar 10:00–11:00 então 201', async () => {
  await criarReservaExistente({ inicio: '09:00', fim: '10:00' });
  const resposta = await reservar({ inicio: '10:00', fim: '11:00' });
  assert.equal(resposta.status, 201);
});

test('[Parte A, critério 7] dado Guaíba 10:00–11:00 quando reservar 09:00–10:00 então 201', async () => {
  await criarReservaExistente({ inicio: '10:00', fim: '11:00' });
  const resposta = await reservar({ inicio: '09:00', fim: '10:00' });
  assert.equal(resposta.status, 201);
});

test('[Parte A, critério 8] dado Guaíba 09:00–10:00 quando reservar Sinos no mesmo horário então 201', async () => {
  await criarReservaExistente({ inicio: '09:00', fim: '10:00' });
  const resposta = await reservar({ inicio: '09:00', fim: '10:00', salaId: 2 });
  assert.equal(resposta.status, 201);
});

test('[Parte A, critério 9] dado Guaíba 09:00–10:00 em 10/12 quando reservar o mesmo horário em 11/12 então 201', async () => {
  await criarReservaExistente({ inicio: '09:00', fim: '10:00' });
  const resposta = await reservar({ inicio: '09:00', fim: '10:00', data: '2026-12-11' });
  assert.equal(resposta.status, 201);
});

test('[Parte A, critério 10] dado o conflito de A1 quando recusar então a mensagem cita sala, horário ocupado e o que fazer', async () => {
  await criarReservaExistente({ inicio: '09:00', fim: '10:00' });
  const corpo = await (await reservar({ inicio: '09:30', fim: '10:30' })).json();
  assert.equal(corpo.erro, MENSAGEM_A1);
});

test('[Parte A, critério 10b] dado Guaíba 09:00–10:00 e 11:00–12:00 quando reservar 09:30–11:30 então a mensagem cita a que começa primeiro', async () => {
  // Cria a mais tarde primeiro: a mensagem não pode depender da ordem de gravação.
  await criarReservaExistente({ inicio: '11:00', fim: '12:00' });
  await criarReservaExistente({ inicio: '09:00', fim: '10:00' });
  const corpo = await (await reservar({ inicio: '09:30', fim: '11:30' })).json();
  assert.equal(corpo.erro, MENSAGEM_A1);
});

test('[Parte A, critério 13] dado horário ocupado quando fim vem antes do início então 400 de validação', async () => {
  await criarReservaExistente({ inicio: '09:00', fim: '10:00' });
  const resposta = await reservar({ inicio: '09:30', fim: '09:00' });
  const corpo = await resposta.json();
  assert.equal(resposta.status, 400);
  assert.equal(corpo.erro, 'O horário de fim deve ser depois do início.');
});
