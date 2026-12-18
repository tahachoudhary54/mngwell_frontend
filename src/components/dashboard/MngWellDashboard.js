"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  apiFetch,
  clearAiSecuritySession,
  clearToken,
  getAiSecuritySession,
  getFolderUnlockSessions,
  getToken,
  removeFolderUnlockSession,
  setAiSecuritySession,
  setFolderUnlockSession,
} from "@/lib/api";
import { buildUnauthenticatedAssistantReply } from "@/lib/assistantPreview";
import {
  appendSpeechTranscript,
  createSpeechRecognitionSession,
  getSpeechRecognitionConstructor,
} from "@/lib/speechRecognition";
import { useLanguage } from "@/lib/i18n";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Chip from "@mui/material/Chip";
import Drawer from "@mui/material/Drawer";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import LinearProgress from "@mui/material/LinearProgress";
import IconButton from "@mui/material/IconButton";
import Divider from "@mui/material/Divider";
import Popover from "@mui/material/Popover";
import Tooltip from "@mui/material/Tooltip";
import Box from "@mui/material/Box";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import Typography from "@mui/material/Typography";
import {
  LayoutGrid,
  FolderOpen,
  Sparkles,
  Bell,
  BellRing,
  Compass,
  CreditCard,
  Search,
  Languages,
  Plus,
  Menu,
  X,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Clock,
  FileText,
  UploadCloud,
  ExternalLink,
  ShieldCheck,
  Archive,
  RefreshCw,
  Download,
  Trash2,
  Lock,
  GitFork,
  Info,
  LogOut,
  Users,
  GitBranch,
  MessageSquare,
  Receipt,
  ChevronRight,
  Calendar as CalendarIcon,
  Camera,
  Pencil,
  Unlock,
  FolderLock,
  ShieldAlert,
  Settings,
  Mic,
  Square,
} from "lucide-react";
import {
  PLANS_CONFIG,
  REMINDER_DAY_OPTIONS,
  INDIA_RENEWAL_GUIDES,
  SAMPLE_FOLDERS,
  createSampleDocuments,
  createDemoInsuranceDocument,
  TERMS_INFO,
} from "@/lib/mngwellData";
import {
  runDocumentOcr,
  normalizeImageForVision,
  extractPdfContent,
  DOCUMENT_TYPES,
  DOC_TYPE_FIELDS,
  calculateAgeFromDob,
  separateCareOfFromAddress,
} from "@/lib/documentOcr";
import { AiOcrScanExperience } from "@/components/dashboard/AiOcrScanExperience";
import { DocumentRelationshipGraph } from "@/components/dashboard/DocumentRelationshipGraph";
import {
  buildIdentityGroupAssignment,
  PersonIdentityChoice,
  ConsistencyDashboard,
  IDENTITY_RELATION_OPTIONS,
} from "@/components/dashboard/ConsistencyDashboard";
import { SecuritySettingsPanel } from "@/components/dashboard/SecuritySettingsPanel";
import { MarkdownMessage } from "@/components/dashboard/MarkdownMessage";
import WarrantyClaimAssistantModal from "@/components/dashboard/WarrantyClaimAssistantModal";
import FamilyGroupPanel from "@/components/dashboard/FamilyGroupPanel";

function isWarrantyEligibleDoc(doc) {
  if (!doc) return false;
  if (doc.docType === "Warranty") return true;
  return /(warranty|guarantee|appliance|electronics|laptop|phone|tv|ac\b|fridge|refrigerator|washing\s*machine)/i.test(
    `${doc.title || ""} ${doc.docType || ""}`
  );
}

const PAGE_INFO = {
  dashboard: {
    title: "Dashboard",
    summary:
      "Your home screen for everything important. See upcoming expiry dates, quick actions, and your monthly calendar at a glance.",
    tips: [
      "Upload a paper in one click",
      "Check Needs Attention for urgent renewals",
      "Click any highlighted date on the calendar",
    ],
  },
  documents: {
    title: "Documents & Folders",
    summary:
      "Store and organize all your papers in folders. Upload photos or PDFs and MngWell reads key details for you.",
    tips: [
      "Create folders for personal or family papers",
      "Click any paper to view or edit details",
      "Review any mismatched details flagged by MngWell",
    ],
  },
  family: {
    title: "Family Group",
    summary: "Share selected folders and papers with accepted family members while keeping personal documents private.",
    tips: ["Invite verified MngWell accounts", "Choose which members can access each shared item", "Review shared expiry dates"],
  },
  graph: {
    title: "Record Graph",
    summary:
      "See how your saved papers connect—like your car RC, insurance, and driving licence—or link any two records yourself.",
    tips: [
      "Click any document node to see its connections",
      "Filter by Same vehicle, Same holder, or Shared ID",
      "Link any two papers manually from the right panel",
    ],
  },
  assistant: {
    title: "Smart Helper",
    summary:
      "Ask questions about your own saved papers in plain words. Every answer shows which document it came from.",
    tips: [
      "Ask about expiry dates, policy numbers, or addresses",
      "Click the source link to open the original paper",
      "Start a new chat anytime",
    ],
  },
  reminders: {
    title: "Expiry & Reminders",
    summary:
      "Choose when and how MngWell reminds you before a document expires so you never miss a renewal.",
    tips: [
      "Pick 30, 7, or 2 days before expiry",
      "Turn on Email, Website, or WhatsApp reminders",
      "Click Save reminder settings after making changes",
    ],
  },
  notifications: {
    title: "Notifications",
    summary:
      "See your due renewal alerts and important updates from MngWell in one place.",
    tips: [
      "Check due expiry alerts at the top",
      "Open Renewal Help for step-by-step guidance",
    ],
  },
  renewal: {
    title: "Renewal Help",
    summary:
      "Follow simple step-by-step checklists and official links to renew common documents like passports, licences, and insurance.",
    tips: [
      "Pick a document guide to see steps and required papers",
      "Upload your renewed copy in Documents when done",
    ],
  },
  plans: {
    title: "Plans & Invoices",
    summary:
      "View your current plan, compare Free and Premium features, and check or download your invoices.",
    tips: [
      "Free includes 2 folders with up to 5 files each",
      "Premium unlocks family folders and WhatsApp reminders",
    ],
  },
  settings: {
    title: "Security & Privacy",
    summary:
      "Manage your separate MngWell Security Password, folder-level password locks, recovery options, and security access logs.",
    tips: [
      "Create a Security Password separate from your regular login password",
      "Enable password protection on sensitive folders",
      "Save your one-time Backup Recovery Key securely",
    ],
  },
};

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
  { id: "documents", label: "Documents & Folders", icon: FolderOpen },
  { id: "consistency", label: "Consistency", icon: ShieldAlert },
  { id: "family", label: "Family Group", icon: Users },
  { id: "graph", label: "Record Graph", icon: GitFork },
  { id: "assistant", label: "MngWell AI", icon: Sparkles },
  { id: "reminders", label: "Expiry & Reminders", icon: BellRing },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "renewal", label: "Renewal Help", icon: Compass },
  { id: "plans", label: "Plans & Invoices", icon: CreditCard },
  { id: "settings", label: "Security & Privacy", icon: Settings },
];
const cancelActionSx = {
  color: "#123B9B !important",
  border: "1px solid #AFC4F5 !important",
  backgroundColor: "#F1F5FF !important",
  textTransform: "none",
  "&:hover, &:focus-visible": {
    color: "#FFFFFF !important",
    borderColor: "#1557E8 !important",
    backgroundColor: "#1557E8 !important",
  },
};

function formatExpiryPhrase(daysLeft, t) {
  if (daysLeft === 0) return t("Expires today");
  if (daysLeft === 1) return t("Expires in 1 day");
  return `${t("Expires in")} ${daysLeft} ${t("days")}`;
}

function getExpiryGroup(expiryDate) {
  if (!expiryDate) return "up-to-date";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(expiryDate);
  exp.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return "expired";
  if (diffDays <= 30) return "due-soon";
  return "up-to-date";
}

function getDaysLeftLabel(expiryDate, t = (value) => value) {
  if (!expiryDate) return t("No expiry date");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(expiryDate);
  exp.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return `${t("Expired")} ${Math.abs(diffDays)} ${t("days ago")}`;
  if (diffDays === 0) return t("Expires today");
  return `${diffDays} ${t("days left")}`;
}

