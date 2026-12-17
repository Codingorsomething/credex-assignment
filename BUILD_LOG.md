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





