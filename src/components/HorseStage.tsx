import { FRAME_HEIGHT, FRAME_WIDTH } from '../hooks/gallopHorse';

/** The galloping horse; frames are picked by hooks/gallopHorse.ts from scroll position. */
export function HorseStage() {
  return (
    <div id="horse" aria-hidden="true">
      <div id="hz">
        <canvas id="hc" width={FRAME_WIDTH} height={FRAME_HEIGHT} />
      </div>
    </div>
  );
}
