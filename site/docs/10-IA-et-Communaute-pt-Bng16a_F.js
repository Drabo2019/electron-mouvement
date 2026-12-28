var e=`---
tags: [ia, communaute, pt]
---
# Ajuda de IA e publicação comunitária

Tradução de [[10-IA-et-Communaute]].

Código: \`app/src/ai/assistant.ts\`, \`app/src/community/pack.ts\`, painéis em \`app/src/ui/\`.

## Assistente de IA (plugin opcional, ~2 KB gz)
- **3 modos**: sem ligação (verificações locais, nenhum dado enviado), Anthropic (chave do utilizador), endpoint compatível personalizado (proxy da escola, servidor local).
- **Agente com ferramentas** (vocabulário do futuro MCP): \`add_part\`, \`connect\`, \`review\`. Ciclo limitado a 8 voltas, 200 peças no máximo.
- **Útil sem ligação**: \`review()\` deteta LED sem resistência, peças não ligadas, ausência de alimentação; \`ledResistor()\` calcula R.
- **Segurança**: chave guardada no \`localStorage\` do aparelho, nunca num projeto nem num pacote; aviso «a IA pode enganar-se»; o prompt de sistema recusa ajudar a montar circuitos da rede de 230 V sem supervisão.
- O circuito enviado ao modelo é um resumo (peças, valores, fios), não o ficheiro completo.
- A prever: um proxy partilhado para as escolas (quota, sem chave do lado do aluno); um modelo local leve (WebLLM) como plugin opcional volumoso.

## Publicação comunitária
- Um projeto = um ficheiro \`.emproject.json\`: metadados (título, autor, licença, idioma, nível, palavras-chave, **aiAssisted**), explicação, circuito, **SHA-256** de integridade.
- Licenças propostas: CC-BY-SA-4.0 (por defeito), CC-BY-4.0, CC0, MIT.
- Confirmação explícita antes da criação (o pacote contém nome + circuito).
- **Importação segura**: nada é executado; avisos se o conteúdo foi modificado, se tem programa incorporado (Arduino/ESP32) ou se foi criado com IA.
- Partilha: USB, Bluetooth, mensagens. Mais tarde: índice comunitário estático (repositório Git) e QR.
- Moderação a prever para um índice público: revisão humana, denúncia, nenhum pacote com programa sem revisão.

Ver [[04-Architecture]], [[07-Afrique-Lite]].
`;export{e as default};