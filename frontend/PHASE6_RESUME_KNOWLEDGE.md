# Phase 6 — CV-aligned public knowledge

The owner approved publication of verified professional timeline months,
public-safe project descriptions and tools, and research/education details.
The new source is the **public** portfolio data, consolidated from the reviewed
CV inventory. No private CV files, referee details, signatures, internal
employer assets, salary, or unconfirmed claims enter the export.

The TU Dortmund assistantship start is documented; the conflicting end date is
not asserted. The ICRA 2022 decision belongs to the LiDAR thesis record for direct
questions about the submission. Only published works enter the bibliography.
The generator's implementation language and quantitative employer results remain
unconfirmed. Tool lists distinguish professional tools from older CV-listed
exposure. Additional projects are contextualized as professional, academic or
independent work rather than new evidence of commercial deployment.

## On-demand CV updates (Phase 6.5)

The existing portfolio remains the baseline. A separate public feed lets
the assistant use approved CV updates before the portfolio pages change.
Deploy the matching chatbot runtime with a manual **full** release and this
integration once. Review each proposed fact privately before pushing any
public branch. For later chat-only changes, edit the approved supplement
in the bot repository, review and merge the PR, then manually run **Sync
public Space** on `master` with **updates-only**. No frontend build, content
edit or new Vercel secret is needed for those changes.

On app startup the browser requests `GET /api/resume-updates` in both modes.
It reads only the last public release. The website has no CV repository
access, background polling, or publishing job for these facts.
This request is independent of visitor questions. It sends no chat messages,
history or cookies. The server fetches a fixed public JSON file from the Space.
Invalid or unavailable data leaves the bundled guide in place. Local-only
mode continues to keep questions on the device. Refresh existing tabs after
the manual release completes and the 60-second cache expires.

The local guide and AI share the `cv-updates` citation, which opens a read-only
view of the approved entries at `/api/resume-updates?view=public`. That view is
public even when the main portfolio has no page about the new fact. No update
writes to `src/data/portfolio.js`. Keep the separate baseline release process
below for changes to portfolio pages and their exported facts. If a correction
affects the bundled guide, check that its fallback still gives an accurate
answer without the feed. Review any overlapping supplement entries separately.

Run `node --test tests/*.test.cjs`, `CI=true npm test -- --watchAll=false --runInBand`
and `CI=true npm run build` from the frontend directory. Verify English and
German questions, the source link, local privacy and the empty-feed fallback.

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
and fallback. The bot uses bounded lexical retrieval from
the public snapshot (no embedding API or new external service).

## Phase 6 quality follow-up

The production smoke test exposed missing AI citation markers and a local-guide
fallback on `do you know robotics`. The local guide now recognizes common
English/German recruiter topics, uses explicit bounded public-domain summaries,
recognizes multi-project questions and precise unknowns, and handles narrow
follow-up questions with the most recent local-only visitor topic. Earlier local
questions are not transmitted to OpenAI. This is still a deterministic guide,
not a general-purpose semantic chatbot; complex questions use the automatic routing below.

The companion bot uses strict structured output, separately validating source IDs
before finishing an answer. Missing/invalid citations produce an incomplete
response with retry/local-guide recovery, not an apparently sourced answer. Old
bot compatibility is maintained until sync. The deployed bot defaults to GPT-6 Luna. See the
bot repository's model comparison script and release checklist.

## Automatic routing

The inline and expanded assistant use the same setting. By default, the browser
matches common English and German questions against a small set of rules in
`src/services/resumeRouting.js`. Greetings, contact requests, common facts and
project shortcuts use the local guide. Common sensitive inputs and requests
for private information are handled locally. The patterns cannot identify
every kind of personal information. The notice next to the input names
OpenAI and Hugging Face and asks visitors to avoid personal details.

For other submissions the browser checks `GET /api/resume-chat` before sending
the question. The POST can include the selected project, up to three consecutive
completed AI exchanges, and a fixed public topic label for a follow-up such
as “Which projects?” after a local robotics answer. The label is omitted if
it would exceed 600 characters. No prior local visitor text or answer is
included. A blocked service, timeout or error before the first AI text gives
a labelled local answer. After partial text, visitors can retry or choose a
local answer. Stop and Clear chat cancel requests without restarting them.

**Privacy → Local answers only** stops an active AI request and keeps new
questions local without any chat API calls. Changing the setting starts a fresh
context for future requests. It cannot retract text already sent. Only this
setting is saved for chat in browser storage, with an in-memory fallback when
storage is blocked. Clear chat erases the visible conversation and preserves
the preference. Automatic mode can increase provider usage. The backend limits
still apply. Use the existing server flag to disable AI.

