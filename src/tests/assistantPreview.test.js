import test from "node:test";
import assert from "node:assert/strict";
import { buildUnauthenticatedAssistantReply } from "../lib/assistantPreview.js";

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
