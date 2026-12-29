import { JsonLd } from '../components/site/JsonLd';
import { Stage } from '../components/Stage';
import { pageMetadata } from '../lib/metadata';

const PAGE = {
  path: '/',
  name: 'StudioCannelle® — We Add Spice to Your Brand',
  description:
    'StudioCannelle is a Mumbai creative studio for branding, packaging, UI/UX design, websites and content that give your brand more character.',
};

export const metadata = pageMetadata({ title: PAGE.name, description: PAGE.description, path: PAGE.path });

export default function Page() {
  return (
    <>
      <JsonLd {...PAGE} />
      <div id="scroller" />
      <Stage />
    </>
  );
}
