# Architecture — TokenTrim

## 1. Product Overview

TokenTrim is a web-based LLM API cost optimization tool designed to help developers, engineering teams, and founders understand their existing LLM spending and identify opportunities to reduce costs without unnecessarily compromising output quality.

Users can enter multiple LLM workloads, specify their usage patterns, and analyse their estimated monthly costs. The application compares model alternatives and evaluates optimization opportunities such as model downgrading, routing, prompt caching, batch processing, and committed-capacity discounts.

The application uses deterministic calculations for cost analysis and recommendations. An LLM is used exclusively for converting plain-English workload descriptions into structured input data.

**Production URL:** https://token-trim-pi.vercel.app/

## 2. Technology Stack and Rationale

| Component | Technology | Reason for selection |
|---|---|---|
| Frontend framework | Next.js 16 | React-based framework supporting frontend pages and server-side API routes |
| UI library | React 19 | Component-based interface development |
| Programming language | TypeScript | Static typing and improved maintainability |
| Styling | Tailwind CSS | Flexible styling without using prebuilt dashboard templates |
| Validation | Zod 4 and custom TypeScript validation | Structured input validation |
| Testing | Vitest | Lightweight automated unit testing |
| Linting | ESLint | Code quality and consistency |
| AI provider | Groq | Initial free-tier provider for natural-language intake |
| Database (planned) | Supabase | Relational storage for leads and saved reports |
| Rate limiting (planned) | Upstash Redis | Request counting and rate limiting |
| Email (planned) | Resend | Transactional email delivery |
| Deployment | Vercel | Deployment and hosting for the Next.js application |
| Version control | Git and GitHub | Source control and collaboration |
| CI | GitHub Actions | Automated linting, type checking, and testing |

Next.js was selected to keep the frontend and server-side functionality within one TypeScript project. This avoids maintaining separate frontend and backend applications for the initial MVP.

## 3. System Architecture Diagram

The following diagram shows the intended end-to-end architecture. Components marked as planned are not yet fully implemented.

```mermaid
flowchart TD
    A[User visits TokenTrim] --> B[Next.js Frontend]
    B --> C[Workload Input Form]
    B --> D[Plain-English Intake]
    D --> E[Next.js Intake API]
    E --> F[Groq LLM]
    F --> G[Structured JSON Response]
    G --> H[Server-side Validation]
    H --> I[User Review and Editing]
    C --> I
    I --> J[Deterministic Cost Engine]
    J --> K[Model Recommendations]
    J --> L[Optimization Breakdown]
    K --> M[Results Dashboard]
    L --> M
    M --> N[Shareable Report - Planned]
    M --> O[Lead Capture - Planned]
    O --> P[Supabase - Planned]
    O --> Q[Resend - Planned]
    E --> R[Upstash Rate Limiting - Planned]
```

## 4. Data Flow: Plain-English Input to Final Report

### Step 1: Workload input

Users enter their existing LLM workloads through the workload form.

Each workload line contains:

- Current model identifier.
- Monthly request volume.
- Average input and output tokens per request.
- Task type.
- Quality requirement.
- Repeated-prefix share.
- Batchable request share.

Multiple workload lines can be added, edited, and removed. Form state is persisted in browser localStorage.

### Step 2: Natural-language intake

The planned AI intake feature accepts a plain-English description of the user's workloads.

The initial server-side API implementation uses Groq's OpenAI-compatible chat completions endpoint with structured JSON Schema output.

The model receives the available model catalogue so it can select only supported model identifiers.

### Step 3: Validation and review

The extracted response is parsed and passed through application-side validation.

Validation checks:

- Required fields.
- Numeric types and non-negative values.
- Valid task and quality categories.
- Cache and batch shares between zero and one.
- Model identifiers against the supported pricing catalogue.

The application generates its own workload IDs.

Inferred values are intended to be shown to users for review and editing before cost calculations begin.

The AI intake and review workflow is still under development.

### Step 4: Deterministic cost analysis

Validated workload lines are passed to `src/lib/engine.ts`.

The engine calculates baseline costs and evaluates optimization opportunities using deterministic TypeScript logic.

The LLM is not involved in cost calculations or model recommendations.

### Step 5: Results presentation

The results dashboard presents:

- Current monthly spending.
- Optimized monthly spending.
- Estimated annual savings.
- Savings percentage.
- Savings attributed to optimization levers.
- Per-workload recommendations.
- Top-three alternative model comparisons.

Users can explicitly trigger analysis again after editing their workloads.

