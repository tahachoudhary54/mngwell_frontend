"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import Collapse from "@mui/material/Collapse";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import {
  ArrowRight,
  FolderOpen,
  CalendarClock,
  HelpCircle,
  FileText,
  ScanText,
  BellRing,
  Compass,
  Package,
  Sparkles,
  UploadCloud,
  Cpu,
  Clock,
  CheckCircle2,
  Shield,
  Lock,
  KeyRound,
  UserCheck,
  Eye,
  Car,
  Mail,
  Smartphone,
  Archive,
} from "lucide-react";
import { gsap } from "@/lib/gsap";
import { FaqAccordion } from "@/components/marketing/FaqAccordion";

const HOMEPAGE_FAQ = [
  {
    question: "What is MngWell?",
    answer:
      "MngWell is a personal management platform that helps you organize important documents, household assets, warranties, renewal dates, and everyday responsibilities in one intelligent place.",
  },
  {
    question: "What documents can I manage?",
    answer:
      "You can store passports, driving licences, identity cards, vehicle registrations, insurance policies, property deeds, tax records, and purchase receipts.",
  },
  {
    question: "How does AI document scanning work?",
    answer:
      "When you upload a document or photo, MngWell extracts key details such as document numbers, issuing dates, and expiry dates for your review before saving.",
  },
  {
    question: "How do reminders work?",
    answer:
      "MngWell schedules advance reminders ahead of important deadlines—such as 90, 30, and 7 days prior—so you have time to prepare instead of rushing last minute.",
  },
  {
    question: "Can I manage household assets?",
    answer:
      "Yes. You can register home appliances, electronics, and vehicles along with their purchase receipts, warranty periods, and service schedules.",
  },
  {
    question: "Does MngWell provide renewal guidance?",
    answer:
      "Yes. Alongside reminders, MngWell presents clear next-step guidance and checklists tailored to the document or policy that needs attention.",
  },
  {
    question: "How is my information protected?",
    answer:
      "Your records are protected with secure authentication, encrypted data transmission, private storage isolation, and user-controlled access.",
  },
  {
    question: "Can I manage family documents?",
    answer:
      "Yes. You can organize records for yourself and your household so essential documents are easy to locate when anyone in the family needs them.",
  },
];

