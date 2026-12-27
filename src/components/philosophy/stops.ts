export interface PhilosophyStop {
  name: string;
  headline: string;
  description: string;
  /** Which side of the horse the text stands on. */
  side: 'left' | 'right';
  /** Where the horse reaches in the clip's frame at this stop, left and right edges (0–1). */
  horse: [number, number];
  /** Progress at which the statement is on screen, and where its number takes you. */
  shown: [number, number];
  at: number;
  /** Roll of the orbit at this angle, in degrees: the camera leaning as it travels. */
  roll: number;
}

/** Phones and upright tablets get a stable stack. Keep in step with the stylesheet. */
export const STACKED = '(max-width: 760px), (max-width: 1100px) and (orientation: portrait)';

export const PHILOSOPHY_STOPS: PhilosophyStop[] = [
  {
    name: 'Instinct',
    headline: 'Everything begins with instinct.',
    description: 'Every brand has something that sets it apart. We find it, define it and build from there.',
    side: 'right',
    horse: [0, 0.83],
    shown: [0, 0.19],
    at: 0.1,
    roll: -7,
  },
  {
    name: 'Craft',
    headline: 'Character is built, not borrowed.',
    description: 'Good ideas deserve thoughtful execution. Every detail has a reason, every choice has a purpose.',
    side: 'right',
    horse: [0.15, 0.775],
    shown: [0.26, 0.43],
    at: 0.345,
    roll: 9,
  },
  {
    name: 'Momentum',
    headline: 'Never built to stand still.',
    description: 'Brands evolve. We create identities and digital experiences that evolve with them.',
    side: 'right',
    horse: [0.13, 0.755],
    shown: [0.48, 0.67],
    at: 0.58,
    roll: -11,
  },
  {
    name: 'Presence',
    headline: 'Leave a mark without saying a word.',
    description: 'We create brands that are hard to overlook and even harder to forget.',
    side: 'left',
    horse: [0.25, 0.7],
    shown: [0.75, 1],
    at: 0.9,
    roll: 4,
  },
];
