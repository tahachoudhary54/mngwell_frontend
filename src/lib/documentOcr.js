import Tesseract from "tesseract.js";

export const DOCUMENT_TYPES = [
  "Aadhaar Card",
  "Passport",
  "Driving Licence",
  "Insurance",
  "Warranty",
  "Vehicle Record",
  "Other",
];

// Fields appropriate for each document type
export const DOC_TYPE_FIELDS = {
  "Aadhaar Card": ["fullName", "careOf", "fatherName", "motherName", "gender", "email", "mobileNumber", "dateOfBirth", "age", "address", "documentNumber"],
  Passport: ["fullName", "careOf", "fatherName", "motherName", "gender", "email", "mobileNumber", "dateOfBirth", "age", "address", "documentNumber", "expiryDate"],
  "Driving Licence": ["fullName", "careOf", "fatherName", "gender", "mobileNumber", "dateOfBirth", "age", "address", "documentNumber", "expiryDate"],
  Insurance: ["fullName", "careOf", "email", "mobileNumber", "documentNumber", "vehicleNumber", "address", "expiryDate"],
  Warranty: ["fullName", "careOf", "email", "mobileNumber", "documentNumber", "expiryDate"],
  "Vehicle Record": ["fullName", "careOf", "mobileNumber", "vehicleNumber", "address", "expiryDate"],
  Other: ["fullName", "careOf", "fatherName", "motherName", "gender", "email", "mobileNumber", "documentNumber", "dateOfBirth", "age", "address", "expiryDate"],
};

const CARE_OF_MARKER = /^(?:c\s*\/\s*o|c\.o\.?|co(?=:|$)|care\s+of)(?=\s|:|-|$)\s*[:\-]?\s*/i;

const DEVANAGARI_DIGITS = {
  "०": "0",
  "१": "1",
  "२": "2",
  "३": "3",
  "४": "4",
  "५": "5",
  "६": "6",
  "७": "7",
  "८": "8",
  "९": "9",
};

function toAsciiDigits(text) {
  return String(text || "").replace(/[०-९]/g, (ch) => DEVANAGARI_DIGITS[ch] || ch);
}

const MOBILE_LABEL_SOURCE = String.raw`(?:mobile\s*(?:no\.?|number)?|mob\.?\s*(?:no\.?|number)?|phone\s*\/\s*mobile|mobile\s*\/\s*phone|(?:tele)?phone\s*(?:no\.?|number)?|contact\s*(?:no\.?|number)?|tel\.?\s*(?:no\.?|number)?|ph\.?\s*(?:no\.?|number)?|मोबाइल\s*(?:नंबर|नं\.?)?|मोबाईल\s*(?:नंबर|नं\.?)?)`;
const MOBILE_LABEL_PREFIX_RE = new RegExp(`(?:^|[^\\p{L}\\d])${MOBILE_LABEL_SOURCE}(?:\\s*[:\\-–—=.]|\\s+(?=[+(0-9०-९]))\\s*`, "iu");
const STANDALONE_MOBILE_LABEL_RE = new RegExp(`^${MOBILE_LABEL_SOURCE}\\s*[:\\-–—=.]?$`, "iu");
const NON_PHONE_LINE_RE = /\b(?:aadhaar|aadhar|uidai|vid|pan\b|passport|driving\s*licen[cs]e|dl\s*no|policy\s*no|vehicle\s*no|reg(?:istration)?\s*no|chassis|engine|account\s*no|ifsc|gst|cin|serial\s*no|pin\s*code|pincode|dob|date\s+of\s+birth)\b/i;