const FEATURES_LIST = [
  {
    id: "document-management",
    num: "01",
    icon: FileText,
    title: "Personal Document Management",
    description:
      "Store passports, driving licences, insurance policies, and property records in one searchable vault when life asks for proof.",
    preview: (
      <Paper
        elevation={0}
        sx={{
          border: "1px solid #E7EAF0",
          borderRadius: 2.5,
          backgroundColor: "#F8F9FC",
          overflow: "hidden",
        }}
      >
        <div className="flex items-center justify-between border-b border-[#E7EAF0] bg-white px-4 py-2.5">
          <span className="text-xs font-semibold text-[#071A42]">
            Identity &amp; official records
          </span>
          <span className="text-xs text-[#747B89] tabular-nums">
            4 folders
          </span>
        </div>
        <List disablePadding>
          {[
            { name: "Passport (International)", meta: "Exp Oct 2031", accent: false },
            { name: "Driving Licence (Class B)", meta: "Exp Aug 2030", accent: false },
            { name: "Property Title Deed", meta: "Verified", accent: true },
          ].map((row, idx) => (
            <ListItem
              key={row.name}
              divider={idx < 2}
              sx={{ px: 2, py: 1.25, borderColor: "#E7EAF0" }}
              secondaryAction={
                <span
                  className={`text-xs font-medium tabular-nums ${
                    row.accent ? "text-[#1557E8]" : "text-[#747B89]"
                  }`}
                >
                  {row.meta}
                </span>
              }
            >
              <ListItemText
                primary={row.name}
                slotProps={{
                  primary: {
                    fontSize: "0.875rem",
                    fontWeight: 500,
                    color: "#071A42",
                  },
                }}
              />
            </ListItem>
          ))}
        </List>
      </Paper>
    ),
  },
  {
    id: "ai-ocr",
    num: "02",
    icon: ScanText,
    title: "AI Document Understanding and OCR",
    description:
      "Upload a PDF or snap a photo of a paper policy. MngWell extracts key dates and reference numbers for your confirmation.",
    preview: (
      <Paper
        elevation={0}
        sx={{
          border: "1px solid #E7EAF0",
          borderRadius: 2.5,
          backgroundColor: "#F8F9FC",
          overflow: "hidden",
        }}
      >
        <div className="flex items-center justify-between border-b border-[#E7EAF0] bg-white px-4 py-2.5">
          <span className="text-xs font-semibold text-[#071A42]">
            Extracted fields
          </span>
          <span className="text-xs font-medium text-[#1557E8]">
            Ready to verify
          </span>
        </div>
        <div className="grid grid-cols-2 divide-x divide-y divide-[#E7EAF0]">
          {[
            { label: "Document type", value: "Motor Insurance", accent: false },
            { label: "Expiry date", value: "18 May 2027", accent: true },
            { label: "Policy number", value: "MV-88412-IND", accent: false },
            { label: "Coverage", value: "Comprehensive", accent: false },
          ].map((cell) => (
            <div key={cell.label} className="p-3.5">
              <p className="text-xs text-[#747B89]">{cell.label}</p>
              <p
                className={`mt-1 text-sm font-semibold tabular-nums ${
                  cell.accent ? "text-[#1557E8]" : "text-[#071A42]"
                }`}
              >
                {cell.value}
              </p>
            </div>
          ))}
        </div>
      </Paper>
    ),
  },
  {
    id: "smart-reminders",
    num: "03",
    icon: BellRing,
    title: "Smart Reminders and Expiry Tracking",
    description:
      "Never discover an expired passport at the airport or a lapsed policy. Receive advance alerts tailored to each renewal window.",
    preview: (
      <Paper
        elevation={0}
        sx={{
          border: "1px solid #E7EAF0",
          borderRadius: 2.5,
          backgroundColor: "#F8F9FC",
          overflow: "hidden",
        }}
      >
        <div className="flex items-center justify-between border-b border-[#E7EAF0] bg-white px-4 py-2.5">
          <span className="text-xs font-semibold text-[#071A42]">
            Scheduled lead times
          </span>
          <span className="text-xs text-[#747B89] tabular-nums">3 active</span>
        </div>
        <List disablePadding>
          {[
            { window: "90 days prior", title: "Passport renewal window opens", accent: false },
            { window: "30 days prior", title: "Vehicle insurance renewal check", accent: true },
            { window: "7 days prior", title: "Appliance service warranty due", accent: false },
          ].map((rem, idx) => (
            <ListItem
              key={rem.window}
              divider={idx < 2}
              sx={{ px: 2, py: 1.25, borderColor: "#E7EAF0" }}
              secondaryAction={
                <span
                  className={`text-xs font-medium tabular-nums ${
                    rem.accent ? "text-[#1557E8]" : "text-[#747B89]"
                  }`}
                >
                  {rem.window}
                </span>
              }
            >
              <ListItemText
                primary={rem.title}
                slotProps={{
                  primary: {
                    fontSize: "0.875rem",
                    fontWeight: 500,
                    color: "#071A42",
                  },
                }}
              />
            </ListItem>
          ))}
        </List>
      </Paper>
    ),
  },
  {
    id: "renewal-guidance",
    num: "04",
    icon: Compass,
    title: "Personalized Renewal Guidance",
    description:
      "Knowing something expires is only half the job. MngWell shows what documents you need and the exact steps to finish on time.",
    preview: (
      <Paper
        elevation={0}
        sx={{
          border: "1px solid #E7EAF0",
          borderRadius: 2.5,
          backgroundColor: "#F8F9FC",
          overflow: "hidden",
        }}
      >
        <div className="flex items-center justify-between border-b border-[#E7EAF0] bg-white px-4 py-2.5">
          <span className="text-xs font-semibold text-[#071A42]">
            Renewal checklist
          </span>
          <span className="text-xs font-medium text-[#1557E8]">
            Driving licence
          </span>
        </div>
        <List disablePadding>
          {[
            "Confirm current address proof is saved",
            "Verify medical self-declaration requirement",
            "Schedule renewal slot 14 days ahead",
          ].map((step, idx) => (
            <ListItem
              key={step}
              divider={idx < 2}
              sx={{ px: 2, py: 1.25, borderColor: "#E7EAF0" }}
            >
              <ListItemIcon sx={{ minWidth: 28 }}>
                <CheckCircle2
                  className="h-4 w-4 text-[#1557E8]"
                  strokeWidth={1.5}
                />
              </ListItemIcon>
              <ListItemText
                primary={step}
                slotProps={{
                  primary: {
                    fontSize: "0.8125rem",
                    fontWeight: 500,
                    color: "#071A42",
                  },
                }}
              />
            </ListItem>
          ))}
        </List>
      </Paper>
    ),
  },
  {
    id: "asset-management",
    num: "05",
    icon: Package,
    title: "Asset, Warranty and Maintenance Management",
    description:
      "Track home appliances, electronics, and vehicles alongside their purchase receipts, serial numbers, and routine maintenance.",
    preview: (
      <Paper
        elevation={0}
        sx={{
          border: "1px solid #E7EAF0",
          borderRadius: 2.5,
          backgroundColor: "#F8F9FC",
          overflow: "hidden",
        }}
      >
        <div className="flex items-center justify-between border-b border-[#E7EAF0] bg-white px-4 py-2.5">
          <span className="text-xs font-semibold text-[#071A42]">
            Household register
          </span>
          <span className="text-xs text-[#747B89] tabular-nums">4 assets</span>
        </div>
        <div className="grid grid-cols-2 divide-x divide-y divide-[#E7EAF0]">
          {[
            { name: "Kitchen Range", sub: "5-yr warranty • Nov 2029" },
            { name: "MacBook Pro", sub: "Coverage • Aug 2027" },
            { name: "Family Sedan", sub: "Service due in 1,200 km" },
            { name: "Air Conditioner", sub: "Filter check • Quarterly" },
          ].map((asset) => (
            <div key={asset.name} className="p-3.5">
              <p className="text-sm font-semibold text-[#071A42]">
                {asset.name}
              </p>
              <p className="mt-0.5 text-xs text-[#747B89]">{asset.sub}</p>
            </div>
          ))}
        </div>
      </Paper>
    ),
  },
  {
    id: "ai-assistant",
    num: "06",
    icon: Sparkles,
    title: "AI Personal Assistant",
    description:
      "Ask plain questions about your own records—from policy coverage to warranty status—and get answers linked to your documents.",
    preview: (
      <Paper
        elevation={0}
        sx={{
          border: "1px solid #E7EAF0",
          borderRadius: 2.5,
          backgroundColor: "#F8F9FC",
          p: 2,
          display: "grid",
          gap: 1.25,
        }}
      >
        <div className="ml-auto max-w-[85%] rounded-lg bg-[#071A42] px-3.5 py-2 text-xs text-white">
          &ldquo;Is my kitchen appliance still under warranty?&rdquo;
        </div>
        <div className="rounded-lg border border-[#E7EAF0] bg-white px-3.5 py-2.5 text-xs text-[#171C28]">
          <p className="font-semibold text-[#1557E8]">MngWell Assistant</p>
          <p className="mt-1 leading-relaxed text-[#747B89]">
            Covered until{" "}
            <span className="font-semibold text-[#071A42] tabular-nums">
              12 Nov 2029
            </span>{" "}
            with your original receipt linked.
          </p>
        </div>
      </Paper>
    ),
  },
];

