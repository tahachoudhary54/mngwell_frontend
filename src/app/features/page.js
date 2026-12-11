import Link from "next/link";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import {
  ArrowRight,
  FileText,
  BellRing,
  Package,
  Sparkles,
} from "lucide-react";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { FeaturesShowcase } from "@/components/marketing/FeaturesShowcase";
import { SectionReveal } from "@/components/marketing/SectionReveal";

export const metadata = {
  title: "Features — MngWell",
  description:
    "Explore MngWell capabilities in a horizontal chapter showcase: Document Management, AI OCR, Smart Reminders, Renewal Guidance, Asset Management, Warranty & Maintenance, and AI Personal Assistant.",
};

export default function FeaturesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#171C28]">
      <SiteNavbar />

      <main className="flex-1">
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
                  MngWell capabilities
                </p>
                <h1 className="mt-2.5 max-w-2xl text-4xl font-bold tracking-[-0.03em] text-[#071A42] sm:text-5xl lg:leading-[1.08]">
                  Seven connected chapters for a calmer, organized life.
                </h1>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-[#747B89] sm:text-lg">
                  Explore how MngWell organizes records, extracts key dates,
                  tracks warranties, and guides your next steps in one
                  structured space.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link href="/signup">
                    <Button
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
                  </Link>
                  <Link href="/how-it-works">
                    <Button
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
                  </Link>
                </div>
              </SectionReveal>

              <SectionReveal direction="right" delay={0.08} className="lg:col-span-5">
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
                      Platform overview
                    </span>
                    <span className="font-mono text-xs text-[#747B89] tabular-nums">
                      07 chapters
                    </span>
                  </div>
                  <List disablePadding>
                    {[
                      {
                        href: "#document-management",
                        num: "01",
                        icon: FileText,
                        title: "Documents & AI OCR",
                        desc: "Structured vault with instant field extraction",
                      },
                      {
                        href: "#smart-reminders",
                        num: "03",
                        icon: BellRing,
                        title: "Smart Reminders & Guidance",
                        desc: "Timely expiry alerts with clear renewal steps",
                      },
                      {
                        href: "#asset-management",
                        num: "05",
                        icon: Package,
                        title: "Assets, Warranties & Care",
                        desc: "Receipts, coverage terms, and service logs",
                      },
                      {
                        href: "#ai-assistant",
                        num: "07",
                        icon: Sparkles,
                        title: "AI Personal Assistant",
                        desc: "Ask questions across your saved records",
                      },
                    ].map((item, idx) => {
                      const Icon = item.icon;
                      return (
                        <ListItem
                          key={item.title}
                          component="a"
                          href={item.href}
                          divider={idx < 3}
                          sx={{
                            px: 2.5,
                            py: 1.75,
                            borderColor: "#E7EAF0",
                            textDecoration: "none",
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
                                  fontSize: "0.75rem",
                                  color: "#747B89",
                                },
                              },
                            }}
                          />
                          <span className="font-mono text-xs font-medium text-[#1557E8] tabular-nums">
                            {item.num}
                          </span>
                        </ListItem>
                      );
                    })}
                  </List>
                </Paper>
              </SectionReveal>
            </div>
          </div>
        </section>

        <FeaturesShowcase />

        <section className="overflow-hidden bg-[#071A42] py-20 text-white lg:py-24">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
              <SectionReveal direction="left" className="lg:col-span-7">
                <p className="text-xs font-medium text-[#8AB4FF]">
                  Start with MngWell
                </p>
                <h2 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-white sm:text-4xl lg:text-5xl">
                  Ready to organize everything important?
                </h2>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
                  Create your MngWell space in minutes and stay ahead of every
                  renewal, warranty, and household deadline.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link href="/signup">
                    <Button
                      variant="contained"
                      size="large"
                      endIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.5} />}
                      sx={{
                        height: 46,
                        px: 3.5,
                        fontWeight: 600,
                        backgroundColor: "#1557E8",
                        "&:hover": { backgroundColor: "#2868F5" },
                      }}
                    >
                      Get Started, It&apos;s Free
                    </Button>
                  </Link>
                  <Link href="/how-it-works">
                    <Button
                      variant="outlined"
                      size="large"
                      sx={{
                        height: 46,
                        px: 3,
                        fontWeight: 600,
                        borderColor: "rgba(255, 255, 255, 0.22)",
                        color: "#FFFFFF",
                        "&:hover": { borderColor: "#FFFFFF" },
                      }}
                    >
                      Explore How It Works
                    </Button>
                  </Link>
                </div>
              </SectionReveal>

              <SectionReveal direction="right" delay={0.08} className="lg:col-span-5">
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
                      Included in your vault
                    </span>
                    <span className="text-xs text-slate-300">
                      Know what matters. Do what&apos;s next.
                    </span>
                  </div>
                  <List disablePadding>
                    {[
                      {
                        icon: FileText,
                        title: "Document vault & OCR",
                        desc: "Upload PDFs or photos and review extracted details",
                      },
                      {
                        icon: BellRing,
                        title: "Smart expiry alerts",
                        desc: "Advance reminders before policies or warranties lapse",
                      },
                      {
                        icon: Sparkles,
                        title: "AI personal assistant",
                        desc: "Ask questions and get clear renewal next steps",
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
              </SectionReveal>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
