// Analyseur S-expression (format texte de KiCad 6+). Itératif : pas de dépassement de pile sur fichiers profonds.
export type Node = string | Node[];
export function parseSexpr(src: string): Node[] {
  const stack: Node[][] = [[]]; const n = src.length; let i = 0;
  while (i < n) {
    const c = src.charCodeAt(i);
    if (c === 40) { stack.push([]); i++; }
    else if (c === 41) { if (stack.length < 2) throw new Error('Parenthèse fermante inattendue'); const l = stack.pop()!; stack[stack.length - 1].push(l); i++; }
    else if (c === 34) {
      let j = i + 1, s = '';
      while (j < n && src.charCodeAt(j) !== 34) { if (src[j] === '\\' && j + 1 < n) { j++; s += src[j] === 'n' ? '\n' : src[j]; } else s += src[j]; j++; }
      if (j >= n) throw new Error('Chaîne non terminée'); stack[stack.length - 1].push(s); i = j + 1;
    } else if (c <= 32) i++;
    else { let j = i; while (j < n) { const d = src.charCodeAt(j); if (d <= 32 || d === 40 || d === 41 || d === 34) break; j++; } stack[stack.length - 1].push(src.slice(i, j)); i = j; }
  }
  if (stack.length !== 1 || !Array.isArray(stack[0][0])) throw new Error('Parenthèses non équilibrées ou fichier vide');
  return stack[0][0] as Node[];
}
export const find = (n: Node[] | undefined, tag: string): Node[] | undefined => n?.find((c): c is Node[] => Array.isArray(c) && c[0] === tag);
export const all = (n: Node[] | undefined, tag: string): Node[][] => (n ?? []).filter((c): c is Node[] => Array.isArray(c) && c[0] === tag);
export const str = (n: Node | undefined): string => (typeof n === 'string' ? n : '');
export const num = (n: Node | undefined, d = 0): number => { const v = typeof n === 'string' ? parseFloat(n) : NaN; return Number.isFinite(v) ? v : d; };
