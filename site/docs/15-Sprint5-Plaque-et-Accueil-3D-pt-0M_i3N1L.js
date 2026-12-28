var e=`---
tags: [sprint, breadboard, ui, pt]
---
# Sprint 5: breadboard + página inicial 3D

Tradução de [[15-Sprint5-Plaque-et-Accueil-3D]].

## Breadboard (vista «Breadboard»)
Código: \`app/src/core/breadboard.ts\`, \`app/src/ui/Breadboard.tsx\`, teste \`scripts/test-breadboard.ts\`.
- Placa de 30 colunas: faixas a–e e f–j ligadas por coluna, 4 carris (+/−) ligados em todo o comprimento. Peças de 2 pernas colocadas nos furos (rot. 0 = horizontal, 90 = vertical), fios soltos entre furos.
- **Colocar auto** / **Ligar auto**: colocam as peças e os fios a partir do esquema. **Verificar / esquema**: lista as ligações em falta e a mais, as peças fora da placa ou não colocadas.
- **Simular** usa o que está realmente ligado na placa (redes deduzidas das faixas e dos fios), não o esquema: pode-se assim ver o efeito de um erro de ligação.
- Não feito: carris cortados a meio (real em algumas placas), pilha fora da placa.
- **DIP-8 e conector de 4 pinos**: o DIP fica a cavalo sobre o rasgo (filas e e f), «Rodrar» faz-lhe dar meia volta; tocar num modelo com nome mostra a sua disposição de pinos. O circuito não é simulado. Coloque na placa o 100 nF junto ao pino de alimentação (a colocação automática não o garante).

## Página inicial 3D
Código: \`app/src/ui/Home.tsx\` + estilos \`.home\`. Disposição: apresentação à esquerda, bancada com a placa à direita (empilhadas no telemóvel), acessos rápidos por baixo; a escala da placa é calculada a partir do tamanho da cena para que nunca fique cortada. **CSS 3D puro, sem biblioteca** (≈1,5 KB gz): placa eletrónica orbitável (arrastar, inércia, rotação automática), vistas 3/4 · De cima · De frente, etiquetas, componentes flutuantes, corrente animada, acesso rápido aos módulos.
- Inspiração da disposição: a página inicial do Robotics Lab (sem licença, logo nenhum código, texto ou modelo foi reutilizado). Cena, componentes e textos são originais.
- Leve: o modo «Poupança de dados» e \`prefers-reduced-motion\` desligam todas as animações; sem WebGL nem modelos 3D para descarregar.
- Limite assumido: não é um modelo 3D real de placas (Arduino…) como no Robotics Lab; seria um plugin three.js pesado (> 150 KB), a reservar a um módulo opcional.

## PCB
A opção «Circuito impresso» é apresentada como «em breve» e desativada. Seguirá a breadboard; Gerber depois. Ver [[09-Roadmap]].
`;export{e as default};