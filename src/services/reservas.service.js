// reservas.service.js
// Regras de negócio das reservas.
//
// ATENÇÃO (para a demo): este é o arquivo que a funcionalidade nova vai disputar.
// - Uma parte do time vai adicionar a validação de conflito de horário (seção "Criação e validações").
// - Outra parte vai adicionar a consulta de agenda do dia por sala (seção "Consultas").
// Hoje o sistema NÃO impede duas reservas no mesmo horário — esse é o "bug" que o pedido resolve.

const store = require('../store');
const { ErroConflito, ErroValidacao } = require('../erros');
const { buscarSala } = require('./salas.service');

// Formato aceito para início/fim: "AAAA-MM-DDTHH:MM" (horário local, sem fuso).
const FORMATO_DATA_HORA = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

// ─────────────────────────────────────────────
// Consultas
// ─────────────────────────────────────────────

// Lista todas as reservas, ordenadas pelo horário de início.
function listarReservas() {
  return store
    .ler()
    .reservas.slice()
    .sort((a, b) => a.inicio.localeCompare(b.inicio));
}

// Lista as reservas de uma sala num dia ("AAAA-MM-DD"), ordenadas pelo início. Usada pela agenda e pelo conflito.
// Basta olhar o dia do início porque toda reserva começa e termina no mesmo dia.
function listarReservasDaSalaNoDia(salaId, data) {
  return listarReservas().filter(
    (reserva) => reserva.salaId === Number(salaId) && reserva.inicio.slice(0, 10) === data
  );
}

// Entrega a agenda do dia de uma sala; lança 400 se a data for inválida e 404 se a sala não existir.
// Regra: ver docs/especificacao.md, Parte B, critérios 7 e 8.
function consultarAgendaDoDia(salaId, data) {
  // Reaproveita o formato de data e hora completando um horário qualquer, para não duplicar regex.
  if (!FORMATO_DATA_HORA.test(`${data}T00:00`)) {
    throw new ErroValidacao('Informe a data no formato AAAA-MM-DD.');
  }
  buscarSala(salaId);
  return listarReservasDaSalaNoDia(salaId, data);
}

// ─────────────────────────────────────────────
// Criação e validações
// ─────────────────────────────────────────────

// Valida os campos básicos de uma nova reserva (sem olhar outras reservas).
function validarDadosBasicos({ salaId, titulo, responsavel, inicio, fim }) {
  if (!salaId) throw new ErroValidacao('Informe a sala.');
  if (!titulo || !titulo.trim()) throw new ErroValidacao('Informe o título da reunião.');
  if (!responsavel || !responsavel.trim()) throw new ErroValidacao('Informe o responsável.');

  if (!FORMATO_DATA_HORA.test(inicio || '') || !FORMATO_DATA_HORA.test(fim || '')) {
    throw new ErroValidacao('Início e fim devem estar no formato AAAA-MM-DDTHH:MM.');
  }
  if (inicio.slice(0, 10) !== fim.slice(0, 10)) {
    throw new ErroValidacao('A reserva deve começar e terminar no mesmo dia.');
  }
  if (fim <= inicio) {
    throw new ErroValidacao('O horário de fim deve ser depois do início.');
  }
}

// Lança 409 se a sala já tiver reserva que se sobrepõe ao horário pedido.
// Regra: ver docs/especificacao.md, Parte A. Encostar (fim = início) não conflita (D1);
// com mais de um conflito, cita o que começa primeiro (D4), por isso a lista vem ordenada.
function validarConflito({ inicio, fim }, sala) {
  const conflito = listarReservasDaSalaNoDia(sala.id, inicio.slice(0, 10)).find(
    (existente) => inicio < existente.fim && fim > existente.inicio
  );
  if (!conflito) return;

  const data = conflito.inicio.slice(0, 10).split('-').reverse().join('/');
  throw new ErroConflito(
    `O horário das ${conflito.inicio.slice(11)} às ${conflito.fim.slice(11)} em ${data} ` +
      `já está reservado em ${sala.nome}. Escolha outro horário livre na agenda do dia abaixo.`
  );
}

// Cria uma reserva e devolve o registro salvo.
function criarReserva(dados) {
  validarDadosBasicos(dados);
  const sala = buscarSala(dados.salaId); // lança 404 se a sala não existe
  validarConflito(dados, sala);

  const db = store.ler();
  const proximoId = db.reservas.reduce((max, r) => Math.max(max, r.id), 0) + 1;

  const reserva = {
    id: proximoId,
    salaId: sala.id,
    titulo: dados.titulo.trim(),
    responsavel: dados.responsavel.trim(),
    inicio: dados.inicio,
    fim: dados.fim
  };

  db.reservas.push(reserva);
  store.salvar(db);
  return reserva;
}

module.exports = { consultarAgendaDoDia, criarReserva, listarReservas, listarReservasDaSalaNoDia };
