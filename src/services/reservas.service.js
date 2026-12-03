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
const FORMATO_DATA = /^\d{4}-\d{2}-\d{2}$/;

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

// Lista as reservas de uma sala num dia (AAAA-MM-DD), por horário de início.
// Regra: ver docs/especificacao.md, Parte B, critérios 1 a 3.
function listarAgendaDaSala({ salaId, data }) {
  if (!FORMATO_DATA.test(data || '')) {
    throw new ErroValidacao('Informe a data no formato AAAA-MM-DD.');
  }
  const sala = buscarSala(salaId); // lança 404 se a sala não existe
  return listarReservas().filter((r) => r.salaId === sala.id && r.inicio.startsWith(data));
}

// ─────────────────────────────────────────────
// Criação e validações
// ─────────────────────────────────────────────

// Valida os campos básicos de uma nova reserva.
// Não verifica conflito com outras reservas (ainda).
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

// Recusa a reserva se outra da mesma sala se sobrepõe ao horário pedido.
// Regra: ver docs/especificacao.md, Parte A, critérios 1 a 3 (encostar fim com início não conflita).
function validarConflito({ sala, inicio, fim, reservas }) {
  const ocupada = reservas
    .filter((r) => r.salaId === sala.id && r.inicio < fim && r.fim > inicio)
    .sort((a, b) => a.inicio.localeCompare(b.inicio))[0];
  if (!ocupada) return;
  throw new ErroConflito(
    `A ${sala.nome} já está reservada das ${ocupada.inicio.slice(11, 16)} às ${ocupada.fim.slice(11, 16)}. Escolha outro horário ou outra sala.`
  );
}

// Cria uma reserva e devolve o registro salvo.
function criarReserva(dados) {
  validarDadosBasicos(dados);
  const sala = buscarSala(dados.salaId); // lança 404 se a sala não existe

  const db = store.ler();
  validarConflito({ sala, inicio: dados.inicio, fim: dados.fim, reservas: db.reservas });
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
