import { Stage } from '../components/Stage';
import { pageMetadata } from '../lib/metadata';

export const metadata = pageMetadata({
  title: 'StudioCannelle® — We Add Spice to Your Brand',
  description:
    'StudioCannelle is a Mumbai creative studio for branding, packaging, UI/UX design, websites and content that give your brand more character.',
  path: '/',
});

export default function Page() {
  return (
    <>
      <div id="scroller" />
      <Stage />
    </>
  );
}
