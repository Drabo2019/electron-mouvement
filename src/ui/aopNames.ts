// Noms des montages à amplificateur opérationnel (menu Exemples et recherche) ; le contenu est dans core/sampleOpamp.ts, chargé à la demande.
export const AOP_IDS = ['aop-inv', 'aop-noninv', 'aop-follower', 'aop-sum', 'aop-diff', 'aop-int', 'aop-cmp'] as const;
export type AopId = typeof AOP_IDS[number];
type N = Record<AopId, string>;
const fr: N = { 'aop-inv': 'AOP inverseur', 'aop-noninv': 'AOP non inverseur', 'aop-follower': 'AOP suiveur', 'aop-sum': 'AOP additionneur', 'aop-diff': 'AOP soustracteur', 'aop-int': 'AOP intégrateur', 'aop-cmp': 'AOP comparateur' };
const en: N = { 'aop-inv': 'Op-amp inverting', 'aop-noninv': 'Op-amp non-inverting', 'aop-follower': 'Op-amp follower', 'aop-sum': 'Op-amp summer', 'aop-diff': 'Op-amp subtractor', 'aop-int': 'Op-amp integrator', 'aop-cmp': 'Op-amp comparator' };
const de: N = { 'aop-inv': 'OPV invertierend', 'aop-noninv': 'OPV nichtinvertierend', 'aop-follower': 'OPV Spannungsfolger', 'aop-sum': 'OPV Addierer', 'aop-diff': 'OPV Subtrahierer', 'aop-int': 'OPV Integrator', 'aop-cmp': 'OPV Komparator' };
const es: N = { 'aop-inv': 'AO inversor', 'aop-noninv': 'AO no inversor', 'aop-follower': 'AO seguidor', 'aop-sum': 'AO sumador', 'aop-diff': 'AO restador', 'aop-int': 'AO integrador', 'aop-cmp': 'AO comparador' };
const pt: N = { 'aop-inv': 'AmpOp inversor', 'aop-noninv': 'AmpOp não inversor', 'aop-follower': 'AmpOp seguidor', 'aop-sum': 'AmpOp somador', 'aop-diff': 'AmpOp subtrator', 'aop-int': 'AmpOp integrador', 'aop-cmp': 'AmpOp comparador' };
const sw: N = { 'aop-inv': 'Kipaza-op kigeuzi', 'aop-noninv': 'Kipaza-op kisichogeuza', 'aop-follower': 'Kipaza-op kifuatilizi', 'aop-sum': 'Kipaza-op kijumlishi', 'aop-diff': 'Kipaza-op kiondoshi', 'aop-int': 'Kipaza-op kiunganishi', 'aop-cmp': 'Kipaza-op kilinganishi' };
const ar: N = { 'aop-inv': 'مضخم عمليات عاكس', 'aop-noninv': 'مضخم عمليات غير عاكس', 'aop-follower': 'مضخم عمليات تابع', 'aop-sum': 'مضخم عمليات جامع', 'aop-diff': 'مضخم عمليات طارح', 'aop-int': 'مضخم عمليات مكامل', 'aop-cmp': 'مضخم عمليات مقارن' };
const ALL: Record<string, N> = { fr, en, de, es, pt, sw, ar };
export const aopName = (id: AopId, lang: string) => (ALL[lang] ?? fr)[id];
