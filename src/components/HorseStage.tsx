import { preload } from 'react-dom';
import { FIRST_FRAME, frameUrl, FRAME_HEIGHT, FRAME_WIDTH } from '../hooks/horseFrames';

/**
 * Canvas for the scroll-driven horse; motion lives in hooks/horseSequence.ts.
 * The frames are cut from the source video by scripts/extract-gallop.py.
 */
export function HorseStage() {
  preload(frameUrl(FIRST_FRAME), { as: 'image', fetchPriority: 'high' });
  return (
    <div id="horse" aria-hidden="true">
      <canvas width={FRAME_WIDTH} height={FRAME_HEIGHT} />
    </div>
  );
}
