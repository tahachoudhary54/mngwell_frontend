"use client";

import { useMemo, useState } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Info,
  Pencil,
  RotateCcw,
  ShieldCheck,
  Users,
} from "lucide-react";

export const IDENTITY_RELATION_OPTIONS = [
  { value: "self", label: "Self (Account Owner)" },
  { value: "father", label: "Father" },
  { value: "mother", label: "Mother" },
  { value: "brother", label: "Brother" },
  { value: "sister", label: "Sister" },
  { value: "other", label: "Other Family Member" },
  { value: "unknown", label: "Unknown / Ask Later" },
];

export const RESOLUTION_OPTIONS = [
  {
    value: "same_person_name_variation",
    label: "Same person, name variation",
    description: "Both records belong to the same person (e.g., middle name, initial, or minor spelling variation).",
  },
  {
    value: "same_person_old_or_updated",
    label: "Same person, old or updated information",
    description: "One document reflects older details (such as a previous address or mobile number) and the other is updated.",
  },
  {
    value: "different_people",
    label: "Different people",
    description: "These documents belong to two different family members or individuals and should not be compared together.",
  },
  {
    value: "incorrect_ocr_extraction",
    label: "Incorrect OCR extraction",
    description: "OCR misread the scan. Explicitly correct the extracted field while keeping the original OCR capture.",
  },
  {
    value: "genuine_discrepancy",
    label: "Genuine information discrepancy",
    description: "Confirmed real conflict across official documents that requires an external correction or update.",
  },
  {
    value: "ignore_or_review_later",
    label: "Ignore or review later",
    description: "Keep this comparison muted for now without marking it resolved.",
  },
];

export function buildIdentityGroupAssignment(relation, personChoice) {
  const normalizedRelation = IDENTITY_RELATION_OPTIONS.some((option) => option.value === relation)
    ? relation
    : "unknown";
  if (normalizedRelation === 'unknown') return { id: 'unknown', relation: 'unknown', status: 'unknown', label: 'Unassigned' };
  const label = IDENTITY_RELATION_OPTIONS.find(o => o.value === normalizedRelation)?.label || normalizedRelation;
  const id = personChoice === 'new' ? `local-${globalThis.crypto?.randomUUID?.() || Date.now()}` : personChoice || `relation:${normalizedRelation}`;
  return { id, label, status: 'assigned', relation: normalizedRelation,
    ...(personChoice === 'new' ? { createPerson: true } : personChoice ? { personId: personChoice } : {}) };
}

export function PersonIdentityChoice({ relation, people = [], value, onChange, t = s => s }) {
  if (!['brother', 'sister', 'other'].includes(relation)) return null;
  return <TextField select size="small" fullWidth label={t('Choose family member')} value={value || ''} onChange={e => onChange(e.target.value)}>
    <MenuItem value="" disabled>{t('Select a person')}</MenuItem>
    {people.filter(p => p.relation === relation).map(p => <MenuItem key={p._id} value={p._id}>{p.label}</MenuItem>)}
    <MenuItem value="new">{t('Add another person')}</MenuItem>
  </TextField>;
}

const SEVERITY_BADGE = {
  high: { label: "High severity", cls: "bg-[#FEF2F2] text-[#B42318] border-[#FECACA]" },
  medium: { label: "Medium severity", cls: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]" },
  low: { label: "Low / Variation", cls: "bg-[#EEF3FF] text-[#123B9B] border-[#C7D7FE]" },
};

const STATUS_BADGE = {
  pending_review: { label: "Pending review", cls: "bg-[#FFF8EB] text-[#B45309] border-[#FDE68A]" },
  reopened: { label: "Reopened", cls: "bg-[#FEF2F2] text-[#B42318] border-[#FECACA]" },
  resolved: { label: "Resolved", cls: "bg-[#ECFDF3] text-[#027A48] border-[#ABEFC6]" },
  ignored: { label: "Ignored / Later", cls: "bg-[#F3F4F6] text-[#4B5563] border-[#E5E7EB]" },
};

const DIFFERENCE_KIND_LABEL = {
  name_order_difference: "Name order difference",
  name_variation: "Name variation",
  minor_spelling_variation: "Minor spelling variation",
  substantive_name_difference: "Substantive name difference",
  possible_ocr_error: "Possible OCR error",
  different_dob: "Different DOB",
  different_mobile: "Different mobile number",
  minor_address_variation: "Minor address variation",
  address_difference: "Address difference",
  gender_difference: "Gender difference",
  email_difference: "Email difference",
  different_vehicle_number: "Different vehicle",
  conflicting_identifier: "Conflicting identifier",
  different_validity_dates: "Different validity dates",
};

