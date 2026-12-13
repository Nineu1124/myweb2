import { Passage } from "../../_components/Projection";
export const metadata = { title: "剪辑台", robots: { index: false, follow: false } };
export default function LegacyArchive() {
  return (
    <main id="main" className="screen missing">
      <meta httpEquiv="refresh" content="0; url=/archive/" />
      <div className="center">
        <h1>剪辑台</h1>
        <Passage className="action" href="/archive/">
          进入剪辑台 →
        </Passage>
      </div>
    </main>
  );
}
