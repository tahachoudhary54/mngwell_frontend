"use client";

import { useState } from "react";
import Link from "next/link";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Chip from "@mui/material/Chip";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import {
  ArrowRight,
  FileText,
  ShieldCheck,
  Car,
  Smartphone,
  Laptop,
  Watch,
  KeyRound,
  FolderOpen,
  CreditCard,
  Home,
  Wallet,
} from "lucide-react";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SectionReveal } from "@/components/marketing/SectionReveal";

const CATEGORIES = ["All", "Documents", "Identity", "Assets", "Responsibilities"];

const DOCUMENT_RECORDS = [
  {
    id: "wallet",
    category: "Documents",
    icon: Wallet,
    title: "Personal Essentials Vault",
    detail: "Everyday IDs, cards, and emergency proof in one place",
    status: "Always synced",
  },
  {
    id: "passport",
    category: "Identity",
    icon: ShieldCheck,
    title: "Passport",
    detail: "Issue country, passport number, and 6-month travel validity alerts",
    status: "Exp Oct 2031",
  },
  {
    id: "driving-licence",
    category: "Identity",
    icon: CreditCard,
    title: "Driving Licence",
    detail: "Licence class, renewal window, and verification checklist",
    status: "Exp Aug 2030",
  },
  {
    id: "identity-card",
    category: "Identity",
    icon: FileText,
    title: "National Identity Card",
    detail: "Masked reference numbers ready when forms ask for proof",
    status: "Verified",
  },
  {
    id: "insurance",
    category: "Documents",
    icon: FileText,
    title: "Insurance Policies",
    detail: "Comprehensive motor, health, and home policy coverage terms",
    status: "Active",
  },
  {
    id: "property",
    category: "Documents",
    icon: Home,
    title: "Property & Lease Deeds",
    detail: "Title deeds, lease agreements, and tax payment receipts",
    status: "Archived",
  },
  {
    id: "vehicle-key",
    category: "Assets",
    icon: KeyRound,
    title: "Vehicle Records & Keys",
    detail: "Registration certificate, spare key logs, and service intervals",
    status: "Tracked",
  },
  {
    id: "car-fob",
    category: "Assets",
    icon: Car,
    title: "Automotive Ownership",
    detail: "Roadside assistance, emission checks, and insurance renewals",
    status: "Covered",
  },
  {
    id: "smartphone",
    category: "Responsibilities",
    icon: Smartphone,
    title: "Mobile & Device Care",
    detail: "Purchase invoice, device warranty, and AppleCare / plan expiry",
    status: "Covered",
  },
  {
    id: "laptop",
    category: "Assets",
    icon: Laptop,
    title: "Workstation & Electronics",
    detail: "Serial numbers, extended warranty PDFs, and repair history",
    status: "12 Nov 2029",
  },
  {
    id: "watch",
    category: "Responsibilities",
    icon: Watch,
    title: "Scheduled Responsibilities",
    detail: "Graduated reminders 90, 30, and 7 days before any due date",
    status: "30d alerts",
  },
  {
    id: "folder",
    category: "Documents",
    icon: FolderOpen,
    title: "Household Document Organizer",
    detail: "Shared family records neatly categorized for instant lookup",
    status: "4 folders",
  },
];

