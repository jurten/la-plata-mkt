import { describe, expect, it } from 'vitest';
import { buildRoute, crossAt, floodPath, layoutBands, positionAt, routePath } from '../../src/lib/system-journey';

const spans = layoutBands([0, 0, 1, 0, 0, 0, 0], 1300, 460);

describe('geometría del recorrido del sistema', () => {
  it('reparte siempre el ancho completo, también a mitad de una apertura', () => {
    for (const open of [[0, 0, 1, 0, 0, 0, 0], [.3, 0, .1, .6, 0, 0, 0]]) {
      const bands = layoutBands(open, 1300, 460);
      expect(bands[6].at + bands[6].size).toBeCloseTo(1300);
      bands.slice(1).forEach((band, index) => expect(band.at).toBeCloseTo(bands[index].at + bands[index].size));
    }
    expect(spans[2].size).toBe(460);
  });

  it('convierte el avance en una posición continua entre etapas', () => {
    expect(positionAt(spans, 0)).toBe(0);
    expect(positionAt(spans, 2.5)).toBeCloseTo(spans[2].at + 230);
    expect(positionAt(spans, 2.99999)).toBeCloseTo(positionAt(spans, 3), 1);
    expect(positionAt(spans, 7)).toBeCloseTo(1300);
  });

  it('mantiene la luz sobre la línea dibujada', () => {
    const route = buildRoute(spans, [60, 160]);
    expect(route).toHaveLength(9);
    for (const point of route) expect(crossAt(route, point.at)).toBeCloseTo(point.cross);
    // Halfway between two nodes the symmetric curve crosses the middle of the lane.
    expect(crossAt(route, (route[3].at + route[4].at) / 2)).toBeCloseTo(110);
    expect(routePath(route, false).match(/C/g)).toHaveLength(8);
  });

  it('dibuja el mismo recorrido en vertical con los ejes invertidos', () => {
    const route = buildRoute(spans, [60, 160]);
    expect(routePath(route, false)).toMatch(/^M0 110/);
    expect(routePath(route, true)).toMatch(/^M110 0/);
  });

  it('el líquido nunca retrocede por detrás del inicio y llena hasta el borde', () => {
    expect(floodPath(20, 90, 500, 200, false)).toMatch(/^M0 0L0 0C/);
    expect(floodPath(1300, 90, 500, 0, false)).toContain('L1300 0');
  });
});
