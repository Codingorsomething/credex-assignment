# Automated Testing

## Testing Framework

Vitest is used for automated unit testing.

## Current Test Coverage

### 1. Cost Engine — 14 Tests

The cost engine tests cover:

- Baseline monthly cost calculation.
- Model downgrade recommendations.
- Quality-tier restrictions and frontier workload handling.
- Prompt caching savings.
- Avoiding double-counting across optimization levers.
- Batch pricing and provider-specific discount handling.
- Anthropic batch discounts with caching.
- Committed-capacity discount calculations.
- Routing restrictions for code and frontier workloads.
- Invalid workload input rejection.
- Long-context pricing calculations.
- Model recommendation and cost-analysis behaviour.

### 2. LLM Output Validation — 3 Tests

The intake validation tests cover:

- Acceptance of valid structured workload output.
- Rejection of malformed output, invalid task types, negative values, incorrect numeric types, and out-of-range percentages.
- Rejection of unknown or unsupported model IDs that do not exist in the pricing catalogue.

### 3. Project Smoke Test — 1 Test

A basic test verifies that the testing environment is configured correctly.

## Latest Test Results

**Date:** 18 December 2026

| Test File | Tests | Result |
|---|---:|---|
| `engine.test.ts` | 14 | Passed |
| `intake-validation.test.ts` | 3 | Passed |
| `smoke.test.ts` | 1 | Passed |
| **Total** | **18** | **All Passed** |

## Additional Quality Checks

| Check | Result |
|---|---|
| TypeScript (`npm run typecheck`) | Passed |
| ESLint (`npm run lint`) | Passed |
| Existing test suite (`npm test`) | 18/18 passed |
| Frontend production build | Passed at Day 4 deployment checkpoint |
| Latest production build with intake API | Pending configuration fix |

## Remaining Testing Work

- Add integration tests for the plain-English intake API.
- Test successful AI extraction and structured response validation.
- Test API failure, timeout, and invalid-response handling.
- Test provider/model selection and unknown model IDs through the interface.
- Test results aggregation and top-three recommendations.
- Test lead capture and backend persistence.
- Test rate limiting and daily LLM usage safeguards.
- Perform browser-based end-to-end testing.
- Run Lighthouse audits on the deployed application.
