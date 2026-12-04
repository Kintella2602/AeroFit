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

// ----- Música de fundo (botão de fone de ouvido) -----
const botaoMusica = document.getElementById("btn-musica");
const musica = document.getElementById("musica");
musica.volume = 0.3; // volume baixo (vai de 0 a 1)

// Atualiza o botão conforme a música esteja ligada ou desligada
function atualizarBotao(ligada) {
  const texto = ligada ? "Desligar música" : "Ligar música";
  botaoMusica.setAttribute("aria-pressed", String(ligada)); // o CSS usa isso para trocar o visual
  botaoMusica.setAttribute("aria-label", texto);            // leitores de tela
  botaoMusica.dataset.tooltip = texto;                      // texto da bolha ao passar o mouse
}

botaoMusica.addEventListener("click", function () {
  if (musica.paused) {
    // play() devolve uma Promise; o catch evita erro no console se o navegador bloquear
    musica.play().then(function () {
      atualizarBotao(true);
    }).catch(function () {
      botaoMusica.dataset.tooltip = "Não foi possível tocar";
    });
  } else {
    musica.pause();
    atualizarBotao(false);
  }
});

// ----- Bolhas ao clicar nos botões -----
const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");

// Cria algumas bolhas na posição (x, y) da tela
function criarBolhas(x, y) {
  for (let i = 0; i < 6; i++) {
    const bolha = document.createElement("span");
    const tamanho = 8 + Math.random() * 14; // entre 8 e 22 px
    bolha.className = "bolha-clique";
    bolha.style.width = tamanho + "px";
    bolha.style.height = tamanho + "px";
    bolha.style.left = (x - tamanho / 2 + (Math.random() * 30 - 15)) + "px";
    bolha.style.top = (y - tamanho / 2) + "px";
    bolha.style.setProperty("--dx", (Math.random() * 60 - 30) + "px");   // desvio para os lados
    bolha.style.setProperty("--dy", -(80 + Math.random() * 80) + "px");  // distância que sobe
    bolha.style.animationDuration = (1.2 + Math.random() * 0.9) + "s";
    bolha.style.animationDelay = (Math.random() * 0.25) + "s";
    bolha.addEventListener("animationend", function () {
      bolha.remove(); // tira a bolha da página quando a animação termina
    });
    document.body.append(bolha);
  }
}

// Um único listener no documento serve para todos os botões (inclusive os criados depois)
document.addEventListener("click", function (evento) {
  const botao = evento.target.closest("button, nav a");
  if (!botao || reduzirMovimento.matches) return;

  let x = evento.clientX;
  let y = evento.clientY;
  if (evento.detail === 0) { // clique feito pelo teclado: usa o centro do botão
    const caixa = botao.getBoundingClientRect();
    x = caixa.left + caixa.width / 2;
    y = caixa.top + caixa.height / 2;
  }
  criarBolhas(x, y);
});