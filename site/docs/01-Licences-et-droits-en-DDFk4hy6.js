var e=`---
tags: [legal, en]
---
# Licences and rights (checked on 2026-12-06 via the GitHub API)

Translation of [[01-Licences-et-droits]].

## designElectronics — rORrEtboLt/designElectronics
| Item | Finding | Consequence |
|---|---|---|
| Code | **MIT**, © 2026 Nesara Hippla (GitHub shows "Other/NOASSERTION" because the file adds a sentence about fonts, but the text is standard MIT) | Use, modify, merge, **publish, sell**, including closed-source. **Obligation: keep the copyright notice + MIT text.** |
| Fonts (Lato, Source Code Pro) | SIL OFL 1.1 | Redistributable/embeddable; do not sell them on their own; no renaming under "Reserved Font Name" |
| FreeType & third-party libs | Listed in \`THIRD_PARTY_NOTICES.md\` | Carry the notices over into our "Licences" screen |
| \`CLA.md\` | Applies **only if we contribute upstream** (broadened licence grant to the maintainer, including proprietary) | A private/public fork is not affected. Only contribute upstream if we accept this CLA. |
| "designElectronics" brand/name | No trademark licence | Rename our product (Electro-Labor) and write "based on designElectronics" in About |
| Donations/sponsor Treant Labs | Outside the licence | Do not reuse their links/logos |

**Verdict: YES, we have the right to adapt and improve it** (MIT), with attribution. Recommended: ask the author for a courteous agreement if we want a partnership.

## Robotics Lab — robotics-lab-app.vercel.app
- No repository and no accessible \`LICENSE\` (404). Stack: three.js (MIT) + vanilla JS, ~59 KB of \`app.js\`.
- **No licence = all rights reserved.** We take inspiration from the *ideas* (8 3D boards, disassembly/assembly, guided missions, quiz, comparison) but **copy no code, no 3D models, no text**. We recreate with three.js (MIT) and our own models.
- Action: write to the author to ask for a licence/partnership.

## YouTube video f_xyAkqJ1gE
- "These Websites are Goldmines for Electronics Engineers" (channel ToP Projects Compilation). Only the metadata was readable (no transcript). Serves as a list of sites; each will need separate checking (licence/API).

## Internal rules
1. Every third-party building block → a line in Electro-Labor's \`THIRD_PARTY_NOTICES\`.
2. Prefer MIT/Apache/BSD/OFL. Avoid GPL in the distributed binary (KiCad = GPL: use its **formats**, not its code; ngspice is BSD-3 ✓.).
3. Proprietary formats (Altium): use only documented/open exports.
`;export{e as default};