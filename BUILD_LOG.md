\## Day 1 — 2026-12-15



\*\*Hours worked:\*\* 4



\*\*Shipped today:\*\* Set up Git and GitHub, created the public repository, and added all 13 required documentation files. Scaffolded the Next.js application using TypeScript and Tailwind CSS. Configured ESLint, Zod, and Vitest, created the initial smoke test, and set up GitHub Actions for linting, type-checking, and automated tests. Fixed CI configuration and TypeScript errors and achieved a successful green CI run. Completed the initial project structure and pushed the work to GitHub.



\*\*Learned:\*\* `create-next-app` cannot scaffold directly into a non-empty directory containing conflicting files, so I generated the application in a temporary directory and merged the required files into my repository. npm package names cannot contain uppercase letters. I also learned the importance of keeping local development checks consistent with CI: GitHub Actions caught a missing ESLint configuration and an undefined `LayoutProps` type that needed fixing. Assumptions: going with Next.js + TypeScript + Tailwind and Vitest; working name TokenTrim; Gemini for plain-English intake with Zod validation and a manual fallback; all cost math stays deterministic; $1.50/day LLM budget target under the $5/day hard cap.



\*\*Stuck on:\*\* The initial GitHub Actions run failed because the ESLint configuration was missing. After fixing that, TypeScript reported an undefined `LayoutProps` type in the root layout. I inspected the CI logs, corrected both issues, tested locally, and confirmed that the latest GitHub Actions run passed.



\*\*Tomorrow:\*\* Research official pricing for the six required model providers and their model tiers. Design the pricing data structure, define the deterministic cost-engine calculation order, and begin implementing and testing the first cost calculations. Start validating the product assumptions through conversations with developers who pay for LLM APIs.Send outreach messages to 8 to 10 developers who pay for LLM APIs and schedule the first conversations.



## Day 2 — 2026-12-16

**Hours worked:** 3

**Shipped today:**
- Conducted customer discovery outreach by contacting approximately 8–10 potential users.
- Collected three genuine customer conversations and documented their feedback in `CUSTOMER_CONVERSATIONS.md`.
- Identified API pricing as a potential barrier to adoption, with users choosing subscriptions or free tiers instead of paid API access.
- Connected customer feedback to TokenTrim's value proposition: helping users understand API costs, compare models, and decide whether paid API usage is worthwhile.
- Researched LLM provider pricing and updated `PRICING_SOURCES.md`.

**Learned:**
- API pricing can discourage potential users from adopting paid APIs, even when they are interested in building AI-powered applications.
- Some users prefer subscriptions because they find API usage expensive or unpredictable.
- Users value transparent cost estimates, model comparisons, and explanations of quality trade-offs.
- Trust and user control are important when recommending cheaper models.

**Stuck on:**
- Finding people who actively pay for LLM API usage for the required customer interviews. The conversations collected so far are useful supplementary research but do not yet satisfy the assignment's paid-API-user interview requirement.

**Tomorrow:**
- Continue researching and verifying official model pricing.
- Work on `MODEL_TIERS.md` and document model quality tiers with supporting evidence.
- Begin implementing the deterministic cost calculation engine.
- Continue looking for qualifying API-paying interview participants.

**Assumptions:**
- The customer conversations collected so far are early qualitative signals and may not represent the wider target market.
- Users choosing subscriptions or free API tiers instead of paid API access may indicate that API pricing is a barrier to adoption.
- Developers and small teams may benefit from understanding potential API costs before committing to paid usage.
- Transparent pricing comparisons, estimated savings, and model-quality trade-offs could help users make more confident decisions.
- Further interviews with people or organisations that actively pay for LLM APIs are needed to validate these assumptions.




## Day 3 — 2026-12-17

**Hours worked:** 5

