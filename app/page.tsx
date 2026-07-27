import type { Metadata } from "next";
import SpacePortfolio from "./_components/SpacePortfolio";

export const metadata: Metadata = {
  title: "nineu — 想把想法变成现实",
  description: "nineu 的个人网站：项目、笔记、履历与联系方式。",
};

export default function HomePage() {
  return (
    <>
      {/* Home's LCP is the cockpit hero. React hoists this into <head>; it
          lives here (not in layout) so inner pages never fetch it. */}
      <link rel="preload" href="/hero-nineu-pixel.webp" as="image" type="image/webp" />
      <SpacePortfolio />
    </>
  );
}
