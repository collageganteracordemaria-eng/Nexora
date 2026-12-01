import { NewsView } from "@/views/news/NewsView";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({ title: "Novetats de NEXORA", description: "Últimes notícies, actualitzacions i videojocs en desenvolupament a NEXORA.", pathname: "/news" });

export default function NewsPage() {
  return <NewsView />;
}
