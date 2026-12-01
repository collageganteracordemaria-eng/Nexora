import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false, follow: true } };

export default function WalletLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
