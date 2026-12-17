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
  "Aadhaar Card": ["fullName", "careOf", "dateOfBirth", "age", "address", "documentNumber"],
  Passport: ["fullName", "careOf", "dateOfBirth", "age", "address", "documentNumber", "expiryDate"],
  "Driving Licence": ["fullName", "careOf", "dateOfBirth", "age", "address", "documentNumber", "expiryDate"],
  Insurance: ["fullName", "careOf", "documentNumber", "vehicleNumber", "address", "expiryDate"],
  Warranty: ["fullName", "careOf", "documentNumber", "expiryDate"],
  "Vehicle Record": ["fullName", "careOf", "vehicleNumber", "address", "expiryDate"],
  Other: ["fullName", "careOf", "documentNumber", "dateOfBirth", "age", "address", "expiryDate"],
};

const CARE_OF_MARKER = /^(?:c\s*\/\s*o|c\.o\.?|co(?=:|$)|care\s+of)(?=\s|:|-|$)\s*[:\-]?\s*/i;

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
      if (i > addrIdx && /^(?:dob|date\s+of\s+birth|gender|sex|uid|aadhaar\s+no|mobile)\b/i.test(lines[i])) break;
      const cleaned = lines[i].replace(/^address[:\s-]*/i, "").trim();
      if (cleaned) collected.push(cleaned);
      if (/\b\d{6}\b/.test(lines[i])) break;
    }
    address = collected.join(", ");
  }
  const separatedAddress = separateCareOfFromAddress(address);

  return {
    fullName,
    careOf: separatedAddress.careOf,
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
