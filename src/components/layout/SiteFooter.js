"use client";

import Link from "next/link";
import { motion } from "motion/react";

const PRODUCT_LINKS = [
  { label: "Features", href: "/features" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "AI Assistant", href: "/features#ai-assistant" },
  { label: "Documents", href: "/features#document-management" },
  { label: "Assets & Warranties", href: "/features#asset-management" },
];

const EXPLORE_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy & Security", href: "/#privacy" },
];

const ACCOUNT_LINKS = [
  { label: "Create Account", href: "/signup" },
  { label: "Log In", href: "/login" },
  { label: "Get Started", href: "/signup" },
];

const LEGAL_LINKS = [
  { label: "Privacy Policy", href: "/#privacy" },
  { label: "Terms of Service", href: "#terms-of-service" },
  { label: "Cookie Policy", href: "#cookie-policy" },
];

function LinkedInIcon({ className = "h-4 w-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

function InstagramIcon({ className = "h-4 w-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function XIcon({ className = "h-4 w-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
      <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
    </svg>
  );
}

function LogoIcon() {
  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#071A42] shadow-xs">
      <img
        src="/logo.png"
        alt="MngWell"
        width={20}
        height={16}
        className="h-4 w-auto object-contain brightness-0 invert"
      />
    </div>
  );
}

function FooterCard() {
  return (
    <div className="w-full max-w-7xl mx-auto px-6 lg:px-10">
      <div className="bg-[#E9EBEE] rounded-[32px] md:rounded-[48px] border border-slate-200 shadow-sm overflow-hidden">
        {/* Inner White Box */}
        <div className="bg-white rounded-[24px] md:rounded-[40px] m-2 shadow-sm">
          <div className="p-7 md:p-10 lg:p-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 md:gap-12">
            {/* Brand Information */}
            <div className="sm:col-span-2 lg:col-span-2">
              <Link
                href="/"
                className="inline-flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1557E8] rounded-xl"
              >
                <LogoIcon />
                <span className="text-xl font-bold tracking-[-0.02em] text-[#071A42]">
                  MngWell
                </span>
              </Link>

              <p className="mt-4 text-sm font-semibold text-[#071A42]">
                Know what matters. Do what&apos;s next.
              </p>

              <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#747B89]">
                Your intelligent personal management companion. Keep important
                documents, assets and responsibilities organized, and stay ahead
                of what matters.
              </p>

              {/* Social Links (placeholders for later configuration) */}
              <div className="mt-6 flex items-center gap-3">
                <a
                  href="#social-linkedin"
                  aria-label="MngWell on LinkedIn"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-100 bg-white text-[#1E293B] shadow-xs transition-all hover:bg-[#EEF3FF] hover:text-[#1557E8] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1557E8]"
                >
                  <LinkedInIcon className="h-4 w-4" />
                </a>
                <a
                  href="#social-instagram"
                  aria-label="MngWell on Instagram"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-100 bg-white text-[#1E293B] shadow-xs transition-all hover:bg-[#EEF3FF] hover:text-[#1557E8] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1557E8]"
                >
                  <InstagramIcon className="h-4 w-4" />
                </a>
                <a
                  href="#social-x"
                  aria-label="MngWell on X"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-100 bg-white text-[#1E293B] shadow-xs transition-all hover:bg-[#EEF3FF] hover:text-[#1557E8] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1557E8]"
                >
                  <XIcon className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Product Column */}
            <div>
              <h3 className="text-sm font-medium text-slate-400">Product</h3>
              <ul className="mt-4 space-y-3">
                {PRODUCT_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="relative inline-block text-[15px] font-medium text-[#1E293B] transition-all duration-200 hover:translate-x-1 hover:text-[#1557E8] after:content-[''] after:absolute after:left-0 after:-bottom-0.5 after:h-[1.5px] after:w-full after:origin-left after:scale-x-0 after:rounded-full after:bg-[#1557E8] after:transition-transform after:duration-300 after:ease-out hover:after:scale-x-100 focus-visible:after:scale-x-100"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Explore Column */}
            <div>
              <h3 className="text-sm font-medium text-slate-400">Explore</h3>
              <ul className="mt-4 space-y-3">
                {EXPLORE_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="relative inline-block text-[15px] font-medium text-[#1E293B] transition-all duration-200 hover:translate-x-1 hover:text-[#1557E8] after:content-[''] after:absolute after:left-0 after:-bottom-0.5 after:h-[1.5px] after:w-full after:origin-left after:scale-x-0 after:rounded-full after:bg-[#1557E8] after:transition-transform after:duration-300 after:ease-out hover:after:scale-x-100 focus-visible:after:scale-x-100"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Account Column */}
            <div>
              <h3 className="text-sm font-medium text-slate-400">
                Get Started
              </h3>
              <ul className="mt-4 space-y-3">
                {ACCOUNT_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="relative inline-block text-[15px] font-medium text-[#1E293B] transition-all duration-200 hover:translate-x-1 hover:text-[#1557E8] after:content-[''] after:absolute after:left-0 after:-bottom-0.5 after:h-[1.5px] after:w-full after:origin-left after:scale-x-0 after:rounded-full after:bg-[#1557E8] after:transition-transform after:duration-300 after:ease-out hover:after:scale-x-100 focus-visible:after:scale-x-100"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="px-6 sm:px-10 md:px-16 lg:px-20 py-5 flex flex-col md:flex-row justify-between items-center gap-5">
          <p className="text-xs font-medium text-[#747B89] tabular-nums">
            &copy; 2026 MngWell. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 md:gap-5 text-xs font-medium text-[#747B89]">
            {LEGAL_LINKS.map((item, idx) => (
              <span key={item.label} className="inline-flex items-center gap-4 md:gap-5">
                {idx > 0 && (
                  <span
                    aria-hidden="true"
                    className="hidden md:inline text-slate-300"
                  >
                    /
                  </span>
                )}
                <Link
                  href={item.href}
                  className="relative inline-block transition-colors duration-200 hover:text-[#1557E8] after:content-[''] after:absolute after:left-0 after:-bottom-0.5 after:h-[1.5px] after:w-full after:origin-left after:scale-x-0 after:rounded-full after:bg-[#1557E8] after:transition-transform after:duration-300 after:ease-out hover:after:scale-x-100 focus-visible:after:scale-x-100"
                >
                  {item.label}
                </Link>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function GlassText() {
  return (
    <div
      aria-hidden="true"
      className="relative w-full flex items-center justify-center select-none overflow-hidden pt-4 pb-6"
    >
      <svg className="absolute h-0 w-0" aria-hidden="true">
        <defs>
          <filter
            id="glass-effect"
            x="-10%"
            y="-10%"
            width="120%"
            height="120%"
          >
            <feDropShadow
              dx="0"
              dy="4"
              stdDeviation="6"
              floodColor="#071A42"
              floodOpacity="0.12"
            />
            <feComponentTransfer in="SourceAlpha" result="alphaOut">
              <feFuncA type="table" tableValues="0 0.55" />
            </feComponentTransfer>
            <feOffset dx="0" dy="2" in="alphaOut" result="offsetBlur" />
            <feGaussianBlur
              in="offsetBlur"
              stdDeviation="3"
              result="blurred"
            />
            <feComposite
              in="SourceGraphic"
              in2="blurred"
              operator="over"
              result="compOut"
            />
            <feFlood
              floodColor="#1557E8"
              floodOpacity="0.1"
              result="blueTint"
            />
            <feComposite
              in="blueTint"
              in2="SourceAlpha"
              operator="in"
              result="tintedText"
            />
            <feMerge>
              <feMergeNode in="compOut" />
              <feMergeNode in="tintedText" />
            </feMerge>
          </filter>
        </defs>
      </svg>

      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative"
      >
        <span
          className="block text-[min(14vw,190px)] font-bold tracking-tight leading-[1.05] select-none px-4 text-[#071A42]/[0.07]"
          style={{ filter: "url(#glass-effect)" }}
        >
          MngWell
        </span>
      </motion.div>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="w-full flex flex-col items-center gap-0 bg-[#F8F9FC] pt-14 md:pt-20">
      <FooterCard />
      <GlassText />
    </footer>
  );
}

export default SiteFooter;
