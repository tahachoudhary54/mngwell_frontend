"use client";

import { useCallback, useEffect, useState } from "react";
import Pagination from "@mui/material/Pagination";
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  LogOut,
  MessageSquare,
  QrCode,
  RefreshCw,
  Send,
  Smartphone,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

const STATUS_META = {
  connected: {
    label: "Connected",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  qr_ready: {
    label: "QR Required",
    badge: "bg-[#EEF3FF] text-[#1557E8] border-[#C9D9FF]",
  },
  connecting: {
    label: "Connecting",
    badge: "bg-amber-50 text-amber-700 border-amber-200",
  },
  logged_out: {
    label: "Disconnected",
    badge: "bg-red-50 text-red-700 border-red-200",
  },
  disconnected: {
    label: "Disconnected",
    badge: "bg-slate-100 text-slate-700 border-slate-200",
  },
  disabled: {
    label: "Disconnected",
    badge: "bg-slate-100 text-slate-600 border-slate-200",
  },
  error: {
    label: "Disconnected",
    badge: "bg-red-50 text-red-700 border-red-200",
  },
};

function formatDateTime(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function WhatsAppConnectionPanel({ onNotice, onError, onAuthError }) {
  const [status, setStatus] = useState(null);
  const [qrState, setQrState] = useState(null);
  const [logs, setLogs] = useState([]);
  const [logsPage, setLogsPage] = useState(1);
  const [logsTotalPages, setLogsTotalPages] = useState(1);
  const [logsTotal, setLogsTotal] = useState(0);
  const [upcomingReminders, setUpcomingReminders] = useState([]);
  const [remindersPage, setRemindersPage] = useState(1);
  const [reminderPolicy, setReminderPolicy] = useState({
    autoRemindersEnabled: false,
    allowlist: [],
  });
  const [loading, setLoading] = useState(true);
  const [actionBusy, setActionBusy] = useState(false);
  const [runningSweep, setRunningSweep] = useState(false);

  const [testPhone, setTestPhone] = useState("");
  const [testMessage, setTestMessage] = useState("");
  const [sendingTest, setSendingTest] = useState(false);
  const [testResult, setTestResult] = useState(null);

  const fetchWhatsAppState = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const [statusData, qrData, logsData, remindersData] = await Promise.all([
        apiFetch("/api/admin/whatsapp/status"),
        apiFetch("/api/admin/whatsapp/qr").catch(() => null),
        apiFetch(`/api/admin/whatsapp/logs?page=${logsPage}&limit=5`).catch(() => ({
          logs: [],
          totalPages: 1,
          total: 0,
        })),
        apiFetch("/api/admin/whatsapp/reminders").catch(() => ({
          upcomingReminders: [],
          autoRemindersEnabled: false,
          allowlist: [],
        })),
      ]);
      setStatus(statusData);
      if (qrData) setQrState(qrData);
      setLogs(logsData?.logs || []);
      setLogsTotalPages(logsData?.totalPages || 1);
      setLogsTotal(logsData?.total || 0);
      setUpcomingReminders(remindersData?.upcomingReminders || []);
      setReminderPolicy({
        autoRemindersEnabled: Boolean(remindersData?.autoRemindersEnabled),
        allowlist: remindersData?.allowlist || [],
      });
    } catch (err) {
      if (/Authentication|required|session|permission|Admin/i.test(err.message)) {
        onAuthError?.(err.message);
      }
      if (!silent) onError?.(err.message);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [logsPage, onError, onAuthError]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchWhatsAppState();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [fetchWhatsAppState]);

  // Poll while waiting for QR scan or connecting
  useEffect(() => {
    if (!status) return undefined;
    if (status.status !== "connecting" && status.status !== "qr_ready") {
      return undefined;
    }
    const interval = window.setInterval(() => {
      fetchWhatsAppState({ silent: true });
    }, 2500);
    return () => window.clearInterval(interval);
  }, [status, fetchWhatsAppState]);

  async function handleReconnect(resetSession = false) {
    setActionBusy(true);
    try {
      const next = await apiFetch("/api/admin/whatsapp/reconnect", {
        method: "POST",
        body: JSON.stringify({ resetSession }),
      });
      setStatus(next);
      const qrData = await apiFetch("/api/admin/whatsapp/qr").catch(() => null);
      if (qrData) setQrState(qrData);
      onNotice?.(
        resetSession
          ? "WhatsApp session reset. Scan the new QR code."
          : "Reconnecting WhatsApp session…"
      );
    } catch (err) {
      onError?.(err.message);
    } finally {
      setActionBusy(false);
    }
  }

  async function handleDisconnect() {
    if (!confirm("Disconnect and log out the linked WhatsApp device?")) return;
    setActionBusy(true);
    try {
      const next = await apiFetch("/api/admin/whatsapp/disconnect", {
        method: "POST",
        body: JSON.stringify({ logout: true }),
      });
      setStatus(next);
      setQrState(null);
      onNotice?.("WhatsApp disconnected and session cleared.");
    } catch (err) {
      onError?.(err.message);
    } finally {
      setActionBusy(false);
    }
  }

  async function handleSendTest(e) {
    e.preventDefault();
    if (!testPhone.trim()) return;
    setSendingTest(true);
    setTestResult(null);
    try {
      const res = await apiFetch("/api/admin/whatsapp/test", {
        method: "POST",
        body: JSON.stringify({
          phone: testPhone.trim(),
          message: testMessage.trim() || undefined,
        }),
      });
      setTestResult({
        status: "sent",
        recipient: res.recipient,
        messageId: res.messageId,
        sentAt: new Date().toISOString(),
      });
      onNotice?.(`Test WhatsApp message sent to ${res.recipient}.`);
      setTestMessage("");
      fetchWhatsAppState({ silent: true });
    } catch (err) {
      setTestResult({
        status: "failed",
        error: err.message || "Failed to send test WhatsApp message.",
      });
      onError?.(err.message);
    } finally {
      setSendingTest(false);
    }
  }

  async function handleRunSweep() {
    setRunningSweep(true);
    try {
      await apiFetch("/api/admin/whatsapp/run-reminders", { method: "POST" });
      onNotice?.("Reminder sweep completed.");
      fetchWhatsAppState({ silent: true });
    } catch (err) {
      onError?.(err.message);
    } finally {
      setRunningSweep(false);
    }
  }

  const currentStatus = status?.status || "disconnected";
  const meta = STATUS_META[currentStatus] || STATUS_META.disconnected;
  const qrDataUrl = qrState?.qrDataUrl || null;
  const remindersPerPage = 5;
  const remindersTotalPages = Math.max(
    1,
    Math.ceil(upcomingReminders.length / remindersPerPage)
  );
  const safeRemindersPage = Math.min(remindersPage, remindersTotalPages);
  const pagedReminders = upcomingReminders.slice(
    (safeRemindersPage - 1) * remindersPerPage,
    safeRemindersPage * remindersPerPage
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        {/* Left: Connection & QR Code */}
        <section className="overflow-hidden rounded-2xl border border-[#E3E8F0] bg-white shadow-[0_4px_18px_rgba(7,26,66,.035)]">
          <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EDF0F5] px-5 py-4 sm:px-6">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="font-bold text-[#071A42]">WhatsApp Connection</h2>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badge}`}
                >
                  {meta.label}
                </span>
              </div>
              <p className="mt-1 text-sm text-[#747B89]">
                Link your personal WhatsApp account via Baileys to deliver automated document and renewal reminders.
              </p>
            </div>
            <button
              type="button"
              disabled={loading || actionBusy}
              onClick={() => fetchWhatsAppState()}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[#DDE3EC] bg-white px-3 text-xs font-semibold text-[#263249] transition hover:bg-[#F6F8FC] disabled:opacity-50"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </header>

          <div className="p-5 sm:p-6">
            {loading && !status ? (
              <div className="flex items-center justify-center gap-2 py-12 text-sm text-[#747B89]">
                <Loader2 size={18} className="animate-spin text-[#1557E8]" />
                Checking WhatsApp connection…
              </div>
            ) : (
              <div className="space-y-5">
                {status?.lastError && currentStatus !== "connected" && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                    <AlertCircle size={17} className="mt-0.5 shrink-0" />
                    <span>{status.lastError}</span>
                  </div>
                )}

                {currentStatus === "connected" ? (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5">
                    <div className="flex items-start gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
                        <CheckCircle2 size={20} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-[#071A42]">
                          WhatsApp is connected and operational
                        </p>
                        <p className="mt-1 text-sm text-[#344054]">
                          Linked account:{" "}
                          <span className="font-semibold">
                            {status.name || "Linked WhatsApp"}
                          </span>{" "}
                          {status.phone ? `(${status.phone})` : ""}
                        </p>
                        <p className="mt-1 text-xs text-[#596273]">
                          Last connected: {formatDateTime(status.lastConnectedAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-5 rounded-2xl border border-[#E3E8F0] bg-[#FAFBFD] p-5 sm:flex-row sm:items-start">
                    <div className="flex h-[240px] w-[240px] shrink-0 items-center justify-center rounded-2xl border border-[#DDE3EC] bg-white p-3 shadow-sm">
                      {qrDataUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={qrDataUrl}
                          alt="WhatsApp Link QR Code"
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-2 px-4 text-center text-xs text-[#747B89]">
                          {currentStatus === "connecting" ? (
                            <>
                              <Loader2 size={24} className="animate-spin text-[#1557E8]" />
                              <span>Generating QR code…</span>
                            </>
                          ) : (
                            <>
                              <QrCode size={28} className="text-[#98A1B1]" />
                              <span>Click “Generate New QR” to link your WhatsApp account.</span>
                            </>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-3 text-sm text-[#344054]">
                      <div className="flex items-center gap-2 font-semibold text-[#071A42]">
                        <Smartphone size={17} className="text-[#1557E8]" />
                        How to link your WhatsApp
                      </div>
                      <ol className="list-decimal space-y-1.5 pl-4 text-xs leading-5 text-[#596273]">
                        <li>Open WhatsApp on your phone.</li>
                        <li>
                          Go to <strong>Settings</strong> (or <strong>⋮</strong>) →{" "}
                          <strong>Linked Devices</strong> → <strong>Link a Device</strong>.
                        </li>
                        <li>Point your phone camera at this QR code.</li>
                      </ol>
                      {qrState?.generatedAt && (
                        <p className="text-xs text-[#747B89]">
                          QR generated: {formatDateTime(qrState.generatedAt)} (auto-refreshes)
                        </p>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => handleReconnect(false)}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#1557E8] px-4 text-sm font-semibold text-white transition hover:bg-[#1048C8] disabled:opacity-50"
                  >
                    <RefreshCw size={15} className={actionBusy ? "animate-spin" : ""} />
                    {currentStatus === "connected" ? "Reconnect" : "Generate New QR"}
                  </button>
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => handleReconnect(true)}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#DDE3EC] bg-white px-4 text-sm font-semibold text-[#263249] transition hover:bg-[#F6F8FC] disabled:opacity-50"
                  >
                    <QrCode size={15} />
                    Reset Session
                  </button>
                  {(currentStatus === "connected" || currentStatus === "qr_ready") && (
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={handleDisconnect}
                      className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-red-200 bg-white px-4 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <LogOut size={15} />
                      Disconnect &amp; Logout
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Right: Test Message Delivery */}
        <section className="overflow-hidden rounded-2xl border border-[#E3E8F0] bg-white shadow-[0_4px_18px_rgba(7,26,66,.035)]">
          <header className="border-b border-[#EDF0F5] px-5 py-4 sm:px-6">
            <h2 className="font-bold text-[#071A42]">Send Test Notification</h2>
            <p className="mt-1 text-sm text-[#747B89]">
              Verify live WhatsApp delivery once your device is connected.
            </p>
          </header>

          <form onSubmit={handleSendTest} className="space-y-4 p-5 sm:p-6">
            <label className="block text-sm font-semibold text-[#344054]">
              Recipient phone number
              <input
                type="tel"
                required
                value={testPhone}
                onChange={(e) => setTestPhone(e.target.value)}
                placeholder="e.g. +919876543210 or 9876543210"
                className="mt-1.5 h-10 w-full rounded-xl border border-[#DDE3EC] bg-white px-3 text-sm font-normal text-[#171C28] outline-none focus:border-[#1557E8] focus:ring-4 focus:ring-blue-100"
              />
            </label>

            <label className="block text-sm font-semibold text-[#344054]">
              Message (optional)
              <textarea
                rows={4}
                value={testMessage}
                onChange={(e) => setTestMessage(e.target.value)}
                placeholder="Leave blank to send the default MngWell verification message"
                className="mt-1.5 w-full rounded-xl border border-[#DDE3EC] bg-white px-3 py-2.5 text-sm font-normal text-[#171C28] outline-none focus:border-[#1557E8] focus:ring-4 focus:ring-blue-100"
              />
            </label>

            <button
              type="submit"
              disabled={sendingTest || currentStatus !== "connected" || !testPhone.trim()}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#1557E8] px-4 text-sm font-semibold text-white transition hover:bg-[#1048C8] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send size={15} />
              {sendingTest ? "Sending…" : "Send Test Message"}
            </button>

            {currentStatus !== "connected" && (
              <p className="text-xs text-[#747B89]">
                Connect WhatsApp by scanning the QR code first to enable test delivery.
              </p>
            )}

            {testResult && (
              <div
                role="status"
                className={`rounded-xl border px-4 py-3 text-xs ${
                  testResult.status === "sent"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-red-200 bg-red-50 text-red-800"
                }`}
              >
                {testResult.status === "sent" ? (
                  <>
                    <p className="font-semibold">
                      Delivered to {testResult.recipient}
                    </p>
                    <p className="mt-0.5 text-emerald-700">
                      Message ID: {testResult.messageId || "recorded"} ·{" "}
                      {formatDateTime(testResult.sentAt)}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-semibold">Delivery failed</p>
                    <p className="mt-0.5">{testResult.error}</p>
                  </>
                )}
              </div>
            )}
          </form>
        </section>
      </div>

      {/* Upcoming Automated Reminders */}
      <section className="overflow-hidden rounded-2xl border border-[#E3E8F0] bg-white shadow-[0_4px_18px_rgba(7,26,66,.035)]">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDF0F5] px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-bold text-[#071A42]">Upcoming Automated Reminders</h2>
            <p className="mt-1 text-sm text-[#747B89]">
              {reminderPolicy.autoRemindersEnabled
                ? "Automatic WhatsApp reminders are enabled for eligible users (30, 7, and 1 day before expiry)."
                : `Restricted mode: automatic WhatsApp reminders only run for allowlisted test accounts (${reminderPolicy.allowlist.join(", ") || "none"}).`}
            </p>
          </div>
          <button
            type="button"
            disabled={runningSweep}
            onClick={handleRunSweep}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[#DDE3EC] bg-white px-3 text-xs font-semibold text-[#263249] transition hover:bg-[#F6F8FC] disabled:opacity-50"
          >
            <RefreshCw size={14} className={runningSweep ? "animate-spin" : ""} />
            {runningSweep ? "Checking…" : "Run Reminder Check"}
          </button>
        </header>
        <div className="p-5 sm:p-6">
          {!upcomingReminders.length ? (
            <div className="rounded-xl border border-dashed border-[#DDE3EC] bg-[#FAFBFD] px-5 py-8 text-center text-sm text-[#747B89]">
              No confirmed documents expiring within the next 45 days.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] text-left text-sm">
                <thead className="bg-[#F5F7FB] text-xs uppercase tracking-wide text-[#747B89]">
                  <tr>
                    <th className="px-3 py-2.5">Document</th>
                    <th className="px-3 py-2.5">User</th>
                    <th className="px-3 py-2.5">Phone</th>
                    <th className="px-3 py-2.5">Expiry</th>
                    <th className="px-3 py-2.5">WhatsApp</th>
                    <th className="px-3 py-2.5">Sent Keys</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF0F5]">
                  {pagedReminders.map((item) => (
                    <tr key={item.documentId}>
                      <td className="px-3 py-2.5">
                        <span className="block font-medium text-[#071A42]">{item.title}</span>
                        <span className="text-xs text-[#747B89]">{item.docType}</span>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className="block text-[#071A42]">{item.userName}</span>
                        <span className="text-xs text-[#747B89]">{item.userEmail}</span>
                      </td>
                      <td className="px-3 py-2.5 font-mono text-xs text-[#596273]">
                        {item.maskedPhone || "Missing"}
                      </td>
                      <td className="px-3 py-2.5 text-xs text-[#344054]">
                        <span className="block font-medium">{item.expiryDate}</span>
                        <span className="text-[#747B89]">
                          {item.daysLeft === 0 ? "Today" : `${item.daysLeft}d left`}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            item.allowedForAutoSend
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {item.allowedForAutoSend
                            ? "Eligible"
                            : item.whatsappConsent
                            ? "Hold (Allowlist)"
                            : "Opted Out"}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 font-mono text-xs text-[#747B89]">
                        {item.sentIntervals.length ? item.sentIntervals.join(", ") : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {remindersTotalPages > 1 && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EDF0F5] pt-4">
              <span className="text-xs text-[#747B89]">
                Page {safeRemindersPage} of {remindersTotalPages} ({upcomingReminders.length} total)
              </span>
              <Pagination
                count={remindersTotalPages}
                page={safeRemindersPage}
                onChange={(_, page) => setRemindersPage(page)}
                color="primary"
                size="small"
                shape="rounded"
              />
            </div>
          )}
        </div>
      </section>

      {/* Bottom: Delivery Logs */}
      <section className="overflow-hidden rounded-2xl border border-[#E3E8F0] bg-white shadow-[0_4px_18px_rgba(7,26,66,.035)]">
        <header className="flex items-center justify-between border-b border-[#EDF0F5] px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-bold text-[#071A42]">Recent WhatsApp Delivery Logs</h2>
            <p className="mt-1 text-sm text-[#747B89]">
              Latest reminder and test message attempts recorded by the backend.
            </p>
          </div>
          <MessageSquare size={18} className="text-[#1557E8]" />
        </header>
        <div className="p-5 sm:p-6">
          {!logs.length ? (
            <div className="rounded-xl border border-dashed border-[#DDE3EC] bg-[#FAFBFD] px-5 py-8 text-center text-sm text-[#747B89]">
              No WhatsApp notifications have been sent yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="bg-[#F5F7FB] text-xs uppercase tracking-wide text-[#747B89]">
                  <tr>
                    <th className="px-3 py-2.5">Category</th>
                    <th className="px-3 py-2.5">Recipient</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-3 py-2.5">Attempts</th>
                    <th className="px-3 py-2.5">Sent At</th>
                    <th className="px-3 py-2.5">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF0F5]">
                  {logs.map((log) => (
                    <tr key={log._id}>
                      <td className="px-3 py-2.5 font-medium text-[#071A42]">
                        {log.category || "document_expiry"}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-xs text-[#596273]">
                        {log.recipientPhone || "—"}
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            log.status === "sent"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {log.status}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-[#596273]">{log.attempts || 1}</td>
                      <td className="px-3 py-2.5 text-xs text-[#747B89]">
                        {formatDateTime(log.sentAt || log.createdAt)}
                      </td>
                      <td className="px-3 py-2.5 text-xs text-[#747B89]">
                        {log.error || log.messageId || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {logsTotalPages > 1 && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EDF0F5] pt-4">
              <span className="text-xs text-[#747B89]">
                Page {logsPage} of {logsTotalPages} ({logsTotal} total)
              </span>
              <Pagination
                count={logsTotalPages}
                page={logsPage}
                onChange={(_, page) => setLogsPage(page)}
                color="primary"
                size="small"
                shape="rounded"
              />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
