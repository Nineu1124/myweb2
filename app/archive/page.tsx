import CuttingRoom from "../_components/CuttingRoom";
import { createPageMetadata } from "../_lib/site-metadata";
import "../styles/vault.css";

export const metadata = createPageMetadata({
  title: "剪辑台",
  description: "放映室里有一截被剪断的胶片。转动三段画面，找回缺失的那一帧。",
  socialDescription: "放映机说，今晚的电影已经放完了。",
  path: "/archive/",
});
export default function ArchivePage() {
  return <CuttingRoom />;
}
