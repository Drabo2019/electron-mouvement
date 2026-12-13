// Illustrations SVG de la page d'accueil : le même circuit (pile 9 V → résistance 470 Ω → LED) vu en schéma, sur plaque d'essai,
// en circuit imprimé et dans son boîtier. Dessin pur, aucune image : quelques centaines d'octets chacune.
import type { Cat } from '../learn/projects';

function Dots({ path, color, on }: { path: string; color: string; on: boolean }) {
  if (!on) return null;
  return <>{[0, 1, 2].map(i => <circle key={i} r="5" fill={color}><animateMotion dur="4.8s" begin={`-${i * 1.6}s`} repeatCount="indefinite" path={path} /></circle>)}</>;
}

const MONO = { fontFamily: 'ui-monospace,Consolas,monospace', fontWeight: 600 } as const;

function Schematic({ flow }: { flow: boolean }) {
  return <svg viewBox="0 0 560 360" aria-hidden="true">
    <defs><pattern id="hs-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#9fe8dc" opacity=".28" /></pattern></defs>
    <rect width="560" height="360" fill="url(#hs-grid)" />
    <circle className="hs-glow" cx="440" cy="168" r="40" fill="#ff4d5e" />
    <g fill="none" stroke="#19e3d1" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M100 150V100H200M290 100H440V150M440 190V260H100V210" />
      <path d="M80 150H120M90 170H110M80 190H120M90 210H110" />
      <path d="M200 100l8-14 14 28 14-28 14 28 14-28 14 28 8-14h4" />
      <path d="M424 150H456L440 182ZM424 186H456" />
      <path d="M466 150l14-12M476 164l14-12" strokeWidth="2" />
    </g>
    <g fill="#e6fffb" fontSize="14" {...MONO}><text x="126" y="184">BT1</text><text x="126" y="202" fill="#9fe8dc" fontSize="12">9 V</text><text x="206" y="72">R1 · 470 Ω</text><text x="472" y="196">D1</text></g>
    <g fill="#19e3d1">{[[100, 150], [100, 210], [200, 100], [290, 100], [440, 150], [440, 190]].map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r="4.5" />)}</g>
    <Dots on={flow} color="#ffd54a" path="M100 150V100H440V260H100V210" />
  </svg>;
}

function Breadboard({ flow }: { flow: boolean }) {
  return <svg viewBox="0 0 560 360" aria-hidden="true">
    <defs>
      <pattern id="hb-holes" width="16" height="16" patternUnits="userSpaceOnUse"><rect x="5" y="5" width="6" height="6" rx="1.2" fill="#4e493a" /></pattern>
      <radialGradient id="hb-led" cx=".38" cy=".32"><stop offset="0" stopColor="#ffb3ba" /><stop offset=".55" stopColor="#ff4d5e" /><stop offset="1" stopColor="#b3121f" /></radialGradient>
    </defs>
    <rect x="40" y="40" width="480" height="280" rx="18" fill="#ece6d6" stroke="#cfc6ae" strokeWidth="2" />
    <rect x="64" y="56" width="432" height="4" rx="2" fill="#e5484d" /><rect x="64" y="68" width="432" height="4" rx="2" fill="#3b82f6" />
    <rect x="64" y="290" width="432" height="4" rx="2" fill="#3b82f6" /><rect x="64" y="302" width="432" height="4" rx="2" fill="#e5484d" />
    <rect x="64" y="96" width="432" height="64" fill="url(#hb-holes)" /><rect x="64" y="208" width="432" height="64" fill="url(#hb-holes)" />
    <rect x="52" y="170" width="456" height="34" rx="6" fill="#d9d1bb" />
    <g fill="#8d3b43" fontSize="10" {...MONO}><text x="68" y="48">+ 9 V</text></g><g fill="#2f5fa8" fontSize="10" {...MONO}><text x="132" y="48">GND</text></g>
    {/* résistance 470 Ω */}
    <path d="M248 104H392" stroke="#9aa4b2" strokeWidth="3" strokeLinecap="round" />
    <rect x="290" y="92" width="64" height="24" rx="12" fill="#d9b77e" stroke="#8a6d2f" strokeWidth="1.5" />
    {[[304, '#7c3f00'], [316, '#8e2fb3'], [328, '#e5484d']].map(([x, c]) => <rect key={x as number} x={x as number} y="92" width="6" height="24" fill={c as string} />)}
    {/* LED */}
    <path d="M392 152V138M408 152V138" stroke="#9aa4b2" strokeWidth="3" strokeLinecap="round" />
    <circle className="hs-glow" cx="400" cy="130" r="34" fill="#ff4d5e" />
    <path d="M384 140V128a16 16 0 0 1 32 0v12z" fill="url(#hb-led)" stroke="#8a1520" strokeWidth="1.5" />
    {/* fils */}
    <path d="M200 58C200 84 248 72 248 104" fill="none" stroke="#e5484d" strokeWidth="5" strokeLinecap="round" />
    <path d="M408 104C408 80 440 96 440 70" fill="none" stroke="#2563eb" strokeWidth="5" strokeLinecap="round" />
    <g fill="#1b1f2a">{[[200, 58], [248, 104], [408, 104], [440, 70]].map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r="4.5" />)}</g>
    <Dots on={flow} color="#fff3a8" path="M200 58C200 84 248 72 248 104H392V152H408V104C408 80 440 96 440 70" />
  </svg>;
}

