"use client";

import { useActionState } from "react";
import type {
  PromptQuestion,
  PromptResponseWithQuestion,
} from "@/lib/services/prompt-service";
import type { TripIntelligenceActionState } from "@/lib/trip-intelligence/actions";

type PromptResponsesFormProps = {
  action: (
    previousState: TripIntelligenceActionState,
    formData: FormData,
  ) => Promise<TripIntelligenceActionState>;
  questions: PromptQuestion[];
  responses: PromptResponseWithQuestion[];
  tripId: string;
};

const initialState: TripIntelligenceActionState = {};

function existingResponse(
  questionId: string,
  responses: PromptResponseWithQuestion[],
) {
  return (
    responses.find((response) => response.prompt_question_id === questionId)
      ?.text_response ?? ""
  );
}

export function PromptResponsesForm({
  action,
  questions,
  responses,
  tripId,
}: PromptResponsesFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <section className="ledger-card rounded-lg p-4">
      <div>
        <p className="ledger-label text-sm font-semibold">
          Prompted Posts
        </p>
        <h2 className="mt-2 text-xl font-semibold">
          Short answers for better drafts.
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          These are optional text prompts for now. Later they can become voice
          prompts, reminders, fishing reports, promotions, or gear-review input.
        </p>
      </div>
      <form action={formAction} className="mt-4 space-y-4">
        <input name="trip_id" type="hidden" value={tripId} />
        {questions.map((question) => (
          <label className="block" key={question.id}>
            <span className="text-sm font-medium text-slate-700">
              {question.question_text}
            </span>
            <input
              name="prompt_question_id"
              type="hidden"
              value={question.id}
            />
            <textarea
              className="mt-2 min-h-20 w-full rounded-md border border-slate-300 bg-white px-3 py-3 text-base text-slate-950 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
              defaultValue={existingResponse(question.id, responses)}
              name="text_response"
            />
          </label>
        ))}

        {state.error && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {state.error}
          </p>
        )}
        {state.message && (
          <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            {state.message}
          </p>
        )}
        <button
          className="h-11 rounded-md px-4 text-sm font-semibold btn-primary-ledger disabled:cursor-not-allowed disabled:bg-slate-400"
          disabled={pending}
          type="submit"
        >
          {pending ? "Saving..." : "Save prompt answers"}
        </button>
      </form>
    </section>
  );
}
