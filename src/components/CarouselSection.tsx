import { PROJECTS } from '../data/projects';

export function CarouselSection({ activeIndex = 0 }: { activeIndex?: number }) {
  const active = PROJECTS[activeIndex] || PROJECTS[0];

  return (
    <>
      <div id="carousel">
        <canvas id="cg" />
        {/* Shown only without WebGL. Lazy and hidden, so otherwise it is never fetched. */}
        <img className="flatShot" src={active.poster} alt={`${active.name} project`} loading="lazy" />
        <div className="hit" data-c="[VIEW]" />
        <ul className="pl" id="pl">
          {PROJECTS.map((project, i) => {
            const d = Math.min(
              Math.abs(i - activeIndex),
              PROJECTS.length - Math.abs(i - activeIndex)
            );
            return (
              <li
                key={project.id}
                className={d === 0 ? 'on' : undefined}
                style={{ transform: `translateX(${Math.max(0, 40 - 13 * d)}px)` }}
              >
                <img src={project.poster} alt="" />
                <span>
                  {String(i + 1).padStart(2, '0')}. {project.name.toUpperCase()}
                </span>
              </li>
            );
          })}
        </ul>
        <div id="info">
          <div className="pm" id="pm">
            <div>
              {String(activeIndex + 1).padStart(2, '0')}.
              <br />
              {active.name}
            </div>
            <div>
              <i>Client</i>
              {active.name}
            </div>
            <div>
              <i>Year</i>
              {active.year}
            </div>
            <div>
              <i>Type</i>
              {active.category}
            </div>
            <div>Made by Studio Cannelle</div>
          </div>
          <div className="vp">
            <b>VISIT PROJECT</b>
          </div>
        </div>
      </div>
      <div
        className="lab mono"
        id="wl"
        style={{ left: '2.4vw', bottom: '6.5vh', opacity: 0 }}
      >
        Lockin / Website
      </div>
    </>
  );
}
