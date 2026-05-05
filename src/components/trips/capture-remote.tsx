"use client";

import Link from "next/link";
import { useState } from "react";

type CaptureRemoteProps = {
  cameraPanel: React.ReactNode;
  catchHref: string;
  mediaCount: number;
  notesPanel: React.ReactNode;
  tripDetailHref: string;
  voiceCount: number;
  voicePanel: React.ReactNode;
};

type Panel = "camera" | "notes" | "voice" | null;

function CameraIcon() {
  return (
    <svg aria-hidden="true" className="h-12 w-12" fill="none" viewBox="0 0 24 24">
      <path
        d="M4 8.5h3.2l1.3-2h7l1.3 2H20v10H4v-10Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="2"
      />
      <path
        d="M12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

function MicIcon() {
  return (
    <svg aria-hidden="true" className="h-12 w-12" fill="none" viewBox="0 0 24 24">
      <path
        d="M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M5 11a7 7 0 0 0 14 0M12 18v3"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="2"
      />
    </svg>
  );
}

function PenIcon() {
  return (
    <svg aria-hidden="true" className="h-12 w-12" fill="none" viewBox="0 0 24 24">
      <path
        d="m4 16.5-.5 4 4-.5L19 8.5 15.5 5 4 16.5Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="2"
      />
      <path d="m14 6.5 3.5 3.5" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function FishIcon() {
  return (
    <svg aria-hidden="true" className="h-12 w-12" fill="none" viewBox="0 0 24 24">
      <path
        d="M3 12s4-5 10-5c4 0 7 5 7 5s-3 5-7 5c-6 0-10-5-10-5Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="2"
      />
      <path
        d="m20 12 2-3v6l-2-3ZM8.5 12h.01"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      />
    </svg>
  );
}

function RemoteButton({
  active,
  badge,
  icon,
  label,
  onClick,
}: Readonly<{
  active?: boolean;
  badge?: string;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}>) {
  return (
    <button
      aria-expanded={active}
      className={`relative flex aspect-square min-h-36 flex-col items-center justify-center rounded-lg border-2 px-3 py-5 text-center shadow-lg transition active:scale-[0.98] sm:min-h-44 ${
        active
          ? "border-[#f0b429] bg-[#f0b429] text-[#071827]"
          : "border-[#cdbf9f] bg-[#f8f3e8] text-[#071827] hover:border-[#f0b429]"
      }`}
      onClick={onClick}
      type="button"
    >
      {badge && (
        <span className="absolute right-3 top-3 rounded-full border border-current px-2 py-1 text-xs font-black leading-none">
          {badge}
        </span>
      )}
      {icon}
      <span className="mt-3 text-2xl font-black leading-none">{label}</span>
    </button>
  );
}

export function CaptureRemote({
  cameraPanel,
  catchHref,
  mediaCount,
  notesPanel,
  tripDetailHref,
  voiceCount,
  voicePanel,
}: CaptureRemoteProps) {
  const [activePanel, setActivePanel] = useState<Panel>(null);
  const activeTitle =
    activePanel === "camera"
      ? "Photo / video"
      : activePanel === "voice"
        ? "Voice log"
        : activePanel === "notes"
          ? "Notes"
          : null;

  return (
    <section className="space-y-4 pb-28">
      <div className="rounded-lg border border-[#f0b429]/45 bg-[#071827]/95 p-3 shadow-[0_18px_45px_rgba(7,24,39,0.28)] sm:p-4">
        <div className="grid grid-cols-2 gap-3">
          <RemoteButton
            active={activePanel === "camera"}
            badge={mediaCount ? String(mediaCount) : undefined}
            icon={<CameraIcon />}
            label="Photo"
            onClick={() =>
              setActivePanel(activePanel === "camera" ? null : "camera")
            }
          />
          <RemoteButton
            active={activePanel === "voice"}
            badge={voiceCount ? String(voiceCount) : undefined}
            icon={<MicIcon />}
            label="Voice"
            onClick={() =>
              setActivePanel(activePanel === "voice" ? null : "voice")
            }
          />
          <RemoteButton
            active={activePanel === "notes"}
            icon={<PenIcon />}
            label="Notes"
            onClick={() =>
              setActivePanel(activePanel === "notes" ? null : "notes")
            }
          />
          <Link
            className="flex aspect-square min-h-36 flex-col items-center justify-center rounded-lg border-2 border-[#cdbf9f] bg-[#f8f3e8] px-3 py-5 text-center text-[#071827] shadow-lg transition hover:border-[#f0b429] active:scale-[0.98] sm:min-h-44"
            href={catchHref}
          >
            <FishIcon />
            <span className="mt-3 text-2xl font-black leading-none">Fish</span>
          </Link>
        </div>
      </div>

      {activePanel && (
        <div className="rounded-lg border border-[#f0b429]/45 bg-[#071827]/95 p-2 shadow-[0_18px_45px_rgba(7,24,39,0.24)]">
          <div className="flex items-center justify-between px-2 py-2 text-[#f8f3e8]">
            <p className="text-sm font-black uppercase tracking-[0.08em] text-[#f0b429]">
              {activeTitle}
            </p>
            <button
              className="rounded-md border border-[#c8922e]/70 px-3 py-2 text-xs font-bold"
              onClick={() => setActivePanel(null)}
              type="button"
            >
              Close
            </button>
          </div>
          {activePanel === "camera" && cameraPanel}
          {activePanel === "voice" && voicePanel}
          {activePanel === "notes" && notesPanel}
        </div>
      )}

      <Link
        className="block rounded-md px-4 py-3 text-center text-sm font-bold btn-secondary-ledger"
        href={tripDetailHref}
      >
        Trip details
      </Link>
    </section>
  );
}
