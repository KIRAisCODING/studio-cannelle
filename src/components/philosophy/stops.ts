export interface PhilosophyStop {
  name: string;
  headline: string;
  description: string;
  phrase: string;
  side: 'left' | 'right';
  image: { src: string; width: number; height: number; alt: string };
  /** Matches the red of the photograph the horse was cut from. */
  background: string;
}

export const PHILOSOPHY_STOPS: PhilosophyStop[] = [
  {
    name: 'Instinct',
    headline: 'Everything begins with instinct.',
    description:
      'We believe great brands begin with understanding what makes them different. Before the visuals, before the website, before the noise, there is an idea worth believing in. We look beneath the surface to uncover the character, purpose and potential that make a brand truly its own.',
    phrase: 'Know what makes you different.',
    side: 'left',
    image: { src: '/assets/philosophy/01.webp', width: 735, height: 976, alt: 'Black horse seen from behind, head turned to the right' },
    background: 'linear-gradient(100deg, #69000a, #83000f)',
  },
  {
    name: 'Craft',
    headline: 'Character is built, not borrowed.',
    description:
      'Distinctiveness lives in the details. We bring strategy to life through thoughtful identities, expressive visuals and carefully considered digital experiences. Every decision has a purpose. Every element contributes to a bigger picture.',
    phrase: 'Make every detail matter.',
    side: 'right',
    image: { src: '/assets/philosophy/02.webp', width: 736, height: 1104, alt: 'Close view of the black horse’s face, mane in motion' },
    background: 'linear-gradient(100deg, #821f19, #96291f)',
  },
  {
    name: 'Momentum',
    headline: 'Never built to stand still.',
    description:
      'Brands are living things. They evolve, adapt and move forward. We create identities and digital experiences that are built to grow with the businesses behind them, helping them stay relevant without losing what makes them distinct.',
    phrase: 'Always moving forward.',
    side: 'right',
    image: { src: '/assets/philosophy/03.webp', width: 736, height: 920, alt: 'Black horse seen from behind, head turned to the left' },
    background: 'linear-gradient(100deg, #780f16, #7b1016)',
  },
  {
    name: 'Presence',
    headline: 'Leave a mark without saying a word.',
    description:
      'The strongest identities don’t need to ask for attention. They command it through confidence, clarity and character. We create work that makes people stop, look, feel something and remember what they experienced.',
    phrase: 'Make your presence unmistakable.',
    side: 'left',
    image: { src: '/assets/philosophy/04.webp', width: 736, height: 1313, alt: 'Black horse rearing with its front legs raised' },
    background: 'linear-gradient(180deg, #730a16 0%, #8c0c1b 50%, #bd0f23 100%)',
  },
];
