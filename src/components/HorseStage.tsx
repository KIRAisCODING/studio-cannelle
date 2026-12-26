/**
 * Layers for the scroll-driven horse; motion lives in hooks/horseSequence.ts.
 * The art is cut from the reference image by scripts/extract-horse.py.
 */
const DIR = '/assets/horse-run';
const SRC_SET = `${DIR}/horse-1000.webp 1000w, ${DIR}/horse-2000.webp 2000w`;
const SIZES = '(orientation: portrait) 110vw, 62vw';

export function HorseStage() {
  return (
    <div id="horse" aria-hidden="true">
      <div className="hr-sky" />
      <div className="hr-layer hr-shadow">
        <img src={`${DIR}/shadow.webp`} alt="" fetchPriority="high" />
      </div>
      <div className="hr-layer hr-body">
        <img className="hr-trail" src={`${DIR}/trail.webp`} alt="" />
        <img
          src={`${DIR}/horse-2000.webp`}
          srcSet={SRC_SET}
          sizes={SIZES}
          alt=""
          fetchPriority="high"
        />
      </div>
    </div>
  );
}
