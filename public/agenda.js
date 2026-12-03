// agenda.js
// Agenda do dia da sala escolhida no formulário "Nova reserva" (Parte B de docs/especificacao.md).
// Roda depois do app.js e reaproveita dele escapar(), api(), elSelectSala, elMensagem e salas.

const elAgenda = document.getElementById('agenda-do-dia');
const elDataDaReserva = document.querySelector('input[name="data"]');

const TEXTO_SEM_DATA = 'Escolha uma data para ver os horários ocupados desta sala.';

// Mostra só um aviso dentro do bloco da agenda.
function renderizarAvisoDaAgenda(texto) {
  elAgenda.innerHTML = `<p class="vazio">${escapar(texto)}</p>`;
}

// Desenha título e lista de horários ocupados; dia sem reservas vira aviso (critério B6).
function renderizarAgenda(nomeDaSala, data, reservas) {
  const dataNaTela = data.split('-').reverse().join('/');
  const titulo = `<h3>${escapar(nomeDaSala)} — ${dataNaTela}</h3>`;
  if (reservas.length === 0) {
    elAgenda.innerHTML = `${titulo}<p class="vazio">Nenhuma reserva neste dia — a sala está livre o dia todo.</p>`;
    return;
  }
  const itens = reservas
    .map(
      (r) => `
      <li class="horario-ocupado">
        <strong>${r.inicio.slice(11)}–${r.fim.slice(11)}</strong> ${escapar(r.titulo)} · ${escapar(r.responsavel)}
      </li>`
    )
    .join('');
  elAgenda.innerHTML = `${titulo}<ul class="agenda-lista">${itens}</ul>`;
}

// Recarrega a agenda da sala e da data escolhidas no formulário. Chamada também pelo submit do app.js.
async function carregarAgenda() {
  // Lê os campos já, antes de qualquer await: o submit limpa o formulário logo depois de chamar esta função.
  const salaId = elSelectSala.value;
  const data = elDataDaReserva.value;
  if (!salaId || !data) {
    renderizarAvisoDaAgenda(TEXTO_SEM_DATA);
    return;
  }
  renderizarAvisoDaAgenda('Carregando agenda…');
  try {
    const reservas = await api(`/api/salas/${salaId}/agenda?data=${data}`);
    const sala = salas.find((s) => s.id === Number(salaId)) || { nome: `#${salaId}` };
    renderizarAgenda(sala.nome, data, reservas);
  } catch {
    elMensagem.textContent = 'Não foi possível carregar a agenda. Tente de novo em instantes.';
    elMensagem.className = 'erro';
    renderizarAvisoDaAgenda(TEXTO_SEM_DATA);
  }
}

elSelectSala.addEventListener('change', carregarAgenda);
elDataDaReserva.addEventListener('change', carregarAgenda);
renderizarAvisoDaAgenda(TEXTO_SEM_DATA);