**Shipped today:**
- Researched and documented model pricing and quality tiers across six LLM providers.
- Created a structured pricing catalog containing 16 models across OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek and Groq.
- Implemented the deterministic cost optimization engine in `src/lib/engine.ts`.
- Added workload types and structures in `src/lib/workload.ts`.
- Implemented model downgrade, task-based routing, prompt caching, batch discounts and committed-capacity savings.
- Added long-context pricing support.
- Implemented structured LLM workload-output validation in `src/lib/intake-validation.ts`.
- Created 11 cost-engine tests and 2 LLM output-validation tests.
- Updated `ARCHITECTURE.md` and `TESTS.md`.
- Successfully passed all 14 automated tests, TypeScript checks, ESLint and the Next.js production build.
- Committed and pushed the implementation to GitHub in commit `b1bc48c`.

**Learned:**
- How to build a deterministic cost optimization engine using structured model pricing metadata.
- How caching and batch discounts interact and how to avoid double-counting savings.
- How to validate untrusted LLM-generated structured data before using it in application logic.
- Why model quality tiers and pricing assumptions need to be documented transparently.

**Stuck on:**
- The workload input interface and plain-English intake API are not yet implemented.
- Model comparison, top-three recommendations, results visualization and backend lead capture remain outstanding.
- Qualifying interviews with people who actively pay for LLM APIs are still needed.

**Tomorrow:**
- Implement model comparison and top-three recommendations.
- Begin developing the workload input interface.
- Start integrating the plain-English workload intake flow.
- Continue qualifying customer discovery interviews.

**Assumptions:**
- A 90% cache hit rate is used as an optimization assumption.
- Committed capacity is modelled using a 20% discount.
- Routing shares vary according to task type.
- Baseline spending uses list pricing because existing caching and batch usage are not captured in the workload input.
- Only models with verified quality tiers are considered for recommendations.


## Day 4 — 2026-12-18
**Hours worked:** 6

**Shipped today:**
- Built the TokenTrim landing page with product branding, introductory copy, and a call-to-action.
- Implemented the workload input form supporting six providers: OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq.
- Added model selection, request volume, input/output tokens, task type, quality requirements, cached-prefix share, and batchable share.
- Implemented adding, removing, and editing workload lines.
- Added localStorage persistence to preserve workload inputs across page reloads.
- Built the results dashboard displaying current monthly spend, optimized monthly spend, annual savings, and savings percentage.
- Implemented optimization lever breakdowns, per-workload recommendations, and top-three alternative model comparisons.
- Added explicit Analyze/Re-analyze functionality and stale-result detection when workload inputs change.
- Deployed the frontend to Vercel and verified the production application at https://token-trim-pi.vercel.app/.
- Prepared the AI intake backend: selected Groq, configured local environment variables, created the intake API route, and drafted structured JSON extraction with model catalogue restrictions, validation, inferred-field metadata, input limits, and timeout handling.
- Extended workload validation to reject unsupported model IDs and added a corresponding test.
- Drafted initial Upstash Redis rate-limiting logic.

**Learned:**
- Why workload analysis should be explicitly triggered rather than silently recalculated whenever inputs change.
- How to preserve client-side form state across page reloads using localStorage.
- How structured LLM output and server-side validation can make natural-language intake more reliable.
- Why API credentials must remain server-side and why rate limiting and spend controls are essential for AI endpoints.

**Stuck on:**
- Encountered a Next.js 16 build configuration conflict because the route-level `runtime` declaration is incompatible with the project's `cacheComponents` setting. The API route needs a configuration fix.
- Upstash Redis is not configured yet, so the intake endpoint's rate limiting has not been verified.
- AI intake has not yet been tested end to end.

**Tomorrow:**
- Resolve the Next.js build issue and verify the intake API.
- Configure Upstash Redis and implement reliable request limits and zero-spend safeguards.
- Build the natural-language intake interface with editable extracted workloads and inferred-field indicators.
- Test AI response validation, timeout handling, and manual-entry fallback.
- Update the remaining project documentation and continue toward the complete MVP.

**Assumptions:**
- Workload token counts represent average input and output tokens per request.
- Model pricing is based on the pricing catalogue maintained in the project and the official sources recorded in `PRICING_SOURCES.md`.
- Model quality tiers are treated as estimates based on available provider documentation and benchmarks, not guarantees of equivalent output quality.
- The initial workload form uses localStorage for persistence without requiring user registration.
- Natural-language intake is intended to extract workload information only. Cost calculations and optimization recommendations remain deterministic.
- Missing workload details may be inferred by the AI, but inferred values must be clearly identified and reviewed by the user before analysis.
- Groq is selected as the initial AI intake provider to pursue a zero-spend implementation using its free tier. If free usage is unavailable or exhausted, users should retain access to manual workload entry.
- AI intake requests will be restricted through input-length limits, rate limiting, and a daily usage safeguard. Paid API usage will not be enabled.
- The initial deployment uses Vercel, with backend services added incrementally as the remaining MVP features are implemented.


