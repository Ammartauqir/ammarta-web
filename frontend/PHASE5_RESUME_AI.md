# Phase 5 — public AI resume assistant

Companion repository: https://github.com/Ammartauqir/ammarta-chatbot

The inline homepage assistant and expanded chat share the existing conversation.
The current [automatic routing](PHASE6_RESUME_KNOWLEDGE.md#automatic-routing)
replaces the original Phase 5 opt-in. The browser checks the server flag only
when handling an AI-bound submission. When enabled it sends a question, optional
public topic or project context and up to three prior completed AI exchanges
to the same-origin `/api/resume-chat` function.
The function forwards to the fixed Hugging Face Space URL using a server-only
shared bearer secret. No contact collection, notifications, or application-side
chat persistence. The provider may process/retain submitted text.

## Deployment checklist (do not enable until companion bot is live)

- [ ] Review companion public knowledge snapshot and safe endpoint.
- [ ] Merge companion PR to master, sync files to existing HF Space.
- [ ] Verify HF runtime health with a server-side authenticated GET (no generation).
- [ ] In Vercel project settings add **server-only** `RESUME_PROXY_TOKEN` (same
      randomly generated 32+ character token as HF; never prefix REACT_APP_).
- [ ] Set `RESUME_AI_ENABLED=true` in Vercel and HF after reviewing provider
      spending limits. Use a dedicated API key with appropriate budget controls.
- [ ] Deploy the website and verify GET /api/resume-chat returns enabled true.
- [ ] Run bounded live tests: English, German, follow-up, citation navigation,
      unknown/private facts, prompt injection, cancellation, fallback, both themes,
      inline and expanded views, on desktop/mobile.
- [ ] Update AW-022 after actual deployment and validation.

To disable, set `RESUME_AI_ENABLED=false` and redeploy/restart. The local guide
remains available. Before the first AI delta, an outage falls back automatically
and is labeled. After a partial answer the interface offers retry or local guide
rather than blending answers. HF's soft process-local rate cap resets on restart;
it is not a guaranteed spend limit.

## Offline checks

`CI=true npm test -- --watchAll=false --runInBand`
`node --test tests/resume-proxy.test.cjs`
`npm run build`

Browser tests and proxy tests mock the remote service. No live paid requests.
