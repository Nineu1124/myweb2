import ArchiveExperience from "../_components/ArchiveExperience";
import { createPageMetadata } from "../_lib/site-metadata";
import "../styles/archive-experience.css";

export const metadata = createPageMetadata({
  title: "ARCHIVE",
  description: "nineu 世界档案：宇宙汤、地平世界、迷雾中古与棋盘室四个主题世界的目录。",
  socialDescription: "四个主题世界的档案目录。",
  path: "/archive/",
});

export default function ArchivePage() {
  return <ArchiveExperience />;
}
