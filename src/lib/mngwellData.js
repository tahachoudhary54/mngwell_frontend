// Product configuration and optional sample data aligned strictly with Flow.md.
// Note: No prices, Premium folder caps, or live backend persistence are invented here.

export const TERMS_INFO = {
  version: "v1.0",
  effectiveDate: "2026-12-01",
};

export const PLANS_CONFIG = {
  free: {
    id: "free",
    name: "Free Plan",
    badge: "Current Default",
    folderFileLimit: 5,
    folderCountLimit: 2,
    priceLabel: "Free",
    summary: "Everything you need to organize personal papers and track due dates.",
    features: [
      "Personal folders",
      "Up to 5 files in each folder",
      "Smart Helper questions across your own folders",
      "Email and in-website expiry reminders",
      "Choose 30-day, 7-day, and/or 2-day reminder timing",
      "Document relationship graph connecting related records",
    ],
    whatsappAllowed: false,
    familyFoldersAllowed: false,
    relationshipGraphAllowed: true,
  },
  premium: {
    id: "premium",
    name: "Premium Plan",
    badge: "Higher Limits & Family",
    folderFileLimit: null, // Exact cap TBD per Flow.md
    folderCountLimit: null,
    priceLabel: "Pricing managed by admin",
    summary: "Built for households that need higher limits, shared folders, and WhatsApp alerts.",
    features: [
      "Higher per-folder file limit (exact cap TBD)",
      "Family group folders",
      "WhatsApp reminders (when selected)",
      "Document relationship graph connecting related records",
      "Includes all Free Plan features",
    ],
    whatsappAllowed: true,
    familyFoldersAllowed: true,
    relationshipGraphAllowed: true,
  },
};

export const REMINDER_DAY_OPTIONS = [
  { days: 30, label: "30 days before" },
  { days: 7, label: "7 days before" },
  { days: 2, label: "2 days before" },
];

export const INDIA_RENEWAL_GUIDES = [
  {
    id: "passport",
    title: "Indian Passport Renewal",
    authority: "Passport Seva, Ministry of External Affairs",
    officialUrl: "https://www.passportindia.gov.in/",
    lastUpdated: "10 Dec 2026",
    steps: [
      "Check your current passport expiry date and whether you need a normal or Tatkaal renewal.",
      "Keep your current address proof and old passport ready for verification.",
      "Submit the online renewal form on the official Passport Seva portal and book a PSK appointment.",
      "Carry original documents to your appointment, then upload the new passport copy in MngWell.",
    ],
  },
  {
    id: "driving-licence",
    title: "Driving Licence Renewal (India)",
    authority: "Parivahan Sewa, Ministry of Road Transport & Highways",
    officialUrl: "https://parivahan.gov.in/",
    lastUpdated: "10 Dec 2026",
    steps: [
      "Check your licence expiry date and state RTO rules on Parivahan Sewa.",
      "Prepare Form 1A (medical certificate) if required for your age or licence class.",
      "Apply online under Driving Licence Services, pay the state fee, and book an RTO slot if needed.",
      "Once your renewed licence arrives, upload the new copy in MngWell and archive the old one.",
    ],
  },
  {
    id: "vehicle-insurance",
    title: "Vehicle Insurance & PUC Check",
    authority: "IRDAI / Parivahan Vahan",
    officialUrl: "https://vahan.parivahan.gov.in/",
    lastUpdated: "10 Dec 2026",
    steps: [
      "Review your current policy number, coverage type, and any No-Claim Bonus (NCB) eligibility.",
      "Ensure your Pollution Under Control (PUC) certificate is valid before renewal.",
      "Renew through your insurer before the expiry date to avoid policy lapse or vehicle inspection.",
      "Save the new policy PDF in MngWell so your next reminder schedule updates automatically.",
    ],
  },
  {
    id: "aadhaar-update",
    title: "Aadhaar Address / Document Update",
    authority: "UIDAI (Unique Identification Authority of India)",
    officialUrl: "https://myaadhaar.uidai.gov.in/",
    lastUpdated: "10 Dec 2026",
    steps: [
      "Check that your name spelling and address match your passport and driving licence.",
      "Keep a valid supporting proof of identity and proof of address ready.",
      "Sign in to myAadhaar with OTP or visit an Aadhaar Seva Kendra to update details.",
      "Download the updated e-Aadhaar and verify details in MngWell to clear any mismatch flags.",
    ],
  },
];

