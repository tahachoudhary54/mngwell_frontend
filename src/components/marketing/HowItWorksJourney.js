"use client";

import { useEffect, useRef, useState } from "react";
import { UploadCloud, Cpu, CalendarClock, CheckCircle2 } from "lucide-react";
import { gsap } from "@/lib/gsap";

const MAIN_STEPS = [
  {
    num: "01",
    title: "Upload",
    subtitle: "Add your documents and receipts",
    detail:
      "Start with a passport, driving licence, insurance policy, or appliance invoice—PDF or photo.",
    icon: UploadCloud,
    previewTitle: "Document Intake",
    previewText: "Motor_Insurance_2027.pdf uploaded",
  },
  {
    num: "02",
    title: "Understand",
    subtitle: "AI extracts details for review",
    detail:
      "MngWell identifies document types, policy numbers, and expiration dates so you only confirm.",
    icon: Cpu,
    previewTitle: "Verified Metadata",
    previewText: "Expiry: 18 May 2027 • Policy #MV-88412",
  },
  {
    num: "03",
    title: "Track",
    subtitle: "Deadlines & warranties scheduled",
    detail:
      "Every key date enters a unified timeline with graduated reminders at 90, 30, and 7 days prior.",
    icon: CalendarClock,
    previewTitle: "Reminder Timeline",
    previewText: "30-day advance alert scheduled",
  },
  {
    num: "04",
    title: "Take Action",
    subtitle: "Clear next-step guidance",
    detail:
      "When a deadline approaches, MngWell presents the exact checklist and linked records needed.",
    icon: CheckCircle2,
    previewTitle: "Renewal Checklist",
    previewText: "3 verified steps ready to complete",
  },
];

export function HowItWorksJourney() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        const total = MAIN_STEPS.length;
        gsap.to(track, {
          xPercent: (-100 * (total - 1)) / total,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "+=2000",
            pin: true,
            scrub: 0.9,
            anticipatePin: 1,
            onUpdate: (self) => {
              setActiveStep(
                Math.min(total - 1, Math.floor(self.progress * total))
              );
            },
          },
        });
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="overflow-hidden border-b border-[#E7EAF0] bg-white py-16 lg:flex lg:h-[calc(100vh-4rem)] lg:flex-col lg:justify-between lg:py-10"
    >
      {/* Top Progress Header */}
      <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {MAIN_STEPS.map((st, idx) => {
            const isActive = idx === activeStep;
            const isDone = idx < activeStep;
            return (
              <div
                key={st.num}
                className={`rounded-xl border px-4 py-3 transition-all duration-300 ${
                  isActive
                    ? "border-[#1557E8] bg-[#EEF3FF]"
                    : isDone
                      ? "border-[#E7EAF0] bg-[#F8F9FC]"
                      : "border-[#E7EAF0] bg-white opacity-60"
                }`}
              >
                <span className="text-xs font-semibold text-[#1557E8]">
                  {st.num}
                </span>
                <p className="mt-0.5 text-sm font-bold text-[#071A42]">
                  {st.title}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Horizontal Journey Track */}
      <div className="mt-8 flex-1 overflow-x-auto snap-x snap-mandatory lg:mt-0 lg:overflow-hidden">
        <div ref={trackRef} className="flex h-full lg:w-[400%]">
          {MAIN_STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isFocused = idx === activeStep;
            return (
              <div
                key={step.num}
                className="flex w-[88vw] shrink-0 snap-center items-center px-6 sm:w-[82vw] lg:w-screen lg:px-10"
              >
                <div
                  className={`mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 transition-all duration-500 lg:grid-cols-12 lg:gap-16 ${
                    isFocused ? "lg:opacity-100 lg:scale-100" : "lg:opacity-40 lg:scale-95"
                  }`}
                >
                  <div className="lg:col-span-6">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF3FF] text-[#1557E8]">
                      <Icon className="h-6 w-6" strokeWidth={1.75} />
                    </div>
                    <p className="mt-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#1557E8]">
                      Step {step.num}
                    </p>
                    <h2 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-[#071A42] sm:text-4xl">
                      {step.title} — {step.subtitle}
                    </h2>
                    <p className="mt-4 text-base leading-relaxed text-[#747B89]">
                      {step.detail}
                    </p>
                  </div>

                  <div className="lg:col-span-6">
                    <div className="rounded-2xl border border-[#E7EAF0] bg-[#F8F9FC] p-7">
                      <div className="flex items-center justify-between border-b border-[#E7EAF0] pb-3">
                        <span className="text-xs font-semibold text-[#071A42]">
                          {step.previewTitle}
                        </span>
                        <span className="h-2 w-2 rounded-full bg-[#1557E8]" />
                      </div>
                      <div className="mt-5 rounded-xl border border-[#E7EAF0] bg-white p-5">
                        <p className="text-sm font-semibold text-[#071A42]">
                          {step.previewText}
                        </p>
                        <p className="mt-1 text-xs text-[#747B89]">
                          Stage {step.num} of 04 active
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

