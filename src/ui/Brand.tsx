// Marque : logo animé + nom, un seul endroit à modifier quand le nom ou le logo changeront (le logo animé remplace l'image icon.svg dans l'en-tête).
// Le nom vient du dictionnaire (t.app) ; le dessin est ci-dessous. Un clic ramène à l'accueil.
export function Logo() {
  return <svg className="logo" viewBox="0 0 512 512" aria-hidden="true">
    <defs>
      <linearGradient id="lg-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FF8A3D" /><stop offset=".55" stopColor="#E8392F" /><stop offset="1" stopColor="#B0166E" /></linearGradient>
      <linearGradient id="lg-bolt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE27A" /><stop offset="1" stopColor="#FFB400" /></linearGradient>
    </defs>
    <rect width="512" height="512" rx="116" fill="url(#lg-bg)" />
    <g className="lg-pins" stroke="#FFF3E0" strokeWidth="14" strokeLinecap="round" opacity=".9">
      <path d="M186 118v36M256 118v36M326 118v36M186 358v36M256 358v36M326 358v36M118 186h36M118 256h36M118 326h36M358 186h36M358 256h36M358 326h36" />
    </g>
    <rect x="154" y="154" width="204" height="204" rx="30" fill="#17122B" />
    <g className="lg-flow" stroke="#19E3D1" strokeWidth="9" strokeLinecap="round" fill="none">
      <path d="M256 340V292M256 292l-44-40M256 292l44-40M212 252l-24-30M300 252l24-30" />
    </g>
    <g fill="#19E3D1"><circle cx="188" cy="222" r="9" /><circle cx="324" cy="222" r="9" /><circle cx="256" cy="340" r="9" /></g>
    <path className="lg-bolt" d="M276 172L216 268h40l-16 78 64-102h-42z" fill="url(#lg-bolt)" />
  </svg>;
}

export default function Brand({ name, onHome }: { name: string; onHome: () => void }) {
  return <button type="button" className="brand" onClick={onHome} aria-label={name}>
    <Logo /><span className="bname">{name}</span>
  </button>;
}
