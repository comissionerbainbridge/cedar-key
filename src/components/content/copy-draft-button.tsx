"use client";

import { useState } from "react";

type CopyDraftButtonProps = {
  body: string;
  formId: string;
};

export function CopyDraftButton({ body, formId }: CopyDraftButtonProps) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      className="h-10 rounded-md border border-slate-300 px-3 text-sm font-medium text-slate-700"
      form={formId}
      onClick={async () => {
        await navigator.clipboard.writeText(body);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1500);
      }}
      type="submit"
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