function Pcb({ flow }: { flow: boolean }) {
  const pad = (x: number, y: number) => <g key={x + '-' + y}><circle cx={x} cy={y} r="11" fill="#e0b24a" /><circle cx={x} cy={y} r="4.5" fill="#06241a" /></g>;
  return <svg viewBox="0 0 560 360" aria-hidden="true">
    <defs>
      <linearGradient id="hp-fr4" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#13805c" /><stop offset="1" stopColor="#0a4a37" /></linearGradient>
      <pattern id="hp-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V8" stroke="#e0b24a" strokeWidth="1.4" opacity=".22" /></pattern>
    </defs>
    <rect x="50" y="40" width="460" height="280" rx="14" fill="url(#hp-fr4)" stroke="#e0b24a" strokeOpacity=".55" strokeWidth="2" />
    <rect x="66" y="262" width="428" height="42" fill="url(#hp-hatch)" />
    {[[80, 70], [480, 70], [80, 290], [480, 290]].map(([x, y]) => <g key={x + '-' + y}><circle cx={x} cy={y} r="12" fill="#06241a" stroke="#e0b24a" strokeWidth="3" /></g>)}
    <circle className="hs-glow" cx="430" cy="180" r="46" fill="#ff4d5e" />
    <g fill="none" stroke="#e0b24a" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"><path d="M120 140V100H230M330 100H430V140M430 220V256H120V220" /></g>
    <g fill="none" stroke="#e8fff4" strokeOpacity=".85" strokeWidth="2"><rect x="100" y="160" width="40" height="40" rx="3" /><rect x="244" y="88" width="72" height="24" rx="4" /><circle cx="430" cy="180" r="24" /></g>
    <rect x="248" y="92" width="64" height="16" rx="8" fill="#d9b77e" opacity=".9" />
    <circle cx="430" cy="180" r="15" fill="#ff4d5e" opacity=".92" />
    {[[120, 140], [120, 220], [230, 100], [330, 100], [430, 140], [430, 220]].map(([x, y]) => pad(x, y))}
    <g fill="#e8fff4" fontSize="13" opacity=".85" {...MONO}><text x="146" y="186">BT1</text><text x="262" y="78">R1 470</text><text x="458" y="186">D1</text><text x="70" y="318" fontSize="11" opacity=".6">REV A · GND</text></g>
    <Dots on={flow} color="#fff3a8" path="M120 140V100H430V256H120V220" />
  </svg>;
}