// Optional sample dataset (never loaded automatically so empty states stay honest).
export const SAMPLE_FOLDERS = [
  { id: "f-identity", name: "Identity & Travel", scope: "personal" },
  { id: "f-vehicles", name: "Vehicles & Insurance", scope: "personal" },
  { id: "f-home", name: "Home & Warranties", scope: "personal" },
];

export function createSampleDocuments() {
  const now = new Date();
  const addDays = (d) => {
    const dt = new Date(now);
    dt.setDate(dt.getDate() + d);
    return dt.toISOString().slice(0, 10);
  };

  return [
    {
      id: "doc-passport",
      folderId: "f-identity",
      title: "Indian Passport",
      docType: "Passport",
      expiryDate: addDays(22), // Due soon
      confirmed: false,
      extractedConfidence: "Needs your check",
      extractedFields: {
        fullName: "Aarav Sharma",
        documentNumber: "Z4819204",
        address: "42 MG Road, Bengaluru",
      },
      reminders: { days: [30, 7, 2], email: true, inApp: true, whatsapp: false },
      status: "active",
      guideId: "passport",
      uploadedAt: "2026-11-15",
    },
    {
      id: "doc-dl",
      folderId: "f-identity",
      title: "Driving Licence (KA-01)",
      docType: "Driving Licence",
      expiryDate: addDays(140), // Up to date
      confirmed: true,
      extractedConfidence: "Confirmed",
      extractedFields: {
        fullName: "Aarav K. Sharma", // Intentional name spelling mismatch with Passport
        documentNumber: "KA01 20180049210",
        address: "18 Indiranagar, Bengaluru", // Intentional address mismatch
      },
      reminders: { days: [30, 7], email: true, inApp: true, whatsapp: false },
      status: "active",
      guideId: "driving-licence",
      uploadedAt: "2026-10-02",
    },
    {
      id: "doc-car-ins",
      folderId: "f-vehicles",
      title: "Car Insurance Policy",
      docType: "Insurance",
      expiryDate: addDays(5), // Due soon (urgent)
      confirmed: true,
      extractedConfidence: "Confirmed",
      extractedFields: {
        fullName: "Aarav Sharma",
        documentNumber: "POL-88412-IND",
        vehicleNumber: "KA-01-MJ-4410",
      },
      reminders: { days: [30, 7, 2], email: true, inApp: true, whatsapp: false },
      status: "active",
      guideId: "vehicle-insurance",
      uploadedAt: "2025-12-18",
    },
    {
      id: "doc-puc",
      folderId: "f-vehicles",
      title: "Car PUC Certificate",
      docType: "Vehicle Record",
      expiryDate: addDays(-6), // Expired
      confirmed: true,
      extractedConfidence: "Confirmed",
      extractedFields: {
        fullName: "Aarav Sharma",
        vehicleNumber: "KA-01-MJ-4410",
      },
      reminders: { days: [30, 7, 2], email: true, inApp: true, whatsapp: false },
      status: "active",
      guideId: "vehicle-insurance",
      uploadedAt: "2026-06-01",
    },
    {
      id: "doc-fridge",
      folderId: "f-home",
      title: "Kitchen Fridge Warranty Card",
      docType: "Warranty",
      expiryDate: addDays(420), // Up to date
      confirmed: true,
      extractedConfidence: "Confirmed",
      extractedFields: {
        fullName: "Aarav Sharma",
        documentNumber: "WR-2025-9910",
      },
      reminders: { days: [30, 7], email: true, inApp: true, whatsapp: false },
      status: "active",
      guideId: null,
      uploadedAt: "2025-11-20",
    },
  ];
}

