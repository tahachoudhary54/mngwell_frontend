"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, Check, Eye, EyeOff, Loader2 } from "lucide-react";
import { API_BASE, apiFetch, setToken } from "@/lib/api";

const HERO_IMAGE_URL = "/auth-workspace-bg.jpg";

const HERO_SLIDES = [
  {
    lines: ["Know What Matters.", "Do What's Next."],
    sub: "Your documents, assets and important responsibilities, organized intelligently in one place.",
  },
  {
    lines: ["Everything Important.", "One Intelligent Place."],
    sub: "Keep passports, policies, warranties, and renewals structured and always within reach.",
  },
  {
    lines: ["Stay Organized.", "Stay Ahead."],
    sub: "Receive timely reminders and clear next-step guidance before deadlines arrive.",
  },
];

function GoogleIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-5 w-5 shrink-0"
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const [slideIdx, setSlideIdx] = useState(0);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState(() => {
    if (typeof window === "undefined") return null;
    const oauthError = new URLSearchParams(window.location.search).get("oauthError");
    return oauthError ? { type: "error", text: oauthError } : null;
  });

  const activeSlide = HERO_SLIDES[slideIdx];

  useEffect(() => {
    if (prefersReduced) return;
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 3000);
    return () => window.clearInterval(id);
  }, [prefersReduced]);

  const anim = (delay, y = 14) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.55,
            delay,
            ease: [0.16, 1, 0.3, 1],
          },
        };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStatusMessage({
        type: "error",
        text: "Please enter a valid email address.",
      });
      return;
    }
    if (!password || password.length < 6) {
      setStatusMessage({
        type: "error",
        text: "Please enter your password (at least 6 characters).",
      });
      return;
    }

    setLoading(true);
    try {
      const data = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: trimmedEmail, password }),
      });
      setToken(data.token);
      router.replace(data.user?.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      if (err.message === "Verify your email before signing in.") {
        router.push(`/verify-email?email=${encodeURIComponent(trimmedEmail)}`);
        return;
      }
      setStatusMessage({
        type: "error",
        text: err.message || "Could not sign in. Please check your credentials and backend server.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    window.location.assign(
      `${API_BASE}/api/auth/google?returnTo=${encodeURIComponent(
        window.location.origin
      )}`
    );
  };

  const handleForgotPassword = () => {
    setStatusMessage({
      type: "info",
      text: email.trim()
        ? `Password reset requires a connected backend for ${email.trim()}.`
        : "Enter your email address above, then select Forgot Password.",
    });
  };

  return (
    <div
      style={{
        "--u": "max(0.62px, min(100vw / 1672, 100dvh / 941))",
      }}
      className="relative min-h-dvh w-full overflow-x-hidden bg-[#071A42] flex flex-col lg:h-dvh lg:flex-row lg:overflow-hidden"
    >
      {/* Full-Screen Architectural Background Photograph */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${HERO_IMAGE_URL})` }}
      />

      {/* Layered Readability Overlays */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background: [
            "linear-gradient(90deg, rgba(7, 26, 66, 0.86) 0%, rgba(7, 26, 66, 0.56) 46%, rgba(7, 26, 66, 0.24) 100%)",
            "linear-gradient(180deg, rgba(6, 19, 49, 0.55) 0%, transparent 36%)",
            "linear-gradient(0deg, rgba(6, 19, 49, 0.86) 0%, rgba(7, 26, 66, 0.34) 42%, transparent 72%)",
          ].join(", "),
        }}
      />

      {/* ------------------------------------------------------------------ */}
      {/* LEFT HERO SECTION                                                  */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative z-10 flex flex-1 flex-col justify-between px-6 pt-6 pb-8 sm:px-10 sm:pt-8 lg:px-0 lg:py-0">
        {/* Top Brand Bar */}
        <motion.header
          {...anim(0.05, 10)}
          className="flex items-center justify-between gap-4 lg:pt-[calc(57*var(--u))] lg:pl-[calc(92.5*var(--u))] lg:pr-[calc(52*var(--u))]"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 rounded-lg"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm lg:h-[calc(42*var(--u))] lg:w-[calc(42*var(--u))]">
              <img
                src="/logo.png"
                alt="MngWell"
                width={28}
                height={22}
                className="h-full w-auto object-contain"
              />
            </div>
            <span className="text-2xl font-bold tracking-tight text-white lg:text-[calc(35.5*var(--u))]">
              MngWell
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#CFE0FF] transition-colors hover:text-white lg:text-[calc(17.4*var(--u))]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
            <span>Back to Website</span>
          </Link>
        </motion.header>

        {/* Bottom-Left Hero Pitch */}
        <div className="mt-10 sm:mt-14 lg:mt-0 lg:pl-[calc(92.5*var(--u))] lg:pb-[calc(72*var(--u))] lg:pr-[calc(48*var(--u))]">
          <AnimatePresence mode="wait">
            <motion.div
              key={slideIdx}
              initial={prefersReduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            >
              <h1 className="font-semibold text-white text-3xl leading-[1.12] tracking-tight sm:text-4xl lg:text-[calc(62*var(--u))] lg:leading-[calc(70*var(--u))] lg:tracking-[calc(-2.6*var(--u))]">
                {activeSlide.lines.map((line, i) => (
                  <span key={line} className="block overflow-hidden">
                    <motion.span
                      className="block"
                      initial={prefersReduced ? false : { y: "100%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      transition={{
                        duration: 0.38,
                        delay: i === 0 ? 0.04 : 0.1,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    >
                      {line}
                    </motion.span>
                  </span>
                ))}
              </h1>

              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="hidden sm:block mt-4 max-w-xl text-sm leading-relaxed text-white/80 font-normal lg:mt-[calc(19*var(--u))] lg:max-w-[calc(580*var(--u))] lg:text-[calc(20*var(--u))] lg:leading-[calc(27.5*var(--u))]"
              >
                {activeSlide.sub}
              </motion.p>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* RIGHT LOGIN CARD                                                   */}
      {/* ------------------------------------------------------------------ */}
      <motion.main
        initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.75, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mx-4 mb-5 rounded-[20px] bg-white shadow-2xl sm:mx-8 sm:mb-8 lg:mx-0 lg:mt-[calc(18*var(--u))] lg:mr-[calc(18*var(--u))] lg:mb-[calc(22.5*var(--u))] lg:w-[calc(742.4*var(--u))] lg:shrink-0 lg:rounded-[calc(20*var(--u))] flex items-center justify-center"
      >
        <div className="w-full px-6 py-8 sm:px-10 sm:py-10 lg:px-0 lg:py-0 lg:w-[calc(559*var(--u))]">
          <motion.h2
            {...anim(0.45, 10)}
            className="text-2xl font-semibold text-[#171C28] tracking-tight sm:text-3xl lg:text-[calc(50.6*var(--u))] lg:leading-[1.08] lg:tracking-[calc(-1.9*var(--u))]"
          >
            Welcome Back!
          </motion.h2>

          <motion.p
            {...anim(0.55, 10)}
            className="mt-2 text-sm text-[#747B89] lg:mt-[calc(10*var(--u))] lg:text-[calc(19*var(--u))]"
          >
            Log in to manage everything that matters.
          </motion.p>

          {statusMessage && (
            <div
              role="status"
              className={`mt-4 rounded-[10px] border px-4 py-3 text-xs sm:text-sm ${
                statusMessage.type === "error"
                  ? "border-red-200 bg-red-50 text-red-800"
                  : "border-[#BFDBFE] bg-[#EEF3FF] text-[#071A42]"
              }`}
            >
              {statusMessage.text}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-6 space-y-4 lg:mt-[calc(32*var(--u))] lg:space-y-[calc(20*var(--u))]"
          >
            {/* Email Field */}
            <motion.div {...anim(0.65, 10)}>
              <label
                htmlFor="login-email"
                className="block text-sm font-medium text-[#171C28] mb-1.5 lg:mb-[calc(8*var(--u))] lg:text-[calc(17.4*var(--u))]"
              >
                Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Input your email"
                className="h-12 w-full rounded-[10px] border border-[#E7EAF0] bg-white px-4 text-sm text-[#171C28] placeholder:text-[#747B89]/70 transition-colors focus:border-[#1557E8] focus:outline-none focus:ring-2 focus:ring-[#1557E8]/15 lg:h-[calc(66*var(--u))] lg:rounded-[calc(10*var(--u))] lg:px-[calc(20*var(--u))] lg:text-[calc(17.4*var(--u))]"
              />
            </motion.div>

            {/* Password Field */}
            <motion.div {...anim(0.75, 10)}>
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-[#171C28] mb-1.5 lg:mb-[calc(8*var(--u))] lg:text-[calc(17.4*var(--u))]"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Input your password"
                  className="h-12 w-full rounded-[10px] border border-[#E7EAF0] bg-white pl-4 pr-12 text-sm text-[#171C28] placeholder:text-[#747B89]/70 transition-colors focus:border-[#1557E8] focus:outline-none focus:ring-2 focus:ring-[#1557E8]/15 lg:h-[calc(66*var(--u))] lg:rounded-[calc(10*var(--u))] lg:pl-[calc(20*var(--u))] lg:pr-[calc(52*var(--u))] lg:text-[calc(17.4*var(--u))]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-[#747B89] transition-colors hover:text-[#071A42] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1557E8]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 lg:h-5 lg:w-5" strokeWidth={1.75} />
                  ) : (
                    <Eye className="h-4 w-4 lg:h-5 lg:w-5" strokeWidth={1.75} />
                  )}
                </button>
              </div>
            </motion.div>

            {/* Options Row */}
            <motion.div
              {...anim(0.85, 8)}
              className="flex items-center justify-between pt-0.5"
            >
              <label className="inline-flex cursor-pointer items-center gap-2.5 select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`flex h-5 w-5 items-center justify-center rounded-[6px] border transition-colors lg:h-[calc(26*var(--u))] lg:w-[calc(26*var(--u))] ${
                    remember
                      ? "border-[#071A42] bg-[#071A42] text-white"
                      : "border-[#E7EAF0] bg-white text-transparent"
                  }`}
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                </span>
                <span className="text-xs font-medium text-[#171C28] lg:text-[calc(16*var(--u))]">
                  Remember Me
                </span>
              </label>

              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-xs font-medium text-[#1557E8] transition-colors hover:text-[#071A42] lg:text-[calc(16*var(--u))] cursor-pointer"
              >
                Forgot Password?
              </button>
            </motion.div>

            {/* Login Button */}
            <motion.div {...anim(0.95, 8)} className="pt-1">
              <button
                type="submit"
                disabled={loading}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#071A42] text-base font-semibold text-white transition-all duration-200 hover:bg-[#1557E8] hover:shadow-[0_12px_28px_-8px_rgba(21,87,232,0.45)] active:scale-[0.99] disabled:opacity-70 lg:h-[calc(66*var(--u))] lg:text-[calc(20*var(--u))] cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Logging in...</span>
                  </>
                ) : (
                  "Login"
                )}
              </button>
            </motion.div>
          </form>

          {/* Divider */}
          <motion.div
            {...anim(1.05, 8)}
            className="my-5 flex items-center gap-3 lg:my-[calc(24*var(--u))]"
          >
            <div className="h-px flex-1 bg-[#E7EAF0]" />
            <span className="text-xs text-[#747B89] lg:text-[calc(15.5*var(--u))]">
              Or continue with:
            </span>
            <div className="h-px flex-1 bg-[#E7EAF0]" />
          </motion.div>

          {/* Google Sign-In Button */}
          <motion.div {...anim(1.15, 8)}>
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="flex h-12 w-full items-center justify-center gap-3 rounded-full border border-[#E7EAF0] bg-white text-sm font-medium text-[#171C28] transition-all duration-200 hover:border-[#1557E8]/40 hover:bg-[#F8F9FC] active:scale-[0.99] lg:h-[calc(66*var(--u))] lg:text-[calc(18*var(--u))] cursor-pointer"
            >
              <GoogleIcon />
              <span>Continue with Google</span>
            </button>
          </motion.div>

          {/* Signup Footer */}
          <motion.p
            {...anim(1.25, 8)}
            className="mt-6 text-center text-xs text-[#747B89] lg:mt-[calc(28*var(--u))] lg:text-[calc(16.5*var(--u))]"
          >
            Don&apos;t have an account?{" "}
            <Link
              href="/signup"
              className="font-semibold text-[#1557E8] transition-colors hover:text-[#071A42]"
            >
              Sign up here
            </Link>
          </motion.p>
        </div>
      </motion.main>
    </div>
  );
}
