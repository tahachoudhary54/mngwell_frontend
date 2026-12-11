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
  "Aadhaar Card": ["fullName", "dateOfBirth", "age", "address", "documentNumber"],
  Passport: ["fullName", "dateOfBirth", "age", "address", "documentNumber", "expiryDate"],
  "Driving Licence": ["fullName", "dateOfBirth", "age", "address", "documentNumber", "expiryDate"],
  Insurance: ["fullName", "documentNumber", "vehicleNumber", "address", "expiryDate"],
  Warranty: ["fullName", "documentNumber", "expiryDate"],
  "Vehicle Record": ["fullName", "vehicleNumber", "address", "expiryDate"],
  Other: ["fullName", "documentNumber", "dateOfBirth", "age", "address", "expiryDate"],
};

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
  if (combined.includes("passport") || combined.includes("republic of india")) {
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

function extractFieldsFromText(rawText, docType) {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // 1. Date of Birth
  let dateOfBirth = "";
  for (const line of lines) {
    if (/(dob|date\s*of\s*birth|d\.o\.b|birth)/i.test(line)) {
      const parsed = normalizeDateToIso(line);
      if (parsed) {
        dateOfBirth = parsed;
        break;
      }
    }
  }

  // 2. Expiry / Renewal / Validity Date (ONLY if explicitly labeled; never guess for Aadhaar)
  let expiryDate = "";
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

  // 3. Document Number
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

  // 4. Vehicle Number
  let vehicleNumber = "";
  const vehMatch = rawText.match(/\b([A-Z]{2}[-\s]?\d{1,2}[-\s]?[A-Z]{1,3}[-\s]?\d{4})\b/);
  if (vehMatch) {
    vehicleNumber = vehMatch[1].replace(/\s+/g, "-");
  }

  // 5. Name
  let fullName = "";
  const ignoredHeaders = /(government|india|uidai|unique|identification|authority|aadhaar|passport|driving|licence|license|republic|income|tax|department|address|dob|valid|expiry)/i;
  const labeledName = rawText.match(
    /(?:^|\n)\s*(?:name|holder|insured\s*name)[:\s-]+([A-Za-z][A-Za-z\s.]{2,40})/i
  );
  if (labeledName && !ignoredHeaders.test(labeledName[1])) {
    fullName = labeledName[1].trim();
  } else {
    const dobIdx = lines.findIndex((l) => /(dob|date\s*of\s*birth)/i.test(l));
    if (dobIdx > 0) {
      for (let i = dobIdx - 1; i >= Math.max(0, dobIdx - 3); i--) {
        const candidate = lines[i];
        if (
          /^[A-Za-z][A-Za-z\s.]{2,38}$/.test(candidate) &&
          !ignoredHeaders.test(candidate) &&
          candidate.split(/\s+/).length >= 2
        ) {
          fullName = candidate;
          break;
        }
      }
    }
  }

  // 6. Address
  let address = "";
  const addrIdx = lines.findIndex((l) => /^(address|addr|c\/o|s\/o|d\/o|w\/o)[:\s,-]/i.test(l));
  if (addrIdx !== -1) {
    const collected = [];
    for (let i = addrIdx; i < Math.min(lines.length, addrIdx + 4); i++) {
      const cleaned = lines[i].replace(/^address[:\s-]*/i, "").trim();
      if (cleaned) collected.push(cleaned);
      if (/\b\d{6}\b/.test(lines[i])) break;
    }
    address = collected.join(", ");
  }

  return {
    fullName,
    dateOfBirth,
    age: calculateAgeFromDob(dateOfBirth),
    address,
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
  if (file.type.startsWith("image/")) {
    const result = await Tesseract.recognize(file, "eng", {
      logger: (m) => {
        if (m.status === "recognizing text" && typeof onProgress === "function") {
          onProgress(Math.round((m.progress || 0) * 100));
        }
      },
    });
    rawText = result?.data?.text || "";
  } else if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/legacy/build/pdf.worker.mjs",
      import.meta.url
    ).toString();
    const pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
    const pageTexts = [];
    let completed = 0;
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const textContent = await page.getTextContent();
      let pageText = textContent.items.map((item) => item.str || "").join(" ").trim();
      if (!pageText) {
        const viewport = page.getViewport({ scale: 2 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        await page.render({ canvas, canvasContext: canvas.getContext("2d"), viewport }).promise;
        const result = await Tesseract.recognize(canvas, "eng");
        pageText = result?.data?.text || "";
      }
      pageTexts.push(pageText);
      completed += 1;
      if (typeof onProgress === "function") onProgress(Math.round((completed / pdf.numPages) * 100));
    }
    rawText = pageTexts.join("\n");
  } else if (file.type.startsWith("text/")) {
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

