"use client";

import type { GeneratedContent } from "@/lib/services/generated-content-service";

type ShareActionsProps = {
  draft: GeneratedContent;
};

function buildEmailHref(draft: GeneratedContent) {
  const subject = draft.title || "Trip recap";
  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(draft.body)}`;
}

function buildSmsHref(draft: GeneratedContent) {
  return `sms:?&body=${encodeURIComponent(draft.body)}`;
}

function buildFacebookHref(draft: GeneratedContent) {
  return `https://www.facebook.com/sharer/sharer.php?quote=${encodeURIComponent(draft.body)}`;
}

function getPrimaryShare(draft: GeneratedContent) {
  if (draft.platform === "facebook") {
    return {
      href: buildFacebookHref(draft),
      label: "Open Facebook",
    };
  }

  if (draft.platform === "instagram") {
    return {
      href: "https://www.instagram.com/",
      label: "Open Instagram",
    };
  }

  if (draft.platform === "sms") {
    return {
      href: buildSmsHref(draft),
      label: "Open SMS",
    };
  }

  if (draft.platform === "email") {
    return {
      href: buildEmailHref(draft),
      label: "Open email",
    };
  }

  return null;
}

export function ShareActions({ draft }: ShareActionsProps) {
  const primaryShare = getPrimaryShare(draft);

  return (
    <div className="flex flex-wrap gap-2">
      {primaryShare && (
        <a
          className="inline-flex h-10 items-center rounded-md border border-cyan-200 px-3 text-sm font-medium text-cyan-800"
          href={primaryShare.href}
          rel="noreferrer"
          target={primaryShare.href.startsWith("http") ? "_blank" : undefined}
        >
          {primaryShare.label}
        </a>
      )}
      {draft.platform !== "email" && (
        <a
          className="inline-flex h-10 items-center rounded-md border border-slate-300 px-3 text-sm font-medium text-slate-700"
          href={buildEmailHref(draft)}
        >
          Email
        </a>
      )}
      {draft.platform !== "sms" && (
        <a
          className="inline-flex h-10 items-center rounded-md border border-slate-300 px-3 text-sm font-medium text-slate-700"
          href={buildSmsHref(draft)}
        >
          SMS
        </a>
      )}
    </div>
  );
}
