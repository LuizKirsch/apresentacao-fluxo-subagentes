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

// Expediente usado para calcular os horários livres (decisão provisória da especificação, dúvida 1).
const INICIO_EXPEDIENTE = '08:00';
const FIM_EXPEDIENTE = '18:00';
const FORMATO_DATA = /^\d{4}-\d{2}-\d{2}$/;

// Confere se a data existe no calendário (2026-13-45 passa no formato, mas não existe).
function dataExiste(data) {
  const parsada = new Date(`${data}T00:00:00Z`);
  return !Number.isNaN(parsada.getTime()) && parsada.toISOString().slice(0, 10) === data;
}

function dataDeHoje() {
  const agora = new Date();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `${agora.getFullYear()}-${mes}-${dia}`;
}

// Faixas do expediente que não estão cobertas por nenhuma reserva (já ordenadas por início).
function calcularFaixasLivres(data, reservas) {
  const livres = [];
  let cursor = `${data}T${INICIO_EXPEDIENTE}`;
  const limite = `${data}T${FIM_EXPEDIENTE}`;
  for (const reserva of reservas) {
    if (reserva.inicio > cursor) livres.push({ inicio: cursor, fim: reserva.inicio < limite ? reserva.inicio : limite });
    if (reserva.fim > cursor) cursor = reserva.fim;
  }
  if (cursor < limite) livres.push({ inicio: cursor, fim: limite });
  return livres;
}

// Devolve a agenda da sala no dia (sem data = hoje): reservas ordenadas e faixas livres.
function listarAgendaDaSala(salaId, data) {
  const dia = data || dataDeHoje();
  if (!FORMATO_DATA.test(dia) || !dataExiste(dia)) throw new ErroValidacao('Informe a data no formato AAAA-MM-DD.');
  const sala = buscarSala(salaId); // lança 404 se a sala não existe
  const reservas = listarReservas()
    .filter((r) => r.salaId === sala.id && r.inicio.slice(0, 10) === dia)
    .map(({ id, titulo, responsavel, inicio, fim }) => ({ id, titulo, responsavel, inicio, fim }));
  return { salaId: sala.id, data: dia, reservas, livres: calcularFaixasLivres(dia, reservas) };
}

// ─────────────────────────────────────────────
// Criação e validações
// ─────────────────────────────────────────────

// Valida os campos básicos de uma nova reserva.
// Conflito com outras reservas é checado em validarConflito.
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

// Recusa a reserva se a sala já está ocupada no horário.
// Regra: ver docs/especificacao.md, Parte A — fim = início não conflita.
function validarConflito({ sala, inicio, fim }, reservas) {
  const ocupada = reservas
    .filter((r) => r.salaId === sala.id && inicio < r.fim && fim > r.inicio)
    .sort((a, b) => a.inicio.localeCompare(b.inicio))[0];
  if (!ocupada) return;
  throw new ErroConflito(
    `A sala ${sala.nome.replace(/^Sala /, '')} já está reservada das ${ocupada.inicio.slice(11)} às ${ocupada.fim.slice(11)}. Escolha outro horário ou outra sala.`
  );
}

// Cria uma reserva e devolve o registro salvo.
function criarReserva(dados) {
  validarDadosBasicos(dados);
  const sala = buscarSala(dados.salaId); // lança 404 se a sala não existe

  const db = store.ler();
  validarConflito({ sala, inicio: dados.inicio, fim: dados.fim }, db.reservas);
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

module.exports = { criarReserva, listarAgendaDaSala, listarReservas };
