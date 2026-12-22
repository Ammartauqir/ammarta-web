# Deploy cutover

## Current state

| Piece | Source | Host |
|-------|--------|------|
| Frontend | `ammarta-web` / `frontend/` | Vercel via GitHub Actions |
| Backend | `ammarta-web` / `backend/` | Render (`ammarta-backend.onrender.com`) |
| Chatbot | `ammarta-chatbot` (separate) | Hugging Face Space |

Legacy repos `ammarta-frontend` and `ammarta-backend` are **archived**.

## Frontend deploys

GitHub Actions: [`.github/workflows/deploy-frontend.yml`](.github/workflows/deploy-frontend.yml)  
Runs tests on pull requests and pushes to `main` touching `frontend/**`, `backend/**`, or the deployment workflow. Only the `main` branch runs production deployment; a manual `workflow_dispatch` run is also supported.

## Backend deploys

Render service auto-deploys from this repo:

- Root Directory: `backend`
- Branch: `main`
- Build: `pip install -r requirements.txt`
- Start: `gunicorn --chdir src app:app -c gunicorn_config.py`


## Frontend deployment recovery (AW-001)

### Confirm the target
- Vercel team: `ammartauqirs-projects`
- Existing project: [ammarta-frontend](https://vercel.com/ammartauqirs-projects/ammarta-frontend)
- Canonical production URL: https://www.ammarta.com/ (the apex redirects here).
- The current release mechanism is the GitHub Actions CLI workflow; Vercel does not have a native Git project connection for this app. Do not reconnect the archived repositories or create a duplicate hosting project.

### Recover from an invalid Vercel token
The [22 December 2026 run](https://github.com/Ammartauqir/ammarta-web/actions/runs/51063085475) passed frontend and backend checks but failed at the Vercel configuration pull due to a rejected token. No new deployment was created.

1. In [Vercel account tokens](https://vercel.com/account/tokens), create a fresh access token with the narrowest available scope permitting deployment to the existing project. [Vercel access-token guidance](https://vercel.com/docs/accounts/access-tokens).
2. In [repository Actions secrets](https://github.com/Ammartauqir/ammarta-web/settings/secrets/actions), replace `VERCEL_TOKEN`. Verify that `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` refer to the existing team/project. Never put credentials in code, comments, logs, pasted prompts, or this file.
3. Re-run failed jobs from the failed run if the application source has not changed; otherwise use **Run workflow** from the `main` branch to run the full workflow on the current reviewed source. The existing deploy job only runs on `main`.
4. Confirm the test and deployment jobs succeed. Check the [Vercel deployments list](https://vercel.com/ammartauqirs-projects/ammarta-frontend) for a READY production deployment matching the reviewed application commit and the production domain alias pointing at that deployment.
5. Check the canonical URL, apex redirect, home, `/about#cv`, `/projects`, `/projects/developer-tools`, `/research` and `/contact` at desktop and mobile widths. Open the guide and verify a career-related answer. Check direct deep links after a page reload, form validation, and no browser exceptions. Do not submit a real contact email without separate authorization.
6. Record the successful workflow run, deployment URL/commit and verification results in [AW-001](https://github.com/Ammartauqir/ammarta-web/issues/4). Close only after deployment and smoke checks pass.

### Rollback if a production release breaks
1. In the existing Vercel project's Deployments tab, select the last known working production deployment and verify its commit, target and alias history. Before the December recovery, the serving deployment was [b14c1fc](https://vercel.com/ammartauqirs-projects/ammarta-frontend/9D97TyzHQv6VBUwLDWSnqGgkabra). Reconfirm eligibility before selecting it.
2. Use **Instant Rollback** from the deployment menu only after confirming the intended target. This changes serving production domains; it does not revert code in GitHub. See [Vercel rollback guidance](https://vercel.com/docs/instant-rollback).
3. Recheck the canonical website and relevant deep links. Record the incident, rollback and corrective PR.
4. Rolling back disables automatic production alias assignment. After a fix is tested, promote the intended new production deployment to resume normal domain assignment. Do not assume a subsequent push automatically restores the alias.

The separate Render backend and external chatbot are not changed by this frontend procedure.


### Recovery result — 22 December 2026

- Owner replaced the rejected Actions token directly in repository secrets. [Workflow run 7, attempt 2](https://github.com/Ammartauqir/ammarta-web/actions/runs/51063085475) passed: previous frontend/backend tests succeeded, the configuration pull and build succeeded, and production deployment succeeded.
- [Production deployment](https://vercel.com/ammartauqirs-projects/ammarta-frontend/EmueANQ3G4i2i9TrspABk2QQy1FG) is READY and the canonical alias points at it. Deployed commit: `7f7991b5ae02b263a9f5a41e03aaa601bfaff492` on `main`. Later commits changed documentation only; no application changes were excluded by the retry.
- Live smoke tests: HTTP 200 on canonical and deep-link routes; apex redirect; seven pages at 1440px and 390px, including the experience anchor, projects, developer-tools case study, myStudyDreams, research and contact; deep-link reload; portfolio guide career answer; no horizontal overflow or unhandled browser exceptions.
- TLS verification succeeded in HTTP checks. The browser test runner needed its proxy-CA trust bypass for rendering checks; no production security settings were changed.
- Contact form UI and required-input validation passed; all non-read HTTP requests were blocked during the smoke test, so no email was sent. Actual email delivery remains part of AW-005.
- A filtered Vercel runtime log check returned no error/fatal entries for this deployment. This is a static frontend and there are no configured log drains; long-term monitoring remains a separate task.

See [AW-001](https://github.com/Ammartauqir/ammarta-web/issues/4) for completion details.
