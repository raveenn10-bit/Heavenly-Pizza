import { Composition } from "remotion";
import { HeavenlyPizzaBrandReveal, MOMENTS, Shutter } from "./HeavenlyPizzaBrandReveal";

const base = { component: HeavenlyPizzaBrandReveal, durationInFrames: 105, fps: 30 } as const;

/** One film, three shapes. Every scene reads its layout from the frame it is given. */
export const Root = () => (
  <>
    <Composition id="HeavenlyPizzaBrandReveal" {...base} width={1920} height={1080} />
    <Composition id="HeavenlyPizzaBrandReveal-Mobile" {...base} width={1080} height={1920} />
    <Composition id="HeavenlyPizzaBrandReveal-Square" {...base} width={1080} height={1080} />
    {/* rendered by render.mjs only */}
    {([["Desktop", 1920, 1080], ["Mobile", 1080, 1920], ["Square", 1080, 1080]] as const).map(([n, width, height]) => (
      <Composition key={n} id={`Shutter-${n}`} component={Shutter} durationInFrames={MOMENTS.length} fps={30} width={width} height={height} />
    ))}
  </>
);
