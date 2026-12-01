import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Editor de personatge",
  description: "Personalitza el teu personatge de NEXORA.",
  pathname: "/avatar",
  index: false,
});

export default function AvatarLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
