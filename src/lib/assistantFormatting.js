function decodeHtmlEntities(value) {
  return String(value || "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)));
}

function htmlTableToMarkdown(html) {
  const rows = [...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr\s*>/gi)].map(([, row]) =>
    [...row.matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]\s*>/gi)].map(([, cell]) =>
      decodeHtmlEntities(cell)
        .replace(/<br\s*\/?>/gi, " ")
        .replace(/<[^>]+>/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .replace(/\|/g, "\\|")
    )
  );
  if (!rows.length) return "";
  const width = Math.max(...rows.map((row) => row.length));
  const normalized = rows.map((row) => Array.from({ length: width }, (_, i) => row[i] || ""));
  const [headers, ...body] = normalized;
  return [
    `| ${headers.join(" | ")} |`,
    `| ${headers.map(() => "---").join(" | ")} |`,
    ...body.map((row) => `| ${row.join(" | ")} |`),
  ].join("\n");
}

function splitTableCells(line) {
  const cells = [];
  let cell = "";
  const source = line.trim().replace(/^\\?\|/, "").replace(/\\?\|$/, "");
  for (let i = 0; i < source.length; i += 1) {
    if (source[i] === "\\" && source[i + 1] === "|") {
      cell += "|";
      i += 1;
    } else if (source[i] === "|") {
      cells.push(cell.trim());
      cell = "";
    } else {
      cell += source[i];
    }
  }
  cells.push(cell.trim());
  return cells;
}

function repairMarkdownTables(markdown) {
  const lines = markdown.split("\n");
  const output = [];
  for (let i = 0; i < lines.length; i += 1) {
    const candidateSeparator = lines[i + 1]?.replace(/\\\|/g, "|").trim() || "";
    const looksLikeTable = lines[i].includes("|") && /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(candidateSeparator);
    if (!looksLikeTable) {
      output.push(lines[i]);
      continue;
    }

    const escapedDelimiters = /^\s*\\\|/.test(lines[i]) && /^\s*\\\|/.test(lines[i + 1]);
    const tableRows = [];
    while (i < lines.length && lines[i].includes("|") && lines[i].trim()) {
      const row = escapedDelimiters ? lines[i].replace(/\\\|/g, "|") : lines[i];
      if (!/^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(row.trim())) {
        tableRows.push(splitTableCells(row));
      }
      i += 1;
    }
    i -= 1;

    const width = Math.max(1, tableRows[0]?.length || 1);
    const normalizedRows = tableRows.map((row) => {
      const padded = [...row];
      if (padded.length > width) padded.splice(width - 1, padded.length - width + 1, padded.slice(width - 1).join(" | "));
      while (padded.length < width) padded.push("");
      return padded;
    });
    const [header, ...body] = normalizedRows;
    if (!header) continue;
    output.push(
      `| ${header.map((cell) => cell.replace(/\|/g, "\\|")).join(" | ")} |`,
      `| ${header.map(() => "---").join(" | ")} |`,
      ...body.map((row) => `| ${row.map((cell) => cell.replace(/\|/g, "\\|")).join(" | ")} |`)
    );
  }
  return output.join("\n");
}