function formatSessionCountdown(totalSeconds) {
  const sec = Math.max(0, Math.floor(Number(totalSeconds || 0)));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function buildLocalPreviewConsistencyReport(documents, resolutions = []) {
  const active = documents.filter((d) => !d.status || d.status === "active");
  const resolutionMap = new Map((resolutions || []).map((r) => [r.pairKey, r]));
  const assigned = active.filter((d) => d.identityGroup?.status === "assigned");
  const unassignedDocuments = active
    .filter((d) => d.identityGroup?.status !== "assigned")
    .map((d) => ({
      docId: d.id,
      title: d.title,
      docType: d.docType || "Other",
      folderId: d.folderId,
      fullName: d.extractedFields?.fullName || "",
      dateOfBirth: d.extractedFields?.dateOfBirth || "",
      identityGroup: d.identityGroup || { id: "unknown", relation: "unknown", label: "Unknown / Unassigned", status: "unknown" },
    }));

  const groupsMap = new Map();
  for (const doc of assigned) {
    const gid = doc.identityGroup.id || doc.identityGroup.relation || "unknown";
    if (!groupsMap.has(gid)) {
      groupsMap.set(gid, {
        id: gid,
        label: doc.identityGroup.label || gid,
        relation: doc.identityGroup.relation || "other",
        documents: [],
      });
    }
    groupsMap.get(gid).documents.push(doc);
  }

  const fieldDefs = [
    ["fullName", "Full Name"],
    ["dateOfBirth", "Date of Birth"],
    ["mobileNumber", "Mobile Number"],
    ["address", "Address"],
    ["gender", "Gender"],
    ["fatherName", "Father's Name"],
    ["motherName", "Mother's Name"],
    ["email", "Email Address"],
    ["vehicleNumber", "Vehicle Registration Number"],
  ];

  const mismatches = [];
  const consistentFields = [];
  for (const group of groupsMap.values()) {
    for (const [fieldKey, fieldLabel] of fieldDefs) {
      const populated = group.documents.filter((d) => String(d.extractedFields?.[fieldKey] || "").trim());
      if (populated.length < 2) continue;
      let anyDiff = false;
      for (let i = 0; i < populated.length; i += 1) {
        for (let j = i + 1; j < populated.length; j += 1) {
          const left = populated[i];
          const right = populated[j];
          const valA = String(left.extractedFields[fieldKey]).trim();
          const valB = String(right.extractedFields[fieldKey]).trim();
          if (valA.toLowerCase() === valB.toLowerCase()) continue;
          anyDiff = true;
          const pairKey = `${[left.id, right.id].sort().join("::")}::${fieldKey}`;
          const saved = resolutionMap.get(pairKey) || null;
          mismatches.push({
            id: pairKey,
            pairKey,
            fieldKey,
            fieldLabel,
            identityGroupId: group.id,
            identityGroupLabel: group.label,
            identityRelation: group.relation,
            documents: [left, right].sort((a, b) => a.id.localeCompare(b.id)).map((d) => ({
              docId: d.id,
              docTitle: d.title,
              docType: d.docType || "Other",
              folderId: d.folderId,
              value: String(d.extractedFields[fieldKey]).trim(),
              originalOcrValue: String(d.originalOcrFields?.[fieldKey] || ""),
              confirmed: Boolean(d.confirmed),
            })),
            differenceKind: fieldKey === "fullName" ? "name_variation" : "value_difference",
            severity: fieldKey === "dateOfBirth" || fieldKey === "gender" ? "high" : "medium",
            isVariation: fieldKey === "fullName",
            possibleOcrError: !left.confirmed || !right.confirmed,
            explanation: `Different ${fieldLabel.toLowerCase()} values appear within ${group.label}.`,
            reviewStatus: saved?.status || "pending_review",
            resolution: saved,
          });
        }
      }
      if (!anyDiff) {
        consistentFields.push({
          id: `${group.id}::${fieldKey}`,
          fieldKey,
          fieldLabel,
          identityGroupId: group.id,
          identityGroupLabel: group.label,
          value: String(populated[0].extractedFields[fieldKey]).trim(),
          documents: populated.map((d) => ({ docId: d.id, docTitle: d.title, docType: d.docType })),
        });
      }
    }
  }

  return {
    summary: {
      totalDocumentsAnalysed: active.length,
      assignedDocumentsCount: assigned.length,
      unassignedDocumentsCount: unassignedDocuments.length,
      identityGroupsCount: groupsMap.size,
      consistentFieldsCount: consistentFields.length,
      mismatchesDetected: mismatches.length,
      pendingReviews: mismatches.filter((m) => m.reviewStatus === "pending_review" || m.reviewStatus === "reopened").length,
      resolvedMismatches: mismatches.filter((m) => m.reviewStatus === "resolved").length,
      ignoredMismatches: mismatches.filter((m) => m.reviewStatus === "ignored").length,
      missingFieldsCount: 0,
    },
    identityGroups: [...groupsMap.values()].map((g) => ({
      id: g.id,
      label: g.label,
      relation: g.relation,
      documentCount: g.documents.length,
    })),
    unassignedDocuments,
    consistentFields,
    mismatches,
    missingFields: [],
  };
}

function loadRazorpayCheckout() {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function MngWellDashboard() {
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();
  const uiLocale = language === "hi" ? "hi-IN" : language === "mr" ? "mr-IN" : "en-IN";
  const [activeTab, setActiveTab] = useState("dashboard");
  const [pageInfoAnchor, setPageInfoAnchor] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileBodyScrollState = useRef(null);
  const modalBodyScrollState = useRef(null);
  const dashboardScrollRef = useRef(null);

  const captureModalScrollState = useCallback(() => {
    const body = document.body;
    modalBodyScrollState.current = {
      scrollY: window.scrollY,
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
      overflow: body.style.overflow,
      mainOverflowY: dashboardScrollRef.current?.style.overflowY ?? "",
    };
  }, []);

  const openMobileMenu = () => {
    const body = document.body;
    mobileBodyScrollState.current = {
      scrollY: window.scrollY,
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
      overflow: body.style.overflow,
    };
    setMobileMenuOpen(true);
  };

  useEffect(() => {
    if (!mobileMenuOpen || !mobileBodyScrollState.current) return undefined;

    const body = document.body;
    const previousStyles = mobileBodyScrollState.current;
    body.style.position = "fixed";
    body.style.top = `-${previousStyles.scrollY}px`;
    body.style.width = "100%";
    body.style.overflow = "hidden";

    return () => {
      body.style.position = previousStyles.position;
      body.style.top = previousStyles.top;
      body.style.width = previousStyles.width;
      body.style.overflow = previousStyles.overflow;
      window.scrollTo(0, previousStyles.scrollY);
      mobileBodyScrollState.current = null;
    };
  }, [mobileMenuOpen]);

  // Authenticated account state (null = preview workspace)
  const [authUser, setAuthUser] = useState(null);
  const [adminInvoices, setAdminInvoices] = useState([]);
  const [platformAnnouncements, setPlatformAnnouncements] = useState([]);

  // Plan & Invoice state (Free default per Flow.md, preview session state)
  const [planId, setPlanId] = useState("free");
  const [planCatalog, setPlanCatalog] = useState(PLANS_CONFIG);
  const [renewalGuides, setRenewalGuides] = useState(INDIA_RENEWAL_GUIDES);
  const [invoices, setInvoices] = useState([]);

  // Folders & Documents state (starts empty so empty states are helpful & honest)
  const [folders, setFolders] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [reminderDrafts, setReminderDrafts] = useState({});
  const [savingReminderId, setSavingReminderId] = useState(null);
  const [selectedFolderId, setSelectedFolderId] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchActiveIndex, setSearchActiveIndex] = useState(-1);
  const [highlightedDocId, setHighlightedDocId] = useState(null);

  // Upload & OCR Review state (unsaved until user clicks Save Paper)
  const [uploadOpen, setUploadOpen] = useState(false);
  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [uploadStep, setUploadStep] = useState("pick"); // "pick" | "scanning" | "review"
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadType, setUploadType] = useState("");
  const [uploadFolderId, setUploadFolderId] = useState("");
  const [uploadExpiry, setUploadExpiry] = useState("");
  const [uploadExpiryCalculation, setUploadExpiryCalculation] = useState(null);
  const [uploadNameField, setUploadNameField] = useState("");
  const [uploadAddressField, setUploadAddressField] = useState("");
  const [uploadExtractedFields, setUploadExtractedFields] = useState({});
  const [uploadExtraFields, setUploadExtraFields] = useState([]);
  const [uploadCustomFields, setUploadCustomFields] = useState([]);
  const [uploadHiddenFields, setUploadHiddenFields] = useState([]);
  const [uploadPreviewUrl, setUploadPreviewUrl] = useState("");
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadFieldStatus, setUploadFieldStatus] = useState({});
  const [uploadScanning, setUploadScanning] = useState(false);
  const [uploadScanPhase, setUploadScanPhase] = useState("scanning");
  const [uploadScanProgressText, setUploadScanProgressText] = useState("");
  const [uploadOcrResult, setUploadOcrResult] = useState(null);
  const [uploadIdentityRelation, setUploadIdentityRelation] = useState("unknown");
  const [uploadIdentityLabel, setUploadIdentityLabel] = useState("");
  const [uploadSaving, setUploadSaving] = useState(false);
  const [uploadError, setUploadError] = useState("");

  // New Folder state
  const [newFolderName, setNewFolderName] = useState("");
  const [newFolderScope, setNewFolderScope] = useState("personal");
  const [folderError, setFolderError] = useState("");
  const [renameFolderTarget, setRenameFolderTarget] = useState(null);
  const [renameFolderName, setRenameFolderName] = useState("");
  const [folderRenaming, setFolderRenaming] = useState(false);
  const [renameFolderError, setRenameFolderError] = useState("");
  const [deleteFolderTarget, setDeleteFolderTarget] = useState(null);
  const [folderDeleting, setFolderDeleting] = useState(false);
  const [expandedMismatches, setExpandedMismatches] = useState({});
  const [detailDoc, setDetailDoc] = useState(null);
  const [detailIdentityRelation, setDetailIdentityRelation] = useState("unknown");
  const [detailIdentityLabel, setDetailIdentityLabel] = useState("");
  const [detailIdentityChanged, setDetailIdentityChanged] = useState(false);
  const [warrantyClaimDoc, setWarrantyClaimDoc] = useState(null);
  const [detailTitle, setDetailTitle] = useState("");
  const [detailExpiry, setDetailExpiry] = useState("");
  const [detailFields, setDetailFields] = useState({});
  const [detailCustomFields, setDetailCustomFields] = useState([]);
  const [detailHiddenFields, setDetailHiddenFields] = useState([]);
  const [detailSaving, setDetailSaving] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [documentDeleteTarget, setDocumentDeleteTarget] = useState(null);
  const [documentDeleting, setDocumentDeleting] = useState(false);
  const [demoInsuranceAdding, setDemoInsuranceAdding] = useState(false);

  // Cross-Document Consistency & Mismatch state
  const [consistencyReport, setConsistencyReport] = useState(null);
  const [consistencyLoading, setConsistencyLoading] = useState(false);
  const [consistencyError, setConsistencyError] = useState("");
  const [localResolutions, setLocalResolutions] = useState([]);

  // Renew & Archive state
  const [renewDoc, setRenewDoc] = useState(null);
  const [renewNewExpiry, setRenewNewExpiry] = useState("");
  const [renewNewTitle, setRenewNewTitle] = useState("");

  // Smart Helper Q&A state
  const [question, setQuestion] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const [chatSessions, setChatSessions] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [chatHistoryOpen, setChatHistoryOpen] = useState(false);
  const [clearChatHistoryOpen, setClearChatHistoryOpen] = useState(false);
  const chatScrollRef = useRef(null);
  const voiceRecognitionRef = useRef(null);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [voiceListening, setVoiceListening] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState(null);

  // Security Password & Folder Protection state
  const [securityStatus, setSecurityStatus] = useState(null);
  const [aiUnlockedUntil, setAiUnlockedUntil] = useState(() => {
    const s = typeof window !== "undefined" ? getAiSecuritySession() : null;
    return s?.expiresAt || null;
  });
  const [aiRemainingSeconds, setAiRemainingSeconds] = useState(() => {
    const s = typeof window !== "undefined" ? getAiSecuritySession() : null;
    if (!s?.expiresAt) return 0;
    return Math.max(0, Math.ceil((Date.parse(s.expiresAt) - Date.now()) / 1000));
  });
  const [aiVerifyOpen, setAiVerifyOpen] = useState(false);
  const [aiVerifyReason, setAiVerifyReason] = useState("");
  const [aiVerifyPassword, setAiVerifyPassword] = useState("");
  const [aiVerifyError, setAiVerifyError] = useState("");
  const [aiVerifyLoading, setAiVerifyLoading] = useState(false);
  const [pendingAiQuestion, setPendingAiQuestion] = useState("");

  const [unlockFolderTarget, setUnlockFolderTarget] = useState(null);
  const [unlockFolderPassword, setUnlockFolderPassword] = useState("");
  const [unlockFolderError, setUnlockFolderError] = useState("");
  const [unlockFolderLoading, setUnlockFolderLoading] = useState(false);

  const [unprotectFolderTarget, setUnprotectFolderTarget] = useState(null);
  const [unprotectPassword, setUnprotectPassword] = useState("");
  const [unprotectError, setUnprotectError] = useState("");
  const [unprotectLoading, setUnprotectLoading] = useState(false);

  // Feedback banner & notifications
  const [banner, setBanner] = useState(null);
  const [planLoading, setPlanLoading] = useState(false);
  const [planNotice, setPlanNotice] = useState(null);
  const [websiteReminders, setWebsiteReminders] = useState([]);
  const [familyInvitations, setFamilyInvitations] = useState([]);
  const [renewalToast, setRenewalToast] = useState("");
  const [invoiceToast, setInvoiceToast] = useState("");
  const websiteReminderIdsRef = useRef(null);
  const familyInvitationIdsRef = useRef(null);
  const invoiceIdsRef = useRef(null);
  const notificationCount = websiteReminders.length + familyInvitations.length;

  const dashboardModalOpen = Boolean(
    uploadOpen || newFolderOpen || chatHistoryOpen || clearChatHistoryOpen ||
    detailDoc || documentDeleteTarget || renameFolderTarget || deleteFolderTarget ||
    renewDoc || aiVerifyOpen || unlockFolderTarget || unprotectFolderTarget
  );

  useEffect(() => {
    if (!aiUnlockedUntil) return undefined;
    const tick = () => {
      const rem = Math.max(0, Math.ceil((Date.parse(aiUnlockedUntil) - Date.now()) / 1000));
      setAiRemainingSeconds(rem);
      if (rem <= 0) {
        clearAiSecuritySession();
        setAiUnlockedUntil(null);
      }
    };
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [aiUnlockedUntil]);

  useEffect(() => {
    if (!dashboardModalOpen) return undefined;
    if (!modalBodyScrollState.current) captureModalScrollState();

    const body = document.body;
    const main = dashboardScrollRef.current;
    const previous = modalBodyScrollState.current;

    // Freeze the document and dashboard scroll region for every dialog,
    // including on mobile browsers that allow background touch scrolling.
    body.style.position = "fixed";
    body.style.top = `-${previous.scrollY}px`;
    body.style.width = "100%";
    body.style.overflow = "hidden";
    if (main) main.style.overflowY = "hidden";

    return () => {
      body.style.position = previous.position;
      body.style.top = previous.top;
      body.style.width = previous.width;
      body.style.overflow = previous.overflow;
      if (main) main.style.overflowY = previous.mainOverflowY;
      window.scrollTo(0, previous.scrollY);
      modalBodyScrollState.current = null;
    };
  }, [dashboardModalOpen, captureModalScrollState]);

  const searchSuggestionsOpen = Boolean(searchFocused && searchQuery.trim());
  const overlayScrollLocked = Boolean(searchSuggestionsOpen || pageInfoAnchor);

  useEffect(() => {
    if (!overlayScrollLocked || dashboardModalOpen) return undefined;

    const body = document.body;
    const main = dashboardScrollRef.current;
    const previous = {
      scrollY: window.scrollY,
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
      overflow: body.style.overflow,
      mainOverflowY: main?.style.overflowY ?? "",
    };

    body.style.position = "fixed";
    body.style.top = `-${previous.scrollY}px`;
    body.style.width = "100%";
    body.style.overflow = "hidden";
    if (main) main.style.overflowY = "hidden";

    return () => {
      body.style.position = previous.position;
      body.style.top = previous.top;
      body.style.width = previous.width;
      body.style.overflow = previous.overflow;
      if (main) main.style.overflowY = previous.mainOverflowY;
      window.scrollTo(0, previous.scrollY);
    };
  }, [overlayScrollLocked, dashboardModalOpen]);

  useEffect(() => {
    const token = getToken();
    if (!token) return;

    let cancelled = false;
    async function loadAccountData() {
      try {
        const me = await apiFetch("/api/auth/me");
        if (cancelled) return;
        if (me.user?.role === "admin") {
          window.location.replace("/admin");
          return;
        }
        setAuthUser(me.user);
        if (["en", "hi", "mr"].includes(me.user.preferences?.language)) {
          setLanguage(me.user.preferences.language);
        }
        setPlanId(me.user.planId || "free");

        const [foldersRes, docsRes, invRes, plansRes, guidesRes, announcementsRes, secRes, consistencyRes] = await Promise.all([
          apiFetch("/api/folders"),
          apiFetch("/api/documents"),
          apiFetch("/api/plans/invoices"),
          apiFetch("/api/plans"),
          apiFetch("/api/plans/renewal-guides"),
          apiFetch("/api/notifications"),
          apiFetch("/api/security/status").catch(() => null),
          apiFetch("/api/consistency").catch(() => {
            setConsistencyError("Could not load saved consistency results. Please retry.");
            return null;
          }),
        ]);
        if (cancelled) return;
        if (consistencyRes) setConsistencyReport(consistencyRes);

        if (secRes) {
          setSecurityStatus(secRes);
          if (secRes.aiSession?.active && secRes.aiSession?.expiresAt) {
            setAiUnlockedUntil(secRes.aiSession.expiresAt);
            setAiRemainingSeconds(Number(secRes.aiSession.remainingSeconds || 0));
          } else {
            clearAiSecuritySession();
            setAiUnlockedUntil(null);
            setAiRemainingSeconds(0);
          }
        }
        setFolders(
          (foldersRes.folders || []).map((f) => ({
            id: f.id || String(f._id),
            name: f.name,
            scope: f.scope,
            isProtected: Boolean(f.isProtected),
            protectedAt: f.protectedAt || null,
            unlocked: Boolean(f.unlocked),
            fileCount: f.fileCount ?? 0,
          }))
        );
        setDocuments(
          (docsRes.documents || []).map((d) => ({
            ...d,
            id: d.id || String(d._id),
            folderId: String(d.folderId),
            extractedConfidence: d.confirmed ? "Confirmed" : "Needs your check",
            uploadedAt: (d.createdAt || d.uploadedAt || "").slice(0, 10),
          }))
        );
        setInvoices(invRes.invoices || []);
        invoiceIdsRef.current = new Set((invRes.invoices || []).map((invoice) => String(invoice._id || invoice.id)));
        if (plansRes.plans?.length) {
          setPlanCatalog((current) => Object.fromEntries(plansRes.plans.map((plan) => {
            const existing = current[plan.id] || {};
            const priceLabel = plan.price !== null && plan.price !== undefined ? `₹${Number(plan.price).toLocaleString("en-IN")}${plan.billingPeriod ? ` / ${plan.billingPeriod}` : ""}` : plan.priceLabel || existing.priceLabel;
            return [plan.id, { ...existing, ...plan, priceLabel, summary: plan.description || plan.summary || existing.summary, whatsappAllowed: plan.whatsappRemindersAllowed ?? plan.whatsappAllowed ?? existing.whatsappAllowed }];
          })));
        }
        if (guidesRes.guides?.length) setRenewalGuides(guidesRes.guides);
        setPlatformAnnouncements(announcementsRes.announcements || []);
        const dueWebsiteReminders = announcementsRes.expiryReminders || [];
        const invitations = announcementsRes.familyInvitations || [];
        setWebsiteReminders(dueWebsiteReminders);
        setFamilyInvitations(invitations);
        websiteReminderIdsRef.current = new Set(dueWebsiteReminders.map((reminder) => reminder.id));
        familyInvitationIdsRef.current = new Set(invitations.map((invitation) => invitation.id));
        if (invitations.length && !dueWebsiteReminders.length) {
          setBanner({ type: "info", text: `Family Group invitation from ${invitations[0].inviterName} to join ${invitations[0].groupName}. Open Notifications to respond.` });
        }
        if (dueWebsiteReminders.length) {
          const firstReminder = dueWebsiteReminders[0];
          setBanner({
            type: "warning",
            text: `${t("Renewal reminder:")} "${firstReminder.title}" ${formatExpiryPhrase(firstReminder.daysLeft, t)}.${dueWebsiteReminders.length > 1 ? ` ${dueWebsiteReminders.length - 1} ${t(dueWebsiteReminders.length > 2 ? "more reminders" : "more reminder")} ${t("also due.")}` : ""}`,
          });
        }

        if (me.user.role === "admin") {
          const adminRes = await apiFetch("/api/plans/admin/invoices");
          if (!cancelled) setAdminInvoices(adminRes.invoices || []);
        }
      } catch {
        // Keep preview workspace usable if token expired or backend is offline
      }
    }
    loadAccountData();
    return () => {
      cancelled = true;
    };
  }, [setLanguage]);

  useEffect(() => () => {
    if (uploadPreviewUrl) URL.revokeObjectURL(uploadPreviewUrl);
  }, [uploadPreviewUrl]);

  useEffect(() => {
    if (activeTab !== "assistant" || !chatScrollRef.current) return;
    chatScrollRef.current.scrollTo({
      top: chatScrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [activeTab, aiLoading, chatHistory]);

  useEffect(() => {
    setSpeechSupported(Boolean(getSpeechRecognitionConstructor(window)));
  }, []);

  useEffect(() => {
    if (activeTab === "assistant" || !voiceRecognitionRef.current) return;
    voiceRecognitionRef.current.cleanup();
    voiceRecognitionRef.current = null;
    setVoiceListening(false);
    setVoiceMessage(null);
  }, [activeTab]);

  useEffect(() => () => {
    voiceRecognitionRef.current?.cleanup();
    voiceRecognitionRef.current = null;
  }, []);

  const toggleVoiceInput = () => {
    if (voiceListening) {
      voiceRecognitionRef.current?.stop();
      return;
    }

    const Recognition = getSpeechRecognitionConstructor(window);
    if (!Recognition) {
      setVoiceMessage({ type: "error", text: t("Voice input is not supported in this browser.") });
      return;
    }

    voiceRecognitionRef.current?.cleanup();
    setVoiceMessage(null);
    let receivedTranscript = false;
    const session = createSpeechRecognitionSession(Recognition, {
      language: uiLocale,
      onTranscript: (transcript) => {
        receivedTranscript = true;
        setQuestion((current) => appendSpeechTranscript(current, transcript));
      },
      onListeningChange: (listening) => {
        setVoiceListening(listening);
        if (listening) {
          setVoiceMessage({ type: "listening", text: t("Listening. Speak now, then tap the microphone to stop.") });
        } else if (receivedTranscript) {
          setVoiceMessage({ type: "success", text: t("Speech added to your draft. Review it before sending.") });
        }
      },
      onError: (message) => setVoiceMessage({ type: "error", text: t(message) }),
    });
    voiceRecognitionRef.current = session;
    if (!session.start()) voiceRecognitionRef.current = null;
  };

  const handleSignOut = () => {
    clearToken();
    setAuthUser(null);
    setSecurityStatus(null);
    setAiUnlockedUntil(null);
    setAiRemainingSeconds(0);
    setAdminInvoices([]);
    setFolders([]);
    setDocuments([]);
    setInvoices([]);
    invoiceIdsRef.current = null;
    setInvoiceToast("");
    setPlanId("free");
    setBanner(null);
    router.replace("/login");
  };

  const handleLanguageChange = async (event) => {
    const nextLanguage = event.target.value;
    setLanguage(nextLanguage);
    if (!authUser) return;
    try {
      const result = await apiFetch("/api/auth/me/preferences", {
        method: "PATCH",
        body: JSON.stringify({ language: nextLanguage }),
      });
      if (result.user) setAuthUser(result.user);
    } catch {
      setBanner({ type: "error", text: t("Language could not be saved. Try again.") });
    }
  };

  const currentPlan = planCatalog[planId] || PLANS_CONFIG[planId];
  const activeDocs = useMemo(
    () => documents.filter((d) => d.status === "active"),
    [documents]
  );
  const archivedDocs = useMemo(
    () => documents.filter((d) => d.status === "archived"),
    [documents]
  );

  const expiredDocs = useMemo(
    () => activeDocs.filter((d) => getExpiryGroup(d.expiryDate) === "expired"),
    [activeDocs]
  );
  const dueSoonDocs = useMemo(
    () => activeDocs.filter((d) => getExpiryGroup(d.expiryDate) === "due-soon"),
    [activeDocs]
  );
  const upToDateDocs = useMemo(
    () => activeDocs.filter((d) => getExpiryGroup(d.expiryDate) === "up-to-date"),
    [activeDocs]
  );
  const unconfirmedDocs = useMemo(
    () => activeDocs.filter((d) => !d.confirmed),
    [activeDocs]
  );
  const effectiveConsistencyReport = useMemo(() => {
    if (authUser) {
      return consistencyReport;
    }
    return buildLocalPreviewConsistencyReport(documents, localResolutions);
  }, [authUser, consistencyReport, documents, localResolutions]);

  const mismatches = useMemo(
    () =>
      (effectiveConsistencyReport?.mismatches || [])
        .filter((m) => m.reviewStatus === "pending_review" || m.reviewStatus === "reopened")
        .map((m) => ({
          id: m.id,
          field: `${m.fieldLabel} (${m.identityGroupLabel})`,
          entries: (m.documents || []).map((d) => ({
            docId: d.docId,
            docTitle: d.docTitle,
            value: d.value,
          })),
        })),
    [effectiveConsistencyReport]
  );

  const filteredDocs = useMemo(() => {
    return activeDocs.filter((doc) => {
      const matchFolder =
        selectedFolderId === "all" || doc.folderId === selectedFolderId;
      const q = searchQuery.trim().toLowerCase();
      const searchable = [
        doc.title,
        doc.docType,
        ...Object.values(doc.extractedFields || {}).flatMap((value) =>
          Array.isArray(value) ? value : [value]
        ),
      ]
        .filter((value) => typeof value === "string" || typeof value === "number")
        .join(" ")
        .toLowerCase();
      const matchSearch = !q || searchable.includes(q);
      return matchFolder && matchSearch;
    });
  }, [activeDocs, selectedFolderId, searchQuery]);

  const dashboardSearchSuggestions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return [];

    const matchingDocs = activeDocs
      .filter((doc) => {
        const searchable = [
          doc.title,
          doc.docType,
          ...Object.values(doc.extractedFields || {}).flatMap((value) =>
            Array.isArray(value) ? value : [value]
          ),
        ]
          .filter((value) => typeof value === "string" || typeof value === "number")
          .join(" ")
          .toLowerCase();
        return searchable.includes(query);
      })
      .slice(0, 5)
      .map((doc) => ({
        id: doc.id,
        kind: "document",
        title: doc.title,
        subtitle: `${doc.docType || "Paper"}${doc.extractedFields?.documentNumber ? ` · ${doc.extractedFields.documentNumber}` : ""}`,
        folderId: doc.folderId,
        fileUrl: doc.fileUrl || null,
        isPdf: Boolean(
          doc.fileName?.toLowerCase().endsWith(".pdf") ||
            doc.fileUrl?.toLowerCase().endsWith(".pdf")
        ),
      }));

    const matchingFolders = folders
      .filter((folder) => folder.name.toLowerCase().includes(query))
      .slice(0, 3)
      .map((folder) => ({
        id: folder.id,
        kind: "folder",
        title: folder.name,
        subtitle: folder.scope === "family" ? "Family folder" : "Personal folder",
      }));

    return [...matchingDocs, ...matchingFolders].slice(0, 6);
  }, [activeDocs, folders, searchQuery]);

  const selectDashboardSearchSuggestion = (suggestion) => {
    setSearchFocused(false);
    setSearchActiveIndex(-1);
    setSearchQuery("");
    setActiveTab("documents");
    if (suggestion.kind === "folder") {
      const targetFolder = folders.find((f) => f.id === suggestion.id);
      if (targetFolder) {
        handleOpenFolder(targetFolder);
      } else {
        setSelectedFolderId(suggestion.id);
      }
      return;
    }

    const docFolder = folders.find((f) => f.id === suggestion.folderId);
    if (docFolder?.isProtected && !getFolderUnlockSessions()[docFolder.id]) {
      setUnlockFolderTarget(docFolder);
      setUnlockFolderPassword("");
      setUnlockFolderError("");
      return;
    }
    setSelectedFolderId(suggestion.folderId || "all");
    setHighlightedDocId(suggestion.id);
    window.setTimeout(() => {
      document.getElementById(`document-card-${suggestion.id}`)?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 80);
  };

  const handleDashboardSearchKeyDown = (event) => {
    if (event.key === "Escape") {
      setSearchFocused(false);
      setSearchActiveIndex(-1);
      return;
    }
    if (event.key === "ArrowDown" && dashboardSearchSuggestions.length) {
      event.preventDefault();
      setSearchActiveIndex((current) => (current + 1) % dashboardSearchSuggestions.length);
      return;
    }
    if (event.key === "ArrowUp" && dashboardSearchSuggestions.length) {
      event.preventDefault();
      setSearchActiveIndex((current) =>
        current <= 0 ? dashboardSearchSuggestions.length - 1 : current - 1
      );
      return;
    }
    if (event.key === "Enter" && searchQuery.trim()) {
      event.preventDefault();
      if (searchActiveIndex >= 0 && dashboardSearchSuggestions[searchActiveIndex]) {
        selectDashboardSearchSuggestion(dashboardSearchSuggestions[searchActiveIndex]);
      } else {
        setSelectedFolderId("all");
        setActiveTab("documents");
        setSearchFocused(false);
        setSearchActiveIndex(-1);
      }
    }
  };

  // Calendar values for current month
  const calendarMeta = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const monthLabel = now.toLocaleDateString(uiLocale, {
      month: "long",
      year: "numeric",
    });
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const expiryDays = new Map();
    activeDocs.forEach((doc) => {
      if (!doc.expiryDate) return;
      const expiry = new Date(doc.expiryDate);
      if (expiry.getFullYear() !== year || expiry.getMonth() !== month) return;
      const day = expiry.getDate();
      expiryDays.set(day, [...(expiryDays.get(day) || []), doc.title]);
    });
    return {
      monthLabel,
      firstDay,
      daysInMonth,
      todayDate: now.getDate(),
      expiryDays,
    };
  }, [activeDocs, uiLocale]);

  const refreshConsistencyReport = useCallback(async () => {
    if (!authUser) return;
    setConsistencyLoading(true);
    setConsistencyError("");
    try {
      const data = await apiFetch("/api/consistency");
      setConsistencyReport(data);
    } catch (err) {
      setConsistencyError(err?.message || "Could not refresh consistency analysis.");
    } finally {
      setConsistencyLoading(false);
    }
  }, [authUser]);

  const handleAssignIdentity = async (docId, identityGroup) => {
    if (authUser) {
      const data = await apiFetch(`/api/consistency/documents/${docId}/identity`, {
        method: "PATCH",
        body: JSON.stringify(identityGroup),
      });
      setConsistencyReport(data);
      setDocuments((prev) =>
        prev.map((doc) =>
          doc.id === docId ? { ...doc, identityGroup: data.document?.identityGroup || identityGroup } : doc
        )
      );
      return;
    }
    setDocuments((prev) =>
      prev.map((doc) => (doc.id === docId ? { ...doc, identityGroup } : doc))
    );
  };

  const handleResolveMismatch = async ({
    documentIds,
    fieldKey,
    fieldLabel,
    resolutionType,
    notes,
    identityUpdates = [],
  }) => {
    if (authUser) {
      const data = await apiFetch("/api/consistency/resolutions", {
        method: "POST",
        body: JSON.stringify({
          documentIds,
          fieldKey,
          fieldLabel,
          resolutionType,
          notes,
          identityUpdates,
        }),
      });
      setConsistencyReport(data);
      if (identityUpdates.length > 0) {
        const updateMap = new Map(identityUpdates.map((u) => [u.docId, u]));
        setDocuments((prev) =>
          prev.map((d) => (updateMap.has(d.id) ? { ...d, identityGroup: updateMap.get(d.id) } : d))
        );
      }
      return;
    }
    const pairKey = `${[...documentIds].sort().join("::")}::${fieldKey}`;
    const nextStatus = resolutionType === "ignore_or_review_later" ? "ignored" : "resolved";
    setLocalResolutions((prev) => [
      ...prev.filter((r) => r.pairKey !== pairKey),
      { pairKey, resolutionType, status: nextStatus, notes, resolvedAt: new Date().toISOString() },
    ]);
    if (identityUpdates.length > 0) {
      const updateMap = new Map(identityUpdates.map((u) => [u.docId, u]));
      setDocuments((prev) =>
        prev.map((d) => (updateMap.has(d.id) ? { ...d, identityGroup: updateMap.get(d.id) } : d))
      );
    }
  };

  const handleReopenResolution = async (resolutionId) => {
    if (authUser) {
      const data = await apiFetch(`/api/consistency/resolutions/${resolutionId}/reopen`, {
        method: "POST",
        body: JSON.stringify({ notes: "Reopened from Consistency Dashboard" }),
      });
      setConsistencyReport(data);
      return;
    }
    setLocalResolutions((prev) =>
      prev.map((r) => (r.pairKey === resolutionId ? { ...r, status: "reopened" } : r))
    );
  };

  const handleCorrectOcr = async ({ docId, fieldKey, correctedValue, reason }) => {
    if (authUser) {
      const data = await apiFetch(`/api/consistency/documents/${docId}/correct-ocr`, {
        method: "POST",
        body: JSON.stringify({ fieldKey, correctedValue, reason }),
      });
      setConsistencyReport(data);
      setDocuments((prev) =>
        prev.map((d) =>
          d.id === docId
            ? {
                ...d,
                extractedFields: data.document?.extractedFields || {
                  ...d.extractedFields,
                  [fieldKey]: correctedValue,
                },
                originalOcrFields: data.document?.originalOcrFields || d.originalOcrFields,
              }
            : d
        )
      );
      return;
    }
    setDocuments((prev) =>
      prev.map((d) =>
        d.id === docId
          ? {
              ...d,
              originalOcrFields: d.originalOcrFields || { ...d.extractedFields },
              extractedFields: { ...d.extractedFields, [fieldKey]: correctedValue },
            }
          : d
      )
    );
  };

  const refreshFoldersAndDocs = useCallback(async () => {
    if (!authUser) return;
    const [foldersRes, docsRes, secRes, consistencyRes] = await Promise.all([
      apiFetch("/api/folders"),
      apiFetch("/api/documents"),
      apiFetch("/api/security/status").catch(() => null),
      apiFetch("/api/consistency").catch(() => null),
    ]);
    if (secRes) setSecurityStatus(secRes);
    if (consistencyRes) setConsistencyReport(consistencyRes);
    setFolders(
      (foldersRes.folders || []).map((f) => ({
        id: f.id || String(f._id),
        name: f.name,
        scope: f.scope,
        isProtected: Boolean(f.isProtected),
        protectedAt: f.protectedAt || null,
        unlocked: Boolean(f.unlocked),
        fileCount: f.fileCount ?? 0,
      }))
    );
    setDocuments(
      (docsRes.documents || []).map((d) => ({
        ...d,
        id: d.id || String(d._id),
        folderId: String(d.folderId),
        extractedConfidence: d.confirmed ? "Confirmed" : "Needs your check",
        uploadedAt: (d.createdAt || d.uploadedAt || "").slice(0, 10),
      }))
    );
  }, [authUser]);

  const handleOpenFolder = (folder) => {
    if (!folder) return;
    const folderSessions = getFolderUnlockSessions();
    if (folder.isProtected && !folderSessions[folder.id]) {
      setUnlockFolderTarget(folder);
      setUnlockFolderPassword("");
      setUnlockFolderError("");
      return;
    }
    setSelectedFolderId(folder.id);
  };

  const handleUnlockFolderSubmit = async (e) => {
    e.preventDefault();
    if (!unlockFolderTarget || unlockFolderLoading) return;
    setUnlockFolderError("");
    setUnlockFolderLoading(true);
    try {
      const targetId = unlockFolderTarget.id;
      const res = await apiFetch(`/api/folders/${targetId}/unlock`, {
        method: "POST",
        body: JSON.stringify({ password: unlockFolderPassword }),
      });
      if (res.folderToken) {
        setFolderUnlockSession(targetId, res.folderToken, res.expiresAt);
      }
      await refreshFoldersAndDocs();
      setUnlockFolderTarget(null);
      setUnlockFolderPassword("");
      setActiveTab("documents");
      setSelectedFolderId(targetId);
      setBanner({
        type: "success",
        text: `Folder "${unlockFolderTarget.name}" unlocked for 10 minutes.`,
      });
    } catch (err) {
      setUnlockFolderError(err.message || "Incorrect security password.");
    } finally {
      setUnlockFolderLoading(false);
    }
  };

  const handleLockProtectedFolder = (folderId) => {
    removeFolderUnlockSession(folderId);
    setDocuments((prev) => prev.filter((doc) => doc.folderId !== folderId));
    setFolders((prev) =>
      prev.map((f) => (f.id === folderId ? { ...f, unlocked: false } : f))
    );
    if (selectedFolderId === folderId) setSelectedFolderId("all");
    setBanner({
      type: "info",
      text: "Folder locked. Its documents are hidden until unlocked again.",
    });
  };

  const handleToggleFolderProtection = async (folder, enable) => {
    if (!authUser) {
      setBanner({
        type: "info",
        text: "Sign in to enable password protection on folders.",
      });
      return;
    }
    if (!securityStatus?.hasSecurityPassword) {
      setBanner({
        type: "warning",
        text: "Create a MngWell Security Password in Security & Privacy Settings before protecting folders.",
      });
      setActiveTab("settings");
      return;
    }
    if (!enable) {
      setUnprotectFolderTarget(folder);
      setUnprotectPassword("");
      setUnprotectError("");
      return;
    }
    try {
      await apiFetch(`/api/folders/${folder.id}/protection`, {
        method: "PATCH",
        body: JSON.stringify({ enabled: true }),
      });
      removeFolderUnlockSession(folder.id);
      if (selectedFolderId === folder.id) setSelectedFolderId("all");
      await refreshFoldersAndDocs();
      setBanner({
        type: "success",
        text: `Folder "${folder.name}" is now password-protected and locked.`,
      });
    } catch (err) {
      setBanner({ type: "error", text: err.message });
    }
  };

  const handleConfirmDisableProtection = async (e) => {
    e.preventDefault();
    if (!unprotectFolderTarget || unprotectLoading) return;
    setUnprotectError("");
    setUnprotectLoading(true);
    try {
      await apiFetch(`/api/folders/${unprotectFolderTarget.id}/protection`, {
        method: "PATCH",
        body: JSON.stringify({ enabled: false, password: unprotectPassword }),
      });
      removeFolderUnlockSession(unprotectFolderTarget.id);
      await refreshFoldersAndDocs();
      setBanner({
        type: "success",
        text: `Password protection disabled for "${unprotectFolderTarget.name}".`,
      });
      setUnprotectFolderTarget(null);
      setUnprotectPassword("");
    } catch (err) {
      setUnprotectError(err.message || "Incorrect security password.");
    } finally {
      setUnprotectLoading(false);
    }
  };

  const jumpToDocument = (docId, folderId = null) => {
    const existingDoc = documents.find((d) => String(d.id) === String(docId));
    const resolvedFolderId = folderId || existingDoc?.folderId;
    const docFolder = resolvedFolderId
      ? folders.find((f) => f.id === String(resolvedFolderId))
      : null;
    if (docFolder?.isProtected && !getFolderUnlockSessions()[docFolder.id]) {
      setActiveTab("documents");
      setUnlockFolderTarget(docFolder);
      setUnlockFolderPassword("");
      setUnlockFolderError("");
      setBanner({
        type: "info",
        text: `Unlock "${docFolder.name}" to view this document.`,
      });
      return;
    }
    if (resolvedFolderId) setSelectedFolderId(String(resolvedFolderId));
    setHighlightedDocId(docId);
    setActiveTab("documents");
  };

  const handleLoadSampleData = () => {
    setFolders(SAMPLE_FOLDERS);
    setDocuments(createSampleDocuments());
    setSelectedFolderId("all");
    setBanner({
      type: "info",
      text: "Sample records loaded for preview. You can edit, confirm dates, test mismatches, or clear all data anytime.",
    });
  };

  const handleAddDemoInsurance = async () => {
    if (demoInsuranceAdding) return;
    setDemoInsuranceAdding(true);
    try {
      const unlockSessions = getFolderUnlockSessions();
      const hasCapacity = (folder) => {
        if (currentPlan.folderFileLimit === null) return true;
        const count = documents.filter(
          (doc) => doc.folderId === folder.id && doc.status !== "archived"
        ).length;
        return count < currentPlan.folderFileLimit;
      };
      const isUnlockedFolder = (folder) =>
        !folder.isProtected || Boolean(unlockSessions[folder.id]);

      const unlockedFolders = folders.filter(isUnlockedFolder);
      const selectedFolder =
        selectedFolderId !== "all"
          ? folders.find((f) => f.id === selectedFolderId)
          : null;

      let targetFolder =
        (selectedFolder && isUnlockedFolder(selectedFolder) && hasCapacity(selectedFolder)
          ? selectedFolder
          : null) ||
        unlockedFolders.find((f) => /insur|vehicle|health|personal/i.test(f.name) && hasCapacity(f)) ||
        unlockedFolders.find(hasCapacity) ||
        null;

      if (!targetFolder && folders.length === 0) {
        if (authUser) {
          const createdFolderRes = await apiFetch("/api/folders", {
            method: "POST",
            body: JSON.stringify({ name: "Vehicles & Insurance", scope: "personal" }),
          });
          const f = createdFolderRes.folder;
          targetFolder = {
            id: String(f._id || f.id),
            name: f.name,
            scope: f.scope,
            isProtected: Boolean(f.isProtected),
          };
        } else {
          targetFolder = { id: "f-vehicles", name: "Vehicles & Insurance", scope: "personal" };
        }
        setFolders((prev) => [targetFolder, ...prev]);
      }

      if (!targetFolder) {
        setBanner({
          type: "warning",
          text:
            folders.length > 0 && unlockedFolders.length === 0
              ? "Unlock a folder first before adding the demo insurance document."
              : `Your ${currentPlan.name} folder limit (${currentPlan.folderFileLimit} active files per folder) is full. Remove a file or upgrade your plan.`,
        });
        return;
      }

      const demoDoc = createDemoInsuranceDocument({
        folderId: targetFolder.id,
        holderName: authUser?.name || "Aarav Sharma",
      });

      let savedDoc = demoDoc;
      if (authUser) {
        const formData = new FormData();
        formData.append("folderId", targetFolder.id);
        formData.append("title", demoDoc.title);
        formData.append("docType", demoDoc.docType);
        formData.append("expiryDate", demoDoc.expiryDate);
        formData.append("fullName", demoDoc.extractedFields.fullName);
        formData.append("mobileNumber", demoDoc.extractedFields.mobileNumber);
        formData.append("address", demoDoc.extractedFields.address);
        formData.append("documentNumber", demoDoc.extractedFields.documentNumber);
        formData.append("customFields", JSON.stringify(demoDoc.extractedFields.customFields));
        formData.append("ocrText", demoDoc.ocrText);
        formData.append("pages", JSON.stringify(demoDoc.pages));

        const res = await apiFetch("/api/documents", {
          method: "POST",
          body: formData,
        });
        const d = res.document;
        savedDoc = {
          ...d,
          id: String(d._id || d.id),
          folderId: String(d.folderId),
          extractedConfidence: d.confirmed ? "Confirmed" : "Needs your check",
          uploadedAt: (d.createdAt || new Date().toISOString()).slice(0, 10),
        };
      }

      setDocuments((prev) => [savedDoc, ...prev]);
      if (authUser) {
        await Promise.all([refreshWebsiteReminders(), refreshConsistencyReport()]);
      }
      const createdId = savedDoc.id;
      setBanner({
        type: "success",
        text: `"${savedDoc.title}" added to "${targetFolder.name}". You can view it or ask Smart Helper about your insurance nominee or expiry.`,
        actionLabel: "View paper",
        onAction: () => {
          jumpToDocument(createdId, targetFolder.id);
          setBanner(null);
        },
      });
    } catch (err) {
      setBanner({
        type: "error",
        text: err?.message || "Could not add the demo insurance document.",
      });
    } finally {
      setDemoInsuranceAdding(false);
    }
  };

  const renderDemoInsuranceButton = () => (
    <Button
      variant="outlined"
      size="small"
      disabled={demoInsuranceAdding}
      onClick={handleAddDemoInsurance}
      startIcon={<ShieldCheck className="h-4 w-4 text-[#1557E8]" />}
      sx={{
        borderColor: "#C7D7FE",
        backgroundColor: "#F5F8FF",
        color: "#0D43BD",
        textTransform: "none",
        fontWeight: 600,
        borderRadius: 2,
        "&:hover": {
          borderColor: "#1557E8",
          backgroundColor: "#EBF1FF",
        },
      }}
    >
      {demoInsuranceAdding
        ? t("Adding Demo Insurance...")
        : t("Add Demo Insurance")}
    </Button>
  );

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    setFolderError("");
    const trimmed = newFolderName.trim();
    if (!trimmed) {
      setFolderError("Please enter a folder name.");
      return;
    }
    if (newFolderScope === "family" && !currentPlan.familyFoldersAllowed) {
      setFolderError(
        "Family group folders are part of the Premium Plan. Switch to Personal folder or compare plans."
      );
      return;
    }
    if (currentPlan.folderCountLimit !== null && folders.length >= currentPlan.folderCountLimit) {
      setFolderError(`Your ${currentPlan.name} allows up to ${currentPlan.folderCountLimit} folders. Remove one or upgrade your plan.`);
      return;
    }

    if (authUser) {
      try {
        const res = await apiFetch("/api/folders", {
          method: "POST",
          body: JSON.stringify({ name: trimmed, scope: newFolderScope }),
        });
        const f = res.folder;
        setFolders((prev) => [
          ...prev,
          { id: String(f._id || f.id), name: f.name, scope: f.scope },
        ]);
        setNewFolderName("");
        setBanner({ type: "success", text: `Folder "${trimmed}" created.` });
        setNewFolderOpen(false);
      } catch (err) {
        setFolderError(err.message);
      }
      return;
    }

    const created = {
      id: `f-${Date.now()}`,
      name: trimmed,
      scope: newFolderScope,
    };
    setFolders((prev) => [...prev, created]);
    setNewFolderName("");
    setBanner({ type: "success", text: `Folder "${trimmed}" created.` });
    setNewFolderOpen(false);
  };

  const handleDeleteFolder = async () => {
    if (!deleteFolderTarget || folderDeleting) return;
    setFolderDeleting(true);
    try {
      if (authUser && /^[a-f\d]{24}$/i.test(String(deleteFolderTarget.id))) {
        await apiFetch(`/api/folders/${deleteFolderTarget.id}`, { method: "DELETE" });
      }
      setFolders((prev) => prev.filter((folder) => folder.id !== deleteFolderTarget.id));
      setDocuments((prev) => prev.filter((doc) => doc.folderId !== deleteFolderTarget.id));
      if (selectedFolderId === deleteFolderTarget.id) setSelectedFolderId("all");
      setBanner({ type: "success", text: `Folder "${deleteFolderTarget.name}" and its documents were removed.` });
      setDeleteFolderTarget(null);
    } catch (err) {
      setBanner({ type: "error", text: err.message });
    } finally {
      setFolderDeleting(false);
    }
  };

  const openRenameFolder = (folder) => {
    setRenameFolderTarget(folder);
    setRenameFolderName(folder?.name || "");
    setRenameFolderError("");
  };

  const handleRenameFolder = async (e) => {
    e.preventDefault();
    if (!renameFolderTarget || folderRenaming) return;
    const name = renameFolderName.trim();
    if (!name) {
      setRenameFolderError("Enter a folder name.");
      return;
    }
    setFolderRenaming(true);
    setRenameFolderError("");
    try {
      let renamed = { ...renameFolderTarget, name };
      if (authUser && /^[a-f\d]{24}$/i.test(String(renameFolderTarget.id))) {
        const result = await apiFetch(`/api/folders/${renameFolderTarget.id}`, {
          method: "PATCH",
          body: JSON.stringify({ name }),
        });
        renamed = { ...result.folder, id: String(result.folder._id || result.folder.id) };
      }
      setFolders((prev) => prev.map((folder) => folder.id === renameFolderTarget.id ? { ...folder, ...renamed, id: renameFolderTarget.id } : folder));
      setBanner({ type: "success", text: `Folder renamed to "${name}".` });
      setRenameFolderTarget(null);
    } catch (err) {
      setRenameFolderError(err.message || "Could not rename folder.");
    } finally {
      setFolderRenaming(false);
    }
  };

  const openDocumentDetails = (doc) => {
    setDetailIdentityChanged(false);
    setDetailDoc(doc);
    setDetailTitle(doc.title || "");
    setDetailExpiry(doc.expiryDate || "");
    setDetailIdentityRelation(doc.identityGroup?.personId && IDENTITY_RELATION_OPTIONS.some(o => o.value === doc.identityGroup?.relation) ? doc.identityGroup.relation : 'unknown');
    setDetailIdentityLabel(doc.identityGroup?.personId || '');
    const existingFields = doc.extractedFields || {};
    const separatedAddress = separateCareOfFromAddress(
      existingFields.address,
      existingFields.careOf
    );
    setDetailFields({
      ...existingFields,
      careOf: separatedAddress.careOf,
      fatherName: existingFields.fatherName || "",
      motherName: existingFields.motherName || "",
      gender: existingFields.gender || "",
      email: existingFields.email || "",
      mobileNumber: existingFields.mobileNumber || "",
      address: separatedAddress.address,
    });
    setDetailCustomFields((doc.extractedFields?.customFields || []).map((field, index) => ({
      id: `saved-${doc.id}-${index}`,
      name: field.name || "",
      value: field.value || "",
      isNaming: false,
    })));
    setDetailHiddenFields([]);
    setDetailError("");
  };

  const handleSaveDocumentDetails = async () => {
    if (!detailDoc || detailSaving) return;
    setDetailSaving(true);
    setDetailError("");
    if (!detailTitle.trim()) {
      setDetailError("File name is required.");
      setDetailSaving(false);
      return;
    }
    if (detailIdentityChanged && ['brother', 'sister', 'other'].includes(detailIdentityRelation) && !detailIdentityLabel) {
      setDetailError("Choose a family member, or leave document ownership unassigned.");
      setDetailSaving(false);
      return;
    }
    const sameExistingGroup =
      detailDoc.identityGroup?.status === "assigned" &&
      detailDoc.identityGroup?.relation === detailIdentityRelation &&
      String(detailDoc.identityGroup?.personId || '') === detailIdentityLabel;
    const detailIdentityGroup = !detailIdentityChanged || sameExistingGroup
      ? detailDoc.identityGroup
      : buildIdentityGroupAssignment(detailIdentityRelation, detailIdentityLabel);
    const extractedFields = {
      ...detailFields,
      mobileNumber: detailFields.mobileNumber?.trim() || "",
      email: detailFields.email?.trim().toLowerCase() || "",
      age: calculateAgeFromDob(detailFields.dateOfBirth) ?? undefined,
      customFields: detailCustomFields
        .filter((field) => field.name.trim())
        .map(({ name, value }) => ({ name: name.trim(), value })),
    };
    try {
      let updated = {
        ...detailDoc,
        title: detailTitle.trim() || detailDoc.title,
        expiryDate: detailExpiry || null,
        confirmed: detailExpiry ? true : detailDoc.confirmed,
        identityGroup: detailIdentityGroup,
        extractedFields,
      };
      if (authUser) {
        const result = await apiFetch(`/api/documents/${detailDoc.id}/confirm`, {
          method: "PATCH",
          body: JSON.stringify({
            title: detailTitle.trim() || detailDoc.title,
            expiryDate: detailExpiry || null,
            ...(detailIdentityChanged ? { identityGroup: detailIdentityGroup } : {}),
            extractedFields,
          }),
        });
        updated = {
          ...result.document,
          id: String(result.document._id || result.document.id),
          folderId: String(result.document.folderId),
          extractedConfidence: result.document.confirmed ? "Confirmed" : "Needs your check",
          uploadedAt: (result.document.createdAt || detailDoc.uploadedAt || "").slice(0, 10),
        };
        await refreshConsistencyReport();
      }
      setDocuments((prev) => prev.map((doc) => doc.id === detailDoc.id ? updated : doc));
      const currentWebsiteReminders = await refreshWebsiteReminders();
      const reminderDue = currentWebsiteReminders.find((reminder) => reminder.id === detailDoc.id);
      setBanner(reminderDue
        ? { type: "warning", text: `${t("Website renewal reminder:")} "${updated.title}" ${formatExpiryPhrase(reminderDue.daysLeft, t)}.` }
        : { type: "success", text: `Details for "${updated.title}" saved.` });
      setDetailDoc(null);
      setActiveTab("documents");
    } catch (err) {
      setDetailError(err.message || "Could not save document details.");
    } finally {
      setDetailSaving(false);
    }
  };

  const handleDeleteDocument = async () => {
    if (!documentDeleteTarget || documentDeleting) return;
    setDocumentDeleting(true);
    try {
      if (authUser) await apiFetch(`/api/documents/${documentDeleteTarget.id}`, { method: "DELETE" });
      setDocuments((prev) => prev.filter((doc) => doc.id !== documentDeleteTarget.id));
      if (authUser) await refreshConsistencyReport();
      setBanner({ type: "success", text: `"${documentDeleteTarget.title}" was deleted.` });
      setDetailDoc(null);
      setDocumentDeleteTarget(null);
    } catch (err) {
      setBanner({ type: "error", text: err.message || "Could not delete this document." });
    } finally {
      setDocumentDeleting(false);
    }
  };

  const resetUploadState = () => {
    if (uploadPreviewUrl) URL.revokeObjectURL(uploadPreviewUrl);
    setUploadPreviewUrl("");
    setUploadStep("pick");
    setUploadFile(null);
    setUploadTitle("");
    setUploadType("");
    setUploadFolderId("");
    setUploadExpiry("");
    setUploadExpiryCalculation(null);
    setUploadNameField("");
    setUploadAddressField("");
    setUploadExtractedFields({});
    setUploadExtraFields([]);
    setUploadCustomFields([]);
    setUploadHiddenFields([]);
    setUploadFieldStatus({});
    setUploadScanning(false);
    setUploadScanPhase("scanning");
    setUploadScanProgressText("");
    setUploadOcrResult(null);
    setUploadIdentityRelation("unknown");
    setUploadIdentityLabel("");
    setUploadSaving(false);
    setUploadError("");
  };

  const handleOpenUpload = () => {
    resetUploadState();
    captureModalScrollState();
    setUploadOpen(true);
  };

  const handleOpenUploadInFolder = (folderId) => {
    resetUploadState();
    setUploadFolderId(folderId);
    captureModalScrollState();
    setUploadOpen(true);
  };

  const handleCloseUpload = () => {
    if (uploadSaving) return;
    resetUploadState();
    setUploadOpen(false);
  };

  const handleFileSelected = async (file) => {
    if (!file) return;
    if (uploadPreviewUrl) URL.revokeObjectURL(uploadPreviewUrl);
    setUploadPreviewUrl(URL.createObjectURL(file));
    setUploadError("");
    setUploadFile(file);
    setUploadStep("scanning");
    setUploadScanning(true);
    setUploadScanPhase("scanning");
    setUploadScanProgressText("Preparing document preview...");
    setUploadOcrResult(null);

    try {
      const cleanName = file.name
        .replace(/\.[^/.]+$/, "")
        .replace(/[_-]+/g, " ")
        .trim();
      let result = null;

      if (file.type.startsWith("image/")) {
        try {
          setUploadScanProgressText("Scanning document with AI OCR...");
          const visionBlob = await normalizeImageForVision(file);
          const formData = new FormData();
          formData.append("file", visionBlob, file.name.replace(/\.[^/.]+$/, ".jpg"));
          formData.append("fileName", file.name);
          result = await apiFetch("/api/documents/ocr", {
            method: "POST",
            body: formData,
          });
        } catch {
          setUploadScanProgressText("Reading text locally...");
          result = await runDocumentOcr(file);
        }
      } else if (file.type === "application/pdf") {
        setUploadScanProgressText("Extracting PDF content...");
        const { rawText, pages: pdfPages, pageImageBlob } = await extractPdfContent(file);
        try {
          setUploadScanProgressText("Scanning document with AI OCR...");
          if (rawText) {
            result = await apiFetch("/api/documents/ocr", {
              method: "POST",
              body: JSON.stringify({ rawText, fileName: file.name }),
            });
            if (!result.rawText) result.rawText = rawText;
            result.pages = pdfPages || [];
          } else if (pageImageBlob) {
            const formData = new FormData();
            formData.append("file", pageImageBlob, "page-1.jpg");
            formData.append("fileName", file.name);
            result = await apiFetch("/api/documents/ocr", {
              method: "POST",
              body: formData,
            });
          }
        } catch {
          if (pageImageBlob) {
            setUploadScanProgressText("Reading PDF page locally...");
            const imgFile = new File([pageImageBlob], `${cleanName}.jpg`, {
              type: "image/jpeg",
            });
            result = await runDocumentOcr(imgFile);
          }
        }
        if (result && !result.pages && pdfPages?.length) {
          result.pages = pdfPages;
        }
      }

      if (!result) {
        setUploadScanProgressText("Reading document...");
        result = await runDocumentOcr(file);
      }
      if (!result.title) {
        result.title = cleanName;
      }

      setUploadScanProgressText("Extracting details...");
      const fields = result.fields || {};
      const detectedType = result.docType || "";
      setUploadTitle(result.title || "");
      setUploadType(detectedType);
      setUploadFolderId("");
      setUploadExpiry(fields.expiryDate || "");
      setUploadExpiryCalculation(result.expiryCalculation || null);
      setUploadNameField(fields.fullName || "");
      setUploadAddressField(fields.address || "");
      setUploadExtractedFields(fields);
      setUploadFieldStatus({
        title: result.title ? "detected" : "missing",
        docType: detectedType ? "uncertain" : "missing",
        folderId: "missing",
        expiryDate: fields.expiryDate ? "uncertain" : "missing",
        fullName: fields.fullName ? "detected" : "missing",
        mobileNumber: fields.mobileNumber ? "detected" : "missing",
        dateOfBirth: fields.dateOfBirth ? "detected" : "missing",
        age: fields.age != null ? "detected" : "missing",
        address: fields.address ? "detected" : "missing",
        documentNumber: fields.documentNumber ? "detected" : "missing",
        vehicleNumber: fields.vehicleNumber ? "detected" : "missing",
      });
      setUploadOcrResult(result);
      setUploadScanPhase("complete");
    } catch (err) {
      setUploadError(err.message || "Could not read this file. Add details manually.");
      setUploadScanPhase("error");
    } finally {
      setUploadScanning(false);
    }
  };

  const handleSaveUpload = async (e) => {
    e.preventDefault();
    setUploadError("");
    if (!uploadTitle.trim()) {
      setUploadError("Please enter a document name.");
      return;
    }
    if (!uploadType) {
      setUploadError("Please select a document type.");
      return;
    }
    if (['brother', 'sister', 'other'].includes(uploadIdentityRelation) && !uploadIdentityLabel) {
      setUploadError("Choose a family member, or leave document ownership unassigned.");
      return;
    }
    if (folders.length > 0 && !uploadFolderId) {
      setUploadError("Please choose a folder for this document.");
      return;
    }

    let targetFolderId = uploadFolderId;
    if (!targetFolderId) {
      if (folders.length === 0) {
        if (authUser) {
          try {
            const fRes = await apiFetch("/api/folders", {
              method: "POST",
              body: JSON.stringify({ name: "Personal Records", scope: "personal" }),
            });
            const f = fRes.folder;
            const createdFolder = { id: String(f._id || f.id), name: f.name, scope: f.scope };
            setFolders([createdFolder]);
            targetFolderId = createdFolder.id;
          } catch (err) {
            setUploadError(err.message);
            return;
          }
        } else {
          const defaultFolder = {
            id: "f-personal",
            name: "Personal Records",
            scope: "personal",
          };
          setFolders([defaultFolder]);
          targetFolderId = defaultFolder.id;
        }
      } else {
        targetFolderId = folders[0].id;
      }
    }

    const folderCount = activeDocs.filter(
      (d) => d.folderId === targetFolderId
    ).length;
    if (
      currentPlan.folderFileLimit !== null &&
      folderCount >= currentPlan.folderFileLimit
    ) {
      setUploadError(
        `This folder already has ${currentPlan.folderFileLimit} files (the Free Plan limit per folder). Pick another folder or view Plans.`
      );
      return;
    }

    if (authUser) {
      setUploadSaving(true);
      try {
        const formData = new FormData();
        formData.append("title", uploadTitle.trim());
        formData.append("docType", uploadType);
        formData.append("folderId", targetFolderId);
        if (uploadExpiry && !uploadHiddenFields.includes("expiryDate")) formData.append("expiryDate", uploadExpiry);
        if (uploadNameField.trim() && !uploadHiddenFields.includes("fullName")) {
          formData.append("fullName", uploadNameField.trim());
        }
        if (uploadAddressField.trim() && !uploadHiddenFields.includes("address")) {
          formData.append("address", uploadAddressField.trim());
        }
        if (uploadExtractedFields.careOf && !uploadHiddenFields.includes("careOf")) {
          formData.append("careOf", uploadExtractedFields.careOf.trim());
        }
        if (uploadExtractedFields.fatherName && !uploadHiddenFields.includes("fatherName")) {
          formData.append("fatherName", uploadExtractedFields.fatherName.trim());
        }
        if (uploadExtractedFields.motherName && !uploadHiddenFields.includes("motherName")) {
          formData.append("motherName", uploadExtractedFields.motherName.trim());
        }
        if (uploadExtractedFields.gender && !uploadHiddenFields.includes("gender")) {
          formData.append("gender", uploadExtractedFields.gender.trim());
        }
        if (uploadExtractedFields.email && !uploadHiddenFields.includes("email")) {
          formData.append("email", uploadExtractedFields.email.trim());
        }
        if (uploadExtractedFields.mobileNumber && !uploadHiddenFields.includes("mobileNumber")) {
          formData.append("mobileNumber", uploadExtractedFields.mobileNumber.trim());
        }
        formData.append(
          "identityGroup",
          JSON.stringify(buildIdentityGroupAssignment(uploadIdentityRelation, uploadIdentityLabel))
        );
        if (uploadExtractedFields.vehicleNumber && !uploadHiddenFields.includes("vehicleNumber")) formData.append("vehicleNumber", uploadExtractedFields.vehicleNumber);
        if (uploadExtractedFields.documentNumber && !uploadHiddenFields.includes("documentNumber")) formData.append("documentNumber", uploadExtractedFields.documentNumber);
        if (uploadExtractedFields.dateOfBirth && !uploadHiddenFields.includes("dateOfBirth")) formData.append("dateOfBirth", uploadExtractedFields.dateOfBirth);
        if (uploadExtractedFields.age != null && !uploadHiddenFields.includes("age")) formData.append("age", String(uploadExtractedFields.age));
        formData.append("customFields", JSON.stringify(uploadCustomFields.filter((field) => field.name.trim()).map(({ name, value }) => ({ name, value }))));
        if (uploadOcrResult?.rawText) {
          formData.append("ocrText", String(uploadOcrResult.rawText).slice(0, 50000));
        }
        if (Array.isArray(uploadOcrResult?.pages) && uploadOcrResult.pages.length > 0) {
          formData.append("pages", JSON.stringify(uploadOcrResult.pages));
        }
        if (uploadFile) {
          formData.append("file", uploadFile);
        }

        const res = await apiFetch("/api/documents", {
          method: "POST",
          body: formData,
        });
        const d = res.document;
        const savedDoc = {
          ...d,
          id: String(d._id || d.id),
          folderId: String(d.folderId),
          extractedConfidence: d.confirmed ? "Confirmed" : "Needs your check",
          uploadedAt: (d.createdAt || new Date().toISOString()).slice(0, 10),
        };
        setDocuments((prev) => [savedDoc, ...prev]);
        await refreshConsistencyReport();
        resetUploadState();
        setUploadOpen(false);
        setBanner({
          type: "success",
          text: `"${savedDoc.title}" saved${savedDoc.fileUrl ? " to Cloudinary" : ""}.`,
          actionLabel: "Save the reminder",
          onAction: async () => {
            await refreshWebsiteReminders();
            setActiveTab("reminders");
            setBanner(null);
          },
        });
      } catch (err) {
        setUploadError(err.message);
      } finally {
        setUploadSaving(false);
      }
      return;
    }

    const newDoc = {
      id: `doc-${Date.now()}`,
      folderId: targetFolderId,
      title: uploadTitle.trim(),
      docType: uploadType,
      expiryDate: uploadHiddenFields.includes("expiryDate") ? null : uploadExpiry || null,
      confirmed: Boolean(uploadExpiry && !uploadHiddenFields.includes("expiryDate")),
      extractedConfidence: uploadExpiry && !uploadHiddenFields.includes("expiryDate") ? "Confirmed" : "Needs your check",
      identityGroup: buildIdentityGroupAssignment(uploadIdentityRelation, uploadIdentityLabel),
      extractedFields: {
        fullName: uploadHiddenFields.includes("fullName") ? undefined : uploadNameField.trim() || undefined,
        careOf: uploadHiddenFields.includes("careOf") ? undefined : uploadExtractedFields.careOf?.trim() || undefined,
        fatherName: uploadHiddenFields.includes("fatherName") ? undefined : uploadExtractedFields.fatherName?.trim() || undefined,
        motherName: uploadHiddenFields.includes("motherName") ? undefined : uploadExtractedFields.motherName?.trim() || undefined,
        gender: uploadHiddenFields.includes("gender") ? undefined : uploadExtractedFields.gender?.trim() || undefined,
        email: uploadHiddenFields.includes("email") ? undefined : uploadExtractedFields.email?.trim() || undefined,
        mobileNumber: uploadHiddenFields.includes("mobileNumber") ? undefined : uploadExtractedFields.mobileNumber?.trim() || undefined,
        address: uploadHiddenFields.includes("address") ? undefined : uploadAddressField.trim() || undefined,
        vehicleNumber: uploadHiddenFields.includes("vehicleNumber") ? undefined : uploadExtractedFields.vehicleNumber || undefined,
        documentNumber: uploadHiddenFields.includes("documentNumber") ? undefined : uploadExtractedFields.documentNumber || undefined,
        dateOfBirth: uploadHiddenFields.includes("dateOfBirth") ? undefined : uploadExtractedFields.dateOfBirth || undefined,
        age: uploadHiddenFields.includes("age") ? undefined : uploadExtractedFields.age ?? undefined,
        customFields: uploadCustomFields.filter((field) => field.name.trim()).map(({ name, value }) => ({ name, value })),
        customFields: uploadCustomFields.filter((field) => field.name.trim()),
      },
      reminders: { days: [30, 7, 2], email: true, inApp: true, whatsapp: false },
      status: "active",
      guideId:
        uploadType === "Passport"
          ? "passport"
          : uploadType === "Driving Licence"
          ? "driving-licence"
          : uploadType === "Insurance"
          ? "vehicle-insurance"
          : null,
      uploadedAt: new Date().toISOString().slice(0, 10),
    };

    setDocuments((prev) => [newDoc, ...prev]);
    resetUploadState();
    setUploadOpen(false);
    setBanner({
      type: "success",
      text: `"${newDoc.title}" saved. ${
        newDoc.confirmed
          ? "Expiry reminders are scheduled."
          : "Please confirm its expiry date to schedule reminders."
      }`,
      actionLabel: "Save the reminder",
      onAction: async () => {
        await refreshWebsiteReminders();
        setActiveTab("reminders");
        setBanner(null);
      },
    });
  };

  const handleConfirmExpiry = async (docId, newDate) => {
    if (authUser) {
      try {
        await apiFetch(`/api/documents/${docId}/confirm`, {
          method: "PATCH",
          body: JSON.stringify(newDate ? { expiryDate: newDate } : {}),
        });
      } catch (err) {
        setBanner({ type: "error", text: err.message });
        return;
      }
    }
    setDocuments((prev) =>
      prev.map((d) =>
        d.id === docId
          ? {
              ...d,
              expiryDate: newDate || d.expiryDate,
              confirmed: true,
              extractedConfidence: "Confirmed",
            }
          : d
      )
    );
    const currentWebsiteReminders = await refreshWebsiteReminders();
    const reminderDue = currentWebsiteReminders.find((reminder) => reminder.id === docId);
    setBanner(reminderDue
      ? { type: "warning", text: `${t("Website renewal reminder:")} "${reminderDue.title}" ${formatExpiryPhrase(reminderDue.daysLeft, t)}.` }
      : { type: "success", text: "Expiry date confirmed and reminders updated." });
  };

  const handleToggleReminderDay = (docId, day) => {
    const target = documents.find((d) => d.id === docId);
    if (!target) return;
    const current = reminderDrafts[docId] || target.reminders;
    const days = current.days || [];
    const nextDays = days.includes(day)
      ? days.filter((x) => x !== day)
      : [...days, day].sort((a, b) => b - a);
    setReminderDrafts((prev) => ({
      ...prev,
      [docId]: { ...current, days: nextDays },
    }));
  };

  const handleToggleChannel = (docId, channel) => {
    if (channel === "whatsapp" && !currentPlan.whatsappAllowed) {
      setBanner({
        type: "warning",
        text: "WhatsApp reminders require the Premium Plan. Email and in-website reminders are active on Free.",
      });
      return;
    }
    const target = documents.find((d) => d.id === docId);
    if (!target) return;
    const current = reminderDrafts[docId] || target.reminders;
    setReminderDrafts((prev) => ({
      ...prev,
      [docId]: { ...current, [channel]: !current[channel] },
    }));
  };

  const refreshWebsiteReminders = async () => {
    if (!getToken()) return;
    try {
      const [response, invoiceResponse] = await Promise.all([
        apiFetch("/api/notifications"),
        apiFetch("/api/plans/invoices"),
      ]);
      const reminders = response.expiryReminders || [];
      const invitations = response.familyInvitations || [];
      const previousIds = websiteReminderIdsRef.current;
      if (previousIds) {
        const newlyDue = reminders.filter((reminder) => !previousIds.has(reminder.id));
        if (newlyDue.length) {
          const first = newlyDue[0];
          setBanner({
            type: "warning",
            text: `${t("Renewal reminder:")} "${first.title}" ${formatExpiryPhrase(first.daysLeft, t)}.${newlyDue.length > 1 ? ` ${newlyDue.length - 1} ${t(newlyDue.length > 2 ? "more reminders" : "more reminder")} ${t("also due.")}` : ""}`,
          });
        }
      }
      websiteReminderIdsRef.current = new Set(reminders.map((reminder) => reminder.id));
      setWebsiteReminders(reminders);
      const previousInvitationIds = familyInvitationIdsRef.current;
      if (previousInvitationIds) {
        const newlyInvited = invitations.filter((invitation) => !previousInvitationIds.has(invitation.id));
        if (newlyInvited.length) {
          const first = newlyInvited[0];
          setBanner({ type: "info", text: `Family Group invitation from ${first.inviterName} to join ${first.groupName}. Open Notifications to respond.` });
        }
      }
      familyInvitationIdsRef.current = new Set(invitations.map((invitation) => invitation.id));
      setFamilyInvitations(invitations);

      const latestInvoices = invoiceResponse.invoices || [];
      const currentInvoiceIds = invoiceIdsRef.current;
      const newDraftInvoices = currentInvoiceIds
        ? latestInvoices.filter((invoice) => invoice.status === "draft" && !currentInvoiceIds.has(String(invoice._id || invoice.id)))
        : [];
      invoiceIdsRef.current = new Set(latestInvoices.map((invoice) => String(invoice._id || invoice.id)));
      setInvoices((current) => {
        const currentState = current.map((invoice) => `${invoice._id || invoice.id}:${invoice.status}:${invoice.paymentStatus}`).join("|");
        const latestState = latestInvoices.map((invoice) => `${invoice._id || invoice.id}:${invoice.status}:${invoice.paymentStatus}`).join("|");
        return currentState === latestState ? current : latestInvoices;
      });
      if (newDraftInvoices.length) {
        const received = newDraftInvoices[0];
        setInvoiceToast(received.description || received.service || "A new invoice is ready to review.");
      }
      return reminders;
    } catch {
      // Keep the current page usable if notification refresh is temporarily unavailable.
      return [];
    }
  };

  const respondToFamilyInvitation = async (groupId, accepted) => {
    try {
      await apiFetch(`/api/family/invitations/${groupId}/respond`, {
        method: "POST",
        body: JSON.stringify({ accepted }),
      });
      setBanner({ type: "success", text: accepted ? "You joined the Family Group." : "Family Group invitation declined." });
      await refreshWebsiteReminders();
    } catch (err) {
      setBanner({ type: "error", text: err?.message || "Could not respond to the Family Group invitation." });
    }
  };

  useEffect(() => {
    if (!authUser) return undefined;
    const refreshOnFocus = () => refreshWebsiteReminders();
    const interval = window.setInterval(refreshOnFocus, 15_000);
    window.addEventListener("focus", refreshOnFocus);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", refreshOnFocus);
    };
  }, [authUser]);

  const handleSaveReminderSettings = async (docId) => {
    const target = documents.find((d) => d.id === docId);
    const draft = reminderDrafts[docId];
    if (!target || !draft || savingReminderId) return;
    setSavingReminderId(docId);
    try {
      if (authUser && /^[a-f\d]{24}$/i.test(String(docId))) {
        await apiFetch(`/api/documents/${docId}/reminders`, {
          method: "PATCH",
          body: JSON.stringify({
            days: draft.days || [],
            email: Boolean(draft.email),
            inApp: Boolean(draft.inApp),
            whatsapp: Boolean(draft.whatsapp),
          }),
        });
        await refreshWebsiteReminders();
      }
      setDocuments((prev) => prev.map((d) =>
        d.id === docId ? { ...d, reminders: { ...d.reminders, ...draft } } : d
      ));
      setReminderDrafts((prev) => {
        const next = { ...prev };
        delete next[docId];
        return next;
      });
      setBanner({ type: "success", text: "Reminder settings saved." });
    } catch (err) {
      setBanner({ type: "error", text: err.message });
    } finally {
      setSavingReminderId(null);
    }
  };

  const handleCompleteRenewal = async (e) => {
    e.preventDefault();
    if (!renewDoc) return;
    if (!renewNewExpiry) {
      setBanner({
        type: "error",
        text: "Please enter the new expiry date for your replacement document.",
      });
      return;
    }

    if (authUser) {
      try {
        const res = await apiFetch(`/api/documents/${renewDoc.id}/renew`, {
          method: "POST",
          body: JSON.stringify({
            newTitle: renewNewTitle.trim() || `${renewDoc.title} (Renewed)`,
            newExpiryDate: renewNewExpiry,
          }),
        });
        const rep = res.renewedDocument;
        setDocuments((prev) => [
          {
            ...rep,
            id: String(rep._id || rep.id),
            folderId: String(rep.folderId),
            extractedConfidence: "Confirmed",
            uploadedAt: (rep.createdAt || new Date().toISOString()).slice(0, 10),
          },
          ...prev.map((d) =>
            d.id === renewDoc.id ? { ...d, status: "archived" } : d
          ),
        ]);
        setRenewDoc(null);
        setRenewNewExpiry("");
        setRenewNewTitle("");
        setBanner({
          type: "success",
          text: "Document marked renewed. New copy saved and old copy moved to Archive.",
        });
      } catch (err) {
        setBanner({ type: "error", text: err.message });
      }
      return;
    }

    const replacement = {
      ...renewDoc,
      id: `doc-${Date.now()}`,
      title: renewNewTitle.trim() || `${renewDoc.title} (Renewed)`,
      expiryDate: renewNewExpiry,
      confirmed: true,
      extractedConfidence: "Confirmed",
      uploadedAt: new Date().toISOString().slice(0, 10),
    };
    setDocuments((prev) => [
      replacement,
      ...prev.map((d) =>
        d.id === renewDoc.id ? { ...d, status: "archived" } : d
      ),
    ]);
    setRenewDoc(null);
    setRenewNewExpiry("");
    setRenewNewTitle("");
    setBanner({
      type: "success",
      text: "Document marked renewed. New copy saved and old copy moved to Archive.",
    });
  };

  const executeAskAssistant = async (q, { folderGrantRetry = false } = {}) => {
    setAiLoading(true);
    try {
      if (authUser) {
        const historyPayload = chatHistory.slice(-6).flatMap((entry) => [
          { role: "user", content: String(entry.q || "").slice(0, 600) },
          { role: "assistant", content: String(entry.answer || "").slice(0, 1200) },
        ]);
        const res = await apiFetch("/api/assistant/ask", {
          method: "POST",
          body: JSON.stringify({ question: q, history: historyPayload }),
        });

        // Protected folders keep their independent, folder-scoped token. A
        // valid AI session is exchanged for grants only for the folders this
        // authorized question matched, then the original question is retried.
        if (!folderGrantRetry && res.lockedFolders?.length) {
          const foldersToGrant = [
            ...new Map(
              res.lockedFolders
                .filter((folder) => folder?.id && folder?.grantToken)
                .map((folder) => [String(folder.id), folder])
            ).values(),
          ];
          if (foldersToGrant.length) {
            const grants = await Promise.all(
              foldersToGrant.map(async (folder) => {
                const grant = await apiFetch(
                  `/api/folders/${encodeURIComponent(folder.id)}/assistant-unlock`,
                  {
                    method: "POST",
                    body: JSON.stringify({ grantToken: folder.grantToken }),
                  }
                );
                return { folder, grant };
              })
            );
            for (const { grant } of grants) {
              if (grant.folderToken) {
                setFolderUnlockSession(
                  grant.folderId,
                  grant.folderToken,
                  grant.expiresAt
                );
              }
            }
            return executeAskAssistant(q, { folderGrantRetry: true });
          }
        }

        setChatHistory((prev) => [
          ...prev,
          {
            id: `chat-${Date.now()}`,
            q,
            answer: res.answer,
            sources: res.sources || [],
            lockedFolders: res.lockedFolders || [],
            requiresDocumentAccess: Boolean(res.requiresDocumentAccess),
          },
        ]);
        return;
      }

      // Guest / preview workspace fallback
      const lower = q.toLowerCase();
      if (/^(hi|hello|hey|good\s+(morning|afternoon|evening))[!.,? ]*$/i.test(lower)) {
        setChatHistory((prev) => [
          ...prev,
          {
            id: `chat-${Date.now()}`,
            q,
            answer:
              "Hey! Welcome back. What would you like to check today? Sign in to securely analyze your uploaded documents.",
            sources: [],
          },
        ]);
        return;
      }
      setChatHistory((prev) => [
        ...prev,
        buildUnauthenticatedAssistantReply(q),
      ]);
    } catch (err) {
      if (err.code === "SECURITY_VERIFICATION_REQUIRED") {
        clearAiSecuritySession();
        setAiUnlockedUntil(null);
        setAiRemainingSeconds(0);
        setPendingAiQuestion(q);
        setAiVerifyReason(err.reason || "");
        setAiVerifyPassword("");
        setAiVerifyError("");
        setAiVerifyOpen(true);
        return;
      }
      if (err.code === "SECURITY_PASSWORD_NOT_SET") {
        setChatHistory((prev) => [
          ...prev,
          {
            id: `chat-${Date.now()}`,
            q,
            answer:
              "To protect your personal document details, you must create a MngWell Security Password before the AI can answer questions about your uploaded documents.",
            sources: [],
            setupSecurityAction: true,
          },
        ]);
        return;
      }
      setChatHistory((prev) => [
        ...prev,
        {
          id: `chat-${Date.now()}`,
          q,
          answer: err.message || "Could not process your question right now.",
          sources: [],
          isError: true,
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  const handleAskAssistant = async (e) => {
    e.preventDefault();
    const q = question.trim();
    if (!q || aiLoading) return;
    setQuestion("");
    await executeAskAssistant(q);
  };

  const handleVerifyAiPasswordSubmit = async (e) => {
    e.preventDefault();
    if (aiVerifyLoading) return;
    setAiVerifyError("");
    setAiVerifyLoading(true);
    try {
      const res = await apiFetch("/api/security/verify", {
        method: "POST",
        body: JSON.stringify({ password: aiVerifyPassword }),
      });
      setAiSecuritySession(res.aiToken, res.expiresAt, res.durationSeconds);
      setAiUnlockedUntil(res.expiresAt);
      setAiRemainingSeconds(Number(res.ttlSeconds || res.durationSeconds || 300));
      setAiVerifyPassword("");
      setAiVerifyOpen(false);
      const pending = pendingAiQuestion;
      setPendingAiQuestion("");
      apiFetch("/api/security/status").then(setSecurityStatus).catch(() => {});
      if (pending) {
        await executeAskAssistant(pending);
      }
    } catch (err) {
      setAiVerifyError(err.message || "Security password verification failed.");
    } finally {
      setAiVerifyLoading(false);
    }
  };

  const handleEndAiSession = async () => {
    clearAiSecuritySession();
    setAiUnlockedUntil(null);
    setAiRemainingSeconds(0);
    if (authUser) {
      try {
        const res = await apiFetch("/api/security/end-session", { method: "POST" });
        if (res?.status) setSecurityStatus(res.status);
      } catch {
        // local token already cleared
      }
    }
    setBanner({
      type: "info",
      text: "AI verification session ended. The next document question will require your security password.",
    });
  };

  const handleStartNewChat = () => {
    if (aiLoading) return;
    if (chatHistory.length > 0) {
      setChatSessions((previous) => [
        {
          id: `session-${Date.now()}`,
          title: chatHistory[0].q,
          messages: chatHistory,
        },
        ...previous,
      ]);
    }
    setChatHistory([]);
    setQuestion("");
  };

  const handleOpenChatSession = (session) => {
    if (session.id === "current") {
      setChatHistoryOpen(false);
      return;
    }
    setChatSessions((previous) => {
      const remaining = previous.filter((item) => item.id !== session.id);
      if (chatHistory.length > 0) {
        remaining.unshift({
          id: `session-${Date.now()}`,
          title: chatHistory[0].q,
          messages: chatHistory,
        });
      }
      return remaining;
    });
    setChatHistory(session.messages);
    setQuestion("");
    setChatHistoryOpen(false);
  };

  const handleSelectPlan = async (targetPlan) => {
    if (planId === "premium" && targetPlan === "free") {
      return;
    }
    setPlanNotice(null);
    setPlanLoading(true);
    try {
      if (targetPlan === "premium") {
        if (!authUser) {
          setPlanNotice({ type: "error", text: "Sign in to purchase the Premium Plan." });
          return;
        }

        const order = await apiFetch("/api/plans/create-order", {
          method: "POST",
          body: JSON.stringify({ planId: "premium" }),
        });
        setInvoices((prev) => [order.invoice, ...prev.filter((invoice) => String(invoice._id) !== String(order.invoice._id))]);

        const loaded = await loadRazorpayCheckout();
        if (!loaded || !window.Razorpay) {
          throw new Error("Razorpay Checkout could not be loaded. Check your connection and try again.");
        }

        const checkout = new window.Razorpay({
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || order.key_id,
          order_id: order.order_id,
          amount: order.amount,
          currency: order.currency,
          name: "MngWell",
          description: "Premium Plan",
          prefill: { name: authUser.name, email: authUser.email },
          theme: { color: "#1557E8" },
          modal: {
            ondismiss: () => setPlanNotice({ type: "info", text: "Checkout closed. You can try the payment again anytime." }),
          },
          handler: async (paymentResult) => {
            setPlanLoading(true);
            try {
              const verified = await apiFetch("/api/plans/verify-payment", {
                method: "POST",
                body: JSON.stringify(paymentResult),
              });
              setInvoices((prev) => [verified.invoice, ...prev.filter((invoice) => String(invoice._id) !== String(verified.invoice._id))]);
              setPlanId(verified.planId);
              setAuthUser((user) => user ? { ...user, planId: verified.planId } : user);
              setPlanNotice({ type: "success", text: "Payment verified. Premium Plan is now active." });
            } catch (error) {
              setPlanNotice({ type: "error", text: error.message || "We could not verify the payment. Please contact support before trying again." });
            } finally {
              setPlanLoading(false);
            }
          },
        });
        checkout.on("payment.failed", (event) => {
          setPlanNotice({ type: "error", text: event?.error?.description || "Payment failed. Please try again." });
        });
        checkout.open();
        return;
      }

      if (authUser) {
        const res = await apiFetch("/api/plans/select", {
          method: "POST",
          body: JSON.stringify({ planId: targetPlan }),
        });
        if (targetPlan === "free") {
          setPlanId("free");
          setPlanNotice({
            type: "success",
            text: "Switched to Free Plan.",
          });
        } else if (res.invoice) {
          setInvoices((prev) => [res.invoice, ...prev]);
          setPlanNotice({
            type: "info",
            text: "Premium Plan request recorded. Your invoice appears below and activates once payment is confirmed by admin.",
          });
        }
      } else {
        if (targetPlan === "premium") {
          const newInvoice = {
            id: `INV-${String(invoices.length + 1).padStart(4, "0")}`,
            plan: "Premium Plan",
            date: new Date().toISOString().slice(0, 10),
            status: "Pending admin confirmation",
            delivery: "Admin email invoice (not yet dispatched)",
          };
          setInvoices((prev) => [newInvoice, ...prev]);
          setPlanNotice({
            type: "info",
            text: "Premium Plan request added below. Log in to save requests to your account.",
          });
        } else {
          setPlanId("free");
          setPlanNotice({
            type: "success",
            text: "Switched to Free Plan.",
          });
        }
      }
    } catch (err) {
      setPlanNotice({
        type: "error",
        text: err.message || "Could not update plan.",
      });
    } finally {
      setPlanLoading(false);
    }
  };

  const handleExportRecords = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      plan: currentPlan.name,
      termsAcceptedVersion: TERMS_INFO.version,
      folders,
      documents,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mngwell-records-export.json";
    a.click();
    URL.revokeObjectURL(url);
    setBanner({
      type: "success",
      text: "Your records export has been downloaded.",
    });
  };

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#061331] py-5 pl-5 pr-0 text-white">
      <div>
        {/* Brand */}
        <div className="flex items-center justify-between pr-5">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#2868F5] bg-white p-1.5 shadow-sm">
              <img
                src="/logo.png"
                alt="MngWell"
                width={22}
                height={18}
                className="h-full w-auto object-contain"
              />
            </span>
            <div>
              <p className="text-sm font-bold leading-tight text-white">{t("MngWell")}</p>
              <p className="text-[11px] text-slate-400">{currentPlan.name}</p>
            </div>
          </Link>
          <IconButton
            onClick={() => setMobileMenuOpen(false)}
            aria-label={t("Close navigation")}
            sx={{ display: { lg: "none" }, color: "#94A3B8" }}
          >
            <X className="h-5 w-5" />
          </IconButton>
        </div>

        {/* Navigation (Smooth Curved Notch Tab Style) */}
        <nav aria-label={t("Workspace navigation")} className="mt-9 space-y-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setPageInfoAnchor(null);
                  setMobileMenuOpen(false);
                }}
                className={`relative flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2868F5] ${
                  active
                    ? "font-semibold text-[#071A42]"
                    : "mr-4 w-[calc(100%-1rem)] rounded-full font-medium text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="sidebarActiveNotch"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="pointer-events-none absolute inset-0 rounded-l-full bg-[#F8F9FC]"
                  >
                    <svg
                      viewBox="0 0 20 20"
                      aria-hidden="true"
                      className="absolute -top-5 right-0 hidden h-5 w-5 lg:block"
                    >
                      <path
                        d="M20 0v20H0c11.046 0 20-8.954 20-20Z"
                        fill="#F8F9FC"
                      />
                    </svg>
                    <svg
                      viewBox="0 0 20 20"
                      aria-hidden="true"
                      className="absolute -bottom-5 right-0 hidden h-5 w-5 lg:block"
                    >
                      <path
                        d="M20 20V0H0c11.046 0 20 8.954 20 20Z"
                        fill="#F8F9FC"
                      />
                    </svg>
                  </motion.span>
                )}
                <Icon
                  className={`relative z-10 h-4.5 w-4.5 shrink-0 transition-colors duration-200 ${
                    active ? "text-[#1557E8]" : "text-slate-300"
                  }`}
                  strokeWidth={1.85}
                />
                <span className="relative z-10 flex-1">{t(item.label)}</span>
                {item.id === "notifications" && notificationCount > 0 && (
                  <span className="relative z-10 min-w-5 rounded-full bg-[#FDE8E7] px-1.5 py-0.5 text-center text-[10px] font-bold text-[#B42318]">
                    {notificationCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom account & privacy */}
      <div className="space-y-2 border-t border-white/10 pr-5 pt-4">
        <button
          type="button"
          onClick={() => {
            setActiveTab("settings");
            setMobileMenuOpen(false);
          }}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          <Lock className="h-4 w-4 text-[#8AB4FF]" />
          {t("Security & Privacy Settings")}
        </button>
        {authUser ? (
          <div className="flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-3 py-2.5">
            <span className="min-w-0 truncate text-xs font-medium text-slate-200" title={authUser.email}>{authUser.email}</span>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#1557E8]/15 px-2.5 py-1.5 text-xs font-semibold text-[#AFC9FF] transition-colors hover:bg-[#1557E8] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8AB4FF]"
            >
              <LogOut className="h-3.5 w-3.5" />
              {t("Sign Out")}
            </button>
          </div>
        ) : (
          <Link
            href="/login"
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#8AB4FF] transition-colors hover:bg-white/10 hover:text-white"
          >
            {t("Log In to Save Records")}
          </Link>
        )}
        <Link
          href="/"
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("Back to Website")}
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#061331] text-[#171C28] lg:h-dvh lg:overflow-hidden">
      <div className="flex min-h-screen lg:h-full lg:min-h-0">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 bg-[#061331] lg:sticky lg:top-0 lg:block lg:h-dvh">
          <div className="h-dvh">{SidebarContent}</div>
        </aside>

        {/* Mobile Drawer */}
        <Drawer
          open={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          slotProps={{
            paper: { sx: { width: "min(272px, 88vw)", backgroundColor: "#061331" } },
          }}
        >
          {SidebarContent}
        </Drawer>

        {/* Main Workspace */}
        <div ref={dashboardScrollRef} data-dashboard-scroll-container className={`flex min-w-0 flex-1 flex-col bg-[#F8F9FC] lg:h-dvh lg:min-h-0 lg:overflow-x-clip lg:overflow-y-auto lg:rounded-l-[28px] ${dashboardModalOpen ? "pointer-events-none" : ""}`}>
          {/* Top Bar */}
          <header data-dashboard-toolbar className="sticky top-0 z-20 flex flex-col items-stretch gap-2 border-b border-[#E7EAF0] bg-white/95 px-3 py-3.5 shadow-[0_2px_12px_rgba(7,26,66,0.035)] backdrop-blur sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:px-6 lg:rounded-tl-[28px] lg:px-8">
            <div className="flex w-full min-w-0 flex-nowrap items-center justify-start gap-2 sm:w-auto sm:flex-1 sm:flex-wrap sm:justify-start sm:gap-3">
              <IconButton
                onClick={openMobileMenu}
                aria-label={t("Open menu")}
                sx={{ display: { lg: "none" }, color: "#071A42" }}
              >
                <Menu className="h-5 w-5" />
              </IconButton>

              <div
                className="relative min-w-0 w-full max-w-md flex-1 sm:min-w-[160px]"
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) {
                    setSearchFocused(false);
                    setSearchActiveIndex(-1);
                  }
                }}
              >
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#747B89]" />
                <input
                  type="search"
                  value={searchQuery}
                  role="combobox"
                  aria-autocomplete="list"
                  aria-expanded={searchFocused && Boolean(searchQuery.trim())}
                  aria-controls="dashboard-search-suggestions"
                  aria-activedescendant={searchActiveIndex >= 0 ? `dashboard-search-option-${searchActiveIndex}` : undefined}
                  onFocus={() => setSearchFocused(true)}
                  onKeyDown={handleDashboardSearchKeyDown}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchActiveIndex(-1);
                  }}
                  placeholder={t("Search papers, folders, or policy numbers...")}
                  aria-label={t("Search documents")}
                  className="h-10 w-full rounded-xl border border-[#E7EAF0] bg-[#F8F9FC] pl-10 pr-4 text-sm text-[#071A42] placeholder:text-[#747B89] focus:border-[#1557E8] focus:bg-white focus:outline-none"
                />
                <AnimatePresence>
                  {searchSuggestionsOpen && (
                    <motion.div
                      key="dashboard-search-backdrop"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      onMouseDown={() => {
                        setSearchFocused(false);
                        setSearchActiveIndex(-1);
                      }}
                      className="fixed inset-0 z-[1350] touch-none bg-[#071A42]/10"
                      aria-hidden="true"
                    />
                  )}
                  {searchSuggestionsOpen && (
                    <motion.div
                      key="dashboard-search-suggestions"
                      initial={{ opacity: 0, y: -6, scale: 0.99 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.99 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="fixed left-3 right-3 top-[70px] z-[1400] origin-top sm:absolute sm:left-0 sm:right-0 sm:top-[calc(100%+8px)]"
                    >
                      <Paper
                        id="dashboard-search-suggestions"
                        role="listbox"
                        elevation={0}
                        sx={{
                          borderRadius: "14px",
                          backgroundColor: "rgba(255, 255, 255, 0.88)",
                          backgroundImage:
                            "linear-gradient(180deg, rgba(255, 255, 255, 0.94) 0%, rgba(248, 250, 254, 0.86) 100%)",
                          backdropFilter: "blur(24px) saturate(180%)",
                          WebkitBackdropFilter: "blur(24px) saturate(180%)",
                          border: "1px solid rgba(255, 255, 255, 0.95)",
                          boxShadow:
                            "0 20px 48px -12px rgba(7, 26, 66, 0.18), 0 0 0 1px rgba(7, 26, 66, 0.08), inset 0 1px 0 rgba(255, 255, 255, 1)",
                          overflow: "hidden",
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            px: 2,
                            py: 1,
                            borderBottom: "1px solid rgba(7, 26, 66, 0.06)",
                            backgroundColor: "rgba(248, 250, 254, 0.65)",
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: "0.75rem",
                              fontWeight: 500,
                              color: "#536078",
                            }}
                          >
                            {t("Suggested results")}
                          </Typography>
                          {dashboardSearchSuggestions.length > 0 && (
                            <Typography
                              sx={{
                                fontSize: "0.75rem",
                                color: "#747B89",
                                fontVariantNumeric: "tabular-nums",
                              }}
                            >
                              {dashboardSearchSuggestions.length}{t("found")}</Typography>
                          )}
                        </Box>

                        {dashboardSearchSuggestions.length ? (
                          <List disablePadding sx={{ p: "6px" }}>
                            {dashboardSearchSuggestions.map((suggestion, index) => {
                              const ResultIcon =
                                suggestion.kind === "folder" ? FolderOpen : FileText;
                              const isActive = searchActiveIndex === index;
                              return (
                                <ListItemButton
                                  key={`${suggestion.kind}-${suggestion.id}`}
                                  id={`dashboard-search-option-${index}`}
                                  role="option"
                                  aria-selected={isActive}
                                  selected={isActive}
                                  onMouseDown={(event) => event.preventDefault()}
                                  onMouseEnter={() => setSearchActiveIndex(index)}
                                  onClick={() =>
                                    selectDashboardSearchSuggestion(suggestion)
                                  }
                                  sx={{
                                    gap: 1.5,
                                    px: 1.25,
                                    py: 1,
                                    borderRadius: "10px",
                                    transition:
                                      "background-color 150ms ease, box-shadow 150ms ease",
                                    backgroundColor: isActive
                                      ? "rgba(21, 87, 232, 0.08) !important"
                                      : "transparent",
                                    "&:hover": {
                                      backgroundColor: "rgba(7, 26, 66, 0.04)",
                                    },
                                  }}
                                >
                                  <Box
                                    sx={{
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      width: 40,
                                      height: 40,
                                      flexShrink: 0,
                                      overflow: "hidden",
                                      borderRadius: "8px",
                                      border: "1px solid",
                                      borderColor: isActive
                                        ? "rgba(21, 87, 232, 0.24)"
                                        : "rgba(7, 26, 66, 0.08)",
                                      backgroundColor: isActive
                                        ? "rgba(21, 87, 232, 0.1)"
                                        : "rgba(255, 255, 255, 0.9)",
                                      color: isActive ? "#1557E8" : "#536078",
                                    }}
                                  >
                                    {suggestion.kind === "document" &&
                                    suggestion.fileUrl &&
                                    !suggestion.isPdf ? (
                                      <img
                                        src={suggestion.fileUrl}
                                        alt={suggestion.title}
                                        className="h-full w-full object-cover"
                                      />
                                    ) : (
                                      <ResultIcon className="h-4 w-4" strokeWidth={1.5} />
                                    )}
                                  </Box>
                                  <ListItemText
                                    primary={suggestion.title}
                                    secondary={suggestion.subtitle}
                                    sx={{ my: 0, minWidth: 0 }}
                                    slotProps={{
                                      primary: {
                                        noWrap: true,
                                        sx: {
                                          fontSize: "0.875rem",
                                          fontWeight: 500,
                                          color: "#071A42",
                                          lineHeight: 1.35,
                                        },
                                      },
                                      secondary: {
                                        noWrap: true,
                                        sx: {
                                          fontSize: "0.75rem",
                                          color: "#747B89",
                                          lineHeight: 1.35,
                                          mt: "1px",
                                        },
                                      },
                                    }}
                                  />
                                  <Box
                                    sx={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 1,
                                      flexShrink: 0,
                                    }}
                                  >
                                    <Chip
                                      label={
                                        suggestion.kind === "folder" ? "Folder" : "Paper"
                                      }
                                      size="small"
                                      sx={{
                                        height: 22,
                                        borderRadius: "6px",
                                        fontSize: "0.75rem",
                                        fontWeight: 500,
                                        backgroundColor: isActive
                                          ? "rgba(255, 255, 255, 0.9)"
                                          : "rgba(248, 250, 254, 0.9)",
                                        border: "1px solid rgba(7, 26, 66, 0.08)",
                                        color: isActive ? "#1557E8" : "#536078",
                                        "& .MuiChip-label": { px: 1 },
                                      }}
                                    />
                                    {isActive && (
                                      <ArrowRight
                                        className="h-3.5 w-3.5 text-[#1557E8]"
                                        strokeWidth={1.5}
                                      />
                                    )}
                                  </Box>
                                </ListItemButton>
                              );
                            })}
                          </List>
                        ) : (
                          <Box sx={{ px: 2, py: 2.25 }}>
                            <Typography sx={{ fontSize: "0.875rem", color: "#536078" }}>{t("No matching papers or folders. Press Enter to search all\n                              documents")}</Typography>
                          </Box>
                        )}

                        <Divider sx={{ borderColor: "rgba(7, 26, 66, 0.06)" }} />
                        <ListItemButton
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => {
                            setSelectedFolderId("all");
                            setActiveTab("documents");
                            setSearchFocused(false);
                          }}
                          sx={{
                            px: 2,
                            py: 1.125,
                            justifyContent: "space-between",
                            backgroundColor: "rgba(248, 250, 254, 0.65)",
                            "&:hover": {
                              backgroundColor: "rgba(21, 87, 232, 0.07)",
                            },
                          }}
                        >
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
                            <Search
                              className="h-3.5 w-3.5 shrink-0 text-[#1557E8]"
                              strokeWidth={1.5}
                            />
                            <Typography
                              noWrap
                              sx={{
                                fontSize: "0.8125rem",
                                fontWeight: 500,
                                color: "#1557E8",
                              }}
                            >{t("Search all documents for “")}{searchQuery.trim()}{t("”")}</Typography>
                          </Box>
                          <Box
                            component="kbd"
                            sx={{
                              display: { xs: "none", sm: "inline-flex" },
                              fontFamily: "inherit",
                              fontSize: "0.6875rem",
                              fontWeight: 500,
                              color: "#536078",
                              backgroundColor: "rgba(255, 255, 255, 0.9)",
                              border: "1px solid rgba(7, 26, 66, 0.12)",
                              borderRadius: "5px",
                              px: "6px",
                              py: "2px",
                              lineHeight: 1.2,
                            }}
                          >{t("Enter")}</Box>
                        </ListItemButton>
                      </Paper>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="grid w-full grid-cols-2 items-center gap-2 min-[640px]:flex min-[640px]:w-auto min-[640px]:justify-end min-[640px]:gap-2.5">
              <Tooltip title={t("How this page works")} arrow>
                <Button
                  size="small"
                  aria-label={t("About this page")}
                  onClick={(event) => setPageInfoAnchor(event.currentTarget)}
                  sx={{
                    minWidth: { xs: "100%", sm: "auto" },
                    width: { xs: "100%", sm: "auto" },
                    height: 38,
                    px: { xs: 0, sm: 1.5 },
                    gap: 0.75,
                    borderRadius: "10px",
                    textTransform: "none",
                    fontSize: "0.8125rem",
                    fontWeight: 600,
                    border: "1px solid",
                    borderColor: pageInfoAnchor ? "#1557E8" : "#C7D7FE",
                    backgroundColor: pageInfoAnchor ? "#1557E8" : "#EEF3FF",
                    color: pageInfoAnchor ? "#FFFFFF" : "#1557E8",
                    boxShadow: "none",
                    "&:hover": {
                      borderColor: "#1557E8",
                      backgroundColor: pageInfoAnchor ? "#0D43BD" : "#E0EAFF",
                      color: pageInfoAnchor ? "#FFFFFF" : "#0D43BD",
                      boxShadow: "none",
                    },
                    "&:focus-visible": {
                      outline: "2px solid #1557E8",
                      outlineOffset: "2px",
                    },
                  }}
                >
                  <Info className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  <span className="hidden sm:inline">{t("Guide")}</span>
                </Button>
              </Tooltip>
              <Popover
                open={Boolean(pageInfoAnchor)}
                anchorEl={pageInfoAnchor}
                onClose={() => setPageInfoAnchor(null)}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
                slotProps={{
                  backdrop: {
                    sx: { touchAction: "none" },
                  },
                  paper: {
                    elevation: 0,
                    sx: {
                      mt: 1,
                      width: "min(340px, calc(100vw - 24px))",
                      borderRadius: "12px",
                      border: "1px solid #E7EAF0",
                      backgroundColor: "#FFFFFF",
                      boxShadow: "0 12px 32px -8px rgba(7, 26, 66, 0.14)",
                      overflow: "hidden",
                    },
                  },
                }}
              >
                {(() => {
                  const info = PAGE_INFO[activeTab] || PAGE_INFO.dashboard;
                  return (
                    <Box>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 1.5,
                          px: 2.5,
                          py: 1.75,
                          backgroundColor: "#F8F9FC",
                          borderBottom: "1px solid #E7EAF0",
                        }}
                      >
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              width: 28,
                              height: 28,
                              borderRadius: "8px",
                              backgroundColor: "#EEF3FF",
                              border: "1px solid #C7D7FE",
                              color: "#1557E8",
                            }}
                          >
                            <Info className="h-4 w-4" strokeWidth={1.75} />
                          </Box>
                          <Typography
                            sx={{
                              fontSize: "0.875rem",
                              fontWeight: 600,
                              color: "#071A42",
                            }}
                          >
                            {t(info.title)}
                          </Typography>
                        </Box>
                        <IconButton
                          size="small"
                          aria-label={t("Close page info")}
                          onClick={() => setPageInfoAnchor(null)}
                          sx={{ color: "#747B89", p: 0.5, borderRadius: "8px" }}
                        >
                          <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </IconButton>
                      </Box>
                      <Box sx={{ px: 2.5, py: 2 }}>
                        <Typography
                          sx={{
                            fontSize: "0.8125rem",
                            lineHeight: 1.6,
                            color: "#536078",
                          }}
                        >
                          {t(info.summary)}
                        </Typography>
                        {info.tips?.length > 0 && (
                          <Box
                            component="ul"
                            sx={{
                              m: 0,
                              p: 0,
                              mt: 2,
                              pt: 2,
                              borderTop: "1px solid #E7EAF0",
                              display: "flex",
                              flexDirection: "column",
                              gap: 1.25,
                              listStyle: "none",
                            }}
                          >
                            {info.tips.map((tip) => (
                              <Box
                                component="li"
                                key={tip}
                                sx={{
                                  display: "flex",
                                  alignItems: "flex-start",
                                  gap: 1.25,
                                  fontSize: "0.75rem",
                                  color: "#071A42",
                                  lineHeight: 1.5,
                                }}
                              >
                                <Box
                                  component="span"
                                  sx={{
                                    mt: "6px",
                                    width: 6,
                                    height: 6,
                                    borderRadius: "50%",
                                    backgroundColor: "#1557E8",
                                    flexShrink: 0,
                                  }}
                                />
                                <span>{t(tip)}</span>
                              </Box>
                            ))}
                          </Box>
                        )}
                      </Box>
                    </Box>
                  );
                })()}
              </Popover>
              <Button
                variant="outlined"
                size="small"
                onClick={async () => {
                  await refreshWebsiteReminders();
                  setActiveTab("notifications");
                }}
                startIcon={<BellRing className="h-4 w-4 text-current" />}
                sx={{
                  borderColor: "#E7EAF0",
                  color: "#071A42",
                  borderRadius: 2.5,
                  textTransform: "none",
                  fontWeight: 600,
                  px: 1.5,
                  height: 38,
                  whiteSpace: "nowrap",
                  "&&:hover, &&:focus-visible": {
                    borderColor: "#9BB7F5",
                    backgroundColor: "#EEF3FF",
                    color: "#0D43BD",
                  },
                  "&&:hover .MuiButton-startIcon, &&:focus-visible .MuiButton-startIcon": {
                    color: "#0D43BD",
                  },
                  "&&:hover::before, &&:hover::after, &&:focus-visible::before, &&:focus-visible::after": {
                    backgroundColor: "transparent",
                    opacity: 0,
                    transform: "translate3d(0, 0, 0)",
                  },
                  "&:focus-visible": {
                    outline: "2px solid #1557E8",
                    outlineOffset: "2px",
                  },
                }}
              >
                <span className="tabular-nums">
                  {notificationCount} {t("Alerts")}</span>
              </Button>

              <label className="flex h-10 items-center gap-2 rounded-xl border border-[#DCE4F2] bg-[#F8FAFE] px-3 text-sm font-semibold text-[#071A42] shadow-sm transition-colors hover:border-[#9BB7F5] focus-within:border-[#1557E8] focus-within:ring-2 focus-within:ring-[#1557E8]/15">
                <Languages className="h-4 w-4 shrink-0 text-[#1557E8]" aria-hidden="true" />
                <span className="sr-only">{t("Choose language")}</span>
                <select aria-label={t("Choose language")} value={language} onChange={handleLanguageChange} className="max-w-[80px] cursor-pointer bg-transparent py-1 outline-none min-[640px]:max-w-[130px]">
                  <option value="en">{t("English")}</option>
                  <option value="hi">{t("Hindi")}</option>
                  <option value="mr">{t("Marathi")}</option>
                </select>
              </label>
              {activeTab !== "documents" && <Button
                variant="contained"
                size="small"
                disableElevation
                aria-label={t("Upload Paper")}
                onClick={handleOpenUpload}
                startIcon={<Plus className="h-4 w-4" />}
                sx={{
                  backgroundColor: "#1557E8",
                  color: "#FFFFFF",
                  borderRadius: 2.5,
                  textTransform: "none",
                  fontWeight: 600,
                  px: 2,
                  height: 38,
                  minWidth: 0,
                  whiteSpace: "nowrap",
                  "&:hover": { backgroundColor: "#071A42" },
                }}
              >
                <span className="hidden min-[640px]:inline">{t("Upload Paper")}</span>
                <span className="min-[640px]:hidden">{t("Upload")}</span>
              </Button>}
            </div>
          </header>

          {/* Content Container */}
          <main className={`mx-auto w-full ${activeTab === "documents" ? "max-w-none" : "max-w-7xl"} flex-1 space-y-9 px-4 py-6 sm:px-6 sm:py-7 lg:px-10 lg:py-9`}>
            {/* Session / Action Banner */}
            {banner && (
              <Alert
                severity={banner.type}
                onClose={() => setBanner(null)}
                sx={{ borderRadius: 2.5 }}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span>{t(banner.text)}</span>
                  {banner.actionLabel && (
                    <Button
                      size="small"
                      variant="contained"
                      disableElevation
                      onClick={banner.onAction}
                      sx={{
                        backgroundColor: "#1557E8",
                        color: "#FFFFFF",
                        textTransform: "none",
                        fontWeight: 700,
                        whiteSpace: "nowrap",
                        "&:hover": { backgroundColor: "#0E45C4" },
                      }}
                    >
                      {t(banner.actionLabel)}
                    </Button>
                  )}
                </div>
              </Alert>
            )}

            {/* ============================================================ */}
            {/* TAB 1: DASHBOARD (CLEAN, SPACIOUS BENTO LAYOUT)              */}
            {/* ============================================================ */}
            {activeTab === "dashboard" && (
              <div className="space-y-8">
                {/* Greeting + 3 Quick Action Cards */}
                <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12">
                  <div className="lg:col-span-5">
                    <h1 className="text-2xl font-bold tracking-[-0.025em] text-[#071A42] sm:text-3xl">
                      {authUser
                        ? `${t("Hello")}, ${authUser.name}!`
                        : t("Welcome to MngWell")}
                    </h1>
                    <p className="mt-2 text-sm leading-relaxed text-[#747B89]">
                      {t("Your papers, due dates, and reminders in one calm place.")}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-2.5">
                      {activeDocs.length === 0 && (
                        <>
                          <Button
                            variant="contained"
                            size="small"
                            disableElevation
                            onClick={handleOpenUpload}
                            startIcon={<UploadCloud className="h-4 w-4" />}
                            sx={{
                              backgroundColor: "#1557E8",
                              textTransform: "none",
                              fontWeight: 600,
                              borderRadius: 2,
                              "&:hover": { backgroundColor: "#071A42" },
                            }}
                          >
                            {t("Upload First Paper")}
                          </Button>
                          <Button
                            variant="outlined"
                            size="small"
                            onClick={handleLoadSampleData}
                            sx={{
                              borderColor: "#E7EAF0",
                              backgroundColor: "#FFFFFF",
                              color: "#071A42",
                              textTransform: "none",
                              fontWeight: 600,
                              borderRadius: 2,
                            }}
                          >
                            {t("Try sample records")}
                          </Button>
                        </>
                      )}
                      {renderDemoInsuranceButton()}
                    </div>
                  </div>

                  {/* 3 Clean Quick Action Cards */}
                  <div className="grid grid-cols-3 gap-2 sm:gap-4 lg:col-span-7">
                    {[
                      {
                        icon: UploadCloud,
                        title: t("Upload Paper"),
                        action: handleOpenUpload,
                      },
                      {
                        icon: FolderOpen,
                        title: t("My Folders"),
                        action: () => setActiveTab("documents"),
                      },
                      {
                        icon: Sparkles,
                        title: t("Ask Helper"),
                        action: () => setActiveTab("assistant"),
                      },
                    ].map((card) => {
                      const Icon = card.icon;
                      return (
                        <Paper
                          key={card.title}
                          component="button"
                          type="button"
                          elevation={0}
                          onClick={card.action}
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            textAlign: "center",
                            aspectRatio: { xs: "1 / 1", sm: "auto" },
                            py: { xs: 1, sm: 3 },
                            px: { xs: 0.75, sm: 2 },
                            border: "1px solid #E7EAF0",
                            borderRadius: { xs: 2, sm: 3 },
                            backgroundColor: "#FFFFFF",
                            transition: "border-color 150ms ease, transform 150ms ease",
                            "&:hover": {
                              borderColor: "#1557E8",
                              transform: "translateY(-2px)",
                            },
                          }}
                        >
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF3FF] text-[#1557E8] sm:h-11 sm:w-11">
                            <Icon className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={1.75} />
                          </span>
                          <p className="mt-2 text-xs font-semibold leading-tight text-[#071A42] sm:mt-3 sm:text-sm">
                            {t(card.title)}
                          </p>
                        </Paper>
                      );
                    })}
                  </div>
                </div>

                {/* 3-Column Bento Grid */}
                <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
                  {/* LEFT COLUMN: Single Clean Needs Attention Card */}
                  <div className="lg:col-span-4">
                    <Paper
                      elevation={0}
                      sx={{
                        border: "1px solid #E7EAF0",
                        borderRadius: 3,
                        backgroundColor: "#FFFFFF",
                        p: 3,
                        height: "100%",
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <h2 className="text-base font-bold text-[#071A42]">
                          {t("Needs Attention")}
                        </h2>
                        <Button
                          size="small"
                          onClick={() => setActiveTab("reminders")}
                          sx={{
                            textTransform: "none",
                            fontSize: "0.75rem",
                            fontWeight: 600,
                            color: "#1557E8",
                          }}
                        >
                          {t("See all")}
                        </Button>
                      </div>

                      <div className="mt-4 space-y-3">
                        {expiredDocs.length === 0 &&
                        dueSoonDocs.length === 0 &&
                        unconfirmedDocs.length === 0 ? (
                          <div className="rounded-xl border border-dashed border-[#E7EAF0] bg-[#F8F9FC] p-5 text-center">
                            <CheckCircle2 className="mx-auto h-6 w-6 text-[#1557E8]" />
                            <p className="mt-2 text-xs font-semibold text-[#071A42]">{t("You're all caught up")}</p>
                            <p className="mt-1 text-xs text-[#747B89]">
                              {t("Upcoming due dates and checks will appear here.")}
                            </p>
                          </div>
                        ) : (
                          <>
                            {unconfirmedDocs.slice(0, 1).map((doc) => (
                              <div
                                key={`confirm-${doc.id}`}
                                className="rounded-xl border border-[#E7EAF0] bg-[#F8F9FC] p-3.5"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <p className="truncate text-xs font-bold text-[#071A42]">
                                    {doc.title}
                                  </p>
                                  <span className="text-[11px] font-semibold text-[#1557E8]">{t("Check date")}</span>
                                </div>
                                <p className="mt-1 text-xs text-[#747B89]">{t("Extracted:")} {doc.expiryDate || "Not set"}
                                </p>
                                <Button
                                  size="small"
                                  variant="contained"
                                  disableElevation
                                  onClick={() => handleConfirmExpiry(doc.id)}
                                  sx={{
                                    mt: 1.5,
                                    backgroundColor: "#1557E8",
                                    textTransform: "none",
                                    fontSize: "0.72rem",
                                    fontWeight: 600,
                                    borderRadius: 1.5,
                                    "&:hover": { backgroundColor: "#071A42" },
                                  }}
                                >{t("Confirm Date")}</Button>
                              </div>
                            ))}

                            {[...expiredDocs, ...dueSoonDocs]
                              .slice(0, 2)
                              .map((doc) => {
                                const isExpired =
                                  getExpiryGroup(doc.expiryDate) === "expired";
                                return (
                                  <button
                                    key={doc.id}
                                    type="button"
                                    onClick={() => jumpToDocument(doc.id)}
                                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#E7EAF0] bg-[#F8F9FC] px-3.5 py-3 text-left transition-colors hover:border-[#1557E8]"
                                  >
                                    <div className="flex min-w-0 items-center gap-2.5">
                                      <Clock
                                        className={`h-4 w-4 shrink-0 ${
                                          isExpired
                                            ? "text-red-600"
                                            : "text-[#1557E8]"
                                        }`}
                                      />
                                      <span className="truncate text-xs font-semibold text-[#071A42]">
                                        {doc.title}
                                      </span>
                                    </div>
                                    <span
                                      className={`shrink-0 text-xs font-semibold ${
                                        isExpired
                                          ? "text-red-600"
                                          : "text-[#1557E8]"
                                      }`}
                                    >
                                      {getDaysLeftLabel(doc.expiryDate, t)}
                                    </span>
                                  </button>
                                );
                              })}

                            {mismatches.length > 0 && (
                              <button
                                type="button"
                                onClick={() => setActiveTab("documents")}
                                className="flex w-full items-center justify-between rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-3 text-left text-xs font-semibold text-amber-900"
                              >
                                <span className="flex items-center gap-2">
                                  <AlertTriangle className="h-4 w-4 text-amber-700" />
                                  {mismatches.length} {t("detail mismatch to review")}</span>
                                <ChevronRight className="h-4 w-4" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </Paper>
                  </div>

                  {/* CENTER COLUMN: Clean Calendar Card */}
                  <div className="lg:col-span-5">
                    <Paper
                      elevation={0}
                      sx={{
                        border: "1px solid #E7EAF0",
                        borderRadius: 3,
                        backgroundColor: "#FFFFFF",
                        p: 3,
                        height: "100%",
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <CalendarIcon className="h-4.5 w-4.5 text-[#1557E8]" />
                          <h2 className="text-base font-bold text-[#071A42]">
                            {calendarMeta.monthLabel}
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveTab("renewal")}
                          className="text-xs font-semibold text-[#1557E8] hover:underline"
                        >{t("Renewal Help")}</button>
                      </div>

                      {/* Mini Month Grid */}
                      <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium text-[#747B89]">
                        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                          <div key={`${d}-${i}`} className="py-1">
                            {d}
                          </div>
                        ))}
                        {Array.from({ length: calendarMeta.firstDay }).map(
                          (_, i) => (
                            <div key={`empty-${i}`} />
                          )
                        )}
                        {Array.from({ length: calendarMeta.daysInMonth }).map(
                          (_, idx) => {
                            const day = idx + 1;
                            const isToday = day === calendarMeta.todayDate;
                            const expiryTitles = calendarMeta.expiryDays.get(day) || [];
                            const hasExpiry = expiryTitles.length > 0;
                            const hoverLabel = hasExpiry
                              ? `${expiryTitles.join(", ")} renewal${expiryTitles.length > 1 ? "s" : ""} · ${calendarMeta.monthLabel} ${day}`
                              : `${calendarMeta.monthLabel} ${day}`;
                            return (
                              <div
                                key={day}
                                aria-label={hoverLabel}
                                tabIndex={hasExpiry ? 0 : undefined}
                                className="group relative flex h-8 items-center justify-center rounded-lg focus:outline-none"
                              >
                                <span className={`flex h-full w-full items-center justify-center rounded-lg text-xs tabular-nums ${
                                  hasExpiry
                                    ? "bg-[#FDE8E7] font-bold text-[#B42318] ring-1 ring-inset ring-[#F5B7B3]"
                                    : isToday
                                    ? "bg-[#071A42] font-bold text-white"
                                    : "text-[#171C28]"
                                }`}>
                                  {day}
                                </span>
                                {hasExpiry && (
                                  <span role="tooltip" className="pointer-events-none absolute bottom-[calc(100%+6px)] left-1/2 z-50 w-max max-w-52 -translate-x-1/2 translate-y-1 rounded-lg bg-[#071A42] px-2.5 py-1.5 text-left text-[11px] font-semibold leading-4 text-white opacity-0 shadow-lg transition duration-150 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                                    {hoverLabel}
                                  </span>
                                )}
                              </div>
                            );
                          }
                        )}
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-[#E7EAF0] pt-4 text-xs">
                        <span className="text-[#747B89]">
                          <strong className="text-[#071A42] tabular-nums">
                            {dueSoonDocs.length}
                          </strong>{" "}{t("due soon")}</span>
                        <span className="text-[#747B89]">
                          <strong className="text-[#071A42] tabular-nums">
                            {upToDateDocs.length}
                          </strong>{" "}{t("up to date")}</span>
                        <span className="text-[#747B89]">
                          <strong className="text-[#071A42] tabular-nums">
                            {expiredDocs.length}
                          </strong>{" "}{t("expired")}</span>
                      </div>
                    </Paper>
                  </div>

                  {/* RIGHT COLUMN: Simple Space Summary + Clean Go Premium Card */}
                  <div className="space-y-6 lg:col-span-3">
                    <Paper
                      elevation={0}
                      sx={{
                        border: "1px solid #E7EAF0",
                        borderRadius: 3,
                        backgroundColor: "#FFFFFF",
                        p: 3,
                      }}
                    >
                      <h2 className="text-base font-bold text-[#071A42]">{t("Your Space")}</h2>
                      <div className="mt-4 space-y-3 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-[#747B89]">{t("Folders")}</span>
                          <span className="font-bold text-[#071A42] tabular-nums">
                            {folders.length}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[#747B89]">{t("Saved papers")}</span>
                          <span className="font-bold text-[#071A42] tabular-nums">
                            {activeDocs.length}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[#747B89]">{t("Plan")}</span>
                          <span className="font-semibold text-[#1557E8]">
                            {currentPlan.name}
                          </span>
                        </div>
                      </div>
                    </Paper>

                    {planId !== "premium" && <Paper
                      elevation={0}
                      sx={{
                        borderRadius: 3,
                        backgroundColor: "#071A42",
                        color: "#FFFFFF",
                        p: 3,
                      }}
                    >
                      <h2 className="text-lg font-bold text-white">{t("Go Premium")}</h2>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{t("Unlock family group folders and WhatsApp reminders.")}</p>
                      <Button
                        fullWidth
                        variant="contained"
                        disableElevation
                        onClick={() => setActiveTab("plans")}
                        endIcon={<ArrowRight className="h-4 w-4" />}
                        sx={{
                          mt: 2.5,
                          backgroundColor: "#1557E8",
                          color: "#FFFFFF",
                          textTransform: "none",
                          fontWeight: 600,
                          borderRadius: 2,
                          "&:hover": { backgroundColor: "#2868F5" },
                        }}
                      >{t("See Plans")}</Button>
                    </Paper>}
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================ */}
            {/* TAB 2: DOCUMENTS & FOLDERS                                   */}
            {/* ============================================================ */}
            {activeTab === "documents" && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold text-[#071A42]">{t("Documents & Folders")}</h1>
                    <p className="text-sm text-[#747B89]">{t("Organize your records into folders, confirm AI-extracted\n                      dates, and review any mismatches.")}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {renderDemoInsuranceButton()}
                    {selectedFolderId === "all" && <Button
                      variant="contained"
                      size="small"
                      disableElevation
                      disabled={selectedFolderId === "all" && currentPlan.folderCountLimit !== null && folders.length >= currentPlan.folderCountLimit}
                      onClick={() => {
                        if (selectedFolderId === "all") {
                          setNewFolderName("");
                          setNewFolderScope("personal");
                          setFolderError("");
                          captureModalScrollState();
                          setNewFolderOpen(true);
                        } else {
                          handleOpenUploadInFolder(selectedFolderId);
                        }
                      }}
                      startIcon={<Plus className="h-4 w-4" />}
                      sx={{
                        backgroundColor: "#1557E8",
                        textTransform: "none",
                        fontWeight: 600,
                        borderRadius: 2,
                      }}
                    >{t("New Folder")}</Button>}
                  </div>
                </div>

                <div className="space-y-5">
                  {selectedFolderId === "all" ? (
                    <>
                      <section className="space-y-4">
                        <div className="flex flex-wrap items-end justify-between gap-2">
                          <div><h2 className="text-lg font-bold text-[#071A42]">{t("Your folders")}</h2><p className="text-sm text-[#747B89]">{t("Open a folder to view and add its documents.")}</p></div>
                          <p className="text-xs font-medium text-[#747B89]">{currentPlan.folderCountLimit == null ? `${folders.length} ${t("folders")}` : `${folders.length} / ${currentPlan.folderCountLimit} ${t("folders")}`}</p>
                        </div>
                        <div className="flex flex-wrap items-start gap-4">
                          {folders.map((folder) => {
                            const isProtected = Boolean(folder.isProtected);
                            const isUnlocked = !isProtected || Boolean(getFolderUnlockSessions()[folder.id]);
                            return <Paper key={folder.id} elevation={0} sx={{ width: "100%", maxWidth: 460, border: isProtected ? "1px solid #C7D7FE" : "1px solid #E7EAF0", borderRadius: 3, p: 1.5, backgroundColor: "#FFFFFF" }}>
                              <div className="flex items-center justify-between gap-1">
                                <button type="button" onClick={() => handleOpenFolder(folder)} className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-[#F8F9FC]">
                                  <span className={`rounded-xl p-3 ${isProtected ? (isUnlocked ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700") : "bg-[#EEF3FF] text-[#1557E8]"}`}>
                                    {isProtected ? (isUnlocked ? <Unlock className="h-7 w-7" /> : <FolderLock className="h-7 w-7" />) : <FolderOpen className="h-7 w-7" />}
                                  </span>
                                  <span className="min-w-0">
                                    <span className="flex flex-wrap items-center gap-1.5">
                                      <span className="truncate font-bold text-[#071A42]">{t(folder.name)}</span>
                                      {isProtected && (
                                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${isUnlocked ? "bg-emerald-50 text-emerald-700" : "bg-amber-100 text-amber-800"}`}>
                                          {isUnlocked ? <Unlock className="h-2.5 w-2.5" /> : <Lock className="h-2.5 w-2.5" />}
                                          {isUnlocked ? t("Unlocked") : t("Protected")}
                                        </span>
                                      )}
                                    </span>
                                    <span className="mt-1 block text-xs text-[#747B89]">
                                      {t(folder.scope === "family" ? "Family folder" : "Personal folder")}
                                      {isProtected && !isUnlocked ? ` · ${t("Password required")}` : ""}
                                    </span>
                                  </span>
                                </button>
                                <Tooltip title={isProtected ? "Disable folder password protection" : "Enable folder password protection"} arrow>
                                  <IconButton
                                    aria-label={isProtected ? `Disable protection on ${folder.name}` : `Protect ${folder.name}`}
                                    onClick={() => handleToggleFolderProtection(folder, !isProtected)}
                                    size="small"
                                    sx={{ color: isProtected ? "#1557E8" : "#64748B" }}
                                  >
                                    {isProtected ? <ShieldCheck className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                                  </IconButton>
                                </Tooltip>
                                {isProtected && isUnlocked && (
                                  <Tooltip title={t("Lock folder now")} arrow>
                                    <IconButton
                                      aria-label={`Lock ${folder.name}`}
                                      onClick={() => handleLockProtectedFolder(folder.id)}
                                      size="small"
                                      sx={{ color: "#B45309" }}
                                    >
                                      <Lock className="h-4 w-4" />
                                    </IconButton>
                                  </Tooltip>
                                )}
                                <IconButton aria-label={`Rename ${folder.name}`} title={t("Rename folder")} onClick={() => openRenameFolder(folder)} size="small"><Pencil className="h-4 w-4" /></IconButton>
                                <IconButton aria-label={`Remove ${folder.name}`} onClick={() => setDeleteFolderTarget(folder)} size="small"><Trash2 className="h-4 w-4" /></IconButton>
                              </div>
                            </Paper>;
                          })}
                        </div>
                        {folders.length === 0 && <Paper elevation={0} sx={{ border: "1px dashed #D6E0F5", borderRadius: 3, p: 4, textAlign: "center", backgroundColor: "#FFFFFF" }}><FolderOpen className="mx-auto h-9 w-9 text-[#1557E8]" /><p className="mt-3 font-semibold text-[#071A42]">{t("No folders yet")}</p><p className="mt-1 text-sm text-[#747B89]">{t("Create your first folder to start organizing documents.")}</p></Paper>}
                      </section>
                      <div className={`grid grid-cols-1 items-start gap-4 ${mismatches.length > 0 ? "lg:grid-cols-2" : "lg:grid-cols-1"}`}>
                      <Paper elevation={0} sx={{ border: "1px solid #E7EAF0", borderRadius: 3, p: 3, backgroundColor: "#FFFFFF" }}>
                        <h2 className="mb-4 text-sm font-bold text-[#071A42]">{t("Your document summary")}</h2>
                        <div className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${mismatches.length === 0 ? "xl:grid-cols-4" : ""}`}>
                          {[{ label: "Total documents", value: documents.length, icon: FileText }, { label: "Expired", value: activeDocs.filter((doc) => getExpiryGroup(doc.expiryDate) === "expired").length, icon: AlertTriangle }, { label: "Expiring soon", value: activeDocs.filter((doc) => getExpiryGroup(doc.expiryDate) === "due-soon").length, icon: Clock }, { label: "Renewed", value: archivedDocs.length, icon: RefreshCw }].map((stat) => <div key={stat.label} className="flex min-w-0 items-center justify-between gap-4 rounded-2xl border border-[#E7EAF0] bg-[#FBFCFE] px-4 py-3.5">
                            <div className="min-w-0"><p className="truncate text-sm font-medium text-[#747B89]">{t(stat.label)}</p><p className="mt-1 text-2xl font-bold leading-none text-[#071A42] tabular-nums">{stat.value}</p></div>
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF3FF] text-[#1557E8]"><stat.icon className="h-5 w-5" /></span>
                          </div>)}
                        </div>
                      </Paper>
                      {mismatches.length > 0 && <Paper elevation={0} sx={{ border: "1px solid #FDE68A", borderRadius: 3, backgroundColor: "#FFFBEB", p: 2.5 }}>
                        <div className="flex items-start gap-3"><AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" /><div className="min-w-0 flex-1 space-y-3">
                          <div className="flex flex-wrap items-start justify-between gap-2"><div><h2 className="text-sm font-bold text-[#071A42]">{t("Possible detail mismatches found across your files")}</h2><p className="mt-1 text-xs text-[#747B89]">{t("Check these values against the source documents. MngWell never changes them automatically.")}</p></div><Button size="small" variant="outlined" onClick={() => setActiveTab("consistency")} sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2, borderColor: "#F59E0B", color: "#92400E", backgroundColor: "#FFFFFF" }}>{t("Review & Resolve")}</Button></div>
                      <div className="space-y-3">{mismatches.map((m) => { const expanded = Boolean(expandedMismatches[m.id]); const entries = expanded ? m.entries : m.entries.slice(0, 2); return <div key={m.id} className="rounded-xl border border-amber-200 bg-white p-3"><p className="text-xs font-bold text-[#071A42]">{m.field} {t("differs")}</p><ul className="mt-2 space-y-2 text-xs">{entries.map((entry) => <li key={entry.docId} className="flex flex-col gap-0.5 border-t border-[#F1F3F7] pt-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3"><button type="button" onClick={() => { setHighlightedDocId(entry.docId); const sourceDoc = documents.find((doc) => doc.id === entry.docId); if (sourceDoc) setSelectedFolderId(sourceDoc.folderId); }} className="text-left font-semibold text-[#1557E8] hover:underline">{entry.docTitle}</button><span className="break-words text-[#171C28]">{entry.value}</span></li>)}</ul>{m.entries.length > 2 && <Button size="small" onClick={() => setExpandedMismatches((prev) => ({ ...prev, [m.id]: !expanded }))} sx={{ mt: 1, px: 0, minWidth: 0, textTransform: "none" }}>{expanded ? t("Show less") : `${t("Show")} ${m.entries.length - 2} ${t("more")}`}</Button>}</div>; })}</div>
                        </div></div>
                      </Paper>}
                      </div>
                      <ConsistencyDashboard
                        report={effectiveConsistencyReport}
                        loading={consistencyLoading}
                        error={consistencyError}
                        onRefresh={refreshConsistencyReport}
                        onAssignIdentity={handleAssignIdentity}
                        onResolveMismatch={handleResolveMismatch}
                        onReopenResolution={handleReopenResolution}
                        onCorrectOcr={handleCorrectOcr}
                        onOpenDocument={(docId, folderId) => {
                          const found = documents.find((doc) => String(doc.id) === String(docId));
                          if (found) openDocumentDetails(found);
                          else jumpToDocument(docId, folderId);
                        }}
                        t={t}
                      />
                    </>
                  ) : (
                    <>
                      {(() => { const folder = folders.find((item) => item.id === selectedFolderId); const folderDocs = documents.filter((doc) => doc.folderId === selectedFolderId); return <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7EAF0] bg-white p-4 sm:p-5">
                        <div className="flex min-w-0 items-center gap-3"><Button variant="outlined" onClick={() => setSelectedFolderId("all")} startIcon={<ArrowLeft className="h-4 w-4" />} sx={{ minWidth: "auto", textTransform: "none", fontWeight: 600, borderRadius: 2, px: 1.75, py: 0.65, backgroundColor: "#EEF3FF", borderColor: "#D6E0F5", color: "#1557E8", "&:hover": { backgroundColor: "#1557E8", borderColor: "#1557E8", color: "#FFFFFF" } }}>{t("Folders")}</Button><span className="h-8 border-l border-[#E7EAF0]" /><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="truncate text-lg font-bold text-[#071A42]">{folder?.name ? t(folder.name) : t("Folder")}</h2>{folder?.isProtected && <Chip size="small" icon={<Lock className="h-3 w-3" />} label={t("Protected")} sx={{ height: 22, fontSize: "0.7rem", fontWeight: 600, backgroundColor: "#ECFDF3", color: "#027A48" }} />}</div><p className="text-xs text-[#747B89]">{folderDocs.length} {t("documents stored")}</p></div></div>
                        <div className="flex flex-wrap items-center gap-2">{folder?.isProtected ? <Button variant="outlined" color="warning" onClick={() => handleLockProtectedFolder(folder.id)} startIcon={<Lock className="h-4 w-4" />} sx={{ textTransform: "none" }}>{t("Lock folder")}</Button> : folder && <Button variant="outlined" onClick={() => handleToggleFolderProtection(folder, true)} startIcon={<Lock className="h-4 w-4" />} sx={{ textTransform: "none" }}>{t("Protect folder")}</Button>}<Button variant="outlined" onClick={() => openRenameFolder(folder)} startIcon={<Pencil className="h-4 w-4" />} sx={{ textTransform: "none" }}>{t("Rename")}</Button><Button variant="outlined" onClick={() => setDeleteFolderTarget(folder)} startIcon={<Trash2 className="h-4 w-4" />} sx={{ textTransform: "none" }}>{t("Remove folder")}</Button><Button variant="contained" onClick={() => handleOpenUploadInFolder(selectedFolderId)} startIcon={<Plus className="h-4 w-4" />} sx={{ backgroundColor: "#1557E8", textTransform: "none" }}>{t("Add document")}</Button></div>
                      </div>; })()}
                      {(() => { const folderDocs = documents.filter((doc) => doc.folderId === selectedFolderId); const active = folderDocs.filter((doc) => doc.status !== "archived"); const values = [{ label: "Files", value: folderDocs.length, icon: FileText }, { label: "Expired", value: active.filter((doc) => getExpiryGroup(doc.expiryDate) === "expired").length, icon: AlertTriangle }, { label: "Expiring soon", value: active.filter((doc) => getExpiryGroup(doc.expiryDate) === "due-soon").length, icon: Clock }, { label: "Renewed", value: folderDocs.filter((doc) => doc.status === "archived").length, icon: RefreshCw }]; return <Paper elevation={0} sx={{ border: "1px solid #E7EAF0", borderRadius: 3, p: 2, backgroundColor: "#FFFFFF" }}><div className="grid grid-cols-2 divide-x divide-y divide-[#E7EAF0] sm:grid-cols-4 sm:divide-y-0">{values.map((item) => <div key={item.label} className="flex items-center justify-between gap-2 px-3 py-2"><div><p className="text-xs text-[#747B89]">{t(item.label)}</p><p className="mt-0.5 text-xl font-bold text-[#071A42]">{item.value}</p></div><item.icon className="h-5 w-5 text-[#1557E8]" /></div>)}</div></Paper>; })()}
                    </>
                  )}
                  {/* Documents List */}
                  {(selectedFolderId !== "all" || searchQuery.trim()) && <>
                    {selectedFolderId === "all" && searchQuery.trim() && (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-lg font-bold text-[#071A42]">{t("Search results for")} “{searchQuery.trim()}”</h2>
                        <Button size="small" variant="outlined" onClick={() => setSearchQuery("")} sx={{ textTransform: "none" }}>{t("Clear search")}</Button>
                      </div>
                    )}
                    <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                    {filteredDocs.length === 0 ? (
                      <Paper
                        className="col-span-full"
                        elevation={0}
                        sx={{
                          border: "1px dashed #D6E0F5",
                          borderRadius: 3,
                          backgroundColor: "#FFFFFF",
                          p: 5,
                          textAlign: "center",
                        }}
                      >
                        <FileText className="mx-auto h-10 w-10 text-[#1557E8]" />
                        <h3 className="mt-3 text-base font-bold text-[#071A42]">
                          {searchQuery
                            ? t("No matching papers found")
                            : t("No papers in this folder yet")}
                        </h3>
                        <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#747B89]">{t("Upload a passport, driving licence, insurance policy,\n                          or warranty card. MngWell will scan key dates for your\n                          review.")}</p>
                      </Paper>
                    ) : (
                      filteredDocs.map((doc) => {
                        const isPdf = doc.fileName?.toLowerCase().endsWith(".pdf");
                        return <Paper id={`document-card-${doc.id}`} key={doc.id} elevation={0} sx={{ border: highlightedDocId === doc.id ? "2px solid #1557E8" : "1px solid #E7EAF0", borderRadius: 2.5, backgroundColor: "#FFFFFF", p: 1.25, minWidth: 0 }}>
                          <button type="button" onClick={() => openDocumentDetails(doc)} className="block w-full overflow-hidden rounded-lg border border-[#E7EAF0] bg-[#F8F9FC]" aria-label={`Preview ${doc.title}`}>
                            {doc.fileUrl && !isPdf ? <img src={doc.fileUrl} alt={`Preview of ${doc.title}`} className="h-28 w-full object-cover" /> : <div className="flex h-28 items-center justify-center text-[#1557E8]"><FileText className="h-8 w-8" />{isPdf && <span className="ml-2 text-xs font-semibold">{t("PDF")}</span>}</div>}
                          </button>
                          <button type="button" onClick={() => openDocumentDetails(doc)} className="mt-2 block w-full truncate text-left text-sm font-semibold text-[#071A42]" title={doc.title}>{doc.title}</button>
                          <p className="mt-0.5 truncate text-[11px] text-[#747B89]">{t(doc.docType)}</p>
                          <p className="mt-1 truncate text-[11px] font-medium text-[#536078]">{doc.expiryDate ? getDaysLeftLabel(doc.expiryDate, t) : t("No expiry date")}</p>
                          <div className="mt-2 flex items-center justify-between gap-1 border-t border-[#E7EAF0] pt-2">
                            <Button size="small" onClick={() => openDocumentDetails(doc)} sx={{ minWidth: 0, px: 0.5, textTransform: "none", fontSize: "0.72rem" }}>{t("View details")}</Button>
                            <div className="flex items-center">
                              <IconButton aria-label={`Rename ${doc.title}`} title={t("Rename file")} onClick={() => openDocumentDetails(doc)} size="small"><Pencil className="h-4 w-4" /></IconButton>
                              <IconButton aria-label={`Remove ${doc.title}`} title={t("Remove file")} onClick={() => setDocumentDeleteTarget(doc)} size="small"><Trash2 className="h-4 w-4 text-red-600" /></IconButton>
                              {!doc.confirmed && <IconButton aria-label={`Confirm expiry for ${doc.title}`} title={t("Confirm date")} onClick={() => handleConfirmExpiry(doc.id)} size="small"><CheckCircle2 className="h-4 w-4 text-[#1557E8]" /></IconButton>}
                              <IconButton aria-label={`Mark ${doc.title} renewed`} title={t("Mark renewed")} onClick={() => { setRenewDoc(doc); setRenewNewTitle(`${doc.title} (Renewed)`); }} size="small"><RefreshCw className="h-4 w-4" /></IconButton>
                            </div>
                          </div>
                        </Paper>;
                      })
                    )}

                    {/* Archived Documents */}
                    {archivedDocs.filter((doc) => doc.folderId === selectedFolderId).length > 0 && (
                      <Paper
                        className="col-span-full"
                        elevation={0}
                        sx={{
                          border: "1px solid #E7EAF0",
                          borderRadius: 3,
                          backgroundColor: "#FFFFFF",
                          p: 2.5,
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <Archive className="h-4.5 w-4.5 text-[#747B89]" />
                          <h3 className="text-sm font-bold text-[#071A42]">{t("Archived Old Copies (")}{archivedDocs.filter((doc) => doc.folderId === selectedFolderId).length}{t(")")}</h3>
                        </div>
                        <div className="mt-3 space-y-2">
                          {archivedDocs.filter((doc) => doc.folderId === selectedFolderId).map((arch) => (
                            <div
                              key={arch.id}
                              className="flex items-center justify-between rounded-xl border border-[#E7EAF0] bg-[#F8F9FC] px-3.5 py-2 text-xs text-[#747B89]"
                            >
                              <span className="font-medium text-[#071A42]">
                                {arch.title}
                              </span>
                              <span>{t("Archived after renewal")}</span>
                            </div>
                          ))}
                        </div>
                      </Paper>
                    )}
                  </div>
                  </>}
                </div>
              </div>
            )}

            {activeTab === "consistency" && (
              <ConsistencyDashboard
                report={effectiveConsistencyReport}
                loading={consistencyLoading}
                error={consistencyError}
                onRefresh={refreshConsistencyReport}
                onAssignIdentity={handleAssignIdentity}
                onResolveMismatch={handleResolveMismatch}
                onReopenResolution={handleReopenResolution}
                onCorrectOcr={handleCorrectOcr}
                onOpenDocument={(docId, folderId) => {
                  const found = documents.find((d) => String(d.id) === String(docId));
                  if (found) {
                    openDocumentDetails(found);
                  } else {
                    jumpToDocument(docId, folderId);
                  }
                }}
                t={t}
              />
            )}

            {activeTab === "graph" && (
              <DocumentRelationshipGraph
                allowed={currentPlan.relationshipGraphAllowed !== false}
                onUpgrade={() => setActiveTab("plans")}
                onBanner={setBanner}
                onOpenDocument={async (docId) => {
                  const found = documents.find((d) => String(d.id) === String(docId));
                  if (found) {
                    openDocumentDetails(found);
                    return;
                  }
                  try {
                    const result = await apiFetch(`/api/documents/${docId}`);
                    const raw = result.document || result;
                    const fetched = {
                      ...raw,
                      id: raw.id || String(raw._id || docId),
                      folderId: String(raw.folderId || ""),
                      extractedConfidence: raw.confirmed ? "Confirmed" : "Needs your check",
                      uploadedAt: (raw.createdAt || raw.uploadedAt || "").slice(0, 10),
                    };
                    setDocuments((prev) => prev.some((d) => String(d.id) === String(fetched.id)) ? prev : [fetched, ...prev]);
                    openDocumentDetails(fetched);
                  } catch {
                    setActiveTab("documents");
                  }
                }}
              />
            )}

            {activeTab === "family" && (
              <FamilyGroupPanel
                documents={activeDocs}
                folders={folders}
                currentUser={authUser}
                onRefreshDocuments={refreshFoldersAndDocs}
                onUpgrade={() => setActiveTab("plans")}
              />
            )}

            {/* ============================================================ */}
            {/* TAB 3: SMART HELPER (EXPLAINS AI + SOURCE LINKS)             */}
            {/* ============================================================ */}
            {activeTab === "assistant" && (
              <div className="mx-auto max-w-4xl space-y-5">
                <div className="flex flex-col gap-4 border-b border-[#E7EAF0] pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src="/well-ai-logo.jpg"
                      alt="MngWell AI"
                      className="h-14 w-14 shrink-0 rounded-xl border border-[#E7EAF0] bg-white object-contain p-0.5"
                    />
                    <div>
                      <h1 className="text-2xl font-bold text-[#071A42]">
                        {t("MngWell AI")}
                      </h1>
                      <p className="text-sm text-[#747B89]">
                        {t("Powered by MngWell · AI Document Intelligence across your records, renewals, and source citations.")}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {authUser && aiUnlockedUntil && aiRemainingSeconds > 0 && (
                      <Button
                        variant="outlined"
                        size="small"
                        color="warning"
                        startIcon={<Lock className="h-4 w-4" />}
                        onClick={handleEndAiSession}
                        sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600 }}
                      >{t("End Session (")}{formatSessionCountdown(aiRemainingSeconds)}{t(")")}</Button>
                    )}
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<Plus className="h-4 w-4" />}
                      onClick={handleStartNewChat}
                      disabled={aiLoading}
                      sx={{ backgroundColor: "#1557E8", borderRadius: 2, textTransform: "none", fontWeight: 600, "&:hover": { backgroundColor: "#0D43BD" } }}
                    >
                      {t("New chat")}
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<Clock className="h-4 w-4" />}
                      onClick={() => setChatHistoryOpen(true)}
                      sx={{ borderColor: "#DCE2EC", color: "#071A42", borderRadius: 2, textTransform: "none", fontWeight: 600, "&:hover": { borderColor: "#9BB7F5", backgroundColor: "#EEF3FF" } }}
                    >
                      {t("History")}{chatHistory.length || chatSessions.length ? ` (${chatSessions.length + (chatHistory.length ? 1 : 0)})` : ""}
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<Trash2 className="h-4 w-4" />}
                      onClick={() => setClearChatHistoryOpen(true)}
                      disabled={chatHistory.length === 0 && chatSessions.length === 0}
                      sx={{ borderColor: "#F0D2D0", color: "#B42318", borderRadius: 2, textTransform: "none", fontWeight: 600, "&:hover": { borderColor: "#E5A6A2", backgroundColor: "#FEF3F2" }, "&.Mui-disabled": { color: "#A0A6B1", borderColor: "#E7EAF0" } }}
                    >
                      {t("Clear history")}
                    </Button>
                  </div>
                </div>

                {authUser && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7EAF0] bg-white px-4 py-3 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      {!securityStatus?.hasSecurityPassword ? (
                        <>
                          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
                          <span className="text-[#536078]">{t("Create a")} <strong className="text-[#071A42]">{t("Security Password")}</strong> {t("before asking questions about your uploaded documents.")}</span>
                        </>
                      ) : aiUnlockedUntil && aiRemainingSeconds > 0 ? (
                        <>
                          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                          <span className="font-medium text-[#027A48]">{t("Verified session active ·")}{" "}
                            <strong className="tabular-nums">
                              {formatSessionCountdown(aiRemainingSeconds)}
                            </strong>{" "}{t("remaining")}</span>
                        </>
                      ) : (
                        <>
                          <Lock className="h-4 w-4 shrink-0 text-[#1557E8]" />
                          <span className="text-[#536078]">{t("Document session locked · Password verification opens a")}{" "}
                            <strong className="text-[#071A42]">
                              {Math.round(Number(securityStatus?.aiSessionDurationSeconds || 300) / 60)}{t("-minute")}</strong>{" "}{t("session.")}</span>
                        </>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {!securityStatus?.hasSecurityPassword ? (
                        <Button
                          size="small"
                          variant="contained"
                          disableElevation
                          onClick={() => setActiveTab("settings")}
                          sx={{ backgroundColor: "#1557E8", textTransform: "none", fontWeight: 600, borderRadius: 1.5 }}
                        >
                          {t("Set Up Password")}
                        </Button>
                      ) : (
                        <>
                          {!(aiUnlockedUntil && aiRemainingSeconds > 0) && (
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<Unlock className="h-3.5 w-3.5" />}
                              onClick={() => {
                                setPendingAiQuestion("");
                                setAiVerifyPassword("");
                                setAiVerifyError("");
                                setAiVerifyOpen(true);
                              }}
                              sx={{ textTransform: "none", fontWeight: 600, borderRadius: 1.5 }}
                            >
                              {t("Verify Password")}
                            </Button>
                          )}
                          <Button
                            size="small"
                            variant="text"
                            onClick={() => setActiveTab("settings")}
                            sx={{ textTransform: "none", fontWeight: 600, color: "#1557E8" }}
                          >
                            {t("Session Settings")}
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                )}

                <Dialog disableScrollLock open={chatHistoryOpen} onClose={() => setChatHistoryOpen(false)} fullWidth maxWidth="sm">
                  <DialogTitle sx={{ borderBottom: "1px solid #EEF0F4", pb: 2.25 }}>
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF3FF] text-[#1557E8]"><Clock className="h-5 w-5" /></span>
                      <span>
                        <span className="block text-lg font-bold text-[#071A42]">{t("Chat history")}</span>
                        <span className="mt-0.5 block text-xs font-normal text-[#747B89]">{t("Open a saved conversation to continue it.")}</span>
                      </span>
                    </div>
                  </DialogTitle>
                  <DialogContent dividers sx={{ backgroundColor: "#FCFCFD", p: { xs: 2, sm: 2.5 } }}>
                    {chatHistory.length === 0 && chatSessions.length === 0 ? (
                      <div className="py-8 text-center">
                        <Clock className="mx-auto h-8 w-8 text-[#98A2B3]" />
                        <p className="mt-2 text-sm font-semibold text-[#071A42]">{t("No chats yet")}</p>
                        <p className="mt-1 text-xs text-[#747B89]">{t("Start a chat and use New chat to save it here.")}</p>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {[
                          ...(chatHistory.length ? [{ id: "current", title: chatHistory[0]?.q, messages: chatHistory }] : []),
                          ...chatSessions,
                        ].map((session) => (
                          <button
                            key={session.id}
                            type="button"
                            onClick={() => handleOpenChatSession(session)}
                            className="block w-full rounded-xl border border-[#E7EAF0] bg-white p-3.5 text-left transition hover:border-[#9BB7F5] hover:bg-[#F8FAFF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1557E8] sm:p-4"
                          >
                            <div className="flex items-center gap-3">
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F3F5F9] text-[#526078]"><MessageSquare className="h-4 w-4" /></span>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="truncate text-sm font-semibold text-[#071A42]">{session.title || session.messages[0]?.q || "Untitled chat"}</p>
                                  {session.id === "current" && <span className="rounded-full bg-[#EEF3FF] px-2 py-0.5 text-[10px] font-semibold text-[#1557E8]">{t("Current")}</span>}
                                </div>
                                <p className="mt-1 line-clamp-1 whitespace-pre-line text-xs leading-5 text-[#667085]">{session.messages.at(-1)?.answer}</p>
                                <p className="mt-1.5 text-[11px] font-medium text-[#8A93A3]">{session.messages.length} {t("exchange")}{session.messages.length === 1 ? "" : "s"}</p>
                              </div>
                              <ChevronRight className="h-4 w-4 shrink-0 text-[#98A2B3]" />
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </DialogContent>
                  <DialogActions sx={{ borderTop: "1px solid #EEF0F4", p: 2 }}>
                    <Button onClick={() => setChatHistoryOpen(false)} variant="outlined" sx={{ borderColor: "#DCE2EC", color: "#344054", textTransform: "none", fontWeight: 600 }}>{t("Close")}</Button>
                  </DialogActions>
                </Dialog>

                <Dialog disableScrollLock open={clearChatHistoryOpen} onClose={() => setClearChatHistoryOpen(false)} fullWidth maxWidth="xs">
                  <DialogTitle sx={{ color: "#071A42", fontWeight: 700 }}>{t("Clear chat history?")}</DialogTitle>
                  <DialogContent>
                    <p className="text-sm leading-6 text-[#596273]">{t("This removes all questions and answers from this session.")}</p>
                  </DialogContent>
                  <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setClearChatHistoryOpen(false)} variant="outlined" sx={cancelActionSx}>{t("Cancel")}</Button>
                    <Button
                      color="error"
                      variant="contained"
                      onClick={() => {
                        setChatHistory([]);
                        setChatSessions([]);
                        setQuestion("");
                        setClearChatHistoryOpen(false);
                        setChatHistoryOpen(false);
                      }}
                      sx={{ textTransform: "none", fontWeight: 600 }}
                    >{t("Clear history")}</Button>
                  </DialogActions>
                </Dialog>

                <Paper
                  elevation={0}
                  sx={{
                    border: "1px solid #E7EAF0",
                    borderRadius: 3,
                    backgroundColor: "#FFFFFF",
                    overflow: "hidden",
                  }}
                >
                  <div className="flex flex-col">
                    <div ref={chatScrollRef} className={chatHistory.length ? "max-h-[min(58vh,640px)] space-y-5 overflow-y-auto p-5 sm:p-6" : "p-5 sm:p-6"}>
                    {chatHistory.length === 0 ? (
                      <div className="rounded-2xl bg-gradient-to-br from-[#F5F8FF] to-[#FAFBFD] p-5 sm:p-6">
                        <div className="flex items-start gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#1557E8] shadow-sm">
                            <Sparkles className="h-5 w-5" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#071A42]">
                              {t("What would you like to know?")}
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-[#747B89]">
                              {t("Ask a question about your saved documents. Answers include links to their source files.")}
                            </p>
                          </div>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {[
                            "How do I create a PAN card?",
                            "When does my passport expire?",
                            "Compare my Aadhaar and PAN names",
                            "What documents are needed for driving licence renewal?",
                            "Which of my documents are expiring?",
                            "How do I renew my vehicle insurance?",
                          ].map((suggestion) => (
                            <button
                              key={suggestion}
                              type="button"
                              onClick={() => setQuestion(t(suggestion))}
                              className="rounded-full border border-[#D6E0F5] bg-white px-3 py-2 text-left text-xs font-medium text-[#25416F] transition hover:border-[#1557E8] hover:bg-[#EEF3FF]"
                            >
                              {t(suggestion)}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      chatHistory.map((item) => (
                        <div key={item.id} className="space-y-3.5">
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() => setChatHistory((previous) => previous.filter((entry) => entry.id !== item.id))}
                              aria-label={t("Delete this question and answer")}
                              title={t("Delete this chat")}
                              className="mr-1 inline-flex h-9 w-9 shrink-0 items-center justify-center self-end rounded-full text-[#98A2B3] transition hover:bg-[#FEF3F2] hover:text-[#B42318] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1557E8]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                            <div className="max-w-[82%] rounded-2xl rounded-br-md bg-[#071A42] px-4 py-3 text-sm leading-relaxed text-white shadow-sm sm:px-5">
                              {item.q}
                            </div>
                          </div>
                          <div className="mr-auto max-w-[94%] rounded-2xl border border-[#E7EAF0] bg-white p-4 shadow-[0_2px_10px_rgba(7,26,66,0.04)] sm:max-w-[88%] sm:p-5">
                            <div className="flex items-center gap-2.5 border-b border-[#EEF0F4] pb-2.5">
                              <img
                                src="/well-ai-logo.jpg"
                                alt="MngWell AI"
                                className="h-9 w-9 shrink-0 rounded-lg border border-[#E7EAF0] bg-white object-contain"
                              />
                              <p className="text-sm font-bold text-[#071A42]">
                                {t("MngWell AI")}
                              </p>
                            </div>
                            <MarkdownMessage content={item.answer} className="mt-3" />
                            {item.setupSecurityAction && (
                              <div className="mt-3">
                                <Button
                                  size="small"
                                  variant="contained"
                                  disableElevation
                                  startIcon={<ShieldCheck className="h-4 w-4" />}
                                  onClick={() => setActiveTab("settings")}
                                  sx={{ backgroundColor: "#1557E8", textTransform: "none", fontWeight: 600, borderRadius: 2 }}
                                >{t("Set Up Security Password")}</Button>
                              </div>
                            )}
                            {Array.isArray(item.lockedFolders) && item.lockedFolders.length > 0 && (
                              <div className="mt-3 flex flex-wrap gap-2">
                                {item.lockedFolders.map((lf) => (
                                  <Button
                                    key={lf.id}
                                    size="small"
                                    variant="outlined"
                                    startIcon={<Unlock className="h-3.5 w-3.5" />}
                                    onClick={() => {
                                      const fullFolder = folders.find((f) => String(f.id) === String(lf.id));
                                      setUnlockFolderTarget(fullFolder || { id: lf.id, name: lf.name });
                                      setUnlockFolderPassword("");
                                      setUnlockFolderError("");
                                    }}
                                    sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
                                  >{t("Unlock")} {lf.name}
                                  </Button>
                                ))}
                              </div>
                            )}
                            {item.isError && (
                              <p className="mt-2 text-xs font-medium text-[#B42318]">{t("Request could not be completed. Please try again.")}</p>
                            )}
                            {item.sources.length > 0 && (
                              <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-[#EEF0F4] pt-2.5 text-xs">
                                <span className="mr-1 font-medium text-[#667085]">
                                  {item.sources.length === 1 ? "Source:" : "Sources:"}
                                </span>
                                {item.sources.map((src) => (
                                  <button
                                    key={src.id}
                                    type="button"
                                    onClick={() => jumpToDocument(src.id, src.folderId)}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6E0F5] bg-[#F8FAFF] px-2.5 py-1 text-xs font-medium text-[#1557E8] transition hover:border-[#9BB7F5] hover:bg-[#EEF3FF]"
                                  >
                                    <FileText className="h-3.5 w-3.5 shrink-0" />
                                    <span>{src.title}</span>
                                    {src.page && <span className="text-[#667085]">{t("·")}{src.page}</span>}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                    )}

                    </div>

                    {aiLoading && <LinearProgress sx={{ mx: 3, borderRadius: 1 }} />}

                    <form
                      onSubmit={handleAskAssistant}
                      className="flex flex-col gap-3 border-t border-[#E7EAF0] bg-[#FAFBFD] p-4 sm:flex-row sm:items-center sm:p-5"
                    >
                      <div className="flex min-w-0 w-full flex-1 items-center gap-2">
                        <TextField
                          fullWidth
                          size="medium"
                          value={question}
                          onChange={(e) => setQuestion(e.target.value)}
                          placeholder={t("Ask about your documents, expiry dates, comparisons, or general guidance...")}
                          slotProps={{ htmlInput: { "aria-label": t("Ask the AI assistant a question") } }}
                          sx={{
                            minWidth: 0,
                            "& .MuiOutlinedInput-root": {
                              minHeight: 50,
                              borderRadius: 2.5,
                              backgroundColor: "#FFFFFF",
                              fontSize: "0.9rem",
                              "& fieldset": { borderColor: "#DCE2EC" },
                              "&:hover fieldset": { borderColor: "#A7B5CC" },
                              "&.Mui-focused fieldset": { borderColor: "#1557E8", borderWidth: 1.5 },
                            },
                          }}
                        />
                        {speechSupported && <IconButton
                          type="button"
                          onClick={toggleVoiceInput}
                          disabled={aiLoading}
                          aria-label={t(voiceListening ? "Stop voice input" : "Start voice input")}
                          aria-pressed={voiceListening}
                          title={t(voiceListening ? "Stop voice input" : "Start voice input")}
                          sx={{
                            width: 50,
                            height: 50,
                            flexShrink: 0,
                            border: "1px solid",
                            borderColor: voiceListening ? "#D92D20" : "#DCE2EC",
                            color: voiceListening ? "#B42318" : "#1557E8",
                            backgroundColor: voiceListening ? "#FEF3F2" : "#FFFFFF",
                            "&:hover": { backgroundColor: voiceListening ? "#FEE4E2" : "#EEF3FF" },
                            "&:focus-visible": { outline: "3px solid #8FB0FF", outlineOffset: 2 },
                          }}
                        >{voiceListening ? <Square className="h-4 w-4 fill-current" /> : <Mic className="h-5 w-5" />}</IconButton>}
                      </div>
                      <Button
                        type="submit"
                        variant="contained"
                        disableElevation
                        disabled={aiLoading}
                        sx={{
                          backgroundColor: "#1557E8",
                          textTransform: "none",
                          fontWeight: 600,
                          px: 3,
                          minWidth: 112,
                          minHeight: 50,
                          borderRadius: 2.5,
                          "&:hover": { backgroundColor: "#071A42" },
                        }}
                      >{t("Ask")}</Button>
                    </form>
                    {voiceMessage && <p
                      role={voiceMessage.type === "error" ? "alert" : "status"}
                      aria-live={voiceMessage.type === "error" ? "assertive" : "polite"}
                      aria-atomic="true"
                      className={`border-t px-4 py-2 text-sm sm:px-5 ${voiceMessage.type === "error" ? "border-[#FEE4E2] bg-[#FEF3F2] text-[#B42318]" : voiceMessage.type === "listening" ? "border-[#D6E0F5] bg-[#F5F8FF] text-[#1557E8]" : "border-[#D1E9D6] bg-[#F1F8F2] text-[#216E39]"}`}
                    >{voiceMessage.text}</p>}
                  </div>
                </Paper>
              </div>
            )}

            {activeTab === "notifications" && (
              <div className="mx-auto w-full max-w-4xl space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#DCE6FA] pb-4">
                  <div>
                    <h1 className="text-2xl font-bold text-[#071A42]">{t("Notifications")}</h1>
                    <p className="mt-1 text-sm text-[#536078]">{t("Renewal reminders and important MngWell updates appear here.")}</p>
                  </div>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<RefreshCw className="h-4 w-4" />}
                    onClick={refreshWebsiteReminders}
                    sx={{ borderColor: "#AFC4F5", color: "#123B9B", textTransform: "none", fontWeight: 700 }}
                  >
                    {t("Refresh")}
                  </Button>
                </div>

                {familyInvitations.length > 0 && (
                  <section aria-labelledby="family-invitations-title" className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <h2 id="family-invitations-title" className="text-lg font-bold text-[#071A42]">{t("Family Group invitations")}</h2>
                      <span className="rounded-full bg-[#EEF3FF] px-3 py-1 text-xs font-bold text-[#1557E8]">{familyInvitations.length} {t("pending")}</span>
                    </div>
                    {familyInvitations.map((invitation) => (
                      <article key={invitation.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#C9D8FB] bg-[#F5F8FF] p-4 sm:p-5">
                        <div className="flex min-w-0 items-start gap-3">
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#E7EEFF] text-[#1557E8]"><Users className="h-5 w-5" /></span>
                          <div className="min-w-0">
                            <h3 className="font-bold text-[#071A42]">{t("Join")} {invitation.groupName}</h3>
                            <p className="mt-1 text-sm text-[#536078]">{invitation.inviterName} {t("invited you to this Family Group.")}</p>
                            <p className="mt-1 text-xs text-[#536078]">{t("You will only see folders and papers the owner shares with you.")}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="small" variant="outlined" onClick={() => respondToFamilyInvitation(invitation.id, false)} sx={{ borderColor: "#D6E0F5", color: "#536078", textTransform: "none", fontWeight: 700 }}>{t("Decline")}</Button>
                          <Button size="small" variant="contained" onClick={() => respondToFamilyInvitation(invitation.id, true)} sx={{ backgroundColor: "#1557E8", textTransform: "none", fontWeight: 700, "&:hover": { backgroundColor: "#0D43BD" } }}>{t("Accept")}</Button>
                        </div>
                      </article>
                    ))}
                  </section>
                )}

                {websiteReminders.length > 0 && (
                  <section aria-labelledby="notification-renewals" className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <h2 id="notification-renewals" className="text-lg font-bold text-[#071A42]">{t("Renewal reminders")}</h2>
                      <span className="rounded-full bg-[#FDE8E7] px-3 py-1 text-xs font-bold text-[#B42318]">{websiteReminders.length} {t("due")}</span>
                    </div>
                    {websiteReminders.map((reminder) => (
                      <article key={reminder.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#F5B7B3] bg-[#FFF8F7] p-4 sm:p-5">
                        <div className="flex min-w-0 items-start gap-3">
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FDE8E7] text-[#B42318]"><BellRing className="h-5 w-5" /></span>
                          <div className="min-w-0">
                            <h3 className="truncate font-bold text-[#071A42]">{reminder.title}</h3>
                            <p className="mt-1 text-sm font-semibold text-[#8F1D18]">
                              {formatExpiryPhrase(reminder.daysLeft, t)}{t("·")}{reminder.expiryDate}
                            </p>
                            <p className="mt-1 text-xs text-[#536078]">{t("Your")} {reminder.scheduledDay} {t("-day website reminder is due.")}</p>
                          </div>
                        </div>
                        <Button size="small" variant="outlined" onClick={() => jumpToDocument(reminder.id)} sx={{ borderColor: "#E4A29D", color: "#8F1D18", textTransform: "none", fontWeight: 700, whiteSpace: "nowrap", "&:hover": { borderColor: "#B42318", backgroundColor: "#FFF1F0" } }}>{t("View paper")}</Button>
                      </article>
                    ))}
                  </section>
                )}

                {platformAnnouncements.length > 0 && (
                  <section aria-labelledby="notification-updates" className="space-y-3">
                    <h2 id="notification-updates" className="text-lg font-bold text-[#071A42]">{t("Platform updates")}</h2>
                    {platformAnnouncements.map((item) => (
                      <article key={item._id} className="rounded-2xl border border-[#C9D8FB] bg-[#F5F8FF] p-4 sm:p-5">
                        <div className="flex items-start gap-3">
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#E7EEFF] text-[#1557E8]"><Bell className="h-5 w-5" /></span>
                          <div className="min-w-0">
                            <h3 className="font-bold text-[#071A42]">{t(item.title)}</h3>
                            <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[#344D7A]">{t(item.message)}</p>
                            <p className="mt-2 text-xs font-medium text-[#536078]">{new Date(item.publishedAt).toLocaleDateString(uiLocale)}</p>
                          </div>
                        </div>
                      </article>
                    ))}
                  </section>
                )}

                {familyInvitations.length === 0 && websiteReminders.length === 0 && platformAnnouncements.length === 0 && (
                  <Paper elevation={0} sx={{ border: "1px solid #DCE6FA", borderRadius: 4, backgroundColor: "#FFFFFF", p: { xs: 4, sm: 7 }, textAlign: "center" }}>
                    <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#EEF3FF] text-[#1557E8]"><Bell className="h-7 w-7" /></span>
                    <h2 className="mt-4 text-lg font-bold text-[#071A42]">{t("You’re all caught up")}</h2>
                    <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-[#536078]">{t("When a selected renewal reminder is due or there’s a platform update, it will show up here.")}</p>
                    <Button variant="contained" disableElevation onClick={() => setActiveTab("reminders")} sx={{ mt: 2.5, backgroundColor: "#1557E8", textTransform: "none", fontWeight: 700 }}>{t("Review reminder settings")}</Button>
                  </Paper>
                )}
              </div>
            )}

            {/* ============================================================ */}
            {/* TAB 4: EXPIRY & REMINDERS (30/7/2 DAYS + CHANNELS)           */}
            {/* ============================================================ */}
            {activeTab === "reminders" && (
              <div className="mx-auto w-full max-w-none space-y-4">
                <div className="border-b border-[#E7EAF0] pb-4">
                  <h1 className="text-2xl font-bold text-[#071A42]">{t("Expiry & Reminders")}</h1>
                  <p className="text-sm text-[#747B89]">{t("Choose 30-day, 7-day, or 2-day alerts before expiry. Email\n                    and website alerts are included on Free; WhatsApp alerts are\n                    available on Premium.")}</p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#B42318]"><AlertTriangle className="h-4 w-4" />{t("Expired — renew now")}</span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#A15C00]"><Clock className="h-4 w-4" />{t("Expiring soon — plan renewal")}</span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#667085]"><CheckCircle2 className="h-4 w-4" />{t("No expiry date / up to date")}</span>
                  </div>
                </div>

                {platformAnnouncements.length > 0 && (
                  <section className="rounded-2xl border border-[#C9D8FB] bg-[#F5F8FF] p-4 sm:p-5">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#071A42]"><BellRing className="h-4 w-4 text-[#1557E8]" />{t("Platform updates")}</div>
                    <div className="mt-3 grid gap-3 md:grid-cols-2">
                      {platformAnnouncements.map((item) => (
                        <article key={item._id} className="rounded-xl border border-[#DDE7FF] bg-white p-4">
                          <p className="text-sm font-semibold text-[#071A42]">{t(item.title)}</p>
                          <p className="mt-1 whitespace-pre-wrap text-sm leading-5 text-[#596273]">{t(item.message)}</p>
                          <p className="mt-2 text-xs text-[#747B89]">{new Date(item.publishedAt).toLocaleDateString(uiLocale)}</p>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {websiteReminders.length > 0 && (
                  <section className="rounded-2xl border border-[#F5B7B3] bg-[#FFF8F7] p-4 sm:p-5" aria-labelledby="website-reminders-title">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-bold text-[#8F1D18]">
                        <BellRing className="h-4 w-4" />
                        <h2 id="website-reminders-title">{t("Renewal reminders")}</h2>
                      </div>
                      <span className="rounded-full bg-[#FDE8E7] px-2.5 py-1 text-xs font-bold text-[#B42318]">
                        {websiteReminders.length} {t("due today")}</span>
                    </div>
                    <div className="mt-3 grid gap-2 md:grid-cols-2">
                      {websiteReminders.map((reminder) => (
                        <article key={reminder.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F5D2CF] bg-white p-3.5">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-[#071A42]">{reminder.title}</p>
                            <p className="mt-1 text-xs font-medium text-[#8F1D18]">
                              {formatExpiryPhrase(reminder.daysLeft, t)}{t("·")}{reminder.expiryDate}
                            </p>
                          </div>
                          <Button size="small" variant="outlined" onClick={() => jumpToDocument(reminder.id)} sx={{ borderColor: "#E4A29D", color: "#8F1D18", textTransform: "none", fontWeight: 700, whiteSpace: "nowrap", "&:hover": { borderColor: "#B42318", backgroundColor: "#FFF1F0" } }}>{t("View paper")}</Button>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {activeDocs.length === 0 ? (
                  <Paper
                    elevation={0}
                    sx={{
                      border: "1px dashed #D6E0F5",
                      borderRadius: 3,
                      backgroundColor: "#FFFFFF",
                      p: 5,
                      textAlign: "center",
                    }}
                  >
                    <BellRing className="mx-auto h-10 w-10 text-[#1557E8]" />
                    <h2 className="mt-3 text-base font-bold text-[#071A42]">{t("No expiry reminders scheduled yet")}</h2>
                    <p className="mt-1 text-xs text-[#747B89]">{t("Upload a paper with an expiry date to customize your\n                      30-day, 7-day, and 2-day reminder settings.")}</p>
                    <Button
                      variant="contained"
                      size="small"
                      disableElevation
                      onClick={handleOpenUpload}
                      sx={{
                        mt: 2.5,
                        backgroundColor: "#1557E8",
                        textTransform: "none",
                        fontWeight: 600,
                        borderRadius: 2,
                      }}
                    >{t("Upload Paper")}</Button>
                  </Paper>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
                    {activeDocs.map((doc) => {
                      const reminderSettings = reminderDrafts[doc.id] || doc.reminders || {
                        days: [], email: true, inApp: true, whatsapp: false,
                      };
                      const expiryGroup = getExpiryGroup(doc.expiryDate);
                      const statusConfig = expiryGroup === "expired"
                        ? { label: "Expired · renew", icon: AlertTriangle, color: "#B42318", background: "#FEF3F2" }
                        : expiryGroup === "due-soon"
                        ? { label: "Expiring soon", icon: Clock, color: "#A15C00", background: "#FFF7E8" }
                        : { label: doc.expiryDate ? "Up to date" : "No expiry date", icon: CheckCircle2, color: "#475467", background: "#F2F4F7" };
                      const StatusIcon = statusConfig.icon;
                      return (
                      <Paper
                        key={doc.id}
                        elevation={0}
                        sx={{
                          border: "1px solid #E7EAF0",
                          borderRadius: 2.5,
                          backgroundColor: "#FFFFFF",
                          p: 2,
                        }}
                      >
                        <div className="min-w-0">
                            <h2 className="truncate text-sm font-bold leading-5 text-[#071A42]" title={doc.title}>
                              {doc.title}
                            </h2>
                            <p className="mt-1.5 truncate text-xs leading-5 text-[#747B89]" title={doc.expiryDate ? `${t("Expiry:")} ${doc.expiryDate} · ${getDaysLeftLabel(doc.expiryDate, t)}` : t("No expiry date")}>
                              {doc.expiryDate ? `${t("Expiry:")} ${doc.expiryDate} · ${getDaysLeftLabel(doc.expiryDate, t)}` : t("No expiry date")}
                            </p>
                            <span className="mt-2.5 inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold leading-tight" style={{ color: statusConfig.color, backgroundColor: statusConfig.background }}>
                              <StatusIcon className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">{statusConfig.label}</span>
                            </span>
                          {!doc.confirmed && (
                            <Button
                              size="small"
                              variant="contained"
                              disableElevation
                              onClick={() => handleConfirmExpiry(doc.id)}
                              sx={{
                                backgroundColor: "#1557E8",
                                textTransform: "none",
                                fontSize: "0.68rem",
                                fontWeight: 600,
                                mt: 1,
                                px: 1,
                                minWidth: 0,
                              }}
                            >{t("Confirm date")}</Button>
                          )}
                        </div>

                        <div className="mt-3.5 space-y-3">
                          <div>
                            <p className="text-xs font-bold leading-5 text-[#071A42]">{t("Remind me")}</p>
                            <div className="mt-1.5 grid grid-cols-1 gap-y-0.5" role="group" aria-label={`${doc.title} reminder days`}>
                              {REMINDER_DAY_OPTIONS.map((opt) => {
                                const selected = (reminderSettings.days || []).includes(
                                  opt.days
                                );
                                return (
                                  <FormControlLabel
                                    key={opt.days}
                                    control={
                                      <Checkbox
                                        size="small"
                                        checked={selected}
                                        onChange={() => handleToggleReminderDay(doc.id, opt.days)}
                                        sx={{
                                          p: 0.5,
                                          color: "#7897D8",
                                          "&.Mui-checked": { color: "#1557E8" },
                                        }}
                                      />
                                    }
                                    label={t(opt.label)}
                                    sx={{
                                      m: 0,
                                      minHeight: 28,
                                      color: "#071A42",
                                      "& .MuiFormControlLabel-label": {
                                        fontSize: "0.72rem",
                                        fontWeight: 600,
                                        lineHeight: 1.25,
                                      },
                                    }}
                                  />
                                );
                              })}
                            </div>
                          </div>

                          <div className="border-t border-[#F0F2F5] pt-2.5">
                            <p className="text-xs font-bold leading-5 text-[#071A42]">{t("Send via")}</p>
                            <div className="mt-1 flex flex-wrap gap-x-2 gap-y-0">
                              <FormControlLabel
                                control={
                                  <Checkbox
                                    size="small"
                                    checked={Boolean(reminderSettings.email)}
                                    onChange={() =>
                                      handleToggleChannel(doc.id, "email")
                                    }
                                  />
                                }
                                  label={<span>{t("Email")}</span>}
                                  sx={{ m: 0, minHeight: 26, "& .MuiCheckbox-root": { p: 0.5 }, "& .MuiFormControlLabel-label": { fontSize: "0.68rem", lineHeight: 1.25 } }}
                              />
                              <FormControlLabel
                                control={
                                  <Checkbox
                                    size="small"
                                    checked={Boolean(reminderSettings.inApp)}
                                    onChange={() =>
                                      handleToggleChannel(doc.id, "inApp")
                                    }
                                  />
                                }
                                  label={<span>{t("Website")}</span>}
                                  sx={{ m: 0, minHeight: 26, "& .MuiCheckbox-root": { p: 0.5 }, "& .MuiFormControlLabel-label": { fontSize: "0.68rem", lineHeight: 1.25 } }}
                              />
                              <FormControlLabel
                                control={
                                  <Checkbox
                                    size="small"
                                    checked={Boolean(reminderSettings.whatsapp)}
                                    onChange={() =>
                                      handleToggleChannel(doc.id, "whatsapp")
                                    }
                                  />
                                }
                                  label={<span>{t("WhatsApp")}{planId !== "premium" ? " · Premium" : ""}</span>}
                                  sx={{ m: 0, minHeight: 26, "& .MuiCheckbox-root": { p: 0.5 }, "& .MuiFormControlLabel-label": { fontSize: "0.68rem", lineHeight: 1.25 } }}
                              />
                            </div>
                          </div>
                          <Button
                            fullWidth
                            size="small"
                            variant="contained"
                            disableElevation
                            disabled={!reminderDrafts[doc.id] || savingReminderId !== null}
                            onClick={() => handleSaveReminderSettings(doc.id)}
                            sx={{
                              mt: 0.5,
                              py: 0.75,
                              backgroundColor: "#1557E8",
                              textTransform: "none",
                              fontSize: "0.75rem",
                              fontWeight: 700,
                              borderRadius: 2,
                              "&:hover": { backgroundColor: "#0E45C4" },
                              "&.Mui-disabled": { backgroundColor: "#DCE7FF", color: "#4565A8" },
                            }}
                          >
                            {savingReminderId === doc.id ? "Saving…" : "Save reminder settings"}
                          </Button>
                        </div>
                      </Paper>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ============================================================ */}
            {/* TAB 5: INDIA RENEWAL HELP                                    */}
            {/* ============================================================ */}
            {activeTab === "renewal" && (
              <div className="space-y-6">
                <div>
                  <h1 className="text-2xl font-bold text-[#071A42]">
                    {t("Renewal Guidance (India)")}
                  </h1>
                  <p className="text-sm text-[#747B89]">{t("Step-by-step checklists with links to official Indian\n                    government portals and visible update dates.")}</p>
                </div>

                <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-2">
                  {renewalGuides.map((guide) => {
                    const govSteps =
                      Array.isArray(guide.governmentSteps) && guide.governmentSteps.length > 0
                        ? guide.governmentSteps
                        : (guide.steps || []).map((step) =>
                            typeof step === "string" ? { text: step, mandatory: true } : step
                          );
                    const mngActions = Array.isArray(guide.mngwellActions)
                      ? guide.mngwellActions
                      : [];
                    const condRules = Array.isArray(guide.conditionalRequirements)
                      ? guide.conditionalRequirements
                      : [];

                    return (
                      <Paper
                        key={guide.id}
                        elevation={0}
                        sx={{
                          border: "1px solid #E7EAF0",
                          borderRadius: 3,
                          backgroundColor: "#FFFFFF",
                          p: { xs: 2.25, sm: 2.75 },
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                        }}
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 className="text-base font-bold text-[#071A42]">
                              {t(guide.title)}
                            </h2>
                            <Chip
                              label={
                                guide.lastUpdated && guide.lastUpdated !== "Not verified"
                                  ? `${t("Verified")} ${guide.lastUpdated}`
                                  : t("Verification Pending")
                              }
                              size="small"
                              sx={{
                                backgroundColor: "#EEF3FF",
                                color: "#1557E8",
                                fontWeight: 600,
                                fontSize: "0.7rem",
                              }}
                            />
                          </div>
                          <p className="mt-1 text-xs text-[#52627D]">
                            <span className="font-semibold text-[#071A42]">{t("Official Source:")}</span>{" "}
                            {guide.authority}
                          </p>
                          {guide.jurisdiction && (
                            <p className="mt-0.5 text-xs text-[#747B89]">
                              <span className="font-semibold text-[#52627D]">{t("Jurisdiction:")}</span>{" "}
                              {t(guide.jurisdiction)}
                            </p>
                          )}

                          <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-[#1557E8]">{t("Official / Government Procedures")}</p>
                          <ol className="mt-2 space-y-2.5 text-sm leading-relaxed text-[#303847]">
                            {govSteps.map((step, idx) => (
                              <li key={`${guide.id}-step-${idx}`} className="flex items-start gap-2.5">
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EEF3FF] font-mono text-[11px] font-bold text-[#1557E8]">
                                  {idx + 1}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <span
                                    className={`mr-1.5 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                                      step.mandatory === false
                                        ? "bg-[#FFF7E6] text-[#9A5B00]"
                                        : "bg-[#E8F0FF] text-[#1557E8]"
                                    }`}
                                  >
                                    {step.mandatory === false
                                      ? step.condition
                                        ? t("Conditional")
                                        : t("Optional")
                                      : t("Mandatory")}
                                  </span>
                                  <span>{t(step.text)}</span>
                                  {step.condition && (
                                    <p className="mt-0.5 text-xs text-[#747B89]">{t("When applicable:")} {t(step.condition)}
                                    </p>
                                  )}
                                </div>
                              </li>
                            ))}
                          </ol>

                          {condRules.length > 0 && (
                            <div className="mt-4 rounded-xl border border-[#F0E4CC] bg-[#FFFBF2] p-3">
                              <p className="text-[11px] font-bold uppercase tracking-wider text-[#9A5B00]">{t("Conditional Requirements & Timing Notes")}</p>
                              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#5F4B26]">
                                {condRules.map((rule) => (
                                  <li key={rule}>{t(rule)}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {mngActions.length > 0 && (
                            <div className="mt-3.5 rounded-xl border border-[#E7EAF0] bg-[#F8FAFC] p-3">
                              <p className="text-[11px] font-bold uppercase tracking-wider text-[#52627D]">{t("MngWell Actions (Vault Management — Not an Official Requirement)")}</p>
                              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#52627D]">
                                {mngActions.map((act) => (
                                  <li key={act}>{t(act)}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-[#E7EAF0] pt-3.5">
                          {guide.officialUrl && (
                            <a
                              href={guide.officialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1557E8] hover:underline"
                            >{t("Open official portal")}<ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                          {Array.isArray(guide.additionalSources) &&
                            guide.additionalSources.map((src) => (
                              <a
                                key={src.url}
                                href={src.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-medium text-[#52627D] hover:text-[#1557E8] hover:underline"
                              >
                                {src.label}
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            ))}
                        </div>
                      </Paper>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ============================================================ */}
            {/* TAB 6: PLANS & INVOICES                                      */}
            {/* ============================================================ */}
            {activeTab === "plans" && (
              <div className="mx-auto max-w-5xl space-y-5">
                <div className="border-b border-[#E7EAF0] pb-4">
                  <h1 className="text-2xl font-bold text-[#071A42]">{t("Plans & Invoices")}</h1>
                  <p className="text-sm text-[#747B89]">
                    {t("Compare Free and Premium features and view your invoice")} {t("delivery status.")}</p>
                </div>

                {planNotice && (
                  <Alert
                    severity={planNotice.type}
                    onClose={() => setPlanNotice(null)}
                    sx={{ borderRadius: 2.5 }}
                  >
                    {t(planNotice.text)}
                  </Alert>
                )}

                <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-2">
                  {[planCatalog.free || PLANS_CONFIG.free, planCatalog.premium || PLANS_CONFIG.premium].filter((plan) => plan.enabled !== false).map((plan) => {
                    const isActive = planId === plan.id;
                    const isPremium = plan.id === "premium";
                    const configuredPrice = Number(plan.price);
                    const planPriceLabel = isPremium && Number.isFinite(configuredPrice) && configuredPrice > 0
                      ? `₹${configuredPrice.toFixed(2)}${plan.billingPeriod ? ` / ${plan.billingPeriod}` : ""}`
                      : plan.priceLabel;
                    return (
                      <Paper
                        key={plan.id}
                        elevation={0}
                        sx={{
                          border: isActive
                            ? "2px solid #1557E8"
                            : "1px solid #E7EAF0",
                          borderRadius: 3,
                          backgroundColor: isPremium ? "#071A42" : "#FFFFFF",
                          color: isPremium ? "#FFFFFF" : "#071A42",
                          p: { xs: 2.5, sm: 3 },
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                        }}
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span
                              className={`text-xs font-bold uppercase tracking-wider ${
                                isPremium ? "text-[#8AB4FF]" : "text-[#1557E8]"
                              }`}
                            >
                              {t(plan.badge)}
                            </span>
                            {isActive && (
                              <Chip
                                label={t("Active")}
                                size="small"
                                sx={{
                                  backgroundColor: "#1557E8",
                                  color: "#FFFFFF",
                                  fontWeight: 600,
                                  fontSize: "0.7rem",
                                }}
                              />
                            )}
                          </div>
                          <h2 className="mt-2 text-2xl font-bold">
                            {t(plan.name)}
                          </h2>
                          <p
                            className={`mt-1 text-xs font-semibold ${
                              isPremium ? "text-slate-300" : "text-[#747B89]"
                            }`}
                          >
                            {t(planPriceLabel)}
                          </p>
                          <p
                            className={`mt-3 text-sm ${
                              isPremium ? "text-slate-300" : "text-[#747B89]"
                            }`}
                          >
                            {t(plan.summary)}
                          </p>

                          <ul className="mt-4 space-y-3 text-sm leading-relaxed">
                            {(isPremium
                              ? plan.features.filter(
                                  (f) =>
                                    !String(f || "")
                                      .toLowerCase()
                                      .includes("document relationship graph")
                                )
                              : plan.features
                            ).map((feat) => (
                              <li key={feat} className="flex items-start gap-2.5">
                                <CheckCircle2
                                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                                    isPremium
                                      ? "text-[#8AB4FF]"
                                      : "text-[#1557E8]"
                                  }`}
                                />
                                <span>{t(feat)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <Button
                          fullWidth
                          variant={isPremium ? "contained" : "outlined"}
                          disableElevation
                          disabled={planLoading || (planId === "premium" && !isPremium)}
                          aria-disabled={isActive || planLoading || (planId === "premium" && !isPremium)}
                          onClick={() => {
                            if (!isActive && !(planId === "premium" && !isPremium)) handleSelectPlan(plan.id);
                          }}
                          sx={{
                            mt: 3,
                            borderRadius: 2,
                            textTransform: "none",
                            fontWeight: 600,
                            backgroundColor: isPremium
                              ? "#1557E8"
                              : "transparent",
                            borderColor: "#E7EAF0",
                            color: isPremium ? "#FFFFFF" : "#071A42",
                            "&.Mui-disabled": {
                              opacity: 0.7,
                              color: isPremium ? "#FFFFFF" : "#071A42",
                            },
                            ...(isActive && !isPremium
                              ? {
                                  cursor: "default",
                                  "&&:hover, &&:focus-visible": {
                                    backgroundColor: "#EEF3FF",
                                    borderColor: "#9BB7F5",
                                    color: "#071A42",
                                  },
                                  "&&::before": {
                                    backgroundColor: "#DCE8FF",
                                  },
                                  "&&::after": {
                                    backgroundColor: "#BBD0FF",
                                  },
                                }
                              : {}),
                          }}
                        >
                          {isActive
                            ? "Current Plan"
                            : planId === "premium" && !isPremium
                            ? "Included in Premium"
                            : planLoading
                            ? "Updating..."
                            : isPremium
                            ? "Pay & Activate Premium"
                            : `${t("Select")} ${t(plan.name)}`}
                        </Button>
                      </Paper>
                    );
                  })}
                </div>

                {/* Invoices & Delivery Status */}
                <Paper
                  elevation={0}
                  sx={{
                    border: "1px solid #E7EAF0",
                    borderRadius: 3,
                    backgroundColor: "#FFFFFF",
                    p: { xs: 2.25, sm: 2.75 },
                  }}
                >
                  <div className="flex items-center gap-2">
                    <Receipt className="h-5 w-5 text-[#1557E8]" />
                    <h2 className="text-base font-bold text-[#071A42]">{t("Invoices & Delivery Record")}</h2>
                  </div>

                  {invoices.length === 0 ? (
                    <p className="mt-3 text-xs text-[#747B89]">{t("No invoices have been issued to your account yet. New\n                      invoices from MngWell will appear here.")}</p>
                  ) : (
                    <div className="mt-4 space-y-2.5">
                      {invoices.map((inv) => {
                        const invId = inv.id || String(inv._id);
                        const invNumber = inv.invoiceNumber || invId;
                        const invDescription = inv.description || inv.service || (inv.planId === "premium" ? "Premium Plan" : "Free Plan");
                        const invDate = inv.invoiceDate || inv.date || inv.createdAt;
                        const invDueDate = inv.dueDate ? new Date(inv.dueDate).toLocaleDateString(uiLocale) : null;
                        const invAmount = new Intl.NumberFormat("en-IN", {
                          style: "currency",
                          currency: inv.currency || "INR",
                          maximumFractionDigits: 2,
                        }).format(Number(inv.totalAmount ?? inv.amount ?? 0));
                        const invDelivery = inv.delivery || inv.deliveryStatus || "not_sent";
                        const invStatus = inv.paymentStatus || inv.status || "pending";
                        return (
                          <div
                            key={invId}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E7EAF0] bg-[#F8F9FC] p-3.5 text-xs"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="font-bold text-[#071A42]">
                                {invNumber}
                              </p>
                              <p className="mt-0.5 break-words font-semibold text-[#344D7A]">
                                {invDescription}
                              </p>
                              <p className="mt-1 text-[#747B89]">
                                {invDate ? `${t("Issued")} ${new Date(invDate).toLocaleDateString(uiLocale)}` : t("Invoice")}
                                {invDueDate ? ` · ${t("Due")} ${invDueDate}` : ""}
                                {` · ${invAmount} · `}{t("Delivery:")} {t(invDelivery === "sent" ? "Sent" : "Not emailed")}
                              </p>
                            </div>
                            <Chip
                              label={t(invStatus)}
                              size="small"
                              sx={{
                                backgroundColor: "#EEF3FF",
                                color: "#1557E8",
                                fontWeight: 600,
                              }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  )}
                </Paper>

                {authUser?.role === "admin" && (
                  <Paper
                    elevation={0}
                    sx={{
                      border: "1px solid #D6E0F5",
                      borderRadius: 3,
                      backgroundColor: "#FFFFFF",
                      p: 3,
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="h-5 w-5 text-[#1557E8]" />
                        <h2 className="text-base font-bold text-[#071A42]">{t("Admin: Manage User Invoices")}</h2>
                      </div>
                      <Chip
                        label={t("Admin Only")}
                        size="small"
                        sx={{
                          backgroundColor: "#071A42",
                          color: "#FFFFFF",
                          fontWeight: 600,
                          fontSize: "0.7rem",
                        }}
                      />
                    </div>
                    {adminInvoices.length === 0 ? (
                      <p className="mt-3 text-xs text-[#747B89]">{t("No user invoice requests in MongoDB yet.")}</p>
                    ) : (
                      <div className="mt-4 space-y-2.5">
                        {adminInvoices.map((inv) => {
                          const id = String(inv._id);
                          return (
                            <div
                              key={id}
                              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E7EAF0] bg-[#F8F9FC] p-3.5 text-xs"
                            >
                              <div>
                                <p className="font-bold text-[#071A42]">
                                  {inv.userId?.name || "User"}{t("(")}{inv.userId?.email}{t(") •")}{inv.planId}
                                </p>
                                <p className="mt-0.5 text-[#747B89]">{t("Payment:")} {inv.paymentStatus} {t("• Delivery:")} {inv.deliveryStatus}
                                </p>
                              </div>
                              {inv.paymentStatus !== "confirmed" && (
                                <Button
                                  size="small"
                                  variant="contained"
                                  disableElevation
                                  onClick={async () => {
                                    try {
                                      const paymentReference = window.prompt("Enter the verified payment reference before confirming payment:");
                                      if (!paymentReference?.trim()) return;
                                      const res = await apiFetch(`/api/plans/invoices/${id}`, {
                                        method: "PATCH",
                                        body: JSON.stringify({
                                          paymentStatus: "confirmed",
                                          paymentReference: paymentReference.trim(),
                                        }),
                                      });
                                      setAdminInvoices((prev) =>
                                        prev.map((x) =>
                                          String(x._id) === id ? { ...x, ...res.invoice } : x
                                        )
                                      );
                                      setBanner({
                                        type: "success",
                                        text: "Payment reference recorded and invoice confirmed.",
                                      });
                                    } catch (err) {
                                      setBanner({ type: "error", text: err.message });
                                    }
                                  }}
                                  sx={{
                                    backgroundColor: "#1557E8",
                                    textTransform: "none",
                                    fontSize: "0.72rem",
                                    fontWeight: 600,
                                  }}
                                >{t("Confirm & Send Invoice")}</Button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </Paper>
                )}
              </div>
            )}

            {/* ============================================================ */}
            {/* TAB: SECURITY & PRIVACY SETTINGS                             */}
            {/* ============================================================ */}
            {activeTab === "settings" && (
              <SecuritySettingsPanel
                authUser={authUser}
                folders={folders}
                securityStatus={securityStatus}
                aiRemainingSeconds={aiRemainingSeconds}
                onSecurityStatusChange={(next) => {
                  setSecurityStatus(next);
                  if (next?.aiSession?.active && next?.aiSession?.expiresAt) {
                    setAiUnlockedUntil(next.aiSession.expiresAt);
                    setAiRemainingSeconds(Number(next.aiSession.remainingSeconds || 0));
                  } else if (next?.aiSession && !next.aiSession.active) {
                    clearAiSecuritySession();
                    setAiUnlockedUntil(null);
                    setAiRemainingSeconds(0);
                  }
                  refreshFoldersAndDocs();
                }}
                onEndAiSession={handleEndAiSession}
                onToggleFolderProtection={handleToggleFolderProtection}
                onRequestUnlockFolder={(folder) => {
                  setUnlockFolderTarget(folder);
                  setUnlockFolderPassword("");
                  setUnlockFolderError("");
                }}
                onLockFolder={handleLockProtectedFolder}
                onExportRecords={handleExportRecords}
                onBanner={setBanner}
              />
            )}
          </main>
        </div>
      </div>

      <Dialog
        disableScrollLock
        open={newFolderOpen}
        onClose={() => setNewFolderOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <form onSubmit={handleCreateFolder}>
          <DialogTitle sx={{ color: "#071A42", fontWeight: 700 }}>{t("Add a folder")}</DialogTitle>
          <DialogContent sx={{ display: "grid", gap: 1.5, pt: "8px !important" }}>
            <p className="text-sm text-[#747B89]">{t("Choose a name that helps you find your documents.")}</p>
            <TextField
              id="new-folder-name"
              autoFocus
              size="small"
              fullWidth
              label={t("Folder name")}
              placeholder={t("e.g. Home & Property")}
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
            />
            {currentPlan.familyFoldersAllowed && (
              <TextField
                select
                size="small"
                fullWidth
                label={t("Folder type")}
                value={newFolderScope}
                onChange={(e) => setNewFolderScope(e.target.value)}
              >
                <MenuItem value="personal">{t("Personal folder")}</MenuItem>
                <MenuItem value="family">{t("Family group folder")}</MenuItem>
              </TextField>
            )}
            {folderError && <Alert severity="warning">{t(folderError)}</Alert>}
            {currentPlan.folderCountLimit !== null && (
              <p className="text-xs text-[#747B89]">{t("Your")} {currentPlan.name} {t("includes up to")} {currentPlan.folderCountLimit} {t("folders.")}</p>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setNewFolderOpen(false)} sx={cancelActionSx}>{t("Cancel")}</Button>
            <Button
              type="submit"
              variant="contained"
              disableElevation
              startIcon={<Plus className="h-4 w-4" />}
              sx={{ backgroundColor: "#1557E8", textTransform: "none", borderRadius: 2 }}
            >{t("Create folder")}</Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* ================================================================== */}
      {/* TWO-STEP UPLOAD & OCR REVIEW DIALOG (UNSAVED UNTIL SAVE PAPER)     */}
      {/* ================================================================== */}
      <Dialog
        disableScrollLock
        open={uploadOpen}
        onClose={handleCloseUpload}
        fullWidth
        maxWidth={uploadStep === "pick" ? "sm" : "md"}
        sx={{
          "@media (max-width: 599px)": {
            "& .MuiDialog-paper": {
              boxSizing: "border-box",
              width: "calc(100vw - 24px)",
              maxWidth: "calc(100vw - 24px)",
              margin: "12px",
              overflowX: "hidden",
            },
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 700, color: "#071A42" }}>
          {uploadStep === "pick"
            ? "Upload Paper"
            : uploadStep === "scanning"
            ? "AI Document Scan"
            : "Review Detected Details"}
        </DialogTitle>

        {uploadStep === "pick" && (
          <>
            <DialogContent sx={{ display: "grid", gap: 2, pt: 1 }}>
              <p className="text-xs leading-relaxed text-[#747B89]">{t("Choose a file from your device or take a photo. Nothing is saved\n                until you review the details.")}</p>

              <div className="flex items-center gap-4 rounded-2xl border border-[#C9D9FF] bg-[#F3F7FF] p-4 sm:p-5">
                <div className="relative flex h-16 w-14 shrink-0 items-center justify-center rounded-xl border border-[#DCE6FA] bg-white shadow-sm">
                  <FileText className="h-8 w-8 text-[#1557E8]" />
                  <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#F3F7FF] bg-[#E8F7EF] text-[#16804A]">
                    <CheckCircle2 className="h-4 w-4" />
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#123B89]">{t("For the best scan, use a clear image")}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#42536F]">{t("Keep the whole document in frame, use good lighting, and make sure the text is sharp and free of glare. We mark anything unreadable as Not found for you to review.")}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[#D6E0F5] bg-[#F8F9FC] p-6 text-center transition-colors hover:border-[#1557E8] hover:bg-[#EEF3FF]/40">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF3FF] text-[#1557E8]">
                    <UploadCloud className="h-6 w-6" />
                  </span>
                  <span className="mt-3 text-sm font-bold text-[#071A42]">{t("Choose a File")}</span>
                  <span className="mt-1 text-xs text-[#747B89]">{t("PDF, JPG, or PNG")}</span>
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    className="hidden"
                    onChange={(e) => handleFileSelected(e.target.files?.[0])}
                  />
                </label>

                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[#D6E0F5] bg-[#F8F9FC] p-6 text-center transition-colors hover:border-[#1557E8] hover:bg-[#EEF3FF]/40">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF3FF] text-[#1557E8]">
                    <Camera className="h-6 w-6" />
                  </span>
                  <span className="mt-3 text-sm font-bold text-[#071A42]">{t("Take a Photo")}</span>
                  <span className="mt-1 text-xs text-[#747B89]">{t("Use device camera")}</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={(e) => handleFileSelected(e.target.files?.[0])}
                  />
                </label>
              </div>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
              <Button
                onClick={handleCloseUpload}
                variant="outlined"
                sx={cancelActionSx}
              >{t("Cancel")}</Button>
            </DialogActions>
          </>
        )}

        {uploadStep === "scanning" && (
          <>
            <DialogContent sx={{ pt: 1 }}>
              <AiOcrScanExperience
                file={uploadFile}
                previewUrl={uploadPreviewUrl}
                phase={uploadScanPhase}
                progressText={uploadScanProgressText}
                ocrResult={uploadOcrResult}
                errorText={uploadError}
                onRetry={() => handleFileSelected(uploadFile)}
                onContinueToReview={() => setUploadStep("review")}
              />
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
              <Button
                onClick={handleCloseUpload}
                variant="outlined"
                sx={cancelActionSx}
              >{t("Cancel")}</Button>
            </DialogActions>
          </>
        )}

        {uploadStep === "review" && (
          <form onSubmit={handleSaveUpload} className="min-w-0 w-full">
            <DialogContent sx={{ display: "grid", gap: 2, pt: 1, maxHeight: "70vh", overflowY: "auto", overflowX: "hidden", minWidth: 0, boxSizing: "border-box", "& > *": { minWidth: 0, maxWidth: "100%" } }}>
              <div className="flex items-center justify-between rounded-xl border border-[#E7EAF0] bg-[#F8F9FC] px-3.5 py-2.5 text-xs">
                <span className="truncate font-semibold text-[#071A42]">{t("File:")} {uploadFile?.name}
                </span>
                <button
                  type="button"
                  onClick={resetUploadState}
                  className="shrink-0 font-semibold text-[#1557E8] hover:underline"
                >{t("Change file")}</button>
              </div>

              <div className="grid min-w-0 w-full grid-cols-1 gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-start">
                <section className="min-w-0">
                  <h3 className="mb-2 text-sm font-semibold text-[#071A42]">{t("Uploaded document")}</h3>
                  {uploadFile?.type === "application/pdf" || uploadFile?.name?.toLowerCase().endsWith(".pdf") ? (
                    <iframe title={t("Uploaded PDF preview")} src={uploadPreviewUrl} className="h-[48vh] min-h-72 w-full rounded-xl border border-[#D6E0F5]" />
                  ) : uploadPreviewUrl ? (
                    <img src={uploadPreviewUrl} alt="Uploaded document preview" className="max-h-[55vh] w-full rounded-xl border border-[#D6E0F5] bg-[#F8F9FC] object-contain" />
                  ) : <p className="rounded-xl border border-dashed p-6 text-sm text-[#747B89]">{t("Preview unavailable for this file.")}</p>}
                </section>
                <section className="grid min-w-0 gap-3">
                  <Alert severity="info" sx={{ borderRadius: 2, fontSize: "0.75rem" }}>{t("Check the extracted details, add fields OCR missed, or remove fields you do not need. Changes stay pending until Save.")}</Alert>

              <TextField
                label={t("Document name")}
                size="small"
                fullWidth
                required
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                helperText={
                  uploadFieldStatus.title === "detected"
                    ? "Detected from file name"
                    : "Missing — please enter"
                }
              />

              <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
                <TextField
                  select
                  label={t("Document type")}
                  size="small"
                  fullWidth
                  required
                  value={uploadType}
                  onChange={(e) => {
                    setUploadType(e.target.value);
                    setUploadFieldStatus((prev) => ({
                      ...prev,
                      docType: "detected",
                    }));
                  }}
                  helperText={
                    uploadFieldStatus.docType === "uncertain"
                      ? "Uncertain — please verify"
                      : uploadFieldStatus.docType === "missing"
                      ? "Missing — please choose"
                      : "Confirmed"
                  }
                >
                  <MenuItem value="" disabled>{t("Select document type")}</MenuItem>
                  {DOCUMENT_TYPES.map((t) => (
                    <MenuItem key={t} value={t}>
                      {t}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  select
                  label={t("Folder")}
                  size="small"
                  fullWidth
                  required={folders.length > 0}
                  value={uploadFolderId}
                  onChange={(e) => {
                    setUploadFolderId(e.target.value);
                    setUploadFieldStatus((prev) => ({
                      ...prev,
                      folderId: "detected",
                    }));
                  }}
                  helperText={
                    folders.length === 0
                      ? "Personal Records folder will be created on save"
                      : uploadFieldStatus.folderId === "missing"
                      ? "Missing — please choose a folder"
                      : "Selected"
                  }
                >
                  <MenuItem value="" disabled>{t("Select folder")}</MenuItem>
                  {folders.map((f) => (
                    <MenuItem key={f.id} value={f.id}>
                      {f.name}
                    </MenuItem>
                  ))}
                </TextField>
              </div>

                <TextField
                  select
                  label={t("Document belongs to")}
                  size="small"
                  fullWidth
                  value={uploadIdentityRelation}
                  onChange={(e) => { setUploadIdentityRelation(e.target.value); setUploadIdentityLabel(''); }}
                  helperText={t("Group documents by person so family records are never mixed up")}
                >
                  {IDENTITY_RELATION_OPTIONS.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </TextField>
                <PersonIdentityChoice relation={uploadIdentityRelation} people={consistencyReport?.people} value={uploadIdentityLabel} onChange={setUploadIdentityLabel} t={t} />

              {!uploadHiddenFields.includes("expiryDate") && <div className="flex items-start gap-2">
                <TextField
                  label={t("Expiry / validity date")}
                  type="date"
                  size="small"
                  fullWidth
                  slotProps={{ inputLabel: { shrink: true } }}
                  value={uploadExpiry}
                  onChange={(e) => {
                    setUploadExpiry(e.target.value);
                    setUploadExpiryCalculation(null);
                    setUploadFieldStatus((prev) => ({ ...prev, expiryDate: e.target.value ? "detected" : "missing" }));
                  }}
                  helperText={
                    uploadExpiry && uploadExpiryCalculation?.isCalculated
                      ? `Calculated from ${uploadExpiryCalculation.baseDateType === "startDate" ? "Start Date" : "Paid Date"} (${uploadExpiryCalculation.baseDate}) + ${uploadExpiryCalculation.duration} — please confirm`
                      : uploadExpiry
                      ? "Extracted or confirmed by you"
                      : "Not found — optional; leave blank when absent"
                  }
                />
                <IconButton aria-label={t("Remove expiry date field")} onClick={() => setUploadHiddenFields((prev) => [...prev, "expiryDate"])} size="small"><Trash2 className="h-4 w-4" /></IconButton>
              </div>}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  ["fullName", "Name"],
                  ["careOf", "Care Of (C/O)"],
                  ["fatherName", "Father's Name"],
                  ["motherName", "Mother's Name"],
                  ["gender", "Gender"],
                  ["email", "Email"],
                  ["mobileNumber", "Mobile Number"],
                  ["dateOfBirth", "Date of birth"],
                  ["age", "Age"],
                  ["address", "Address"],
                  ["documentNumber", "Document number"],
                  ["vehicleNumber", "Vehicle number"],
                ].filter(([key]) => !uploadHiddenFields.includes(key) && ((DOC_TYPE_FIELDS[uploadType || "Other"] || []).includes(key) || uploadExtraFields.includes(key))).map(([key, label]) => {
                  const value = key === "fullName" ? uploadNameField : key === "address" ? uploadAddressField : uploadExtractedFields[key] ?? "";
                  return <div key={key} className="flex min-w-0 items-start gap-1">
                    <TextField label={t(label)} size="small" fullWidth value={value} type={key === "dateOfBirth" ? "date" : "text"} slotProps={{ input: { readOnly: key === "age" }, inputLabel: key === "dateOfBirth" ? { shrink: true } : undefined }} helperText={value !== "" && value != null ? t("Extracted — review or edit") : t("Not found")} onChange={(e) => {
                      if (key === "fullName") setUploadNameField(e.target.value);
                      else if (key === "address") setUploadAddressField(e.target.value);
                      else if (key === "dateOfBirth") setUploadExtractedFields((prev) => ({ ...prev, dateOfBirth: e.target.value, age: calculateAgeFromDob(e.target.value) }));
                      else setUploadExtractedFields((prev) => ({ ...prev, [key]: e.target.value }));
                    }} />
                    <IconButton aria-label={`Remove ${label} field`} onClick={() => setUploadHiddenFields((prev) => [...prev, key])} size="small"><Trash2 className="h-4 w-4" /></IconButton>
                  </div>;
                })}
                {uploadCustomFields.map((field, index) => <div key={field.id} className="flex min-w-0 items-start gap-2">
                  <TextField
                    sx={{ minWidth: 0, flex: 1 }}
                    label={field.isNaming ? "Field name" : field.name}
                    size="small"
                    fullWidth
                    autoFocus={field.isNaming && index === uploadCustomFields.length - 1}
                    value={field.isNaming ? field.name : field.value}
                    placeholder={field.isNaming ? "Enter the detail name" : "Enter or confirm value"}
                    onChange={(e) => setUploadCustomFields((prev) => prev.map((item, i) => i === index ? { ...item, [item.isNaming ? "name" : "value"]: e.target.value } : item))}
                  />
                  {field.isNaming ? (
                    <Button type="button" disabled={!field.name.trim()} onClick={() => setUploadCustomFields((prev) => prev.map((item, i) => i === index ? { ...item, isNaming: false } : item))} sx={{ flexShrink: 0, minWidth: "max-content", whiteSpace: "nowrap", mt: 0.5, px: 1, textTransform: "none" }}>{t("Continue")}</Button>
                  ) : (
                    <Button type="button" variant="outlined" onClick={() => setUploadCustomFields((prev) => prev.map((item, i) => i === index ? { ...item, isNaming: true } : item))} sx={{ flexShrink: 0, minWidth: "max-content", whiteSpace: "nowrap", mt: 0.5, px: 1, textTransform: "none", color: "#123B9B", borderColor: "#AFC4F5", backgroundColor: "#F1F5FF", "&:hover, &:focus-visible": { color: "#FFFFFF !important", borderColor: "#1557E8 !important", backgroundColor: "#1557E8 !important" } }}>{t("Edit name")}</Button>
                  )}
                  <IconButton aria-label={t("Delete custom field")} onClick={() => setUploadCustomFields((prev) => prev.filter((item) => item.id !== field.id))} size="small" sx={{ mt: 0.5 }}><Trash2 className="h-4 w-4" /></IconButton>
                </div>)}
              </div>
              <Button type="button" variant="outlined" onClick={() => setUploadCustomFields((prev) => [...prev, { id: `custom-${Date.now()}-${prev.length}`, name: "", value: "", isNaming: true }])} sx={{ justifySelf: "start", textTransform: "none" }}>{t("Add field")}</Button>
              </section>
            </div>

              {uploadError && <Alert severity="error">{t(uploadError)}</Alert>}
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
              <Button
                onClick={handleCloseUpload}
                disabled={uploadSaving}
                variant="outlined"
                sx={cancelActionSx}
              >{t("Cancel")}</Button>
              <Button
                type="submit"
                variant="contained"
                disableElevation
                disabled={uploadSaving}
                sx={{
                  backgroundColor: "#1557E8",
                  textTransform: "none",
                  fontWeight: 600,
                }}
              >
                {uploadSaving ? "Saving..." : "Save Paper"}
              </Button>
            </DialogActions>
          </form>
        )}
      </Dialog>

      <Dialog disableScrollLock open={Boolean(detailDoc)} onClose={() => !detailSaving && setDetailDoc(null)} fullWidth maxWidth="xl">
        <DialogTitle sx={{ fontWeight: 700, color: "#071A42" }}>{detailDoc?.title || "Document details"}</DialogTitle>
        {detailDoc && <DialogContent sx={{ maxHeight: "68vh", overflowY: "auto" }}>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
            <section className="min-w-0">
              <h3 className="mb-2 text-sm font-semibold text-[#071A42]">{t("Document preview")}</h3>
              {detailDoc.fileUrl ? (detailDoc.fileName?.toLowerCase().endsWith(".pdf") ? <iframe title={`Preview of ${detailDoc.title}`} src={detailDoc.fileUrl} className="h-[60vh] min-h-80 w-full rounded-xl border border-[#E7EAF0]" /> : <img src={detailDoc.fileUrl} alt={`Preview of ${detailDoc.title}`} className="max-h-[60vh] w-full rounded-xl border border-[#E7EAF0] bg-[#F8F9FC] object-contain" />) : <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-[#D6E0F5] bg-[#F8F9FC] text-sm text-[#747B89]">{t("No file preview is available.")}</div>}
            </section>
            <section className="space-y-2">
              <h3 className="text-sm font-semibold text-[#071A42]">{t("Extracted details")}</h3>
              <div className="grid grid-cols-1 gap-x-2 gap-y-1 sm:grid-cols-2">
              <TextField className="sm:col-span-2" label={t("File name")} size="small" fullWidth value={detailTitle} onChange={(e) => setDetailTitle(e.target.value)} helperText={t("Rename this file")} />
              <TextField
                select
                className="sm:col-span-2"
                label={t("Document belongs to")}
                size="small"
                fullWidth
                value={detailIdentityRelation}
                onChange={(e) => { setDetailIdentityChanged(true); setDetailIdentityRelation(e.target.value); setDetailIdentityLabel(''); }}
                helperText={t("Compare this document only with others belonging to the same person")}
              >
                {IDENTITY_RELATION_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
              <PersonIdentityChoice relation={detailIdentityRelation} people={consistencyReport?.people} value={detailIdentityLabel} onChange={(value) => { setDetailIdentityChanged(true); setDetailIdentityLabel(value); }} t={t} />
              <TextField className="sm:col-span-2" label={t("Expiry / validity date")} type="date" size="small" fullWidth value={detailExpiry} slotProps={{ inputLabel: { shrink: true } }} helperText={detailExpiry ? "Review or edit" : "Not found"} onChange={(e) => setDetailExpiry(e.target.value)} />
              {[
                ["fullName", "Name"],
                ["careOf", "Care Of (C/O)"],
                ["fatherName", "Father's Name"],
                ["motherName", "Mother's Name"],
                ["gender", "Gender"],
                ["email", "Email"],
                ["mobileNumber", "Mobile Number"],
                ["dateOfBirth", "Date of birth"],
                ["age", "Age"],
                ["address", "Address"],
                ["documentNumber", "Document number"],
                ["vehicleNumber", "Vehicle number"],
              ].filter(([key]) => !detailHiddenFields.includes(key)).map(([key, label]) => {
                const value = key === "age" ? calculateAgeFromDob(detailFields.dateOfBirth) ?? "" : detailFields[key] || "";
                const origVal = detailDoc?.originalOcrFields?.[key] ? String(detailDoc.originalOcrFields[key]).trim() : "";
                const ocrDiffers = origVal && String(value).trim() && origVal !== String(value).trim();
                return <div key={key} className="flex min-w-0 items-start gap-1"><TextField label={t(label)} type={key === "dateOfBirth" ? "date" : "text"} size="small" fullWidth value={value} slotProps={{ input: { readOnly: key === "age" }, inputLabel: key === "dateOfBirth" ? { shrink: true } : undefined }} helperText={ocrDiffers ? `Edited · Original OCR: ${origVal}` : value !== "" ? t("Review or edit") : t("Not found")} onChange={(e) => key !== "age" && setDetailFields((prev) => ({ ...prev, [key]: e.target.value }))} /><IconButton aria-label={`Delete ${label} field`} onClick={() => { setDetailHiddenFields((prev) => [...prev, key]); setDetailFields((prev) => ({ ...prev, [key]: "" })); }} size="small" sx={{ mt: 0.5 }}><Trash2 className="h-4 w-4" /></IconButton></div>;
              })}
              {detailCustomFields.map((field, index) => <div key={field.id} className="col-span-full flex min-w-0 items-start gap-1">
                <TextField sx={{ minWidth: 0, flex: 1 }} label={field.isNaming ? "Field name" : field.name} size="small" fullWidth value={field.isNaming ? field.name : field.value} placeholder={field.isNaming ? "Enter detail name" : "Enter value"} onChange={(e) => setDetailCustomFields((prev) => prev.map((item, i) => i === index ? { ...item, [item.isNaming ? "name" : "value"]: e.target.value } : item))} />
                {field.isNaming ? <Button size="small" disabled={!field.name.trim()} onClick={() => setDetailCustomFields((prev) => prev.map((item, i) => i === index ? { ...item, isNaming: false } : item))} sx={{ flexShrink: 0, minWidth: "max-content", whiteSpace: "nowrap", mt: 0.5, px: 1, textTransform: "none" }}>{t("Continue")}</Button> : <Button size="small" variant="outlined" onClick={() => setDetailCustomFields((prev) => prev.map((item, i) => i === index ? { ...item, isNaming: true } : item))} sx={{ flexShrink: 0, minWidth: "max-content", whiteSpace: "nowrap", mt: 0.5, px: 1, textTransform: "none", color: "#123B9B", borderColor: "#AFC4F5", backgroundColor: "#F1F5FF", "&:hover, &:focus-visible": { color: "#FFFFFF !important", borderColor: "#1557E8 !important", backgroundColor: "#1557E8 !important" } }}>{t("Edit name")}</Button>}
                <IconButton aria-label={t("Delete detail field")} onClick={() => setDetailCustomFields((prev) => prev.filter((item) => item.id !== field.id))} size="small" sx={{ mt: 0.5 }}><Trash2 className="h-4 w-4" /></IconButton>
              </div>)}
              <Button className="sm:col-span-2" variant="outlined" onClick={() => setDetailCustomFields((prev) => [...prev, { id: `detail-${Date.now()}-${prev.length}`, name: "", value: "", isNaming: true }])} startIcon={<Plus className="h-4 w-4" />} sx={{ justifySelf: "start", textTransform: "none" }}>{t("Add field")}</Button>
              {detailError && <Alert className="sm:col-span-2" severity="error">{t(detailError)}</Alert>}
              </div>
            </section>
          </div>
        </DialogContent>}
        <DialogActions sx={{ px: { xs: 1.5, sm: 3 }, pb: 2.5, gap: { xs: 0.5, sm: 1 }, flexWrap: "wrap", justifyContent: "space-between" }}>
          <div className="flex flex-wrap items-center gap-1.5">
            <Button color="error" onClick={() => setDocumentDeleteTarget(detailDoc)} disabled={detailSaving} startIcon={<Trash2 className="h-4 w-4" />} sx={{ flexShrink: 0, minWidth: "max-content", px: { xs: 0.75, sm: 1 }, whiteSpace: "nowrap", textTransform: "none", fontSize: { xs: "0.8rem", sm: "0.875rem" } }}>{t("Delete document")}</Button>
            {isWarrantyEligibleDoc(detailDoc) ? (
              <Button
                variant="outlined"
                onClick={() => {
                  const target = detailDoc;
                  setDetailDoc(null);
                  setWarrantyClaimDoc(target);
                }}
                disabled={detailSaving}
                startIcon={<ShieldCheck className="h-4 w-4" />}
                sx={{ flexShrink: 0, minWidth: "max-content", px: { xs: 1, sm: 1.5 }, whiteSpace: "nowrap", textTransform: "none", fontWeight: 600, color: "#1557E8", borderColor: "#AFC4F5", backgroundColor: "#EEF3FF", fontSize: { xs: "0.8rem", sm: "0.875rem" } }}
              >
                {t("Start Warranty Claim")}
              </Button>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-0.5 sm:gap-2"><Button onClick={() => setDetailDoc(null)} disabled={detailSaving} sx={{ minWidth: "max-content", px: { xs: 0.75, sm: 1 }, whiteSpace: "nowrap", textTransform: "none", fontSize: { xs: "0.8rem", sm: "0.875rem" } }}>{t("Close")}</Button><Button variant="contained" onClick={handleSaveDocumentDetails} disabled={detailSaving} disableElevation sx={{ flexShrink: 0, minWidth: "max-content", px: { xs: 1, sm: 2 }, whiteSpace: "nowrap", backgroundColor: "#1557E8", textTransform: "none", fontSize: { xs: "0.8rem", sm: "0.875rem" } }}>{detailSaving ? `${t("Saving")}…` : t("Save changes")}</Button></div>
        </DialogActions>
      </Dialog>

      <WarrantyClaimAssistantModal
        open={Boolean(warrantyClaimDoc)}
        initialDocument={warrantyClaimDoc}
        onClose={() => setWarrantyClaimDoc(null)}
        onDocumentUploaded={(saved) => {
          if (!saved) return;
          const mapped = {
            ...saved,
            id: String(saved._id || saved.id),
            folderId: String(saved.folderId),
            extractedConfidence: saved.confirmed ? "Confirmed" : "Needs your check",
            uploadedAt: (saved.createdAt || new Date().toISOString()).slice(0, 10),
          };
          setDocuments((prev) => [mapped, ...prev]);
        }}
      />

      <Dialog disableScrollLock open={Boolean(documentDeleteTarget)} onClose={() => !documentDeleting && setDocumentDeleteTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, color: "#071A42" }}>{t("Delete document?")}</DialogTitle>
        <DialogContent><p className="text-sm leading-relaxed text-[#536078]">{t("This permanently removes")}<strong>{documentDeleteTarget?.title}</strong>{t("and its stored file.")}</p></DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}><Button onClick={() => setDocumentDeleteTarget(null)} disabled={documentDeleting} variant="outlined" sx={cancelActionSx}>{t("Cancel")}</Button><Button color="error" variant="contained" onClick={handleDeleteDocument} disabled={documentDeleting} disableElevation sx={{ textTransform: "none" }}>{documentDeleting ? "Deleting…" : "Delete document"}</Button></DialogActions>
      </Dialog>

      <Dialog disableScrollLock open={Boolean(renameFolderTarget)} onClose={() => !folderRenaming && setRenameFolderTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, color: "#071A42" }}>{t("Rename folder")}</DialogTitle>
        <form onSubmit={handleRenameFolder}>
          <DialogContent sx={{ display: "grid", gap: 2 }}>
            <TextField autoFocus fullWidth label={t("Folder name")} value={renameFolderName} onChange={(e) => setRenameFolderName(e.target.value)} />
            {renameFolderError && <Alert severity="error">{t(renameFolderError)}</Alert>}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button type="button" onClick={() => setRenameFolderTarget(null)} disabled={folderRenaming} variant="outlined" sx={cancelActionSx}>{t("Cancel")}</Button>
            <Button type="submit" variant="contained" disabled={folderRenaming || !renameFolderName.trim()} disableElevation sx={{ backgroundColor: "#1557E8", textTransform: "none" }}>{folderRenaming ? "Saving…" : "Save name"}</Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog disableScrollLock open={Boolean(deleteFolderTarget)} onClose={() => !folderDeleting && setDeleteFolderTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, color: "#071A42" }}>{t("Remove folder?")}</DialogTitle>
        <DialogContent>
          <p className="text-sm leading-relaxed text-[#536078]">{t("Removing")}<strong>{deleteFolderTarget?.name}</strong>{t("also deletes all documents stored in it. This cannot be undone.")}</p>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setDeleteFolderTarget(null)} disabled={folderDeleting} variant="outlined" sx={cancelActionSx}>{t("Cancel")}</Button>
          <Button onClick={handleDeleteFolder} disabled={folderDeleting} color="error" variant="contained" disableElevation sx={{ textTransform: "none" }}>{folderDeleting ? "Removing…" : "Remove folder and documents"}</Button>
        </DialogActions>
      </Dialog>

      {/* ================================================================== */}
      {/* MARK RENEWED & ARCHIVE OLD COPY DIALOG                             */}
      {/* ================================================================== */}
      <Dialog
        disableScrollLock
        open={Boolean(renewDoc)}
        onClose={() => setRenewDoc(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 700, color: "#071A42" }}>{t("Mark Renewed & Archive Old Copy")}</DialogTitle>
        <form onSubmit={handleCompleteRenewal}>
          <DialogContent sx={{ display: "grid", gap: 2, pt: 1 }}>
            <p className="text-xs text-[#747B89]">{t("Your old copy of")}{" "}
              <strong className="text-[#071A42]">{renewDoc?.title}</strong>{t("will\n              be moved to Archive and replaced with your renewed document.")}</p>
            <TextField
              label={t("Renewed document title")}
              size="small"
              fullWidth
              value={renewNewTitle}
              onChange={(e) => setRenewNewTitle(e.target.value)}
            />
            <TextField
              label={t("New expiry date")}
              type="date"
              size="small"
              fullWidth
              required
              slotProps={{ inputLabel: { shrink: true } }}
              value={renewNewExpiry}
              onChange={(e) => setRenewNewExpiry(e.target.value)}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button
              onClick={() => setRenewDoc(null)}
              variant="outlined"
              sx={cancelActionSx}
            >{t("Cancel")}</Button>
            <Button
              type="submit"
              variant="contained"
              disableElevation
              sx={{
                backgroundColor: "#1557E8",
                textTransform: "none",
                fontWeight: 600,
              }}
            >{t("Save & Archive Old")}</Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* AI SECURITY PASSWORD VERIFICATION DIALOG                           */}
      {/* ================================================================== */}
      <Dialog
        disableScrollLock
        open={aiVerifyOpen}
        onClose={() => {
          if (!aiVerifyLoading) {
            setAiVerifyOpen(false);
            setPendingAiQuestion("");
          }
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700, color: "#071A42" }}>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF3FF] text-[#1557E8]">
              <Lock className="h-4.5 w-4.5" />
            </span>
            <span>{t("Verify Security Password")}</span>
          </div>
        </DialogTitle>
        <form onSubmit={handleVerifyAiPasswordSubmit}>
          <DialogContent sx={{ display: "grid", gap: 2 }}>
            <p className="text-xs leading-relaxed text-[#536078]">
              {aiVerifyReason === "expired"
                ? "Your previous verified AI session has expired. "
                : ""}{t("Enter your MngWell Security Password to start a")}{" "}
              <strong>
                {Math.round(Number(securityStatus?.aiSessionDurationSeconds || 300) / 60)}{t("-minute")}</strong>{" "}{t("verified AI document session.")}</p>
            <TextField
              autoFocus
              label={t("MngWell Security Password")}
              type="password"
              size="small"
              fullWidth
              required
              value={aiVerifyPassword}
              onChange={(e) => setAiVerifyPassword(e.target.value)}
            />
            {aiVerifyError && <Alert severity="error">{t(aiVerifyError)}</Alert>}
            <button
              type="button"
              onClick={() => {
                setAiVerifyOpen(false);
                setPendingAiQuestion("");
                setActiveTab("settings");
              }}
              className="justify-self-start text-xs font-semibold text-[#1557E8] hover:underline"
            >{t("Forgot security password? Recover in Settings")}</button>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button
              type="button"
              onClick={() => {
                setAiVerifyOpen(false);
                setPendingAiQuestion("");
              }}
              disabled={aiVerifyLoading}
              variant="outlined"
              sx={cancelActionSx}
            >{t("Cancel")}</Button>
            <Button
              type="submit"
              variant="contained"
              disableElevation
              disabled={aiVerifyLoading || !aiVerifyPassword}
              sx={{ backgroundColor: "#1557E8", textTransform: "none", fontWeight: 600 }}
            >
              {aiVerifyLoading ? "Verifying..." : "Verify & Continue"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* ================================================================== */}
      {/* UNLOCK PROTECTED FOLDER DIALOG                                     */}
      {/* ================================================================== */}
      <Dialog
        disableScrollLock
        open={Boolean(unlockFolderTarget)}
        onClose={() => !unlockFolderLoading && setUnlockFolderTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700, color: "#071A42" }}>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <FolderLock className="h-4.5 w-4.5" />
            </span>
            <span>{t("Unlock Protected Folder")}</span>
          </div>
        </DialogTitle>
        <form onSubmit={handleUnlockFolderSubmit}>
          <DialogContent sx={{ display: "grid", gap: 2 }}>
            <p className="text-xs leading-relaxed text-[#536078]">
              <strong>{unlockFolderTarget?.name}</strong>{t("is password-protected. Enter your MngWell Security Password to unlock its documents for 10 minutes.")}</p>
            <TextField
              autoFocus
              label={t("MngWell Security Password")}
              type="password"
              size="small"
              fullWidth
              required
              value={unlockFolderPassword}
              onChange={(e) => setUnlockFolderPassword(e.target.value)}
            />
            {unlockFolderError && <Alert severity="error">{t(unlockFolderError)}</Alert>}
            <button
              type="button"
              onClick={() => {
                setUnlockFolderTarget(null);
                setActiveTab("settings");
              }}
              className="justify-self-start text-xs font-semibold text-[#1557E8] hover:underline"
            >{t("Forgot security password? Recover in Settings")}</button>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button
              type="button"
              onClick={() => setUnlockFolderTarget(null)}
              disabled={unlockFolderLoading}
              variant="outlined"
              sx={cancelActionSx}
            >{t("Cancel")}</Button>
            <Button
              type="submit"
              variant="contained"
              disableElevation
              disabled={unlockFolderLoading || !unlockFolderPassword}
              sx={{ backgroundColor: "#1557E8", textTransform: "none", fontWeight: 600 }}
            >
              {unlockFolderLoading ? "Unlocking..." : "Unlock Folder"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* ================================================================== */}
      {/* DISABLE FOLDER PROTECTION DIALOG                                   */}
      {/* ================================================================== */}
      <Dialog
        disableScrollLock
        open={Boolean(unprotectFolderTarget)}
        onClose={() => !unprotectLoading && setUnprotectFolderTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700, color: "#071A42" }}>{t("Disable Folder Protection?")}</DialogTitle>
        <form onSubmit={handleConfirmDisableProtection}>
          <DialogContent sx={{ display: "grid", gap: 2 }}>
            <p className="text-xs leading-relaxed text-[#536078]">{t("Verify your MngWell Security Password to remove password protection from")}<strong>{unprotectFolderTarget?.name}</strong>{t(".")}</p>
            <TextField
              autoFocus
              label={t("MngWell Security Password")}
              type="password"
              size="small"
              fullWidth
              required
              value={unprotectPassword}
              onChange={(e) => setUnprotectPassword(e.target.value)}
            />
            {unprotectError && <Alert severity="error">{t(unprotectError)}</Alert>}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button
              type="button"
              onClick={() => setUnprotectFolderTarget(null)}
              disabled={unprotectLoading}
              variant="outlined"
              sx={cancelActionSx}
            >{t("Cancel")}</Button>
            <Button
              type="submit"
              color="error"
              variant="contained"
              disableElevation
              disabled={unprotectLoading || !unprotectPassword}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              {unprotectLoading ? "Verifying..." : "Disable Protection"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Snackbar
        open={Boolean(invoiceToast)}
        autoHideDuration={10000}
        onClose={() => setInvoiceToast("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        sx={{ zIndex: 1600, mb: { xs: 1, sm: 2 }, mr: { xs: 1, sm: 2 } }}
      >
        <Alert
          severity="info"
          variant="filled"
          onClose={() => setInvoiceToast("")}
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => {
                setInvoiceToast("");
                setActiveTab("plans");
              }}
              sx={{ textTransform: "none", fontWeight: 700, whiteSpace: "nowrap" }}
            >{t("View invoice")}</Button>
          }
          sx={{ width: "min(560px, calc(100vw - 24px))", alignItems: "center", fontWeight: 600 }}
        >{t("New invoice received:")} {invoiceToast}
        </Alert>
      </Snackbar>

      <Snackbar
        open={Boolean(renewalToast)}
        autoHideDuration={9000}
        onClose={() => setRenewalToast("")}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        sx={{ zIndex: 1600, mt: { xs: 8, sm: 9 }, mr: { xs: 1, sm: 2 } }}
      >
        <Alert
          severity="warning"
          variant="filled"
          onClose={() => setRenewalToast("")}
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => {
                setRenewalToast("");
                setActiveTab("notifications");
              }}
              sx={{ textTransform: "none", fontWeight: 700, whiteSpace: "nowrap" }}
            >{t("View reminders")}</Button>
          }
          sx={{ width: "min(560px, calc(100vw - 24px))", alignItems: "center", fontWeight: 600 }}
        >{t("Renewal reminder:")} {renewalToast}
        </Alert>
      </Snackbar>

      {activeTab !== "assistant" && (
        <button
          type="button"
          onClick={() => setActiveTab("assistant")}
          aria-label={t("Open Smart Helper")}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#1557E8] px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_28px_rgba(21,87,232,0.32)] transition hover:-translate-y-0.5 hover:bg-[#0F3A96] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1557E8]/30 sm:bottom-7 sm:right-7"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>{t("Smart Helper")}</span>
        </button>
      )}
    </div>
  );
}
