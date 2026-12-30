// npm run render: draws every shutter sample, then blends and encodes. BROWSER=/path/to/chrome to use your own.
import { execFileSync } from "node:child_process";
const run = (c, a) => execFileSync(c, a, { stdio: "inherit" });
run("python3", ["tools/sound.py"]);
for (const n of process.argv.slice(2).length ? process.argv.slice(2) : ["Desktop", "Mobile", "Square"]) {
  const dir = `out/tmp/${n}`;
  run("npx", ["remotion", "render", "src/index.ts", `Shutter-${n}`, dir, "--sequence", "--image-format=jpeg", "--jpeg-quality=96", "--log=error", ...(process.env.BROWSER ? [`--browser-executable=${process.env.BROWSER}`] : [])]);
  run("python3", ["tools/encode.py", n, dir]);
}
