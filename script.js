// variaveis globais usadas no dashboard
let listaEntregas = [];
let entregasFiltradas = [];
let graficoRegiao = null;
let graficoTransportadora = null;
let graficoStatus = null;

// verifica se a entrega esta atrasada
function estaAtrasada(entrega) {
  return entrega.dias_reais > entrega.prazo_dias;
}

// calcula quantos dias de atraso teve
function calcularDiasAtraso(entrega) {
  if (estaAtrasada(entrega)) {
    return entrega.dias_reais - entrega.prazo_dias;
  }
  return 0;
}

// carrega o arquivo json
async function carregarDados() {
  try {
    const resposta = await fetch('dados.json');
    listaEntregas = await resposta.json();
    entregasFiltradas = [...listaEntregas];
    montarFiltros();
    atualizarDashboard();
  } catch (erro) {
    console.log('Erro ao carregar dados:', erro);
    alert('Não foi possível carregar os dados. Abra o projeto com Live Server ou servidor local.');
  }
}

// preenche os selects de filtro
function montarFiltros() {
  const selectRegiao = document.getElementById('filtro-regiao');
  const selectTransportadora = document.getElementById('filtro-transportadora');

  const regioes = [];
  const transportadoras = [];

  listaEntregas.forEach(function (entrega) {
    if (regioes.indexOf(entrega.regiao) === -1) {
      regioes.push(entrega.regiao);
    }
    if (transportadoras.indexOf(entrega.transportadora) === -1) {
      transportadoras.push(entrega.transportadora);
    }
  });

  regioes.sort();
  transportadoras.sort();

  regioes.forEach(function (regiao) {
    const opcao = document.createElement('option');
    opcao.value = regiao;
    opcao.textContent = regiao;
    selectRegiao.appendChild(opcao);
  });

  transportadoras.forEach(function (nome) {
    const opcao = document.createElement('option');
    opcao.value = nome;
    opcao.textContent = nome;
    selectTransportadora.appendChild(opcao);
  });
}

// aplica os filtros selecionados
function aplicarFiltros() {
  const regiaoEscolhida = document.getElementById('filtro-regiao').value;
  const transportadoraEscolhida = document.getElementById('filtro-transportadora').value;
  const statusEscolhido = document.getElementById('filtro-status').value;

  entregasFiltradas = listaEntregas.filter(function (entrega) {
    let passaRegiao = regiaoEscolhida === 'todas' || entrega.regiao === regiaoEscolhida;
    let passaTransportadora = transportadoraEscolhida === 'todas' || entrega.transportadora === transportadoraEscolhida;
    let passaStatus = true;

    if (statusEscolhido === 'atrasada') {
      passaStatus = estaAtrasada(entrega);
    } else if (statusEscolhido === 'no-prazo') {
      passaStatus = !estaAtrasada(entrega);
    }

    return passaRegiao && passaTransportadora && passaStatus;
  });

  atualizarDashboard();
}

// limpa os filtros
function limparFiltros() {
  document.getElementById('filtro-regiao').value = 'todas';
  document.getElementById('filtro-transportadora').value = 'todas';
  document.getElementById('filtro-status').value = 'todos';
  entregasFiltradas = [...listaEntregas];
  atualizarDashboard();
}

