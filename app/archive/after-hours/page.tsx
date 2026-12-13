import type { Metadata } from "next";
import Midnight from "../../_components/Midnight";
import "../../styles/vault.css";
export const metadata: Metadata = {
  title: "午夜场",
  description: "一张迟到的入场券。",
  robots: { index: false, follow: false },
};
export default function AfterHours() {
  return <Midnight />;
}
