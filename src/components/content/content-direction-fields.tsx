"use client";

import {
  BRAND_PERSONALITY_OPTIONS,
  CONTENT_BOUNDARY_OPTIONS,
  CONTENT_GOAL_OPTIONS,
  DEFAULT_CONTENT_BOUNDARIES,
  DEFAULT_MUSIC_TRACK_OPTIONS,
  MUSIC_STYLE_OPTIONS,
  VOICEOVER_TONE_OPTIONS,
} from "@/lib/content/content-direction-options";
import type { BusinessContentProfile } from "@/lib/services/content-profile-service";

const selectClass =
  "h-12 w-full rounded-md border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

const inputClass =
  "h-12 w-full rounded-md border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

type Option = {
  label: string;
  value: string;
};

function CheckboxGroup({
  maxSelected,
  name,
  options,
  selected,
}: Readonly<{
  maxSelected?: number;
  name: string;
  options: Option[];
  selected: string[];
}>) {
  const selectedValues = new Set(selected);

  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {maxSelected && (
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500 sm:col-span-2">
          Choose up to {maxSelected}
        </p>
      )}
      {options.map((option) => (
        <label
          className="flex min-h-11 items-center gap-2 rounded-md border border-slate-200 bg-white/55 px-3 py-2 text-sm font-medium text-slate-700"
          key={option.value}
        >
          <input
            className="h-4 w-4 rounded border-slate-300 text-cyan-800"
            defaultChecked={selectedValues.has(option.value)}
            data-max-selected={maxSelected}
            name={name}
            onChange={(event) => {
              if (!maxSelected || !event.currentTarget.checked) {
                return;
              }

              const checked = document.querySelectorAll(
                `input[name="${name}"]:checked`,
              );

              if (checked.length > maxSelected) {
                event.currentTarget.checked = false;
              }
            }}
            type="checkbox"
            value={option.value}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  );
}

function Field({
  children,
  helper,
  label,
}: Readonly<{
  children: React.ReactNode;
  helper?: string;
  label: string;
}>) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      {helper && <span className="mt-1 block text-sm text-slate-500">{helper}</span>}
      <div className="mt-2">{children}</div>
    </label>
  );
}

export function ContentDirectionFields({
  contentProfile,
}: Readonly<{
  contentProfile: BusinessContentProfile | null;
}>) {
  return (
    <section className="space-y-5">
      <div>
        <p className="ledger-label text-sm font-semibold">
          Brand & Content Direction
        </p>
        <h2 className="mt-2 text-xl font-semibold">
          Built for captains who would rather fish than post.
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          These answers help CatchLedger generate posts, captions, voiceovers,
          and short videos that sound like your charter business. This is not a
          personal profile. Choose the style you want customers to associate
          with your brand.
        </p>
      </div>

      <Field label="How should your business sound online?">
        <CheckboxGroup
          maxSelected={2}
          name="brand_personality"
          options={BRAND_PERSONALITY_OPTIONS}
          selected={contentProfile?.brand_personality ?? []}
        />
      </Field>

      <Field label="What should your content help you do?">
        <CheckboxGroup
          maxSelected={3}
          name="content_goals"
          options={CONTENT_GOAL_OPTIONS}
          selected={contentProfile?.content_goals ?? []}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Voiceover tone">
          <select
            className={selectClass}
            defaultValue={contentProfile?.voiceover_tone ?? ""}
            name="voiceover_tone"
          >
            <option value="">No preference</option>
            {VOICEOVER_TONE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>

        <Field
          helper="This helps CatchLedger choose music for business content. It is not used to profile your personal taste."
          label="Music style"
        >
          <select
            className={selectClass}
            defaultValue={contentProfile?.music_style ?? ""}
            name="music_style"
          >
            <option value="">No preference</option>
            {MUSIC_STYLE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Default background track">
          <select
            className={selectClass}
            defaultValue={contentProfile?.default_music_track ?? ""}
            name="default_music_track"
          >
            <option value="">Choose later</option>
            {DEFAULT_MUSIC_TRACK_OPTIONS.map((track) => (
              <option key={track} value={track}>
                {track}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Default call to action">
          <input
            className={inputClass}
            defaultValue={contentProfile?.default_call_to_action ?? ""}
            name="default_call_to_action"
            placeholder="Book your next Cedar Key fishing trip today."
            type="text"
          />
        </Field>
      </div>

      <Field label="What should CatchLedger avoid?">
        {DEFAULT_CONTENT_BOUNDARIES.map((boundary) => (
          <input
            key={boundary}
            name="content_boundaries"
            type="hidden"
            value={boundary}
          />
        ))}
        <CheckboxGroup
          name="content_boundaries"
          options={CONTENT_BOUNDARY_OPTIONS}
          selected={contentProfile?.content_boundaries ?? []}
        />
      </Field>
    </section>
  );
}
