"use client";

import { useRef, useState, useTransition } from "react";

type VoiceNoteRecorderProps = {
  action: (formData: FormData) => Promise<void>;
  tripId: string;
  voiceNoteCount: number;
};

export function VoiceNoteRecorder({
  action,
  tripId,
  voiceNoteCount,
}: VoiceNoteRecorderProps) {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startedAtRef = useRef<number | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [durationSeconds, setDurationSeconds] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPending, startTransition] = useTransition();

  async function startRecording() {
    setError(null);
    setMessage(null);

    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setError("This browser cannot record directly. Use the audio upload fallback.");
      return;
    }

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
    chunksRef.current = [];
    startedAtRef.current = Date.now();

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: "audio/webm" });
      const nextUrl = URL.createObjectURL(blob);
      setRecordedBlob(blob);
      setAudioUrl(nextUrl);
      setDurationSeconds(
        startedAtRef.current ? Math.round((Date.now() - startedAtRef.current) / 1000) : null,
      );
      stream.getTracks().forEach((track) => track.stop());
    };

    mediaRecorderRef.current = recorder;
    recorder.start();
    setIsRecording(true);
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  }

  function saveRecordedNote() {
    if (!recordedBlob) {
      setError("Record a voice note before saving.");
      return;
    }

    const formData = new FormData();
    formData.set("trip_id", tripId);
    formData.set("duration_seconds", String(durationSeconds ?? ""));
    formData.set(
      "voice_note",
      new File([recordedBlob], `voice-note-${Date.now()}.webm`, {
        type: "audio/webm",
      }),
    );

    startTransition(async () => {
      try {
        await action(formData);
        setMessage("Voice note saved.");
        setRecordedBlob(null);
        setAudioUrl(null);
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Unable to save voice note.");
      }
    });
  }

  function saveUploadedNote(formData: FormData) {
    startTransition(async () => {
      try {
        await action(formData);
        setMessage("Voice note uploaded.");
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Unable to upload voice note.");
      }
    });
  }

  return (
    <section className="ledger-card rounded-lg p-4">
      <h2 className="text-xl font-black">Voice log</h2>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <button
          className="h-14 rounded-md px-5 text-lg font-bold btn-primary-ledger disabled:cursor-not-allowed disabled:bg-slate-400"
          disabled={isRecording || isPending}
          onClick={startRecording}
          type="button"
        >
          Record voice log
        </button>
        <button
          className="h-14 rounded-md px-5 text-lg font-bold btn-secondary-ledger disabled:cursor-not-allowed disabled:opacity-60"
          disabled={!isRecording}
          onClick={stopRecording}
          type="button"
        >
          Stop
        </button>
      </div>

      {audioUrl && (
        <div className="mt-4 rounded-md border border-[#cdbf9f] bg-white/55 p-3">
          <audio className="w-full" controls src={audioUrl} />
          <button
            className="mt-3 h-14 w-full rounded-md px-5 text-lg font-bold btn-primary-ledger disabled:cursor-not-allowed disabled:bg-slate-400"
            disabled={isPending}
            onClick={saveRecordedNote}
            type="button"
          >
            {isPending ? "Saving..." : "Save voice log"}
          </button>
        </div>
      )}

      <form action={saveUploadedNote} className="mt-4 rounded-md border border-dashed border-[#cdbf9f] p-3">
        <input name="trip_id" type="hidden" value={tripId} />
        <p className="text-sm font-bold text-slate-700">Upload audio</p>
        <input
          accept="audio/*"
          className="mt-3 block w-full rounded-md border border-slate-300 bg-white text-base text-slate-700 file:mr-4 file:h-12 file:border-0 file:bg-slate-100 file:px-4 file:font-semibold file:text-slate-700"
          name="voice_note"
          type="file"
        />
        <button
          className="mt-3 h-11 rounded-md px-4 text-sm font-semibold btn-secondary-ledger"
          type="submit"
        >
          Upload audio note
        </button>
      </form>

      <p className="mt-3 text-sm text-slate-600">
        Saved voice notes: {voiceNoteCount}
      </p>
      {error && (
        <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      {message && (
        <p className="mt-3 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {message}
        </p>
      )}
    </section>
  );
}