## German follow-ups and privacy help

The guide answers common questions about chat privacy, storage and opting out
in English and German in both modes. It checks the current local-only preference.
Offers to leave contact details receive a link to the contact page. These local
answers do not set a reusable topic or trigger the availability check.

For a German follow-up such as “Welche dieser Projekte waren akademisch?”
after a local robotics answer, the assistant can attach the fixed public topic
“robotics”. When a previous AI question already carries that label, the bot
can recover the project evidence from the existing conversation context.
The public snapshot and the request format are unchanged.

To check a release, try “Can I share my phone number here?” and “Wie kann ich
meine Fragen nur lokal stellen?” in the inline and expanded chat. Check that
neither sends a request to the chat API. Turn on **Local answers only** and
repeat the questions. The response about routing should acknowledge the
active preference. Restore the original preference after testing.

## Phase 7.1 · Conversation

Select **More questions** to cycle through starter topics. After a sourced
answer the assistant offers up to three related questions in English or
German. These use fixed prompts and public project names. They respect the
current privacy setting and keep any unfinished question in the composer.
Try “Kennt Ammar Robotik?” and open the camera localization example to check
the language and project citation.

## Phase 7.2 · Matching a job

Use **Match a job** before pasting a posting. The comparison editor accepts
up to 12,000 characters in English or German. The browser processes the text
in memory. Expanding or minimizing preserves the editor. **Clear job** and
**Back to chat** discard the posting. The ordinary chat can redirect common
posting formats to this editor, but short unrecognized text sent in chat
follows the normal chat privacy setting.

The comparison recognizes a fixed set of terms in `src/services/jobMatch.js`
and names from approved public skill and certificate updates. It can miss
terms or misunderstand qualifiers. Review the full posting and follow the
links. **Documented** refers to the work described in the linked source.
**Related work** identifies adjacent experience. **To confirm** highlights
questions about scope, duration or qualifications. The comparison gives no
overall fit score. CV publication still follows the manual review process.

For a release check, run **Try an example** and **Compare requirements**.
Filter by **To confirm** and verify that ROS 2 has an interview question.
Repeat with “Mindestens fünf Jahre Erfahrung mit C++, Python und Docker”.
Each duration should require confirmation. Check that the comparison makes
no chat request and that the next ordinary question contains no posting
text. Run the tests from the frontend directory with
`CI=true npm test -- --watchAll=false --runInBand` and `node --test tests/*.test.cjs`.

## Phase 7.3 · Interactive answers

Completed answers can expand into a timeline, project previews, skill groups,
education or research references. Only known portfolio citations select the
cards. German controls retain the original English project and publication
excerpts. The assistant displays generated text as plain text with emphasis
on known technical terms.

**Copy answer** puts the displayed reply and its public links on the clipboard.
**Copy source link** and **Share source** use only the first public source URL.
Sharing is available in browsers that provide a native share sheet. When the
clipboard is unavailable, the assistant offers text for manual selection.

## Phase 7.4 · Recruiter resources

Open **CV & contact** from chat or a completed comparison. On smaller screens
the button reads **CV**. The panel provides a candidate summary, selected
projects, interview questions, CV downloads and direct contact links. EN and
DE switch the summary and questions. A project citation or a recognized match
selects questions from public templates in the browser. The panel never
receives the original posting. Returning to the match keeps the current
filter and draft. Returning from the match to chat clears the posting.

## Phase 7.4.1 · Public CV downloads

The two one-page PDFs in `public/cv/` are reviewed LaTeX exports. The site
serves them as static files. Updating a profile, a chatbot answer or a CV
source does not replace these downloads.

1. Review the English and German wording, layout, links, extracted text and
   metadata privately. Obtain approval for the exact PDF pair before pushing
   a public branch. Keep application documents and source files private.
2. Copy the approved files without rebuilding or converting them. Preserve
   `Ammar-Tauqir-CV-EN.pdf` and `Ammar-Tauqir-Lebenslauf-DE.pdf` in
   `public/cv/`. Compare both SHA-256 hashes with the approved originals.
3. Build the site and check both downloads from the homepage, **CV & contact**
   and `/about`. After deployment, verify that each `/cv/` URL returns HTTP 200,
   `application/pdf` and the approved file hash. Check the candidate summary
   and project questions separately if public facts have changed.

For a release check, open **View career timeline** from the experience
answer and **Explore projects** from robotics. Check the original source
and expand and minimize the assistant. Download both PDFs on the homepage,
inside the assistant and on the experience page. Confirm that job text and
chat drafts are absent from copied summaries, interview questions and links.
