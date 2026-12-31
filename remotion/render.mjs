// npm run render: draws every shutter sample, then blends and encodes. BROWSER=/path/to/chrome to use your own.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
const run = (c, a) => execFileSync(c, a, { stdio: "inherit" });
run("python3", ["tools/sound.py"]);
const browser = process.env.BROWSER ? [`--browser-executable=${process.env.BROWSER}`] : [];
// the shutter counts, straight from the film's own code
mkdirSync("out/tmp", { recursive: true });
const { build } = await import("esbuild");
await build({ entryPoints: ["src/HeavenlyPizzaBrandReveal.tsx"], bundle: true, platform: "node", format: "esm", packages: "external", jsx: "automatic", outfile: "out/tmp/film.mjs" });
writeFileSync("out/tmp/counts.json", JSON.stringify((await import("./out/tmp/film.mjs")).COUNTS));
for (const n of process.argv.slice(2).length ? process.argv.slice(2) : ["Desktop", "Mobile", "Square"]) {
  const dir = `out/tmp/${n}`;
  run("npx", ["remotion", "render", "src/index.ts", `Shutter-${n}`, dir, "--sequence", "--image-format=jpeg", "--jpeg-quality=96", "--log=error", ...browser]);
  run("python3", ["tools/encode.py", n, dir]);
}
