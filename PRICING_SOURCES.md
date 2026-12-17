\# Pricing Sources



\*\*Project:\*\* TokenTrim

\*\*Last verified:\*\* 2026-12-17

\*\*Currency:\*\* USD

\*\*Pricing unit:\*\* USD per 1 million tokens unless otherwise stated.



\## 1. Purpose



This document records the official pricing sources used by TokenTrim's deterministic LLM cost calculation engine.



All model prices must be traceable to provider-published documentation. Third-party pricing aggregators may be used for discovery or cross-checking, but must not be treated as authoritative pricing sources.



Prices can change over time. TokenTrim will retain pricing effective dates so that calculations can be associated with the price version used.



\## 2. Official Provider Sources



| Provider | Official pricing source | Additional documentation |

|---|---|---|

| OpenAI | https://developers.openai.com/api/docs/pricing | Prompt caching and Batch API documentation |

| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing | Prompt caching and Message Batches documentation |

| Google Gemini | https://ai.google.dev/gemini-api/docs/pricing | Context caching and Batch API documentation |

| Mistral | https://docs.mistral.ai/inference/pricing | Model-specific inference documentation |

| DeepSeek | https://api-docs.deepseek.com/quick\_start/pricing | Cache-hit and off-peak pricing documentation |

| Groq | https://groq.com/pricing | https://console.groq.com/docs/models, https://console.groq.com/docs/batch, https://console.groq.com/docs/prompt-caching |



\## 3. Verification Record



| Provider | Verification date | Status | Notes |

|---|---|---|---|

| OpenAI | 2026-12-16 | Verified | Input, output, cached input and cache-write rates must be represented separately. |

| Anthropic | 2026-12-16 | Verified | Prompt caching has different write rates depending on cache duration. Haiku pricing varies by prompt length. |

| Google Gemini | 2026-12-16 | Needs final review | Model availability, promotional pricing and future effective dates must be checked carefully. |

| Mistral | 2026-12-17 | Verified | Uses global baseline inference pricing. Regional surcharges are not included in the current cost model. Cached input pricing is available for selected models. |

| DeepSeek | 2026-12-17 | Verified | Peak and off-peak pricing differ. The current cost model uses conservative peak rates; off-peak discounts are not included. || Groq | 2026-12-16 | Verified | GPT-OSS models are used for the hosted open-weight provider requirement. Batch and caching discounts must not be stacked unless explicitly supported. |



\## 4. Pricing Data Rules



1\. Store all token prices in USD per 1 million tokens.

2\. Keep input and output prices separate.

3\. Store cached-input pricing separately from standard input pricing.

4\. Store cache-write and cache-storage costs where applicable.

5\. Represent batch discounts as provider-specific rules.

6\. Do not assume caching and batch discounts can be combined.

7\. Record effective dates for prices that change over time.

8\. Do not assume that a model's price or availability remains constant.

9\. Do not treat an unavailable price as zero.

10\. Use official provider documentation as the source of truth.



\## 5. Historical Pricing and Reproducibility



Each pricing entry should include:



\- Provider and exact model identifier

\- Standard input and output prices

\- Applicable caching and batch prices

\- Effective-from date

\- Effective-until date, if applicable

\- Source URL

\- Last verification date



Each generated cost report should retain the pricing version used in its calculation. This makes previously generated reports reproducible even when providers change their prices.



\## 6. Known Limitations



\- Some providers expose different prices based on prompt length, cache duration, endpoint, region or processing mode.

\- Some providers do not offer equivalent caching or batch features.

\- Promotional pricing may have an expiry date.

\- Model availability and pricing can change independently.

\- Token counts may vary across model tokenizers, even for the same input text.

\- Mistral regional pricing may include a surcharge. The current model uses global baseline rates and does not calculate regional surcharges.

\- DeepSeek offers different peak and off-peak rates. The current model uses peak rates to avoid underestimating costs.



TokenTrim's first version will use documented provider prices and explicitly disclose assumptions where exact workload equivalence cannot be guaranteed.



\## 7. Source Verification Policy



Pricing information must be rechecked before release and whenever a provider announces a pricing or model-lineup change.



A third-party source may identify a possible discrepancy, but the official provider documentation takes precedence. Any unresolved discrepancy must be documented rather than silently guessed.

