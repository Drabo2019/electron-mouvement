// Symboles (CEI) des pièces du catalogue qui ont une vraie forme : bobine, condensateur, diode, transistor…
// Les broches sont celles de core/catalog.ts register() : 2 broches en ligne (±200, 0) ; 3 broches comme le NPN (B −200,0 · C 100,−200 · E 100,200).
const RES = <><path d="M-200 0H-120M120 0H200" /><rect x={-120} y={-45} width={240} height={90} /></>;
const DIO = (bar: string) => <><path d="M-200 0H-60M60 0H200" /><path d="M-60-70V70L60 0Z" fill="var(--surface)" /><path d={bar} /></>;
const BJT = (arrow: string) => <><path d="M-200 0H-40M-40-80V80M-40-35L100-120V-200M-40 35L100 120V200" /><path d={arrow} fill="var(--text)" stroke="none" /></>;
const FET = (arrow: string) => <><path d="M-200 0H-60M-60-100V100M-20-100V-50M-20-25V25M-20 50V100M-20-75H100V-200M-20 75H100V200M-20 0H100V75" /><path d={arrow} fill="var(--text)" stroke="none" /></>;
const JFET = (arrow: string) => <><path d="M-200 0H-40M-40-100V100M-40-75H100V-200M-40 75H100V200" /><path d={arrow} fill="var(--text)" stroke="none" /></>;
export function catSym(sym: string) {
  switch (sym) {
    case 'ind': return <path d="M-200 0H-160a40 40 0 0 1 80 0a40 40 0 0 1 80 0a40 40 0 0 1 80 0a40 40 0 0 1 80 0H200" />;
    case 'bead': return <>{RES}<path d="M-60-45V45M60-45V45" /></>;
    case 'cap': return <path d="M-200 0H-30M30 0H200M-30-70V70M30-70V70" />;
    case 'capp': return <><path d="M-200 0H-30M30 0H200M-30-70V70M30-70Q75 0 30 70" /><path d="M-100-40V-100M-130-70H-70" strokeWidth={8} /></>;
    case 'res': return RES;
    case 'ntc': case 'ptc': return <>{RES}<path d="M-100 80L100-80" /></>;
    case 'mov': return <>{RES}<path d="M-100 80L-60 80L60-80L100-80" /></>;
    case 'ldr': return <>{RES}<path d="M-90-130L-30-70M-40-140L20-80" /><path d="M-30-70l-16 4 12 12z M20-80l-16 4 12 12z" fill="var(--text)" stroke="none" /></>;
    case 'fuse': return <><path d="M-200 0H200" /><rect x={-110} y={-38} width={220} height={76} fill="var(--surface)" /></>;
    case 'xtal': return <><path d="M-200 0H-60M60 0H200M-60-70V70M60-70V70" /><rect x={-28} y={-90} width={56} height={180} fill="var(--surface)" /></>;
    case 'dio': return DIO('M60-70V70');
    case 'sch': return DIO('M25-90V-70H60V70H95V90');
    case 'zen': case 'tvs': return DIO('M25-70H60V70H95');
    case 'led': return <>{DIO('M60-70V70')}<path d="M-10-100L22-148M30-80L62-128" strokeWidth={9} /></>;
    case 'npn': return BJT('M93 116L38 111L67 64Z');
    case 'pnp': return BJT('M-30 41L5.6 88.3L28.4 50.7Z');
    case 'nmos': return FET('M-20 0L30-22V22Z');
    case 'pmos': return FET('M30 0L-20-22V22Z');
    case 'njf': return JFET('M-90-22L-58 0L-90 22Z');
    case 'pjf': return JFET('M-58-22L-90 0L-58 22Z');
    case 'igbt': return <><path d="M-200 0H-80M-80-70V70M-40-100V100M-40-60H100V-200M-40 60H100V200" /><path d="M70 60L38 42V78Z" fill="var(--text)" stroke="none" /></>;
    case 'scr': return <><path d="M100-200V-70M100 70V200M40-70H160M40 70H160M-200 0H0L70 60" /><path d="M40-70H160L100 70Z" fill="var(--surface)" /></>;
    case 'triac': return <><path d="M100-200V-70M100 70V200M-200 0H0L60 40M40-70H160M40 70H160" /><path d="M40-70H100L70 70Z M100 70H160L130-70Z" fill="var(--surface)" /></>;
    case 'diac': return <><path d="M-200 0H-100M100 0H200" /><path d="M-100-70V70L0 0Z M100-70V70L0 0Z" fill="var(--surface)" /></>;
    case 'pd': return <>{DIO('M60-70V70')}<path d="M30-140L-10-100M70-120L30-80" strokeWidth={9} /><path d="M-14-96l8-20 12 12z M26-76l8-20 12 12z" fill="var(--text)" stroke="none" /></>;
    case 'opamp': return <><path d="M-200-100H-120M-200 100H-120M120 0H200M0-200V-91M0 200V91" /><path d="M-120-160V160L160 0Z" fill="var(--surface)" /><path d="M-100-100h40M-80-120v40M-100 100h40" strokeWidth={9} /></>;
    default: return null;
  }
}
// Étiquettes des broches des symboles à trois broches, placées comme sur le NPN de la bibliothèque (B, C, E)
export const SYM3_TAGS: Record<string, string[]> = { npn: ['B', 'C', 'E'], pnp: ['B', 'C', 'E'], nmos: ['G', 'D', 'S'], pmos: ['G', 'D', 'S'], njf: ['G', 'D', 'S'], pjf: ['G', 'D', 'S'], igbt: ['G', 'C', 'E'], scr: ['G', 'A', 'K'], triac: ['G', 'MT2', 'MT1'] };
