import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { AboutStory } from "@/components/marketing/AboutStory";

export const metadata = {
  title: "About Us — MngWell",
  description:
    "Learn why MngWell exists, our mission, vision, product philosophy, and core values.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#171C28]">
      <SiteNavbar />
      <main className="flex-1">
        <AboutStory />
      </main>
      <SiteFooter />
    </div>
  );
}
