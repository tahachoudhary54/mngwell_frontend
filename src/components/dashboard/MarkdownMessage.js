"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { normalizeAssistantMarkup } from "@/lib/assistantFormatting";

function isSafeUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

const markdownComponents = {
  h1: ({ children }) => <h3 className="mt-1.5 text-base font-bold text-[#071A42]">{children}</h3>,
  h2: ({ children }) => <h3 className="mt-1.5 text-[0.95rem] font-bold text-[#071A42]">{children}</h3>,
  h3: ({ children }) => <h3 className="mt-1 text-[0.9rem] font-bold text-[#071A42]">{children}</h3>,
  h4: ({ children }) => <h4 className="mt-1 text-xs font-bold uppercase tracking-wider text-[#1557E8]">{children}</h4>,
  p: ({ children }) => <p className="whitespace-pre-wrap">{children}</p>,
  ul: ({ children }) => <ul className="list-disc space-y-1.5 pl-5 marker:text-[#1557E8]">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal space-y-1.5 pl-5 marker:font-semibold marker:text-[#071A42]">{children}</ol>,
  li: ({ children }) => <li className="pl-0.5">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold text-[#071A42]">{children}</strong>,
  em: ({ children }) => <em className="italic">{children}</em>,
  code: ({ children, className }) => (
    <code className={`${className || ""} rounded bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[0.82em] text-[#071A42]`}>
      {children}
    </code>
  ),
  a: ({ href, children }) =>
    isSafeUrl(href) ? (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-[#1557E8] underline decoration-[#1557E8]/40 underline-offset-2 hover:text-[#0D43BD]"
      >
        {children}
      </a>
    ) : (
      <span>{children}</span>
    ),
  table: ({ children }) => (
    <div className="my-1 overflow-x-auto rounded-xl border border-[#E7EAF0]">
      <table className="w-full border-collapse text-left text-xs">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-[#F8F9FC] text-[#071A42]">{children}</thead>,
  th: ({ children }) => <th className="border-b border-[#E7EAF0] px-3 py-2 font-semibold">{children}</th>,
  td: ({ children }) => <td className="border-b border-[#EEF2F7] px-3 py-2 text-[#303847]">{children}</td>,
};

export function MarkdownMessage({ content, className = "" }) {
  return (
    <div className={`flex flex-col gap-3 text-sm leading-[1.65] text-[#303847] ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
        {normalizeAssistantMarkup(content)}
      </ReactMarkdown>
    </div>
  );
}
