"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import CircularProgress from "@mui/material/CircularProgress";
import Paper from "@mui/material/Paper";
import Alert from "@mui/material/Alert";
import { apiFetch, clearToken, setToken } from "@/lib/api";

function GoogleCallbackInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const oauthError = searchParams.get("error");
  const [asyncError, setAsyncError] = useState("");

  const displayError =
    oauthError ||
    asyncError ||
    (!token ? "Missing sign-in token from Google." : "");

  useEffect(() => {
    if (oauthError || !token) return;

    let cancelled = false;
    async function finishSignIn() {
      try {
        setToken(token);
        const me = await apiFetch("/api/auth/me");
        if (cancelled) return;
        router.replace(me.user?.role === "admin" ? "/admin" : "/dashboard");
      } catch (err) {
        if (cancelled) return;
        clearToken();
        setAsyncError(err.message || "Could not complete Google sign-in.");
      }
    }

    finishSignIn();
    return () => {
      cancelled = true;
    };
  }, [oauthError, router, token]);

  return (
    <main className="grid min-h-dvh place-items-center bg-[#061331] px-4">
      <Paper
        elevation={0}
        sx={{
          width: "100%",
          maxWidth: 400,
          borderRadius: 4,
          border: "1px solid #E7EAF0",
          backgroundColor: "#FFFFFF",
          p: 4,
          textAlign: "center",
        }}
      >
        {displayError ? (
          <div className="space-y-4">
            <Alert severity="error" sx={{ borderRadius: 2, textAlign: "left" }}>
              {displayError}
            </Alert>
            <Link
              href="/login"
              className="inline-block text-sm font-semibold text-[#1557E8] hover:underline"
            >
              Back to sign in
            </Link>
          </div>
        ) : (
          <div className="space-y-3 py-2">
            <CircularProgress size={26} sx={{ color: "#1557E8" }} />
            <p className="text-sm font-semibold text-[#071A42]">
              Signing you in with Google...
            </p>
          </div>
        )}
      </Paper>
    </main>
  );
}

export default function GoogleCallbackPage() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-dvh place-items-center bg-[#061331]">
          <CircularProgress size={26} sx={{ color: "#FFFFFF" }} />
        </main>
      }
    >
      <GoogleCallbackInner />
    </Suspense>
  );
}
