import type { Metadata } from "next";
import W00Archive from "../../_components/W00Archive";
import "../../styles/w00.css";

export const metadata: Metadata = {
  title: "W-00 · SIGNAL",
  // Careful: this string is in the static HTML for everyone, so it must not
  // quote the unlocked archive's copy.
  description: "一个不在目录里的频道。",
  // A hidden world stays hidden: not in the sitemap, not in search results.
  robots: { index: false, follow: false },
};

export default function W00Page() {
  return <W00Archive />;
}