const EDITABLE_OCR_FIELDS = new Set([
  "fullName",
  "careOf",
  "fatherName",
  "motherName",
  "gender",
  "email",
  "mobileNumber",
  "address",
  "vehicleNumber",
  "documentNumber",
  "dateOfBirth",
  "expiryDate",
]);

function formatDateTime(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return String(iso);
  }
}

export function ConsistencyDashboard({
  report,
  loading = false,
  error = "",
  onRefresh,
  onAssignIdentity,
  onResolveMismatch,
  onReopenResolution,
  onCorrectOcr,
  onOpenDocument,
  t = (s) => s,
}) {
  const [filterTab, setFilterTab] = useState("pending");
  const [selectedGroupFilter, setSelectedGroupFilter] = useState("all");
  const [assignBusyId, setAssignBusyId] = useState("");
  const [identityDrafts, setIdentityDrafts] = useState({});
  const [resolveTarget, setResolveTarget] = useState(null);
  const [selectedResolution, setSelectedResolution] = useState("same_person_name_variation");
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [resolutionSaving, setResolutionSaving] = useState(false);
  const [resolutionError, setResolutionError] = useState("");

  // Separate explicit OCR correction inputs when "incorrect_ocr_extraction" is chosen
  const [ocrTargetDocId, setOcrTargetDocId] = useState("");
  const [ocrCorrectedValue, setOcrCorrectedValue] = useState("");
  const [ocrReason, setOcrReason] = useState("Corrected misread OCR text from original document");

  // Reassignment selections when "different_people" is chosen
  const [personAssignments, setPersonAssignments] = useState({});

  const summary = report?.summary || {
    totalDocumentsAnalysed: 0,
    assignedDocumentsCount: 0,
    unassignedDocumentsCount: 0,
    identityGroupsCount: 0,
    consistentFieldsCount: 0,
    mismatchesDetected: 0,
    pendingReviews: 0,
    resolvedMismatches: 0,
    ignoredMismatches: 0,
    missingFieldsCount: 0,
  };

  const identityGroups = report?.identityGroups || [];
  const unassignedDocuments = report?.unassignedDocuments || [];
  const consistentFields = report?.consistentFields || [];
  const mismatches = report?.mismatches || [];
  const missingFields = report?.missingFields || [];

  const filteredMismatches = useMemo(() => {
    return mismatches.filter((m) => {
      if (selectedGroupFilter !== "all" && m.identityGroupId !== selectedGroupFilter) {
        return false;
      }
      if (filterTab === "pending") {
        return m.reviewStatus === "pending_review" || m.reviewStatus === "reopened";
      }
      if (filterTab === "resolved") {
        return m.reviewStatus === "resolved" || m.reviewStatus === "ignored";
      }
      return true;
    });
  }, [mismatches, filterTab, selectedGroupFilter]);

  const openResolveDialog = (mismatch) => {
    setResolveTarget(mismatch);
    setSelectedResolution(
      mismatch.resolution?.resolutionType ||
        (mismatch.possibleOcrError
          ? "incorrect_ocr_extraction"
          : mismatch.isVariation
          ? "same_person_name_variation"
          : mismatch.differenceKind === "address_difference" || mismatch.differenceKind === "different_mobile"
          ? "same_person_old_or_updated"
          : "genuine_discrepancy")
    );
    setResolutionNotes(mismatch.resolution?.notes || "");
    setResolutionError("");
    const firstDoc = mismatch.documents?.[0];
    setOcrTargetDocId(firstDoc?.docId || "");
    setOcrCorrectedValue(mismatch.documents?.[1]?.value || firstDoc?.value || "");
    setOcrReason("Corrected misread OCR text against original document");
    const defaultPeople = {};
    mismatch.documents?.forEach((d) => {
      defaultPeople[d.docId] = { relation: "unknown", label: "" };
    });
    setPersonAssignments(defaultPeople);
  };

  const handleConfirmResolution = async (e) => {
    e.preventDefault();
    if (!resolveTarget || resolutionSaving) return;
    setResolutionSaving(true);
    setResolutionError("");
    try {
      const canApplyOcr =
        selectedResolution === "incorrect_ocr_extraction" &&
        EDITABLE_OCR_FIELDS.has(resolveTarget.fieldKey);

      if (canApplyOcr) {
        if (!ocrTargetDocId || !ocrCorrectedValue.trim()) {
          setResolutionError("Choose the document and enter the corrected value.");
          setResolutionSaving(false);
          return;
        }
        await onCorrectOcr({
          docId: ocrTargetDocId,
          fieldKey: resolveTarget.fieldKey,
          correctedValue: ocrCorrectedValue.trim(),
          reason: ocrReason.trim() || "Explicit OCR correction",
        });
      }

      const identityUpdates = selectedResolution === "different_people"
        ? resolveTarget.documents.map((d) => ({
            docId: d.docId,
            ...buildIdentityGroupAssignment(
              personAssignments[d.docId]?.relation,
              personAssignments[d.docId]?.label
            ),
          }))
        : [];
      if (selectedResolution === "different_people" && identityUpdates.some((group) =>
        ['brother', 'sister', 'other'].includes(personAssignments[group.docId]?.relation) && !personAssignments[group.docId]?.label
      )) {
        setResolutionError("Choose a family member for each document.");
        setResolutionSaving(false);
        return;
      }

      await onResolveMismatch({
        documentIds: resolveTarget.documents.map((d) => d.docId),
        fieldKey: resolveTarget.fieldKey,
        fieldLabel: resolveTarget.fieldLabel,
        resolutionType: selectedResolution,
        notes: resolutionNotes.trim(),
        identityUpdates,
      });

      setResolveTarget(null);
    } catch (err) {
      setResolutionError(err?.message || "Could not save mismatch resolution.");
    } finally {
      setResolutionSaving(false);
    }
  };

  const handleQuickIdentityChange = async (docId, relation, personLabel) => {
    if (!onAssignIdentity) return;
    setAssignBusyId(docId);
    try {
      await onAssignIdentity(docId, buildIdentityGroupAssignment(relation, personLabel));
    } finally {
      setAssignBusyId("");
    }
  };

  const statCards = [
    { label: t("Documents analysed"), value: summary.totalDocumentsAnalysed, icon: FileText, tone: "bg-[#EEF3FF] text-[#1557E8]" },
    { label: t("Consistent fields"), value: summary.consistentFieldsCount, icon: CheckCircle2, tone: "bg-[#ECFDF3] text-[#027A48]" },
    { label: t("Mismatches detected"), value: summary.mismatchesDetected, icon: AlertTriangle, tone: "bg-[#FFFBEB] text-[#B45309]" },
    { label: t("Pending reviews"), value: summary.pendingReviews, icon: Clock, tone: "bg-[#FEF2F2] text-[#B42318]" },
    { label: t("Resolved mismatches"), value: summary.resolvedMismatches, icon: ShieldCheck, tone: "bg-[#ECFDF3] text-[#027A48]" },
  ];

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-[#E7EAF0] pb-3">
        <div className="min-w-0 flex-1 basis-72">
          <h1 className="text-xl font-bold tracking-tight text-[#071A42] sm:text-2xl">{t("Document Consistency & Mismatch Detection")}</h1>
          <p className="mt-1 text-xs leading-relaxed text-[#596273] sm:text-sm">
            {t("Compare key details within each person's documents, detect OCR or variation differences, and record verified decisions.")}
          </p>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {identityGroups.length > 0 && (
            <TextField
              select
              size="small"
              label={t("Identity group")}
              value={selectedGroupFilter}
              onChange={(e) => setSelectedGroupFilter(e.target.value)}
              sx={{ minWidth: 150, maxWidth: "100%", backgroundColor: "#FFFFFF" }}
            >
              <MenuItem value="all">{t("All identity groups")}</MenuItem>
              {identityGroups.map((group) => (
                <MenuItem key={group.id} value={group.id}>
                  {group.label} ({group.documentCount})
                </MenuItem>
              ))}
            </TextField>
          )}
          <Button
            variant="outlined"
            size="small"
            disabled={loading}
            onClick={onRefresh}
            startIcon={<RotateCcw className="h-4 w-4" />}
            sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
          >
            {loading ? t("Analysing...") : t("Re-run Analysis")}
          </Button>
        </div>
      </div>

      {error && <Alert severity="error" sx={{ borderRadius: 2.5 }}>{error}</Alert>}

      {/* 5 Overview Metrics */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {statCards.map((card) => (
          <Paper
            key={card.label}
            elevation={0}
            sx={{ border: "1px solid #E0E5EE", borderRadius: 2, px: 1.5, py: 1.25, height: "100%", boxSizing: "border-box", backgroundColor: "#FFFFFF" }}
          >
            <div className="flex h-full items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-medium leading-tight text-[#596273]">{card.label}</p>
                <p className="mt-1 text-xl font-bold leading-none text-[#071A42] tabular-nums">{card.value}</p>
              </div>
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${card.tone}`}>
                <card.icon className="h-4 w-4" />
              </span>
            </div>
          </Paper>
        ))}
      </div>

      {/* Person / Identity Grouping Prompt for Unknown Ownership */}
      {unassignedDocuments.length > 0 && (
        <Paper
          elevation={0}
          sx={{
            border: "1px solid #D8E3F8",
            borderRadius: 3,
            p: { xs: 2, sm: 2.5 },
            background: "linear-gradient(145deg, #F8FAFF 0%, #F2F6FF 100%)",
          }}
        >
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E9F0FF] text-[#1557E8]">
              <Users className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1 space-y-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold tracking-tight text-[#071A42]">
                    {t("Identify Document Owners")}
                  </h2>
                  <span className="rounded-full border border-[#D8E3F8] bg-white px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#536A91]">
                    {unassignedDocuments.length} {t("to review")}
                  </span>
                </div>
                <p className="mt-1 max-w-4xl text-sm leading-5 text-[#596B87]">
                  {t("MngWell never assumes all documents belong to one person. Assign who each document belongs to so only records of the same person are compared.")}
                </p>
              </div>
              <div className="grid gap-3 xl:grid-cols-2">
                {unassignedDocuments.map((doc) => (
                  <div
                    key={doc.docId}
                    className="grid min-w-0 gap-3 rounded-2xl border border-[#E1E8F4] bg-white p-3.5 shadow-[0_1px_3px_rgba(16,36,74,0.04)] transition-colors hover:border-[#C5D5F2] sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] sm:items-center sm:p-4"
                  >
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onOpenDocument?.(doc.docId, doc.folderId)}
                        className="block w-full truncate text-left text-[15px] font-semibold text-[#123B9B] hover:text-[#1557E8] hover:underline focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1557E8]"
                      >
                        {doc.title}
                      </button>
                      <p className="mt-1 break-words text-xs leading-5 text-[#667085]">
                        {doc.docType}
                        {doc.fullName ? ` · ${doc.fullName}` : ""}
                        {doc.dateOfBirth ? ` · DOB ${doc.dateOfBirth}` : ""}
                      </p>
                      {doc.suggestion?.reason && (
                        <p className="mt-2 rounded-lg bg-[#F4F7FF] px-2.5 py-1.5 text-xs leading-5 text-[#536A91]">
                          <span className="font-semibold text-[#123B9B]">{t("Suggested match")}:</span> {doc.suggestion.reason}
                        </p>
                      )}
                    </div>
                    <div className="grid min-w-0 grid-cols-1 items-center gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
                      <TextField
                        select
                        size="small"
                        label={t("Belongs to")}
                        value={identityDrafts[doc.docId]?.relation ?? "unknown"}
                        disabled={assignBusyId === doc.docId}
                        onChange={(e) => setIdentityDrafts((current) => ({
                          ...current,
                          [doc.docId]: {
                            relation: e.target.value,
                            label: current[doc.docId]?.relation === e.target.value ? current[doc.docId]?.label || '' : '',
                          },
                        }))}
                        sx={{ minWidth: 0, width: "100%", "& .MuiOutlinedInput-root": { borderRadius: 2.5, backgroundColor: "#FFFFFF" } }}
                      >
                        {IDENTITY_RELATION_OPTIONS.map((opt) => (
                          <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
                        ))}
                      </TextField>
                      <PersonIdentityChoice relation={identityDrafts[doc.docId]?.relation} people={report?.people} t={t}
                        value={identityDrafts[doc.docId]?.label} onChange={(value) => setIdentityDrafts((current) => ({
                            ...current,
                            [doc.docId]: {
                              relation: current[doc.docId]?.relation || "unknown",
                              label: value,
                            },
                          }))} />
                      <Button
                        size="small"
                        variant="outlined"
                        disabled={assignBusyId === doc.docId || (
                          ['brother', 'sister', 'other'].includes(identityDrafts[doc.docId]?.relation) &&
                          !identityDrafts[doc.docId]?.label
                        )}
                        onClick={() => handleQuickIdentityChange(
                          doc.docId,
                          identityDrafts[doc.docId]?.relation || "unknown",
                          identityDrafts[doc.docId]?.label || ""
                        )}
                        sx={{ minHeight: 40, px: 1.5, borderRadius: 2.5, textTransform: "none", whiteSpace: "nowrap", fontWeight: 600, borderColor: "#C8D7F4", color: "#1557E8", "&:hover": { borderColor: "#1557E8", backgroundColor: "#F5F8FF" } }}
                      >
                        {(identityDrafts[doc.docId]?.relation || "unknown") === "unknown"
                          ? t("Leave unassigned")
                          : t("Assign person")}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Paper>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5">
        {[
          { id: "pending", label: `${t("Pending Review")} (${summary.pendingReviews})` },
          { id: "resolved", label: `${t("Resolved & Ignored")} (${summary.resolvedMismatches + summary.ignoredMismatches})` },
          { id: "all", label: `${t("All Mismatches")} (${summary.mismatchesDetected})` },
          { id: "consistent", label: `${t("Consistent Fields")} (${summary.consistentFieldsCount})` },
          { id: "missing", label: `${t("Missing Details")} (${summary.missingFieldsCount})` },
        ].map((tab) => {
          const active = filterTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterTab(tab.id)}
              aria-pressed={active}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "border-[#B9CDFB] bg-[#EAF1FF] text-[#124AC4]"
                  : "border border-[#E7EAF0] bg-white text-[#596273] hover:bg-[#F8FAFE]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Consistent Fields View */}
      {filterTab === "consistent" && (
        consistentFields.length === 0 ? (
          <Paper elevation={0} sx={{ border: "1px dashed #D6E0F5", borderRadius: 3, p: 4, textAlign: "center", backgroundColor: "#FFFFFF" }}>
            <CheckCircle2 className="mx-auto h-9 w-9 text-[#747B89]" />
            <p className="mt-2 text-sm font-semibold text-[#071A42]">{t("No multi-document exact matches yet")}</p>
            <p className="mt-1 text-xs text-[#747B89]">{t("Assign at least two documents to the same person group to verify matching details.")}</p>
          </Paper>
        ) : (
          <div className="grid min-w-0 gap-2 md:grid-cols-2">
            {consistentFields
              .filter((cf) => selectedGroupFilter === "all" || cf.identityGroupId === selectedGroupFilter)
              .map((cf) => (
                <Paper key={cf.id} elevation={0} sx={{ border: "1px solid #D1FADF", borderRadius: 2, p: 1.5, minWidth: 0, overflowWrap: "anywhere", backgroundColor: "#FFFFFF" }}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-[#027A48]">{cf.fieldLabel}</p>
                      <p className="mt-1 text-base font-bold text-[#071A42]">{cf.value}</p>
                    </div>
                    <Chip size="small" label={cf.identityGroupLabel} sx={{ backgroundColor: "#ECFDF3", color: "#027A48", fontWeight: 600 }} />
                  </div>
                  <p className="mt-2 text-xs text-[#596273]">
                    {t("Verified identical across")}: {cf.documents.map((d) => d.docTitle).join(", ")}
                  </p>
                </Paper>
              ))}
          </div>
        )
      )}

      {/* Missing Critical Fields View */}
      {filterTab === "missing" && (
        missingFields.length === 0 ? (
          <Paper elevation={0} sx={{ border: "1px solid #D1FADF", borderRadius: 3, p: 4, textAlign: "center", backgroundColor: "#FFFFFF" }}>
            <ShieldCheck className="mx-auto h-9 w-9 text-[#027A48]" />
            <p className="mt-2 text-sm font-semibold text-[#071A42]">{t("No missing expected details")}</p>
          </Paper>
        ) : (
          <div className="grid min-w-0 gap-2 md:grid-cols-2">
            {missingFields.map((item) => (
              <Paper key={item.docId} elevation={0} sx={{ border: "1px solid #E7EAF0", borderRadius: 2, p: 1.5, minWidth: 0, overflowWrap: "anywhere", backgroundColor: "#FFFFFF" }}>
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenDocument?.(item.docId)}
                    className="text-left text-sm font-bold text-[#1557E8] hover:underline"
                  >
                    {item.docTitle}
                  </button>
                  <span className="rounded-full bg-[#F8FAFE] px-2.5 py-0.5 text-[11px] font-semibold text-[#596273]">
                    {item.docType}
                  </span>
                </div>
                <p className="mt-2 text-xs text-[#747B89]">
                  {t("Missing details")}: <strong className="text-[#071A42]">{item.missing.join(", ")}</strong>
                </p>
              </Paper>
            ))}
          </div>
        )
      )}

      {/* Mismatches List View */}
      {filterTab !== "consistent" && filterTab !== "missing" && (
        filteredMismatches.length === 0 ? (
          <Paper elevation={0} sx={{ border: "1px dashed #D6E0F5", borderRadius: 2, p: 2.5, textAlign: "center", backgroundColor: "#FFFFFF" }}>
            <ShieldCheck className="mx-auto h-7 w-7 text-[#027A48]" />
            <h2 className="mt-2 text-sm font-bold text-[#071A42]">
              {filterTab === "pending"
                ? t("No pending inconsistencies to review")
                : t("No mismatch entries match this filter")}
            </h2>
            <p className="mt-1 text-xs text-[#747B89]">
              {unassignedDocuments.length > 0
                ? t("Assign unassigned documents above to compare records belonging to the same person.")
                : t("All compared fields within your assigned identity groups look consistent or have recorded decisions.")}
            </p>
          </Paper>
        ) : (
          <div className="space-y-2">
            {filteredMismatches.map((m) => {
              const sev = SEVERITY_BADGE[m.severity] || SEVERITY_BADGE.medium;
              const stat = STATUS_BADGE[m.reviewStatus] || STATUS_BADGE.pending_review;
              const resolutionLabel = RESOLUTION_OPTIONS.find(
                (o) => o.value === m.resolution?.resolutionType
              )?.label;

              return (
                <Paper
                  key={m.id}
                  elevation={0}
                  sx={{
                    border: "1px solid #E7EAF0",
                    borderRadius: 2,
                    p: { xs: 1.5, sm: 2 },
                    backgroundColor: "#FFFFFF",
                  }}
                >
                  <div className="grid min-w-0 grid-cols-1 items-start gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <h3 className="text-sm font-bold text-[#071A42] sm:text-base">{m.fieldLabel}</h3>
                        <span className={`rounded-md border px-1.5 py-0.5 text-[11px] font-semibold leading-tight ${sev.cls}`}>
                          {sev.label}
                        </span>
                        <span className={`rounded-md border px-1.5 py-0.5 text-[11px] font-semibold leading-tight ${stat.cls}`}>
                          {stat.label}
                        </span>
                        <Chip
                          size="small"
                          label={m.identityGroupLabel}
                          sx={{ height: 20, fontSize: "0.68rem", fontWeight: 600, backgroundColor: "#F1F3F7" }}
                        />
                        {m.differenceKind && (
                          <span className="text-xs font-medium text-[#596273]">
                            · {DIFFERENCE_KIND_LABEL[m.differenceKind] || m.differenceKind}
                          </span>
                        )}
                      </div>
                      <p className="text-xs leading-normal text-[#596273]">{m.explanation}</p>
                      {m.staleResolution && m.reopenReason && (
                        <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#B45309]">
                          <Info className="h-3.5 w-3.5" />
                          {m.reopenReason}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                      {(m.reviewStatus === "resolved" || m.reviewStatus === "ignored") && m.resolution?.id && (
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => onReopenResolution?.(m.resolution.id)}
                          startIcon={<RotateCcw className="h-3.5 w-3.5" />}
                          sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
                        >
                          {t("Reopen")}
                        </Button>
                      )}
                      <Button
                        size="small"
                        variant="contained"
                        disableElevation
                        onClick={() => openResolveDialog(m)}
                        endIcon={<ChevronRight className="h-4 w-4" />}
                        sx={{
                          backgroundColor: "#1557E8",
                          textTransform: "none",
                          fontWeight: 600,
                          borderRadius: 2,
                          "&:hover": { backgroundColor: "#071A42" },
                        }}
                      >
                        {m.reviewStatus === "resolved" || m.reviewStatus === "ignored"
                          ? t("Update Decision")
                          : t("Resolve Mismatch")}
                      </Button>
                    </div>
                  </div>

                  {/* Side-by-side document values */}
                  <div className="mt-2.5 grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
                    {m.documents.map((docEntry) => (
                      <div
                        key={docEntry.docId}
                        className="min-w-0 rounded-lg border border-[#E0E5EE] bg-[#F8FAFD] px-2.5 py-2"
                      >
                        <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                          <button
                            type="button"
                            onClick={() => onOpenDocument?.(docEntry.docId, docEntry.folderId)}
                            className="min-w-0 break-words text-left text-xs font-semibold text-[#1557E8] [overflow-wrap:anywhere] hover:underline"
                          >
                            {docEntry.docTitle}
                          </button>
                          <span className="text-[11px] font-medium text-[#747B89]">
                            {docEntry.docType}
                          </span>
                        </div>
                        <p className="mt-1 break-words text-sm font-semibold leading-snug text-[#071A42] [overflow-wrap:anywhere]">
                          {docEntry.value}
                        </p>
                        {docEntry.originalOcrValue &&
                          docEntry.originalOcrValue !== docEntry.value && (
                            <p className="mt-1 text-[11px] text-[#747B89]">
                              Original OCR: <span className="line-through">{docEntry.originalOcrValue}</span>
                            </p>
                          )}
                      </div>
                    ))}
                  </div>

                  {/* Saved Resolution Audit Summary */}
                  {m.resolution && (
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 rounded-lg border border-[#E7EAF0] bg-[#F8FAFE] px-2.5 py-1.5 text-xs text-[#596273]">
                      <div>
                        <span className="font-semibold text-[#071A42]">Saved decision:</span>{" "}
                        {resolutionLabel || m.resolution.resolutionType}
                        {m.resolution.notes ? ` — "${m.resolution.notes}"` : ""}
                      </div>
                      {m.resolution.resolvedAt && (
                        <span>Updated {formatDateTime(m.resolution.resolvedAt)}</span>
                      )}
                    </div>
                  )}
                </Paper>
              );
            })}
          </div>
        )
      )}

      {/* Resolve Mismatch Modal */}
      <Dialog
        disableScrollLock
        open={Boolean(resolveTarget)}
        onClose={() => !resolutionSaving && setResolveTarget(null)}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle sx={{ fontWeight: 700, color: "#071A42" }}>
          {t("Resolve Mismatch")}: {resolveTarget?.fieldLabel}
        </DialogTitle>
        {resolveTarget && (
          <form onSubmit={handleConfirmResolution}>
            <DialogContent sx={{ display: "grid", gap: 2.5, pt: 1 }}>
              <div className="grid gap-3 sm:grid-cols-2">
                {resolveTarget.documents.map((docEntry) => (
                  <div
                    key={docEntry.docId}
                    className="rounded-xl border border-[#DCE6FA] bg-[#F8FAFE] p-3"
                  >
                    <p className="text-xs font-bold text-[#1557E8]">{docEntry.docTitle}</p>
                    <p className="mt-1 break-words text-sm font-bold text-[#071A42]">
                      {docEntry.value}
                    </p>
                    {docEntry.originalOcrValue &&
                      docEntry.originalOcrValue !== docEntry.value && (
                        <p className="mt-1 text-[11px] text-[#747B89]">
                          Original OCR: {docEntry.originalOcrValue}
                        </p>
                      )}
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-[#071A42]">
                  {t("Select how MngWell should handle this difference:")}
                </p>
                <div className="grid gap-2">
                  {RESOLUTION_OPTIONS.map((option) => {
                    const checked = selectedResolution === option.value;
                    return (
                      <label
                        key={option.value}
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${
                          checked
                            ? "border-[#1557E8] bg-[#EEF3FF]"
                            : "border-[#E7EAF0] bg-white hover:bg-[#F8FAFE]"
                        }`}
                      >
                        <input
                          type="radio"
                          name="mismatch-resolution"
                          value={option.value}
                          checked={checked}
                          onChange={() => setSelectedResolution(option.value)}
                          className="mt-1 accent-[#1557E8]"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#071A42]">{option.label}</p>
                          <p className="mt-0.5 text-xs text-[#596273]">{option.description}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Explicit Identity Reassignment when "Different people" selected */}
              {selectedResolution === "different_people" && (
                <div className="space-y-2 rounded-xl border border-[#DCE6FA] bg-[#F5F8FF] p-3.5">
                  <p className="text-xs font-bold text-[#071A42]">
                    {t("Assign each document to its actual owner:")}
                  </p>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {resolveTarget.documents.map((d) => (
                      <div key={d.docId} className="grid gap-2">
                        <TextField
                          select
                          size="small"
                          fullWidth
                          label={d.docTitle}
                          value={personAssignments[d.docId]?.relation || "unknown"}
                          onChange={(e) => setPersonAssignments((prev) => ({
                            ...prev,
                            [d.docId]: { relation: e.target.value, label: '' },
                          }))}
                          sx={{ backgroundColor: "#FFFFFF" }}
                        >
                          {IDENTITY_RELATION_OPTIONS.map((opt) => (
                            <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
                          ))}
                        </TextField>
                        <PersonIdentityChoice relation={personAssignments[d.docId]?.relation} people={report?.people} t={t}
                            value={personAssignments[d.docId]?.label} onChange={(value) => setPersonAssignments((prev) => ({
                              ...prev,
                              [d.docId]: { ...prev[d.docId], label: value },
                            }))} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Explicit OCR Correction sub-form */}
              {selectedResolution === "incorrect_ocr_extraction" &&
                EDITABLE_OCR_FIELDS.has(resolveTarget.fieldKey) && (
                  <div className="space-y-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#071A42]">
                      <Pencil className="h-4 w-4 text-[#B45309]" />
                      <span>{t("Explicit OCR Correction (Original OCR capture is preserved)")}</span>
                    </div>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <TextField
                        select
                        size="small"
                        fullWidth
                        label={t("Document to correct")}
                        value={ocrTargetDocId}
                        onChange={(e) => {
                          const id = e.target.value;
                          setOcrTargetDocId(id);
                          const other = resolveTarget.documents.find((d) => d.docId !== id);
                          if (other?.value) setOcrCorrectedValue(other.value);
                        }}
                        sx={{ backgroundColor: "#FFFFFF" }}
                      >
                        {resolveTarget.documents.map((d) => (
                          <MenuItem key={d.docId} value={d.docId}>
                            {d.docTitle} ({d.value})
                          </MenuItem>
                        ))}
                      </TextField>
                      <TextField
                        size="small"
                        fullWidth
                        required
                        label={t("Corrected value")}
                        value={ocrCorrectedValue}
                        onChange={(e) => setOcrCorrectedValue(e.target.value)}
                        sx={{ backgroundColor: "#FFFFFF" }}
                      />
                    </div>
                    <TextField
                      size="small"
                      fullWidth
                      label={t("Correction reason")}
                      value={ocrReason}
                      onChange={(e) => setOcrReason(e.target.value)}
                      sx={{ backgroundColor: "#FFFFFF" }}
                    />
                  </div>
                )}

              <TextField
                size="small"
                fullWidth
                multiline
                minRows={2}
                label={t("Review notes (optional)")}
                placeholder={t("Add context about this decision...")}
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
              />

              {resolveTarget.resolution?.history?.length > 0 && (
                <div className="rounded-xl border border-[#E7EAF0] bg-[#FBFCFE] p-3">
                  <p className="text-xs font-bold text-[#071A42]">{t("Decision audit trail")}</p>
                  <ul className="mt-1.5 space-y-1 text-[11px] text-[#596273]">
                    {resolveTarget.resolution.history.slice(-5).map((entry, idx) => (
                      <li key={idx}>
                        <strong className="text-[#071A42]">{entry.action}</strong> ({entry.status})
                        {entry.notes ? ` · ${entry.notes}` : ""}
                        {entry.timestamp ? ` · ${formatDateTime(entry.timestamp)}` : ""}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {resolutionError && <Alert severity="error">{resolutionError}</Alert>}
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
              <Button
                onClick={() => setResolveTarget(null)}
                disabled={resolutionSaving}
                variant="outlined"
                sx={{ textTransform: "none" }}
              >
                {t("Cancel")}
              </Button>
              <Button
                type="submit"
                variant="contained"
                disableElevation
                disabled={resolutionSaving}
                sx={{
                  backgroundColor: "#1557E8",
                  textTransform: "none",
                  fontWeight: 600,
                }}
              >
                {resolutionSaving ? t("Saving...") : t("Save Decision")}
              </Button>
            </DialogActions>
          </form>
        )}
      </Dialog>
    </div>
  );
}
