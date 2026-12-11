import { MngWellOrbitHero } from "@/components/home/MngWellOrbitHero";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { HomeSections } from "@/components/marketing/HomeSections";
import { SiteFooter } from "@/components/layout/SiteFooter";

export default function HomePage() {
  return (
    <div id="top" className="min-h-screen flex flex-col">
      <SiteNavbar />
      <MngWellOrbitHero />
      <main className="flex-1">
        <HomeSections />
      </main>
      <SiteFooter />
    </div>
  );
}
