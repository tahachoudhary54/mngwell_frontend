"use client";

import { motion, useReducedMotion } from "motion/react";
import Paper from "@mui/material/Paper";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import {
  UserPlus,
  UploadCloud,
  ScanText,
  CheckSquare,
  Lock,
  CalendarClock,
  BellRing,
  Sparkles,
} from "lucide-react";

const JOURNEY_STEPS = [
  {
    step: "01",
    icon: UserPlus,
    title: "Create an account",
    description:
      "Sign up in under a minute to initialize your private personal management space.",
  },
  {
    step: "02",
    icon: UploadCloud,
    title: "Upload important documents",
    description:
      "Add PDFs or photos of passports, licences, insurance policies, deeds, or appliance receipts.",
  },
  {
    step: "03",
    icon: ScanText,
    title: "AI scans and extracts information",
    description:
      "MngWell reads your document and identifies key dates, reference numbers, and coverage terms.",
  },
  {
    step: "04",
    icon: CheckSquare,
    title: "User verifies extracted information",
    description:
      "Review and confirm every extracted field before anything is committed to your records.",
  },
  {
    step: "05",
    icon: Lock,
    title: "Records are saved securely",
    description:
      "Your verified documents and metadata are stored privately under your account controls.",
  },
  {
    step: "06",
    icon: CalendarClock,
    title: "MngWell tracks important dates",
    description:
      "Expiry dates, warranty windows, and maintenance schedules are organized onto one timeline.",
  },
  {
    step: "07",
    icon: BellRing,
    title: "Users receive reminders",
    description:
      "Advance reminders arrive well before deadlines so you can plan calmly instead of rushing.",
  },
  {
    step: "08",
    icon: Sparkles,
    title: "AI provides relevant next-step guidance",
    description:
      "Get clear checklists and contextual answers linked directly to your stored records.",
  },
];

export function EightStepJourney() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="eight-steps"
      className="scroll-mt-20 border-b border-[#E7EAF0] bg-[#F8F9FC] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start lg:gap-16">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4 lg:sticky lg:top-24"
          >
            <p className="text-xs font-medium text-[#1557E8]">
              Full walkthrough
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-[#071A42] sm:text-4xl">
              Complete 8-step user journey.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#747B89]">
              From creating your private space to receiving verified renewal
              checklists, every step keeps you in control.
            </p>
          </motion.div>

          <div className="lg:col-span-8">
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
                {JOURNEY_STEPS.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.step}
                      initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: false, amount: 0.2 }}
                      transition={{
                        duration: 0.45,
                        delay: Math.min(idx * 0.04, 0.24),
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    >
                      <ListItem
                        divider={idx < JOURNEY_STEPS.length - 1}
                        sx={{
                          alignItems: "flex-start",
                          gap: 2,
                          px: { xs: 2.5, sm: 3.5 },
                          py: 2.25,
                          borderColor: "#E7EAF0",
                          transition: "background-color 150ms ease",
                          "&:hover": { backgroundColor: "#F8F9FC" },
                        }}
                      >
                        <ListItemIcon sx={{ minWidth: 28, mt: 0.5 }}>
                          <span className="font-mono text-xs font-semibold text-[#1557E8] tabular-nums">
                            {item.step}
                          </span>
                        </ListItemIcon>
                        <ListItemText
                          primary={item.title}
                          secondary={item.description}
                          slotProps={{
                            primary: {
                              sx: {
                                fontSize: "1rem",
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
                    </motion.div>
                  );
                })}
              </List>
            </Paper>
          </div>
        </div>
      </div>
    </section>
  );
}