## Day 5 — 2026-12-19

**Hours worked:** 5

**Shipped today:**
- Resolved the Next.js 16 build configuration issue by removing incompatible route configuration exports and verified a successful production build.
- Audited the Groq-powered `/api/intake` endpoint, including its model configuration, structured JSON schema, extraction prompt, token limits, reasoning effort, and validation logic.
- Created and configured an Upstash Redis database (`tokentrim-intake`) and added its REST credentials to local environment variables and Vercel.
- Successfully verified the Upstash connection using a Redis PING request.
- Implemented application-level rate limiting with a maximum of 5 requests per IP per hour and 100 requests globally per day.
- Configured Groq requests with low reasoning effort and a 1,500-token completion limit.
- Tested the intake API with normal, empty, and oversized descriptions, verifying successful extraction and appropriate validation errors.
- Implemented the AI-powered natural-language intake interface within the existing workload form, including a description textbox, character counter, extraction button, loading state, and error handling.
- Built an editable AI extraction review interface with inferred-field indicators and explanations for automatically assumed values.
- Implemented an explicit confirmation step to transfer reviewed AI-extracted workloads into the existing manual workload form.
- Successfully tested end-to-end extraction using a natural-language description containing a support chatbot and nightly ticket-classification workload. The AI correctly extracted two separate workload lines.
- Verified that confirming the extracted workloads populated the existing manual form and triggered the deterministic cost engine to recalculate the results.
- Observed modeled monthly savings of $1,635.12 and annual savings of $19,621.44 for the test scenario, representing an estimated 75.7% cost reduction.
- Improved form readability by applying consistent dark text styling to input fields.
- Verified that the original manual workload functionality remained intact by adding and editing additional workload entries.
- Tested rate-limit fallback behaviour and confirmed that manual workload creation and editing remained available when AI intake was rate-limited.
- Fixed TypeScript and ESLint issues introduced during implementation.
- Successfully passed TypeScript type-checking, ESLint, and the Next.js production build.
- Ran the existing Vitest suite successfully: all 18 tests passed across three test files (1 smoke test, 3 intake-validation tests, and 14 cost-engine tests).

**Learned:**
- How to integrate a hosted LLM into a Next.js application while keeping API credentials server-side.
- How to use Upstash Redis for persistent, application-level request limiting.
- Why structured LLM output requires strict validation before entering application state.
- Why inferred workload values should be explicitly identified and reviewed by users before cost calculations.
- How to integrate AI-assisted input without replacing the existing manual workflow or deterministic cost engine.
- Why application-level rate limits and external provider quotas must be managed separately to control usage and prevent unexpected costs.

**Stuck on:**
- The configured AI intake rate limit was reached during repeated development testing, preventing additional live extraction requests.
- Additional live AI testing was paused to conserve provider quota and avoid unnecessary API usage.

**Tomorrow:**
- Complete automated coverage for AI intake validation, failure handling, and rate-limit behaviour.
- Verify graceful fallback for failed, timed-out, and invalid AI responses.
- Finalize the required engineering and product documentation.
- Complete the README with screenshots, demo video, quick-start instructions, environment variables, design decisions, and deployment details.
- Run the final quality checks, commit and push the completed implementation, verify GitHub Actions, and confirm the latest Vercel deployment.

**Assumptions:**
- AI intake is responsible only for extracting structured workload information. All cost calculations and optimization recommendations remain deterministic.
- Missing workload details may be inferred conservatively, but inferred values must be identified and reviewed by users before confirmation.
- Application-level limits are set to 5 requests per IP per hour and 100 requests globally per day. These do not override external Groq or Upstash quotas.
- Manual workload entry remains available when AI intake is unavailable or rate-limited.
- A 2,000-character input limit and a 1,500-token completion limit are used to control request size and usage.
- Mocked responses are preferred for repeated interface and automated testing to minimize unnecessary live API calls.
- Savings displayed for test workloads are estimates based on extracted assumptions and published pricing, not guaranteed real-world savings.



