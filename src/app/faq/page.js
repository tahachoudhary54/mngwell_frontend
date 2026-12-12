"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import Chip from "@mui/material/Chip";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import IconButton from "@mui/material/IconButton";
import { Search, ArrowRight, X } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { SectionReveal } from "@/components/marketing/SectionReveal";

const FAQ_CATEGORIES = [
  "All",
  "General",
  "Documents",
  "AI and OCR",
  "Reminders",
  "Assets and Warranties",
  "Security and Privacy",
];

const ALL_FAQS = [
  {
    category: "General",
    question: "What is MngWell?",
    answer:
      "MngWell is a personal management platform that brings your important documents, assets, warranties, and renewal responsibilities together in one place.",
  },
  {
    category: "General",
    question: "Who is MngWell designed for?",
    answer:
      "Individuals, families, homeowners, and drivers who want a calm, dependable system for keeping track of personal records and upcoming deadlines.",
  },
  {
    category: "Documents",
    question: "What documents can I manage?",
    answer:
      "You can store passports, driving licences, national identity cards, vehicle registrations, insurance policies, property deeds, tax records, and receipts.",
  },
  {
    category: "Documents",
    question: "Can I manage family documents?",
    answer:
      "Yes. You can organize records for yourself and your household so essential documents are easy to find whenever needed.",
  },
  {
    category: "AI and OCR",
    question: "How does document scanning work?",
    answer:
      "When you choose a PDF or image, OCR runs in your browser using Tesseract.js and PDF.js to read text and suggest details such as dates or reference numbers for your review. Results can vary with image quality and document layout.",
  },
  {
    category: "AI and OCR",
    question: "Does MngWell provide renewal guidance?",
    answer:
      "Yes. Alongside reminders, MngWell presents clear next-step checklists and guidance tailored to the document or policy approaching renewal.",
  },
  {
    category: "Reminders",
    question: "How do reminders work?",
    answer:
      "MngWell schedules graduated advance reminders—such as 90, 30, and 7 days prior to expiry—so you have plenty of time to act.",
  },
  {
    category: "Reminders",
    question: "Can I customize when I get notified?",
    answer:
      "Yes. Each record can use recommended lead times or custom reminder windows that fit your schedule.",
  },
  {
    category: "Assets and Warranties",
    question: "Can I manage household assets?",
    answer:
      "Yes. You can register home appliances, personal electronics, and vehicles with purchase dates, serial numbers, and warranty documents.",
  },
  {
    category: "Assets and Warranties",
    question: "Can I track maintenance alongside warranties?",
    answer:
      "Yes. MngWell lets you track recurring maintenance intervals such as vehicle servicing and home appliance care.",
  },
  {
    category: "Security and Privacy",
    question: "How does MngWell protect my personal documents?",
    answer:
      "The document API requires sign-in and scopes document operations to the signed-in account. Files are uploaded to Cloudinary with its default delivery settings; the current app does not enable authenticated file delivery, so anyone who has a file URL may be able to open that file. The current implementation does not provide end-to-end encryption.",
  },
  {
    category: "Security and Privacy",
    question: "Can another MngWell user access my records?",
    answer:
      "The document and folder API checks account ownership, so another signed-in user cannot use those routes to retrieve your records. File delivery uses Cloudinary's default URLs, however, and a person with a file URL may be able to open it.",
  },
  {
    category: "Security and Privacy",
    question: "Can MngWell administrators view my uploaded documents?",
    answer:
      "The current MngWell workspace does not include an administrator document-browsing screen. Uploaded files are stored in Cloudinary, where people with access to the associated Cloudinary account may be able to manage or view those assets. The app does not provide an audited support-access workflow.",
  },
  {
    category: "Security and Privacy",
    question: "Does MngWell use my documents to train AI models?",
    answer:
      "The current app runs OCR in your browser and its Smart Helper answers from saved record metadata; the code does not send documents to an external AI model for training. Files are uploaded to Cloudinary for storage, and its terms govern the provider's processing.",
  },
  {
    category: "Security and Privacy",
    question: "Does MngWell sell my personal data or use it for advertising?",
    answer:
      "The current application code contains no advertising or data-sale integration. Files are uploaded to Cloudinary for storage, so the provider processes them under its service terms; the code alone cannot make broader contractual promises about provider data use.",
  },
];

