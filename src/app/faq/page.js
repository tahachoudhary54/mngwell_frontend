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
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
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

  const categoryCounts = useMemo(() => {
    const counts = { All: ALL_FAQS.length };
    for (const item of ALL_FAQS) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, []);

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
        <section className="border-b border-[#E7EAF0] bg-[#F8F9FC] pt-28 pb-12 lg:pt-32 lg:pb-14">
          <SectionReveal direction="up" className="mx-auto max-w-3xl px-6 text-center lg:px-10">
            <p className="text-xs font-medium text-[#1557E8]">
              Frequently asked questions
            </p>
            <h1 className="mt-2.5 text-4xl font-semibold tracking-[-0.03em] text-[#071A42] sm:text-5xl">
              How can we help?
            </h1>
            <p className="mt-3 text-base text-[#747B89]">
              Search answers or browse by topic below
            </p>

            <div ref={searchBoxRef} className="relative mx-auto mt-7 max-w-xl text-left">
              <TextField
                fullWidth
                value={query}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchFocused(true);
                  if (category !== "All") setCategory("All");
                }}
                placeholder="Search questions"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    backgroundColor: "#FFFFFF",
                    borderRadius: 2.5,
                    "& fieldset": { borderColor: "#E7EAF0" },
                    "&:hover fieldset": { borderColor: "#CBD5E1" },
                    "&.Mui-focused fieldset": {
                      borderColor: "#1557E8",
                      borderWidth: "1.5px",
                    },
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
                        : { opacity: 0, y: -8, scale: 0.99 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={
                      prefersReduced
                        ? undefined
                        : { opacity: 0, y: -6, scale: 0.99 }
                    }
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute top-[calc(100%+8px)] left-0 right-0 z-30 origin-top"
                  >
                    <Paper
                      elevation={0}
                      sx={{
                        border: "1px solid #E7EAF0",
                        borderRadius: 2.5,
                        backgroundColor: "#FFFFFF",
                        boxShadow: "0 12px 32px -8px rgba(7, 26, 66, 0.12)",
                        overflow: "hidden",
                      }}
                    >
                      <div className="border-b border-[#E7EAF0] bg-[#F8F9FC] px-4 py-2">
                        <span className="text-xs font-medium text-[#747B89]">
                          Suggested answers
                        </span>
                      </div>
                      {suggestions.length === 0 ? (
                        <p className="px-4 py-4 text-sm text-[#747B89]">
                          No matching questions found for &ldquo;{query}&rdquo;
                        </p>
                      ) : (
                        <List disablePadding>
                          {suggestions.map((item, idx) => (
                            <ListItemButton
                              key={item.question}
                              divider={idx < suggestions.length - 1}
                              onClick={() => handleSelectSuggestion(item)}
                              sx={{
                                px: 2.5,
                                py: 1.25,
                                borderColor: "#E7EAF0",
                                transition: "background-color 180ms ease",
                                "&:hover": {
                                  backgroundColor: "#F8F9FC",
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
                                      fontWeight: 500,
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
                                className="h-4 w-4 shrink-0 text-[#747B89]"
                                strokeWidth={1.5}
                              />
                            </ListItemButton>
                          ))}
                        </List>
                      )}
                    </Paper>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </SectionReveal>
        </section>

        <section className="py-12 lg:py-16">
          <div className="mx-auto max-w-5xl px-6 lg:px-10">
            {/* Mobile / Tablet: Single-row scrollable MUI Tabs */}
            <Box
              sx={{
                display: { xs: "block", lg: "none" },
                mb: 3,
                borderBottom: "1px solid #E7EAF0",
              }}
            >
              <Tabs
                value={category}
                onChange={(_, val) => setCategory(val)}
                variant="scrollable"
                scrollButtons="auto"
                allowScrollButtonsMobile
                aria-label="FAQ categories"
                sx={{
                  minHeight: 42,
                  "& .MuiTabs-indicator": {
                    backgroundColor: "#1557E8",
                    height: 2,
                  },
                  "& .MuiTab-root": {
                    textTransform: "none",
                    fontSize: "0.875rem",
                    fontWeight: 500,
                    minHeight: 42,
                    px: 1.75,
                    color: "#747B89",
                    "&.Mui-selected": {
                      color: "#071A42",
                      fontWeight: 600,
                    },
                  },
                }}
              >
                {FAQ_CATEGORIES.map((cat) => (
                  <Tab
                    key={cat}
                    value={cat}
                    label={`${cat} (${categoryCounts[cat] || 0})`}
                  />
                ))}
              </Tabs>
            </Box>

            <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
              {/* Desktop: Sticky MUI Category Sidebar */}
              <aside className="hidden w-64 shrink-0 lg:sticky lg:top-24 lg:block">
                <Paper
                  elevation={0}
                  sx={{
                    border: "1px solid #E7EAF0",
                    borderRadius: 2.5,
                    backgroundColor: "#FFFFFF",
                    overflow: "hidden",
                  }}
                >
                  <Box
                    sx={{
                      px: 2,
                      py: 1.5,
                      borderBottom: "1px solid #E7EAF0",
                      backgroundColor: "#F8F9FC",
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: "0.75rem",
                        fontWeight: 600,
                        color: "#747B89",
                      }}
                    >
                      Topics
                    </Typography>
                  </Box>
                  <List disablePadding sx={{ py: 0.75 }}>
                    {FAQ_CATEGORIES.map((cat) => {
                      const active = category === cat;
                      return (
                        <ListItemButton
                          key={cat}
                          selected={active}
                          onClick={() => setCategory(cat)}
                          sx={{
                            mx: 0.75,
                            my: 0.25,
                            px: 1.5,
                            py: 0.875,
                            borderRadius: 1.5,
                            borderLeft: active
                              ? "2px solid #1557E8"
                              : "2px solid transparent",
                            backgroundColor: active
                              ? "#EEF3FF !important"
                              : "transparent",
                            "&:hover": {
                              backgroundColor: active ? "#EEF3FF" : "#F8F9FC",
                            },
                          }}
                        >
                          <ListItemText
                            primary={cat}
                            slotProps={{
                              primary: {
                                sx: {
                                  fontSize: "0.875rem",
                                  fontWeight: active ? 600 : 500,
                                  color: active ? "#1557E8" : "#071A42",
                                },
                              },
                            }}
                          />
                          <span
                            className={`font-mono text-xs tabular-nums ${
                              active ? "text-[#1557E8]" : "text-[#747B89]"
                            }`}
                          >
                            {categoryCounts[cat] || 0}
                          </span>
                        </ListItemButton>
                      );
                    })}
                  </List>
                </Paper>

                <Paper
                  elevation={0}
                  sx={{
                    mt: 2,
                    p: 2.5,
                    border: "1px solid #E7EAF0",
                    borderRadius: 2.5,
                    backgroundColor: "#F8F9FC",
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: "0.875rem",
                      fontWeight: 600,
                      color: "#071A42",
                    }}
                  >
                    Still need help?
                  </Typography>
                  <Typography
                    sx={{
                      mt: 0.5,
                      fontSize: "0.8125rem",
                      color: "#747B89",
                      lineHeight: 1.5,
                    }}
                  >
                    Reach out to our team for account or document questions
                  </Typography>
                  <Button
                    component={Link}
                    href="/contact"
                    variant="outlined"
                    size="small"
                    endIcon={<ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />}
                    sx={{
                      mt: 2,
                      textTransform: "none",
                      borderColor: "#E7EAF0",
                      backgroundColor: "#FFFFFF",
                      color: "#071A42",
                      fontWeight: 500,
                      "&:hover": {
                        borderColor: "#1557E8",
                        backgroundColor: "#EEF3FF",
                        color: "#1557E8",
                      },
                    }}
                  >
                    Contact support
                  </Button>
                </Paper>
              </aside>

              {/* Right Column: Active Topic Header + Questions */}
              <div ref={listRef} className="min-w-0 flex-1">
                <div className="mb-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-lg font-semibold text-[#071A42]">
                      {category === "All" ? "All questions" : category}
                    </h2>
                    <Chip
                      label={`${filtered.length} ${
                        filtered.length === 1 ? "answer" : "answers"
                      }`}
                      size="small"
                      sx={{
                        height: 24,
                        fontSize: "0.75rem",
                        fontWeight: 500,
                        backgroundColor: "#F8F9FC",
                        border: "1px solid #E7EAF0",
                        color: "#747B89",
                      }}
                    />
                  </div>
                  {(query.trim() || category !== "All") && (
                    <Button
                      size="small"
                      onClick={() => {
                        setQuery("");
                        setCategory("All");
                      }}
                      sx={{
                        textTransform: "none",
                        fontSize: "0.8125rem",
                        color: "#1557E8",
                      }}
                    >
                      Reset filter
                    </Button>
                  )}
                </div>

                {filtered.length === 0 ? (
                  <Paper
                    elevation={0}
                    sx={{
                      border: "1px solid #E7EAF0",
                      borderRadius: 2.5,
                      backgroundColor: "#F8F9FC",
                      p: 5,
                      textAlign: "center",
                    }}
                  >
                    <p className="text-base font-semibold text-[#071A42]">
                      No matching questions found
                    </p>
                    <p className="mt-1 text-sm text-[#747B89]">
                      Try clearing your search or contact our team directly
                    </p>
                    <Button
                      component={Link}
                      href="/contact"
                      variant="contained"
                      endIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.5} />}
                      sx={{
                        mt: 3,
                        textTransform: "none",
                        backgroundColor: "#1557E8",
                        boxShadow: "none",
                        "&:hover": {
                          backgroundColor: "#0F3A96",
                          boxShadow: "none",
                        },
                      }}
                    >
                      Contact support
                    </Button>
                  </Paper>
                ) : (
                  <FaqAccordion items={filtered} />
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
