"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import Link from "next/link";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import IconButton from "@mui/material/IconButton";
import Divider from "@mui/material/Divider";
import {
  X,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Lock,
  Unlock,
  Car,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/*  12 PERSONAL ESSENTIALS DATA                                               */
/* -------------------------------------------------------------------------- */

const ESSENTIALS = [
  {
    id: "wallet",
    name: "Premium Wallet",
    category: "Assets",
    filterKey: "Assets",
    tooltip: "Premium Wallet — Personal Essentials",
    eyebrow: "PERSONAL ESSENTIALS",
    title: "Everything Important, Together.",
    description:
      "Keep your important documents, identity records, and everyday essentials organized in one intelligent space.",
    tags: ["wallet", "cards", "identity", "assets", "essentials"],
    featured: true,
    baseTilt: { rx: 12, ry: -16, rz: -6 },
  },
  {
    id: "passport",
    name: "Passport",
    category: "Documents",
    filterKey: "Documents",
    tooltip: "Passport — Travel Identity",
    eyebrow: "TRAVEL IDENTITY",
    title: "Ready for Every Departure.",
    description:
      "Keep your travel identity information organized and stay ahead of expiry dates.",
    tags: ["passport", "travel", "documents", "identity"],
    baseTilt: { rx: -10, ry: 14, rz: 5 },
  },
  {
    id: "licence",
    name: "Driving Licence",
    category: "Documents",
    filterKey: "Documents",
    tooltip: "Driving Licence — Official ID",
    eyebrow: "OFFICIAL IDENTITY",
    title: "Verified Driving Credentials.",
    description:
      "Know when your licence expires and understand the renewal steps.",
    tags: ["driving", "licence", "license", "identity", "documents", "vehicle"],
    baseTilt: { rx: 8, ry: 18, rz: -4 },
  },
  {
    id: "identity",
    name: "Identity Card",
    category: "Documents",
    filterKey: "Documents",
    tooltip: "Identity Card — National Record",
    eyebrow: "IDENTITY RECORD",
    title: "Core Identification, Secured.",
    description:
      "Store national tax and identity numbers with instant access whenever verification is required.",
    tags: ["identity", "id", "card", "documents"],
    baseTilt: { rx: -8, ry: -14, rz: 6 },
  },
  {
    id: "insurance",
    name: "Insurance Document",
    category: "Warranties",
    filterKey: "Warranties",
    tooltip: "Insurance Document — Policy Coverage",
    eyebrow: "POLICY & COVERAGE",
    title: "Coverage Without Guesswork.",
    description:
      "Track coverage periods, renewal dates, and important policy information.",
    tags: ["insurance", "policy", "warranties", "documents"],
    baseTilt: { rx: 11, ry: 10, rz: -5 },
  },
  {
    id: "property",
    name: "Property Document",
    category: "Assets",
    filterKey: "Assets",
    tooltip: "Property Document — Deed & Title",
    eyebrow: "PROPERTY & DEEDS",
    title: "Your Home Records, Preserved.",
    description:
      "Keep title deeds, lease agreements, and property tax records structured in one reliable archive.",
    tags: ["property", "house", "deed", "assets", "documents"],
    baseTilt: { rx: -9, ry: 15, rz: 4 },
  },
  {
    id: "vehicle-key",
    name: "Vehicle Key",
    category: "Assets",
    filterKey: "Assets",
    tooltip: "Vehicle Key — Ownership & Service",
    eyebrow: "VEHICLE OWNERSHIP",
    title: "Every Vehicle Detail Linked.",
    description:
      "Connect spare keys, service intervals, emission certificates, and registration dates in one place.",
    tags: ["vehicle", "key", "car", "assets"],
    baseTilt: { rx: 14, ry: -12, rz: 8 },
  },
  {
    id: "smartphone",
    name: "Smartphone",
    category: "Responsibilities",
    filterKey: "Responsibilities",
    tooltip: "Smartphone — Daily Responsibilities",
    eyebrow: "CONNECTED LIFE",
    title: "Everyday Clarity in Your Pocket.",
    description:
      "Manage your everyday responsibilities from one place.",
    tags: ["smartphone", "phone", "responsibilities", "reminders"],
    baseTilt: { rx: -11, ry: -15, rz: -5 },
  },
  {
    id: "laptop",
    name: "Laptop",
    category: "Responsibilities",
    filterKey: "Responsibilities",
    tooltip: "Laptop — Digital Vault & Receipts",
    eyebrow: "WORKSPACE & DEVICES",
    title: "Devices & Warranties, Tracked.",
    description:
      "Pair personal electronics with purchase receipts, serial numbers, and extended protection windows.",
    tags: ["laptop", "device", "warranties", "responsibilities", "assets"],
    baseTilt: { rx: 10, ry: -14, rz: 4 },
  },
  {
    id: "wristwatch",
    name: "Wristwatch",
    category: "Responsibilities",
    filterKey: "Responsibilities",
    tooltip: "Wristwatch — Schedules & Deadlines",
    eyebrow: "TIME & CADENCE",
    title: "Never Miss a Renewal Window.",
    description:
      "Graduated reminders keep upcoming deadlines visible weeks before action is required.",
    tags: ["watch", "wristwatch", "schedule", "responsibilities"],
    baseTilt: { rx: 9, ry: 14, rz: -7 },
  },
  {
    id: "car-fob",
    name: "Premium Car Key Fob",
    category: "Assets",
    filterKey: "Assets",
    tooltip: "Car Key Fob — Vehicle Assets",
    eyebrow: "AUTOMOTIVE ASSET",
    title: "Ownership, Simplified.",
    description:
      "Keep auto insurance, roadside assistance, and maintenance logs paired with your vehicle.",
    tags: ["car", "fob", "key", "vehicle", "assets"],
    baseTilt: { rx: -12, ry: 12, rz: 6 },
  },
  {
    id: "folder",
    name: "Document Folder",
    category: "Documents",
    filterKey: "Documents",
    tooltip: "Document Folder — Organized Archive",
    eyebrow: "ARCHIVAL SYSTEM",
    title: "Every Record, Indexed.",
    description:
      "Replace scattered paper stacks with a calm, searchable archive built for real life.",
    tags: ["folder", "documents", "archive", "warranties"],
    baseTilt: { rx: 10, ry: 16, rz: -4 },
  },
];

const THROW_TOASTS = [
  "Nice throw.",
  "Everything comes back.",
  "Your essentials, always within reach.",
];

/* -------------------------------------------------------------------------- */
/*  ROUNDED-RECTANGLE ARC-LENGTH ORBIT MATH                                   */
/* -------------------------------------------------------------------------- */

function buildRoundedRectLUT(rx, ry, cornerR, samples = 360) {
  const r = Math.min(cornerR, rx * 0.85, ry * 0.85);
  const straightW = Math.max(0, 2 * (rx - r));
  const straightH = Math.max(0, 2 * (ry - r));
  const arcLen = 0.5 * Math.PI * r;
  const totalLen = 2 * straightW + 2 * straightH + 4 * arcLen;

  const points = [];
  for (let i = 0; i < samples; i++) {
    let d = (i / samples) * totalLen;
    let x = 0;
    let y = 0;

    // Top edge (left to right)
    if (d < straightW) {
      x = -(rx - r) + d;
      y = -ry;
    } else {
      d -= straightW;
      // Top-right corner
      if (d < arcLen) {
        const a = -Math.PI / 2 + (d / arcLen) * (Math.PI / 2);
        x = rx - r + Math.cos(a) * r;
        y = -(ry - r) + Math.sin(a) * r;
      } else {
        d -= arcLen;
        // Right edge
        if (d < straightH) {
          x = rx;
          y = -(ry - r) + d;
        } else {
          d -= straightH;
          // Bottom-right corner
          if (d < arcLen) {
            const a = (d / arcLen) * (Math.PI / 2);
            x = rx - r + Math.cos(a) * r;
            y = ry - r + Math.sin(a) * r;
          } else {
            d -= arcLen;
            // Bottom edge (right to left)
            if (d < straightW) {
              x = rx - r - d;
              y = ry;
            } else {
              d -= straightW;
              // Bottom-left corner
              if (d < arcLen) {
                const a = Math.PI / 2 + (d / arcLen) * (Math.PI / 2);
                x = -(rx - r) + Math.cos(a) * r;
                y = ry - r + Math.sin(a) * r;
              } else {
                d -= arcLen;
                // Left edge (bottom to top)
                if (d < straightH) {
                  x = -rx;
                  y = ry - r - d;
                } else {
                  d -= straightH;
                  // Top-left corner
                  const a = Math.PI + (d / arcLen) * (Math.PI / 2);
                  x = -(rx - r) + Math.cos(a) * r;
                  y = -(ry - r) + Math.sin(a) * r;
                }
              }
            }
          }
        }
      }
    }
    points.push({ x, y });
  }
  return points;
}

function sampleLUT(lut, tNormalized) {
  const n = lut.length;
  const wrapped = ((tNormalized % 1) + 1) % 1;
  const f = wrapped * n;
  const i0 = Math.floor(f) % n;
  const i1 = (i0 + 1) % n;
  const alpha = f - Math.floor(f);
  return {
    x: lut[i0].x + (lut[i1].x - lut[i0].x) * alpha,
    y: lut[i0].y + (lut[i1].y - lut[i0].y) * alpha,
  };
}

/* -------------------------------------------------------------------------- */
/*  REALISTIC 3D OBJECT RENDERERS (HTML/CSS MATERIAL MODELS)                  */
/* -------------------------------------------------------------------------- */

function Object3DModel({ id, size = "md" }) {
  const isMini = size === "mini";
  const wrapClass = isMini ? "scale-[0.3] origin-center" : "";

  switch (id) {
    case "wallet":
      return (
        <div
          className={`relative h-[112px] w-[162px] rounded-[14px] ${wrapClass}`}
          style={{
            background:
              "linear-gradient(145deg, #0E2352 0%, #071A42 55%, #040B1F 100%)",
            boxShadow:
              "0 26px 48px -12px rgba(6, 19, 49, 0.45), inset 0 1px 1px rgba(255,255,255,0.24), inset 0 -3px 8px rgba(0,0,0,0.55)",
            transformStyle: "preserve-3d",
          }}
        >
          <div
            className="absolute inset-0 rounded-[14px] opacity-25"
            style={{
              backgroundImage:
                "radial-gradient(rgba(255,255,255,0.2) 0.7px, transparent 0.7px)",
              backgroundSize: "4.5px 4.5px",
            }}
          />
          <div
            className="absolute inset-[6px] rounded-[10px] border border-dashed"
            style={{ borderColor: "rgba(96, 165, 250, 0.7)" }}
          />
          <div
            className="absolute left-4 right-5 -top-2.5 h-6 rounded-t-md border border-slate-200"
            style={{
              background: "linear-gradient(90deg, #FFFFFF 0%, #EEF3FF 100%)",
              transform: "translateZ(-4px)",
            }}
          >
            <div className="mx-2 mt-1.5 h-1 w-8 rounded-full bg-[#1557E8]/40" />
          </div>
          <div
            className="absolute left-7 right-4 -top-4 h-6 rounded-t-md"
            style={{
              background: "linear-gradient(90deg, #1557E8 0%, #1E40AF 100%)",
              transform: "translateZ(-8px)",
            }}
          />
          <div className="absolute inset-y-3 left-1/2 w-px bg-black/40" />
          <div
            className="absolute right-3 top-1/2 -translate-y-1/2 h-8 w-2.5 rounded-full"
            style={{
              background:
                "linear-gradient(180deg, #F8FAFC 0%, #94A3B8 55%, #475569 100%)",
              boxShadow: "0 2px 5px rgba(0,0,0,0.45)",
            }}
          />
          <div className="absolute bottom-3.5 left-4 text-[9px] font-semibold tracking-[0.2em] text-blue-200/85">
            MNGWELL
          </div>
        </div>
      );

    case "passport":
      return (
        <div
          className={`relative h-[138px] w-[100px] rounded-r-[11px] rounded-l-[4px] ${wrapClass}`}
          style={{
            background:
              "linear-gradient(155deg, #0D2254 0%, #071A42 58%, #040E26 100%)",
            boxShadow:
              "6px 22px 38px -8px rgba(7, 26, 66, 0.42), inset 2px 0 6px rgba(255,255,255,0.16)",
          }}
        >
          {/* Debossed cover border */}
          <div className="absolute inset-[6px] rounded-r-[7px] rounded-l-[2px] border border-white/10" />
          {/* Spine groove */}
          <div className="absolute inset-y-0 left-2.5 w-px bg-black/45" />
          {/* Cream page edge */}
          <div
            className="absolute top-1.5 bottom-1.5 -right-1 w-1.5 rounded-r-sm"
            style={{
              background:
                "repeating-linear-gradient(180deg, #F8F9FC 0px, #CBD5E1 2px)",
            }}
          />
          <div className="pt-4 text-center text-[8.5px] font-semibold tracking-[0.24em] text-[#E5C16C]">
            PASSPORT
          </div>
          <div className="mx-auto mt-3.5 flex h-10 w-10 items-center justify-center rounded-full border border-[#E5C16C]/80">
            <div className="flex h-6 w-6 items-center justify-center rounded-full border border-[#E5C16C]/65">
              <div className="h-2.5 w-2.5 rotate-45 bg-[#E5C16C]/90" />
            </div>
          </div>
          <div className="mx-auto mt-4 flex h-3 w-5 items-center justify-center rounded-[2px] border border-[#E5C16C]/75">
            <div className="h-1 w-1 rounded-full bg-[#E5C16C]/85" />
          </div>
        </div>
      );

    case "licence":
      return (
        <div
          className={`relative h-[96px] w-[152px] overflow-hidden rounded-[10px] border border-slate-200 ${wrapClass}`}
          style={{
            background:
              "linear-gradient(135deg, #FFFFFF 0%, #EEF3FF 68%, #DBEAFE 100%)",
            boxShadow:
              "0 22px 38px -10px rgba(7, 26, 66, 0.28), inset 0 1px 0 #FFFFFF",
          }}
        >
          <div className="flex h-5 items-center justify-between bg-[#1557E8] px-3">
            <span className="text-[7px] font-bold tracking-[0.15em] text-white">
              DRIVING LICENCE
            </span>
            <span className="h-2 w-3.5 rounded-sm bg-white/85" />
          </div>
          <div className="flex gap-2.5 p-2.5">
            <div className="h-12 w-10 shrink-0 rounded-[4px] bg-[#071A42]/10 border border-[#071A42]/15 flex flex-col items-center justify-end overflow-hidden pt-2">
              <div className="h-4 w-4 rounded-full bg-[#071A42]/35 mb-0.5" />
              <div className="h-5 w-7 rounded-t-full bg-[#071A42]/35" />
            </div>
            <div className="flex-1 space-y-1.5 pt-0.5">
              <div className="text-[7px] font-bold text-[#071A42]">
                R. SHARMA
              </div>
              <div className="h-1 w-14 rounded-full bg-[#747B89]/45" />
              <div className="h-1 w-11 rounded-full bg-[#747B89]/35" />
              <div className="pt-0.5 flex items-center gap-1.5">
                <span className="rounded bg-[#EEF3FF] px-1 py-0.5 text-[6px] font-bold text-[#1557E8]">
                  CLASS B
                </span>
                <span className="text-[6px] font-mono text-[#747B89]">
                  EXP 2031
                </span>
              </div>
            </div>
          </div>
          <div
            className="pointer-events-none absolute inset-0 opacity-35"
            style={{
              background:
                "linear-gradient(115deg, transparent 35%, rgba(255,255,255,0.9) 50%, transparent 65%)",
            }}
          />
        </div>
      );

    case "identity":
      return (
        <div
          className={`relative h-[96px] w-[152px] overflow-hidden rounded-[10px] border border-[#071A42]/15 ${wrapClass}`}
          style={{
            background:
              "linear-gradient(145deg, #FFFFFF 0%, #F8F9FC 55%, #E2E8F0 100%)",
            boxShadow: "0 22px 38px -10px rgba(7, 26, 66, 0.25)",
          }}
        >
          <svg
            className="absolute inset-0 h-full w-full opacity-25"
            viewBox="0 0 152 96"
            fill="none"
          >
            <path
              d="M0 70 Q 38 44 76 70 T 152 70"
              stroke="#1557E8"
              strokeWidth="1"
            />
            <path
              d="M0 78 Q 38 52 76 78 T 152 78"
              stroke="#071A42"
              strokeWidth="0.8"
            />
          </svg>
          <div className="relative flex items-center justify-between px-3 pt-2.5">
            <span className="text-[7px] font-bold tracking-[0.15em] text-[#071A42]">
              IDENTITY CARD
            </span>
            <span className="h-3 w-3 rounded-full bg-[#1557E8]/15 border border-[#1557E8]/50" />
          </div>
          <div className="relative mx-3 mt-2.5 flex items-center justify-between">
            <div className="h-5 w-6 rounded-[4px] border border-[#C69F4B] bg-gradient-to-br from-[#FDE68A] to-[#D97706]/60" />
            <div className="space-y-1 text-right">
              <div className="h-1.5 w-14 rounded-full bg-[#071A42]/65 ml-auto" />
              <div className="h-1 w-10 rounded-full bg-[#747B89]/50 ml-auto" />
            </div>
          </div>
          <div className="relative mx-3 mt-3.5 flex items-center justify-between">
            <span className="font-mono text-[6.5px] text-[#071A42]/70">
              ID • 8842 9014
            </span>
            <span className="rounded bg-[#EEF3FF] px-1.5 py-0.5 text-[6px] font-bold text-[#1557E8]">
              VERIFIED
            </span>
          </div>
        </div>
      );

    case "insurance":
      return (
        <div
          className={`relative h-[130px] w-[106px] rounded-[8px] border border-slate-200 ${wrapClass}`}
          style={{
            background: "linear-gradient(180deg, #FFFFFF 0%, #F8F9FC 100%)",
            boxShadow: "0 22px 38px -10px rgba(7, 26, 66, 0.25)",
          }}
        >
          <div className="h-10 rounded-t-[8px] bg-[#071A42] px-3 py-2 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[7px] font-bold tracking-wider text-white">
                POLICY
              </span>
              <span className="h-2 w-2 rounded-full bg-[#1557E8]" />
            </div>
            <div className="h-0.5 w-12 bg-blue-300/60" />
          </div>
          <div className="h-px w-full bg-slate-200 shadow-sm" />
          <div className="p-3 space-y-2">
            <div className="text-[6.5px] font-semibold text-[#071A42]">
              Comprehensive
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#071A42]/15" />
            <div className="h-1.5 w-4/5 rounded-full bg-[#071A42]/12" />
            <div className="h-1.5 w-3/5 rounded-full bg-[#071A42]/12" />
            <div className="pt-1.5 flex items-center justify-between">
              <span className="rounded bg-[#EEF3FF] px-1.5 py-0.5 text-[6px] font-bold text-[#1557E8]">
                ACTIVE
              </span>
              <span className="text-[6px] font-mono text-[#747B89]">2027</span>
            </div>
          </div>
        </div>
      );

    case "property":
      return (
        <div
          className={`relative h-[120px] w-[140px] ${wrapClass}`}
          style={{ transformStyle: "preserve-3d" }}
        >
          <div
            className="absolute left-3 right-3 -top-3.5 h-16 rounded-t-md border border-slate-200 bg-white p-2 shadow-sm"
            style={{ transform: "translateZ(-4px) rotateZ(2deg)" }}
          >
            <div className="text-[6px] font-bold tracking-wider text-[#1557E8]">
              TITLE DEED
            </div>
            <div className="mt-1 h-1 w-16 rounded bg-slate-200" />
          </div>
          <div
            className="relative h-full w-full rounded-[10px] p-3.5 flex flex-col justify-between"
            style={{
              background:
                "linear-gradient(155deg, #0E2352 0%, #071A42 75%, #061331 100%)",
              boxShadow: "0 24px 42px -10px rgba(6, 19, 49, 0.4)",
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[8px] font-semibold tracking-[0.14em] text-blue-200">
                PROPERTY
              </span>
              <div className="h-3.5 w-3.5 border-t-2 border-l-2 border-r-2 border-blue-300/75 rotate-45 translate-y-0.5" />
            </div>
            <div className="space-y-1.5">
              <div className="h-px w-full bg-white/15" />
              <div className="text-[7px] text-white/75">Deed &amp; Tax</div>
            </div>
          </div>
        </div>
      );

    case "vehicle-key":
      return (
        <div
          className={`relative flex h-[68px] w-[148px] items-center ${wrapClass}`}
          style={{
            filter: "drop-shadow(0 18px 26px rgba(7, 26, 66, 0.34))",
          }}
        >
          <div className="h-7 w-7 -mr-2 rounded-full border-[3px] border-slate-300 shadow-inner" />
          <div
            className="relative z-10 flex h-12 w-16 items-center justify-center rounded-[12px] border border-slate-700"
            style={{
              background:
                "linear-gradient(145deg, #1E293B 0%, #061331 70%, #020617 100%)",
            }}
          >
            <div className="h-4 w-4 rounded-full border border-[#1557E8]/85 bg-[#1557E8]/25" />
          </div>
          <div
            className="h-3.5 w-16 -ml-1 rounded-r-sm border-y border-r border-slate-400"
            style={{
              background:
                "linear-gradient(180deg, #F8FAFC 0%, #94A3B8 55%, #CBD5E1 100%)",
            }}
          >
            <div className="mt-1 h-1 w-12 bg-slate-500/45" />
          </div>
        </div>
      );

    case "smartphone":
      return (
        <div
          className={`relative h-[154px] w-[82px] rounded-[18px] p-[3.5px] ${wrapClass}`}
          style={{
            background:
              "linear-gradient(145deg, #334155 0%, #0B1938 50%, #040B1A 100%)",
            boxShadow:
              "0 26px 46px -10px rgba(6, 19, 49, 0.45), inset 0 1px 1px rgba(255,255,255,0.32), -2px 0 0 #1E293B",
          }}
        >
          {/* Side hardware buttons */}
          <div className="absolute -left-[2px] top-7 h-3 w-[2px] rounded-l bg-slate-500" />
          <div className="absolute -left-[2px] top-12 h-5 w-[2px] rounded-l bg-slate-500" />
          <div className="absolute -right-[2px] top-10 h-6 w-[2px] rounded-r bg-slate-500" />

          {/* Readable App Screen */}
          <div className="relative h-full w-full overflow-hidden rounded-[14.5px] bg-[#F8F9FC] p-2 flex flex-col justify-between">
            {/* Status Bar + Dynamic Island */}
            <div className="flex items-center justify-between px-0.5 pt-0.5">
              <span className="text-[5.5px] font-bold text-[#071A42]">9:41</span>
              <div className="h-2.5 w-8 rounded-full bg-[#061331] flex items-center justify-end pr-1">
                <span className="h-1 w-1 rounded-full bg-[#1557E8]/70" />
              </div>
              <div className="flex items-center gap-0.5">
                <span className="h-1.5 w-2 rounded-[1px] border border-[#071A42]/60 bg-[#071A42]/70" />
              </div>
            </div>

            {/* App Header */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-[7px] font-bold text-[#071A42]">
                My Space
              </span>
              <span className="h-2.5 w-2.5 rounded-full bg-[#EEF3FF] border border-[#1557E8]/30" />
            </div>

            {/* Dark Navy Reminder Card */}
            <div className="rounded-[6px] bg-[#071A42] p-1.5 text-white">
              <div className="text-[4.5px] font-semibold tracking-wider text-blue-300">
                NEXT REMINDER
              </div>
              <div className="mt-0.5 text-[6px] font-semibold leading-tight">
                Insurance renewal
              </div>
            </div>

            {/* Document Rows */}
            <div className="space-y-1">
              <div className="text-[5px] font-semibold text-[#747B89]">
                Your documents
              </div>
              <div className="rounded-[5px] border border-slate-200 bg-white px-1.5 py-1 flex items-center justify-between">
                <div>
                  <div className="text-[5.5px] font-bold text-[#071A42]">
                    Passport
                  </div>
                  <div className="text-[4.5px] text-[#747B89]">Exp Oct 2031</div>
                </div>
                <span className="text-[6px] text-[#747B89]">›</span>
              </div>
              <div className="rounded-[5px] border border-slate-200 bg-white px-1.5 py-1 flex items-center justify-between">
                <div>
                  <div className="text-[5.5px] font-bold text-[#071A42]">
                    Home records
                  </div>
                  <div className="text-[4.5px] text-[#747B89]">8 saved files</div>
                </div>
                <span className="text-[6px] text-[#747B89]">›</span>
              </div>
            </div>

            {/* Royal Blue CTA */}
            <div className="rounded-[5px] bg-[#1557E8] py-1 text-center text-[5.5px] font-semibold text-white">
              Add a document
            </div>
          </div>
        </div>
      );

    case "laptop":
      return (
        <div
          className={`relative flex flex-col items-center ${wrapClass}`}
          style={{
            filter: "drop-shadow(0 24px 36px rgba(7, 26, 66, 0.32))",
          }}
        >
          {/* Display Lid with Webcam Bezel */}
          <div className="relative h-[98px] w-[154px] rounded-t-[9px] border-[3.5px] border-[#061331] bg-[#061331] overflow-hidden">
            {/* Webcam dot */}
            <div className="mx-auto mb-0.5 h-1 w-1 rounded-full bg-slate-500" />
            {/* Browser + MngWell Dashboard UI */}
            <div className="h-full w-full rounded-t-[4px] bg-[#F8F9FC] flex flex-col overflow-hidden">
              {/* Top Browser Bar */}
              <div className="flex h-3.5 items-center gap-1.5 border-b border-slate-200 bg-white px-2">
                <div className="flex gap-0.5">
                  <span className="h-1 w-1 rounded-full bg-slate-300" />
                  <span className="h-1 w-1 rounded-full bg-slate-300" />
                  <span className="h-1 w-1 rounded-full bg-slate-300" />
                </div>
                <div className="h-2 flex-1 rounded-full bg-[#F1F5F9] px-1.5 text-[4px] leading-[8px] text-[#747B89]">
                  MngWell · My space
                </div>
              </div>
              {/* App Split View */}
              <div className="flex flex-1 overflow-hidden">
                {/* Navy Sidebar */}
                <div className="w-10 bg-[#071A42] p-1.5 space-y-1">
                  <div className="text-[5px] font-bold text-white">MngWell</div>
                  <div className="rounded-[2px] bg-[#1557E8] px-1 py-0.5 text-[4px] font-semibold text-white">
                    Overview
                  </div>
                  <div className="px-1 text-[4px] text-slate-300">Documents</div>
                  <div className="px-1 text-[4px] text-slate-300">Assets</div>
                  <div className="px-1 text-[4px] text-slate-300">Reminders</div>
                </div>
                {/* Main Dashboard */}
                <div className="flex-1 p-1.5 space-y-1">
                  <div className="text-[6px] font-bold text-[#071A42]">
                    Good morning
                  </div>
                  <div className="rounded-[3px] border border-slate-200 bg-white p-1 flex items-center justify-between">
                    <div>
                      <div className="text-[5px] font-bold text-[#071A42]">
                        Passport
                      </div>
                      <div className="text-[4px] text-[#747B89]">
                        Expires Oct 2031
                      </div>
                    </div>
                    <span className="rounded-full bg-[#EEF3FF] px-1 py-0.5 text-[4px] font-semibold text-[#1557E8]">
                      Current
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    <div className="rounded-[3px] border border-slate-200 bg-white p-1">
                      <div className="text-[4.5px] font-bold text-[#071A42]">
                        Recent files
                      </div>
                      <div className="mt-0.5 h-1 w-8 rounded bg-slate-200" />
                    </div>
                    <div className="rounded-[3px] border border-slate-200 bg-white p-1">
                      <div className="text-[4.5px] font-bold text-[#071A42]">
                        Coming up
                      </div>
                      <div className="mt-0.5 h-1 w-7 rounded bg-[#1557E8]/30" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Hinge Recess */}
          <div className="h-1 w-[144px] bg-[#0B162C]" />

          {/* Brushed Aluminum Keyboard Deck */}
          <div
            className="relative h-6 w-[178px] rounded-b-[8px] border-t border-white/70 px-6 pt-1 pb-1.5 flex flex-col items-center justify-between"
            style={{
              background:
                "linear-gradient(180deg, #E2E8F0 0%, #CBD5E1 65%, #94A3B8 100%)",
              clipPath: "polygon(6% 0%, 94% 0%, 100% 100%, 0% 100%)",
            }}
          >
            {/* Chiclet Keyboard Grid */}
            <div className="grid grid-cols-8 gap-[2px] w-full">
              {Array.from({ length: 16 }).map((_, k) => (
                <span
                  key={k}
                  className="h-1 rounded-[1px] bg-slate-500/45"
                />
              ))}
            </div>
            {/* Trackpad notch */}
            <div className="h-1 w-9 rounded-t bg-slate-400/60" />
          </div>
        </div>
      );

    case "wristwatch":
      return (
        <div
          className={`relative flex flex-col items-center ${wrapClass}`}
          style={{
            filter: "drop-shadow(0 20px 32px rgba(7, 26, 66, 0.36))",
          }}
        >
          <div className="h-7 w-9 rounded-t-md bg-gradient-to-b from-[#061331] to-[#0E2352] border-x border-[#1557E8]/35" />
          <div
            className="relative flex h-16 w-16 items-center justify-center rounded-full border-[3px] border-slate-300"
            style={{
              background:
                "radial-gradient(circle at 35% 30%, #0E2352 0%, #061331 75%)",
            }}
          >
            {/* Crown */}
            <div className="absolute -right-2 h-3 w-1.5 rounded-r bg-slate-300" />
            <div className="absolute top-1.5 h-1.5 w-0.5 bg-white/85" />
            <div className="absolute bottom-1.5 h-1.5 w-0.5 bg-white/85" />
            <div className="absolute left-1.5 h-0.5 w-1.5 bg-white/85" />
            <div className="absolute right-1.5 h-0.5 w-1.5 bg-white/85" />
            <div className="absolute h-4 w-0.5 -translate-y-1.5 rounded-full bg-white" />
            <div className="absolute h-0.5 w-4 translate-x-1.5 rounded-full bg-[#1557E8]" />
            <div className="h-1.5 w-1.5 rounded-full bg-white" />
          </div>
          <div className="h-7 w-9 rounded-b-md bg-gradient-to-t from-[#061331] to-[#0E2352] border-x border-[#1557E8]/35" />
        </div>
      );

    case "car-fob":
      return (
        <div
          className={`relative h-[116px] w-[64px] rounded-[22px] p-[3px] ${wrapClass}`}
          style={{
            background:
              "linear-gradient(155deg, #CBD5E1 0%, #64748B 45%, #334155 100%)",
            boxShadow:
              "0 24px 40px -10px rgba(6, 19, 49, 0.45), inset 0 1px 1px rgba(255,255,255,0.6)",
          }}
        >
          <div
            className="relative h-full w-full rounded-[19px] px-2.5 py-3 flex flex-col items-center justify-between"
            style={{
              background:
                "linear-gradient(160deg, #1E293B 0%, #061331 65%, #020617 100%)",
            }}
          >
            <div className="h-1.5 w-7 rounded-full bg-[#1557E8]" />
            <div className="w-full space-y-2">
              <div className="flex h-5 w-full items-center justify-center rounded-md border border-slate-600/80 bg-slate-800/80 shadow-inner">
                <Lock className="h-2.5 w-2.5 text-slate-300" strokeWidth={1.8} />
              </div>
              <div className="flex h-5 w-full items-center justify-center rounded-md border border-slate-600/80 bg-slate-800/80 shadow-inner">
                <Unlock className="h-2.5 w-2.5 text-slate-300" strokeWidth={1.8} />
              </div>
              <div className="flex h-5 w-full items-center justify-center rounded-md border border-[#1557E8]/60 bg-[#1557E8]/20 shadow-inner">
                <Car className="h-2.5 w-2.5 text-blue-300" strokeWidth={1.8} />
              </div>
            </div>
            <div className="h-2 w-4 rounded-full border border-slate-400" />
          </div>
        </div>
      );

    case "folder":
    default:
      return (
        <div
          className={`relative h-[110px] w-[146px] ${wrapClass}`}
          style={{ transformStyle: "preserve-3d" }}
        >
          <div className="h-4 w-16 rounded-t-lg bg-[#071A42]" />
          <div className="absolute left-2.5 right-2.5 top-2.5 h-8 rounded-t-md border border-slate-200 bg-white" />
          <div className="absolute left-4 right-4 top-1.5 h-8 rounded-t-md border border-blue-200 bg-[#EEF3FF]" />
          <div
            className="relative -mt-1 h-[96px] w-full rounded-[10px] rounded-tl-none p-3.5 flex flex-col justify-between"
            style={{
              background:
                "linear-gradient(155deg, #1557E8 0%, #0B2D7A 65%, #071A42 100%)",
              boxShadow:
                "0 22px 40px -10px rgba(21, 87, 232, 0.38), inset 0 1px 0 rgba(255,255,255,0.28)",
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[8px] font-bold tracking-[0.14em] text-white">
                RECORDS
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
            </div>
            <div className="space-y-1">
              <div className="h-px w-full bg-white/25" />
              <div className="h-px w-2/3 bg-white/20" />
            </div>
          </div>
        </div>
      );
  }
}

/* -------------------------------------------------------------------------- */
/*  MAIN SINGLE-FILE HERO COMPONENT                                           */
/* -------------------------------------------------------------------------- */

function createInitialPhysicsState() {
  return {
    objects: ESSENTIALS.map((item, i) => ({
      id: item.id,
      x: 0,
      y: 0,
      z: -180,
      rx: 0,
      ry: 0,
      rz: 0,
      scale: 0.25,
      opacity: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      vrx: 0,
      vry: 0,
      vrz: 0,
      vscale: 0,
      vopacity: 0,
      released: false,
      releaseAt: i * 65 + 120,
    })),
    pointer: { x: 0, y: 0, active: false },
    drag: {
      index: -1,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      vx: 0,
      vy: 0,
      moved: false,
      x: 0,
      y: 0,
    },
    viewport: { w: 1280, h: 800 },
    orbitAngle: 0,
    startTime: 0,
    reducedMotion: false,
  };
}

export function MngWellOrbitHero() {
  const stageRef = useRef(null);
  const objectRefs = useRef([]);

  const [viewMode, setViewMode] = useState("orbit"); // "orbit" | "grid"
  const [hoveredId, setHoveredId] = useState(null);
  const [focusedId, setFocusedId] = useState(null);
  const [toast, setToast] = useState(null);
  const [introReady, setIntroReady] = useState(false);
  const toastIdxRef = useRef(0);

  // Mutable physics & interaction state (read inside single rAF loop)
  const stateRef = useRef(createInitialPhysicsState());

  // Active essentials
  const activeIds = useMemo(() => ESSENTIALS.map((item) => item.id), []);

  const uiRef = useRef({
    viewMode,
    activeIds,
    hoveredId,
    focusedId,
  });

  useEffect(() => {
    uiRef.current = { viewMode, activeIds, hoveredId, focusedId };
  }, [viewMode, activeIds, hoveredId, focusedId]);

  const showToast = useCallback((msg) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  // Intro headline mask reveal
  useEffect(() => {
    const raf = requestAnimationFrame(() => setIntroReady(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Keyboard shortcuts: `Escape` & Arrows for Focus View
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && focusedId) {
        setFocusedId(null);
      } else if (focusedId && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        e.preventDefault();
        const idx = ESSENTIALS.findIndex((item) => item.id === focusedId);
        if (idx !== -1) {
          const next =
            e.key === "ArrowRight"
              ? (idx + 1) % ESSENTIALS.length
              : (idx - 1 + ESSENTIALS.length) % ESSENTIALS.length;
          setFocusedId(ESSENTIALS[next].id);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [focusedId]);

  // Single requestAnimationFrame Physics & Orbit Loop (4 substeps per frame)
  useEffect(() => {
    const st = createInitialPhysicsState();
    stateRef.current = st;
    st.startTime = performance.now();
    st.reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const updateViewport = () => {
      const rect = stageRef.current?.getBoundingClientRect();
      if (rect && rect.width >= 100 && rect.height >= 100) {
        st.viewport = { w: rect.width, h: rect.height };
      } else {
        st.viewport = {
          w: Math.max(320, window.innerWidth),
          h: Math.max(560, window.innerHeight),
        };
      }
    };
    updateViewport();
    window.addEventListener("resize", updateViewport);

    let ro = null;
    if (typeof ResizeObserver !== "undefined" && stageRef.current) {
      ro = new ResizeObserver(updateViewport);
      ro.observe(stageRef.current);
    }

    let rafId = 0;
    let lastTime = performance.now();
    let activeLoop = true;

    const stepPhysics = (now) => {
      const rawDt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;
      const elapsed = now - st.startTime;

      const { viewMode: mode, activeIds: active, hoveredId: hovered, focusedId: focused } =
        uiRef.current;
      const { w, h } = st.viewport;
      const isMobile = w < 640;
      const isTablet = w >= 640 && w < 1024;

      // Orbit radii responsive to viewport
      const orbitRx = isMobile
        ? Math.min(w * 0.4, 165)
        : isTablet
          ? Math.min(w * 0.42, 340)
          : Math.min(w * 0.42, 540);
      const orbitRy = isMobile
        ? Math.min(h * 0.3, 185)
        : isTablet
          ? Math.min(h * 0.31, 230)
          : Math.min(h * 0.31, 245);

      const lut = buildRoundedRectLUT(
        orbitRx,
        orbitRy,
        isMobile ? 55 : 130,
        240
      );

      if (!st.reducedMotion && mode === "orbit" && !focused) {
        st.orbitAngle += rawDt * 0.016;
      }

      const SUBSTEPS = 4;
      const dt = rawDt / SUBSTEPS;

      for (let sub = 0; sub < SUBSTEPS; sub++) {
        const activeCount = Math.max(1, active.length);

        for (let i = 0; i < ESSENTIALS.length; i++) {
          const item = ESSENTIALS[i];
          const obj = st.objects[i];

          // Intro stagger release
          if (!obj.released && elapsed >= obj.releaseAt) {
            obj.released = true;
          }

          if (!obj.released && !st.reducedMotion) {
            continue;
          }

          // If currently dragged by user
          if (st.drag.index === i) {
            obj.x += (st.drag.x - obj.x) * 0.35;
            obj.y += (st.drag.y - obj.y) * 0.35;
            obj.z += (140 - obj.z) * 0.25;
            obj.rx += (Math.max(-25, Math.min(25, -st.drag.vy * 0.8)) - obj.rx) * 0.25;
            obj.ry += (Math.max(-25, Math.min(25, st.drag.vx * 0.8)) - obj.ry) * 0.25;
            obj.rz += (0 - obj.rz) * 0.2;
            obj.scale += (1.12 - obj.scale) * 0.25;
            obj.opacity += (1 - obj.opacity) * 0.3;
            continue;
          }

          const activeIdx = active.indexOf(item.id);
          const isActive = activeIdx !== -1;

          // Target state calculation
          let tx = 0;
          let ty = 0;
          let tz = 0;
          let trx = item.baseTilt.rx;
          let try_ = item.baseTilt.ry;
          let trz = item.baseTilt.rz;
          let tscale = isMobile ? 0.64 : isTablet ? 0.82 : 1;
          let topacity = 1;

          if (focused) {
            if (item.id === focused) {
              tx = isMobile ? 0 : isTablet ? 190 : 250;
              ty = isMobile ? -135 : 0;
              tz = 210;
              trx = 4;
              try_ = -14;
              trz = 0;
              tscale = isMobile ? 0.95 : 1.5;
              topacity = 1;
            } else {
              const p = sampleLUT(lut, i / ESSENTIALS.length + st.orbitAngle);
              tx = p.x * 1.35;
              ty = p.y * 1.35;
              tz = -220;
              tscale = 0.65;
              topacity = 0.08;
            }
          } else if (!isActive) {
            const p = sampleLUT(lut, i / ESSENTIALS.length + st.orbitAngle);
            tx = p.x * 1.3;
            ty = p.y * 1.3;
            tz = -260;
            tscale = 0.25;
            topacity = 0;
          } else if (mode === "grid") {
            const cols = isMobile ? 2 : 4;
            const rows = Math.ceil(activeCount / cols);
            const col = activeIdx % cols;
            const row = Math.floor(activeIdx / cols);
            const cellW = isMobile ? 155 : isTablet ? 175 : 220;
            const cellH = isMobile ? 140 : 168;
            tx = (col - (cols - 1) / 2) * cellW;
            ty = (row - (rows - 1) / 2) * cellH + (isMobile ? 45 : 65);
            tz = 20;
            trx = item.baseTilt.rx * 0.45;
            try_ = item.baseTilt.ry * 0.45;
            trz = 0;
            tscale = isMobile ? 0.68 : 0.92;
            topacity = 1;
          } else {
            // Orbit mode (arc-length distributed)
            const tPos = activeIdx / activeCount + st.orbitAngle;
            const p = sampleLUT(lut, tPos);
            const floatPhase = elapsed * 0.0014 + i * 0.85;
            const floatY = st.reducedMotion ? 0 : Math.sin(floatPhase) * 8;
            const floatZ = st.reducedMotion ? 0 : Math.cos(floatPhase * 0.8) * 28;

            tx = p.x;
            ty = p.y + floatY;
            tz = (item.featured ? 38 : 0) + floatZ;

            // Depth-based scale
            tscale =
              (isMobile ? 0.62 : isTablet ? 0.8 : item.featured ? 1.08 : 0.96) +
              (tz / 360) * 0.12;

            // Cursor tilt & parallax + Cursor repel
            if (st.pointer.active && !isMobile) {
              const px = st.pointer.x;
              const py = st.pointer.y;
              trx += -py * 0.015;
              try_ += px * 0.015;

              const dx = tx - px;
              const dy = ty - py;
              const dist = Math.hypot(dx, dy);
              const repelRadius = 210;
              if (dist < repelRadius && dist > 1) {
                const force = ((repelRadius - dist) / repelRadius) * 44;
                tx += (dx / dist) * force;
                ty += (dy / dist) * force;
              }
            }

            // Hover highlight
            if (hovered === item.id) {
              tz += 95;
              tscale *= 1.16;
              trx = 0;
              try_ = 0;
              trz = 0;
            }
          }

          // Spring integration
          const stiffness = 135;
          const damping = 16;

          const ax = (tx - obj.x) * stiffness - obj.vx * damping;
          const ay = (ty - obj.y) * stiffness - obj.vy * damping;
          const az = (tz - obj.z) * stiffness - obj.vz * damping;
          const arx = (trx - obj.rx) * stiffness - obj.vrx * damping;
          const ary = (try_ - obj.ry) * stiffness - obj.vry * damping;
          const arz = (trz - obj.rz) * stiffness - obj.vrz * damping;
          const ascale = (tscale - obj.scale) * stiffness - obj.vscale * damping;
          const aop = (topacity - obj.opacity) * 110 - obj.vopacity * 16;

          obj.vx += ax * dt;
          obj.vy += ay * dt;
          obj.vz += az * dt;
          obj.vrx += arx * dt;
          obj.vry += ary * dt;
          obj.vrz += arz * dt;
          obj.vscale += ascale * dt;
          obj.vopacity += aop * dt;

          obj.x += obj.vx * dt;
          obj.y += obj.vy * dt;
          obj.z += obj.vz * dt;
          obj.rx += obj.vrx * dt;
          obj.ry += obj.vry * dt;
          obj.rz += obj.vrz * dt;
          obj.scale += obj.vscale * dt;
          obj.opacity += obj.vopacity * dt;
        }
      }

      // Apply depth-sorted transforms directly to DOM
      for (let i = 0; i < ESSENTIALS.length; i++) {
        const el = objectRefs.current[i];
        const obj = st.objects[i];
        if (!el) continue;

        const op = Math.max(0, Math.min(1, obj.opacity));
        el.style.transform = `translate3d(${obj.x.toFixed(2)}px, ${obj.y.toFixed(2)}px, ${obj.z.toFixed(2)}px) rotateX(${obj.rx.toFixed(2)}deg) rotateY(${obj.ry.toFixed(2)}deg) rotateZ(${obj.rz.toFixed(2)}deg) scale(${obj.scale.toFixed(3)})`;
        el.style.opacity = op.toFixed(3);
        el.style.zIndex = String(Math.round(500 + obj.z));
        el.style.pointerEvents = op < 0.15 ? "none" : "auto";
      }

      if (!activeLoop) return;
      rafId = requestAnimationFrame(stepPhysics);
    };

    rafId = requestAnimationFrame(stepPhysics);

    const refsSnapshot = objectRefs.current;
    return () => {
      activeLoop = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", updateViewport);
      if (ro) ro.disconnect();
      for (let i = 0; i < refsSnapshot.length; i++) {
        const el = refsSnapshot[i];
        if (!el) continue;
        el.style.transform = "";
        el.style.opacity = "";
        el.style.zIndex = "";
        el.style.pointerEvents = "";
      }
    };
  }, []);

  // Pointer & Drag/Throw handlers
  const handleStagePointerMove = (e) => {
    const st = stateRef.current;
    if (stageRef.current) {
      const rect = stageRef.current.getBoundingClientRect();
      st.pointer.x = e.clientX - (rect.left + rect.width / 2);
      st.pointer.y = e.clientY - (rect.top + rect.height / 2);
      st.pointer.active = true;
    }

    if (st.drag.index !== -1) {
      const dx = e.clientX - st.drag.lastX;
      const dy = e.clientY - st.drag.lastY;
      st.drag.vx = dx;
      st.drag.vy = dy;
      st.drag.x += dx;
      st.drag.y += dy;
      st.drag.lastX = e.clientX;
      st.drag.lastY = e.clientY;
      if (
        Math.hypot(e.clientX - st.drag.startX, e.clientY - st.drag.startY) > 6
      ) {
        st.drag.moved = true;
      }
    }
  };

  const handleStagePointerLeave = () => {
    stateRef.current.pointer.active = false;
  };

  const handleObjectPointerDown = (e, index) => {
    if (focusedId) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const st = stateRef.current;
    const obj = st.objects[index];
    st.drag = {
      index,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      vx: 0,
      vy: 0,
      moved: false,
      x: obj.x,
      y: obj.y,
    };
  };

  const handleObjectPointerUp = (e, item, index) => {
    const st = stateRef.current;
    if (st.drag.index !== index) return;

    const wasMoved = st.drag.moved;
    const throwVx = st.drag.vx * 26;
    const throwVy = st.drag.vy * 26;
    st.drag.index = -1;

    if (wasMoved) {
      st.objects[index].vx = throwVx;
      st.objects[index].vy = throwVy;
      if (Math.hypot(throwVx, throwVy) > 140) {
        const msg = THROW_TOASTS[toastIdxRef.current % THROW_TOASTS.length];
        toastIdxRef.current += 1;
        showToast(msg);
      }
    } else {
      setFocusedId(item.id);
      setHoveredId(null);
    }
  };

  const focusedItem = useMemo(
    () => ESSENTIALS.find((item) => item.id === focusedId) || null,
    [focusedId]
  );

  const cycleFocus = (dir) => {
    if (!focusedId) return;
    const idx = ESSENTIALS.findIndex((item) => item.id === focusedId);
    const next = (idx + dir + ESSENTIALS.length) % ESSENTIALS.length;
    setFocusedId(ESSENTIALS[next].id);
  };

  return (
    <section
      ref={stageRef}
      onPointerMove={handleStagePointerMove}
      onPointerLeave={handleStagePointerLeave}
      className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[#F8F9FC] text-[#071A42] select-none"
      style={{
        backgroundImage:
          "radial-gradient(rgba(7, 26, 66, 0.06) 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}
    >
      {/* Top spacer for floating navbar & orbit breathing room */}
      <div className="h-16 sm:h-20" aria-hidden="true" />

      {/* ------------------------------------------------------------------ */}
      {/* 3. CENTRAL HERO CONTENT + 3D STAGE                                 */}
      {/* ------------------------------------------------------------------ */}
      <div className="relative flex flex-1 items-center justify-center">
        {/* Central Headline & Category Chips */}
        <div
          className={`relative z-20 mx-auto max-w-xl px-6 text-center transition-all duration-700 ease-out ${
            focusedId
              ? "pointer-events-none opacity-0 scale-95"
              : viewMode === "grid"
                ? "-translate-y-[34vh] scale-90 pointer-events-auto"
                : "pointer-events-auto"
          }`}
        >
          {/* Smooth Mask Reveal Headline */}
          <div className="overflow-hidden pb-1.5 sm:pb-2.5">
            <h1
              className={`text-[1.45rem] leading-[1.15] font-bold tracking-[-0.03em] text-[#071A42] sm:text-5xl lg:text-[3.35rem] lg:leading-[1.1] transition-transform duration-700 ease-out ${
                introReady ? "translate-y-0" : "translate-y-full"
              }`}
            >
              Everything Important
              <span className="block text-[#1557E8]">
                One Intelligent Place
              </span>
            </h1>
          </div>

          <p
            className={`mx-auto mt-1 max-w-[260px] text-xs leading-relaxed text-[#747B89] sm:mt-1.5 sm:max-w-md sm:text-base transition-opacity duration-700 delay-150 ${
              introReady ? "opacity-100" : "opacity-0"
            }`}
          >
            Documents, things, and daily tasks in one calm place.
          </p>

          {/* Primary & Secondary MUI CTAs */}
          <div
            className={`mt-4 flex flex-wrap items-center justify-center gap-2 sm:mt-6 sm:gap-3 transition-opacity duration-700 delay-200 ${
              introReady ? "opacity-100" : "opacity-0"
            }`}
          >
            <Button
              variant="contained"
              onClick={() => {
                document
                  .getElementById("introducing-mngwell")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              sx={{
                height: { xs: 34, sm: 40 },
                px: { xs: 1.75, sm: 2.5 },
                fontSize: { xs: "0.75rem", sm: "0.875rem" },
                fontWeight: 600,
                backgroundColor: "#1557E8",
                "&:hover": { backgroundColor: "#0F3A96" },
              }}
            >
              Explore MngWell
            </Button>
            <Button
              variant="outlined"
              onClick={() => setFocusedId("wallet")}
              sx={{
                height: { xs: 34, sm: 40 },
                px: { xs: 1.75, sm: 2.5 },
                fontSize: { xs: "0.75rem", sm: "0.875rem" },
                fontWeight: 500,
                borderColor: "rgba(7, 26, 66, 0.14)",
                color: "#071A42",
                backgroundColor: "#FFFFFF",
              }}
            >
              Discover How It Works
            </Button>
          </div>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* 4. 3D PERSPECTIVE ORBIT CONTAINER (ALL 12 OBJECTS)               */}
        {/* ---------------------------------------------------------------- */}
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          style={{ perspective: "1400px", transformStyle: "preserve-3d" }}
        >
          {ESSENTIALS.map((item, idx) => {
            const isHovered = hoveredId === item.id && !focusedId;
            return (
              <div
                key={item.id}
                ref={(el) => {
                  objectRefs.current[idx] = el;
                }}
                onPointerEnter={() => !focusedId && setHoveredId(item.id)}
                onPointerLeave={() => setHoveredId(null)}
                onPointerDown={(e) => handleObjectPointerDown(e, idx)}
                onPointerUp={(e) => handleObjectPointerUp(e, item, idx)}
                role="button"
                tabIndex={0}
                aria-label={item.tooltip}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setFocusedId(item.id);
                  }
                }}
                className="absolute cursor-grab active:cursor-grabbing will-change-transform focus:outline-none"
                style={{ transformStyle: "preserve-3d", touchAction: "none" }}
              >
                <div className="relative">
                  <Object3DModel id={item.id} />

                  {/* Navy Hover Tooltip */}
                  {isHovered && (
                    <div className="pointer-events-none absolute -top-11 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#061331] px-3.5 py-1.5 text-[11px] font-medium text-white shadow-xl">
                      {item.tooltip}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* 8. FOCUS VIEW OVERLAY PANEL (MUI Paper + Unslop Craft)           */}
        {/* ---------------------------------------------------------------- */}
        {focusedItem && (
          <div className="pointer-events-none absolute inset-0 z-40 flex items-end pb-6 md:items-center md:pb-0">
            <div className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-8 px-6 md:grid-cols-12">
              <Paper
                elevation={0}
                className="pointer-events-auto md:col-span-5"
                sx={{
                  border: "1px solid rgba(7, 26, 66, 0.12)",
                  borderRadius: 3,
                  backgroundColor: "#FFFFFF",
                  p: { xs: 3, sm: 4 },
                  boxShadow: "0 12px 32px -12px rgba(7, 26, 66, 0.08)",
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center gap-2">
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-[#1557E8]"
                      aria-hidden="true"
                    />
                    <span className="text-xs font-medium text-[#1557E8] capitalize">
                      {focusedItem.eyebrow.toLowerCase()}
                    </span>
                  </div>
                  <IconButton
                    onClick={() => setFocusedId(null)}
                    aria-label="Close focus view"
                    size="small"
                    sx={{
                      border: "1px solid rgba(7, 26, 66, 0.12)",
                      color: "#071A42",
                      "&:hover": { backgroundColor: "#EEF3FF" },
                    }}
                  >
                    <X className="h-4 w-4" strokeWidth={1.5} />
                  </IconButton>
                </div>

                <h2 className="mt-4 text-2xl font-bold tracking-[-0.025em] text-[#071A42] sm:text-3xl">
                  {focusedItem.title.replace(/\.$/, "")}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#747B89] sm:text-base">
                  {focusedItem.description}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Button
                    component={Link}
                    href="/features#document-management"
                    variant="contained"
                    endIcon={
                      <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                    }
                    onClick={() => setFocusedId(null)}
                    sx={{
                      height: 40,
                      px: 2.5,
                      fontWeight: 600,
                      backgroundColor: "#1557E8",
                      "&:hover": { backgroundColor: "#0F3A96" },
                    }}
                  >
                    Explore Documents
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={() => setFocusedId(null)}
                    sx={{
                      height: 40,
                      px: 2.5,
                      borderColor: "rgba(7, 26, 66, 0.14)",
                      color: "#071A42",
                      "&:hover": {
                        borderColor: "#1557E8",
                        backgroundColor: "#EEF3FF",
                      },
                    }}
                  >
                    Back to Orbit
                  </Button>
                </div>

                <Divider sx={{ my: 3, borderColor: "rgba(7, 26, 66, 0.08)" }} />

                <div className="flex items-center justify-between">
                  <Button
                    size="small"
                    startIcon={
                      <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
                    }
                    onClick={() => cycleFocus(-1)}
                    sx={{ color: "#747B89", "&:hover": { color: "#071A42" } }}
                  >
                    Previous
                  </Button>
                  <span className="text-xs font-medium text-[#071A42]">
                    {focusedItem.name}
                  </span>
                  <Button
                    size="small"
                    endIcon={
                      <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
                    }
                    onClick={() => cycleFocus(1)}
                    sx={{ color: "#747B89", "&:hover": { color: "#071A42" } }}
                  >
                    Next
                  </Button>
                </div>
              </Paper>
            </div>
          </div>
        )}
      </div>

      {/* Throw Toast */}
      {toast && (
        <div className="pointer-events-none fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#061331] px-4 py-2 text-xs font-medium text-white shadow-xl">
          {toast}
        </div>
      )}
    </section>
  );
}