function normalizeMobileCandidate(rawCandidate, exclusions = []) {
  const ascii = toAsciiDigits(rawCandidate).trim();
  if (!ascii) return "";
  if (/[A-Za-z]/.test(ascii)) return "";
  if (/^\d{4}[\s-]\d{4}[\s-]\d{4}$/.test(ascii)) return "";

  const compact = ascii.replace(/[\s().-]+/g, "");
  if (!/^\+?\d+$/.test(compact)) return "";

  let tenDigit = "";
  const plus91 = compact.match(/^\+91([6-9]\d{9})$/);
  const code91 = compact.match(/^91([6-9]\d{9})$/);
  const leadingZero = compact.match(/^0([6-9]\d{9})$/);
  const bare10 = compact.match(/^([6-9]\d{9})$/);

  if (plus91) tenDigit = plus91[1];
  else if (code91) tenDigit = code91[1];
  else if (leadingZero) tenDigit = leadingZero[1];
  else if (bare10) tenDigit = bare10[1];
  else return "";

  const excludedDigits = (Array.isArray(exclusions) ? exclusions : [exclusions])
    .map((v) => toAsciiDigits(v).replace(/\D/g, ""))
    .filter(Boolean);
  if (excludedDigits.some((digits) => digits === tenDigit || (digits.length >= 11 && digits.includes(tenDigit)))) {
    return "";
  }

  return `+91 ${tenDigit}`;
}

export function extractMobileNumberFromText(ocrText, exclusions = []) {
  const text = toAsciiDigits(ocrText);
  if (!text.trim()) return "";

  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const longIdMatches = text.match(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4,}\b/g) || [];
  const blockedIds = [...exclusions, ...longIdMatches];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    let afterLabel = "";

    const labelMatch = line.match(MOBILE_LABEL_PREFIX_RE);
    if (labelMatch) {
      afterLabel = line.slice(labelMatch.index + labelMatch[0].length).trim();
    } else if (STANDALONE_MOBILE_LABEL_RE.test(line) && i + 1 < lines.length) {
      afterLabel = lines[i + 1].trim();
    }

    if (!afterLabel) continue;
    const segment = afterLabel.split(/[|;]|(?=\b(?:aadhaar|aadhar|pan|dob|date\s+of\s+birth|email|address|uid|vid|policy)\b)/i)[0].trim();
    const tokenMatch = segment.match(/(?:\+?\s*91[\s().-]*|0\s*)?\d(?:[\d\s().-]{8,18}\d)/);
    if (!tokenMatch) continue;
    const normalized = normalizeMobileCandidate(tokenMatch[0], exclusions);
    if (normalized) return normalized;
  }

  for (const line of lines) {
    if (NON_PHONE_LINE_RE.test(line)) continue;
    const intlMatch = line.match(/(?:^|\s)(\+91[\s().-]*[6-9](?:[\d\s().-]{8,14}\d))(?=\s|$|[.,;])/);
    if (!intlMatch) continue;
    const normalized = normalizeMobileCandidate(intlMatch[1], blockedIds);
    if (normalized) return normalized;
  }

  return "";
}

export function separateCareOfFromAddress(rawAddress, existingCareOf = "") {
  const postalLines = [];
  let extractedCareOf = "";
  for (const rawLine of String(rawAddress || "").split(/\r?\n/)) {
    const line = rawLine.trim().replace(/^address\s*[:\-]?\s*/i, "");
    if (!line) continue;
    const marker = line.match(CARE_OF_MARKER);
    if (!marker) {
      postalLines.push(line);
      continue;
    }

    const remainder = line.slice(marker[0].length).trim();
    const boundary = remainder.search(/[,;]/);
    const digitBoundary = remainder.search(/\s+\d/);
    const end = boundary >= 0
      ? boundary
      : digitBoundary >= 0
      ? digitBoundary
      : remainder.length;
    const person = remainder.slice(0, end).trim().replace(/[,:;\s]+$/, "");
    if (!extractedCareOf && person) extractedCareOf = person;
    const postalRemainder = remainder.slice(end).replace(/^[,;\s]+/, "").trim();
    if (postalRemainder) postalLines.push(postalRemainder);
  }
  return {
    careOf: String(existingCareOf || extractedCareOf).trim(),
    address: postalLines.join(", ").trim(),
  };
}

export function calculateAgeFromDob(isoDob) {
  if (!isoDob || !/^\d{4}-\d{2}-\d{2}$/.test(isoDob)) return null;
  const dob = new Date(`${isoDob}T00:00:00`);
  if (Number.isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age -= 1;
  }
  return age >= 0 && age <= 125 ? age : null;
}

