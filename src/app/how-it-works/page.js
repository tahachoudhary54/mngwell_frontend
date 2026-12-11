import Link from "next/link";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import {
  UploadCloud,
  ScanText,
  CalendarClock,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { HowItWorksJourney } from "@/components/marketing/HowItWorksJourney";
import { EightStepJourney } from "@/components/marketing/EightStepJourney";
import { SectionReveal } from "@/components/marketing/SectionReveal";

export const metadata = {
  title: "How It Works — MngWell",
  description:
    "Follow the horizontal MngWell journey from 01 Upload to 04 Take Action, plus the full 8-step workflow.",
};

export default function HowItWorksPage() {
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
                  How it works
                </p>
                <h1 className="mt-2.5 max-w-2xl text-4xl font-bold tracking-[-0.03em] text-[#071A42] sm:text-5xl lg:leading-[1.08]">
                  From scattered files to clear next steps.
                </h1>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-[#747B89] sm:text-lg">
                  Follow the connected four-stage workflow below, or review the
                  complete eight-step journey from upload to action.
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
                  <a href="#eight-steps">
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
                      View 8-Step Breakdown
                    </Button>
                  </a>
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
                      Core workflow
                    </span>
                    <span className="font-mono text-xs text-[#747B89] tabular-nums">
                      04 stages
                    </span>
                  </div>
                  <List disablePadding>
                    {[
                      {
                        num: "01",
                        icon: UploadCloud,
                        title: "Upload",
                        desc: "Add PDFs, scans, or photos of personal records",
                      },
                      {
                        num: "02",
                        icon: ScanText,
                        title: "Understand",
                        desc: "Review extracted dates, policy IDs, and terms",
                      },
                      {
                        num: "03",
                        icon: CalendarClock,
                        title: "Track",
                        desc: "Monitor upcoming renewals and warranty windows",
                      },
                      {
                        num: "04",
                        icon: Sparkles,
                        title: "Take Action",
                        desc: "Follow verified checklists when deadlines near",
                      },
                    ].map((stage, idx) => {
                      const Icon = stage.icon;
                      return (
                        <ListItem
                          key={stage.num}
                          divider={idx < 3}
                          sx={{
                            px: 2.5,
                            py: 1.75,
                            borderColor: "#E7EAF0",
                          }}
                        >
                          <ListItemIcon sx={{ minWidth: 34 }}>
                            <Icon
                              className="h-4 w-4 text-[#747B89]"
                              strokeWidth={1.5}
                            />
                          </ListItemIcon>
                          <ListItemText
                            primary={stage.title}
                            secondary={stage.desc}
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
                            {stage.num}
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

        {/* Pinned Horizontal 4-Step Journey */}
        <HowItWorksJourney />

        {/* Full 8-Step Readable Breakdown */}
        <EightStepJourney />

        <section className="bg-[#071A42] py-20 text-white">
          <SectionReveal direction="up" className="mx-auto max-w-4xl px-6 text-center lg:px-10">
            <h2 className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">
              Start your personal space today.
            </h2>
            <p className="mt-4 text-base text-slate-300">
              Know what matters. Do what&apos;s next.
            </p>
            <div className="mt-8">
              <Link href="/signup">
                <Button
                  variant="contained"
                  size="large"
                  endIcon={<ArrowRight className="h-4 w-4" />}
                  sx={{
                    height: 46,
                    px: 3.5,
                    fontWeight: 600,
                    backgroundColor: "#1557E8",
                    "&:hover": { backgroundColor: "#2868F5" },
                  }}
                >
                  Get Started — It&apos;s Free
                </Button>
              </Link>
            </div>
          </SectionReveal>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
