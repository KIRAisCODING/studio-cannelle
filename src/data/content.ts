import { SITE } from '../config/site';

/* The footer's details, as supplied in the footer design. */
export const FOOTER_CONTACTS = [
  { name: 'Harsheel Chawda', phone: '+91 81693 31676' },
  { name: 'Meet Pardeshi', phone: '+91 93243 40861' },
];
/** Add each address here; until then the name shows without a link. */
export const SOCIAL_LINKS = [
  { label: 'Threads', href: '' },
  { label: 'LinkedIn', href: '' },
  { label: 'X.com', href: '' },
  { label: 'Instagram', href: '' },
];

export const ASSETS = {
  star: '/assets/images/star.png',
  couponMark: '/assets/images/coupon-mark.png',
  phil: [
    '/assets/images/phil-1.jpg',
    '/assets/images/phil-2.jpg',
    '/assets/images/phil-3.jpg',
    '/assets/images/phil-4.jpg',
  ],
};

export const TAG_WORDS = ['WE', 'ADD', 'SPICE', 'TO', 'YOUR', 'BRAND'];

export const NAV_ITEMS = ['HOME', 'WORK', 'SERVICES', 'STUDIO', 'CONTACT'];

const NAV_HREFS: Record<string, string> = { HOME: '/', WORK: '/work', SERVICES: '/services', STUDIO: '/studio', CONTACT: '/contact' };
export const navHref = (item: string) => NAV_HREFS[item] ?? '/';

export const INTRO_TEXT =
  'Studio Cannelle is a Creative Agency of bold {1} creators that make you stand out and increase online presence globally with {2} cutting edge technology.';

export interface Service {
  title: string;
  /** One line under the title on /services. */
  blurb: string;
  items: string[];
  /** Hover visual and its pixel size. Automation has none until there is real work to show. */
  image?: { src: string; width: number; height: number; alt: string };
}

export interface ProcessStep {
  verb: string;
  num: string;
  name: string;
  heading: string;
  tagline: string;
  col2: [string, string];
  col3: string;
}

export interface ServiceOption {
  num: string;
  value: string;
  meta: string;
}

export const SERVICES: Service[] = [
  {
    title: 'Creative Direction',
    image: { src: '/assets/services/creative-direction-poster.webp', width: 928, height: 1313, alt: 'Red poster with a black rear view of a Porsche 911, Japanese lettering and the line Crafted by legacy' },
    blurb: 'Ideas, art direction and campaigns that give a brand its point of view.',
    items: [
      'Art Direction',
      'Campaign Concepts',
      'Visuals',
      'Social Media Systems',
      'Photography Direction',
      'Launch Campaigns',
    ],
  },
  {
    title: 'Branding',
    image: { src: '/assets/services/branding-biour-pack.webp', width: 1400, height: 1240, alt: 'Biour Pack identity across paper bags, cups, sleeves and printed stationery in green, cream and maroon' },
    blurb: 'Identities built to be recognised, from the first logo to the last guideline.',
    items: [
      'Logo Design',
      'Identity Systems',
      'Moodboards',
      'Brand Guidelines',
      'Brand Books',
      'Business Cards',
    ],
  },
  {
    title: 'UI/UX Design',
    image: { src: '/assets/services/ui-ux-website.webp', width: 1280, height: 704, alt: 'Shortlist pricing page with Free and Pro plans, shown in a browser over a colourful gradient' },
    blurb: 'Websites and digital experiences that look sharp and feel easy to use.',
    items: [
      'Website Design',
      'Website Redesigns',
      'Landing Pages',
      'Development',
      'Motion Design',
      'Responsive Design',
    ],
  },
  {
    title: 'Content',
    image: { src: '/assets/services/content-campaign-grid.webp', width: 933, height: 1400, alt: 'Grid of nine orange and cream social posts for Biour Pack’s paper packaging' },
    blurb: 'Words, pictures and campaigns that keep a brand worth following.',
    items: [
      'Content Strategy',
      'Copywriting',
      'Social Media Content',
      'Photography',
      'Video and Reels',
      'Promotional Creatives',
    ],
  },
  {
    title: 'Packaging Design',
    image: { src: '/assets/services/packaging-cups.webp', width: 383, height: 512, alt: 'Three stacked black-and-white printed food tubs on a dark background' },
    blurb: 'Packaging that earns its place on the shelf and in the hand.',
    items: [
      'Packaging Concepts',
      'Label Design',
      'Box and Pouch Design',
      'Print-ready Artwork',
      'Product Mockups',
    ],
  },
  {
    title: 'Automation',
    blurb: 'Intelligent digital workflows and systems that take the busywork off your team.',
    items: [
      'Workflow Automation',
      'AI-Powered Integrations',
      'Business Process Automation',
      'API & Platform Integrations',
      'Custom Digital Workflows',
    ],
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    verb: 'UNDERSTAND',
    num: '01.',
    name: 'The First Taste',
    heading: '01 / THE FIRST TASTE',
    tagline: 'Listen. Understand. Discover.',
    col2: [
      'Every good project starts with a conversation.',
      "We get to know your business, understand your audience, uncover your challenges and figure out what you're really trying to achieve.",
    ],
    col3: 'Before we think about how things should look, we want to understand what they need to do.',
  },
  {
    verb: 'STRATEGISE',
    num: '02.',
    name: 'The Recipe',
    heading: '02 / THE RECIPE',
    tagline: 'Research. Strategise. Define.',
    col2: [
      'With a clearer understanding of your business, we start building the creative direction.',
      'We explore opportunities, study the landscape, define the direction and establish the ingredients that will make your brand or digital experience distinct.',
    ],
    col3: 'This is where the thinking takes shape.',
  },
  {
    verb: 'CREATE',
    num: '03.',
    name: 'The Kitchen',
    heading: '03 / THE KITCHEN',
    tagline: 'Explore. Create. Experiment.',
    col2: [
      'Time to bring the ideas to life.',
      'From visual explorations and identity systems to website layouts and interactive experiences, we turn strategy into tangible creative work.',
    ],
    col3: 'We experiment, refine and push the boundaries until everything feels right.',
  },
  {
    verb: 'LAUNCH',
    num: '04.',
    name: 'Taste Test',
    heading: '04 / THE TASTE TEST',
    tagline: 'Review. Refine. Perfect.',
    col2: [
      'Good work deserves a second look.',
      'We bring the work back to the table, gather your feedback, refine the details and make sure every element works together as intended.',
    ],
    col3: "It's a collaborative process, with clear communication and thoughtful iterations along the way.",
  },
];

export const SERVICE_OPTIONS: ServiceOption[] = [
  { num: '01', value: 'Branding', meta: 'LOGOS · SYSTEMS · GUIDELINES' },
  { num: '02', value: 'Packaging Design', meta: 'LABELS · BOXES · MOCKUPS' },
  { num: '03', value: 'UI/UX Design', meta: 'WEB · APPS · MOTION' },
  { num: '04', value: 'Content', meta: 'COPY · SOCIAL · VIDEO' },
  { num: '05', value: 'Creative Direction', meta: 'CAMPAIGNS · VISUALS · ART' },
  { num: '06', value: 'Automation', meta: 'WORKFLOWS · AI · APIS' },
  { num: '07', value: 'Something else', meta: 'TELL US THE RECIPE' },
];

export const openMailto = (subject: string, body?: string) => {
  window.location.href =
    'mailto:' +
    SITE.email +
    '?subject=' +
    encodeURIComponent(subject) +
    (body ? '&body=' + encodeURIComponent(body) : '');
};
