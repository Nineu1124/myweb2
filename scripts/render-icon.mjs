// One pixel map for the tab, the site header and the larger touch icon.
import { writeFile } from "node:fs/promises";
import sharp from "sharp";
import { catColors, catPortrait } from "../app/_lib/cat.ts";

const paths = Object.entries(catColors)
  .map(([key, color]) => {
    let d = "";
    for (const [y, row] of catPortrait.entries()) {
      if (row.length !== 16) throw new Error("Unexpected row width at " + y);
      for (let x = 0; x < row.length; ) {
        if (row[x] !== key) {
          x++;
          continue;
        }
        const start = x;
        while (row[x] === key) x++;
        d += `M${start} ${y}h${x - start}v1H${start}z`;
      }
    }
    return d && `<path fill="${color}" d="${d}"/>`;
  })
  .filter(Boolean);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" shape-rendering="crispEdges">
${paths.join("\n")}
</svg>
`;
await writeFile("public/favicon.svg", svg);
const cat = sharp(Buffer.from(svg));
await cat.clone().resize(32, 32, { kernel: "nearest" }).png().toFile("public/cat-32.png");
await cat
  .resize(144, 144, { kernel: "nearest" })
  .extend({ top: 18, bottom: 18, left: 18, right: 18, background: "#281e38" })
  .flatten({ background: "#281e38" })
  .png()
  .toFile("public/apple-touch-icon.png");
