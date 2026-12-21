TokenTrim — LLM Cost Optimizer

Understand your LLM spending. Find smarter model choices. Reduce unnecessary API costs without compromising output quality.

TokenTrim is an LLM cost optimization tool built for developers, AI engineers, and teams using large language model APIs. It helps users estimate their current LLM spending, compare alternative models, and identify practical cost-saving opportunities based on their workload requirements.

The application combines workload analysis, AI-assisted workload extraction, deterministic cost calculations, model recommendations, and shareable reports to make LLM cost optimization easier to understand and act on.

Links

Live Application: https://token-trim-pi.vercel.app/

GitHub Repository: https://github.com/Codingorsomething/credex-assignment

Demo Video: https://youtu.be/UdGM76hyMB0

Features

Multi-provider workload analysis: Enter workload characteristics, including task type, model usage, token volume, request frequency, and quality requirements.

AI-assisted workload intake: Describe an LLM workload in plain English and extract structured workload information. Review and edit extracted values before proceeding.

Manual workload entry: Enter workload details directly as an alternative to AI-assisted extraction.

Deterministic cost engine: Estimate current and alternative model costs using workload assumptions and model pricing information.

Model recommendations: Compare model alternatives based on estimated costs and task requirements.

Cost optimization strategies: Explore opportunities such as prompt caching, batch processing, model routing, and committed capacity where applicable.

Savings analysis: Understand potential monthly savings and identify whether optimization opportunities justify further action.

Shareable reports: Generate unique report URLs that can be revisited and shared.

Email delivery: Receive report links through email.

Lead capture: Request a conversation with Meterline when the analysis identifies significant potential savings.

Responsive interface: Use the application across desktop and mobile screen sizes.

Screenshots

Homepage



Workload Input



Cost Analysis



AI Workload Extraction



Low-Savings Result



Email Notification



Demo Video

Watch the application walkthrough:

View TokenTrim Demo on YouTube

The demonstration covers the main application workflow, workload submission, cost analysis, AI-assisted extraction, recommendations, and email/report functionality.

Tech Stack

Layer

Technologies

Frontend

Next.js 16, React 19, TypeScript

Styling

Tailwind CSS

Validation

Zod

AI workload extraction

Groq API

Database

Supabase PostgreSQL

Email

Resend

Rate limiting

Upstash Redis

Testing

Vitest

Code quality

ESLint, TypeScript

Deployment

Vercel

CI

GitHub Actions

Getting Started

Prerequisites

Node.js

npm

Git

Required service accounts and API credentials for the integrations you want to enable

1. Clone the repository

git clone https://github.com/Codingorsomething/credex-assignment.git
cd credex-assignment

2. Install dependencies

npm install

3. Configure environment variables

Create a .env.local file in the project root.

Add the following variables:

SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=

RESEND_API_KEY=
RESEND_FROM_EMAIL=

UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

LLM_API_KEY=
LLM_MODEL=
LLM_DAILY_BUDGET_USD=0

SITE_URL=http://localhost:3000

Fill in the values using your own service credentials. Never commit API keys, service-role keys, or other secrets to GitHub.

Environment variable notes:

SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY configure server-side database access.

RESEND_API_KEY and RESEND_FROM_EMAIL configure email delivery.

UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN configure rate limiting.

LLM_API_KEY and LLM_MODEL configure AI-assisted workload extraction.

LLM_DAILY_BUDGET_USD=0 enables the application's zero-spend guard for AI requests.

SITE_URL specifies the application's base URL.

Some integrations require valid credentials and corresponding backend configuration to function.

4. Run locally

npm run dev

Open http://localhost:3000 in your browser.

5. Run checks

npm run lint
npm run typecheck
npm test
npm run build

6. Deployment

The application is deployed using Vercel.

To deploy your own instance:

Import the GitHub repository into Vercel.

Configure the required environment variables in the Vercel project settings.

Connect the required backend and third-party services.

Deploy the application.

Verify the deployed application and its integrations.

Production deployment: https://token-trim-pi.vercel.app/

Engineering Decisions and Trade-offs

1. Deterministic cost calculations

Cost calculations are handled through a deterministic engine rather than relying on an LLM to generate numerical estimates. This improves consistency, testability, and predictability when comparing model costs.

2. AI-assisted intake with manual fallback

Plain-English workload extraction makes the application easier to use for people who may not know every technical parameter of their workload. Extracted values can be reviewed and edited, while manual entry remains available as a fallback.

3. Server-side database access

Supabase PostgreSQL is used for persistent report and lead storage. Privileged database credentials are accessed server-side rather than exposed to the browser.

4. Validated workload inputs

Zod is used to validate incoming data and maintain predictable inputs for the cost-analysis engine. This helps prevent invalid workload values from affecting calculations.

5. Shareable reports

Reports are generated with unique identifiers so users can revisit and share their analysis. Public report responses avoid exposing personal contact information.

Testing and Quality

The project includes automated tests for the cost engine, intake validation, and application smoke checks.

The test suite contains 18 tests across 3 test files, covering:

Cost calculation and model comparison.

Cost optimization scenarios.

Input validation.

AI intake validation.

Application smoke testing.

The project also uses ESLint and TypeScript checks to maintain code quality.

Lighthouse Results

The production application's mobile Lighthouse results:

Metric

Score

Target

Performance

96

85

Accessibility

90

90

Best Practices

100

90

All three assignment thresholds were met in the recorded Lighthouse assessment.

Current Limitations

Cost estimates depend on workload assumptions and the model pricing information used by the application.

Recommendations are estimates and should be evaluated against actual workload quality and performance requirements.

AI-assisted extraction depends on the availability and configuration of the external AI service.

Email delivery depends on the configured Resend account and sender verification.

Price-drop alert functionality is currently represented as an opt-in interest capture rather than an automated monitoring service.

Project Context

TokenTrim was developed as part of the CREDEX take-home assignment. The project explores LLM cost optimization through practical workload analysis, model selection, full-stack engineering, AI-assisted input handling, and product thinking.

The objective is to help developers and AI-building teams make more informed decisions about their LLM API spending while keeping workload quality and practical implementation considerations in mind.