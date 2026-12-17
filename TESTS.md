\# Automated Testing



\## Testing Framework



Vitest is used for automated unit testing.



\## Current Test Coverage



\### 1. Cost Engine — 11 Tests



The cost engine tests cover:



\- Baseline monthly cost calculation.

\- Model downgrade recommendations.

\- Frontier workload restrictions.

\- Prompt caching savings.

\- Avoiding double-counting across optimization levers.

\- Anthropic batch discounts with caching.

\- Handling providers without verified batch discounts.

\- Committed-capacity discount calculations.

\- Routing restrictions for code and frontier workloads.

\- Invalid workload input rejection.

\- Long-context pricing calculations.



\### 2. LLM Output Validation — 2 Tests



The intake validation tests cover:



\- Acceptance of valid structured workload output.

\- Rejection of malformed output, invalid task types, negative values, incorrect numeric types, and out-of-range percentages.



\### 3. Project Smoke Test — 1 Test



A basic test verifies that the testing environment is configured correctly.



\## Latest Test Results



\*\*Date:\*\* 17 December 2026



| Test File | Tests | Result |

|---|---:|---|

| engine.test.ts | 11 | Passed |

| intake-validation.test.ts | 2 | Passed |

| smoke.test.ts | 1 | Passed |

| \*\*Total\*\* | \*\*14\*\* | \*\*Passed\*\* |



\## Additional Quality Checks



| Check | Result |

|---|---|

| TypeScript (`npm run typecheck`) | Passed |

| ESLint (`npm run lint`) | Passed |

| Production build (`npm run build`) | Passed |



\## Remaining Testing Work



\- Add integration tests for the plain-English intake API.

\- Test provider/model selection and unknown model IDs.

\- Test results aggregation and top-three recommendations.

\- Test lead capture and backend persistence.

\- Test rate limiting and daily LLM spend limits.

\- Perform browser-based end-to-end testing.

\- Run Lighthouse audits on the deployed application.