// atualiza os cards do topo
function atualizarIndicadores() {
  const total = entregasFiltradas.length;
  let totalAtrasadas = 0;

  entregasFiltradas.forEach(function (entrega) {
    if (estaAtrasada(entrega)) {
      totalAtrasadas++;
    }
  });

  let percentual = 0;
  if (total > 0) {
    percentual = (totalAtrasadas / total) * 100;
  }

  // conta atrasos por regiao para achar a pior
  const atrasosPorRegiao = {};
  entregasFiltradas.forEach(function (entrega) {
    if (estaAtrasada(entrega)) {
      if (!atrasosPorRegiao[entrega.regiao]) {
        atrasosPorRegiao[entrega.regiao] = 0;
      }
      atrasosPorRegiao[entrega.regiao]++;
    }
  });

  let regiaoCritica = '-';
  let maiorQuantidade = 0;

  for (const regiao in atrasosPorRegiao) {
    if (atrasosPorRegiao[regiao] > maiorQuantidade) {
      maiorQuantidade = atrasosPorRegiao[regiao];
      regiaoCritica = regiao;
    }
  }

  document.getElementById('total-entregas').textContent = total;
  document.getElementById('total-atrasadas').textContent = totalAtrasadas;
  document.getElementById('percentual-atraso').textContent = percentual.toFixed(1) + '%';
  document.getElementById('regiao-critica').textContent = regiaoCritica;
}

