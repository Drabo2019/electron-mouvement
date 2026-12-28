var e=`---
tags: [guide, pt]
---
# Guia de utilização

Tradução de [[Guide-Utilisation]].

1. **Criar**: *Exemplos* ▸ LED, NE555, relé, ESP32, montagens com amplificador operacional, ou *Novo circuito*.
2. **Colocar**: abrir a gaveta de peças ▸ escolher uma peça. Zoom: roda, botões ou pinçar com dois dedos.
3. **Ligar**: unir dois pinos no desenho.
4. **Simular**: ▶; os LED acendem. **🧪 Testar o meu circuito** verifica as ligações, os limites e o funcionamento esperado.
5. **Vistas**: Placa de ensaio ⇄ Esquema ⇄ PCB ⇄ Caixa (sincronizadas).
6. **Hardware**: separador *Hardware* ▸ Demo / USB-Série / Bluetooth LE / WebSocket ▸ *Ligar*. As medidas recebidas são traçadas e exportáveis em CSV.
7. **Exportar**: *Guardar* (\`.dez\`), KiCad, SPICE, Gerber e lista de peças.
8. **Partilhar**: separador *Comunidade* ▸ publicar um projeto (ficheiro \`.emproject.json\`) e passá-lo por pen USB ou mensagens. Ou o botão *📤 Partilhar* da oficina: ligação e código QR.
9. **Definições**: tema, idioma, ⚡ poupança de dados, símbolos IEC/ANSI.

## Atalhos
\`R\` rodar · \`Del\` apagar · \`Ctrl+Z\` desfazer · \`Ctrl+Y\` refazer.

## Resolução de problemas
| Sintoma | Causa provável | Solução |
|---|---|---|
| Placa não detetada | cabo só de carga / driver | outro cabo, instalar CH340/CP210x |
| O iPhone não vê a placa | sem USB web no iOS | Bluetooth LE ou WebSocket |
| Aplicação lenta | telemóvel modesto | ativar *Poupança de dados* |
`;export{e as default};