function Enclosure() {
  return <svg viewBox="0 0 560 360" aria-hidden="true">
    <defs>
      <linearGradient id="he-l" x1="0" x2="1"><stop offset="0" stopColor="#3a4468" /><stop offset="1" stopColor="#2b3350" /></linearGradient>
      <linearGradient id="he-r" x1="0" x2="1"><stop offset="0" stopColor="#222a44" /><stop offset="1" stopColor="#171d33" /></linearGradient>
      <linearGradient id="he-lid" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5b6794" /><stop offset="1" stopColor="#3a4468" /></linearGradient>
    </defs>
    <ellipse cx="280" cy="318" rx="170" ry="22" fill="#000" opacity=".35" />
    {/* corps */}
    <polygon points="130,160 280,230 280,310 130,240" fill="url(#he-l)" />
    <polygon points="280,230 430,160 430,240 280,310" fill="url(#he-r)" />
    <polygon points="280,90 430,160 280,230 130,160" fill="#0b1020" />
    <polygon points="188,152 280,106 372,152 280,196" fill="#0f6b4f" stroke="#e0b24a" strokeOpacity=".6" />
    <path d="M150 196l24 11v30l-24-11z" fill="#05070f" opacity=".85" />
    <path d="M150 236l22 10" stroke="#19e3d1" strokeWidth="3" strokeLinecap="round" opacity=".9" />
    {/* guides d'assemblage */}
    <g stroke="#9fe8dc" strokeOpacity=".4" strokeDasharray="4 6"><path d="M130 160V70M280 230V140M430 160V70" /></g>
    {/* couvercle flottant */}
    <g className="hs-lid">
      <polygon points="130,80 280,150 280,162 130,92" fill="#2b3350" /><polygon points="280,150 430,80 430,92 280,162" fill="#171d33" />
      <polygon points="280,10 430,80 280,150 130,80" fill="url(#he-lid)" stroke="#9fe8dc" strokeOpacity=".35" />
      <ellipse className="hs-glow" cx="316" cy="70" rx="30" ry="14" fill="#ff4d5e" />
      <ellipse cx="316" cy="70" rx="12" ry="6" fill="#ff4d5e" /><ellipse cx="316" cy="70" rx="12" ry="6" fill="none" stroke="#ffb3ba" strokeOpacity=".8" />
      <text x="228" y="92" fill="#cfe" fontSize="11" opacity=".75" transform="rotate(26 228 92)" {...MONO}>ÉM-01</text>
    </g>
  </svg>;
}

export function Scene({ k, flow }: { k: 'schematic' | 'breadboard' | 'pcb' | 'enclosure'; flow: boolean }) {
  return k === 'schematic' ? <Schematic flow={flow} /> : k === 'breadboard' ? <Breadboard flow={flow} /> : k === 'pcb' ? <Pcb flow={flow} /> : <Enclosure />;
}

// Vignettes des cartes de projet : un motif au trait par catégorie, sur un dégradé propre à la catégorie.
const TINT: Record<Cat, [string, string]> = { basics: ['#ff8a3d', '#b0166e'], arduino: ['#0aa5ad', '#0b3d6c'], micro: ['#34a853', '#0b3d2e'], analog: ['#8b5cf6', '#1e1b4b'], pcb: ['#12875f', '#083d2e'] };
export function Thumb({ cat, id }: { cat: Cat; id: string }) {
  const [a, b] = TINT[cat]; const g = 'th-' + id; const hue = ([...id].reduce((n, ch) => n + ch.charCodeAt(0), 0) % 5) * 14 - 28; // teinte légèrement décalée : deux projets d'une même catégorie ne se ressemblent pas tout à fait
  return <svg viewBox="0 0 280 112" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="thumb">
    <defs><linearGradient id={g} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
    <rect width="280" height="112" fill={`url(#${g})`} style={{ filter: `hue-rotate(${hue}deg)` }} />
    <g fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="tline">
      {cat === 'basics' && <><path d="M30 56H80l8-16 14 32 14-32 14 32 8-16h14" /><path d="M170 56h22M192 40v32l26-16zM222 40v32M222 56h28" /></>}
      {cat === 'arduino' && <><rect x="70" y="24" width="140" height="64" rx="8" /><rect x="96" y="42" width="44" height="28" rx="3" /><path d="M156 36h40M156 76h40M80 24v-8M100 24v-8M120 24v-8M80 88v8M100 88v8M120 88v8" /></>}
      {cat === 'micro' && <><rect x="104" y="30" width="72" height="52" rx="6" /><path d="M118 30V18M140 30V18M162 30V18M118 82v12M140 82v12M162 82v12M104 44H92M104 68H92M176 44h12M176 68h12" /><circle cx="122" cy="46" r="3" /></>}
      {cat === 'analog' && <><path d="M24 56c20-40 40-40 60 0s40 40 60 0 40-40 60 0 20 24 32 12" /><circle cx="224" cy="60" r="3" fill="#fff" /></>}
      {cat === 'pcb' && <><rect x="52" y="20" width="176" height="72" rx="8" /><path d="M76 40H120V72H170M170 72V44H204M76 72h20" /><circle cx="76" cy="40" r="5" /><circle cx="204" cy="44" r="5" /><circle cx="76" cy="72" r="5" /></>}
    </g>
  </svg>;
}
