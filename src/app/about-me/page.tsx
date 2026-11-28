import type { Metadata } from "next";
import { AboutMeView } from "@/views/about-me/AboutMeView";

export const metadata: Metadata = {
  title: "Sobre mi",
  description: "Per què existeix NEXORA, com funciona per dins i què ve ara.",
};

export default function AboutMePage() {
  return <AboutMeView />;
}