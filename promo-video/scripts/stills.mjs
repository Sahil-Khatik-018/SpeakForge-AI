// Renders frames as JPEGs for a quick visual check (bundles once).
// node scripts/stills.mjs <outDir> <compId>:<frame>,<frame> [<compId>:<frames> ...]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";

const [outDir, ...specs] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
for (const spec of specs) {
  const [id, list] = spec.split(":");
  const dir = path.join(outDir, id);
  fs.mkdirSync(dir, { recursive: true });
  const composition = await selectComposition({ serveUrl, id, inputProps: { siteUrl: "" } });
  for (const fr of list.split(",")) {
    const output = path.join(dir, `f${String(fr).padStart(4, "0")}.jpg`);
    await renderStill({ serveUrl, composition, frame: Number(fr), output, imageFormat: "jpeg", jpegQuality: 70, scale: 0.5, inputProps: { siteUrl: "" } });
  }
  console.log("done", id);
}
