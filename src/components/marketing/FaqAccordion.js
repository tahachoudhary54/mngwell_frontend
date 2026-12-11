"use client";

import { useState } from "react";
import { motion } from "motion/react";
import Paper from "@mui/material/Paper";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import { ChevronDown } from "lucide-react";

export function FaqAccordion({ items }) {
  const [expandedIdx, setExpandedIdx] = useState(0);

  return (
    <Paper
      elevation={0}
      sx={{
        border: "1px solid #E7EAF0",
        borderRadius: 3,
        backgroundColor: "#FFFFFF",
        overflow: "hidden",
      }}
    >
      {items.map((item, idx) => {
        const isExpanded = expandedIdx === idx;
        return (
          <motion.div
            key={item.question}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: 0.45,
              delay: Math.min(idx * 0.04, 0.28),
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <Accordion
              expanded={isExpanded}
              onChange={(_, expanded) =>
                setExpandedIdx(expanded ? idx : null)
              }
              disableGutters
              elevation={0}
              slotProps={{ transition: { timeout: 280 } }}
              sx={{
                backgroundColor: isExpanded ? "#F8F9FC" : "#FFFFFF",
                borderBottom:
                  idx < items.length - 1 ? "1px solid #E7EAF0" : "none",
                transition: "background-color 220ms ease",
                "&::before": { display: "none" },
                "&:hover": {
                  backgroundColor: "#F8F9FC",
                },
              }}
            >
              <AccordionSummary
                expandIcon={
                  <ChevronDown
                    className={`h-4 w-4 transition-colors duration-200 ${
                      isExpanded ? "text-[#1557E8]" : "text-[#747B89]"
                    }`}
                    strokeWidth={1.5}
                  />
                }
                sx={{
                  px: { xs: 2.5, sm: 3.5 },
                  py: 1,
                  "& .MuiAccordionSummary-content": {
                    alignItems: "center",
                    gap: 2,
                    my: 1.5,
                  },
                }}
              >
                <span
                  className={`font-mono text-xs font-medium tabular-nums transition-colors duration-200 ${
                    isExpanded ? "text-[#1557E8]" : "text-[#747B89]"
                  }`}
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="text-sm font-semibold text-[#071A42] sm:text-base">
                  {item.question}
                </span>
              </AccordionSummary>
              <AccordionDetails
                sx={{
                  px: { xs: 2.5, sm: 3.5 },
                  pb: 3,
                  pt: 0,
                  pl: { xs: 2.5, sm: 7 },
                }}
              >
                <p className="text-sm leading-relaxed text-[#747B89]">
                  {item.answer}
                </p>
              </AccordionDetails>
            </Accordion>
          </motion.div>
        );
      })}
    </Paper>
  );
}
