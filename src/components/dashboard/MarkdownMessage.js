"use client";

import React from "react";

function isSafeUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function renderInlineMarkdown(text, keyPrefix = "inl") {
  const input = String(text || "");
  const nodes = [];
  // Matches: [label](url), **bold**, *italic*, `code`, or bare https:// URL
  const tokenRegex =
    /(\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`|(https?:\/\/[^\s<)]+))/g;

  let lastIndex = 0;
  let match;
  let idx = 0;

  while ((match = tokenRegex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(input.slice(lastIndex, match.index));
    }

    const key = `${keyPrefix}-${idx++}`;
    if (match[2] && match[3]) {
      const href = match[3];
      if (isSafeUrl(href)) {
        nodes.push(
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#1557E8] underline decoration-[#1557E8]/40 underline-offset-2 hover:text-[#0D43BD]"
          >
            {match[2]}
          </a>
        );
      } else {
        nodes.push(match[2]);
      }
    } else if (match[4]) {
      nodes.push(
        <strong key={key} className="font-semibold text-[#071A42]">
          {match[4]}
        </strong>
      );
    } else if (match[5]) {
      nodes.push(
        <em key={key} className="italic">
          {match[5]}
        </em>
      );
    } else if (match[6]) {
      nodes.push(
        <code
          key={key}
          className="rounded bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[0.82em] text-[#071A42]"
        >
          {match[6]}
        </code>
      );
    } else if (match[7]) {
      const href = match[7];
      if (isSafeUrl(href)) {
        nodes.push(
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#1557E8] underline decoration-[#1557E8]/40 underline-offset-2 hover:text-[#0D43BD]"
          >
            {href}
          </a>
        );
      } else {
        nodes.push(href);
      }
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < input.length) {
    nodes.push(input.slice(lastIndex));
  }

  return nodes.length > 0 ? nodes : input;
}

function parseTableRow(line) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isTableSeparator(line) {
  return /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(line.trim());
}

export function MarkdownMessage({ content, className = "" }) {
  const lines = String(content || "").replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Heading (# .. ####)
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      blocks.push({
        type: "heading",
        level,
        text: headingMatch[2],
      });
      i += 1;
      continue;
    }

    // Markdown table
    if (
      trimmed.includes("|") &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = parseTableRow(trimmed);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().includes("|")) {
        rows.push(parseTableRow(lines[i]));
        i += 1;
      }
      blocks.push({ type: "table", headers, rows });
      continue;
    }

    // Bullet list
    if (/^([-*•])\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^([-*•])\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^([-*•])\s+/, ""));
        i += 1;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    // Numbered list
    if (/^\d+[.)]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+[.)]\s+/, ""));
        i += 1;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    // Paragraph (group consecutive plain text lines)
    const paraLines = [];
    while (i < lines.length) {
      const next = lines[i].trim();
      if (
        !next ||
        /^(#{1,4})\s+/.test(next) ||
        /^([-*•])\s+/.test(next) ||
        /^\d+[.)]\s+/.test(next) ||
        (next.includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
      ) {
        break;
      }
      paraLines.push(next);
      i += 1;
    }
    blocks.push({ type: "paragraph", text: paraLines.join(" ") });
  }

  return (
    <div className={`flex flex-col gap-2.5 text-sm leading-[1.65] text-[#303847] ${className}`}>
      {blocks.map((block, index) => {
        const key = `md-block-${index}`;
        if (block.type === "heading") {
          const sizeClass =
            block.level === 1
              ? "text-base font-bold text-[#071A42] mt-1"
              : block.level === 2
              ? "text-[0.95rem] font-bold text-[#071A42] mt-1"
              : "text-sm font-bold text-[#071A42] mt-0.5";
          return (
            <h3 key={key} className={sizeClass}>
              {renderInlineMarkdown(block.text, key)}
            </h3>
          );
        }

        if (block.type === "ul") {
          return (
            <ul key={key} className="list-disc space-y-1.5 pl-5 marker:text-[#1557E8]">
              {block.items.map((item, liIdx) => (
                <li key={`${key}-li-${liIdx}`} className="pl-0.5">
                  {renderInlineMarkdown(item, `${key}-li-${liIdx}`)}
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === "ol") {
          return (
            <ol key={key} className="list-decimal space-y-1.5 pl-5 marker:font-semibold marker:text-[#071A42]">
              {block.items.map((item, liIdx) => (
                <li key={`${key}-li-${liIdx}`} className="pl-0.5">
                  {renderInlineMarkdown(item, `${key}-li-${liIdx}`)}
                </li>
              ))}
            </ol>
          );
        }

        if (block.type === "table") {
          return (
            <div key={key} className="my-1 overflow-x-auto rounded-xl border border-[#E7EAF0]">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-[#F8F9FC] text-[#071A42]">
                  <tr>
                    {block.headers.map((h, hIdx) => (
                      <th
                        key={`${key}-th-${hIdx}`}
                        className="border-b border-[#E7EAF0] px-3 py-2 font-semibold"
                      >
                        {renderInlineMarkdown(h, `${key}-th-${hIdx}`)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F7] bg-white">
                  {block.rows.map((row, rIdx) => (
                    <tr key={`${key}-tr-${rIdx}`}>
                      {block.headers.map((_, cIdx) => (
                        <td
                          key={`${key}-td-${rIdx}-${cIdx}`}
                          className="px-3 py-2 text-[#303847]"
                        >
                          {renderInlineMarkdown(row[cIdx] || "—", `${key}-td-${rIdx}-${cIdx}`)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        return (
          <p key={key}>
            {renderInlineMarkdown(block.text, key)}
          </p>
        );
      })}
    </div>
  );
}
