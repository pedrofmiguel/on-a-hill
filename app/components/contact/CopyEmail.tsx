"use client";

import { useEffect, useState } from "react";

/** Copies the address, and says so for a moment. */
export default function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      // No clipboard (insecure origin, old browser): the mailto link still works.
    }
  }

  return (
    <button type="button" className="pill" onClick={copy} aria-live="polite">
      {copied ? "Copied" : "Copy address"}
    </button>
  );
}
