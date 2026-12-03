// agenda.js
// Agenda do dia por sala: um cartão por sala com blocos ocupados e faixas livres.
// Arquivo próprio para não disputar app.js; usa escapar() e api() de app.js (carregado antes).

const elDataAgenda = document.getElementById('data-agenda');
const elAgenda = document.getElementById('agenda');
const elMensagemAgenda = document.getElementById('mensagem-agenda');
const elTituloAgenda = document.getElementById('titulo-agenda');

function hojeLocal() {
  const agora = new Date();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `${agora.getFullYear()}-${mes}-${dia}`;
}

function faixa(item) {
  return `${item.inicio.slice(11)}–${item.fim.slice(11)}`;
}

function linhaDaFaixa(item, ocupada) {
  if (!ocupada) return `<li class="horario-livre">Livre ${faixa(item)}</li>`;
  return `<li class="horario-ocupado">Ocupado ${faixa(item)} · ${escapar(item.titulo)} · ${escapar(item.responsavel)}</li>`;
}

// Mistura ocupados e livres em ordem cronológica.
function cartaoDaSala(sala, agenda) {
  const linhas = agenda.reservas.length
    ? [
        ...agenda.reservas.map((r) => ({ item: r, ocupada: true })),
        ...agenda.livres.map((l) => ({ item: l, ocupada: false }))
      ]
        .sort((a, b) => a.item.inicio.localeCompare(b.item.inicio))
        .map(({ item, ocupada }) => linhaDaFaixa(item, ocupada))
        .join('')
    : '<li class="horario-livre">Livre o dia todo.</li>';
  return `<article class="sala"><h3>${escapar(sala.nome)}</h3><ul class="faixas">${linhas}</ul></article>`;
}

async function carregarAgenda() {
  const data = elDataAgenda.value || hojeLocal();
  elDataAgenda.value = data;
  elTituloAgenda.textContent = `Agenda de ${data.split('-').reverse().join('/')}`;
  elMensagemAgenda.textContent = '';
  elAgenda.innerHTML = '<p class="vazio">Carregando agenda...</p>';
  try {
    const salasLista = (await api('/api/salas')).sort((a, b) => a.nome.localeCompare(b.nome));
    const agendas = await Promise.all(
      salasLista.map(async (s) => api(`/api/salas/${s.id}/agenda?data=${data}`))
    );
    elAgenda.innerHTML = salasLista.map((s, i) => cartaoDaSala(s, agendas[i])).join('');
  } catch (erro) {
    elAgenda.innerHTML = '';
    elMensagemAgenda.textContent = 'Não foi possível carregar a agenda. Tente de novo em instantes.';
  }
}

elDataAgenda.addEventListener('change', carregarAgenda);
// Recarrega depois de uma reserva nova (app.js dispara este evento no formulário).
document.getElementById('form-reserva').addEventListener('submit', () => setTimeout(carregarAgenda, 500));
carregarAgenda();
