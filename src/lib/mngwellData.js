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
    id: "driving-licence",
    title: "Driving Licence Renewal (India)",
    authority: "Parivahan Sewa, Ministry of Road Transport & Highways",
    officialUrl: "https://parivahan.gov.in/",
    jurisdiction: "India (Central MoRTH / State RTO rules apply)",
    lastUpdated: "10 December 2026",
    governmentSteps: [
      {
        text: "Confirm your licence expiry date, licence class (non-transport vs transport), and state RTO rules on Parivahan Sewa.",
        mandatory: true,
      },
      {
        text: "Complete Form 2 (Application for Renewal of Driving Licence) online under Sarathi Parivahan.",
        mandatory: true,
      },
      {
        text: "Attach Form 1 (fitness self-declaration) or Form 1A (medical certificate) based on applicant age and licence class.",
        mandatory: true,
        condition: "Form 1A applies if aged 40+ or renewing transport classes; Form 1 applies otherwise.",
      },
      {
        text: "Pay the prescribed renewal fee (plus late renewal fee if past the grace window).",
        mandatory: true,
      },
      {
        text: "Attend an RTO slot for biometric verification or a competence re-test if required.",
        mandatory: false,
        condition: "Applies if contactless eKYC is unavailable or expiry exceeds statutory grace limits.",
      },
    ],
    conditionalRequirements: [
      "Form 1A medical certification applies to applicants aged 40+ or transport classes, not everyone.",
      "Timing & late conditions: Generally renewable up to 1 year before/after expiry; prolonged expiry can require a driving re-test and state late fees.",
    ],
    mngwellActions: [
      "Upload the renewed Driving Licence to your MngWell vault.",
      "Verify the new expiry date so reminders update accurately.",
      "Archive the previous expired Driving Licence copy.",
    ],
    steps: [
      "Confirm your licence expiry date, licence class, and state RTO rules on Parivahan Sewa.",
      "Complete Form 2 online under Sarathi Parivahan -> Driving Licence Services.",
      "Attach Form 1 or Form 1A (medical certificate) based on age (40+) and licence class.",
      "Pay the prescribed fee and complete RTO verification if applicable.",
    ],
  },
  {
    id: "passport",
    title: "Re-issue of Passport (India)",
    authority: "Passport Seva, Ministry of External Affairs",
    officialUrl: "https://www.passportindia.gov.in/",
    jurisdiction: "India (Central / Ministry of External Affairs)",
    lastUpdated: "10 December 2026",
    governmentSteps: [
      {
        text: "Identify your reason for Re-issue of Passport and choose Normal or Tatkaal processing.",
        mandatory: true,
      },
      {
        text: "Submit the online Re-issue of Passport application form on Passport Seva.",
        mandatory: true,
      },
      {
        text: "Pay the prescribed Normal or Tatkaal fee online and book a PSK/POPSK appointment.",
        mandatory: true,
      },
      {
        text: "Visit the PSK/POPSK in person with your existing passport and original supporting documents for verification.",
        mandatory: true,
      },
      {
        text: "Complete police verification if required for your re-issue category.",
        mandatory: false,
        condition: "Varies by address change, prior verification status, and Normal vs Tatkaal category.",
      },
    ],
    conditionalRequirements: [
      "Normal vs Tatkaal: Tatkaal has higher prescribed fees, faster processing, and stricter eligibility exclusions.",
      "Address proof is required only if present address changed or requested by Passport Seva.",
      "Additional documents depend on reason for re-issue (expiry, lost/damaged Annexure F/FIR, or particular change).",
    ],
    mngwellActions: [
      "Upload the newly issued passport copy to MngWell once delivered.",
      "Update your passport number and expiry date for future reminders.",
      "Archive the cancelled passport copy.",
    ],
    steps: [
      "Select Normal or Tatkaal Re-issue of Passport based on urgency and eligibility.",
      "Submit the online Re-issue application on Passport Seva and book a PSK appointment.",
      "Bring your existing passport and reason-specific proofs for original document verification.",
    ],
  },
  {
    id: "vehicle-insurance",
    title: "Vehicle Insurance Renewal (India)",
    authority: "IRDAI / Your Licensed Motor Insurer",
    officialUrl: "https://irdai.gov.in/",
    jurisdiction: "India (IRDAI regulations / Insurer-specific procedures)",
    lastUpdated: "10 December 2026",
    governmentSteps: [
      {
        text: "Review existing policy coverage (Third-Party vs Comprehensive, IDV, and add-ons).",
        mandatory: true,
      },
      {
        text: "Check your No-Claim Bonus (NCB) eligibility from prior policy claim history.",
        mandatory: true,
      },
      {
        text: "Compare renewal options across IRDAI-licensed insurers before expiry.",
        mandatory: false,
      },
      {
        text: "Complete your insurer's KYC/renewal payment before expiry to issue the updated policy.",
        mandatory: true,
        condition: "Expired policies typically require vehicle pre-inspection.",
      },
    ],
    conditionalRequirements: [
      "Vehicle Insurance renewal is independent of PUC Certificate renewal.",
      "Third-Party cover is legally mandatory; Own-Damage cover and add-ons are optional.",
    ],
    mngwellActions: [
      "Save the renewed motor insurance policy PDF in MngWell.",
      "Update the policy number and expiry date to keep reminders accurate.",
      "Archive the expired policy copy.",
    ],
    steps: [
      "Review your existing coverage (Third-Party vs Comprehensive, IDV, add-ons).",
      "Check No-Claim Bonus (NCB) eligibility and compare renewal options.",
      "Complete your insurer's renewal process before expiry (inspection applies if lapsed).",
    ],
  },
  {
    id: "puc-renewal",
    title: "PUC Certificate Renewal (India)",
    authority: "Parivahan Vahan / State Transport Department Authorised PUC Centres",
    officialUrl: "https://vahan.parivahan.gov.in/",
    jurisdiction: "India (Central MoRTH / State Transport norms apply)",
    lastUpdated: "10 December 2026",
    governmentSteps: [
      {
        text: "Check your current PUC certificate expiry date.",
        mandatory: true,
      },
      {
        text: "Confirm applicable validity based on your vehicle category and emission standard (e.g., BS-IV vs BS-VI).",
        mandatory: true,
      },
      {
        text: "Visit a government-authorised PUC testing centre with your vehicle and RC.",
        mandatory: true,
      },
      {
        text: "Complete the emissions test, pay the state testing fee, and obtain the updated PUC certificate.",
        mandatory: true,
      },
    ],
    conditionalRequirements: [
      "PUC renewal is an independent physical emissions test separate from Vehicle Insurance.",
      "Validity duration and fees vary by vehicle category, fuel type, emission norm, and state.",
    ],
    mngwellActions: [
      "Upload or enter the updated PUC certificate in MngWell.",
      "Update your PUC expiry reminder.",
      "Archive the expired PUC certificate.",
    ],
    steps: [
      "Check your existing PUC expiry date and vehicle emission standard validity.",
      "Visit an authorised PUC testing centre and complete the emissions test.",
      "Obtain the printed/Vahan-synced updated PUC certificate.",
    ],
  },
  {
    id: "aadhaar-update",
    title: "Aadhaar Address / Detail Update (India)",
    authority: "UIDAI (Unique Identification Authority of India)",
    officialUrl: "https://myaadhaar.uidai.gov.in/",
    jurisdiction: "India (Central / UIDAI)",
    lastUpdated: "10 December 2026",
    governmentSteps: [
      {
        text: "Confirm which detail needs updating (address/document refresh vs name, DOB, mobile, or biometrics).",
        mandatory: true,
      },
      {
        text: "Use myAadhaar OTP portal for eligible online address updates or book an Aadhaar Seva Kendra slot for biometric/name/DOB changes.",
        mandatory: true,
      },
      {
        text: "Submit valid Proof of Identity / Proof of Address from UIDAI's official accepted list and download updated e-Aadhaar.",
        mandatory: true,
      },
    ],
    conditionalRequirements: [
      "Online updates require a registered Aadhaar-linked mobile number for OTP.",
      "Update count limits apply for Name, Gender, and Date of Birth under UIDAI policy.",
    ],
    mngwellActions: [
      "Upload the updated e-Aadhaar PDF in MngWell.",
      "Verify extracted details to clear cross-document mismatch flags.",
      "Archive the previous Aadhaar copy.",
    ],
    steps: [
      "Confirm which detail requires updating and gather UIDAI-approved proofs.",
      "Use myAadhaar OTP online (address) or visit an Aadhaar Seva Kendra.",
      "Download the updated e-Aadhaar once approved.",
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

/**
 * Builds a complete, realistic demo Health Insurance policy document (including
 * Nominee, Mobile Number, Policy Number, Sum Insured, Expiry Date, and OCR text)
 * for one-click dashboard testing of extraction and Smart Helper queries.
 */
export function createDemoInsuranceDocument({
  folderId = "f-vehicles",
  holderName = "Aarav Sharma",
} = {}) {
  const now = new Date();
  const expiry = new Date(now);
  expiry.setDate(expiry.getDate() + 365);
  const expiryDate = expiry.toISOString().slice(0, 10);
  const uploadedAt = now.toISOString().slice(0, 10);
  const cleanHolder = String(holderName || "Aarav Sharma").trim() || "Aarav Sharma";
  const ocrText = [
    "STAR HEALTH AND ALLIED INSURANCE CO LTD",
    "FAMILY HEALTH OPTIMA INSURANCE POLICY",
    "Policy Number: POL-HLTH-2026-88412",
    `Policy Holder: ${cleanHolder}`,
    "Nominee Name: Meera Sharma",
    "Nominee Relationship: Spouse",
    "Mobile Number: +91 9876543210",
    "Sum Insured: Rs. 10,00,000",
    "Address: 42 MG Road, Bengaluru",
    `Valid Until / Expiry Date: ${expiryDate}`,
  ].join("\n");

  return {
    id: `doc-demo-insurance-${Date.now()}`,
    folderId,
    title: "Family Health Insurance Policy (Demo)",
    docType: "Insurance",
    expiryDate,
    confirmed: true,
    extractedConfidence: "Confirmed",
    extractedFields: {
      fullName: cleanHolder,
      documentNumber: "POL-HLTH-2026-88412",
      mobileNumber: "+91 9876543210",
      address: "42 MG Road, Bengaluru",
      customFields: [
        { name: "Nominee Name", value: "Meera Sharma" },
        { name: "Nominee Relationship", value: "Spouse" },
        { name: "Insurer", value: "Star Health Insurance" },
        { name: "Sum Insured", value: "₹10,00,000" },
      ],
    },
    ocrText,
    pages: [{ pageNumber: 1, text: ocrText }],
    reminders: { days: [30, 7, 2], email: true, inApp: true, whatsapp: false },
    status: "active",
    guideId: "vehicle-insurance",
    uploadedAt,
  };
}