// monta os graficos com chart.js
function atualizarGraficos() {
  const atrasosRegiao = {};
  const atrasosTransportadora = {};
  let noPrazo = 0;
  let atrasadas = 0;

  entregasFiltradas.forEach(function (entrega) {
    if (estaAtrasada(entrega)) {
      atrasadas++;

      if (!atrasosRegiao[entrega.regiao]) {
        atrasosRegiao[entrega.regiao] = 0;
      }
      atrasosRegiao[entrega.regiao]++;

      if (!atrasosTransportadora[entrega.transportadora]) {
        atrasosTransportadora[entrega.transportadora] = 0;
      }
      atrasosTransportadora[entrega.transportadora]++;
    } else {
      noPrazo++;
    }
  });

  const labelsRegiao = Object.keys(atrasosRegiao);
  const valoresRegiao = labelsRegiao.map(function (r) {
    return atrasosRegiao[r];
  });

  const labelsTransportadora = Object.keys(atrasosTransportadora);
  const valoresTransportadora = labelsTransportadora.map(function (t) {
    return atrasosTransportadora[t];
  });

  // cores roxas do projeto
  const corRoxo = '#660099';
  const corRoxoClaro = '#7F2DBD';
  const corDestaque = '#A100FF';

  // grafico 1 - atrasos por regiao
  if (graficoRegiao) {
    graficoRegiao.destroy();
  }
  graficoRegiao = new Chart(document.getElementById('grafico-regiao'), {
    type: 'bar',
    data: {
      labels: labelsRegiao,
      datasets: [{
        label: 'Atrasos',
        data: valoresRegiao,
        backgroundColor: corRoxo
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
    }
  });

  // grafico 2 - transportadoras
  if (graficoTransportadora) {
    graficoTransportadora.destroy();
  }
  graficoTransportadora = new Chart(document.getElementById('grafico-transportadora'), {
    type: 'bar',
    data: {
      labels: labelsTransportadora,
      datasets: [{
        label: 'Atrasos',
        data: valoresTransportadora,
        backgroundColor: [corRoxo, corRoxoClaro, corDestaque]
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
    }
  });

  // grafico 3 - no prazo x atrasadas
  if (graficoStatus) {
    graficoStatus.destroy();
  }
  graficoStatus = new Chart(document.getElementById('grafico-status'), {
    type: 'doughnut',
    data: {
      labels: ['No prazo', 'Atrasadas'],
      datasets: [{
        data: [noPrazo, atrasadas],
        backgroundColor: ['#7F2DBD', '#660099']
      }]
    },
    options: {
      responsive: true
    }
  });
}

// monta o ranking de regioes e transportadoras
function atualizarRanking() {
  const atrasosRegiao = {};
  const atrasosTransportadora = {};

  entregasFiltradas.forEach(function (entrega) {
    if (estaAtrasada(entrega)) {
      if (!atrasosRegiao[entrega.regiao]) {
        atrasosRegiao[entrega.regiao] = 0;
      }
      atrasosRegiao[entrega.regiao]++;

      if (!atrasosTransportadora[entrega.transportadora]) {
        atrasosTransportadora[entrega.transportadora] = 0;
      }
      atrasosTransportadora[entrega.transportadora]++;
    }
  });

  const listaRegioesOrdenada = ordenarRanking(atrasosRegiao);
  const listaTransportadorasOrdenada = ordenarRanking(atrasosTransportadora);

  const olRegioes = document.getElementById('lista-regioes');
  const olTransportadoras = document.getElementById('lista-transportadoras');

  olRegioes.innerHTML = '';
  olTransportadoras.innerHTML = '';

  listaRegioesOrdenada.forEach(function (item, indice) {
    const li = document.createElement('li');
    li.textContent = item.nome + ' - ' + item.quantidade + ' atraso(s)';
    if (indice === 0 && item.quantidade > 0) {
      li.className = 'item-critico';
    }
    olRegioes.appendChild(li);
  });

  listaTransportadorasOrdenada.forEach(function (item, indice) {
    const li = document.createElement('li');
    li.textContent = item.nome + ' - ' + item.quantidade + ' atraso(s)';
    if (indice === 0 && item.quantidade > 0) {
      li.className = 'item-critico';
    }
    olTransportadoras.appendChild(li);
  });

  if (listaRegioesOrdenada.length === 0) {
    olRegioes.innerHTML = '<li>Nenhum atraso encontrado</li>';
  }
  if (listaTransportadorasOrdenada.length === 0) {
    olTransportadoras.innerHTML = '<li>Nenhum atraso encontrado</li>';
  }
}

// ordena do maior para o menor
function ordenarRanking(objeto) {
  const lista = [];

  for (const chave in objeto) {
    lista.push({ nome: chave, quantidade: objeto[chave] });
  }

  lista.sort(function (a, b) {
    return b.quantidade - a.quantidade;
  });

  return lista;
}

// preenche a tabela de entregas atrasadas
function atualizarTabela() {
  const corpo = document.getElementById('corpo-tabela');
  corpo.innerHTML = '';

  const atrasadas = entregasFiltradas.filter(function (entrega) {
    return estaAtrasada(entrega);
  });

  // ordena pelas mais atrasadas primeiro
  atrasadas.sort(function (a, b) {
    return calcularDiasAtraso(b) - calcularDiasAtraso(a);
  });

  if (atrasadas.length === 0) {
    const tr = document.createElement('tr');
    tr.innerHTML = '<td colspan="5">Nenhuma entrega atrasada com os filtros atuais.</td>';
    corpo.appendChild(tr);
    return;
  }

  atrasadas.forEach(function (entrega) {
    const diasAtraso = calcularDiasAtraso(entrega);
    const tr = document.createElement('tr');

    // destaque visual conforme gravidade do atraso
    if (diasAtraso >= 7) {
      tr.className = 'linha-grave';
    } else if (diasAtraso >= 4) {
      tr.className = 'linha-media';
    }

    tr.innerHTML =
      '<td>' + entrega.id_entrega + '</td>' +
      '<td>' + entrega.regiao + '</td>' +
      '<td>' + entrega.transportadora + '</td>' +
      '<td>' + entrega.data_prevista + '</td>' +
      '<td><span class="badge-atraso">' + diasAtraso + ' dia(s)</span></td>';

    corpo.appendChild(tr);
  });
}

// chama todas as funcoes de atualizacao
function atualizarDashboard() {
  atualizarIndicadores();
  atualizarGraficos();
  atualizarRanking();
  atualizarTabela();
}

// inicia o dashboard quando a pagina carregar
document.addEventListener('DOMContentLoaded', function () {
  carregarDados();

  document.getElementById('filtro-regiao').addEventListener('change', aplicarFiltros);
  document.getElementById('filtro-transportadora').addEventListener('change', aplicarFiltros);
  document.getElementById('filtro-status').addEventListener('change', aplicarFiltros);
  document.getElementById('btn-limpar-filtros').addEventListener('click', limparFiltros);
});
