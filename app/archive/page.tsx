import type { Metadata } from "next";
import ArchiveExperience from "../_components/ArchiveExperience";
import "../styles/archive-experience.css";

export const metadata: Metadata = {
  title: "ARCHIVE",
  description: "nineu 世界档案：宇宙汤、地平世界、迷雾中古与棋盘室四个主题世界的目录。",
  openGraph: { title: "ARCHIVE · nineu", description: "四个主题世界的档案目录。" },
};

export default function ArchivePage() {
  return <ArchiveExperience />;
}
