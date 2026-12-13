"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Drawer from "@mui/material/Drawer";
import Divider from "@mui/material/Divider";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/features", label: "Features" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export function SiteNavbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const bodyScrollState = useRef(null);

  const openMobileMenu = () => {
    const body = document.body;
    bodyScrollState.current = {
      scrollY: window.scrollY,
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
      overflow: body.style.overflow,
    };
    setMobileOpen(true);
  };

  useEffect(() => {
    if (!mobileOpen) return undefined;

    const body = document.body;
    const previousStyles = bodyScrollState.current;
    if (!previousStyles) return undefined;

    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";
    body.style.overflow = "hidden";

    return () => {
      body.style.position = previousStyles.position;
      body.style.top = previousStyles.top;
      body.style.width = previousStyles.width;
      body.style.overflow = previousStyles.overflow;
      window.scrollTo(0, previousStyles.scrollY);
      bodyScrollState.current = null;
    };
  }, [mobileOpen]);

  return (
    <>
      <div className="pointer-events-none fixed left-0 right-0 top-3 z-50 flex w-full justify-center px-4 py-1">
        <Paper
          component="header"
          elevation={0}
          sx={{
            pointerEvents: "auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: { xs: 2, lg: 3 },
            height: 52,
            px: 1.25,
            pr: { xs: 1.25, lg: 1.5 },
            borderRadius: "9999px",
            backgroundColor: "#061331",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            boxShadow: "0 12px 32px -8px rgba(6, 19, 49, 0.36)",
            maxWidth: "100%",
          }}
        >
          {/* Left: Circular Ringed MngWell Mark */}
          <Link
            href="/"
            aria-label="MngWell Home"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#2868F5] bg-white transition-transform duration-150 hover:scale-[1.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2868F5]"
          >
            <img
              src="/logo.png"
              alt="MngWell"
              width={20}
              height={16}
              className="h-4 w-auto object-contain"
            />
          </Link>

          {/* Center: Clean Single-Row Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 px-2"
          >
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative py-1 text-sm font-medium whitespace-nowrap transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2868F5] rounded-sm after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-full after:origin-left after:rounded-full after:bg-[#2868F5] after:transition-transform after:duration-300 after:ease-out after:scale-x-0 hover:after:scale-x-100 focus-visible:after:scale-x-100 ${
                    active
                      ? "text-white"
                      : "text-slate-400 hover:text-white hover:-translate-y-px"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Quiet Log In + Get Started Action */}
          <div className="hidden lg:flex items-center gap-2">
            <Button
              component={Link}
              href="/login"
              variant="text"
              size="small"
              sx={{
                color: "rgba(255, 255, 255, 0.72)",
                fontSize: "0.875rem",
                fontWeight: 500,
                px: 1.5,
                borderRadius: "9999px",
                "&:hover": {
                  color: "#FFFFFF",
                  backgroundColor: "rgba(255, 255, 255, 0.08)",
                },
              }}
            >
              Log In
            </Button>
            <Button
              component={Link}
              href="/signup"
              variant="contained"
              size="small"
              endIcon={
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              }
              sx={{
                height: 36,
                px: 2,
                borderRadius: "9999px",
                fontSize: "0.875rem",
                fontWeight: 500,
                backgroundColor: "#1557E8",
                color: "#FFFFFF",
                "&:hover": { backgroundColor: "#2868F5" },
              }}
            >
              Get Started
            </Button>
          </div>

          {/* Mobile Compact Wordmark + Menu Button */}
          <div className="flex items-center gap-2 lg:hidden">
            <span className="text-sm font-semibold tracking-[-0.01em] text-white pr-1">
              MngWell
            </span>
            <IconButton
              onClick={openMobileMenu}
              aria-label="Open menu"
              size="small"
              sx={{
                width: 36,
                height: 36,
                borderRadius: "9999px",
                color: "#FFFFFF",
                backgroundColor: "rgba(255, 255, 255, 0.08)",
                "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.16)" },
              }}
            >
              <Menu className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </IconButton>
          </div>
        </Paper>
      </div>

      {/* Mobile Top Dropdown Card (matches floating Deep Navy navbar) */}
      <Drawer
        anchor="top"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        slotProps={{
          paper: {
            sx: {
              width: "calc(100% - 24px)",
              maxWidth: 480,
              mx: "auto",
              mt: 1.5,
              maxHeight: "calc(100dvh - 24px)",
              overflowY: "auto",
              p: 2.5,
              backgroundColor: "#061331",
              color: "#FFFFFF",
              borderRadius: "24px",
              border: "1px solid rgba(255, 255, 255, 0.12)",
              boxShadow: "0 20px 44px -12px rgba(6, 19, 49, 0.5)",
            },
          },
        }}
      >
        <div className="flex items-center justify-between pb-3.5 border-b border-white/10">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="inline-flex items-center gap-2.5 text-white"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#2868F5] bg-white">
              <img
                src="/logo.png"
                alt="MngWell"
                width={18}
                height={14}
                className="h-3.5 w-auto object-contain"
              />
            </span>
            <span className="text-base font-bold tracking-[-0.02em]">
              MngWell
            </span>
          </Link>
          <IconButton
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
            size="small"
            sx={{
              color: "#CBD5E1",
              "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.1)", color: "#FFFFFF" },
            }}
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </IconButton>
        </div>

        <nav aria-label="Mobile navigation" className="mt-3.5 flex flex-col gap-1">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 ${
                  active
                    ? "bg-[#1557E8] text-white"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <Divider sx={{ my: 2, borderColor: "rgba(255, 255, 255, 0.1)" }} />

        <div className="grid grid-cols-2 gap-2.5">
          <Button
            component={Link}
            href="/login"
            onClick={() => setMobileOpen(false)}
            variant="outlined"
            fullWidth
            sx={{
              height: 40,
              borderRadius: "9999px",
              borderColor: "rgba(255, 255, 255, 0.2)",
              color: "#FFFFFF",
              textTransform: "none",
              fontWeight: 500,
              "&:hover": {
                borderColor: "rgba(255, 255, 255, 0.45)",
                backgroundColor: "rgba(255, 255, 255, 0.08)",
              },
            }}
          >
            Log In
          </Button>
          <Button
            component={Link}
            href="/signup"
            onClick={() => setMobileOpen(false)}
            variant="contained"
            fullWidth
            disableElevation
            sx={{
              height: 40,
              borderRadius: "9999px",
              fontWeight: 600,
              textTransform: "none",
              backgroundColor: "#1557E8",
              "&:hover": { backgroundColor: "#2868F5" },
            }}
          >
            Get Started
          </Button>
        </div>
      </Drawer>
    </>
  );
}
