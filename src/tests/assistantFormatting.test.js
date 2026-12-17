import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { normalizeAssistantMarkup } from "../lib/assistantFormatting.js";

const rawTagPattern = /<\/?(?:br|p|div|h[1-6]|ul|ol|li|table|tr|th|td|b|strong|i|em|code)\b/i;

test("formats short and long answers while preserving paragraph breaks", () => {
  assert.equal(normalizeAssistantMarkup("Active.<br/>Check the date."), "Active.\nCheck the date.");
  const output = normalizeAssistantMarkup("<h2>Overview</h2><p>First point.</p><p>Second point.</p>");
  assert.match(output, /^## Overview\n\nFirst point\.\n\nSecond point\.$/);
});

test("formats checklist, steps, and Hinglish output", () => {
  assert.match(normalizeAssistantMarkup("<ul><li>Proof of identity</li><li>Photo</li></ul>"), /- Proof of identity[\s\S]*- Photo/);
  assert.match(normalizeAssistantMarkup("<ol><li>Apply</li><li>Submit</li></ol>"), /1\. Apply[\s\S]*2\. Submit/);
  const hinglish = normalizeAssistantMarkup("Pehle form bharein.<br>Phir documents submit karein.");
  assert.match(hinglish, /form bharein\.\nPhir/);
});

test("preserves links and converts useful tables without malformed structure", () => {
  const output = normalizeAssistantMarkup("<p>See <a href=\"https://uidai.gov.in\">UIDAI</a></p><table><tr><th>Document</th><th>Status</th></tr><tr><td>PAN</td><td>Active</td></tr></table>");
  assert.match(output, /\[UIDAI\]\(https:\/\/uidai\.gov\.in\)/);
  assert.match(output, /\| Document \| Status \|\n\| --- \| --- \|\n\| PAN \| Active \|/);
  assert.doesNotMatch(output, rawTagPattern);
  assert.equal(normalizeAssistantMarkup(output), output);
});

test("does not leave raw or entity-escaped HTML tags visible", () => {
  for (const input of ["First<br>Second", "First&lt;br/&gt;Second", "<p>One</p><p>Two</p>"]) {
    const output = normalizeAssistantMarkup(input);
    assert.doesNotMatch(output, rawTagPattern);
    assert.doesNotMatch(output, /&lt;\/?(?:br|p)\b/i);
  }
});

test("final Markdown rendering handles escaped pipes, links, Hindi and Marathi without unsafe HTML", () => {
  const markdown = normalizeAssistantMarkup([
    "## तुलना",
    "",
    "| दस्तावेज़ | नाम |",
    "| --- | --- |",
    "| Aadhaar | रिया \\| शर्मा |",
    "",
    "1. पहला कदम",
    "2. पुढची पायरी",
    "",
    "[UIDAI](https://uidai.gov.in)",
    "",
    "<img src=x onerror=alert(1)>",
  ].join("\n"));
  const html = renderToStaticMarkup(
    React.createElement(ReactMarkdown, { remarkPlugins: [remarkGfm] }, markdown)
  );
  assert.match(html, /<table>/);
  assert.match(html, /रिया \| शर्मा/);
  assert.match(html, /<a href="https:\/\/uidai\.gov\.in">UIDAI<\/a>/);
  assert.match(html, /पहला कदम/);
  assert.match(html, /पुढची पायरी/);
  assert.doesNotMatch(html, /onerror|<img/);
  assert.doesNotMatch(html, /\\\|/);
});

test("ordinary response formatting creates no table when using labeled lists", () => {
  const markdown = normalizeAssistantMarkup("**1. PAN Card**\n\n**Why:** Tax and financial tasks.\n\n**Priority:** High.\n\n**2. Passport**\n\n**Why:** International travel.");
  const html = renderToStaticMarkup(React.createElement(ReactMarkdown, { remarkPlugins: [remarkGfm] }, markdown));
  assert.doesNotMatch(html, /<table>/);
  assert.match(html, /PAN Card/);
  assert.match(html, /Passport/);
});

test("repairs escaped table delimiters and aligns rows before rendering", () => {
  const malformed = [
    "\\| Document \\| Name \\|",
    "\\| -------- \\| -------- \\|",
    "\\| Aadhaar \\| Riya \\|",
    "\\| PAN \\| Dev \\| Extra \\|",
  ].join("\n");
  const normalized = normalizeAssistantMarkup(malformed);
  const html = renderToStaticMarkup(React.createElement(ReactMarkdown, { remarkPlugins: [remarkGfm] }, normalized));
  assert.match(html, /<table>/);
  assert.match(html, /<td>Aadhaar<\/td>/);
  assert.match(html, /<td>Dev \| Extra<\/td>/);
  assert.doesNotMatch(html, /\\\|/);
});
