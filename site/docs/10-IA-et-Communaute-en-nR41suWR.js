var e=`---
tags: [ia, communaute, en]
---
# AI help and community publishing

Translation of [[10-IA-et-Communaute]].

Code: \`app/src/ai/assistant.ts\`, \`app/src/community/pack.ts\`, panels in \`app/src/ui/\`.

## AI assistant (optional plugin, ~2 KB gz)
- **3 modes**: offline (local checks, no data sent), Anthropic (the user's key), custom compatible endpoint (school proxy, local server).
- **Tool-using agent** (the future MCP's vocabulary): \`add_part\`, \`connect\`, \`review\`. Loop capped at 8 turns, 200 parts max.
- **Useful offline**: \`review()\` detects LEDs without a resistor, unconnected parts, missing power; \`ledResistor()\` computes R.
- **Safety**: key kept in the device's \`localStorage\`, never in a project or a pack; "AI can be wrong" warning; the system prompt refuses to help build 230 V mains circuits without supervision.
- The circuit sent to the model is a summary (parts, values, wires), not the full file.
- To plan: a shared proxy for schools (quota, no key on the student side); a light local model (WebLLM) as a large optional plugin.

## Community publishing
- A project = one \`.emproject.json\` file: metadata (title, author, licence, language, level, keywords, **aiAssisted**), explanation, circuit, integrity **SHA-256**.
- Licences offered: CC-BY-SA-4.0 (default), CC-BY-4.0, CC0, MIT.
- Explicit confirmation before creation (the pack contains name + circuit).
- **Safe import**: nothing is executed; warnings if content was modified, an embedded program (Arduino/ESP32) or AI creation.
- Sharing: USB, Bluetooth, messaging. Later: a static community index (Git repository) and QR.
- Moderation to plan for a public index: human review, reporting, no pack with a program without review.

See [[04-Architecture]], [[07-Afrique-Lite]].
`;export{e as default};