import { Passage } from "../../_components/Projection";
export const metadata = {
  title: "放映室制作手记",
  robots: { index: false },
  alternates: { canonical: "/notes/the-ninth-pixel/" },
};
export default function LegacyNote() {
  return (
    <main id="main" className="screen missing">
      <meta httpEquiv="refresh" content="0; url=/notes/the-ninth-pixel/" />
      <div className="center">
        <h1>放映室制作手记</h1>
        <Passage className="action" href="/notes/the-ninth-pixel/">
          去读新笔记 →
        </Passage>
      </div>
    </main>
  );
}