export default function FaqPage() {
  const prefersReduced = useReducedMotion();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [searchFocused, setSearchFocused] = useState(false);
  const searchBoxRef = useRef(null);
  const listRef = useRef(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_FAQS.filter((item) => {
      const catMatch = category === "All" || item.category === category;
      const textMatch =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [query, category]);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_FAQS.slice(0, 4);
    return ALL_FAQS.filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    ).slice(0, 5);
  }, [query]);

  useEffect(() => {
    const onDocMouseDown = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSearchFocused(false);
    };
    document.addEventListener("mousedown", onDocMouseDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocMouseDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const handleSelectSuggestion = (item) => {
    setCategory("All");
    setQuery(item.question);
    setSearchFocused(false);
    listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Smooth horizontal transition when switching FAQ categories
  useEffect(() => {
    if (!listRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(
      listRef.current,
      { x: 18, opacity: 0.4 },
      { x: 0, opacity: 1, duration: 0.35, ease: "power2.out" }
    );
  }, [category]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#171C28]">
      <SiteNavbar />

      <main className="flex-1">
        <section
          className="border-b border-[#E7EAF0] bg-[#F8F9FC] pt-28 pb-16 lg:pt-32 lg:pb-20"
          style={{
            backgroundImage:
              "radial-gradient(rgba(7, 26, 66, 0.05) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        >
          <SectionReveal direction="up" className="mx-auto max-w-4xl px-6 text-center lg:px-10">
            <p className="text-xs font-medium text-[#1557E8]">
              Frequently asked questions
            </p>
            <h1 className="mt-2.5 text-4xl font-bold tracking-[-0.03em] text-[#071A42] sm:text-5xl">
              How can we help?
            </h1>
            <p className="mt-4 text-base text-[#747B89]">
              Search answers or filter by category below.
            </p>

            <div ref={searchBoxRef} className="relative mx-auto mt-8 max-w-lg text-left">
              <TextField
                fullWidth
                value={query}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchFocused(true);
                  if (category !== "All") setCategory("All");
                }}
                placeholder="Search questions..."
                sx={{
                  "& .MuiOutlinedInput-root": {
                    backgroundColor: "#FFFFFF",
                    borderRadius: 2.5,
                    "& fieldset": { borderColor: "#E7EAF0" },
                    "&:hover fieldset": { borderColor: "#1557E8" },
                  },
                }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search className="h-4 w-4 text-[#747B89]" strokeWidth={1.5} />
                      </InputAdornment>
                    ),
                    endAdornment: query ? (
                      <InputAdornment position="end">
                        <IconButton
                          size="small"
                          aria-label="Clear search"
                          onClick={() => setQuery("")}
                        >
                          <X className="h-4 w-4 text-[#747B89]" strokeWidth={1.5} />
                        </IconButton>
                      </InputAdornment>
                    ) : null,
                  },
                }}
              />

              <AnimatePresence>
                {searchFocused && query.trim().length > 0 && (
                  <motion.div
                    key="faq-suggestions"
                    initial={
                      prefersReduced
                        ? false
                        : { opacity: 0, y: -12, scale: 0.97 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={
                      prefersReduced
                        ? undefined
                        : { opacity: 0, y: -8, scale: 0.98 }
                    }
                    transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute top-[calc(100%+10px)] left-0 right-0 z-30 origin-top"
                  >
                    <Paper
                      elevation={0}
                      className="liquid-glass"
                      sx={{
                        borderRadius: 3,
                        backgroundColor: "rgba(255, 255, 255, 0.52)",
                        backdropFilter: "blur(24px) saturate(180%)",
                        WebkitBackdropFilter: "blur(24px) saturate(180%)",
                        boxShadow:
                          "0 24px 56px -12px rgba(7, 26, 66, 0.2), inset 0 1px 1px rgba(255, 255, 255, 0.95)",
                        overflow: "hidden",
                      }}
                    >
                      <div className="border-b border-[#071A42]/10 bg-white/30 px-4 py-2.5">
                        <span className="text-[11px] font-medium text-[#747B89]">
                          Suggested answers
                        </span>
                      </div>
                      {suggestions.length === 0 ? (
                        <p className="px-4 py-4 text-sm text-[#747B89]">
                          No matching questions found for &ldquo;{query}&rdquo;.
                        </p>
                      ) : (
                        <List disablePadding>
                          {suggestions.map((item, idx) => (
                            <motion.div
                              key={item.question}
                              layout={!prefersReduced}
                              initial={
                                prefersReduced ? false : { opacity: 0, y: 8 }
                              }
                              animate={{ opacity: 1, y: 0 }}
                              transition={{
                                duration: 0.32,
                                delay: idx * 0.045,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                            >
                              <ListItemButton
                                divider={idx < suggestions.length - 1}
                                onClick={() => handleSelectSuggestion(item)}
                                sx={{
                                  px: 2.5,
                                  py: 1.35,
                                  borderColor: "rgba(7, 26, 66, 0.08)",
                                  transition: "background-color 220ms ease",
                                  "&:hover": {
                                    backgroundColor: "rgba(21, 87, 232, 0.08)",
                                  },
                                }}
                              >
                                <ListItemText
                                  primary={item.question}
                                  secondary={item.category}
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
                                        fontSize: "0.75rem",
                                        color: "#1557E8",
                                      },
                                    },
                                  }}
                                />
                                <ArrowRight
                                  className="h-3.5 w-3.5 shrink-0 text-[#747B89]"
                                  strokeWidth={1.5}
                                />
                              </ListItemButton>
                            </motion.div>
                          ))}
                        </List>
                      )}
                    </Paper>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Category Filter Strip */}
            <div className="mt-7 flex items-center gap-2 overflow-x-auto pb-2 sm:justify-center">
              {FAQ_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <Chip
                    key={cat}
                    label={cat}
                    size="small"
                    clickable
                    onClick={() => setCategory(cat)}
                    sx={{
                      flexShrink: 0,
                      height: 32,
                      px: 0.75,
                      borderRadius: 2,
                      fontSize: "0.8125rem",
                      fontWeight: 500,
                      border: "1px solid",
                      borderColor: active ? "#1557E8" : "#E7EAF0",
                      backgroundColor: active ? "#1557E8" : "#FFFFFF",
                      color: active ? "#FFFFFF" : "#071A42",
                      "&:hover": {
                        backgroundColor: active ? "#0F3A96" : "#EEF3FF",
                      },
                    }}
                  />
                );
              })}
            </div>
          </SectionReveal>
        </section>

        <section className="py-16 lg:py-20">
          <div ref={listRef} className="mx-auto max-w-4xl px-6 lg:px-10">
            {filtered.length === 0 ? (
              <Paper
                elevation={0}
                sx={{
                  border: "1px solid #E7EAF0",
                  borderRadius: 3,
                  backgroundColor: "#F8F9FC",
                  p: 5,
                  textAlign: "center",
                }}
              >
                <p className="text-base font-semibold text-[#071A42]">
                  No matching questions found.
                </p>
                <p className="mt-1 text-sm text-[#747B89]">
                  Try clearing your search or contact our team directly.
                </p>
                <Button
                  component={Link}
                  href="/contact"
                  variant="contained"
                  endIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.5} />}
                  sx={{
                    mt: 3,
                    backgroundColor: "#1557E8",
                    "&:hover": { backgroundColor: "#0F3A96" },
                  }}
                >
                  Contact Support
                </Button>
              </Paper>
            ) : (
              <FaqAccordion items={filtered} />
            )}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
