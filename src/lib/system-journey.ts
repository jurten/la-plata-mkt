/*
 * Geometry for "El sistema completo". Everything is measured along the journey
 * ("at") and across it ("cross"), so one set of functions serves the horizontal
 * desktop bands and the vertical rows on phones and tablets.
 */
export type Span = { at: number; size: number };
export type RoutePoint = { at: number; cross: number };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const fixed = (value: number) => Number(value.toFixed(2));

/** Lays the bands end to end. `open` sums to 1, so the total never changes. */
export function layoutBands(open: number[], total: number, openSize: number): Span[] {
  const closed = (total - openSize) / (open.length - 1);
  let at = 0;
  return open.map(amount => {
    const span = { at, size: closed + (openSize - closed) * amount };
    at += span.size;
    return span;
  });
}

/** Progress counts bands: 2.5 is halfway through the third one. */
export function positionAt(spans: Span[], progress: number): number {
  const index = clamp(Math.floor(progress), 0, spans.length - 1);
  return spans[index].at + spans[index].size * clamp(progress - index, 0, 1);
}

/** One node in the middle of each band, alternating between both sides of the lane. */
export function buildRoute(spans: Span[], [near, far]: [number, number]): RoutePoint[] {
  const last = spans[spans.length - 1];
  const middle = (near + far) / 2;
  return [
    { at: 0, cross: middle },
    ...spans.map((span, index) => ({ at: span.at + span.size / 2, cross: index % 2 ? near : far })),
    { at: last.at + last.size, cross: middle },
  ];
}

/** Matches the curve drawn by routePath, whose handles sit at thirds. */
export function crossAt(route: RoutePoint[], at: number): number {
  const next = route.findIndex((point, index) => index > 0 && at <= point.at);
  if (next < 0) return route[route.length - 1].cross;
  const a = route[next - 1];
  const b = route[next];
  const t = clamp((at - a.at) / (b.at - a.at || 1), 0, 1);
  return a.cross + (b.cross - a.cross) * t * t * (3 - 2 * t);
}

const pair = (vertical: boolean) => (at: number, cross: number) =>
  vertical ? `${fixed(cross)} ${fixed(at)}` : `${fixed(at)} ${fixed(cross)}`;

export function routePath(route: RoutePoint[], vertical: boolean): string {
  const p = pair(vertical);
  return route.slice(1).reduce((path, b, index) => {
    const a = route[index];
    const third = (b.at - a.at) / 3;
    return `${path}C${p(a.at + third, a.cross)} ${p(b.at - third, b.cross)} ${p(b.at, b.cross)}`;
  }, `M${p(route[0].at, route[0].cross)}`);
}

/** The liquid behind the light: its rounded front is pulled to a tip at the light. */
export function floodPath(at: number, cross: number, breadth: number, reach: number, vertical: boolean): string {
  const p = pair(vertical);
  const back = at - Math.min(reach, at);
  const shoulder = back + (at - back) * .62;
  return `M${p(0, 0)}L${p(back, 0)}C${p(shoulder, 0)} ${p(at, cross * .45)} ${p(at, cross)}`
    + `C${p(at, cross + (breadth - cross) * .55)} ${p(shoulder, breadth)} ${p(back, breadth)}L${p(0, breadth)}Z`;
}
