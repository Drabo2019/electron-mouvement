var e=`---
tags: [legal, pt]
---
# Licenças e direitos (verificado em 2026-12-06 através da API do GitHub)

Tradução de [[01-Licences-et-droits]].

## designElectronics — rORrEtboLt/designElectronics
| Elemento | Constatação | Consequência |
|---|---|---|
| Código | **MIT**, © 2026 Nesara Hippla (o GitHub mostra «Other/NOASSERTION» porque o ficheiro acrescenta uma frase sobre os tipos de letra, mas o texto é MIT padrão) | Usar, modificar, fundir, **publicar, vender**, incluindo em código fechado. **Obrigação: manter o aviso de copyright + o texto MIT.** |
| Tipos de letra (Lato, Source Code Pro) | SIL OFL 1.1 | Redistribuíveis/incorporáveis; não os vender isoladamente; sem mudança de nome «Reserved Font Name» |
| FreeType e bibliotecas de terceiros | Listadas em \`THIRD_PARTY_NOTICES.md\` | Retomar os avisos no nosso ecrã «Licenças» |
| \`CLA.md\` | Aplica-se **apenas se contribuirmos a montante** (cedência de licença alargada ao responsável, incluindo proprietária) | Um fork privado/público não é abrangido. Só contribuir a montante se aceitarmos este CLA. |
| Marca/nome «designElectronics» | Sem licença de marca | Renomear o nosso produto (Electro-Labor) e escrever «baseado em designElectronics» em Acerca de |
| Donativos/patrocinador Treant Labs | Fora da licença | Não reutilizar as suas ligações/logótipos |

**Veredicto: SIM, temos o direito de o adaptar e melhorar** (MIT), com atribuição. Recomendado: pedir cortesmente um acordo ao autor se quisermos uma parceria.

## Robotics Lab — robotics-lab-app.vercel.app
- Nenhum repositório nem \`LICENSE\` acessível (404). Pilha: three.js (MIT) + JS puro, cerca de 59 KB de \`app.js\`.
- **Sem licença = todos os direitos reservados.** Inspiramo-nos nas *ideias* (8 placas 3D, desmontagem/montagem, missões guiadas, quiz, comparativo), mas **não copiamos nem código, nem modelos 3D, nem textos**. Recriamos com three.js (MIT) e os nossos próprios modelos.
- Ação: escrever ao autor para pedir uma licença/parceria.

## Vídeo do YouTube f_xyAkqJ1gE
- «These Websites are Goldmines for Electronics Engineers» (canal ToP Projects Compilation). Apenas os metadados eram legíveis (sem transcrição). Serve de lista de sites; cada um terá de ser verificado separadamente (licença/API).

## Regras internas
1. Todo o bloco de terceiros → uma linha nos \`THIRD_PARTY_NOTICES\` do Electro-Labor.
2. Preferir MIT/Apache/BSD/OFL. Evitar GPL no binário distribuído (KiCad = GPL: usar os seus **formatos**, não o seu código; o ngspice é BSD-3 ✓.).
3. Formatos proprietários (Altium): usar apenas exportações documentadas/abertas.
`;export{e as default};