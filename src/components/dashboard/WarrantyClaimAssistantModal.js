"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { createActionCooldown, isValidIsoDate } from "@/lib/validation";

const canTriggerAiAction = createActionCooldown(2000);
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Chip from "@mui/material/Chip";
import Alert from "@mui/material/Alert";
import Divider from "@mui/material/Divider";
import LinearProgress from "@mui/material/LinearProgress";
import {
  ShieldCheck,
  Sparkles,
  FileText,
  Copy,
  Printer,
  ExternalLink,
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
  Clock,
} from "lucide-react";

const CLAIM_STATUSES = [
  "Draft",
  "Ready to Submit",
  "Submitted",
  "Under Review",
  "Service Visit Scheduled",
  "Resolved",
  "Rejected",
  "Closed",
];

const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
const ALLOWED_ATTACHMENT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

function formatDate(val) {
  if (!val) return "Not set";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

export default function WarrantyClaimAssistantModal({
  open,
  onClose,
  initialDocument = null,
  onDocumentUploaded,
}) {
  const [loadingInit, setLoadingInit] = useState(false);
  const [claims, setClaims] = useState([]);
  const [eligibleDocs, setEligibleDocs] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState("");
  const [activeClaim, setActiveClaim] = useState(null);

  const [brand, setBrand] = useState("");
  const [modelNumber, setModelNumber] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [issueDescription, setIssueDescription] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);

  const [assessing, setAssessing] = useState(false);
  const [assessmentResult, setAssessmentResult] = useState(null);
  const [retrievedDocs, setRetrievedDocs] = useState([]);
  const [checklist, setChecklist] = useState([]);
  const [manufacturerSupport, setManufacturerSupport] = useState(null);

  const [generatingLetter, setGeneratingLetter] = useState(false);
  const [claimLetter, setClaimLetter] = useState("");
  const [copiedLetter, setCopiedLetter] = useState(false);

  const [savingClaim, setSavingClaim] = useState(false);
  const [pendingStatus, setPendingStatus] = useState("Draft");
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [error, setError] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  const hydrateFromClaim = useCallback((claim) => {
    setActiveClaim(claim);
    setSelectedDocId(String(claim.documentId || ""));
    setBrand(claim.brand || "");
    setModelNumber(claim.modelNumber || "");
    setSerialNumber(claim.serialNumber || "");
    setPurchaseDate(claim.purchaseDate || "");
    setIssueDescription(claim.issueDescription || "");
    setAttachments(Array.isArray(claim.attachments) ? claim.attachments : []);
    setClaimLetter(claim.claimLetter || "");
    setChecklist(Array.isArray(claim.checklist) ? claim.checklist : []);
    setManufacturerSupport(claim.manufacturerSupport || null);
    setPendingStatus(claim.status || "Draft");
    if (claim.assessment?.verified || claim.assessment?.ai) {
      setAssessmentResult({
        verified: claim.assessment.verified,
        ai: claim.assessment.ai,
      });
    } else {
      setAssessmentResult(null);
    }
  }, []);

  const hydrateFromDocument = useCallback((doc) => {
    if (!doc) return;
    setActiveClaim(null);
    setSelectedDocId(String(doc.id || doc._id));
    setBrand("");
    setModelNumber("");
    setSerialNumber(doc.extractedFields?.documentNumber || "");
    setPurchaseDate("");
    setIssueDescription("");
    setAttachments([]);
    setAssessmentResult(null);
    setRetrievedDocs([]);
    setChecklist([]);
    setManufacturerSupport(null);
    setClaimLetter("");
    setPendingStatus("Draft");
  }, []);

  const loadClaimsAndDocs = useCallback(async () => {
    if (!open) return;
    setLoadingInit(true);
    setError("");
    try {
      const res = await apiFetch("/api/warranty-claims");
      const fetchedClaims = Array.isArray(res?.claims) ? res.claims : [];
      const fetchedDocs = Array.isArray(res?.eligibleDocuments)
        ? res.eligibleDocuments.map((d) => ({ ...d, id: String(d._id || d.id) }))
        : [];

      setClaims(fetchedClaims);
      setEligibleDocs(fetchedDocs);

      const initialId = initialDocument ? String(initialDocument.id || initialDocument._id) : "";
      const matchingClaim = initialId
        ? fetchedClaims.find((c) => String(c.documentId) === initialId)
        : null;

      if (matchingClaim) {
        hydrateFromClaim(matchingClaim);
      } else if (initialDocument) {
        hydrateFromDocument(initialDocument);
      } else if (fetchedClaims.length > 0) {
        hydrateFromClaim(fetchedClaims[0]);
      } else if (fetchedDocs.length > 0) {
        hydrateFromDocument(fetchedDocs[0]);
      }
    } catch (err) {
      setError(err?.message || "Could not load warranty claim data.");
    } finally {
      setLoadingInit(false);
    }
  }, [open, initialDocument, hydrateFromClaim, hydrateFromDocument]);

  useEffect(() => {
    if (open) {
      setInfoMsg("");
      setError("");
      loadClaimsAndDocs();
    }
  }, [open, loadClaimsAndDocs]);

  const selectedDoc =
    eligibleDocs.find((d) => d.id === selectedDocId) ||
    (initialDocument && String(initialDocument.id || initialDocument._id) === selectedDocId
      ? initialDocument
      : null);

  const handleSelectProduct = (docId) => {
    setError("");
    setInfoMsg("");
    const existing = claims.find(
      (c) =>
        String(c.documentId) === String(docId) &&
        ["Draft", "Ready to Submit"].includes(c.status)
    );
    if (existing) {
      hydrateFromClaim(existing);
      return;
    }
    const doc = eligibleDocs.find((d) => d.id === String(docId));
    if (doc) hydrateFromDocument(doc);
  };

  const handleAttachmentUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!ALLOWED_ATTACHMENT_TYPES.includes(file.type)) {
      setError("Supporting attachments must be JPG, PNG, WebP, or PDF.");
      return;
    }
    if (file.size > MAX_ATTACHMENT_BYTES) {
      setError("Attachment must be 10 MB or smaller.");
      return;
    }
    if (!selectedDoc?.folderId) {
      setError("Select a saved warranty product before uploading attachments.");
      return;
    }

    setUploadingAttachment(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("title", `Claim Evidence - ${file.name}`);
      formData.append("docType", "Other");
      formData.append("folderId", String(selectedDoc.folderId));
      formData.append("file", file);

      const res = await apiFetch("/api/documents", {
        method: "POST",
        body: formData,
      });
      const saved = res?.document;
      if (saved?.fileUrl) {
        setAttachments((prev) => [
          ...prev,
          {
            fileName: saved.fileName || file.name,
            fileUrl: saved.fileUrl,
            documentId: String(saved._id || saved.id),
          },
        ]);
        onDocumentUploaded?.(saved);
        setInfoMsg(`Uploaded "${file.name}" to your folder.`);
      }
    } catch (err) {
      setError(err?.message || "Could not upload supporting attachment.");
    } finally {
      setUploadingAttachment(false);
    }
  };

  const handleRunAssessment = async () => {
    if (!selectedDocId) {
      setError("Please select a warranty product first.");
      return;
    }
    if (purchaseDate && !isValidIsoDate(purchaseDate)) {
      setError("Purchase date must be in YYYY-MM-DD format.");
      return;
    }
    if (String(issueDescription || "").length > 4000) {
      setError("Issue description must be 4000 characters or fewer.");
      return;
    }
    if (!canTriggerAiAction()) {
      setError("Please wait a moment before running another AI assessment.");
      return;
    }
    setAssessing(true);
    setError("");
    setInfoMsg("");
    try {
      const res = await apiFetch("/api/warranty-claims/assess", {
        method: "POST",
        body: JSON.stringify({
          documentId: selectedDocId,
          issueDescription,
          brand,
          modelNumber,
          serialNumber,
          purchaseDate,
        }),
      });
      setAssessmentResult({ verified: res.verified, ai: res.ai });
      setChecklist(Array.isArray(res.checklist) ? res.checklist : []);
      setManufacturerSupport(res.manufacturerSupport || null);
      setRetrievedDocs(Array.isArray(res.retrievedDocuments) ? res.retrievedDocuments : []);
    } catch (err) {
      setError(err?.message || "Warranty assessment failed. Please try again.");
    } finally {
      setAssessing(false);
    }
  };

  const handleGenerateLetter = async () => {
    if (!selectedDocId) {
      setError("Please select a warranty product first.");
      return;
    }
    if (purchaseDate && !isValidIsoDate(purchaseDate)) {
      setError("Purchase date must be in YYYY-MM-DD format.");
      return;
    }
    if (!canTriggerAiAction()) {
      setError("Please wait a moment before generating another claim letter.");
      return;
    }
    setGeneratingLetter(true);
    setError("");
    try {
      const res = await apiFetch("/api/warranty-claims/letter", {
        method: "POST",
        body: JSON.stringify({
          documentId: selectedDocId,
          brand,
          modelNumber,
          serialNumber,
          purchaseDate,
          issueDescription,
        }),
      });
      if (res?.letter) {
        setClaimLetter(res.letter);
        setInfoMsg("Claim letter generated. You can edit it before saving.");
      }
    } catch (err) {
      setError(err?.message || "Could not generate claim letter.");
    } finally {
      setGeneratingLetter(false);
    }
  };

  const handleCopyLetter = async () => {
    if (!claimLetter) return;
    try {
      await navigator.clipboard.writeText(claimLetter);
      setCopiedLetter(true);
      setTimeout(() => setCopiedLetter(false), 2000);
    } catch {
      setError("Unable to copy to clipboard.");
    }
  };

  const handleDownloadLetterPdf = () => {
    if (!claimLetter) return;
    const printWin = window.open("", "_blank", "width=800,height=900");
    if (!printWin) {
      setError("Allow pop-ups to print or save the claim letter as PDF.");
      return;
    }
    const escaped = claimLetter
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    printWin.document.write(
      `<!doctype html><html><head><title>Warranty Claim Letter</title><style>body{font-family:system-ui,-apple-system,sans-serif;padding:40px;color:#171C28;line-height:1.6;}pre{white-space:pre-wrap;font-family:inherit;font-size:14px;}</style></head><body><pre>${escaped}</pre></body></html>`
    );
    printWin.document.close();
    printWin.focus();
    printWin.print();
  };

  const saveOrUpdateClaim = async (targetStatus, confirmSubmit = false) => {
    if (!selectedDocId) {
      setError("Select a product before saving.");
      return;
    }
    setSavingClaim(true);
    setError("");
    setInfoMsg("");
    try {
      if (activeClaim?._id) {
        const res = await apiFetch(`/api/warranty-claims/${activeClaim._id}`, {
          method: "PATCH",
          body: JSON.stringify({
            brand,
            modelNumber,
            serialNumber,
            purchaseDate: purchaseDate || null,
            issueDescription,
            claimLetter,
            checklist,
            attachments,
            assessment: assessmentResult,
            status: targetStatus,
            confirmSubmit,
          }),
        });
        hydrateFromClaim(res.claim);
        setClaims((prev) =>
          prev.map((c) => (String(c._id) === String(res.claim._id) ? res.claim : c))
        );
        setInfoMsg(`Claim updated (${res.claim.status}).`);
      } else {
        const res = await apiFetch("/api/warranty-claims", {
          method: "POST",
          body: JSON.stringify({
            documentId: selectedDocId,
            productTitle: selectedDoc?.title || "Warranty Product",
            brand,
            modelNumber,
            serialNumber,
            purchaseDate: purchaseDate || null,
            issueDescription,
            attachments,
            assessment: assessmentResult,
            claimLetter,
            checklist,
            manufacturerSupport,
            status: targetStatus,
            confirmSubmit,
          }),
        });
        hydrateFromClaim(res.claim);
        setClaims((prev) => [res.claim, ...prev]);
        setInfoMsg(`Warranty claim saved as ${res.claim.status}.`);
      }
    } catch (err) {
      if (err?.data?.existingClaimId) {
        const existing = claims.find(
          (c) => String(c._id) === String(err.data.existingClaimId)
        );
        if (existing) hydrateFromClaim(existing);
      }
      setError(err?.message || "Could not save warranty claim.");
    } finally {
      setSavingClaim(false);
    }
  };

  const handleStatusSaveClick = () => {
    if (
      pendingStatus === "Submitted" &&
      activeClaim?.status !== "Submitted"
    ) {
      setConfirmSubmitOpen(true);
      return;
    }
    saveOrUpdateClaim(pendingStatus, false);
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={() => !savingClaim && onClose?.()}
        fullWidth
        maxWidth="lg"
        disableScrollLock
      >
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontWeight: 700,
            color: "#071A42",
            borderBottom: "1px solid #E7EAF0",
          }}
        >
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#1557E8]" />
            AI Warranty Claim Assistant
          </span>
          {activeClaim?.status ? (
            <Chip
              size="small"
              label={activeClaim.status}
              sx={{
                backgroundColor: "#EEF3FF",
                color: "#1557E8",
                fontWeight: 600,
              }}
            />
          ) : null}
        </DialogTitle>

        <DialogContent sx={{ backgroundColor: "#F8F9FC", py: 3 }}>
          {loadingInit ? <LinearProgress sx={{ mb: 2 }} /> : null}
          {error ? (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
              {error}
            </Alert>
          ) : null}
          {infoMsg ? (
            <Alert severity="success" sx={{ mb: 2 }} onClose={() => setInfoMsg("")}>
              {infoMsg}
            </Alert>
          ) : null}

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Left Column: Product, Docs, Issue & Assessment */}
            <div className="space-y-4 lg:col-span-7">
              <div className="rounded-xl border border-[#E7EAF0] bg-white p-4">
                <h3 className="mb-3 text-sm font-bold text-[#071A42]">
                  1. Product &amp; Issue Details
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <TextField
                    select
                    label="Warranty Product"
                    size="small"
                    fullWidth
                    className="sm:col-span-2"
                    value={selectedDocId}
                    onChange={(e) => handleSelectProduct(e.target.value)}
                  >
                    {eligibleDocs.map((doc) => (
                      <MenuItem key={doc.id} value={doc.id}>
                        {doc.title}
                        {doc.expiryDate ? ` (Exp: ${doc.expiryDate.slice(0, 10)})` : ""}
                      </MenuItem>
                    ))}
                  </TextField>

                  <TextField
                    label="Brand"
                    size="small"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="e.g. Samsung, Apple, LG"
                  />
                  <TextField
                    label="Model Number"
                    size="small"
                    value={modelNumber}
                    onChange={(e) => setModelNumber(e.target.value)}
                  />
                  <TextField
                    label="Serial / Document Number"
                    size="small"
                    value={serialNumber}
                    onChange={(e) => setSerialNumber(e.target.value)}
                  />
                  <TextField
                    label="Purchase Date"
                    type="date"
                    size="small"
                    value={purchaseDate}
                    onChange={(e) => setPurchaseDate(e.target.value)}
                    slotProps={{ inputLabel: { shrink: true } }}
                  />
                  <TextField
                    label="Describe the issue"
                    size="small"
                    multiline
                    minRows={3}
                    fullWidth
                    className="sm:col-span-2"
                    value={issueDescription}
                    onChange={(e) => setIssueDescription(e.target.value)}
                    placeholder="Explain what stopped working, error codes, or damage details..."
                  />
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#D6E2FF] bg-[#EEF3FF] px-3 py-1.5 text-xs font-semibold text-[#1557E8] hover:bg-[#DCE7FF]">
                    <UploadCloud className="h-4 w-4" />
                    {uploadingAttachment ? "Uploading…" : "Attach Photo / Evidence"}
                    <input
                      type="file"
                      className="hidden"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      disabled={uploadingAttachment}
                      onChange={handleAttachmentUpload}
                    />
                  </label>

                  <Button
                    variant="contained"
                    disableElevation
                    size="small"
                    startIcon={<Sparkles className="h-4 w-4" />}
                    onClick={handleRunAssessment}
                    disabled={assessing || !selectedDocId}
                    sx={{
                      backgroundColor: "#1557E8",
                      textTransform: "none",
                      fontWeight: 600,
                    }}
                  >
                    {assessing ? "Analyzing…" : "Run AI Warranty Assessment"}
                  </Button>
                </div>

                {attachments.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {attachments.map((att, idx) => (
                      <a
                        key={`${att.fileUrl}-${idx}`}
                        href={att.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-[#E7EAF0] bg-[#F8F9FC] px-2.5 py-1 text-xs text-[#071A42] hover:border-[#1557E8]"
                      >
                        <FileText className="h-3.5 w-3.5 text-[#1557E8]" />
                        {att.fileName || "Attachment"}
                      </a>
                    ))}
                  </div>
                ) : null}
              </div>

              {/* Retrieved Existing Documents */}
              {retrievedDocs.length > 0 ? (
                <div className="rounded-xl border border-[#E7EAF0] bg-white p-4">
                  <h3 className="mb-2 text-sm font-bold text-[#071A42]">
                    2. Retrieved Saved Records
                  </h3>
                  <div className="space-y-2">
                    {retrievedDocs.map((d) => (
                      <div
                        key={d.id}
                        className="flex items-center justify-between rounded-lg border border-[#E7EAF0] bg-[#F8F9FC] px-3 py-2 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-[#071A42]">{d.title}</span>
                          <span className="ml-2 text-[#747B89]">
                            {d.docType}
                            {d.expiryDate ? ` · Exp ${d.expiryDate.slice(0, 10)}` : ""}
                          </span>
                        </div>
                        {d.fileUrl ? (
                          <a
                            href={d.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#1557E8] hover:underline"
                          >
                            View
                          </a>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* AI Warranty Assessment */}
              {assessmentResult ? (
                <div className="rounded-xl border border-[#E7EAF0] bg-white p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#071A42]">
                      3. Warranty Assessment
                    </h3>
                    <Chip
                      size="small"
                      label={`Verified Status: ${assessmentResult.verified?.warrantyStatus || "Unknown"}`}
                      sx={{
                        backgroundColor: "#EEF3FF",
                        color: "#1557E8",
                        fontWeight: 600,
                      }}
                    />
                  </div>

                  <div className="rounded-lg border border-[#E7EAF0] bg-[#F8F9FC] p-3 text-xs text-[#171C28]">
                    <p className="font-semibold text-[#071A42]">Verified Document Facts</p>
                    <p className="mt-1 text-[#536078]">
                      Expiry: {assessmentResult.verified?.expiryDate || "Not recorded"} ·
                      Purchase Invoice:{" "}
                      {assessmentResult.verified?.hasInvoiceOrReceipt ? "Found" : "Missing"} ·
                      Warranty Record:{" "}
                      {assessmentResult.verified?.hasWarrantyCard ? "Found" : "Missing"}
                    </p>
                  </div>

                  <div className="space-y-2 text-xs">
                    <p className="font-semibold text-[#071A42]">
                      AI Eligibility Assessment ({assessmentResult.ai?.generatedBy || "AI"})
                    </p>
                    <p className="text-[#171C28]">{assessmentResult.ai?.eligibility}</p>

                    {assessmentResult.ai?.conditions?.length > 0 ? (
                      <div>
                        <p className="font-semibold text-[#071A42]">Relevant Conditions</p>
                        <ul className="list-disc pl-4 text-[#536078]">
                          {assessmentResult.ai.conditions.map((c, i) => (
                            <li key={i}>{c}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {assessmentResult.ai?.exclusions?.length > 0 ? (
                      <div>
                        <p className="font-semibold text-[#071A42]">Possible Exclusions</p>
                        <ul className="list-disc pl-4 text-[#536078]">
                          {assessmentResult.ai.exclusions.map((c, i) => (
                            <li key={i}>{c}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {assessmentResult.ai?.nextSteps?.length > 0 ? (
                      <div>
                        <p className="font-semibold text-[#071A42]">Recommended Next Steps</p>
                        <ul className="list-disc pl-4 text-[#536078]">
                          {assessmentResult.ai.nextSteps.map((c, i) => (
                            <li key={i}>{c}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    <Alert severity="info" sx={{ py: 0.5, fontSize: "0.75rem" }}>
                      {assessmentResult.ai?.disclaimer ||
                        "AI assessment is informational only and does not guarantee claim approval."}
                    </Alert>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Right Column: Checklist, Support, Claim Letter & Tracking */}
            <div className="space-y-4 lg:col-span-5">
              {/* Document Checklist */}
              {checklist.length > 0 ? (
                <div className="rounded-xl border border-[#E7EAF0] bg-white p-4">
                  <h3 className="mb-2 text-sm font-bold text-[#071A42]">
                    Document Checklist
                  </h3>
                  <div className="space-y-1">
                    {checklist.map((item) => (
                      <FormControlLabel
                        key={item.id}
                        control={
                          <Checkbox
                            size="small"
                            checked={Boolean(item.satisfied)}
                            onChange={(e) =>
                              setChecklist((prev) =>
                                prev.map((c) =>
                                  c.id === item.id
                                    ? { ...c, satisfied: e.target.checked }
                                    : c
                                )
                              )
                            }
                          />
                        }
                        label={
                          <span className="text-xs text-[#171C28]">
                            {item.label}{" "}
                            <span className="text-[#747B89]">({item.source})</span>
                          </span>
                        }
                      />
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Manufacturer Support */}
              {manufacturerSupport ? (
                <div className="rounded-xl border border-[#E7EAF0] bg-white p-4">
                  <h3 className="mb-1.5 text-sm font-bold text-[#071A42]">
                    Official Manufacturer Support
                  </h3>
                  <p className="text-xs text-[#536078]">{manufacturerSupport.note}</p>
                  {manufacturerSupport.portalUrl ? (
                    <Button
                      size="small"
                      variant="outlined"
                      href={manufacturerSupport.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      endIcon={<ExternalLink className="h-3.5 w-3.5" />}
                      sx={{ mt: 1.5, textTransform: "none", fontWeight: 600 }}
                    >
                      Open {manufacturerSupport.brandDetected || "Official"} Support Portal
                    </Button>
                  ) : null}
                </div>
              ) : null}

              {/* Claim Letter Generator */}
              <div className="rounded-xl border border-[#E7EAF0] bg-white p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#071A42]">
                    Claim Letter
                  </h3>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={handleGenerateLetter}
                    disabled={generatingLetter || !selectedDocId}
                    sx={{ textTransform: "none", fontWeight: 600 }}
                  >
                    {generatingLetter ? "Drafting…" : "Generate AI Letter"}
                  </Button>
                </div>

                <TextField
                  multiline
                  minRows={7}
                  fullWidth
                  size="small"
                  value={claimLetter}
                  onChange={(e) => setClaimLetter(e.target.value)}
                  placeholder="Generate or write your warranty claim letter..."
                />

                <div className="mt-2.5 flex flex-wrap gap-2">
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<Copy className="h-3.5 w-3.5" />}
                    disabled={!claimLetter}
                    onClick={handleCopyLetter}
                    sx={{ textTransform: "none" }}
                  >
                    {copiedLetter ? "Copied" : "Copy"}
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<Printer className="h-3.5 w-3.5" />}
                    disabled={!claimLetter}
                    onClick={handleDownloadLetterPdf}
                    sx={{ textTransform: "none" }}
                  >
                    Print / Save PDF
                  </Button>
                </div>
              </div>

              {/* Claim Tracking */}
              <div className="rounded-xl border border-[#E7EAF0] bg-white p-4">
                <h3 className="mb-2 text-sm font-bold text-[#071A42]">
                  Claim Tracking
                </h3>
                <div className="flex items-center gap-2">
                  <TextField
                    select
                    label="Status"
                    size="small"
                    fullWidth
                    value={pendingStatus}
                    onChange={(e) => setPendingStatus(e.target.value)}
                  >
                    {CLAIM_STATUSES.map((st) => (
                      <MenuItem key={st} value={st}>
                        {st}
                      </MenuItem>
                    ))}
                  </TextField>
                  <Button
                    variant="contained"
                    disableElevation
                    onClick={handleStatusSaveClick}
                    disabled={savingClaim || !selectedDocId}
                    sx={{
                      backgroundColor: "#1557E8",
                      textTransform: "none",
                      fontWeight: 600,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {savingClaim ? "Saving…" : activeClaim ? "Save Claim" : "Create Claim"}
                  </Button>
                </div>

                {activeClaim?.activityLog?.length > 0 ? (
                  <div className="mt-3 space-y-1.5 border-t border-[#E7EAF0] pt-2.5">
                    <p className="text-xs font-semibold text-[#071A42]">
                      Activity History
                    </p>
                    {activeClaim.activityLog.map((entry, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-[#536078]">
                        <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1557E8]" />
                        <span>
                          <strong className="text-[#071A42]">{entry.status}</strong> —{" "}
                          {entry.note} ({formatDate(entry.at)})
                        </span>
                      </div>
                    ))}
                  </div>
                ) : null}

                {claims.length > 0 ? (
                  <div className="mt-3 border-t border-[#E7EAF0] pt-2.5">
                    <p className="mb-1.5 text-xs font-semibold text-[#071A42]">
                      Saved Claims ({claims.length})
                    </p>
                    <div className="space-y-1">
                      {claims.slice(0, 4).map((c) => (
                        <button
                          key={c._id}
                          type="button"
                          onClick={() => hydrateFromClaim(c)}
                          className="flex w-full items-center justify-between rounded-lg border border-[#E7EAF0] bg-[#F8F9FC] px-2.5 py-1.5 text-left text-xs hover:border-[#1557E8]"
                        >
                          <span className="truncate font-medium text-[#071A42]">
                            {c.productTitle}
                          </span>
                          <span className="ml-2 shrink-0 font-semibold text-[#1557E8]">
                            {c.status}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2, borderTop: "1px solid #E7EAF0" }}>
          <Button onClick={onClose} disabled={savingClaim} sx={{ textTransform: "none" }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Explicit Submission Confirmation Dialog */}
      <Dialog
        open={confirmSubmitOpen}
        onClose={() => setConfirmSubmitOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700, color: "#071A42" }}>
          Confirm Claim Submission
        </DialogTitle>
        <DialogContent>
          <p className="text-sm leading-relaxed text-[#536078]">
            You are confirming that you have submitted this warranty claim directly to the manufacturer. MngWell tracks your claim status and does not submit claims automatically.
          </p>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setConfirmSubmitOpen(false)}
            sx={{ textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            disableElevation
            onClick={() => {
              setConfirmSubmitOpen(false);
              saveOrUpdateClaim("Submitted", true);
            }}
            sx={{ backgroundColor: "#1557E8", textTransform: "none", fontWeight: 600 }}
          >
            Confirm Submitted
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

