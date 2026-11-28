import { Navbar } from "@/components/layout/Navbar/Navbar";
import { Footer } from "@/components/layout/Footer/Footer";
import { Splash } from "@/components/layout/Splash/Splash";
import { NavigationProgress } from "@/components/layout/Splash/NavigationProgress";

export function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen">
      <Splash />
      <NavigationProgress />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[200] focus:rounded-lg focus:bg-neon-violet focus:px-4 focus:py-2 focus:text-white">
        Saltar al contingut
      </a>
      <Navbar />
      <main id="main">{children}</main>
      <Footer />
    </div>
  );
}
