// Lists the food photos that exist, so the menu shows them without code changes.
import { readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const root = "public";
const found = {};
const walk = (dir) => {
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (/\.(jpe?g|png|webp|avif)$/i.test(name)) {
      const url = "/" + relative(root, path).split("\\").join("/");
      found[url.replace(/\.[^.]+$/, "")] = url;
    }
  }
};
walk(join(root, "images", "menu"));
writeFileSync("data/menu-images.json", JSON.stringify(found, null, 2) + "\n");
console.log(`Food photos found: ${Object.keys(found).length}`);
