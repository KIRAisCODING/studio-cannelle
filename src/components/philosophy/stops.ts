export interface PhilosophyStop {
  name: string;
  description: string;
  side: 'left' | 'right';
  image: { src: string; width: number; height: number; alt: string };
}

export const PHILOSOPHY_STOPS: PhilosophyStop[] = [
  {
    name: 'Instinct',
    description: 'Every brand has something that sets it apart. We find it, define it and build from there.',
    side: 'left',
    image: { src: '/assets/philosophy/01.webp', width: 735, height: 976, alt: 'Black horse seen from behind, head turned to the right' },
  },
  {
    name: 'Craft',
    description: 'Good ideas deserve thoughtful execution. Every detail has a reason, every choice has a purpose.',
    side: 'right',
    image: { src: '/assets/philosophy/02.webp', width: 736, height: 1104, alt: 'Close view of the black horse’s face, mane in motion' },
  },
  {
    name: 'Momentum',
    description: 'Brands evolve. We create identities and digital experiences that evolve with them.',
    side: 'right',
    image: { src: '/assets/philosophy/03.webp', width: 736, height: 920, alt: 'Black horse seen from behind, head turned to the left' },
  },
  {
    name: 'Presence',
    description: 'We create brands that are hard to overlook and even harder to forget.',
    side: 'left',
    image: { src: '/assets/philosophy/04.webp', width: 736, height: 1313, alt: 'Black horse rearing with its front legs raised' },
  },
];
