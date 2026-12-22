# Application portfolio: review before production

This update retains the existing React design and research section while prioritizing the software engineering, embedded and test automation profile. The public website uses generic descriptions rather than employer assets, customer names, specifications, internal metrics or source code.

## Review checklist

- [ ] Confirm employment titles and transition in late 2024 (month deliberately omitted), and the B.Sc. academic session. Review early employment and research dates.
- [ ] Confirm employer confidentiality requirements and approve each professional case study. Remove any details that are not suitable for public discussion.
- [ ] Confirm myStudyDreams public link and current project facts; provide public-safe photos, videos or independent examples for the case studies.
- [ ] Provide an independently shareable ESP32 demo or repository and a sensor replay example when ready; no prototype measurements or deployment results have been assumed.
- [ ] Replace the provisional website print profile with an approved **public-only** CV PDF in English and German if desired. Exclude private address, phone, signatures, referees and any internal information. Applications can continue to use tailored private PDFs.
- [ ] Review the LiDAR manuscript status and publication details. It is not listed as an accepted ICRA paper.
- [ ] Audit the separate external résumé chatbot and its knowledge files for current facts and private data before linking it again. The local browser-only guide remains available.
- [ ] Complete a full German version if desired; the About page now includes a short German profile.
- [ ] Verify desktop/mobile, keyboard operation, contact form, page links and print layout. Do not send live contact messages during automated tests.
- [ ] Review the PR test/build checks before merging. Deploy to production only after review.

For applications, use https://www.ammarta.com/ as the public home page, and deep links to the most relevant project once the update is deployed. Keep private role-specific CVs and letters in the CV repository.

## Verification performed for this revision

- Installed the locked frontend dependencies with `npm ci`.
- All 27 frontend tests passed and the production build compiled successfully.
- Local Chromium smoke tests loaded the home, experience, projects, developer-tools, myStudyDreams and research routes at 1440px and 390px, checked for horizontal overflow and browser exceptions, and exercised the local guide. The local browser test did not submit the real contact form.
- The build environment used Node 24; the existing deployment and pull-request workflow use the project's specified Node 22.
