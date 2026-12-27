/** One line of a statement, placed in the space around the horse. */
export interface Line {
  text: string;
  /** Where the line is pinned across the stage (0–1), and which of its edges sits there. */
  x: number;
  anchor: 'left' | 'centre' | 'right';
  /** Height of its middle (0–1). */
  y: number;
  /** Type size as a share of the stage width. */
  size: number;
  /** In front of the horse, or behind it. Only front lines cross the body, never the face. */
  front: boolean;
  ink: 'cream' | 'black';
}

export interface PhilosophyStop {
  name: string;
  lines: Line[];
  description: string;
  /** The steady reading spot for the number and description (0–1). */
  note: { x: number; y: number };
  /** Roll of the orbit at this angle, in degrees: the camera leaning as it travels. */
  roll: number;
  image: { src: string; width: number; height: number; alt: string };
}

export const PHILOSOPHY_STOPS: PhilosophyStop[] = [
  {
    name: 'Instinct',
    lines: [
      { text: 'Everything', x: 0.03, anchor: 'left', y: 0.29, size: 0.066, front: true, ink: 'cream' },
      { text: 'begins with', x: 0.97, anchor: 'right', y: 0.44, size: 0.045, front: false, ink: 'black' },
      { text: 'instinct.', x: 0.04, anchor: 'left', y: 0.7, size: 0.11, front: true, ink: 'cream' },
    ],
    description: 'Every brand has something that sets it apart. We find it, define it and build from there.',
    note: { x: 0.035, y: 0.43 },
    roll: -7,
    image: { src: '/assets/philosophy/01.webp', width: 735, height: 976, alt: 'Black horse seen from behind, head turned to the right' },
  },
  {
    name: 'Craft',
    lines: [
      { text: 'Character', x: 0.03, anchor: 'left', y: 0.29, size: 0.058, front: false, ink: 'black' },
      { text: 'is built,', x: 0.97, anchor: 'right', y: 0.34, size: 0.058, front: false, ink: 'black' },
      { text: 'not borrowed.', x: 0.5, anchor: 'centre', y: 0.755, size: 0.074, front: true, ink: 'cream' },
    ],
    description: 'Good ideas deserve thoughtful execution. Every detail has a reason, every choice has a purpose.',
    note: { x: 0.745, y: 0.46 },
    roll: 9,
    image: { src: '/assets/philosophy/02.webp', width: 736, height: 1104, alt: 'Close view of the black horse’s face, mane in motion' },
  },
  {
    name: 'Momentum',
    lines: [
      { text: 'Never built', x: 0.97, anchor: 'right', y: 0.31, size: 0.056, front: false, ink: 'cream' },
      { text: 'to stand', x: 0.02, anchor: 'left', y: 0.66, size: 0.092, front: true, ink: 'cream' },
      { text: 'still.', x: 0.98, anchor: 'right', y: 0.69, size: 0.125, front: true, ink: 'cream' },
    ],
    description: 'Brands evolve. We create identities and digital experiences that evolve with them.',
    note: { x: 0.035, y: 0.34 },
    roll: -11,
    image: { src: '/assets/philosophy/03.webp', width: 736, height: 920, alt: 'Black horse seen from behind, head turned to the left' },
  },
  {
    name: 'Presence',
    lines: [
      { text: 'Leave a', x: 0.03, anchor: 'left', y: 0.29, size: 0.07, front: false, ink: 'black' },
      { text: 'mark', x: 0.03, anchor: 'left', y: 0.46, size: 0.12, front: false, ink: 'black' },
      { text: 'without', x: 0.97, anchor: 'right', y: 0.53, size: 0.072, front: false, ink: 'black' },
      { text: 'saying a word.', x: 0.5, anchor: 'centre', y: 0.735, size: 0.08, front: true, ink: 'cream' },
    ],
    description: 'We create brands that are hard to overlook and even harder to forget.',
    note: { x: 0.745, y: 0.27 },
    roll: 4,
    image: { src: '/assets/philosophy/04.webp', width: 736, height: 1313, alt: 'Black horse rearing with its front legs raised' },
  },
];
