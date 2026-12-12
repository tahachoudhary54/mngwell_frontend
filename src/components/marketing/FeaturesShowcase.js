"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  FileText,
  ScanText,
  BellRing,
  Compass,
  Package,
  Wrench,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

const CHAPTERS = [
  {
    id: "document-management",
    num: "01",
    icon: FileText,
    title: "Document Management",
    description:
      "Organize passports, driving licences, national IDs, property deeds, and tax records in one structured, searchable vault.",
    catalog:
      "Examples include identity documents, insurance policies, education certificates, property records, vehicle papers, electronics, warranties, maintenance records, and household responsibilities.",
    highlights: [
      "Categorized personal & household folders",
      "Instant metadata search",
      "Always-ready reference numbers",
    ],
    mockupTitle: "Identity & Official Records",
    rows: [
      { label: "Passport", status: "Valid • Oct 2031" },
      { label: "Driving Licence", status: "Class B • Aug 2030" },
      { label: "Property Title Deed", status: "Archived" },
    ],
  },
  {
    id: "ai-ocr",
    num: "02",
    icon: ScanText,
    title: "Browser-based OCR",
    description:
      "Upload PDFs or clear photos. MngWell extracts expiry dates, policy numbers, and issuing details for your quick confirmation.",
    highlights: [
      "Reads PDFs and paper photos",
      "Extracts dates & reference IDs",
      "User review before saving",
    ],
    mockupTitle: "OCR Extraction Preview",
    rows: [
      { label: "Policy Number", status: "MV-88412-IND" },
      { label: "Coverage Type", status: "Comprehensive" },
      { label: "Expiry Date", status: "18 May 2027" },
    ],
  },
  {
    id: "smart-reminders",
    num: "03",
    icon: BellRing,
    title: "Smart Reminders",
    description:
      "Graduated lead-time reminders ensure you act weeks ahead of renewals—never discovering an expired record too late.",
    highlights: [
      "90, 30, and 7-day advance notices",
      "Unified deadline timeline",
      "Custom lead times",
    ],
    mockupTitle: "Upcoming Deadlines",
    rows: [
      { label: "Vehicle Insurance", status: "Due in 24 days" },
      { label: "Passport Renewal", status: "Window opens Aug" },
      { label: "Emission Check", status: "Due in 62 days" },
    ],
  },
  {
    id: "renewal-guidance",
    num: "04",
    icon: Compass,
    title: "Renewal Guidance",
    description:
      "Pair upcoming deadlines with clear, step-by-step renewal checklists and linked supporting documents.",
    highlights: [
      "Plain-language renewal checklists",
      "Links required supporting proofs",
      "Tracks completion clearly",
    ],
    mockupTitle: "Passport Renewal Checklist",
    rows: [
      { label: "Verify current validity", status: "Complete" },
      { label: "Confirm address proof", status: "Ready in vault" },
      { label: "Schedule appointment", status: "Next step" },
    ],
  },
  {
    id: "asset-management",
    num: "05",
    icon: Package,
    title: "Asset Management",
    description:
      "Keep a clean register of home appliances, personal electronics, and vehicles alongside serial numbers and purchase invoices.",
    highlights: [
      "Appliances, electronics & vehicles",
      "Serial numbers & model IDs",
      "Linked purchase receipts",
    ],
    mockupTitle: "Household Asset Register",
    rows: [
      { label: "Kitchen Induction Range", status: "SN-8832-K41" },
      { label: "MacBook Pro 14\"", status: "SN-C02-991A" },
      { label: "Family Sedan", status: "Registered 2023" },
    ],
  },
  {
    id: "warranty-maintenance",
    num: "06",
    icon: Wrench,
    title: "Warranty and Maintenance",
    description:
      "Track manufacturer coverage windows, extended warranties, and recurring maintenance intervals in one place.",
    highlights: [
      "Manufacturer & extended coverage",
      "Thermal receipt preservation",
      "Recurring service intervals",
    ],
    mockupTitle: "Coverage & Care",
    rows: [
      { label: "Kitchen Range Warranty", status: "Until Nov 2029" },
      { label: "Vehicle Service", status: "Every 10,000 km" },
      { label: "AC Filter Care", status: "Quarterly" },
    ],
  },
  {
    id: "ai-assistant",
    num: "07",
    icon: Sparkles,
    title: "Smart Helper",
    description:
      "Ask natural questions about your own records and get immediate, grounded answers linked to your stored documents.",
    highlights: [
      "Natural-language record search",
      "Contextual document cards",
      "Actionable guidance on demand",
    ],
    mockupTitle: "Assistant Query",
    rows: [
      { label: "Question", status: "\"When does insurance expire?\"" },
      { label: "Answer", status: "18 May 2027" },
      { label: "Action", status: "Checklist ready" },
    ],
  },
];

