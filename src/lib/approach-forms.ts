/** One piece of liquid chrome and the three forms it takes in Enfoque. */
export const FORMS = ['marketing', 'technology', 'method'] as const;
export type Form = (typeof FORMS)[number];
export const FORM_EVENT = 'lpm:approach-form';

export interface Film {
  from: Form;
  to: Form;
  frames: number;
  /** Playing time in milliseconds. */
  time: number;
  /** Frame width over height. */
  ratio: number;
  /** Frame height relative to the square the forms stand in: the crash needs room to splash. */
  reach: number;
  /** Frame height in pixels on large and small screens. */
  heights: readonly [number, number];
}

/**
 * Marketing melts into technology; then the megaphone crashes into the computer
 * and LPM appears once the metal clears. Every film also plays backwards.
 */
export const FILMS: Record<string, Film> = {
  'marketing-technology': { from: 'marketing', to: 'technology', frames: 44, time: 1700, ratio: 1, reach: 1, heights: [960, 600] },
  'technology-method': { from: 'technology', to: 'method', frames: 72, time: 3200, ratio: 16 / 9, reach: 1.5, heights: [800, 480] },
  'method-marketing': { from: 'method', to: 'marketing', frames: 44, time: 1700, ratio: 1, reach: 1, heights: [960, 600] },
};
