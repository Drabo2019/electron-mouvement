var e=`---
tags: [roadmap, pt]
---
# Roteiro (proposta C)

Tradução de [[09-Roadmap]].

| Marco | Conteúdo | Verificação |
|---|---|---|
| **M0 Fundações** | Repositório, casca React+Vite, temas claro/escuro, i18n FR/EN, CI com orçamento de peso, página Licenças | Lighthouse PWA ≥ 90, ≤ 300 KB |
| **M1 Esquema + SPICE** | Editor de esquemas SVG, peças de base, ngspice WASM, leitura/escrita de \`.dez\` | 10 circuitos de exemplo simulados = valores de referência |
| **M2 Hardware** | Ponte série Arduino/ESP32, monitor, traçado em tempo real, carregamento ESP/AVR | Teste com uma placa real |
| **M3 EDA** | Importação KiCad/EasyEDA, exportação Gerber/BOM, DRC | Gerbers lidos num visualizador de terceiros |
| **M4 Instrumentos** | SCPI: osciloscópio, gerador, fonte de alimentação, multímetro; gémeo digital | Teste num aparelho real |
| **M5 3D e formação** | Placas 3D (modelos originais), missões, modo formador, pacotes \`.empack\` | Ensaio com um grupo de alunos |
| **M6 Lojas** | Android (APK/AAB), iOS (TestFlight), site PWA; guias completos | Instalação num aparelho de gama baixa |

## Riscos
- iOS: sem Web Serial/USB → apenas BLE/Wi-Fi.
- Peso do WASM do SPICE → compressão + carregamento condicional.
- Propriedade intelectual: modelos 3D e lições a criar nós próprios.
- Dados de peças locais: modelo comunitário a dinamizar.

Relacionado: [[03-Propositions]].
`;export{e as default};