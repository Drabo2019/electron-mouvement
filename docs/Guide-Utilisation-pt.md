---
tags: [guide, pt]
---
# Guia de utilização (alvo)

Tradução de [[Guide-Utilisation]].

1. **Criar**: *Novo* ▸ escolher um modelo (LED, 555, Arduino, solar).
2. **Colocar**: *Peças* ▸ tocar numa peça ▸ tocar na grelha. Pinçar para ampliar.
3. **Ligar**: arrastar de um pino para outro. Fio vermelho = +, preto = massa.
4. **Simular**: ▶; os LED acendem, o multímetro virtual mostra V/A. As *especificações* ✓/✗ atualizam-se.
5. **Vistas**: Breadboard ⇄ Esquema ⇄ PCB ⇄ 3D (ligadas entre si).
6. **Hardware**: *Ligar* ▸ Série / BLE / SCPI ▸ escolher o aparelho ▸ *Medir* ou *Carregar*.
7. **Exportar**: `.em`, `.dez`, KiCad, Gerber, lista de materiais (BOM), PDF.
8. **Partilhar**: ficheiro, Bluetooth, QR.
9. **Definições**: tema, idioma, modo de poupança de dados, unidades IEC/ANSI.

## Atalhos
`Espaço` simular · `R` rodar · `W` fio · `Del` apagar · `Ctrl+Z/Y` desfazer/refazer · `Ctrl+S` guardar.

## Resolução de problemas
| Sintoma | Causa provável | Solução |
|---|---|---|
| Placa não detetada | cabo só de carga / driver | outro cabo, instalar CH340/CP210x |
| O iPhone não vê a placa | sem USB web no iOS | ponte BLE/Wi-Fi |
| Aplicação lenta | telemóvel modesto | ativar *Poupança de dados* |
