import test from "node:test";
import assert from "node:assert/strict";
import { buildUnauthenticatedAssistantReply } from "../lib/assistantPreview.js";
import { createDemoInsuranceDocument } from "../lib/mngwellData.js";

test("unauthenticated Smart Helper never reads or links local document records", () => {
  for (const question of [
    "What is my Aadhaar expiry date?",
    "Show my Aadhaar card",
    "What details are on my Aadhaar?",
    "What is my PAN number?",
  ]) {
    const reply = buildUnauthenticatedAssistantReply(question);
    assert.equal(reply.q, question);
    assert.match(reply.answer, /Please sign in/i);
    assert.doesNotMatch(reply.answer, /expiry|Aadhaar|PAN|saved date/i);
    assert.deepEqual(reply.sources, []);
  }
});

test("createDemoInsuranceDocument returns valid insurance metadata, nominee, mobile, and OCR pages", () => {
  const doc = createDemoInsuranceDocument({
    folderId: "folder-123",
    holderName: "Taha Choudhary",
  });
  assert.equal(doc.folderId, "folder-123");
  assert.equal(doc.docType, "Insurance");
  assert.equal(doc.confirmed, true);
  assert.match(doc.title, /Insurance/i);
  assert.equal(doc.extractedFields.fullName, "Taha Choudhary");
  assert.equal(doc.extractedFields.mobileNumber, "+91 9876543210");
  assert.equal(doc.extractedFields.documentNumber, "POL-HLTH-2026-88412");
  const nominee = doc.extractedFields.customFields.find((f) => f.name === "Nominee Name");
  assert.equal(nominee?.value, "Meera Sharma");
  assert.match(doc.ocrText, /Nominee Name:\s*Meera Sharma/);
  assert.equal(doc.pages.length, 1);
  assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(doc.expiryDate));
});
