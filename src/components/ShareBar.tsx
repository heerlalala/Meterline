"use client";

import { useState } from "react";

export function ShareBar({ url, text }: { url: string; text: string }) {
  const [copied, setCopied] = useState(false);
  const tweet = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  return (
    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
      <button
        className="btn ghost"
        onClick={async () => {
          try { await navigator.clipboard.writeText(url); setCopied(true); } catch { window.prompt("Copy this link", url); }
        }}
      >
        {copied ? "Link copied" : "Copy link"}
      </button>
      <a className="btn ghost" href={tweet} target="_blank" rel="noopener noreferrer">Share on X</a>
      <span className="sr" role="status">{copied ? "Link copied to clipboard" : ""}</span>
    </div>
  );
}
