"use client";

import { useLanguage } from "@/lib/i18n";

import { motion, useReducedMotion } from "motion/react";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import LinearProgress from "@mui/material/LinearProgress";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Paper from "@mui/material/Paper";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  FileText,
  RefreshCw,
  ScanText,
} from "lucide-react";

const SCAN_PARTICLES = [
  { id: 1, x: "18%", y: "24%", size: 4, delay: 0, dur: 2.8 },
  { id: 2, x: "78%", y: "20%", size: 4, delay: 0.5, dur: 2.4 },
  { id: 3, x: "32%", y: "62%", size: 5, delay: 0.8, dur: 3.0 },
  { id: 4, x: "68%", y: "46%", size: 4, delay: 0.3, dur: 2.5 },
  { id: 5, x: "50%", y: "76%", size: 4, delay: 1.0, dur: 2.7 },
];

const RECOGNIZED_BOXES = [
  { id: "b1", top: "14%", left: "12%", width: "46%", height: "10%", delay: 0.25 },
  { id: "b2", top: "32%", left: "12%", width: "66%", height: "11%", delay: 0.6 },
  { id: "b3", top: "50%", left: "12%", width: "52%", height: "10%", delay: 0.95 },
  { id: "b4", top: "68%", left: "12%", width: "70%", height: "11%", delay: 1.3 },
];

