// AeroFit - script.js

// Nome da "gaveta" onde os treinos ficam guardados no navegador
const CHAVE = "aerofit-treinos";

// ----- Elementos da página -----
const form = document.getElementById("form-treino");
const mensagemErro = document.getElementById("mensagem-erro");
const lista = document.getElementById("lista-treinos");
const resumo = document.getElementById("resumo");
const avisoVazio = document.getElementById("aviso-vazio");

const campos = {
  exercicio: document.getElementById("exercicio"),
  series: document.getElementById("series"),
  repeticoes: document.getElementById("repeticoes"),
  carga: document.getElementById("carga"),
};

// ----- Dados -----
// Lê os treinos salvos (ou começa com lista vazia)
function carregar() {
  try {
    const salvo = localStorage.getItem(CHAVE);
    return salvo ? JSON.parse(salvo) : [];
  } catch (erro) {
    return []; // se o navegador bloquear o armazenamento, o site ainda funciona
  }
}

// Guarda a lista atual no navegador
function salvar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(treinos));
  } catch (erro) {
    console.warn("Não foi possível salvar os treinos.", erro);
  }
}

let treinos = carregar();

// ----- Cálculos -----
// Volume = séries x repetições x carga
function calcularVolume(treino) {
  return treino.series * treino.repeticoes * treino.carga;
}

function formatar(numero) {
  return numero.toLocaleString("pt-BR");
}

// ----- Validação -----
// Retorna o texto do erro, ou "" se estiver tudo certo
function validar() {
  limparErros();

  const exercicio = campos.exercicio.value.trim();
  const series = Number(campos.series.value);
  const repeticoes = Number(campos.repeticoes.value);
  const cargaTexto = campos.carga.value.trim();
  const carga = Number(cargaTexto);

  if (exercicio.length < 2) {
    campos.exercicio.classList.add("invalido");
    return "Digite o nome do exercício (mínimo 2 letras).";
  }
  if (!Number.isInteger(series) || series < 1) {
    campos.series.classList.add("invalido");
    return "Séries deve ser um número inteiro maior que 0.";
  }
  if (!Number.isInteger(repeticoes) || repeticoes < 1) {
    campos.repeticoes.classList.add("invalido");
    return "Repetições deve ser um número inteiro maior que 0.";
  }
  // cargaTexto === "" é necessário porque Number("") vira 0
  if (cargaTexto === "" || Number.isNaN(carga) || carga < 0) {
    campos.carga.classList.add("invalido");
    return "Informe a carga em kg (0 ou mais).";
  }
  return "";
}

function limparErros() {
  mensagemErro.textContent = "";
  Object.values(campos).forEach(function (campo) {
    campo.classList.remove("invalido");
  });
}

// ----- Tela -----
// Desenha o resumo e a lista de treinos
function renderizar() {
  lista.innerHTML = "";

  treinos.forEach(function (treino) {
    const item = document.createElement("li");
    item.className = "treino";

    const info = document.createElement("div");
    info.className = "treino-info";

    // textContent (e não innerHTML) evita que o texto digitado vire código HTML
    const nome = document.createElement("strong");
    nome.textContent = treino.exercicio;

    const detalhes = document.createElement("span");
    detalhes.textContent =
      treino.series + " x " + treino.repeticoes + " com " + formatar(treino.carga) + " kg";

    info.append(nome, detalhes);

    const volume = document.createElement("span");
    volume.className = "treino-volume";
    volume.textContent = "Volume: " + formatar(calcularVolume(treino)) + " kg";

    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "btn-apagar";
    botao.textContent = "Apagar";
    botao.setAttribute("aria-label", "Apagar treino de " + treino.exercicio);
    botao.addEventListener("click", function () {
      apagar(treino.id);
    });

    item.append(info, volume, botao);
    lista.append(item);
  });

  // Soma o volume de todos os treinos
  const total = treinos.reduce(function (soma, treino) {
    return soma + calcularVolume(treino);
  }, 0);

  resumo.textContent =
    "Treinos salvos: " + treinos.length + " | Volume total: " + formatar(total) + " kg";

  // Mostra o aviso só quando a lista está vazia
  avisoVazio.hidden = treinos.length > 0;
}

function apagar(id) {
  treinos = treinos.filter(function (treino) {
    return treino.id !== id;
  });
  salvar();
  renderizar();
}

// ----- Eventos -----
form.addEventListener("submit", function (evento) {
  evento.preventDefault(); // impede a página de recarregar

  const erro = validar();
  if (erro) {
    mensagemErro.textContent = erro;
    return;
  }

  const novo = {
    id: Date.now(), // número único usado para achar o treino ao apagar
    exercicio: campos.exercicio.value.trim(),
    series: Number(campos.series.value),
    repeticoes: Number(campos.repeticoes.value),
    carga: Number(campos.carga.value),
  };

  treinos.unshift(novo); // o mais recente fica no topo
  salvar();
  renderizar();

  form.reset();
  campos.exercicio.focus();
});

// Some com o erro assim que a pessoa volta a digitar
form.addEventListener("input", limparErros);

// Desenha a lista quando a página abre
renderizar();