export function FeaturesShowcase() {
  const prefersReduced = useReducedMotion();

  return (
    <section className="border-b border-[#E7EAF0] bg-white">
      {/* Vertical Feature Chapters */}
      <div className="divide-y divide-[#E7EAF0] overflow-hidden">
        {CHAPTERS.map((feat) => {
          const Icon = feat.icon;
          return (
            <div
              key={feat.id}
              id={feat.id}
              className="scroll-mt-20 py-16 lg:py-24"
            >
              <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-6 lg:grid-cols-12 lg:gap-16 lg:px-10">
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, x: -32 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: false, amount: 0.25 }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className="lg:col-span-5"
                >
                  <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#1557E8]">
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                    <span>Chapter {feat.num}</span>
                  </div>
                  <h2 className="mt-3 text-3xl font-bold tracking-[-0.025em] text-[#071A42] sm:text-4xl">
                    {feat.title}
                  </h2>
                  <p className="mt-4 text-base leading-relaxed text-[#747B89]">
                    {feat.description}
                  </p>
                  {feat.catalog && (
                    <p className="mt-3 text-sm leading-relaxed text-[#747B89]">
                      {feat.catalog}
                    </p>
                  )}
                  <ul className="mt-6 space-y-2.5">
                    {feat.highlights.map((h, hIdx) => (
                      <motion.li
                        key={h}
                        initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: false, amount: 0.25 }}
                        transition={{
                          duration: 0.45,
                          delay: 0.1 + hIdx * 0.07,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="flex items-center gap-2.5 text-sm font-medium text-[#171C28]"
                      >
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-[#1557E8]"
                          strokeWidth={1.75}
                        />
                        <span>{h}</span>
                      </motion.li>
                    ))}
                  </ul>
                </motion.div>

                <motion.div
                  initial={
                    prefersReduced
                      ? false
                      : { opacity: 0, x: 36, scale: 0.97 }
                  }
                  whileInView={{ opacity: 1, x: 0, scale: 1 }}
                  viewport={{ once: false, amount: 0.25 }}
                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  className="lg:col-span-7"
                >
                  <div className="rounded-2xl border border-[#E7EAF0] bg-[#F8F9FC] p-6 sm:p-8 shadow-sm">
                    <div className="flex items-center justify-between border-b border-[#E7EAF0] pb-3.5">
                      <span className="text-xs font-semibold text-[#071A42]">
                        {feat.mockupTitle}
                      </span>
                      <span className="h-2 w-2 rounded-full bg-[#1557E8]" />
                    </div>
                    <div className="mt-4 space-y-3">
                      {feat.rows.map((row, rIdx) => (
                        <motion.div
                          key={row.label}
                          initial={
                            prefersReduced ? false : { opacity: 0, y: 12 }
                          }
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: false, amount: 0.25 }}
                          transition={{
                            duration: 0.45,
                            delay: 0.14 + rIdx * 0.08,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="flex items-center justify-between rounded-xl border border-[#E7EAF0] bg-white px-4 py-3.5"
                        >
                          <span className="text-sm font-medium text-[#071A42]">
                            {row.label}
                          </span>
                          <span className="rounded-md bg-[#EEF3FF] px-2.5 py-1 text-xs font-medium text-[#1557E8]">
                            {row.status}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

