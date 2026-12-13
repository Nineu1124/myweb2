// Render our own pixel scene and wordmark offline. No screenshots of other sites.
import { readFile } from "node:fs/promises";
import "./render-icon.mjs";
import { chromium } from "@playwright/test";
import ts from "typescript";
import sharp from "sharp";

const code = await readFile("app/_lib/pixels.ts", "utf8");
const source = ts.transpile(code, { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext });
const font = await readFile("assets/zpix.woff2");
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(
    `<style>@font-face{font-family:Zpix;src:url(data:font/woff2;base64,${font.toString("base64")})}body{margin:0}canvas{image-rendering:pixelated}</style>`,
  );
  await page.addScriptTag({
    type: "module",
    content: source + "\nwindow.draw={landscape,paintTitle};",
  });
  await page.waitForFunction(() => !!window.draw);
  const cover = await page.evaluate(async () => {
    await document.fonts.load("36px Zpix");
    const output = document.createElement("canvas");
    output.width = 1200;
    output.height = 630;
    const g = output.getContext("2d");
    const sky = document.createElement("canvas");
    sky.style.cssText = "width:1200px;height:630px";
    document.body.append(sky);
    window.draw.landscape(sky, false, false);
    g.imageSmoothingEnabled = false;
    g.fillStyle = "#14121e";
    g.fillRect(0, 0, 1200, 630);
    g.drawImage(sky, 0, 0, 1200, 630);
    const title = document.createElement("canvas");
    window.draw.paintTitle(title);
    g.drawImage(title, 298, 180, 516, 120);
    const matrix = (context, x, y, cell, pitch) => {
      for (let i = 0; i < 9; i++) {
        context.fillStyle = i === 8 ? "#ff857b" : "#f6efd8";
        context.fillRect(x + (i % 3) * pitch, y + Math.floor(i / 3) * pitch, cell, cell);
      }
    };
    matrix(g, 834, 236, 17, 23);
    g.textAlign = "center";
    g.font = "36px Zpix";
    g.fillStyle = "#f6efd8";
    g.fillText("IDEAS IN MOTION", 600, 372);
    g.font = "22px Zpix";
    g.fillStyle = "#ff9f8b";
    g.fillText("TAPE 1124    /    SIDE A", 600, 430);
    g.strokeStyle = "#67505b";
    g.lineWidth = 2;
    g.strokeRect(12, 12, 1176, 606);
    return output.toDataURL().split(",")[1];
  });
  await sharp(Buffer.from(cover, "base64"))
    .png({ palette: true, colours: 64, dither: 0 })
    .toFile("public/og.png");
} finally {
  await browser.close();
}
