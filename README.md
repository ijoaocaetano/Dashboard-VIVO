# Dashboard Logístico

## Equipe

**TheSixJava**

Integrantes:

- Gustavo Teixeira da Silva
- João Caetano dos Santos Pereira
- Gabriel Henrique Abreu de Oliveira
- Daniel Marcelino

## Objetivo do Projeto

Este dashboard foi desenvolvido para auxiliar na visualização e análise dos dados logísticos fornecidos no desafio. A ideia é facilitar a identificação de atrasos, a comparação entre transportadoras, a análise por região e a priorização dos principais problemas encontrados nas entregas.

## Tecnologias Utilizadas

- HTML
- CSS
- JavaScript
- Chart.js

## Funcionalidades

- **Indicadores gerais:** exibe o total de entregas, total de atrasadas, percentual de atraso e a região com mais problemas.
- **Filtros:** permite filtrar os dados por região, transportadora e status da entrega.
- **Gráficos:** mostra atrasos por região, comparação entre transportadoras e a relação entre entregas no prazo e atrasadas.
- **Comparação entre transportadoras:** apresenta qual parceira apresentou mais atrasos no período analisado.
- **Análise por região:** identifica as regiões com maior quantidade de entregas fora do prazo.
- **Ranking de problemas:** lista as regiões e transportadoras mais críticas.
- **Tabela de entregas atrasadas:** exibe as entregas com atraso, incluindo dias de diferença em relação ao prazo previsto.

## Estrutura do Projeto

```
/
├── index.html
├── style.css
├── script.js
├── dados.json
└── README.md
```

## Acesso ao Dashboard

Link do dashboard:
[colocar link aqui quando hospedar]

## Lógica Utilizada

Os dados são carregados a partir do arquivo `dados.json` com JavaScript. Cada entrega é analisada comparando `dias_reais` com `prazo_dias`. Quando `dias_reais` é maior que `prazo_dias`, a entrega é considerada atrasada.

Com base nisso, o sistema calcula os indicadores gerais, agrupa os atrasos por região e por transportadora, monta os gráficos e gera os rankings. As entregas com maior número de dias de atraso recebem destaque visual na tabela, assim como a região e a transportadora que aparecem em primeiro lugar no ranking.

## Considerações Finais

O projeto foi desenvolvido para atender aos requisitos do desafio proposto em sala de aula. Priorizamos a organização das informações, a clareza visual e a facilidade de interpretação dos dados, buscando uma solução funcional e adequada para o contexto do curso técnico em Desenvolvimento de Sistemas.