## Day 6 — 2026-12-20
**Hours worked:** 0

**Shipped today:** No CREDEX development work was completed today because I had to prioritise the submission of another project with a conflicting deadline.

**Learned:** Managing overlapping project deadlines requires prioritisation and realistic time allocation.

**Stuck on:** No technical issues were encountered today, as no CREDEX development work was undertaken.

**Tomorrow:** Resume the final CREDEX documentation, verification, and submission preparation.

## Day 7 — 2026-12-21
**Hours worked:** 8

**Shipped today:**

- **AI API integration and production configuration:**
  - Configured the Groq API integration for AI-assisted plain-English workload extraction.
  - Configured the production environment variables in Vercel, including `LLM_API_KEY`, `LLM_MODEL`, and `LLM_DAILY_BUDGET_USD`.
  - Investigated production configuration errors, including the missing AI configuration and zero-spend guard errors.
  - Identified that the application's zero-spend guard required `LLM_DAILY_BUDGET_USD=0` and updated the production environment configuration accordingly.
  - Triggered a new production deployment after updating the environment variables.

- **Frontend improvements:**
  - Identified and fixed dropdown text-contrast issues in the workload form.
  - Updated all four dropdown fields so that selected values and dropdown options remained readable.
  - Verified the changes locally and confirmed that the dropdowns displayed correctly in the application.
  - Committed the fixes using Conventional Commit messages.

- **Testing and build verification:**
  - Ran the production build using `npm run build` and verified successful compilation.
  - Ran ESLint checks and TypeScript type checks.
  - Executed the automated test suite, confirming that all 18 tests across three test files passed.
  - Verified the cost engine, workload intake validation, and application smoke tests.
  - Checked the production application's mobile Lighthouse results: Performance 96, Accessibility 90, and Best Practices 100.

- **Backend and application functionality:**
  - Finalised the integration of Supabase PostgreSQL for persistent report and lead storage.
  - Implemented and verified shareable report generation using unique report URLs.
  - Integrated email delivery using Resend for sending report links.
  - Configured Upstash Redis-based rate limiting for lead and API protection.
  - Completed the application's lead-capture workflow and the corresponding user-facing interactions.
  - Verified the production application and its deployed functionality.

- **Documentation and submission preparation:**
  - Completed the README with the project overview, features, technology stack, setup instructions, environment variables, deployment steps, engineering decisions, and testing information.
  - Captured six screenshots: homepage, workload form, cost analysis, AI extraction, low-savings result, and email notification.
  - Added all six screenshots to the repository and corrected their Markdown references in the README.
  - Added the unlisted YouTube demonstration video link.
  - Reviewed the Git working tree and restored an unrelated generated change in `next-env.d.ts`.
  - Committed and pushed the final documentation and screenshot updates to GitHub.
  - Verified that the latest GitHub Actions workflow completed successfully with green checks.
  - Confirmed that the production application remained deployed at https://token-trim-pi.vercel.app/.

**Learned:** Production integrations require careful environment-variable configuration and verification beyond successful local development. I learned to distinguish between application-level errors and deployment configuration issues, maintain a zero-spend safeguard for external AI requests, and verify frontend readability across form controls. I also learned the importance of automated testing, production build checks, Lighthouse performance measurements, clean Git commits, and complete documentation when preparing a project for evaluation.

**Stuck on:** Production AI intake initially displayed configuration errors because the required environment variables were not configured. After adding the variables, the zero-spend guard also required an exact environment-variable value, which was identified and corrected. The workload form had dropdown text-contrast issues that made selected values difficult to read; these were resolved through CSS updates. The README initially contained incorrect screenshot references and formatting, which were corrected before the final push. An unrelated generated Next.js type-file change was also restored to keep the final commit clean.

**Tomorrow:** Not applicable. The project development, production deployment, testing, documentation, and final repository updates have been completed.