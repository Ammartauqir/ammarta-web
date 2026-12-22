# Ammarta portfolio — product roadmap

Last updated: 22 December 2026 · [GitHub Issues](https://github.com/Ammartauqir/ammarta-web/issues)

## Goal

Make [ammarta.com](https://www.ammarta.com) a credible, technically useful public engineering portfolio: recruiters can quickly understand the professional background, find role-relevant evidence, download an approved public CV and start a conversation. Engineering visitors can explore reproducible demos, research and clearly documented contributions.

The initial career-oriented refresh was merged in [PR #1](https://github.com/Ammartauqir/ammarta-web/pull/1). This roadmap tracks the additional work; it does not mark unimplemented ideas as completed projects.

**32 tracked issues** — 6 P0 launch essentials, 21 P1 high-value upgrades and 5 P2 longer-term improvements. All started as open tasks; GitHub Issues is the source of truth for current status.

## Working queue

### Now — restore and validate the application-ready foundation
- [AW-001 · Restore production deployment and verify the live site](https://github.com/Ammartauqir/ammarta-web/issues/4)
- [AW-002 · Review and approve the public career facts](https://github.com/Ammartauqir/ammarta-web/issues/3)
- [AW-006 · Privacy, licensing and publication review](https://github.com/Ammartauqir/ammarta-web/issues/5)
- [AW-003 · Publish downloadable public CVs in English and German](https://github.com/Ammartauqir/ammarta-web/issues/33)
- [AW-004 · Optimize homepage and navigation for a recruiter’s first visit](https://github.com/Ammartauqir/ammarta-web/issues/2)
- [AW-005 · Verify contact channels and backend form reliability](https://github.com/Ammartauqir/ammarta-web/issues/7)

**Known blocker:** [production deploy run 7](https://github.com/Ammartauqir/ammarta-web/actions/runs/51063085475) passed tests but failed to pull Vercel configuration. Resolve [AW-001](https://github.com/Ammartauqir/ammarta-web/issues/4) and verify the live site first. Never share deployment tokens in issues or commit them.

### Next — strengthen the profile and real technical evidence
- [AW-011 · Create a consistent technical case study template](https://github.com/Ammartauqir/ammarta-web/issues/10)
- [AW-007 · Add complete English/German localization](https://github.com/Ammartauqir/ammarta-web/issues/8)
- [AW-009 · Upgrade experience timeline and skills presentation](https://github.com/Ammartauqir/ammarta-web/issues/12)
- [AW-008 · Introduce role-focused landing pages and evidence map](https://github.com/Ammartauqir/ammarta-web/issues/6)
- [AW-012 · Expand employer-safe engineering case studies](https://github.com/Ammartauqir/ammarta-web/issues/9)
- [AW-019 · Curate public GitHub repositories and project links](https://github.com/Ammartauqir/ammarta-web/issues/19)
- [AW-015 · Publish the ESP32 dashboard as a reproducible embedded demo](https://github.com/Ammartauqir/ammarta-web/issues/16)
- [AW-013 · Build a public C++ state-machine and code-generation demo](https://github.com/Ammartauqir/ammarta-web/issues/14)
- [AW-014 · Build a standalone test automation and CI/CD demo](https://github.com/Ammartauqir/ammarta-web/issues/13)
- [AW-016 · Create a robotics and perception sensor replay demonstration](https://github.com/Ammartauqir/ammarta-web/issues/15)
- [AW-023 · Improve accessibility, responsive layout and print](https://github.com/Ammartauqir/ammarta-web/issues/23)
- [AW-026 · Strengthen automated testing and preview release gates](https://github.com/Ammartauqir/ammarta-web/issues/26)

Execute according to dependencies, available evidence and the owner's capacity. Do not hold up job applications for every P1 or P2 improvement.

### Later
Complete the remaining P1 work as evidence and time permit, then evaluate P2 enhancements. Prefer inexpensive, low-maintenance solutions; do not activate paid services or collect additional personal data without explicit approval.

## Priorities, effort and status

- **P0:** essential before actively promoting the refreshed portfolio.
- **P1:** high-value career or quality improvement.
- **P2:** useful but optional after the core is reliable.
- Relative effort: **S** small, **M** medium, **L** larger multi-step effort. These are directional, not delivery-date promises.
- **Statuses:** open = backlog/to do; in progress = linked implementing branch/PR; blocked = describe the dependency in an issue comment; closed = all acceptance checks complete. A GitHub Project board can later visualize these same issues without duplicating tasks.
- The stable `AW-xxx` IDs identify tasks even if GitHub issue numbering differs. Click the issue for acceptance criteria and discussion.

## Complete issue index

### Launch & trust

| Task / issue | Priority | Effort | Depends on |
|---|---|---|---|
| [AW-001 · Restore production deployment and verify the live site](https://github.com/Ammartauqir/ammarta-web/issues/4) | P0 | S | — |
| [AW-002 · Review and approve the public career facts](https://github.com/Ammartauqir/ammarta-web/issues/3) | P0 | M | — |
| [AW-003 · Publish downloadable public CVs in English and German](https://github.com/Ammartauqir/ammarta-web/issues/33) | P0 | M | [AW-002](https://github.com/Ammartauqir/ammarta-web/issues/3), [AW-006](https://github.com/Ammartauqir/ammarta-web/issues/5) |
| [AW-004 · Optimize homepage and navigation for a recruiter’s first visit](https://github.com/Ammartauqir/ammarta-web/issues/2) | P0 | M | [AW-002](https://github.com/Ammartauqir/ammarta-web/issues/3) |
| [AW-005 · Verify contact channels and backend form reliability](https://github.com/Ammartauqir/ammarta-web/issues/7) | P0 | M | [AW-001](https://github.com/Ammartauqir/ammarta-web/issues/4), [AW-006](https://github.com/Ammartauqir/ammarta-web/issues/5) |
| [AW-006 · Privacy, licensing and publication review](https://github.com/Ammartauqir/ammarta-web/issues/5) | P0 | M | — |

### Recruiter experience & international reach

| Task / issue | Priority | Effort | Depends on |
|---|---|---|---|
| [AW-007 · Add complete English/German localization](https://github.com/Ammartauqir/ammarta-web/issues/8) | P1 | L | [AW-002](https://github.com/Ammartauqir/ammarta-web/issues/3), [AW-004](https://github.com/Ammartauqir/ammarta-web/issues/2), [AW-011](https://github.com/Ammartauqir/ammarta-web/issues/10) |
| [AW-008 · Introduce role-focused landing pages and evidence map](https://github.com/Ammartauqir/ammarta-web/issues/6) | P1 | M | [AW-002](https://github.com/Ammartauqir/ammarta-web/issues/3), [AW-004](https://github.com/Ammartauqir/ammarta-web/issues/2), [AW-007](https://github.com/Ammartauqir/ammarta-web/issues/8), [AW-009](https://github.com/Ammartauqir/ammarta-web/issues/12), [AW-011](https://github.com/Ammartauqir/ammarta-web/issues/10) |
| [AW-009 · Upgrade experience timeline and skills presentation](https://github.com/Ammartauqir/ammarta-web/issues/12) | P1 | M | [AW-002](https://github.com/Ammartauqir/ammarta-web/issues/3) |
| [AW-010 · Prepare a recruiter sharing and profile consistency workflow](https://github.com/Ammartauqir/ammarta-web/issues/11) | P1 | S | [AW-003](https://github.com/Ammartauqir/ammarta-web/issues/33), [AW-007](https://github.com/Ammartauqir/ammarta-web/issues/8), [AW-008](https://github.com/Ammartauqir/ammarta-web/issues/6), [AW-019](https://github.com/Ammartauqir/ammarta-web/issues/19) |

### Projects, demonstrable engineering & research

| Task / issue | Priority | Effort | Depends on |
|---|---|---|---|
| [AW-011 · Create a consistent technical case study template](https://github.com/Ammartauqir/ammarta-web/issues/10) | P1 | M | [AW-002](https://github.com/Ammartauqir/ammarta-web/issues/3), [AW-006](https://github.com/Ammartauqir/ammarta-web/issues/5) |
| [AW-012 · Expand employer-safe engineering case studies](https://github.com/Ammartauqir/ammarta-web/issues/9) | P1 | M | [AW-002](https://github.com/Ammartauqir/ammarta-web/issues/3), [AW-006](https://github.com/Ammartauqir/ammarta-web/issues/5), [AW-011](https://github.com/Ammartauqir/ammarta-web/issues/10) |
| [AW-013 · Build a public C++ state-machine and code-generation demo](https://github.com/Ammartauqir/ammarta-web/issues/14) | P1 | L | [AW-011](https://github.com/Ammartauqir/ammarta-web/issues/10) |
| [AW-014 · Build a standalone test automation and CI/CD demo](https://github.com/Ammartauqir/ammarta-web/issues/13) | P1 | L | [AW-011](https://github.com/Ammartauqir/ammarta-web/issues/10) |
| [AW-015 · Publish the ESP32 dashboard as a reproducible embedded demo](https://github.com/Ammartauqir/ammarta-web/issues/16) | P1 | L | [AW-006](https://github.com/Ammartauqir/ammarta-web/issues/5), [AW-011](https://github.com/Ammartauqir/ammarta-web/issues/10) |
| [AW-016 · Create a robotics and perception sensor replay demonstration](https://github.com/Ammartauqir/ammarta-web/issues/15) | P1 | L | [AW-006](https://github.com/Ammartauqir/ammarta-web/issues/5), [AW-011](https://github.com/Ammartauqir/ammarta-web/issues/10) |
| [AW-017 · Complete research and publications portfolio](https://github.com/Ammartauqir/ammarta-web/issues/17) | P1 | M | [AW-002](https://github.com/Ammartauqir/ammarta-web/issues/3), [AW-006](https://github.com/Ammartauqir/ammarta-web/issues/5), [AW-011](https://github.com/Ammartauqir/ammarta-web/issues/10) |
| [AW-018 · Expand the myStudyDreams applied-AI case study](https://github.com/Ammartauqir/ammarta-web/issues/20) | P1 | M | [AW-006](https://github.com/Ammartauqir/ammarta-web/issues/5), [AW-011](https://github.com/Ammartauqir/ammarta-web/issues/10) |
| [AW-019 · Curate public GitHub repositories and project links](https://github.com/Ammartauqir/ammarta-web/issues/19) | P1 | M | [AW-006](https://github.com/Ammartauqir/ammarta-web/issues/5) |
| [AW-020 · Add evidence-rich project gallery and media](https://github.com/Ammartauqir/ammarta-web/issues/18) | P1 | L | [AW-006](https://github.com/Ammartauqir/ammarta-web/issues/5), [AW-011](https://github.com/Ammartauqir/ammarta-web/issues/10), [AW-012](https://github.com/Ammartauqir/ammarta-web/issues/9) |

### Portfolio assistant, discoverability & quality

| Task / issue | Priority | Effort | Depends on |
|---|---|---|---|
| [AW-021 · Upgrade the local portfolio guide and bilingual search](https://github.com/Ammartauqir/ammarta-web/issues/22) | P1 | M | [AW-002](https://github.com/Ammartauqir/ammarta-web/issues/3), [AW-007](https://github.com/Ammartauqir/ammarta-web/issues/8), [AW-011](https://github.com/Ammartauqir/ammarta-web/issues/10) |
| [AW-022 · Audit and safely re-enable the external AI résumé chatbot](https://github.com/Ammartauqir/ammarta-web/issues/21) | P1 | L | [AW-002](https://github.com/Ammartauqir/ammarta-web/issues/3), [AW-006](https://github.com/Ammartauqir/ammarta-web/issues/5), [AW-021](https://github.com/Ammartauqir/ammarta-web/issues/22), [AW-027](https://github.com/Ammartauqir/ammarta-web/issues/28) |
| [AW-023 · Improve accessibility, responsive layout and print](https://github.com/Ammartauqir/ammarta-web/issues/23) | P1 | M | [AW-004](https://github.com/Ammartauqir/ammarta-web/issues/2), [AW-007](https://github.com/Ammartauqir/ammarta-web/issues/8), [AW-011](https://github.com/Ammartauqir/ammarta-web/issues/10) |
| [AW-024 · Implement search engine and social preview optimization](https://github.com/Ammartauqir/ammarta-web/issues/24) | P1 | M | [AW-007](https://github.com/Ammartauqir/ammarta-web/issues/8), [AW-011](https://github.com/Ammartauqir/ammarta-web/issues/10) |
| [AW-025 · Improve performance and asset loading](https://github.com/Ammartauqir/ammarta-web/issues/27) | P1 | M | [AW-020](https://github.com/Ammartauqir/ammarta-web/issues/18), [AW-023](https://github.com/Ammartauqir/ammarta-web/issues/23) |
| [AW-026 · Strengthen automated testing and preview release gates](https://github.com/Ammartauqir/ammarta-web/issues/26) | P1 | L | [AW-001](https://github.com/Ammartauqir/ammarta-web/issues/4), [AW-004](https://github.com/Ammartauqir/ammarta-web/issues/2), [AW-005](https://github.com/Ammartauqir/ammarta-web/issues/7), [AW-021](https://github.com/Ammartauqir/ammarta-web/issues/22) |
| [AW-027 · Review site/backend security and dependency maintenance](https://github.com/Ammartauqir/ammarta-web/issues/28) | P1 | M | [AW-006](https://github.com/Ammartauqir/ammarta-web/issues/5) |

### Longer-term enhancements & maintenance

| Task / issue | Priority | Effort | Depends on |
|---|---|---|---|
| [AW-028 · Build a technical writing and article workflow](https://github.com/Ammartauqir/ammarta-web/issues/25) | P2 | L | [AW-006](https://github.com/Ammartauqir/ammarta-web/issues/5), [AW-011](https://github.com/Ammartauqir/ammarta-web/issues/10), [AW-024](https://github.com/Ammartauqir/ammarta-web/issues/24) |
| [AW-029 · Create an optional privacy-minded engagement dashboard](https://github.com/Ammartauqir/ammarta-web/issues/29) | P2 | M | [AW-006](https://github.com/Ammartauqir/ammarta-web/issues/5), [AW-027](https://github.com/Ammartauqir/ammarta-web/issues/28) |
| [AW-030 · Improve the interactive observatory and educational demos](https://github.com/Ammartauqir/ammarta-web/issues/32) | P2 | L | [AW-011](https://github.com/Ammartauqir/ammarta-web/issues/10), [AW-023](https://github.com/Ammartauqir/ammarta-web/issues/23), [AW-025](https://github.com/Ammartauqir/ammarta-web/issues/27) |
| [AW-031 · Evaluate frontend architecture and cleanup](https://github.com/Ammartauqir/ammarta-web/issues/30) | P2 | L | [AW-025](https://github.com/Ammartauqir/ammarta-web/issues/27), [AW-026](https://github.com/Ammartauqir/ammarta-web/issues/26), [AW-027](https://github.com/Ammartauqir/ammarta-web/issues/28) |
| [AW-032 · Create a lightweight operations and content-maintenance routine](https://github.com/Ammartauqir/ammarta-web/issues/31) | P2 | M | [AW-001](https://github.com/Ammartauqir/ammarta-web/issues/4), [AW-026](https://github.com/Ammartauqir/ammarta-web/issues/26), [AW-027](https://github.com/Ammartauqir/ammarta-web/issues/28) |

## Application-readiness release gate

- Production deployment succeeds; home, deep links, mobile layout and CV downloads work on the canonical domain.
- Public profile, résumé, project facts and language versions agree. No confidential employer material, private résumé details or unapproved assets are published.
- A recruiter can find experience, a CV, one role-relevant case study and a contact method within 30–60 seconds.
- At least two strong case studies show problem, role, decisions, tests and available evidence; unsupported claims are explicitly qualified.
- Core contact workflow and privacy/security review completed; accessibility and basic performance checks pass.
- New/changed content has a clear owner review, source/evidence and validation record.

## Working conventions

1. Select the next open issue whose dependencies are satisfied; leave a brief progress note if taking it on.
2. Implement one scoped change per branch/PR where practical, reference the issue (e.g. `Closes #4` only when its acceptance criteria are fulfilled), run project checks, and review public content before merging.
3. Keep private CVs, applications, job tracking, credentials, personal contact data and employer materials out of this public repository.
4. Capture actual test results, screenshots or approved evidence, not invented metrics. Label synthetic examples and planned work accurately.
5. Close the issue after acceptance and deployment/evidence verification where applicable; update this index only when scope, priorities or dependencies change.

Related: [initial portfolio review checklist](PORTFOLIO_REVIEW.md), [local setup and deployment](README.md).