export function AiOcrScanExperience({
  file,
  previewUrl,
  phase, // "scanning" | "complete" | "error"
  progressText,
  ocrResult,
  errorText,
  onRetry,
  onContinueToReview,
}) {
  const { t } = useLanguage();
  const prefersReduced = useReducedMotion();
  const isImage = Boolean(file?.type?.startsWith("image/") && previewUrl);
  const fields = ocrResult?.fields || {};

  const extractedRows = [
    { label: "Document type", value: ocrResult?.docType || "" },
    { label: "Holder name", value: fields.fullName || "" },
    { label: "Mobile Number", value: fields.mobileNumber || "" },
    { label: "Document number", value: fields.documentNumber || "" },
    { label: "Date of birth", value: fields.dateOfBirth || "" },
    { label: "Expiry date", value: fields.expiryDate || "" },
  ].filter((row) => Boolean(row.value));

  return (
    <div className="space-y-4">
      {/* Quiet Status Bar */}
      <Paper
        elevation={0}
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
          px: 2.5,
          py: 1.75,
          borderRadius: 3,
          border: "1px solid #E7EAF0",
          backgroundColor: "#F8F9FC",
        }}
      >
        <div className="flex items-center gap-3">
          {phase === "error" ? (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600">
              <AlertTriangle className="h-4 w-4" strokeWidth={1.6} />
            </span>
          ) : phase === "complete" ? (
            <motion.span
              initial={prefersReduced ? false : { scale: 0.75, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 360, damping: 24 }}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1557E8] text-white"
            >
              <Check className="h-4 w-4" strokeWidth={2.2} />
            </motion.span>
          ) : (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D6E0F5] bg-[#EEF3FF] text-[#1557E8]">
              <ScanText className="h-4 w-4" strokeWidth={1.6} />
            </span>
          )}

          <div>
            <p className="text-sm font-semibold text-[#071A42]">
              {phase === "error"
                ? t("Could not read this document")
                : phase === "complete"
                ? t("Your document is understood.")
                : t(progressText || "Scanning document")}
            </p>
            <p className="text-xs text-[#747B89]">
              {phase === "error"
                ? t(errorText || "Retry scanning or enter details manually.")
                : phase === "complete"
                ? t("Review the extracted details before saving.")
                : `${file?.name || t("Document")} · ${t("Not saved yet")}`}
            </p>
          </div>
        </div>

        <Chip
          size="small"
          label={
            phase === "error"
              ? "Scan failed"
              : phase === "complete"
              ? "Ready to review"
              : "AI OCR"
          }
          sx={{
            height: 26,
            fontSize: "0.75rem",
            fontWeight: 600,
            backgroundColor:
              phase === "error" ? "#FEF2F2" : "#EEF3FF",
            color: phase === "error" ? "#B91C1C" : "#1557E8",
            border:
              phase === "error"
                ? "1px solid #FECACA"
                : "1px solid #D6E0F5",
          }}
        />
      </Paper>

      {phase === "scanning" && (
        <LinearProgress
          sx={{
            height: 3,
            borderRadius: 999,
            backgroundColor: "#EEF3FF",
            "& .MuiLinearProgress-bar": {
              backgroundColor: "#1557E8",
              borderRadius: 999,
            },
          }}
        />
      )}

      {/* Equal-Height Two-Column Preview & Extraction Panel */}
      <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-12">
        {/* Left: Clean MUI Paper Document Frame */}
        <div className="md:col-span-6" style={{ perspective: "1000px" }}>
          <motion.div
            initial={
              prefersReduced
                ? false
                : { opacity: 0, y: 14, scale: 0.97, rotateX: 4 }
            }
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              rotateX: prefersReduced || phase === "complete" ? 0 : 1.5,
            }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="h-full"
          >
            <Paper
              elevation={0}
              sx={{
                height: "100%",
                minHeight: 272,
                borderRadius: 3,
                border: "1px solid #E7EAF0",
                backgroundColor: "#F8F9FC",
                p: 1.5,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div className="relative flex h-60 w-full items-center justify-center overflow-hidden rounded-xl bg-[#F8F9FC] sm:h-64">
                {isImage ? (
                  <img
                    src={previewUrl}
                    alt={file?.name || "Uploaded document preview"}
                    className="h-full w-full rounded-lg object-contain"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col justify-between rounded-xl border border-[#E7EAF0] bg-white p-5 text-left">
                    <div className="flex items-center justify-between border-b border-[#E7EAF0] pb-3">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-[#1557E8]" strokeWidth={1.6} />
                        <span className="truncate text-xs font-semibold text-[#071A42]">
                          {file?.name || "Document.pdf"}
                        </span>
                      </div>
                      <Chip
                        label={t("PDF")}
                        size="small"
                        sx={{
                          height: 20,
                          fontSize: "0.65rem",
                          fontWeight: 600,
                          backgroundColor: "#EEF3FF",
                          color: "#1557E8",
                        }}
                      />
                    </div>
                    <div className="space-y-2.5 py-2">
                      <div className="h-2 w-3/4 rounded bg-[#E7EAF0]" />
                      <div className="h-2 w-1/2 rounded bg-[#E7EAF0]" />
                      <div className="h-2 w-5/6 rounded bg-[#E7EAF0]" />
                      <div className="h-2 w-2/3 rounded bg-[#E7EAF0]" />
                    </div>
                    <p className="text-[11px] text-[#747B89]">
                      {file?.size
                        ? `${Math.max(1, Math.round(file.size / 1024))} KB`
                        : "Document ready"}
                    </p>
                  </div>
                )}

                {/* Subtle Corner Reticles during Scanning */}
                {phase === "scanning" && (
                  <>
                    <span className="pointer-events-none absolute left-2 top-2 h-3.5 w-3.5 rounded-tl-md border-l-2 border-t-2 border-[#1557E8]" />
                    <span className="pointer-events-none absolute right-2 top-2 h-3.5 w-3.5 rounded-tr-md border-r-2 border-t-2 border-[#1557E8]" />
                    <span className="pointer-events-none absolute bottom-2 left-2 h-3.5 w-3.5 rounded-bl-md border-b-2 border-l-2 border-[#1557E8]" />
                    <span className="pointer-events-none absolute bottom-2 right-2 h-3.5 w-3.5 rounded-br-md border-b-2 border-r-2 border-[#1557E8]" />
                  </>
                )}

                {/* Recognized Text Bounding Boxes */}
                {phase === "scanning" &&
                  RECOGNIZED_BOXES.map((box) => (
                    <motion.div
                      key={box.id}
                      initial={prefersReduced ? false : { opacity: 0 }}
                      animate={{ opacity: [0, 0.7, 0.25] }}
                      transition={
                        prefersReduced
                          ? { duration: 0 }
                          : {
                              duration: 1.9,
                              delay: box.delay,
                              repeat: Infinity,
                              repeatType: "reverse",
                            }
                      }
                      style={{
                        top: box.top,
                        left: box.left,
                        width: box.width,
                        height: box.height,
                      }}
                      className="pointer-events-none absolute rounded-md border border-[#1557E8]/50 bg-[#1557E8]/10"
                    />
                  ))}

                {/* Smooth Electric-Blue Scanning Beam */}
                {phase === "scanning" && !prefersReduced && (
                  <motion.div
                    aria-hidden="true"
                    initial={{ top: "-6%" }}
                    animate={{ top: ["-6%", "100%", "-6%"] }}
                    transition={{
                      duration: 2.3,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="pointer-events-none absolute left-0 right-0 h-10"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(21,87,232,0) 0%, rgba(21,87,232,0.22) 70%, rgba(21,87,232,0) 100%)",
                      borderBottom: "2px solid #1557E8",
                    }}
                  />
                )}

                {/* Subtle Blue & Translucent White Particles */}
                {phase === "scanning" &&
                  !prefersReduced &&
                  SCAN_PARTICLES.map((p) => (
                    <motion.span
                      key={p.id}
                      aria-hidden="true"
                      style={{
                        left: p.x,
                        top: p.y,
                        width: p.size,
                        height: p.size,
                      }}
                      animate={{
                        y: [0, -12, 3, 0],
                        opacity: [0.25, 0.85, 0.3],
                      }}
                      transition={{
                        duration: p.dur,
                        delay: p.delay,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="pointer-events-none absolute rounded-full bg-[#2868F5] ring-2 ring-white/60"
                    />
                  ))}
              </div>
            </Paper>
          </motion.div>
        </div>

        {/* Right: Clean MUI Paper Extraction Panel */}
        <div className="md:col-span-6">
          <Paper
            elevation={0}
            sx={{
              height: "100%",
              borderRadius: 3,
              border: "1px solid #E7EAF0",
              backgroundColor: "#FFFFFF",
              p: 2.5,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div className="flex items-center justify-between pb-3">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#071A42]">
                  <FileText className="h-4 w-4 text-[#747B89]" strokeWidth={1.5} />
                  {phase === "complete"
                    ? t("Extracted details")
                    : phase === "error"
                    ? t("Extraction stopped")
                    : t("Reading fields")}
                </span>
                <span className="text-xs text-[#747B89] tabular-nums">
                  {phase === "complete"
                    ? `${extractedRows.length} ${t("found")}`
                    : phase === "error"
                    ? `0 ${t("saved")}`
                    : t("Scanning")}
                </span>
              </div>

              <Divider sx={{ borderColor: "#E7EAF0" }} />

              {phase === "scanning" && (
                <List disablePadding sx={{ mt: 1 }}>
                  {[
                    "Document type",
                    "Holder name",
                    "Mobile Number",
                    "Document number",
                    "Date of birth",
                    "Expiry date",
                  ].map((label, idx) => (
                    <motion.div
                      key={label}
                      initial={prefersReduced ? false : { opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.3,
                        delay: prefersReduced ? 0 : idx * 0.12,
                      }}
                    >
                      <ListItem
                        disableGutters
                        divider={idx < 5}
                        sx={{ py: 1.25, borderColor: "#E7EAF0" }}
                        secondaryAction={
                          <span className="inline-block h-2.5 w-20 animate-pulse rounded-full bg-[#E7EAF0]" />
                        }
                      >
                        <ListItemText
                          primary={label}
                          slotProps={{
                            primary: {
                              fontSize: "0.8125rem",
                              color: "#747B89",
                            },
                          }}
                        />
                      </ListItem>
                    </motion.div>
                  ))}
                </List>
              )}

              {phase === "complete" && (
                <>
                  {extractedRows.length === 0 ? (
                    <p className="mt-4 rounded-xl border border-dashed border-[#E7EAF0] bg-[#F8F9FC] p-4 text-xs text-[#747B89]">{t("No text fields were detected automatically. Continue to\n                      enter details manually.")}</p>
                  ) : (
                    <List disablePadding sx={{ mt: 0.5 }}>
                      {extractedRows.map((row, idx) => (
                        <motion.div
                          key={row.label}
                          initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.28,
                            delay: prefersReduced ? 0 : idx * 0.08,
                          }}
                        >
                          <ListItem
                            disableGutters
                            divider={idx < extractedRows.length - 1}
                            sx={{ py: 1.25, borderColor: "#E7EAF0" }}
                            secondaryAction={
                              <span className="max-w-[180px] truncate text-xs font-semibold text-[#071A42]">
                                {row.value}
                              </span>
                            }
                          >
                            <ListItemText
                              primary={t(row.label)}
                              slotProps={{
                                primary: {
                                  fontSize: "0.8125rem",
                                  color: "#747B89",
                                },
                              }}
                            />
                          </ListItem>
                        </motion.div>
                      ))}
                    </List>
                  )}
                </>
              )}

              {phase === "error" && (
                <p className="mt-4 rounded-xl border border-red-200 bg-red-50/70 p-3.5 text-xs leading-relaxed text-red-800">
                  {errorText ||
                    "We could not read text from this file. Retry scanning or enter details manually."}
                </p>
              )}
            </div>

            {phase === "complete" && (
              <Button
                fullWidth
                variant="contained"
                disableElevation
                endIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.6} />}
                onClick={onContinueToReview}
                sx={{
                  mt: 2.5,
                  height: 42,
                  backgroundColor: "#1557E8",
                  textTransform: "none",
                  fontWeight: 600,
                  borderRadius: 2,
                  "&:hover": { backgroundColor: "#071A42" },
                }}
              >{t("Review & Edit Details")}</Button>
            )}

            {phase === "error" && (
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  variant="contained"
                  disableElevation
                  size="small"
                  startIcon={<RefreshCw className="h-3.5 w-3.5" />}
                  onClick={onRetry}
                  sx={{
                    backgroundColor: "#1557E8",
                    textTransform: "none",
                    fontWeight: 600,
                    borderRadius: 2,
                  }}
                >{t("Retry Scan")}</Button>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={onContinueToReview}
                  sx={{
                    borderColor: "#E7EAF0",
                    color: "#071A42",
                    textTransform: "none",
                    fontWeight: 600,
                    borderRadius: 2,
                  }}
                >{t("Enter Manually")}</Button>
              </div>
            )}
          </Paper>
        </div>
      </div>
    </div>
  );
}
