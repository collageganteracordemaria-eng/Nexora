import type { Metadata } from "next";
import { NewsView } from "@/views/news/NewsView";

export const metadata: Metadata = { title: "Novetats", description: "Últimes novetats, millores i llançaments de NEXORA." };

export default function NewsPage() {
  return <NewsView />;
}