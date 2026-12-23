# Phase 6 — CV-aligned public knowledge

The owner approved publication of verified professional timeline months,
public-safe project descriptions and tools, and research/education details.
The new source is the **public** portfolio data, consolidated from the reviewed
CV inventory. No private CV files, referee details, signatures, internal
employer assets, salary, or unconfirmed claims enter the export.

The TU Dortmund assistantship start is documented; the conflicting end date is
not asserted. The ICRA manuscript remains described as submitted, not accepted.
The generator's implementation language and quantitative employer results remain
unconfirmed. Tool lists distinguish professional tools from older CV-listed
exposure. Additional projects are contextualized as professional, academic or
independent work rather than new evidence of commercial deployment.

## Maintain the snapshot

1. Edit and owner-review the public records in `src/data/portfolio.js`.
2. Run frontend tests and build. Review the About and research pages.
3. From an exact reviewed website source revision, run
   `node scripts/export-resume-knowledge.mjs <40-character-commit> <output-file>`.
   The script only imports public data and exports a narrow set of fields.
4. Review the JSON change in the companion chatbot repository. Update the
   snapshot version for new releases. Publish the matching website source
   pages **before** deploying the matching bot snapshot so citation links resolve.
5. Approve a bounded live smoke test, including English/German, recruiter fit,
   unknown facts, explicit refusals, prompt injection, and source links.

Phase 6 preserves the UI, dark/light themes, server-side credentials, quotas,
fallback, and opt-in AI behavior. The bot uses bounded lexical retrieval from
the public snapshot (no embedding API or new external service).

## Phase 6 quality follow-up

The production smoke test exposed missing AI citation markers and a local-guide
fallback on `do you know robotics`. The local guide now recognizes common
English/German recruiter topics, uses explicit bounded public-domain summaries,
recognizes multi-project questions and precise unknowns, and handles narrow
follow-up questions with the most recent local-only visitor topic. Earlier local
questions are not transmitted to OpenAI. This is still a deterministic guide,
not a general-purpose semantic chatbot; complex questions should use opt-in AI.

The companion bot uses strict structured output, separately validating source IDs
before finishing an answer. Missing/invalid citations produce an incomplete
response with retry/local-guide recovery, not an apparently sourced answer. Old
bot compatibility is maintained until sync. The owner selected GPT-6 Luna for the
next bot release (no new secrets); validate production before Phase 7. See the
bot repository's model comparison script and release checklist.
