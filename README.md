# AeroFit

Diário de treino de academia feito com HTML, CSS e JavaScript puros, com visual inspirado na estética Frutiger Aero (gradientes, vidro e brilho, tudo em CSS, sem imagens).

Projeto da avaliação WEB CODE, UNAMA Parque Shopping, curso de Ciência da Computação (Prof. Alan Martins).

**Site publicado:** https://github.com/Kintella2602/AeroFit.git

## O que o site faz

- Registra um exercício com séries, repetições e carga em kg.
- Valida o formulário e mostra mensagens de erro claras.
- Calcula o volume de cada treino (séries x repetições x carga) e o volume total.
- Mostra o histórico, com o treino mais recente no topo, e permite apagar registros.
- Guarda os dados no navegador (`localStorage`), então o diário continua salvo ao reabrir a página.
- Se adapta a telas de celular e de computador.

## Tecnologias

- HTML5 semântico (`header`, `nav`, `main`, `section`, `footer`)
- CSS3 com Flexbox, Grid, variáveis, media query e `backdrop-filter`
- JavaScript (manipulação do DOM, eventos e `localStorage`)

## Estrutura do projeto

```
aerofit/
├── index.html   # estrutura da página
├── style.css    # visual e responsividade
├── script.js    # validação, cálculo e histórico
└── README.md
```

## Como rodar

Baixe ou clone o repositório e abra o arquivo `index.html` no navegador. Não precisa instalar nada.

## Autor

Filipe Morais Quintella | 04212077