export default function DocumentsPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const visibleRecords =
    selectedCategory === "All"
      ? DOCUMENT_RECORDS
      : DOCUMENT_RECORDS.filter((r) => r.category === selectedCategory);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#171C28]">
      <SiteNavbar />

      <main className="flex-1">
        {/* Hero */}
        <section
          className="overflow-hidden border-b border-[#E7EAF0] bg-[#F8F9FC] pt-28 pb-16 lg:pt-32 lg:pb-20"
          style={{
            backgroundImage:
              "radial-gradient(rgba(7, 26, 66, 0.05) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
              <SectionReveal direction="left" className="lg:col-span-7">
                <p className="text-xs font-medium text-[#1557E8]">
                  Document vault
                </p>
                <h1 className="mt-2.5 max-w-2xl text-4xl font-bold tracking-[-0.03em] text-[#071A42] sm:text-5xl lg:leading-[1.08]">
                  Every personal record, organized and ready.
                </h1>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-[#747B89] sm:text-lg">
                  Browse the twelve personal essentials MngWell tracks for you,
                  from identity documents and property deeds to vehicle records
                  and warranties.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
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
                    Start Your Vault
                  </Button>
                  <Button
                    component={Link}
                    href="/how-it-works"
                    variant="outlined"
                    sx={{
                      height: 44,
                      px: 3,
                      borderColor: "#E7EAF0",
                      color: "#071A42",
                      backgroundColor: "#FFFFFF",
                    }}
                  >
                    See How It Works
                  </Button>
                </div>
              </SectionReveal>

              <SectionReveal
                direction="right"
                delay={0.08}
                className="lg:col-span-5"
              >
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
                      Vault structure
                    </span>
                    <span className="font-mono text-xs text-[#747B89] tabular-nums">
                      12 essentials
                    </span>
                  </div>
                  <List disablePadding>
                    {[
                      {
                        label: "Identity records",
                        meta: "Passport, Driving Licence, ID Card",
                      },
                      {
                        label: "Policies & deeds",
                        meta: "Insurance, Property Title, Organizers",
                      },
                      {
                        label: "Assets & keys",
                        meta: "Vehicles, Electronics, Warranties",
                      },
                      {
                        label: "Reminders & actions",
                        meta: "Expiry timelines and renewal steps",
                      },
                    ].map((row, idx) => (
                      <ListItem
                        key={row.label}
                        divider={idx < 3}
                        sx={{ px: 2.5, py: 1.75, borderColor: "#E7EAF0" }}
                      >
                        <ListItemIcon sx={{ minWidth: 28 }}>
                          <span className="font-mono text-xs font-medium text-[#1557E8] tabular-nums">
                            0{idx + 1}
                          </span>
                        </ListItemIcon>
                        <ListItemText
                          primary={row.label}
                          secondary={row.meta}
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
                    ))}
                  </List>
                </Paper>
              </SectionReveal>
            </div>
          </div>
        </section>

        {/* Filterable 12-Essential Directory */}
        <section className="py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <SectionReveal
              direction="up"
              className="flex flex-col justify-between gap-6 border-b border-[#E7EAF0] pb-6 md:flex-row md:items-center"
            >
              <div>
                <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#071A42] sm:text-3xl">
                  Explore supported records
                </h2>
                <p className="mt-1 text-sm text-[#747B89]">
                  Filter by category to inspect what MngWell keeps organized.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <Chip
                      key={cat}
                      label={cat}
                      size="small"
                      clickable
                      onClick={() => setSelectedCategory(cat)}
                      sx={{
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

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {visibleRecords.map((rec, idx) => {
                const Icon = rec.icon;
                return (
                  <SectionReveal
                    key={rec.id}
                    direction="up"
                    delay={Math.min(idx * 0.04, 0.24)}
                  >
                    <Paper
                      elevation={0}
                      sx={{
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        border: "1px solid #E7EAF0",
                        borderRadius: 3,
                        backgroundColor: "#FFFFFF",
                        p: 3,
                        transition: "border-color 180ms ease",
                        "&:hover": { borderColor: "#1557E8" },
                      }}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <Icon
                            className="h-4 w-4 text-[#747B89]"
                            strokeWidth={1.5}
                          />
                          <span className="text-xs font-medium text-[#1557E8]">
                            {rec.category}
                          </span>
                        </div>
                        <h3 className="mt-4 text-lg font-bold tracking-[-0.015em] text-[#071A42]">
                          {rec.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#747B89]">
                          {rec.detail}
                        </p>
                      </div>
                      <p className="mt-5 border-t border-[#E7EAF0] pt-3 text-xs font-medium text-[#747B89] tabular-nums">
                        {rec.status}
                      </p>
                    </Paper>
                  </SectionReveal>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

