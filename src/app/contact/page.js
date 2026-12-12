"use client";

import { useState } from "react";
import Link from "next/link";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import Paper from "@mui/material/Paper";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import { Mail, HelpCircle, ArrowRight, CheckCircle2 } from "lucide-react";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SectionReveal } from "@/components/marketing/SectionReveal";
import { apiFetch } from "@/lib/api";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setError("Please fill in all fields before sending your message.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await apiFetch("/api/support", {
        method: "POST",
        body: JSON.stringify({ name, email, subject, message }),
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.message || "We could not send your message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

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
          <SectionReveal direction="up" className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#1557E8]">Contact us</p>
              <h1 className="mt-2.5 text-4xl font-bold tracking-[-0.03em] text-[#071A42] sm:text-5xl">
                We&apos;d love to hear from you.
              </h1>
              <p className="mt-4 text-base leading-relaxed text-[#747B89] sm:text-lg">
                Have a question about MngWell, feedback on a feature, or need
                help getting started? Send us a message anytime.
              </p>
            </div>
          </SectionReveal>
        </section>

        <section className="bg-white py-16 lg:py-24">
          <SectionReveal direction="up" delay={0.06} className="mx-auto max-w-7xl px-6 lg:px-10">
            <Paper
              elevation={0}
              sx={{
                border: "1px solid #E7EAF0",
                borderRadius: 3,
                backgroundColor: "#FFFFFF",
                overflow: "hidden",
              }}
            >
              <div className="grid grid-cols-1 divide-y divide-[#E7EAF0] lg:grid-cols-12 lg:divide-y-0 lg:divide-x">
                {/* Left Info Rail */}
                <div className="flex flex-col justify-between bg-[#F8F9FC] p-6 sm:p-8 lg:col-span-5 lg:p-10">
                  <div>
                    <p className="text-xs font-medium text-[#1557E8]">
                      Direct channels
                    </p>
                    <h2 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-[#071A42]">
                      Other ways to reach us
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#747B89]">
                      Use the form to message our team directly, or check the
                      FAQ for immediate answers on documents, reminders, and
                      privacy.
                    </p>

                    <List disablePadding sx={{ mt: 3 }}>
                      <ListItem
                        disableGutters
                        divider
                        sx={{
                          alignItems: "flex-start",
                          py: 2.25,
                          borderColor: "#E7EAF0",
                        }}
                      >
                        <ListItemIcon sx={{ minWidth: 32, mt: 0.5 }}>
                          <Mail
                            className="h-4 w-4 text-[#747B89]"
                            strokeWidth={1.5}
                          />
                        </ListItemIcon>
                        <ListItemText
                          primary="Support Email"
                          secondary={
                            <>
                              <span className="block text-sm text-[#747B89]">
                                Reach our team directly via email:
                              </span>
                              <span className="mt-1 inline-block font-mono text-sm font-semibold text-[#1557E8]">
                                support@mngwell.example
                              </span>
                            </>
                          }
                          slotProps={{
                            primary: {
                              sx: {
                                fontSize: "0.9375rem",
                                fontWeight: 700,
                                color: "#071A42",
                              },
                            },
                            secondary: {
                              component: "div",
                              sx: { mt: 0.5 },
                            },
                          }}
                        />
                      </ListItem>

                      <ListItem
                        disableGutters
                        sx={{
                          alignItems: "flex-start",
                          pt: 2.25,
                          pb: 0,
                        }}
                      >
                        <ListItemIcon sx={{ minWidth: 32, mt: 0.5 }}>
                          <HelpCircle
                            className="h-4 w-4 text-[#747B89]"
                            strokeWidth={1.5}
                          />
                        </ListItemIcon>
                        <ListItemText
                          primary="Looking for quick answers?"
                          secondary={
                            <>
                              <span className="block text-sm text-[#747B89]">
                                Browse common questions about documents, AI
                                scanning, reminders, and privacy.
                              </span>
                              <Button
                                component={Link}
                                href="/faq"
                                variant="outlined"
                                size="small"
                                endIcon={
                                  <ArrowRight
                                    className="h-3.5 w-3.5"
                                    strokeWidth={1.5}
                                  />
                                }
                                sx={{
                                  mt: 2,
                                  borderColor: "#E7EAF0",
                                  backgroundColor: "#FFFFFF",
                                  color: "#071A42",
                                  fontSize: "0.8125rem",
                                  fontWeight: 600,
                                  borderRadius: 2,
                                  px: 2,
                                }}
                              >
                                Visit FAQ
                              </Button>
                            </>
                          }
                          slotProps={{
                            primary: {
                              sx: {
                                fontSize: "0.9375rem",
                                fontWeight: 700,
                                color: "#071A42",
                              },
                            },
                            secondary: {
                              component: "div",
                              sx: { mt: 0.5 },
                            },
                          }}
                        />
                      </ListItem>
                    </List>
                  </div>

                  <p className="mt-8 border-t border-[#E7EAF0] pt-4 text-xs text-[#747B89]">
                    Know what matters. Do what&apos;s next.
                  </p>
                </div>

                {/* Right Form Workspace */}
                <div className="p-6 sm:p-8 lg:col-span-7 lg:p-10">
                  <div className="flex items-center justify-between border-b border-[#E7EAF0] pb-4">
                    <span className="text-sm font-semibold text-[#071A42]">
                      Send a message
                    </span>
                    <span className="text-xs text-[#747B89]">
                      All fields required
                    </span>
                  </div>

                  <div className="mt-6">
                    {submitted ? (
                      <Alert
                        icon={
                          <CheckCircle2 className="h-5 w-5 text-[#1557E8]" />
                        }
                        sx={{
                          borderRadius: 2.5,
                          border: "1px solid #BFDBFE",
                          backgroundColor: "#EEF3FF",
                          color: "#071A42",
                          p: 2.5,
                        }}
                      >
                        <p className="text-base font-bold text-[#071A42]">
                          Message received
                        </p>
                        <p className="mt-1 text-sm text-[#747B89]">
                          Thank you, {name}. We&apos;ve recorded your message
                          for{" "}
                          <span className="font-medium text-[#071A42]">
                            {email}
                          </span>{" "}
                          for the support team to review. Replies are not sent automatically.
                        </p>
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() => {
                            setSubmitted(false);
                            setName("");
                            setEmail("");
                            setSubject("");
                            setMessage("");
                          }}
                          sx={{
                            mt: 2.5,
                            borderColor: "#1557E8",
                            color: "#1557E8",
                          }}
                        >
                          Send another message
                        </Button>
                      </Alert>
                    ) : (
                      <form
                        onSubmit={handleSubmit}
                        noValidate
                        className="flex flex-col gap-5"
                      >
                        {error && (
                          <Alert
                            severity="info"
                            sx={{
                              borderRadius: 2,
                              border: "1px solid #BFDBFE",
                              backgroundColor: "#EEF3FF",
                              color: "#071A42",
                              "& .MuiAlert-icon": { color: "#1557E8" },
                            }}
                          >
                            {error}
                          </Alert>
                        )}

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                          <TextField
                            label="Name"
                            required
                            fullWidth
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Alex Morgan"
                            sx={{
                              "& .MuiOutlinedInput-root": {
                                borderRadius: 2,
                                backgroundColor: "#F8F9FC",
                                "& fieldset": { borderColor: "#E7EAF0" },
                                "&:hover fieldset": { borderColor: "#1557E8" },
                                "&.Mui-focused": { backgroundColor: "#FFFFFF" },
                              },
                            }}
                          />
                          <TextField
                            label="Email"
                            type="email"
                            required
                            fullWidth
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            sx={{
                              "& .MuiOutlinedInput-root": {
                                borderRadius: 2,
                                backgroundColor: "#F8F9FC",
                                "& fieldset": { borderColor: "#E7EAF0" },
                                "&:hover fieldset": { borderColor: "#1557E8" },
                                "&.Mui-focused": { backgroundColor: "#FFFFFF" },
                              },
                            }}
                          />
                        </div>

                        <TextField
                          label="Subject"
                          required
                          fullWidth
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          placeholder="How can we help?"
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              borderRadius: 2,
                              backgroundColor: "#F8F9FC",
                              "& fieldset": { borderColor: "#E7EAF0" },
                              "&:hover fieldset": { borderColor: "#1557E8" },
                              "&.Mui-focused": { backgroundColor: "#FFFFFF" },
                            },
                          }}
                        />

                        <TextField
                          label="Message"
                          required
                          fullWidth
                          multiline
                          rows={5}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Write your question or feedback here..."
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              borderRadius: 2,
                              backgroundColor: "#F8F9FC",
                              "& fieldset": { borderColor: "#E7EAF0" },
                              "&:hover fieldset": { borderColor: "#1557E8" },
                              "&.Mui-focused": { backgroundColor: "#FFFFFF" },
                            },
                          }}
                        />

                        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                          <span className="text-xs text-[#747B89]">
                            We use your message details to respond to your enquiry.
                          </span>
                          <Button
                            type="submit"
                            disabled={submitting}
                            variant="contained"
                            endIcon={
                              <ArrowRight
                                className="h-4 w-4"
                                strokeWidth={1.5}
                              />
                            }
                            sx={{
                              height: 46,
                              px: 3.5,
                              fontWeight: 600,
                              backgroundColor: "#1557E8",
                              "&:hover": { backgroundColor: "#0F3A96" },
                            }}
                          >
                            {submitting ? "Sending…" : "Send Message"}
                          </Button>
                        </div>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            </Paper>
          </SectionReveal>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

