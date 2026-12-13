import { MngWellOrbitHero } from "@/components/home/MngWellOrbitHero";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { HomeSections } from "@/components/marketing/HomeSections";
import { SiteFooter } from "@/components/layout/SiteFooter";
import Link from "next/link";
import { HelpCircle } from "lucide-react";

export default function HomePage() {
  return (
    <div id="top" className="min-h-screen flex flex-col">
      <SiteNavbar />
      <MngWellOrbitHero />
      <main className="flex-1">
        <HomeSections />
      </main>
      <SiteFooter />
      <Link
        href="/faq"
        aria-label="Visit frequently asked questions"
        className="floating-faq-button fixed bottom-5 right-5 z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#1557E8] px-5 text-sm font-bold text-white shadow-[0_10px_28px_rgba(21,87,232,0.34)] transition duration-300 ease-out hover:-translate-y-1 hover:scale-[1.04] hover:bg-[#0E45C4] hover:shadow-[0_15px_34px_rgba(21,87,232,0.42)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#AFC9FF] sm:bottom-7 sm:right-7"
      >
        <HelpCircle aria-hidden="true" className="h-5 w-5" />
        <span>FAQ</span>
      </Link>
    </div>
  );
}
