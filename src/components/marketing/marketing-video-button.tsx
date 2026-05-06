"use client";

import { useState } from "react";

export function MarketingVideoButton({
  videoUrl,
}: Readonly<{
  videoUrl: string | undefined;
}>) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        className="flex min-h-12 items-center justify-center rounded-md border border-[#c8922e]/80 bg-[#071827] px-5 text-base font-bold text-[#f8f3e8] transition hover:border-[#f0b429] hover:text-[#f0b429]"
        onClick={() => setOpen(true)}
        type="button"
      >
        See How It Works
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071827]/80 px-4 py-8">
          <div className="w-full max-w-3xl rounded-lg border border-[#c8922e]/70 bg-[#f8f3e8] p-4 text-[#071827] shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="ledger-label text-sm font-bold">
                  CatchLedger video
                </p>
                <h2 className="mt-2 text-2xl font-black">
                  How CatchLedger turns trips into proof
                </h2>
              </div>
              <button
                className="rounded-md border border-[#c8922e]/70 px-3 py-2 text-sm font-bold"
                onClick={() => setOpen(false)}
                type="button"
              >
                Close
              </button>
            </div>
            <div className="mt-4 overflow-hidden rounded-md border border-[#cdbf9f] bg-[#071827]">
              {videoUrl ? (
                <video
                  className="aspect-video w-full"
                  controls
                  playsInline
                  src={videoUrl}
                />
              ) : (
                <div className="flex aspect-video flex-col items-center justify-center px-6 text-center text-[#f8f3e8]">
                  <p className="text-xl font-bold">Video coming soon</p>
                  <p className="mt-3 max-w-xl text-sm leading-6 text-[#efe2c6]">
                    This button is wired for the Remotion explainer. Once the
                    final render is ready, we can add the video URL and this
                    player will open it here.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
