# CatchLedger Tranche 6 Content Generation Notes

Implemented:

- GPT-shaped content generation boundary.
- Mock provider enabled by default through `AI_PROVIDER=mock`.
- Generation context assembled from profile, trip, vessel/customer relation, and media flags.
- Draft generation for Facebook post, Instagram caption, trip recap, and follow-up message.
- `generated_content` persistence.
- Draft rendering on trip detail.
- Suggested media displayed with drafts when trip photos are available.
- Copy-to-clipboard action that marks content as copied.
- Lightweight platform share links for Facebook, Instagram, SMS, and email.
- Manual edit/save support.
- Regenerate support that creates a fresh saved draft.
- Delete support for individual generated drafts.
- Trip `posting_status` updates to `generated` after generation.

Generation rules represented in the prompt/context layer:

- Do not invent trip results.
- Do not invent customer quotes.
- Avoid corporate tourism language.
- Keep tone authentic and local.
- Use profile/business context when available.
- Use a light CTA unless the profile provides a stronger one.

Environment:

```env
AI_PROVIDER=mock
# Later:
# AI_PROVIDER=openai
# OPENAI_API_KEY=
# OPENAI_MODEL=gpt-4.1-mini
```

Caveat:

- The current implementation does not call OpenAI yet. The provider boundary and prompt/context structure are shaped for a later OpenAI implementation, while mock mode lets us validate the full product workflow without API spend.
- Suggested media is displayed in the content package UI, but image watermarking/download derivatives are still a later slice.
