import { PageShell } from '../../components/site/PageShell';
import { ProjectClip } from '../../components/site/ProjectClip';
import { PROJECTS } from '../../data/projects';
import { pageMetadata } from '../../lib/metadata';

export const metadata = pageMetadata({
  title: 'Selected Work — StudioCannelle',
  description:
    'Website projects by StudioCannelle, including Lockin, Shortlist and Bombay Bug. Watch each one in motion, then start something similar for your own brand.',
  path: '/work',
});

export default function WorkPage() {
  return (
    <PageShell current="WORK">
      <div className="lede">
        <h1>Selected work</h1>
        <p>Websites we have made, shown as they move.</p>
      </div>
      <ul className="workGrid">
        {PROJECTS.map((project) => (
          <li key={project.id}>
            <ProjectClip video={project.video} poster={project.poster} label={`Screen recording of the ${project.name} website`} />
            <h2>{project.name}</h2>
            <p>{project.category} · {project.year}</p>
          </li>
        ))}
      </ul>
      <div className="ctaRow">
        <a className="cta solid" href="/contact" data-cta="work-start-something-similar">Start something similar ↗</a>
      </div>
    </PageShell>
  );
}
