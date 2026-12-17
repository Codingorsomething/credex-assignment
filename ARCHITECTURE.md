\# Architecture — TokenTrim



\## 1. Product Overview



TokenTrim is an LLM API cost optimization tool designed to help teams estimate their current LLM spending and identify opportunities to reduce costs without unnecessarily compromising output quality.



The application uses deterministic cost calculations and model metadata to compare workloads across supported LLM providers.



\## 2. Technology Stack



\- \*\*Frontend:\*\* Next.js 16, React 19, TypeScript

\- \*\*Styling:\*\* Tailwind CSS

\- \*\*Testing:\*\* Vitest

\- \*\*Linting:\*\* ESLint

\- \*\*Version Control:\*\* Git and GitHub

\- \*\*CI:\*\* GitHub Actions



\## 3. Current Project Structure



```text

src/

&#x20; data/

&#x20;   pricing.ts

&#x20; lib/

&#x20;   types.ts

&#x20;   workload.ts

&#x20;   engine.ts



tests/

&#x20; smoke.test.ts

&#x20; engine.test.ts



vitest.config.mjs

```



The project also contains documentation files, the Next.js application scaffold, and the GitHub Actions CI workflow.



\## 4. Pricing Data Layer



`src/data/pricing.ts` contains the model pricing catalog.



The catalog currently covers 16 models across six providers:



\- OpenAI

\- Anthropic

\- Google Gemini

\- Mistral

\- DeepSeek

\- Groq



Each model record stores its provider, model identifier, quality tier, input and output prices, available cached-input rates, batch discount information, and official pricing source.



Pricing metadata is maintained separately from the calculation logic.



\## 5. Workload Data Layer



`src/lib/workload.ts` defines the structure of a workload line.



Each workload contains:



\- Model identifier

\- Monthly request volume

\- Average input and output tokens

\- Task type

\- Quality requirement

\- Repeated-prefix share

\- Batch-eligible share



Task types currently include chat, classification, summarisation, code, RAG, and agentic workloads.



Quality requirements are represented as frontier, good enough, and cheapest.



\## 6. Cost Optimization Engine



`src/lib/engine.ts` implements deterministic cost calculations.



The engine currently evaluates the following optimization sequence:



1\. \*\*Model downgrade:\*\* Identify cheaper models that satisfy the configured quality-tier constraint.

2\. \*\*Routing:\*\* Route an eligible share of suitable tasks to smaller models. Frontier workloads and code/agentic workloads are excluded.

3\. \*\*Prompt caching:\*\* Estimate savings on repeated prefixes using an assumed 90% cache hit rate.

4\. \*\*Batch processing:\*\* Apply documented provider batch discounts where available, respecting whether batch discounts can stack with caching.

5\. \*\*Committed capacity:\*\* Apply an assumed 20% discount after the other optimization stages.



The engine calculates baseline and optimized monthly costs, estimated savings, and savings attributed to individual optimization levers.



\### Cost Calculation Principles



\- Calculations are deterministic; an LLM is not used to calculate costs.

\- Only models with verified quality tiers are considered for recommendations.

\- Provider discounts are applied only when supported by the pricing metadata.

\- Where caching and batch discounts cannot stack, the engine uses the better applicable cost rather than adding both discounts.

\- Haiku long-context pricing is handled separately when the input exceeds its documented threshold.



\## 7. Assumptions and Limitations



The current implementation uses explicit assumptions where workload-specific information is unavailable:



\- Cache hit rate: 90%.

\- Committed-capacity discount: 20%.

\- Routing shares vary by eligible task type.

\- Current baseline spending is calculated using list pricing.

\- Existing caching and batch usage are not included in the baseline because the workload input does not currently capture them.

\- DeepSeek calculations use conservative peak pricing.

\- Mistral calculations use global baseline pricing; regional surcharges are not currently included.



These assumptions should be made visible to users in the final product.



\## 8. Testing and Quality Checks



Vitest is used for automated testing.



The current test suite covers baseline cost calculations, model downgrades, routing restrictions, caching, batch discounts, committed capacity, discount interaction, invalid workload values, and long-context pricing.



The project also uses ESLint, TypeScript type checking, and a Next.js production build.



\## 9. Planned Components



The following components are not yet implemented:



\- Workload input interface

\- Plain-English workload intake and structured output validation

\- Model comparison and top-three recommendations

\- Results dashboard and savings visualizations

\- Lead capture and backend storage

\- Rate limiting and daily LLM spending controls

\- Shareable public reports and dynamic social metadata

\- Production deployment



These components will be added as development progresses.

