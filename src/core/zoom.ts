// Zoom de l'établi : k est le grossissement, (x, y) le décalage du centre par rapport au cadrage de la vue.
export interface Zoom { k: number; x: number; y: number }
type Pt = [number, number];
export const clampK = (k: number) => Math.min(8, Math.max(0.4, k));

// Pincement à deux doigts : le point du dessin situé entre les doigts les suit.
// size : largeur et hauteur du cadrage à 100 % ; box : le dessin à l'écran ; from et to : les deux doigts avant et après.
export function pinch(z: Zoom, [bw, bh]: Pt, box: { left: number; top: number; width: number; height: number }, from: [Pt, Pt], to: [Pt, Pt]): Zoom {
  const gap = ([a, b]: [Pt, Pt]) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const mid = ([a, b]: [Pt, Pt]): Pt => [(a[0] + b[0]) / 2 - box.left - box.width / 2, (a[1] + b[1]) / 2 - box.top - box.height / 2];
  const k = clampK(z.k * (gap(from) ? gap(to) / gap(from) : 1));
  const s = Math.min(box.width * z.k / bw, box.height * z.k / bh); // pixels par unité du dessin (xMidYMid meet)
  const s2 = s * k / z.k, a = mid(from), b = mid(to);
  return { k, x: z.x + a[0] / s - b[0] / s2, y: z.y + a[1] / s - b[1] / s2 };
}