function normalizeDateToIso(raw) {
  if (!raw) return "";
  const cleaned = raw.trim();
  const iso = cleaned.match(/\b((?:19|20)\d{2})[-/](0?[1-9]|1[0-2])[-/](0?[1-9]|[12]\d|3[01])\b/);
  if (iso) {
    return `${iso[1]}-${iso[2].padStart(2, "0")}-${iso[3].padStart(2, "0")}`;
  }
  const dmy = cleaned.match(/\b(0?[1-9]|[12]\d|3[01])[\/\-](0?[1-9]|1[0-2])[\/\-]((?:19|20)\d{2})\b/);
  if (dmy) {
    return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
  }
  return "";
}

function loadImageElement(blob) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

// Convert/resize image to a clean JPEG (<= 1600px) for fast, reliable Groq Vision OCR
export async function normalizeImageForVision(file) {
  if (typeof document === "undefined") return file;
  try {
    const img = await loadImageElement(file);
    const maxDim = 1600;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const w = Math.max(64, Math.round(img.width * scale));
    const h = Math.max(64, Math.round(img.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, w, h);
    const blob = await new Promise((res) =>
      canvas.toBlob(res, "image/jpeg", 0.9)
    );
    return blob || file;
  } catch {
    return file;
  }
}

// Upscale + grayscale + contrast boost for sharper Tesseract fallback OCR
export async function preprocessImageForTesseract(file) {
  if (typeof document === "undefined") return file;
  try {
    const img = await loadImageElement(file);
    const targetMinWidth = 1400;
    const maxDim = 2200;
    let scale = img.width < targetMinWidth ? targetMinWidth / img.width : 1;
    if (Math.max(img.width, img.height) * scale > maxDim) {
      scale = maxDim / Math.max(img.width, img.height);
    }
    const w = Math.round(img.width * scale);
    const h = Math.round(img.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.filter = "grayscale(100%) contrast(135%) brightness(105%)";
    ctx.drawImage(img, 0, 0, w, h);
    const blob = await new Promise((res) =>
      canvas.toBlob(res, "image/png")
    );
    return blob || file;
  } catch {
    return file;
  }
}

// Extract embedded text from compressed PDFs, or render page 1 as JPEG for scanned PDFs
export async function extractPdfContent(file) {
  try {
    const pdfjsLib = await import("pdfjs-dist");
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/build/pdf.worker.min.mjs",
      import.meta.url
    ).toString();

    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
    const maxPages = Math.min(pdf.numPages || 1, 5);
    const textChunks = [];
    const pages = [];

    for (let i = 1; i <= maxPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const pageText = (content.items || [])
        .map((item) => item.str || "")
        .join(" ")
        .trim();
      if (pageText) {
        textChunks.push(pageText);
        pages.push({ pageNumber: i, text: pageText });
      }
    }

    const rawText = textChunks.join("\n").trim();
    if (rawText.length >= 25) {
      return { rawText, pages, pageImageBlob: null };
    }

    // Scanned / image-only PDF -> render page 1 to canvas for Vision/Tesseract OCR
    const page1 = await pdf.getPage(1);
    const viewport = page1.getViewport({ scale: 2 });
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext("2d");
    await page1.render({ canvasContext: ctx, viewport }).promise;
    const pageImageBlob = await new Promise((res) =>
      canvas.toBlob(res, "image/jpeg", 0.9)
    );
    return { rawText: "", pages: [], pageImageBlob };
  } catch {
    const fallbackText = await file.slice(0, 500000).text().catch(() => "");
    return {
      rawText: fallbackText,
      pages: fallbackText ? [{ pageNumber: 1, text: fallbackText.slice(0, 12000) }] : [],
      pageImageBlob: null,
    };
  }
}

function detectDocumentType(text, filename) {
  const combined = `${filename} ${text}`.toLowerCase();
  if (
    combined.includes("aadhaar") ||
    combined.includes("aadhar") ||
    combined.includes("uidai") ||
    combined.includes("unique identification") ||
    /\b\d{4}\s\d{4}\s\d{4}\b/.test(text)
  ) {
    return "Aadhaar Card";
  }
  if (
    combined.includes("passport") ||
    combined.includes("republic of india") ||
    /p<[a-z]{3}/i.test(text) ||
    /\b[a-z]{3}\d{6}\d[mf]\d{6}\d/i.test(text)
  ) {
    return "Passport";
  }
  if (
    combined.includes("driving licence") ||
    combined.includes("driving license") ||
    combined.includes("parivahan") ||
    /\b[A-Z]{2}\d{2}\s?\d{11}\b/.test(text)
  ) {
    return "Driving Licence";
  }
  if (
    combined.includes("insurance") ||
    combined.includes("policy") ||
    combined.includes("sum insured")
  ) {
    return "Insurance";
  }
  if (combined.includes("warranty") || combined.includes("guarantee")) {
    return "Warranty";
  }
  if (
    combined.includes("vehicle") ||
    combined.includes("puc") ||
    combined.includes("registration certificate") ||
    combined.includes("chassis")
  ) {
    return "Vehicle Record";
  }
  return "";
}

export function extractFieldsFromText(rawText, docType) {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // 1. Passport MRZ fallback parsing
  let mrzName = "";
  let mrzDob = "";
  let mrzExpiry = "";
  const mrzLine1 = rawText.match(/P<[A-Z]{3}([A-Z]+)<<([A-Z<]+)/i);
  if (mrzLine1) {
    const surname = mrzLine1[1].replace(/</g, " ").trim();
    const given = mrzLine1[2].replace(/<+/g, " ").trim();
    mrzName = `${given} ${surname}`.trim();
  }
  const mrzLine2 = rawText.match(/([A-Z]{3})(\d{2})(\d{2})(\d{2})\d[MF](\d{2})(\d{2})(\d{2})\d/i);
  if (mrzLine2) {
    const dobYy = Number(mrzLine2[2]);
    const dobYear = dobYy > 30 ? 1900 + dobYy : 2000 + dobYy;
    mrzDob = `${dobYear}-${mrzLine2[3]}-${mrzLine2[4]}`;
    const expYear = 2000 + Number(mrzLine2[5]);
    mrzExpiry = `${expYear}-${mrzLine2[6]}-${mrzLine2[7]}`;
  }

  // 2. Date of Birth
  let dateOfBirth = mrzDob;
  if (!dateOfBirth) {
    for (const line of lines) {
      if (/(dob|date\s*of\s*birth|d\.o\.b|birth)/i.test(line)) {
        const parsed = normalizeDateToIso(line);
        if (parsed) {
          dateOfBirth = parsed;
          break;
        }
      }
    }
  }

  // 3. Expiry / Renewal / Validity Date
  let expiryDate = mrzExpiry;
  if (!expiryDate) {
    for (const line of lines) {
      if (
        /(expiry|expires|valid\s*till|valid\s*until|valid\s*upto|validity|renewal\s*date|due\s*date)/i.test(
          line
        )
      ) {
        const parsed = normalizeDateToIso(line);
        if (parsed) {
          expiryDate = parsed;
          break;
        }
      }
    }
  }

  // 4. Document Number
  let documentNumber = "";
  const aadhaarMatch = rawText.match(/\b(\d{4}\s\d{4}\s\d{4})\b/);
  const passportMatch = rawText.match(/\b([A-Z]\d{7})\b/);
  const dlMatch = rawText.match(/\b([A-Z]{2}[-\s]?\d{2}[-\s]?\d{4,11})\b/);
  const labeledNumMatch = rawText.match(
    /(?:policy\s*no|licence\s*no|license\s*no|passport\s*no|serial\s*no|reg(?:istration)?\s*no)[:\s#-]*([A-Z0-9\-\/]{5,24})/i
  );
  if (docType === "Aadhaar Card" && aadhaarMatch) {
    documentNumber = aadhaarMatch[1];
  } else if (docType === "Passport" && passportMatch) {
    documentNumber = passportMatch[1];
  } else if (docType === "Driving Licence" && dlMatch) {
    documentNumber = dlMatch[1];
  } else if (labeledNumMatch) {
    documentNumber = labeledNumMatch[1].trim();
  }

  // 5. Vehicle Number
  let vehicleNumber = "";
  const vehMatch = rawText.match(/\b([A-Z]{2}[-\s]?\d{1,2}[-\s]?[A-Z]{1,3}[-\s]?\d{4})\b/);
  if (vehMatch) {
    vehicleNumber = vehMatch[1].replace(/\s+/g, "-");
  }

  // 6. Name
  let fullName = mrzName;
  const ignoredHeaders = /(government|india|uidai|unique|identification|authority|aadhaar|passport|driving|licence|license|republic|income|tax|department|address|dob|valid|expiry)/i;
  const labeledName = rawText.match(
    /(?:^|\n)[ \t]*(?:name|holder|insured[ \t]*name)[: \t-]+([A-Za-z][A-Za-z \t.]{2,40})/i
  );
  if (!fullName && labeledName && !ignoredHeaders.test(labeledName[1])) {
    fullName = labeledName[1].trim();
  } else if (!fullName) {
    const dobIdx = lines.findIndex((l) => /(dob|date\s*of\s*birth)/i.test(l));
    if (dobIdx > 0) {
      for (let i = dobIdx - 1; i >= Math.max(0, dobIdx - 3); i--) {
        const candidate = lines[i];
        if (
          /^[A-Za-z][A-Za-z\s.]{2,38}$/.test(candidate) &&
          !/^(?:c\s*\/\s*o|c\.o\.?|care\s+of|s\s*\/\s*o|d\s*\/\s*o|w\s*\/\s*o)\b/i.test(candidate) &&
          !ignoredHeaders.test(candidate) &&
          candidate.split(/\s+/).length >= 2
        ) {
          fullName = candidate;
          break;
        }
      }
    }
  }

  // 7. Address and separate care-of contact
  let address = "";
  const addrIdx = lines.findIndex((l) => /^(address|addr|c\s*\/\s*o|c\.o\.?|co|care\s+of|s\/o|d\/o|w\/o)[:\s,-]/i.test(l));
  if (addrIdx !== -1) {
    const collected = [];
    for (let i = addrIdx; i < Math.min(lines.length, addrIdx + 4); i++) {
      if (i > addrIdx && /^(?:dob|date\s+of\s+birth|gender|sex|uid|aadhaar\s+no|mob(?:ile)?|phone|contact|tel(?:ephone)?|मोबाइल|मोबाईल)\b/i.test(lines[i])) break;
      const cleaned = lines[i].replace(/^address[:\s-]*/i, "").trim();
      if (cleaned) collected.push(cleaned);
      if (/\b\d{6}\b/.test(lines[i])) break;
    }
    address = collected.join(", ");
  }
  const separatedAddress = separateCareOfFromAddress(address);

  // 8. Mobile / Phone Number
  const mobileNumber = extractMobileNumberFromText(rawText);

  return {
    fullName,
    careOf: separatedAddress.careOf,
    mobileNumber,
    dateOfBirth,
    age: calculateAgeFromDob(dateOfBirth),
    address: separatedAddress.address,
    documentNumber,
    vehicleNumber,
    expiryDate,
  };
}

export async function runDocumentOcr(file, onProgress) {
  const cleanTitle = file.name
    .replace(/\.[^/.]+$/, "")
    .replace(/[_-]+/g, " ")
    .trim();

  let rawText = "";
  if (file.type.startsWith("image/") || file instanceof Blob) {
    const processed = await preprocessImageForTesseract(file);
    const result = await Tesseract.recognize(processed, "eng", {
      logger: (m) => {
        if (m.status === "recognizing text" && typeof onProgress === "function") {
          onProgress(Math.round((m.progress || 0) * 100));
        }
      },
    });
    rawText = result?.data?.text || "";
  } else {
    rawText = await file.slice(0, 500000).text().catch(() => "");
  }

  const docType = detectDocumentType(rawText, cleanTitle);
  const fields = extractFieldsFromText(rawText, docType);

  return {
    title: cleanTitle,
    docType,
    rawText,
    fields,
  };
}
