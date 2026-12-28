import { describe, expect, it } from 'vitest';
import { getTranslator } from '../../src/lib/i18n';
import { getSystemStages } from '../../src/lib/system-stages';
import { beatAt, getSystemStory, TIMELINE } from '../../src/lib/system-story';

describe('historia del sistema completo', () => {
  it('da a cada etapa un momento y tiempo para leer su último suceso', () => {
    const t = getTranslator('/');
    expect(TIMELINE).toHaveLength(getSystemStages(t).length);
    expect(getSystemStory(t).moments).toHaveLength(TIMELINE.length);
    for (const { stay, beats } of TIMELINE) {
      expect([...beats].sort((a, b) => a - b)).toEqual(beats);
      expect(stay - beats[beats.length - 1]).toBeGreaterThanOrEqual(1400);
    }
  });

  it('cuenta los sucesos que ya ocurrieron', () => {
    expect(beatAt(3, 0)).toBe(0);
    expect(beatAt(3, TIMELINE[3].beats[1])).toBe(2);
    expect(beatAt(3, TIMELINE[3].stay)).toBe(TIMELINE[3].beats.length);
  });

  it('traduce toda la historia al inglés', () => {
    const read = (value: unknown): string[] => (Array.isArray(value) ? value.flatMap(read) : typeof value === 'string' ? [value] : []);
    const spanish = Object.values(getSystemStory(getTranslator('/'))).flatMap(read);
    const english = Object.values(getSystemStory(getTranslator('/en/'))).flatMap(read);
    const same = new Set(spanish.filter((text, index) => text === english[index]));
    // Only names, numbers and brands read the same in both languages.
    const neutral = /^(\d[\d: ]*|[A-Z]{2}|Meta Ads|WhatsApp|Sofía Méndez|Martín Ríos|Lucía Paz|Estudio Vera|Tomás Cabral|Ana Quiroga|Bruno Sala|Nora Díaz)$/;
    expect([...same].filter(text => !neutral.test(text))).toEqual([]);
  });
});
