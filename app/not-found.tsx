import { PixelSky } from "./_components/PixelSky";
import { Passage } from "./_components/Projection";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "404 · 未找到页面", robots: { index: false } };

export default function NotFound() {
  const home = "/",
    projects = "/projects/";
  return (
    <main id="main" className="screen missing">
      <PixelSky />
      <div className="rim" />
      <div className="center">
        <p className="meta">N–1124　/　FRAME MISSING</p>
        <h1>404</h1>
        <h2>这卷胶片没有这一帧。</h2>
        <p>页面未找到，地址可能已经变更。</p>
        <div className="actions">
          <Passage href={home} className="action">
            回放映室
          </Passage>
          <Passage href={projects}>看作品集 →</Passage>
        </div>
      </div>
    </main>
  );
}
