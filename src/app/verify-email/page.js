"use client";

import { Suspense, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import Divider from "@mui/material/Divider";
import CircularProgress from "@mui/material/CircularProgress";
import { ArrowLeft, MailCheck } from "lucide-react";
import { apiFetch, setToken } from "@/lib/api";

const AUTH_BG_URL = "/auth-workspace-bg.jpg";

function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [deliveryFailed, setDeliveryFailed] = useState(
    searchParams.get("delivery") === "failed"
  );
  const digitRefs = useRef([]);

  const code = digits.join("");

  function handleDigitChange(index, rawValue) {
    const cleaned = rawValue.replace(/\D/g, "");
    if (!cleaned) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }

    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, 6).split("");
      const next = ["", "", "", "", "", ""];
      pasted.forEach((char, i) => {
        next[i] = char;
      });
      setDigits(next);
      const focusIdx = Math.min(pasted.length, 5);
      digitRefs.current[focusIdx]?.focus();
      return;
    }

    setDigits((prev) => {
      const next = [...prev];
      next[index] = cleaned;
      return next;
    });
    if (index < 5) {
      digitRefs.current[index + 1]?.focus();
    }
  }

  function handleDigitKeyDown(index, event) {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      digitRefs.current[index - 1]?.focus();
    } else if (event.key === "ArrowLeft" && index > 0) {
      digitRefs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < 5) {
      digitRefs.current[index + 1]?.focus();
    }
  }

  function handlePaste(event) {
    const pasted = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (!pasted) return;
    event.preventDefault();
    const next = ["", "", "", "", "", ""];
    pasted.split("").forEach((char, i) => {
      next[i] = char;
    });
    setDigits(next);
    digitRefs.current[Math.min(pasted.length, 5)]?.focus();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!email.trim()) {
      setError("Enter the email address you used to create your account.");
      return;
    }
    if (!/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit code from your email.");
      return;
    }
    setLoading(true);
    try {
      const data = await apiFetch("/api/auth/verify-email", {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), code }),
      });
      setToken(data.token);
      router.replace(data.user?.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      setError(
        err.message || "We could not verify your email. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function resendCode() {
    setError("");
    setMessage("");
    if (!email.trim()) {
      setError("Enter your email address first.");
      return;
    }
    setResending(true);
    try {
      await apiFetch("/api/auth/resend-verification", {
        method: "POST",
        body: JSON.stringify({ email: email.trim() }),
      });
      setDeliveryFailed(false);
      setMessage(
        "If this email has an account awaiting verification, a new code has been sent."
      );
    } catch (err) {
      setError(err.message || "We could not send a new code.");
    } finally {
      setResending(false);
    }
  }

  return (
    <main className="relative flex min-h-dvh w-full flex-col overflow-x-hidden bg-[#061331] lg:flex-row">
      {/* Background photograph matching MngWell Login & Signup */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${AUTH_BG_URL})` }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-br from-[#061331]/85 via-[#071A42]/70 to-[#061331]/85"
      />

      {/* Left Brand Column */}
      <section className="relative z-10 flex flex-col justify-between px-6 py-6 text-white sm:px-10 lg:flex-1 lg:px-14 lg:py-12">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#2868F5] bg-white p-1.5">
              <img
                src="/logo.png"
                alt="MngWell"
                width={22}
                height={18}
                className="h-full w-auto object-contain"
              />
            </span>
            <span className="text-xl font-semibold tracking-tight text-white">
              MngWell
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            Back to website
          </Link>
        </div>

        <div className="hidden max-w-md lg:block">
          <h2 className="text-4xl font-semibold leading-[1.12] tracking-[-0.02em] text-white">
            Confirm your email.
            <span className="block text-slate-200">Enter your space.</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-300">
            One quick check to keep your documents, reminders, and personal
            records tied only to you.
          </p>
        </div>
      </section>

      {/* Right Verification Card */}
      <section className="relative z-10 flex flex-1 items-center justify-center p-4 sm:p-6 lg:max-w-[560px] lg:p-8">
        <Paper
          elevation={0}
          sx={{
            width: "100%",
            maxWidth: 460,
            borderRadius: 4,
            border: "1px solid #E7EAF0",
            backgroundColor: "#FFFFFF",
            p: { xs: 3, sm: 4.5 },
          }}
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E7EAF0] bg-[#F8F9FC] text-[#1557E8]">
              <MailCheck className="h-5 w-5" strokeWidth={1.6} />
            </span>
            <div>
              <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#071A42]">
                Verify your email
              </h1>
              <p className="text-sm text-[#747B89]">
                Enter the 6-digit code sent to your inbox
              </p>
            </div>
          </div>

          {deliveryFailed && !message && (
            <Alert severity="info" sx={{ mt: 2.5, borderRadius: 2 }}>
              We could not send the first code. Request a new code below.
            </Alert>
          )}
          {error && (
            <Alert severity="error" sx={{ mt: 2.5, borderRadius: 2 }}>
              {error}
            </Alert>
          )}
          {message && (
            <Alert severity="success" sx={{ mt: 2.5, borderRadius: 2 }}>
              {message}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <TextField
              label="Email address"
              type="email"
              required
              fullWidth
              size="medium"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2.5,
                  backgroundColor: "#FFFFFF",
                },
              }}
            />

            <div>
              <label className="block text-xs font-medium text-[#747B89]">
                6-digit verification code
              </label>
              <div
                onPaste={handlePaste}
                className="mt-2 grid grid-cols-6 gap-2 sm:gap-2.5"
              >
                {digits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      digitRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={idx === 0 ? "one-time-code" : "off"}
                    maxLength={6}
                    aria-label={`Verification digit ${idx + 1}`}
                    value={digit}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                    className="h-12 w-full rounded-xl border border-[#E7EAF0] bg-[#F8F9FC] text-center font-mono text-lg font-semibold text-[#071A42] transition-colors focus:border-[#1557E8] focus:bg-white focus:outline-none sm:h-13"
                  />
                ))}
              </div>
            </div>

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disableElevation
              disabled={loading}
              sx={{
                height: 48,
                borderRadius: 999,
                backgroundColor: "#071A42",
                textTransform: "none",
                fontSize: "0.9375rem",
                fontWeight: 600,
                "&:hover": { backgroundColor: "#1557E8" },
              }}
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <CircularProgress size={16} color="inherit" />
                  Verifying...
                </span>
              ) : (
                "Verify and continue"
              )}
            </Button>
          </form>

          <div className="mt-5 flex items-center justify-between gap-2 text-sm">
            <button
              type="button"
              disabled={resending}
              onClick={resendCode}
              className="resend-wave-button focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1557E8]/20 disabled:cursor-wait disabled:opacity-70"
            >
              <span>{resending ? "Sending..." : "Resend code"}</span>
            </button>

            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#747B89] transition-colors hover:text-[#071A42]"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              Back to sign in
            </Link>
          </div>

          <Divider sx={{ my: 2.5, borderColor: "#E7EAF0" }} />

          <p className="text-xs text-[#747B89]">
            Codes expire after 10 minutes. You will be signed in once verified.
          </p>
        </Paper>
      </section>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-dvh place-items-center bg-[#F8F9FC] px-4">
          <CircularProgress size={24} sx={{ color: "#1557E8" }} />
        </main>
      }
    >
      <VerifyEmailForm />
    </Suspense>
  );
}
