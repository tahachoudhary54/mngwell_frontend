"use client";

import { useEffect } from "react";
import Paper from "@mui/material/Paper";
import { Compass, ShieldCheck } from "lucide-react";
import { gsap } from "@/lib/gsap";

export function AboutOverview() {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        gsap.from("[data-about-mission]", {
          x: -70,
          opacity: 0,
          duration: 0.85,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-about-mission]", start: "top 75%", once: true },
        });
        gsap.from("[data-about-vision]", {
          x: 70,
          opacity: 0,
          duration: 0.85,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-about-vision]", start: "top 75%", once: true },
        });
      }
    );
    return () => mm.revert();
  }, []);

  return (
    <section
        id="about-mngwell"
        className="scroll-mt-20 border-b border-[#E7EAF0] bg-[#F8F9FC] py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="text-xs font-medium text-[#1557E8]">About MngWell</p>
          <h2 className="mt-2 max-w-3xl text-3xl font-bold tracking-[-0.025em] text-[#071A42] sm:text-4xl">
            Making personal management simpler.
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#747B89]">
            Personal life still leans on scattered folders, inbox searches, and mental reminders. Every household carries quiet responsibilities: documents that expire, policies that renew, and purchases that carry warranties. MngWell exists to bring these records and next steps into one organized place.
          </p>

          <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-2">
            <Paper elevation={0} data-about-mission sx={{ border: "1px solid #D6E0F5", borderRadius: 3, backgroundColor: "#FFFFFF", p: { xs: 4, sm: 5 } }}>
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[#1557E8]">Our mission</p>
                <Compass className="h-4 w-4 text-[#747B89]" strokeWidth={1.5} />
              </div>
              <p className="mt-4 text-xl font-bold leading-snug tracking-[-0.015em] text-[#071A42] sm:text-2xl">
                To simplify how people organize and manage the important things in their lives.
              </p>
            </Paper>
            <Paper elevation={0} data-about-vision sx={{ border: "1px solid #D6E0F5", borderRadius: 3, backgroundColor: "#FFFFFF", p: { xs: 4, sm: 5 } }}>
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[#1557E8]">Our vision</p>
                <ShieldCheck className="h-4 w-4 text-[#747B89]" strokeWidth={1.5} />
              </div>
              <p className="mt-4 text-xl font-bold leading-snug tracking-[-0.015em] text-[#071A42] sm:text-2xl">
                To become a trusted personal management companion that helps people stay organized, informed, and prepared.
              </p>
            </Paper>
          </div>
        </div>
    </section>
  );
}
