import { Composition } from "remotion";
import { HeavenlyPizzaBrandReveal, COUNTS, Shutter } from "./HeavenlyPizzaBrandReveal";
import { FPS, FRAMES } from "./timing";

const base = { component: HeavenlyPizzaBrandReveal, durationInFrames: FRAMES, fps: FPS } as const;

/** One film, three shapes. Every scene reads its layout from the frame it is given. */
export const Root = () => (
  <>
    <Composition id="HeavenlyPizzaBrandReveal" {...base} width={1920} height={1080} />
    <Composition id="HeavenlyPizzaBrandReveal-Mobile" {...base} width={1080} height={1920} />
    <Composition id="HeavenlyPizzaBrandReveal-Square" {...base} width={1080} height={1080} />
    {/* rendered by render.mjs only */}
    {([["Desktop", 1920, 1080], ["Mobile", 1080, 1920], ["Square", 1080, 1080]] as const).map(([n, width, height]) => (
      <Composition key={n} id={`Shutter-${n}`} component={Shutter} durationInFrames={COUNTS.reduce<number>((a, b) => a + b, 0)} fps={FPS} width={width} height={height} />
    ))}
  </>
);