export function HomeSections() {
  const rootRef = useRef(null);
  const introPinRef = useRef(null);
  const introMockupRef = useRef(null);
  const featuresPinRef = useRef(null);
  const featuresTrackRef = useRef(null);
  const howRef = useRef(null);
  const aiRef = useRef(null);
  const privacyRef = useRef(null);
  const ctaRef = useRef(null);

  const [showRenewalSteps, setShowRenewalSteps] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        // 1. Problem Section: Opposite-direction reveals
        gsap.from("[data-problem-left]", {
          x: -56,
          opacity: 0,
          duration: 0.85,
          ease: "power3.out",
          scrollTrigger: {
            trigger: "[data-problem-section]",
            start: "top 75%",
            once: true,
          },
        });
        gsap.from("[data-problem-right]", {
          x: 56,
          opacity: 0,
          duration: 0.85,
          ease: "power3.out",
          scrollTrigger: {
            trigger: "[data-problem-section]",
            start: "top 75%",
            once: true,
          },
        });

        // 2. Introducing MngWell: Pinned storytelling + horizontal mockup glide
        if (introPinRef.current && introMockupRef.current) {
          gsap.fromTo(
            introMockupRef.current,
            { x: 180, scale: 0.93, opacity: 0.45 },
            {
              x: 0,
              scale: 1,
              opacity: 1,
              ease: "power2.out",
              scrollTrigger: {
                trigger: introPinRef.current,
                start: "top top",
                end: "+=850",
                pin: true,
                scrub: 0.9,
                anticipatePin: 1,
              },
            }
          );
        }

        // 3. Features Preview: Pinned horizontal scrolling showcase
        if (featuresPinRef.current && featuresTrackRef.current) {
          const track = featuresTrackRef.current;
          const scrollWidth = track.scrollWidth - window.innerWidth + 120;
          gsap.to(track, {
            x: -Math.max(400, scrollWidth),
            ease: "none",
            scrollTrigger: {
              trigger: featuresPinRef.current,
              start: "top top",
              end: "+=2100",
              pin: true,
              scrub: 0.9,
              anticipatePin: 1,
            },
          });
        }

        // 4. How It Works: Step stagger
        if (howRef.current) {
          gsap.from("[data-how-step]", {
            y: 28,
            opacity: 0,
            stagger: 0.12,
            duration: 0.7,
            ease: "power2.out",
            scrollTrigger: {
              trigger: howRef.current,
              start: "top 72%",
              once: true,
            },
          });
        }

        // 5. AI Showcase: Progressive conversation reveal
        if (aiRef.current) {
          gsap.from("[data-ai-bubble]", {
            y: 24,
            opacity: 0,
            stagger: 0.18,
            duration: 0.7,
            ease: "power2.out",
            scrollTrigger: {
              trigger: aiRef.current,
              start: "top 75%",
              once: true,
            },
          });
        }

        // 6. Why MngWell: Alternating horizontal entrance
        gsap.from("[data-why-card]", {
          x: (i) => (i % 2 === 0 ? -36 : 36),
          opacity: 0,
          stagger: 0.1,
          duration: 0.75,
          ease: "power2.out",
          scrollTrigger: {
            trigger: "[data-why-section]",
            start: "top 75%",
            once: true,
          },
        });

        // 7. Privacy & Security: Subtle vertical parallax
        if (privacyRef.current) {
          gsap.fromTo(
            "[data-privacy-cards]",
            { y: 40 },
            {
              y: -30,
              ease: "none",
              scrollTrigger: {
                trigger: privacyRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        }

        // 9. Final CTA: Smooth dramatic reveal
        if (ctaRef.current) {
          gsap.from(ctaRef.current, {
            scale: 0.94,
            y: 32,
            opacity: 0,
            duration: 0.85,
            ease: "power3.out",
            scrollTrigger: {
              trigger: ctaRef.current,
              start: "top 80%",
              once: true,
            },
          });
        }
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <div ref={rootRef} className="bg-white text-[#171C28]">
      {/* ------------------------------------------------------------------ */}
      {/* SECTION 1: THE PROBLEM (MUI + UNSLOP, OPPOSITE DIRECTIONS)         */}
      {/* ------------------------------------------------------------------ */}
      <section
        data-problem-section
        className="overflow-hidden bg-white py-20 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div data-problem-left className="lg:col-span-6">
              <p className="text-sm font-medium text-[#1557E8]">
                The everyday problem
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-[-0.025em] text-[#071A42] sm:text-4xl lg:leading-[1.12]">
                Life is full of important things. Managing them shouldn&apos;t
                be difficult.
              </h2>

              <List
                disablePadding
                sx={{
                  mt: 4,
                  borderTop: "1px solid #E7EAF0",
                  borderBottom: "1px solid #E7EAF0",
                }}
              >
                {[
                  {
                    num: "01",
                    icon: FolderOpen,
                    title: "Scattered information",
                    body: "Important documents are stored across phones, emails, folders and physical files.",
                  },
                  {
                    num: "02",
                    icon: CalendarClock,
                    title: "Forgotten deadlines",
                    body: "Renewals, warranties and maintenance dates are easy to miss.",
                  },
                  {
                    num: "03",
                    icon: HelpCircle,
                    title: "Unclear next steps",
                    body: "Knowing something is expiring isn't enough. People need to understand what to do next.",
                  },
                ].map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <ListItem
                      key={item.title}
                      disableGutters
                      divider={idx < 2}
                      sx={{
                        py: 2.5,
                        alignItems: "flex-start",
                        gap: 2,
                        borderColor: "#E7EAF0",
                      }}
                    >
                      <ListItemIcon sx={{ minWidth: 28, mt: 0.5 }}>
                        <Icon
                          className="h-4 w-4 text-[#747B89]"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <span className="flex items-center gap-2 text-base font-semibold text-[#071A42]">
                            <span className="font-mono text-xs font-medium text-[#747B89] tabular-nums">
                              {item.num}
                            </span>
                            <span>{item.title}</span>
                          </span>
                        }
                        secondary={item.body}
                        slotProps={{
                          secondary: {
                            sx: {
                              mt: 0.5,
                              fontSize: "0.875rem",
                              lineHeight: 1.6,
                              color: "#747B89",
                            },
                          },
                        }}
                      />
                    </ListItem>
                  );
                })}
              </List>
            </div>

            <div data-problem-right className="lg:col-span-6">
              <Paper
                elevation={0}
                sx={{
                  border: "1px solid #E7EAF0",
                  borderRadius: 3,
                  backgroundColor: "#F8F9FC",
                  overflow: "hidden",
                }}
              >
                <div className="flex items-center justify-between border-b border-[#E7EAF0] bg-white px-5 py-4">
                  <span className="text-xs font-semibold text-[#071A42]">
                    Where records get lost today
                  </span>
                  <Chip
                    label="4 disconnected places"
                    size="small"
                    sx={{
                      height: 24,
                      borderRadius: 1.5,
                      border: "1px solid #E7EAF0",
                      backgroundColor: "#F8F9FC",
                      color: "#747B89",
                      fontSize: "0.7rem",
                      fontWeight: 500,
                    }}
                  />
                </div>

                <List disablePadding sx={{ p: 2, display: "grid", gap: 1.25 }}>
                  {[
                    {
                      icon: Mail,
                      record: "Motor insurance policy",
                      place: "Email inbox",
                      status: "Buried 8 months",
                      urgent: false,
                    },
                    {
                      icon: Archive,
                      record: "Kitchen appliance receipt",
                      place: "Kitchen drawer",
                      status: "Fading ink",
                      urgent: false,
                    },
                    {
                      icon: Smartphone,
                      record: "Passport scan",
                      place: "Phone gallery",
                      status: "Unindexed",
                      urgent: false,
                    },
                    {
                      icon: Car,
                      record: "Vehicle registration",
                      place: "Glovebox",
                      status: "Renewal missed",
                      urgent: true,
                    },
                  ].map((row) => {
                    const Icon = row.icon;
                    return (
                      <ListItem
                        key={row.record}
                        sx={{
                          borderRadius: 2,
                          border: "1px solid #E7EAF0",
                          backgroundColor: "#FFFFFF",
                          px: 2,
                          py: 1.5,
                        }}
                        secondaryAction={
                          <span
                            className={`text-xs font-medium ${
                              row.urgent ? "text-[#1557E8]" : "text-[#747B89]"
                            }`}
                          >
                            {row.status}
                          </span>
                        }
                      >
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          <Icon
                            className="h-4 w-4 text-[#747B89]"
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                        </ListItemIcon>
                        <ListItemText
                          primary={row.record}
                          secondary={row.place}
                          slotProps={{
                            primary: {
                              fontSize: "0.875rem",
                              fontWeight: 600,
                              color: "#071A42",
                            },
                            secondary: {
                              fontSize: "0.75rem",
                              color: "#747B89",
                            },
                          }}
                        />
                      </ListItem>
                    );
                  })}
                </List>

                <div className="flex items-center justify-between border-t border-[#E7EAF0] bg-white px-5 py-3 text-xs text-[#747B89]">
                  <span>No unified reminders</span>
                  <span className="font-medium text-[#071A42] tabular-nums">
                    4 separate locations
                  </span>
                </div>
              </Paper>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* SECTION 2: INTRODUCING MNGWELL (PINNED HORIZONTAL REVEAL)          */}
      {/* ------------------------------------------------------------------ */}
      <section
        ref={introPinRef}
        className="overflow-hidden bg-[#071A42] py-20 text-white lg:flex lg:min-h-[calc(100vh-4rem)] lg:items-center lg:py-16"
      >
        <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2868F5]">
              INTRODUCING MNGWELL
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-[-0.025em] text-white sm:text-5xl lg:leading-[1.1]">
              One intelligent place for everything that matters.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              MngWell brings your personal documents, assets and
              responsibilities together, understands your records, and helps you
              take the right action at the right time.
            </p>
          </div>

          <div
            ref={introMockupRef}
            className="mt-10 overflow-hidden rounded-2xl border border-white/15 bg-white text-[#171C28] shadow-2xl will-change-transform"
          >
            <div className="flex items-center justify-between border-b border-[#E7EAF0] bg-[#F8F9FC] px-5 py-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
              </div>
              <div className="rounded-full border border-[#E7EAF0] bg-white px-4 py-1 text-xs text-[#747B89]">
                app.mngwell.com/space
              </div>
              <span className="text-xs font-medium text-[#1557E8]">Synced</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="border-b border-[#E7EAF0] bg-[#061331] p-6 text-white lg:col-span-3 lg:border-b-0 lg:border-r">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white p-1">
                    <img
                      src="/logo.png"
                      alt="MngWell"
                      width={20}
                      height={16}
                      className="h-full w-auto object-contain"
                    />
                  </div>
                  <span className="text-sm font-bold">MngWell</span>
                </div>
                <div className="mt-6 space-y-1.5 text-sm">
                  <div className="rounded-lg bg-[#1557E8] px-3 py-2 font-medium text-white">
                    Overview
                  </div>
                  <div className="rounded-lg px-3 py-2 text-slate-300">
                    Documents
                  </div>
                  <div className="rounded-lg px-3 py-2 text-slate-300">
                    Assets &amp; Warranties
                  </div>
                  <div className="rounded-lg px-3 py-2 text-slate-300">
                    Reminders
                  </div>
                  <div className="rounded-lg px-3 py-2 text-slate-300">
                    AI Assistant
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-8 lg:col-span-9">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7EAF0] pb-5">
                  <div>
                    <h3 className="text-xl font-bold text-[#071A42]">
                      Personal Space Overview
                    </h3>
                    <p className="text-sm text-[#747B89]">
                      12 active records • 2 upcoming renewals
                    </p>
                  </div>
                  <Chip
                    label="All records verified"
                    size="small"
                    sx={{
                      backgroundColor: "#EEF3FF",
                      color: "#1557E8",
                      fontWeight: 600,
                    }}
                  />
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="rounded-xl border border-[#E7EAF0] bg-[#F8F9FC] p-4">
                    <p className="text-xs font-medium text-[#747B89]">
                      Next Renewal
                    </p>
                    <p className="mt-1 text-base font-bold text-[#071A42]">
                      Vehicle Insurance
                    </p>
                    <p className="mt-1 text-xs font-medium text-[#1557E8]">
                      Due in 24 days • Checklist ready
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E7EAF0] bg-[#F8F9FC] p-4">
                    <p className="text-xs font-medium text-[#747B89]">
                      Travel Identity
                    </p>
                    <p className="mt-1 text-base font-bold text-[#071A42]">
                      Passport
                    </p>
                    <p className="mt-1 text-xs text-[#747B89]">
                      Valid until Oct 2031
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E7EAF0] bg-[#F8F9FC] p-4">
                    <p className="text-xs font-medium text-[#747B89]">
                      Protected Asset
                    </p>
                    <p className="mt-1 text-base font-bold text-[#071A42]">
                      Kitchen Range
                    </p>
                    <p className="mt-1 text-xs text-[#747B89]">
                      5-year warranty • Receipt linked
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* SECTION 3: FEATURES PREVIEW (PINNED HORIZONTAL SCROLL SHOWCASE)    */}
      {/* ------------------------------------------------------------------ */}
      <section
        ref={featuresPinRef}
        className="overflow-hidden border-b border-[#E7EAF0] bg-white py-20 lg:flex lg:h-[calc(100vh-4rem)] lg:flex-col lg:justify-center lg:py-12"
      >
        <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E7EAF0] pb-5 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1557E8]">
                CAPABILITIES
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-[#071A42] sm:text-4xl">
                Everything important. Under control.
              </h2>
            </div>
            <Link
              href="/features"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1557E8] hover:text-[#071A42]"
            >
              Explore all features
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Desktop Horizontal Track / Mobile Swipeable Snap Carousel */}
        <div className="mt-10 overflow-x-auto snap-x snap-mandatory lg:overflow-visible">
          <div
            ref={featuresTrackRef}
            className="flex gap-6 px-6 lg:px-10 will-change-transform"
          >
            {FEATURES_LIST.map((feat) => {
              const Icon = feat.icon;
              return (
                <Paper
                  key={feat.id}
                  component="article"
                  elevation={0}
                  className="w-[86vw] shrink-0 snap-center sm:w-[480px] lg:w-[540px]"
                  sx={{
                    border: "1px solid #E7EAF0",
                    borderRadius: 3,
                    backgroundColor: "#FFFFFF",
                    p: 3,
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center gap-2">
                      <Icon
                        className="h-4 w-4 text-[#747B89]"
                        strokeWidth={1.5}
                      />
                      <span className="font-mono text-xs font-medium text-[#747B89] tabular-nums">
                        {feat.num}
                      </span>
                    </div>
                    <Button
                      component={Link}
                      href={`/features#${feat.id}`}
                      variant="text"
                      size="small"
                      endIcon={<ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />}
                      sx={{
                        color: "#1557E8",
                        fontSize: "0.75rem",
                        fontWeight: 600,
                        px: 1,
                        "&:hover": { backgroundColor: "#EEF3FF" },
                      }}
                    >
                      Learn More
                    </Button>
                  </div>

                  <h3 className="mt-3 text-xl font-bold tracking-[-0.02em] text-[#071A42]">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#747B89]">
                    {feat.description}
                  </p>

                  <div className="mt-5">{feat.preview}</div>
                </Paper>
              );
            })}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* SECTION 4: HOW IT WORKS (HORIZONTAL CONNECTED JOURNEY)             */}
      {/* ------------------------------------------------------------------ */}
      <section
        ref={howRef}
        className="border-b border-[#E7EAF0] bg-[#F8F9FC] py-20 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-medium text-[#1557E8]">
                How it works
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-[#071A42] sm:text-4xl">
                From information to action. In four simple steps.
              </h2>
            </div>
            <Button
              component={Link}
              href="/how-it-works"
              variant="text"
              size="small"
              endIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.5} />}
              sx={{
                color: "#1557E8",
                fontSize: "0.875rem",
                fontWeight: 600,
                px: 1.25,
                alignSelf: { xs: "flex-start", md: "flex-end" },
                "&:hover": { backgroundColor: "#EEF3FF" },
              }}
            >
              See full user journey
            </Button>
          </div>

          <Paper
            elevation={0}
            sx={{
              mt: 5,
              border: "1px solid #E7EAF0",
              borderRadius: 3,
              backgroundColor: "#FFFFFF",
              overflow: "hidden",
            }}
          >
            <div className="grid grid-cols-1 divide-y divide-[#E7EAF0] md:grid-cols-2 md:divide-y-0 lg:grid-cols-4 lg:divide-x">
              {[
                {
                  num: "01",
                  title: "Upload",
                  desc: "Add your documents and personal records.",
                  meta: "PDF, photo, or scan",
                  icon: UploadCloud,
                },
                {
                  num: "02",
                  title: "Understand",
                  desc: "AI extracts relevant information for your review.",
                  meta: "Dates & terms extracted",
                  icon: Cpu,
                },
                {
                  num: "03",
                  title: "Stay Ahead",
                  desc: "Track deadlines, warranties and responsibilities.",
                  meta: "30 & 7 day alerts",
                  icon: Clock,
                },
                {
                  num: "04",
                  title: "Take Action",
                  desc: "Get personalized guidance and understand your next steps.",
                  meta: "Verified renewal steps",
                  icon: CheckCircle2,
                },
              ].map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.num}
                    data-how-step
                    className="flex flex-col justify-between p-6 lg:p-7 transition-colors hover:bg-[#F8F9FC]/60"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-semibold text-[#1557E8] tabular-nums">
                          {step.num}
                        </span>
                        <Icon
                          className="h-4 w-4 text-[#747B89]"
                          strokeWidth={1.5}
                        />
                      </div>
                      <h3 className="mt-5 text-lg font-bold tracking-[-0.015em] text-[#071A42]">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#747B89]">
                        {step.desc}
                      </p>
                    </div>
                    <p className="mt-6 border-t border-[#E7EAF0] pt-3 text-xs font-medium text-[#747B89] tabular-nums">
                      {step.meta}
                    </p>
                  </div>
                );
              })}
            </div>
          </Paper>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* SECTION 5: AI INTELLIGENCE SHOWCASE (PROGRESSIVE REVEAL)           */}
      {/* ------------------------------------------------------------------ */}
      <section
        ref={aiRef}
        className="border-b border-[#E7EAF0] bg-white py-20 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-[#1557E8]">
                AI intelligence
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-[#071A42] sm:text-4xl">
                More than reminders. Intelligence that understands.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#747B89]">
                MngWell connects your stored documents with clear, contextual
                answers, so you never have to dig through folders to find one
                expiry date or renewal requirement.
              </p>
              <Divider sx={{ my: 3, borderColor: "#E7EAF0" }} />
              <div className="space-y-3">
                <div className="flex items-center gap-2.5 text-sm text-[#071A42]">
                  <FileText className="h-4 w-4 shrink-0 text-[#747B89]" strokeWidth={1.5} />
                  <span>Answers grounded in your uploaded records</span>
                </div>
                <div className="flex items-center gap-2.5 text-sm text-[#071A42]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1557E8]" strokeWidth={1.5} />
                  <span>Direct renewal checklists when dates approach</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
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
                    MngWell Assistant
                  </span>
                  <span className="font-mono text-xs text-[#747B89] tabular-nums">
                    Policy #MV-88412
                  </span>
                </div>

                <div className="space-y-5 p-5 sm:p-6">
                  <div className="flex justify-end" data-ai-bubble>
                    <div className="rounded-2xl rounded-br-xs bg-[#071A42] px-4 py-2.5 text-sm font-medium text-white">
                      When does my vehicle insurance expire?
                    </div>
                  </div>

                  <div data-ai-bubble className="space-y-4">
                    <p className="text-sm leading-relaxed text-[#171C28]">
                      Your comprehensive vehicle insurance policy expires on{" "}
                      <span className="font-semibold text-[#071A42] tabular-nums">
                        18 May 2027
                      </span>{" "}
                      <span className="text-[#747B89] tabular-nums">
                        (24 days remaining).
                      </span>
                    </p>

                    <Paper
                      elevation={0}
                      data-ai-bubble
                      sx={{
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 2,
                        border: "1px solid #E7EAF0",
                        borderRadius: 2.5,
                        backgroundColor: "#F8F9FC",
                        p: 2,
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <Car
                          className="h-4 w-4 shrink-0 text-[#747B89]"
                          strokeWidth={1.5}
                        />
                        <div>
                          <p className="text-sm font-semibold text-[#071A42]">
                            Vehicle Insurance Policy
                          </p>
                          <p className="text-xs text-[#747B89] tabular-nums">
                            Comprehensive Coverage · Exp 18 May 2027
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="contained"
                        size="small"
                        disableElevation
                        onClick={() => setShowRenewalSteps((prev) => !prev)}
                        sx={{
                          backgroundColor: "#1557E8",
                          fontSize: "0.75rem",
                          fontWeight: 600,
                          textTransform: "none",
                          borderRadius: 2,
                          px: 2,
                          "&:hover": { backgroundColor: "#071A42" },
                        }}
                      >
                        {showRenewalSteps
                          ? "Hide Renewal Guidance"
                          : "Get Renewal Guidance"}
                      </Button>
                    </Paper>

                    <Collapse in={showRenewalSteps}>
                      <Paper
                        elevation={0}
                        sx={{
                          border: "1px solid #E7EAF0",
                          borderRadius: 2.5,
                          backgroundColor: "#FFFFFF",
                          overflow: "hidden",
                        }}
                      >
                        <div className="border-b border-[#E7EAF0] bg-[#F8F9FC] px-4 py-2">
                          <span className="text-xs font-semibold text-[#1557E8]">
                            Recommended next steps
                          </span>
                        </div>
                        <List disablePadding>
                          {[
                            "Verify current vehicle registration and emission record.",
                            "Review No-Claim Bonus (NCB) eligibility before renewal.",
                            "Confirm renewal at least 7 days prior to 18 May 2027.",
                          ].map((stepText, idx) => (
                            <ListItem
                              key={stepText}
                              divider={idx < 2}
                              sx={{ px: 2, py: 1.25, borderColor: "#E7EAF0" }}
                            >
                              <ListItemIcon sx={{ minWidth: 28 }}>
                                <span className="font-mono text-xs font-medium text-[#747B89] tabular-nums">
                                  0{idx + 1}
                                </span>
                              </ListItemIcon>
                              <ListItemText
                                primary={stepText}
                                slotProps={{
                                  primary: {
                                    sx: {
                                      fontSize: "0.8125rem",
                                      color: "#071A42",
                                    },
                                  },
                                }}
                              />
                            </ListItem>
                          ))}
                        </List>
                      </Paper>
                    </Collapse>
                  </div>
                </div>
              </Paper>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* SECTION 6: WHY MNGWELL                                             */}
      {/* ------------------------------------------------------------------ */}
      <section
        data-why-section
        className="overflow-hidden border-b border-[#E7EAF0] bg-[#F8F9FC] py-20 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start lg:gap-16">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-[#1557E8]">
                Why MngWell
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-[#071A42] sm:text-4xl">
                Less remembering. More living.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#747B89]">
                Personal administration should happen quietly in the background,
                not take up mental space every week.
              </p>
              <Button
                component={Link}
                href="/about"
                variant="outlined"
                size="small"
                endIcon={<ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />}
                sx={{
                  mt: 3,
                  borderColor: "#E7EAF0",
                  backgroundColor: "#FFFFFF",
                  color: "#071A42",
                  fontSize: "0.8125rem",
                  fontWeight: 600,
                  textTransform: "none",
                  borderRadius: 2,
                  px: 2,
                  py: 0.75,
                  "&:hover": {
                    borderColor: "#1557E8",
                    backgroundColor: "#EEF3FF",
                  },
                }}
              >
                About our approach
              </Button>
            </div>

            <div className="lg:col-span-7">
              <Paper
                elevation={0}
                sx={{
                  border: "1px solid #E7EAF0",
                  borderRadius: 3,
                  backgroundColor: "#FFFFFF",
                  overflow: "hidden",
                }}
              >
                <List disablePadding>
                  {[
                    {
                      title: "Everything in One Place",
                      desc: "Keep personal records, asset warranties, and household deadlines unified in one structured vault.",
                      icon: FolderOpen,
                    },
                    {
                      title: "Proactive by Design",
                      desc: "Receive timely reminders before renewals or coverage windows close, never after.",
                      icon: BellRing,
                    },
                    {
                      title: "Smarter Personal Decisions",
                      desc: "Pair stored documents with clear guidance so every administrative task takes minutes.",
                      icon: Compass,
                    },
                    {
                      title: "Privacy and Control",
                      desc: "Your records stay private, isolated to your account, and strictly under your control.",
                      icon: Lock,
                    },
                  ].map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <ListItem
                        key={item.title}
                        data-why-card
                        divider={idx < 3}
                        sx={{
                          alignItems: "flex-start",
                          gap: 2,
                          px: { xs: 2.5, sm: 3.5 },
                          py: 2.5,
                          borderColor: "#E7EAF0",
                          transition: "background-color 150ms ease",
                          "&:hover": { backgroundColor: "#F8F9FC" },
                        }}
                      >
                        <ListItemIcon sx={{ minWidth: 28, mt: 0.5 }}>
                          <span className="font-mono text-xs font-semibold text-[#1557E8] tabular-nums">
                            0{idx + 1}
                          </span>
                        </ListItemIcon>
                        <ListItemText
                          primary={item.title}
                          secondary={item.desc}
                          slotProps={{
                            primary: {
                              sx: {
                                fontSize: "1.0625rem",
                                fontWeight: 700,
                                color: "#071A42",
                                letterSpacing: "-0.015em",
                              },
                            },
                            secondary: {
                              sx: {
                                mt: 0.5,
                                fontSize: "0.875rem",
                                lineHeight: 1.6,
                                color: "#747B89",
                              },
                            },
                          }}
                        />
                        <Icon
                          className="mt-1 hidden h-4 w-4 shrink-0 text-[#747B89] sm:block"
                          strokeWidth={1.5}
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

      {/* ------------------------------------------------------------------ */}
      {/* SECTION 7: PRIVACY AND SECURITY (SUBTLE PARALLAX)                  */}
      {/* ------------------------------------------------------------------ */}
      <section
        id="privacy"
        ref={privacyRef}
        className="overflow-hidden border-b border-[#E7EAF0] bg-[#EEF3FF] py-20 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-[#1557E8]">
                Privacy and security
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-[#071A42] sm:text-4xl">
                Your personal information deserves protection.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#747B89]">
                MngWell is built around privacy from the ground up, so sensitive
                identity documents and household records remain yours alone.
              </p>
              <Button
                component={Link}
                href="/faq"
                variant="outlined"
                size="small"
                endIcon={<ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />}
                sx={{
                  mt: 3,
                  borderColor: "#D6E0F5",
                  backgroundColor: "#FFFFFF",
                  color: "#071A42",
                  fontSize: "0.8125rem",
                  fontWeight: 600,
                  textTransform: "none",
                  borderRadius: 2,
                  px: 2,
                  py: 0.75,
                  "&:hover": {
                    borderColor: "#1557E8",
                    backgroundColor: "#FFFFFF",
                  },
                }}
              >
                Read privacy FAQ
              </Button>
            </div>

            <div
              data-privacy-cards
              className="lg:col-span-7 will-change-transform"
            >
              <Paper
                elevation={0}
                sx={{
                  border: "1px solid #D6E0F5",
                  borderRadius: 3,
                  backgroundColor: "#FFFFFF",
                  overflow: "hidden",
                }}
              >
                <div className="flex items-center justify-between border-b border-[#E7EAF0] bg-[#F8F9FC] px-5 py-3">
                  <span className="text-xs font-semibold text-[#071A42]">
                    Vault safeguards
                  </span>
                  <span className="text-xs font-medium text-[#1557E8]">
                    Account-isolated
                  </span>
                </div>

                <List disablePadding>
                  {[
                    {
                      icon: UserCheck,
                      title: "Secure authentication",
                      desc: "Protected sign-in sessions scoped to your account.",
                    },
                    {
                      icon: Lock,
                      title: "Private document storage",
                      desc: "Personal files and records kept separate from other users.",
                    },
                    {
                      icon: Shield,
                      title: "Encrypted data transmission",
                      desc: "Records and metadata travel over encrypted connections.",
                    },
                    {
                      icon: KeyRound,
                      title: "User-controlled access",
                      desc: "You decide what you upload, keep, or remove.",
                    },
                    {
                      icon: Eye,
                      title: "Personal information privacy",
                      desc: "Your records are never sold or shared for advertising.",
                    },
                  ].map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <ListItem
                        key={item.title}
                        divider={idx < 4}
                        sx={{
                          px: { xs: 2.5, sm: 3 },
                          py: 1.75,
                          borderColor: "#E7EAF0",
                          transition: "background-color 150ms ease",
                          "&:hover": { backgroundColor: "#F8F9FC" },
                        }}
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
                                fontSize: "0.8125rem",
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

      {/* ------------------------------------------------------------------ */}
      {/* SECTION 8: FAQ                                                     */}
      {/* ------------------------------------------------------------------ */}
      <section className="border-b border-[#E7EAF0] bg-white py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start lg:gap-16">
            <div className="lg:col-span-4 lg:sticky lg:top-24">
              <p className="text-xs font-medium text-[#1557E8]">
                Common questions
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-[#071A42] sm:text-4xl">
                Answers to common questions.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#747B89]">
                Everything you need to know about organizing documents, tracking
                renewals, and keeping your household records private.
              </p>
              <Button
                component={Link}
                href="/faq"
                variant="outlined"
                size="small"
                endIcon={<ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />}
                sx={{
                  mt: 3,
                  borderColor: "#E7EAF0",
                  backgroundColor: "#FFFFFF",
                  color: "#071A42",
                  fontSize: "0.8125rem",
                  fontWeight: 600,
                  textTransform: "none",
                  borderRadius: 2,
                  px: 2,
                  py: 0.75,
                }}
              >
                View all FAQ categories
              </Button>
            </div>

            <div className="lg:col-span-8">
              <FaqAccordion items={HOMEPAGE_FAQ} />
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* SECTION 9: FINAL CTA (SMOOTH SCALE & OPACITY REVEAL)               */}
      {/* ------------------------------------------------------------------ */}
      <section className="overflow-hidden bg-[#071A42] py-20 text-white lg:py-28">
        <div
          ref={ctaRef}
          className="mx-auto max-w-7xl px-6 lg:px-10"
        >
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium text-[#8AB4FF]">
                Start with MngWell
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-white sm:text-5xl">
                Take control of everything important.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Bring your documents, assets, and responsibilities together in
                one calm, organized space.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button
                  component={Link}
                  href="/signup"
                  variant="contained"
                  size="large"
                  endIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.5} />}
                  sx={{
                    height: 46,
                    px: 3.5,
                    fontSize: "0.9375rem",
                    fontWeight: 600,
                    backgroundColor: "#1557E8",
                    "&:hover": { backgroundColor: "#2868F5" },
                  }}
                >
                  Get Started — It&apos;s Free
                </Button>
                <Button
                  component={Link}
                  href="/features"
                  variant="outlined"
                  size="large"
                  sx={{
                    height: 46,
                    px: 3,
                    fontSize: "0.9375rem",
                    fontWeight: 600,
                    borderColor: "rgba(255, 255, 255, 0.22)",
                    color: "#FFFFFF",
                    "&:hover": {
                      borderColor: "#FFFFFF",
                    },
                  }}
                >
                  Explore features
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <Paper
                elevation={0}
                sx={{
                  border: "1px solid rgba(255, 255, 255, 0.12)",
                  borderRadius: 3,
                  backgroundColor: "rgba(255, 255, 255, 0.04)",
                  overflow: "hidden",
                }}
              >
                <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
                  <span className="text-xs font-semibold text-white">
                    MngWell
                  </span>
                  <span className="text-xs text-slate-300">
                    Know what matters. Do what&apos;s next.
                  </span>
                </div>
                <List disablePadding>
                  {[
                    {
                      icon: FileText,
                      title: "Personal records",
                      desc: "Indexed and searchable in one vault",
                    },
                    {
                      icon: BellRing,
                      title: "Expiry alerts",
                      desc: "30 and 7 day reminders before deadlines",
                    },
                    {
                      icon: CheckCircle2,
                      title: "Renewal guidance",
                      desc: "Clear next-step checklists when action is due",
                    },
                  ].map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <ListItem
                        key={item.title}
                        divider={idx < 2}
                        sx={{
                          px: 2.5,
                          py: 2,
                          borderColor: "rgba(255, 255, 255, 0.1)",
                        }}
                      >
                        <ListItemIcon sx={{ minWidth: 34 }}>
                          <Icon
                            className="h-4 w-4 text-[#8AB4FF]"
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
                                color: "#FFFFFF",
                              },
                            },
                            secondary: {
                              sx: {
                                mt: 0.25,
                                fontSize: "0.8125rem",
                                color: "#94A3B8",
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
    </div>
  );
}
