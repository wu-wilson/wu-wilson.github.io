import type { Point, Stroke } from '../types/doodle';

export const NP = 12;
export const NS = 18;

export const seg = (x1: number, y1: number, x2: number, y2: number): Stroke =>
  Array.from({ length: NP }, (_, i): Point => [
    x1 + ((x2 - x1) * i) / (NP - 1),
    y1 + ((y2 - y1) * i) / (NP - 1),
  ]);

/**
 * An elliptical arc sampled into `NP` points, running clockwise from one angle to another.
 * @param cx - Centre x
 * @param cy - Centre y
 * @param rx - Horizontal radius
 * @param ry - Vertical radius
 * @param from - Start angle in degrees, 0 pointing right and 90 down
 * @param to - End angle in degrees, past `from`
 * @returns The stroke's `NP` points
 */
export const arc = (cx: number, cy: number, rx: number, ry: number, from: number, to: number): Stroke =>
  Array.from({ length: NP }, (_, i): Point => {
    const a = ((from + ((to - from) * i) / (NP - 1)) * Math.PI) / 180;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });

export const ell = (cx: number, cy: number, rx: number, ry: number): Stroke =>
  arc(cx, cy, rx, ry, -90, 270);

export const circle = (cx: number, cy: number, r: number): Stroke => ell(cx, cy, r, r);

export const collapse = (x: number, y: number): Stroke =>
  Array.from({ length: NP }, (): Point => [x, y]);

export const poly = (...pts: Point[]): Stroke => {
  const d: number[] = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    d.push(l);
    total += l;
  }
  const out: Stroke = [];
  for (let k = 0; k < NP; k++) {
    const target = (total * k) / (NP - 1);
    let acc = 0;
    let i = 0;
    while (i < d.length - 1 && acc + d[i] < target) {
      acc += d[i];
      i++;
    }
    const f = d[i] ? Math.min(1, (target - acc) / d[i]) : 0;
    out.push([
      pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f,
      pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f,
    ]);
  }
  return out;
};

export const box = (x: number, y: number, w: number, h: number): Stroke =>
  poly([x + w / 2, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y], [x + w / 2, y]);

export const extent = (pts: Point[]): number => {
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  for (const [x, y] of pts) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  return x1 - x0 + (y1 - y0);
};

export const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));

export const smoothstep = (t: number): number => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};

export const strokePath = (pts: Point[], sharp: boolean): string => {
  let d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
  if (sharp) {
    for (let i = 1; i < pts.length; i++) {
      d += ' L' + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1);
    }
    return d;
  }
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    d += ' Q' + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1) + ' ' + mx.toFixed(1) + ' ' + my.toFixed(1);
  }
  d += ' L' + pts[pts.length - 1][0].toFixed(1) + ' ' + pts[pts.length - 1][1].toFixed(1);
  return d;
};