function cleanProceduralFormattingAndDedupe(markdown) {
  const separatorPattern = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/;
  const lines = String(markdown || "").split("\n");

  const cleanedTableLines = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (separatorPattern.test(line)) {
      const prev = cleanedTableLines[cleanedTableLines.length - 1] || "";
      if (!prev.includes("|") || !prev.trim()) continue;
    }
    cleanedTableLines.push(line);
  }

  const dedupedLines = [];
  const orderedByIndent = new Map();
  const bulletsByIndent = new Map();
  const clearIndentLevelsAtOrBelow = (minIndent) => {
    for (const key of orderedByIndent.keys()) {
      if (key >= minIndent) orderedByIndent.delete(key);
    }
    for (const key of bulletsByIndent.keys()) {
      if (key >= minIndent) bulletsByIndent.delete(key);
    }
  };

  for (const rawLine of cleanedTableLines) {
    const line = rawLine.replace(
      /^(\s*)\d+[.)]\s+(?:(?:\d+[.)]|step\s*\d+\s*[:.)-])\s+)+/i,
      "$11. "
    );

    const ordMatch = line.match(/^(\s*)(\d+)[.)]\s+(.+)$/);
    if (ordMatch) {
      const [, indent, , body] = ordMatch;
      const level = indent.length;
      const key = body.toLowerCase().replace(/\s+/g, " ").trim();
      for (const depth of orderedByIndent.keys()) {
        if (depth > level) orderedByIndent.delete(depth);
      }
      for (const depth of bulletsByIndent.keys()) {
        if (depth >= level) bulletsByIndent.delete(depth);
      }
      let state = orderedByIndent.get(level);
      if (!state) {
        state = { count: 0, seen: new Set() };
        orderedByIndent.set(level, state);
      }
      if (state.seen.has(key)) continue;
      state.seen.add(key);
      state.count += 1;
      dedupedLines.push(`${indent}${state.count}. ${body}`);
      continue;
    }

    const bulletMatch = line.match(/^(\s*)[-*]\s+(.+)$/);
    if (bulletMatch) {
      const level = bulletMatch[1].length;
      const key = bulletMatch[2].toLowerCase().replace(/\s+/g, " ").trim();
      if (level === 0 && !orderedByIndent.has(0)) {
        clearIndentLevelsAtOrBelow(1);
      } else {
        for (const depth of orderedByIndent.keys()) {
          if (depth > level) orderedByIndent.delete(depth);
        }
      }
      let seenSet = bulletsByIndent.get(level);
      if (!seenSet) {
        seenSet = new Set();
        bulletsByIndent.set(level, seenSet);
      }
      if (seenSet.has(key)) continue;
      seenSet.add(key);
      dedupedLines.push(line);
      continue;
    }

    if (line.trim() !== "") {
      const leadingSpaces = line.match(/^(\s*)/)[1].length;
      clearIndentLevelsAtOrBelow(leadingSpaces > 0 ? leadingSpaces : 0);
    }
    dedupedLines.push(line);
  }

  const sections = [];
  let current = { heading: null, headingKey: "", lines: [] };
  for (const line of dedupedLines) {
    const isHeading = /^(?:#{1,4}\s+\S|\*\*[^*\n]{2,80}\*\*\s*(?:\*\([^)\n]+\)\*)?\s*$)/.test(line.trim());
    if (isHeading && (current.heading || current.lines.some((l) => l.trim()))) {
      sections.push(current);
      current = { heading: line, headingKey: line.toLowerCase().replace(/[^a-z0-9]+/g, ""), lines: [] };
    } else if (isHeading && !current.heading) {
      current.heading = line;
      current.headingKey = line.toLowerCase().replace(/[^a-z0-9]+/g, "");
    } else {
      current.lines.push(line);
    }
  }
  if (current.heading || current.lines.some((l) => l.trim())) {
    sections.push(current);
  }

  const seenSections = new Set();
  const finalBlocks = [];
  for (const sec of sections) {
    const bodyText = sec.lines.join("\n").trim();
    const sig = `${sec.headingKey}::${bodyText.toLowerCase().replace(/\s+/g, " ")}`;
    if (sec.headingKey && seenSections.has(sig)) continue;
    if (sec.headingKey) seenSections.add(sig);
    if (sec.heading) finalBlocks.push(sec.heading);
    if (bodyText) finalBlocks.push(bodyText);
  }

  return finalBlocks.join("\n\n").replace(/\n{3,}/g, "\n\n").trim();
}

/** Normalizes older/API-generated HTML-like assistant text before Markdown parsing. */
export function normalizeAssistantMarkup(answer) {
  let text = decodeHtmlEntities(answer).replace(/\r\n?/g, "\n");
  text = text
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/<table\b[^>]*>[\s\S]*?<\/table\s*>/gi, (table) => `\n\n${htmlTableToMarkdown(table)}\n\n`)
    .replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1\s*>/gi, (_, level, content) => `${"#".repeat(Math.min(Number(level), 4))} ${content.trim()}\n\n`)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<ol\b[^>]*>([\s\S]*?)<\/ol\s*>/gi, (_, list) => {
      let index = 0;
      return `\n${list.replace(/<li\b[^>]*>/gi, () => `\n${++index}. `).replace(/<\/li\s*>/gi, "\n")}\n`;
    })
    .replace(/<li\b[^>]*>/gi, "\n- ")
    .replace(/<\/li\s*>/gi, "\n")
    .replace(/<\/?(?:ul|ol)\b[^>]*>/gi, "\n")
    .replace(/<\/(?:p|div|section|article|blockquote)\s*>/gi, "\n\n")
    .replace(/<(?:p|div|section|article|blockquote)\b[^>]*>/gi, "\n\n")
    .replace(/<hr\s*\/?>/gi, "\n\n---\n\n")
    .replace(/<(?:strong|b)\b[^>]*>/gi, "**")
    .replace(/<\/(?:strong|b)\s*>/gi, "**")
    .replace(/<(?:em|i)\b[^>]*>/gi, "*")
    .replace(/<\/(?:em|i)\s*>/gi, "*")
    .replace(/<a\b[^>]*href=["'](https?:\/\/[^"']+)["'][^>]*>([\s\S]*?)<\/a\s*>/gi, "[$2]($1)")
    .replace(/<a\b[^>]*>([\s\S]*?)<\/a\s*>/gi, "$1")
    .replace(/<code\b[^>]*>/gi, "`")
    .replace(/<\/code\s*>/gi, "`")
    .replace(/<[^>]+>/g, "")
    .replace(/(^|\n)[ \t]*[.·][ \t]+(?=\S)/g, "$1- ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return cleanProceduralFormattingAndDedupe(repairMarkdownTables(text));
}