### Step 6: Lead capture and sharing

Lead capture, backend storage, transactional email, and public shareable reports are planned components.

The intended design collects email information only after users have viewed their results. Public reports must exclude personal information such as email and company name.

## 5. Cost Optimization Engine

The cost engine is implemented in `src/lib/engine.ts`.

It uses a model pricing catalogue maintained in `src/data/pricing.ts`, currently covering 16 models across six providers:

- OpenAI
- Anthropic
- Google Gemini
- Mistral
- DeepSeek
- Groq

The optimization sequence is:

1. **Model downgrade:** Identify cheaper models satisfying the required quality tier.
2. **Routing:** Route eligible simpler requests to smaller models using task-dependent assumptions.
3. **Prompt caching:** Estimate savings from repeated prefixes using an assumed 90% cache hit rate.
4. **Batch processing:** Apply available provider-specific batch discounts, respecting discount-stacking rules.
5. **Committed capacity:** Apply an assumed flat 20% discount to the remaining eligible spend.

The engine accounts for interactions between optimization levers to avoid double-counting savings.

### Cost calculation principles

- Current spending uses the pricing catalogue's list prices.
- Only models with verified quality tiers are considered for recommendations.
- Provider discounts are applied only where supported by pricing metadata.
- Where caching and batch discounts cannot stack, the engine uses the more beneficial applicable option rather than adding both discounts.
- Long-context pricing is handled separately when applicable.
- Pricing sources and model-tier evidence are documented in `PRICING_SOURCES.md` and `MODEL_TIERS.md`.

## 6. LLM Cost and Latency Controls

The LLM is restricted to natural-language workload extraction.

The initial implementation includes the following controls:

- Server-side API key access through environment variables.
- A maximum input length of 2,000 characters.
- A 10-second request timeout.
- A fixed configured model rather than user-selected models.
- Structured JSON Schema output.
- Application-side validation of returned data.
- Manual workload entry as the intended fallback when AI intake fails.

The project targets zero paid LLM usage during development. The configured daily budget is zero, but this environment setting alone does not enforce a provider-side spending limit.

Upstash Redis rate limiting and a reliable hard daily usage safeguard still need to be configured, tested, and integrated before public AI intake is enabled.

## 7. Data Persistence and Security

The workload form currently uses browser localStorage to persist user inputs across reloads.

The application keeps the LLM API key in server-side environment variables rather than exposing it in the browser.

The following backend components are planned:

- Supabase for storing leads and saved reports.
- Upstash Redis for rate limiting.
- Resend for transactional emails.
- Public report endpoints that exclude private lead information.

No login is required for the intended user journey.

## 8. Scaling to 10,000 Reports per Day

The current implementation is an initial MVP and is not yet designed or load-tested for 10,000 reports per day.

To support that scale, the following changes would be considered:

1. **Stateless application layer:** Deploy multiple Next.js application instances behind a managed platform or load balancer.
2. **Database scaling:** Use managed PostgreSQL through Supabase, with appropriate indexes, connection pooling, and query optimization.
3. **Caching:** Cache reusable pricing catalogue data and avoid recalculating unchanged workloads.
4. **Rate limiting:** Use centralized Redis-based per-IP limits and global usage controls rather than in-memory counters.
5. **Asynchronous processing:** Move longer-running report generation and email delivery into background jobs.
6. **LLM efficiency:** Keep extraction prompts short, enforce strict input and output limits, and monitor latency and provider usage.
7. **Observability:** Track API response times, validation failures, request volume, provider errors, and report-generation success rates.
8. **Reliability:** Add retries where safe, timeouts, graceful fallbacks, and monitoring for external service failures.

The system would also require load testing and capacity planning before claiming support for this traffic level.

## 9. Current Implementation Status

| Component | Status |
|---|---|
| Next.js frontend | Implemented |
| Workload form | Implemented |
| Six-provider model catalogue | Implemented |
| Browser persistence | Implemented |
| Deterministic cost engine | Implemented |
| Results dashboard | Implemented |
| Model recommendations | Implemented |
| Vercel deployment | Implemented |
| Initial Groq intake API draft | In progress |
| Structured output validation | Implemented at validation-function level |
| Editable AI review interface | Pending |
| Upstash rate limiting | Drafted, not yet verified |
| Hard daily LLM usage safeguard | Pending |
| Supabase lead storage | Pending |
| Resend email delivery | Pending |
| Shareable reports | Pending |
| Dynamic Open Graph images | Pending |

