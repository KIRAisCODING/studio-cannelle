export interface PhilosophyStop {
  name: string;
  headline: string;
  description: string;
  /** Which side of the horse the text stands on; the horse moves a little the other way. */
  side: 'left' | 'right';
  /** Roll of the orbit at this angle, in degrees: the camera leaning as it travels. */
  roll: number;
  image: { src: string; width: number; height: number; alt: string };
}

/** Phones and upright tablets get a stable stack. Keep in step with the stylesheet. */
export const STACKED = '(max-width: 760px), (max-width: 1100px) and (orientation: portrait)';

export const PHILOSOPHY_STOPS: PhilosophyStop[] = [
  {
    name: 'Instinct',
    headline: 'Everything begins with instinct.',
    side: 'left',
    description: 'Every brand has something that sets it apart. We find it, define it and build from there.',
    roll: -7,
    image: { src: '/assets/philosophy/01.webp', width: 735, height: 976, alt: 'Black horse seen from behind, head turned to the right' },
  },
  {
    name: 'Craft',
    headline: 'Character is built, not borrowed.',
    side: 'right',
    description: 'Good ideas deserve thoughtful execution. Every detail has a reason, every choice has a purpose.',
    roll: 9,
    image: { src: '/assets/philosophy/02.webp', width: 736, height: 1104, alt: 'Close view of the black horse’s face, mane in motion' },
  },
  {
    name: 'Momentum',
    headline: 'Never built to stand still.',
    side: 'left',
    description: 'Brands evolve. We create identities and digital experiences that evolve with them.',
    roll: -11,
    image: { src: '/assets/philosophy/03.webp', width: 736, height: 920, alt: 'Black horse seen from behind, head turned to the left' },
  },
  {
    name: 'Presence',
    headline: 'Leave a mark without saying a word.',
    side: 'right',
    description: 'We create brands that are hard to overlook and even harder to forget.',
    roll: 4,
    image: { src: '/assets/philosophy/04.webp', width: 736, height: 1313, alt: 'Black horse rearing with its front legs raised' },
  },
];

/** How far the horse stands from the middle, as a share of the stage width (positive = right). */
const STAND_ASIDE = 0.085;

export function horseOffset(at: number) {
  const lower = Math.max(0, Math.min(PHILOSOPHY_STOPS.length - 2, Math.floor(at)));
  const t = Math.max(0, Math.min(1, at - lower));
  const of = (i: number) => (PHILOSOPHY_STOPS[i].side === 'left' ? STAND_ASIDE : -STAND_ASIDE);
  return of(lower) * (1 - t) + of(lower + 1) * t;
}
