"use client";

import { useCallback, useEffect, useState } from "react";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Alert from "@mui/material/Alert";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import IconButton from "@mui/material/IconButton";
import Divider from "@mui/material/Divider";
import {
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Eye,
  EyeOff,
  FolderLock,
  FolderOpen,
  History,
  KeyRound,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Unlock,
} from "lucide-react";
import {
  apiFetch,
  clearAllSecurityTokens,
  getAiSecuritySession,
  getFolderUnlockSessions,
} from "@/lib/api";
import { TERMS_INFO } from "@/lib/mngwellData";

function formatEventLabel(eventType) {
  return String(eventType || "security_event")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatCountdown(totalSeconds) {
  const sec = Math.max(0, Math.floor(Number(totalSeconds || 0)));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

const SESSION_DURATION_PRESETS = [
  { seconds: 60, label: "1 minute" },
  { seconds: 120, label: "2 minutes" },
  { seconds: 300, label: "5 minutes" },
  { seconds: 600, label: "10 minutes" },
  { seconds: 900, label: "15 minutes" },
];

export function SecuritySettingsPanel({
  authUser,
  folders,
  securityStatus,
  aiRemainingSeconds = 0,
  onSecurityStatusChange,
  onEndAiSession,
  onToggleFolderProtection,
  onRequestUnlockFolder,
  onLockFolder,
  onExportRecords,
  onBanner,
}) {
  const [logs, setLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);

  const savedDurationSeconds = Number(securityStatus?.aiSessionDurationSeconds || 300);
  const isSavedPreset = SESSION_DURATION_PRESETS.some(
    (p) => p.seconds === savedDurationSeconds
  );
  const [customMode, setCustomMode] = useState(!isSavedPreset);
  const [customMinutesInput, setCustomMinutesInput] = useState(
    String(Math.max(1, Math.round(savedDurationSeconds / 60)))
  );
  const [sessionSaving, setSessionSaving] = useState(false);
  const [sessionError, setSessionError] = useState("");

  // Create / Change password state
  const [createPassword, setCreatePassword] = useState("");
  const [createConfirm, setCreateConfirm] = useState("");
  const [showCreatePw, setShowCreatePw] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState("");
  const [shownRecoveryKey, setShownRecoveryKey] = useState("");
  const [copiedRecovery, setCopiedRecovery] = useState(false);

  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmNewPw, setConfirmNewPw] = useState("");
  const [showChangePw, setShowChangePw] = useState(false);
  const [changeLoading, setChangeLoading] = useState(false);
  const [changeError, setChangeError] = useState("");

  // Regenerate recovery key dialog
  const [regenOpen, setRegenOpen] = useState(false);
  const [regenPw, setRegenPw] = useState("");
  const [regenLoading, setRegenLoading] = useState(false);
  const [regenError, setRegenError] = useState("");

  // Recovery flow state
  const [recoveryMode, setRecoveryMode] = useState("recoveryKey"); // "email" | "recoveryKey"
  const [recoveryEmailSent, setRecoveryEmailSent] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState("");
  const [recoveryKeyInput, setRecoveryKeyInput] = useState("");
  const [recoveryNewPw, setRecoveryNewPw] = useState("");
  const [recoveryConfirmPw, setRecoveryConfirmPw] = useState("");
  const [recoveryLoading, setRecoveryLoading] = useState(false);
  const [recoveryError, setRecoveryError] = useState("");

  const hasPassword = Boolean(securityStatus?.hasSecurityPassword);
  const protectedCount = folders.filter((f) => f.isProtected).length;
  const aiUnlocked = Boolean(getAiSecuritySession()) && aiRemainingSeconds > 0;
  const folderSessions = getFolderUnlockSessions();
  const unlockedProtectedCount = folders.filter(
    (f) => f.isProtected && Boolean(folderSessions[f.id])
  ).length;

  const handleSaveSessionDuration = async (durationSeconds) => {
    if (!authUser || sessionSaving) return;
    setSessionError("");
    setSessionSaving(true);
    try {
      const res = await apiFetch("/api/security/session-settings", {
        method: "PATCH",
        body: JSON.stringify({ durationSeconds }),
      });
      if (res.status) onSecurityStatusChange(res.status);
      const mins = Math.round(res.aiSessionDurationSeconds / 60);
      onBanner?.({
        type: "success",
        text: `AI verification session duration set to ${mins} minute${mins === 1 ? "" : "s"}.`,
      });
      loadLogs();
    } catch (err) {
      setSessionError(err.message || "Could not update session duration.");
    } finally {
      setSessionSaving(false);
    }
  };

  const handleSaveCustomDuration = async (e) => {
    e.preventDefault();
    const mins = Number(customMinutesInput);
    if (!Number.isFinite(mins) || mins < 1 || mins > 60) {
      setSessionError("Custom duration must be between 1 and 60 minutes.");
      return;
    }
    await handleSaveSessionDuration(Math.round(mins * 60));
  };

  const loadLogs = useCallback(async () => {
    if (!authUser) return;
    setLogsLoading(true);
    try {
      const res = await apiFetch("/api/security/logs?limit=25");
      setLogs(res.logs || []);
    } catch {
      // ignore transient error
    } finally {
      setLogsLoading(false);
    }
  }, [authUser]);

  useEffect(() => {
    if (!authUser) return undefined;
    let cancelled = false;
    apiFetch("/api/security/logs?limit=25")
      .then((res) => {
        if (!cancelled) setLogs(res.logs || []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [authUser, securityStatus?.securityPasswordSetAt, protectedCount]);

  const handleCreateSecurityPassword = async (e) => {
    e.preventDefault();
    setCreateError("");
    if (!authUser) {
      setCreateError("Sign in to your MngWell account to configure a Security Password.");
      return;
    }
    if (createPassword.length < 8) {
      setCreateError("Security password must be at least 8 characters long.");
      return;
    }
    if (createPassword !== createConfirm) {
      setCreateError("Security password and confirmation do not match.");
      return;
    }
    setCreateLoading(true);
    try {
      const res = await apiFetch("/api/security/password", {
        method: "POST",
        body: JSON.stringify({
          password: createPassword,
          confirmPassword: createConfirm,
        }),
      });
      setCreatePassword("");
      setCreateConfirm("");
      if (res.recoveryKey) setShownRecoveryKey(res.recoveryKey);
      if (res.status) onSecurityStatusChange(res.status);
      onBanner?.({
        type: "success",
        text: "Security Password created. Save your backup recovery key in a safe place.",
      });
      loadLogs();
    } catch (err) {
      setCreateError(err.message || "Could not create security password.");
    } finally {
      setCreateLoading(false);
    }
  };

  const handleChangeSecurityPassword = async (e) => {
    e.preventDefault();
    setChangeError("");
    if (newPw.length < 8) {
      setChangeError("New security password must be at least 8 characters long.");
      return;
    }
    if (newPw !== confirmNewPw) {
      setChangeError("New security password and confirmation do not match.");
      return;
    }
    setChangeLoading(true);
    try {
      const res = await apiFetch("/api/security/password", {
        method: "PATCH",
        body: JSON.stringify({
          currentPassword: currentPw,
          newPassword: newPw,
          confirmPassword: confirmNewPw,
        }),
      });
      setCurrentPw("");
      setNewPw("");
      setConfirmNewPw("");
      clearAllSecurityTokens();
      if (res.status) onSecurityStatusChange(res.status);
      onBanner?.({
        type: "success",
        text: "Security password updated. Previous unlock sessions were revoked.",
      });
      loadLogs();
    } catch (err) {
      setChangeError(err.message || "Could not update security password.");
    } finally {
      setChangeLoading(false);
    }
  };

  const handleRequestEmailRecovery = async () => {
    setRecoveryError("");
    setRecoveryLoading(true);
    try {
      await apiFetch("/api/security/recovery/request", { method: "POST" });
      setRecoveryEmailSent(true);
      onBanner?.({
        type: "info",
        text: `A 6-digit recovery code was sent to ${authUser?.email}.`,
      });
      loadLogs();
    } catch (err) {
      setRecoveryError(err.message || "Could not send recovery email.");
    } finally {
      setRecoveryLoading(false);
    }
  };

  const handleConfirmRecovery = async (e) => {
    e.preventDefault();
    setRecoveryError("");
    if (recoveryNewPw.length < 8) {
      setRecoveryError("New security password must be at least 8 characters long.");
      return;
    }
    if (recoveryNewPw !== recoveryConfirmPw) {
      setRecoveryError("New security password and confirmation do not match.");
      return;
    }
    setRecoveryLoading(true);
    try {
      const res = await apiFetch("/api/security/recovery/confirm", {
        method: "POST",
        body: JSON.stringify({
          method: recoveryMode,
          code: recoveryMode === "email" ? recoveryCode.trim() : undefined,
          recoveryKey:
            recoveryMode === "recoveryKey" ? recoveryKeyInput.trim() : undefined,
          newPassword: recoveryNewPw,
          confirmPassword: recoveryConfirmPw,
        }),
      });
      clearAllSecurityTokens();
      setRecoveryCode("");
      setRecoveryKeyInput("");
      setRecoveryNewPw("");
      setRecoveryConfirmPw("");
      setRecoveryEmailSent(false);
      if (res.newRecoveryKey) setShownRecoveryKey(res.newRecoveryKey);
      if (res.status) onSecurityStatusChange(res.status);
      onBanner?.({
        type: "success",
        text: "Security password reset successfully.",
      });
      loadLogs();
    } catch (err) {
      setRecoveryError(err.message || "Security password recovery failed.");
    } finally {
      setRecoveryLoading(false);
    }
  };

  const handleRegenerateRecoveryKey = async (e) => {
    e.preventDefault();
    setRegenError("");
    setRegenLoading(true);
    try {
      const res = await apiFetch("/api/security/recovery-key/regenerate", {
        method: "POST",
        body: JSON.stringify({ password: regenPw }),
      });
      setRegenPw("");
      setRegenOpen(false);
      setShownRecoveryKey(res.recoveryKey);
      onBanner?.({
        type: "success",
        text: "New backup recovery key generated. Save it securely.",
      });
      loadLogs();
    } catch (err) {
      setRegenError(err.message || "Could not regenerate recovery key.");
    } finally {
      setRegenLoading(false);
    }
  };

  const handleLockAll = async () => {
    if (!authUser) return;
    try {
      const res = await apiFetch("/api/security/lock-all", { method: "POST" });
      clearAllSecurityTokens();
      if (res.status) onSecurityStatusChange(res.status);
      onBanner?.({
        type: "info",
        text: "All AI document access and folder unlock sessions have been locked.",
      });
      loadLogs();
    } catch (err) {
      onBanner?.({ type: "error", text: err.message });
    }
  };

  const copyRecoveryKey = async () => {
    if (!shownRecoveryKey) return;
    try {
      await navigator.clipboard.writeText(shownRecoveryKey);
      setCopiedRecovery(true);
      window.setTimeout(() => setCopiedRecovery(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7EAF0] pb-5">
        <div>
          <h1 className="text-2xl font-bold text-[#071A42]">
            Security &amp; Privacy Settings
          </h1>
          <p className="text-sm text-[#747B89]">
            Manage your separate MngWell Security Password, folder locks, recovery options, and access logs.
          </p>
        </div>
        {authUser && (aiUnlocked || unlockedProtectedCount > 0) && (
          <Button
            variant="outlined"
            color="warning"
            size="small"
            startIcon={<Lock className="h-4 w-4" />}
            onClick={handleLockAll}
            sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
          >
            Lock all active sessions
          </Button>
        )}
      </div>

      {!authUser && (
        <Alert severity="info" sx={{ borderRadius: 2.5 }}>
          Sign in to your MngWell account to set up a Security Password, protect folders, and view security audit logs.
        </Alert>
      )}

      {/* One-time Recovery Key Display */}
      {shownRecoveryKey && (
        <Alert
          severity="warning"
          icon={<KeyRound className="h-5 w-5" />}
          onClose={() => setShownRecoveryKey("")}
          sx={{ borderRadius: 3, border: "1px solid #FDE68A" }}
        >
          <p className="font-bold text-[#071A42]">
            Save your Backup Recovery Key (shown once)
          </p>
          <p className="mt-1 text-xs text-[#536078]">
            Store this key somewhere safe. It is hashed with Argon2id on our servers and cannot be viewed again after you close this notice.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <code className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 font-mono text-sm font-bold tracking-wider text-[#071A42]">
              {shownRecoveryKey}
            </code>
            <Button
              size="small"
              variant="outlined"
              startIcon={copiedRecovery ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              onClick={copyRecoveryKey}
              sx={{ textTransform: "none", fontWeight: 600, backgroundColor: "#FFFFFF" }}
            >
              {copiedRecovery ? "Copied" : "Copy key"}
            </Button>
          </div>
        </Alert>
      )}

      {/* 1. Security Status & Protected Folder Overview */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Paper
          elevation={0}
          sx={{ border: "1px solid #E7EAF0", borderRadius: 3, p: 2.5, backgroundColor: "#FFFFFF" }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#747B89]">Security Password</span>
            {hasPassword ? (
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
            ) : (
              <ShieldAlert className="h-4 w-4 text-amber-600" />
            )}
          </div>
          <p className="mt-2 text-lg font-bold text-[#071A42]">
            {hasPassword ? "Active" : "Not set"}
          </p>
          <p className="mt-1 text-xs text-[#747B89]">
            {hasPassword
              ? `Argon2id protected · Separate from login`
              : "Required before AI document Q&A & folder locks"}
          </p>
        </Paper>

        <Paper
          elevation={0}
          sx={{ border: "1px solid #E7EAF0", borderRadius: 3, p: 2.5, backgroundColor: "#FFFFFF" }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#747B89]">Protected Folders</span>
            <FolderLock className="h-4 w-4 text-[#1557E8]" />
          </div>
          <p className="mt-2 text-lg font-bold text-[#071A42] tabular-nums">
            {protectedCount} / {folders.length}
          </p>
          <p className="mt-1 text-xs text-[#747B89]">
            {unlockedProtectedCount > 0
              ? `${unlockedProtectedCount} currently unlocked`
              : "All protected folders locked"}
          </p>
        </Paper>

        <Paper
          elevation={0}
          sx={{ border: "1px solid #E7EAF0", borderRadius: 3, p: 2.5, backgroundColor: "#FFFFFF" }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#747B89]">AI Document Gate</span>
            {aiUnlocked ? (
              <Unlock className="h-4 w-4 text-emerald-600" />
            ) : (
              <Lock className="h-4 w-4 text-[#1557E8]" />
            )}
          </div>
          <p className="mt-2 text-lg font-bold text-[#071A42]">
            {aiUnlocked ? `Active (${formatCountdown(aiRemainingSeconds)})` : "Locked"}
          </p>
          <p className="mt-1 text-xs text-[#747B89]">
            {aiUnlocked
              ? "Authorized document queries active"
              : `Session length: ${Math.round(savedDurationSeconds / 60)} min`}
          </p>
        </Paper>

        <Paper
          elevation={0}
          sx={{ border: "1px solid #E7EAF0", borderRadius: 3, p: 2.5, backgroundColor: "#FFFFFF" }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#747B89]">Brute-Force Shield</span>
            <ShieldCheck className="h-4 w-4 text-[#1557E8]" />
          </div>
          <p className="mt-2 text-lg font-bold text-[#071A42]">
            {securityStatus?.isLockedOut ? "Temporarily Locked" : "Protected"}
          </p>
          <p className="mt-1 text-xs text-[#747B89]">
            {securityStatus?.isLockedOut
              ? `Retry in ${Math.ceil((securityStatus.lockoutRemainingSeconds || 60) / 60)} min`
              : `${securityStatus?.failedAttempts || 0} / ${securityStatus?.maxFailedAttempts || 5} failed attempts`}
          </p>
        </Paper>
      </div>

      {/* AI Verification Session Duration Configuration */}
      <Paper
        elevation={0}
        sx={{ border: "1px solid #E7EAF0", borderRadius: 3, p: 3, backgroundColor: "#FFFFFF" }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#1557E8]" />
              <h2 className="text-base font-bold text-[#071A42]">
                AI Document Verification Session Duration
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#747B89]">
              Choose how long your verified AI session stays active after entering your Security Password. Sessions expire strictly on the backend and do not auto-extend on new messages.
            </p>
          </div>
          <Chip
            size="small"
            label={`Current: ${Math.round(savedDurationSeconds / 60)} min`}
            sx={{ backgroundColor: "#EEF3FF", color: "#1557E8", fontWeight: 600 }}
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {SESSION_DURATION_PRESETS.map((preset) => {
            const selected = !customMode && savedDurationSeconds === preset.seconds;
            return (
              <Button
                key={preset.seconds}
                type="button"
                size="small"
                variant={selected ? "contained" : "outlined"}
                disableElevation
                disabled={!authUser || sessionSaving}
                onClick={() => {
                  setCustomMode(false);
                  setCustomMinutesInput(String(preset.seconds / 60));
                  handleSaveSessionDuration(preset.seconds);
                }}
                sx={{
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 600,
                  ...(selected
                    ? { backgroundColor: "#1557E8" }
                    : { borderColor: "#DCE2EC", color: "#071A42" }),
                }}
              >
                {preset.label}
              </Button>
            );
          })}
          <Button
            type="button"
            size="small"
            variant={customMode || !isSavedPreset ? "contained" : "outlined"}
            disableElevation
            disabled={!authUser || sessionSaving}
            onClick={() => setCustomMode(true)}
            sx={{
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 600,
              ...(customMode || !isSavedPreset
                ? { backgroundColor: "#071A42" }
                : { borderColor: "#DCE2EC", color: "#071A42" }),
            }}
          >
            Custom duration
          </Button>
        </div>

        {(customMode || !isSavedPreset) && (
          <form onSubmit={handleSaveCustomDuration} className="mt-3 flex flex-wrap items-center gap-2.5">
            <TextField
              label="Custom duration (minutes)"
              type="number"
              size="small"
              value={customMinutesInput}
              onChange={(e) => setCustomMinutesInput(e.target.value)}
              slotProps={{ htmlInput: { min: 1, max: 60, step: 1 } }}
              sx={{ width: 210 }}
              disabled={!authUser || sessionSaving}
            />
            <Button
              type="submit"
              variant="contained"
              size="small"
              disableElevation
              disabled={!authUser || sessionSaving}
              sx={{ backgroundColor: "#1557E8", textTransform: "none", fontWeight: 600, height: 40, borderRadius: 2 }}
            >
              {sessionSaving ? "Saving..." : "Save Custom Duration"}
            </Button>
          </form>
        )}

        {sessionError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {sessionError}
          </Alert>
        )}

        {authUser && aiUnlocked && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs">
            <span className="font-medium text-emerald-900">
              Verified AI session active · <strong>{formatCountdown(aiRemainingSeconds)}</strong> remaining
            </span>
            <Button
              size="small"
              variant="outlined"
              color="warning"
              startIcon={<Lock className="h-3.5 w-3.5" />}
              onClick={onEndAiSession}
              sx={{ textTransform: "none", fontWeight: 600, backgroundColor: "#FFFFFF" }}
            >
              End Session Now
            </Button>
          </div>
        )}
      </Paper>

      {/* 2. Create / Change Security Password + 3. Secure Password Recovery */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
        <Paper
          elevation={0}
          sx={{
            height: "100%",
            display: "flex",
            flexDirection: "column",
            border: "1px solid #E7EAF0",
            borderRadius: 3,
            p: { xs: 2.5, sm: 3.5 },
            backgroundColor: "#FFFFFF",
          }}
        >
          <div className="flex items-start justify-between gap-3 border-b border-[#F1F4F9] pb-4">
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#071A42]">
                {hasPassword ? "Change Security Password" : "Create Security Password"}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#747B89]">
                Must be at least 8 characters and separate from your regular login password.
              </p>
            </div>
            <Chip
              size="small"
              label="Argon2id"
              sx={{
                shrink: 0,
                backgroundColor: "#EEF3FF",
                color: "#1557E8",
                fontWeight: 600,
                fontSize: "0.7rem",
              }}
            />
          </div>

          {!hasPassword ? (
            <form
              onSubmit={handleCreateSecurityPassword}
              autoComplete="off"
              className="mt-5 flex flex-1 flex-col gap-4"
            >
              <TextField
                label="Create Security Password"
                name="mngwell-create-security-password"
                type={showCreatePw ? "text" : "password"}
                size="small"
                fullWidth
                required
                disabled={!authUser || createLoading}
                value={createPassword}
                onChange={(e) => setCreatePassword(e.target.value)}
                slotProps={{
                  htmlInput: { autoComplete: "new-password" },
                  input: {
                    endAdornment: (
                      <IconButton
                        size="small"
                        onClick={() => setShowCreatePw((v) => !v)}
                        aria-label="Toggle password visibility"
                      >
                        {showCreatePw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </IconButton>
                    ),
                  },
                }}
              />
              <TextField
                label="Confirm Security Password"
                name="mngwell-confirm-security-password"
                type={showCreatePw ? "text" : "password"}
                size="small"
                fullWidth
                required
                disabled={!authUser || createLoading}
                value={createConfirm}
                onChange={(e) => setCreateConfirm(e.target.value)}
                slotProps={{
                  htmlInput: { autoComplete: "new-password" },
                }}
              />
              {createError && <Alert severity="error">{createError}</Alert>}
              <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
                <Button
                  type="submit"
                  variant="contained"
                  disableElevation
                  disabled={!authUser || createLoading}
                  startIcon={<ShieldCheck className="h-4 w-4" />}
                  sx={{
                    height: 40,
                    px: 2.5,
                    backgroundColor: "#1557E8",
                    textTransform: "none",
                    fontWeight: 600,
                    borderRadius: 2,
                  }}
                >
                  {createLoading ? "Creating..." : "Create Security Password"}
                </Button>
              </div>
            </form>
          ) : (
            <form
              onSubmit={handleChangeSecurityPassword}
              autoComplete="off"
              className="mt-5 flex flex-1 flex-col gap-4"
            >
              <TextField
                label="Current Security Password"
                name="mngwell-current-security-password"
                type={showChangePw ? "text" : "password"}
                size="small"
                fullWidth
                required
                disabled={changeLoading}
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                slotProps={{
                  htmlInput: { autoComplete: "off" },
                  input: {
                    endAdornment: (
                      <IconButton
                        size="small"
                        onClick={() => setShowChangePw((v) => !v)}
                        aria-label="Toggle password visibility"
                      >
                        {showChangePw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </IconButton>
                    ),
                  },
                }}
              />
              <TextField
                label="New Security Password"
                name="mngwell-new-security-password"
                type={showChangePw ? "text" : "password"}
                size="small"
                fullWidth
                required
                disabled={changeLoading}
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                slotProps={{
                  htmlInput: { autoComplete: "new-password" },
                }}
              />
              <TextField
                label="Confirm New Security Password"
                name="mngwell-confirm-new-security-password"
                type={showChangePw ? "text" : "password"}
                size="small"
                fullWidth
                required
                disabled={changeLoading}
                value={confirmNewPw}
                onChange={(e) => setConfirmNewPw(e.target.value)}
                slotProps={{
                  htmlInput: { autoComplete: "new-password" },
                }}
              />
              {changeError && <Alert severity="error">{changeError}</Alert>}
              <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
                <Button
                  type="submit"
                  variant="contained"
                  disableElevation
                  disabled={changeLoading}
                  sx={{
                    height: 40,
                    px: 2.5,
                    backgroundColor: "#1557E8",
                    textTransform: "none",
                    fontWeight: 600,
                    borderRadius: 2,
                  }}
                >
                  {changeLoading ? "Updating..." : "Change Security Password"}
                </Button>
                <Button
                  type="button"
                  variant="outlined"
                  startIcon={<KeyRound className="h-4 w-4" />}
                  onClick={() => {
                    setRegenPw("");
                    setRegenError("");
                    setRegenOpen(true);
                  }}
                  sx={{
                    height: 40,
                    px: 2,
                    borderColor: "#DCE2EC",
                    color: "#071A42",
                    textTransform: "none",
                    fontWeight: 600,
                    borderRadius: 2,
                  }}
                >
                  Regenerate Recovery Key
                </Button>
              </div>
            </form>
          )}
        </Paper>

        {/* Secure Password Recovery */}
        <Paper
          elevation={0}
          sx={{
            height: "100%",
            display: "flex",
            flexDirection: "column",
            border: "1px solid #E7EAF0",
            borderRadius: 3,
            p: { xs: 2.5, sm: 3.5 },
            backgroundColor: "#FFFFFF",
          }}
        >
          <div className="border-b border-[#F1F4F9] pb-4">
            <h2 className="text-base font-bold text-[#071A42]">
              Secure Password Recovery
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#747B89]">
              Forgot your security password? Reset it securely using your Backup Recovery Key or an email verification code.
            </p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Chip
              clickable
              label="Backup Recovery Key"
              onClick={() => {
                setRecoveryMode("recoveryKey");
                setRecoveryError("");
              }}
              sx={{
                fontWeight: 600,
                backgroundColor: recoveryMode === "recoveryKey" ? "#1557E8" : "#F8F9FC",
                color: recoveryMode === "recoveryKey" ? "#FFFFFF" : "#071A42",
                border: "1px solid",
                borderColor: recoveryMode === "recoveryKey" ? "#1557E8" : "#E7EAF0",
              }}
            />
            <Chip
              clickable
              label="Email Verification Code"
              onClick={() => {
                setRecoveryMode("email");
                setRecoveryError("");
              }}
              sx={{
                fontWeight: 600,
                backgroundColor: recoveryMode === "email" ? "#1557E8" : "#F8F9FC",
                color: recoveryMode === "email" ? "#FFFFFF" : "#071A42",
                border: "1px solid",
                borderColor: recoveryMode === "email" ? "#1557E8" : "#E7EAF0",
              }}
            />
          </div>

          {!hasPassword ? (
            <p className="mt-5 rounded-xl border border-dashed border-[#D6E0F5] bg-[#F8F9FC] p-4 text-xs text-[#747B89]">
              Recovery becomes available once you create a Security Password.
            </p>
          ) : (
            <form
              onSubmit={handleConfirmRecovery}
              autoComplete="off"
              className="mt-5 flex flex-1 flex-col gap-4"
            >
              {recoveryMode === "email" ? (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#E7EAF0] bg-[#F8F9FC] px-3.5 py-2.5 text-xs">
                    <span className="text-[#536078]">
                      Send 6-digit code to <strong>{authUser?.email}</strong>
                    </span>
                    <Button
                      type="button"
                      size="small"
                      variant="outlined"
                      disabled={recoveryLoading}
                      onClick={handleRequestEmailRecovery}
                      sx={{ textTransform: "none", fontWeight: 600, backgroundColor: "#FFFFFF" }}
                    >
                      {recoveryEmailSent ? "Resend code" : "Send recovery code"}
                    </Button>
                  </div>
                  <TextField
                    label="6-digit recovery code"
                    name="mngwell-recovery-otp"
                    size="small"
                    fullWidth
                    required
                    value={recoveryCode}
                    onChange={(e) => setRecoveryCode(e.target.value)}
                    slotProps={{
                      htmlInput: { autoComplete: "one-time-code" },
                    }}
                  />
                </div>
              ) : (
                <TextField
                  label="Backup Recovery Key (e.g. MW-XXXX-XXXX-XXXX-XXXX)"
                  name="mngwell-backup-recovery-key"
                  placeholder="MW-XXXX-XXXX-XXXX-XXXX"
                  size="small"
                  fullWidth
                  required
                  value={recoveryKeyInput}
                  onChange={(e) => setRecoveryKeyInput(e.target.value)}
                  slotProps={{
                    htmlInput: {
                      autoComplete: "off",
                      "data-lpignore": "true",
                      "data-form-type": "other",
                    },
                  }}
                />
              )}
              <TextField
                label="New Security Password"
                name="mngwell-recovery-new-password"
                type="password"
                size="small"
                fullWidth
                required
                value={recoveryNewPw}
                onChange={(e) => setRecoveryNewPw(e.target.value)}
                slotProps={{
                  htmlInput: { autoComplete: "new-password" },
                }}
              />
              <TextField
                label="Confirm New Security Password"
                name="mngwell-recovery-confirm-password"
                type="password"
                size="small"
                fullWidth
                required
                value={recoveryConfirmPw}
                onChange={(e) => setRecoveryConfirmPw(e.target.value)}
                slotProps={{
                  htmlInput: { autoComplete: "new-password" },
                }}
              />
              {recoveryError && <Alert severity="error">{recoveryError}</Alert>}
              <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
                <Button
                  type="submit"
                  variant="contained"
                  disableElevation
                  disabled={recoveryLoading}
                  sx={{
                    height: 40,
                    px: 2.5,
                    backgroundColor: "#071A42",
                    textTransform: "none",
                    fontWeight: 600,
                    borderRadius: 2,
                    "&:hover": { backgroundColor: "#102A63" },
                  }}
                >
                  {recoveryLoading ? "Recovering..." : "Reset Security Password"}
                </Button>
              </div>
            </form>
          )}
        </Paper>
      </div>

      {/* 4. Folder Protection Management */}
      <Paper
        elevation={0}
        sx={{ border: "1px solid #E7EAF0", borderRadius: 3, p: 3, backgroundColor: "#FFFFFF" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#071A42]">
              Folder Protection Management
            </h2>
            <p className="mt-1 text-xs text-[#747B89]">
              Require your MngWell Security Password before opening or accessing documents inside sensitive folders.
            </p>
          </div>
          <Chip
            size="small"
            icon={<FolderLock className="h-3.5 w-3.5" />}
            label={`${protectedCount} protected`}
            sx={{ backgroundColor: "#EEF3FF", color: "#1557E8", fontWeight: 600 }}
          />
        </div>

        <Divider sx={{ my: 2 }} />

        {folders.length === 0 ? (
          <p className="py-4 text-sm text-[#747B89]">
            No folders created yet. Create a folder in Documents &amp; Folders to manage its protection here.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {folders.map((folder) => {
              const isProtected = Boolean(folder.isProtected);
              const isUnlocked = !isProtected || Boolean(folderSessions[folder.id]);
              return (
                <div
                  key={folder.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E7EAF0] bg-[#FBFCFE] px-4 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        isProtected
                          ? isUnlocked
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                          : "bg-[#EEF3FF] text-[#1557E8]"
                      }`}
                    >
                      {isProtected ? (
                        isUnlocked ? (
                          <Unlock className="h-5 w-5" />
                        ) : (
                          <Lock className="h-5 w-5" />
                        )
                      ) : (
                        <FolderOpen className="h-5 w-5" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-bold text-[#071A42]">
                          {folder.name}
                        </p>
                        {isProtected ? (
                          <Chip
                            size="small"
                            label={isUnlocked ? "Protected · Unlocked" : "Protected · Locked"}
                            sx={{
                              height: 22,
                              fontSize: "0.7rem",
                              fontWeight: 600,
                              backgroundColor: isUnlocked ? "#ECFDF3" : "#FEF3C7",
                              color: isUnlocked ? "#027A48" : "#92400E",
                            }}
                          />
                        ) : (
                          <Chip
                            size="small"
                            label="Standard"
                            sx={{
                              height: 22,
                              fontSize: "0.7rem",
                              backgroundColor: "#F1F5F9",
                              color: "#475569",
                            }}
                          />
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[#747B89]">
                        {folder.scope === "family" ? "Family folder" : "Personal folder"}
                        {typeof folder.fileCount === "number" ? ` · ${folder.fileCount} files` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {isProtected && (
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={isUnlocked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                        onClick={() =>
                          isUnlocked
                            ? onLockFolder?.(folder.id)
                            : onRequestUnlockFolder?.(folder)
                        }
                        sx={{ textTransform: "none", fontWeight: 600 }}
                      >
                        {isUnlocked ? "Lock now" : "Unlock"}
                      </Button>
                    )}
                    <Button
                      size="small"
                      variant={isProtected ? "outlined" : "contained"}
                      disableElevation
                      color={isProtected ? "error" : "primary"}
                      disabled={!authUser}
                      startIcon={isProtected ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                      onClick={() => onToggleFolderProtection?.(folder, !isProtected)}
                      sx={{
                        textTransform: "none",
                        fontWeight: 600,
                        ...(isProtected ? {} : { backgroundColor: "#1557E8" }),
                      }}
                    >
                      {isProtected ? "Disable Protection" : "Enable Protection"}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Paper>

      {/* 5. Security & Access Logs + 6. Data Controls */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Paper
          elevation={0}
          className="lg:col-span-2"
          sx={{ border: "1px solid #E7EAF0", borderRadius: 3, p: 3, backgroundColor: "#FFFFFF" }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-[#1557E8]" />
              <h2 className="text-base font-bold text-[#071A42]">
                Security &amp; Access Logs
              </h2>
            </div>
            <Button
              size="small"
              startIcon={<RefreshCw className="h-3.5 w-3.5" />}
              onClick={loadLogs}
              disabled={logsLoading || !authUser}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              Refresh
            </Button>
          </div>
          <div className="mt-4 flex max-h-72 flex-col gap-2.5 overflow-y-auto pr-1">
            {logs.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#747B89]">
                No security or access events recorded yet.
              </p>
            ) : (
              logs.map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-[#E7EAF0] bg-[#FBFCFE] px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[#071A42]">
                        {formatEventLabel(entry.eventType)}
                      </span>
                      <Chip
                        size="small"
                        label={entry.status}
                        sx={{
                          height: 20,
                          fontSize: "0.65rem",
                          fontWeight: 600,
                          backgroundColor:
                            entry.status === "success"
                              ? "#ECFDF3"
                              : entry.status === "blocked"
                              ? "#FEF3C7"
                              : "#FEF3F2",
                          color:
                            entry.status === "success"
                              ? "#027A48"
                              : entry.status === "blocked"
                              ? "#92400E"
                              : "#B42318",
                        }}
                      />
                    </div>
                    {entry.details && (
                      <p className="mt-1 text-[#536078]">{entry.details}</p>
                    )}
                  </div>
                  <span className="shrink-0 text-[11px] text-[#747B89] tabular-nums">
                    {new Date(entry.createdAt).toLocaleString("en-IN", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </span>
                </div>
              ))
            )}
          </div>
        </Paper>

        <Paper
          elevation={0}
          sx={{ border: "1px solid #E7EAF0", borderRadius: 3, p: 3, backgroundColor: "#FFFFFF" }}
        >
          <h2 className="text-base font-bold text-[#071A42]">
            Data &amp; Privacy Controls
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#747B89]">
            Documents in locked protected folders stay excluded from exports and AI access until unlocked. Terms {TERMS_INFO.version} ({TERMS_INFO.effectiveDate}).
          </p>
          <div className="mt-5 flex flex-col gap-2.5">
            <Button
              fullWidth
              variant="outlined"
              startIcon={<Download className="h-4 w-4" />}
              onClick={onExportRecords}
              sx={{
                textTransform: "none",
                fontWeight: 600,
                borderColor: "#E7EAF0",
                color: "#071A42",
              }}
            >
              Export Accessible Records (JSON)
            </Button>
          </div>
        </Paper>
      </div>

      {/* Regenerate Recovery Key Dialog */}
      <Dialog
        disableScrollLock
        open={regenOpen}
        onClose={() => !regenLoading && setRegenOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700, color: "#071A42" }}>
          Regenerate Backup Recovery Key
        </DialogTitle>
        <form onSubmit={handleRegenerateRecoveryKey}>
          <DialogContent sx={{ display: "grid", gap: 2 }}>
            <p className="text-xs text-[#747B89]">
              Verify your current Security Password to generate a new recovery key. Your previous recovery key will stop working immediately.
            </p>
            <TextField
              autoFocus
              label="Current Security Password"
              type="password"
              size="small"
              fullWidth
              required
              value={regenPw}
              onChange={(e) => setRegenPw(e.target.value)}
            />
            {regenError && <Alert severity="error">{regenError}</Alert>}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button
              type="button"
              onClick={() => setRegenOpen(false)}
              disabled={regenLoading}
              sx={{ textTransform: "none" }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disableElevation
              disabled={regenLoading || !regenPw}
              sx={{ backgroundColor: "#1557E8", textTransform: "none", fontWeight: 600 }}
            >
              {regenLoading ? "Generating..." : "Generate Key"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </div>
  );
}
