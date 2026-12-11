"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import {
  ArrowRight,
  ShieldCheck,
  Compass,
  Layers,
  HeartHandshake,
  FileText,
  Package,
  BellRing,
  CheckCircle2,
} from "lucide-react";
import { gsap } from "@/lib/gsap";
import { SectionReveal } from "@/components/marketing/SectionReveal";

const CORE_VALUES = [
  {
    num: "01",
    icon: Compass,
    title: "Clarity over clutter",
    desc: "Personal administration should feel calm and legible, never overwhelming. Every screen and reminder exists to reduce mental load.",
  },
  {
    num: "02",
    icon: ShieldCheck,
    title: "Respect for privacy",
    desc: "Sensitive personal records belong solely to the people who trust us with them. Privacy is built into how data is stored and accessed.",
  },
  {
    num: "03",
    icon: Layers,
    title: "Actionable structure",
    desc: "Information is only useful when it leads cleanly to what needs to happen next, paired with context instead of vague alerts.",
  },
  {
    num: "04",
    icon: HeartHandshake,
    title: "Built for everyday life",
    desc: "Designed for real households, real paperwork, and real responsibilities, without corporate complexity.",
  },
];

export function AboutStory() {
  const rootRef = useRef(null);
  const valuesPinRef = useRef(null);
  const valuesTrackRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        // Progressive typography reveal on hero
        gsap.from("[data-about-hero]", {
          y: 32,
          opacity: 0,
          stagger: 0.12,
          duration: 0.85,
          ease: "power3.out",
        });

        // Subtle parallax on Why MngWell Exists & Problem blocks
        gsap.fromTo(
          "[data-about-parallax]",
          { y: 24 },
          {
            y: -20,
            ease: "none",
            scrollTrigger: {
              trigger: "[data-about-context]",
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );

        // Mission & Vision enter from opposite sides
        gsap.from("[data-about-mission]", {
          x: -70,
          opacity: 0,
          duration: 0.85,
          ease: "power3.out",
          scrollTrigger: {
            trigger: "[data-about-mv]",
            start: "top 75%",
            once: true,
          },
        });
        gsap.from("[data-about-vision]", {
          x: 70,
          opacity: 0,
          duration: 0.85,
          ease: "power3.out",
          scrollTrigger: {
            trigger: "[data-about-mv]",
            start: "top 75%",
            once: true,
          },
        });

        // Core Values horizontal scrolling showcase
        if (valuesPinRef.current && valuesTrackRef.current) {
          const track = valuesTrackRef.current;
          const dist = Math.max(
            360,
            track.scrollWidth - window.innerWidth + 120
          );
          gsap.to(track, {
            x: -dist,
            ease: "none",
            scrollTrigger: {
              trigger: valuesPinRef.current,
              start: "top top",
              end: "+=1100",
              pin: true,
              scrub: 0.9,
              anticipatePin: 1,
            },
          });
        }
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <div ref={rootRef}>
      {/* Hero */}
      <section
        className="border-b border-[#E7EAF0] bg-[#F8F9FC] pt-28 pb-20 lg:pt-36 lg:pb-24"
        style={{
          backgroundImage:
            "radial-gradient(rgba(7, 26, 66, 0.05) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <p
                data-about-hero
                className="text-xs font-medium text-[#1557E8]"
              >
                About MngWell
              </p>
              <h1
                data-about-hero
                className="mt-2.5 max-w-2xl text-4xl font-bold tracking-[-0.03em] text-[#071A42] sm:text-5xl lg:text-6xl lg:leading-[1.06]"
              >
                Making personal management simpler.
              </h1>
              <p
                data-about-hero
                className="mt-5 max-w-xl text-base leading-relaxed text-[#747B89] sm:text-lg"
              >
                Every person and household carries dozens of quiet
                responsibilities: documents that expire, policies that renew,
                and purchases that carry warranties. MngWell exists to bring
                order to all of them.
              </p>
              <div data-about-hero className="mt-7 flex flex-wrap gap-3">
                <Button
                  component={Link}
                  href="/signup"
                  variant="contained"
                  endIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.5} />}
                  sx={{
                    height: 44,
                    px: 3,
                    fontWeight: 600,
                    backgroundColor: "#1557E8",
                    "&:hover": { backgroundColor: "#0F3A96" },
                  }}
                >
                  Get Started, It&apos;s Free
                </Button>
                <Button
                  component={Link}
                  href="/features"
                  variant="outlined"
                  sx={{
                    height: 44,
                    px: 3,
                    borderColor: "#E7EAF0",
                    color: "#071A42",
                    backgroundColor: "#FFFFFF",
                  }}
                >
                  Explore Features
                </Button>
              </div>
            </div>

            <div data-about-hero className="lg:col-span-5">
              <Paper
                elevation={0}
                sx={{
                  border: "1px solid #E7EAF0",
                  borderRadius: 3,
                  backgroundColor: "#FFFFFF",
                  overflow: "hidden",
                }}
              >
                <div className="flex items-center justify-between border-b border-[#E7EAF0] bg-[#F8F9FC] px-5 py-3">
                  <span className="text-xs font-semibold text-[#071A42]">
                    Built for personal life
                  </span>
                  <span className="text-xs font-medium text-[#1557E8]">
                    4 core areas
                  </span>
                </div>
                <List disablePadding>
                  {[
                    {
                      icon: FileText,
                      title: "Personal documents",
                      desc: "Passports, licences, IDs, and property records",
                    },
                    {
                      icon: Package,
                      title: "Household assets",
                      desc: "Appliance receipts, serials, and warranty windows",
                    },
                    {
                      icon: BellRing,
                      title: "Renewal timelines",
                      desc: "Advance alerts before important dates arrive",
                    },
                    {
                      icon: CheckCircle2,
                      title: "Next-step guidance",
                      desc: "Clear checklists tied directly to your records",
                    },
                  ].map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <ListItem
                        key={item.title}
                        divider={idx < 3}
                        sx={{ px: 2.5, py: 1.75, borderColor: "#E7EAF0" }}
                      >
                        <ListItemIcon sx={{ minWidth: 34 }}>
                          <Icon
                            className="h-4 w-4 text-[#747B89]"
                            strokeWidth={1.5}
                          />
                        </ListItemIcon>
                        <ListItemText
                          primary={item.title}
                          secondary={item.desc}
                          slotProps={{
                            primary: {
                              sx: {
                                fontSize: "0.875rem",
                                fontWeight: 600,
                                color: "#071A42",
                              },
                            },
                            secondary: {
                              sx: {
                                mt: 0.25,
                                fontSize: "0.75rem",
                                color: "#747B89",
                              },
                            },
                          }}
                        />
                      </ListItem>
                    );
                  })}
                </List>
              </Paper>
            </div>
          </div>
        </div>
      </section>

      {/* Why MngWell Exists & Everyday Problem with Parallax */}
      <section
        data-about-context
        className="overflow-hidden border-b border-[#E7EAF0] bg-white py-20 lg:py-24"
      >
        <div
          data-about-parallax
          className="mx-auto max-w-7xl px-6 lg:px-10 will-change-transform"
        >
          <SectionReveal direction="up">
            <Paper
              elevation={0}
              sx={{
                border: "1px solid #E7EAF0",
                borderRadius: 3,
                backgroundColor: "#FFFFFF",
                overflow: "hidden",
              }}
            >
              <div className="grid grid-cols-1 divide-y divide-[#E7EAF0] lg:grid-cols-2 lg:divide-y-0 lg:divide-x">
                <SectionReveal direction="left" className="p-8 sm:p-10">
                  <span className="font-mono text-xs font-medium text-[#1557E8] tabular-nums">
                    01
                  </span>
                  <h2 className="mt-3 text-2xl font-bold tracking-[-0.02em] text-[#071A42]">
                    Why MngWell exists
                  </h2>
                  <p className="mt-4 text-base leading-relaxed text-[#747B89]">
                    Modern tools are built for teams and workplaces, yet personal
                    life still relies on scattered folders, inbox searches, and
                    mental reminders. We built MngWell so individuals and
                    families have one dependable space designed specifically for
                    personal records and responsibilities.
                  </p>
                </SectionReveal>

                <SectionReveal direction="right" delay={0.08} className="p-8 sm:p-10">
                  <span className="font-mono text-xs font-medium text-[#1557E8] tabular-nums">
                    02
                  </span>
                  <h2 className="mt-3 text-2xl font-bold tracking-[-0.02em] text-[#071A42]">
                    The everyday problem it solves
                  </h2>
                  <p className="mt-4 text-base leading-relaxed text-[#747B89]">
                    Important dates rarely announce themselves when convenient.
                    Passports expire before trips, warranties lapse before
                    repairs, and renewal requirements take hours to piece
                    together. MngWell organizes what you already have and
                    surfaces clear next steps before deadlines arrive.
                  </p>
                </SectionReveal>
              </div>
            </Paper>
          </SectionReveal>
        </div>
      </section>

      {/* Mission & Vision from Opposite Sides */}
      <section
        data-about-mv
        className="overflow-hidden border-b border-[#E7EAF0] bg-[#EEF3FF] py-20 lg:py-24"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-6 md:grid-cols-2 lg:px-10">
          <Paper
            elevation={0}
            data-about-mission
            sx={{
              border: "1px solid #D6E0F5",
              borderRadius: 3,
              backgroundColor: "#FFFFFF",
              p: { xs: 4, sm: 5 },
            }}
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-[#1557E8]">Our mission</p>
              <Compass
                className="h-4 w-4 text-[#747B89]"
                strokeWidth={1.5}
              />
            </div>
            <p className="mt-4 text-xl font-bold leading-snug tracking-[-0.015em] text-[#071A42] sm:text-2xl">
              To simplify how people organize and manage the important things in
              their lives.
            </p>
          </Paper>

          <Paper
            elevation={0}
            data-about-vision
            sx={{
              border: "1px solid #D6E0F5",
              borderRadius: 3,
              backgroundColor: "#FFFFFF",
              p: { xs: 4, sm: 5 },
            }}
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-[#1557E8]">Our vision</p>
              <ShieldCheck
                className="h-4 w-4 text-[#747B89]"
                strokeWidth={1.5}
              />
            </div>
            <p className="mt-4 text-xl font-bold leading-snug tracking-[-0.015em] text-[#071A42] sm:text-2xl">
              To become a trusted personal management companion that helps
              people stay organized, informed and prepared.
            </p>
          </Paper>
        </div>
      </section>

      {/* Core Values — Horizontal Scrolling Showcase */}
      <section
        ref={valuesPinRef}
        className="overflow-hidden bg-white py-20 lg:flex lg:h-[calc(100vh-4rem)] lg:flex-col lg:justify-center lg:py-12"
      >
        <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
          <p className="text-xs font-medium text-[#1557E8]">
            Product philosophy &amp; core values
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-[#071A42] sm:text-4xl">
            Quiet software built for real life.
          </h2>
        </div>

        <div className="mt-10 overflow-x-auto snap-x snap-mandatory lg:overflow-visible">
          <div
            ref={valuesTrackRef}
            className="flex gap-6 px-6 lg:px-10 will-change-transform"
          >
            {CORE_VALUES.map((val) => {
              const Icon = val.icon;
              return (
                <Paper
                  key={val.title}
                  elevation={0}
                  className="w-[82vw] shrink-0 snap-center sm:w-[400px] lg:w-[440px]"
                  sx={{
                    border: "1px solid #E7EAF0",
                    borderRadius: 3,
                    backgroundColor: "#F8F9FC",
                    p: 4,
                  }}
                >
                  <div className="flex items-center justify-between">
                    <Icon
                      className="h-4 w-4 text-[#747B89]"
                      strokeWidth={1.5}
                    />
                    <span className="font-mono text-xs font-medium text-[#1557E8] tabular-nums">
                      {val.num}
                    </span>
                  </div>
                  <h3 className="mt-5 text-xl font-bold tracking-[-0.015em] text-[#071A42]">
                    {val.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#747B89]">
                    {val.desc}
                  </p>
                </Paper>
              );
            })}
          </div>
        </div>
      </section>

      <section className="overflow-hidden bg-[#071A42] py-16 text-white">
        <SectionReveal direction="up" className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center lg:px-10">
          <div>
            <h2 className="text-2xl font-bold">
              Bring order to everything that matters.
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Know what matters. Do what&apos;s next.
            </p>
          </div>
          <Button
            component={Link}
            href="/signup"
            variant="contained"
            endIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.5} />}
            sx={{
              height: 44,
              px: 3,
              fontWeight: 600,
              backgroundColor: "#1557E8",
              "&:hover": { backgroundColor: "#2868F5" },
            }}
          >
            Get Started, It&apos;s Free
          </Button>
        </SectionReveal>
      </section>
    </div>
  );
}
