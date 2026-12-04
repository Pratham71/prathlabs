"use client";

import { useState } from "react";

// Copy → copied swap (transitions.dev icon swap; after amicro "Copy Hash").
export function CopyButton({ text, label, className = "copy" }: { text: string; label: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  };
  return (
    <button type="button" className={className} onClick={copy} aria-label={label}>
      <span data-shown={!copied}>copy</span>
      <span data-shown={copied} aria-live="polite">
        {copied ? "copied" : ""}
      </span>
    </button>
  );
}

export function CopyEmail({ email }: { email: string }) {
  return <CopyButton text={email} label={`Copy ${email}`} />;
}
