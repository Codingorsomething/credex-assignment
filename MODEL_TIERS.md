# Model Tiers



Quality tiers for every model considered by the TokenTrim recommendation engine, organised by task type. Each model placement is supported by a public benchmark or provider documentation. Where independent benchmark evidence is unavailable, the placement is explicitly marked as provisional and the judgment is explained.



**Last reviewed:** 2026-12-17

**Pricing reference:** `PRICING_SOURCES.md`

**Currency:** USD



## 1. Method



- **Primary benchmark:** Artificial Analysis Intelligence Index v5 (AA v5), an independent composite evaluating model capabilities across knowledge work, coding, science, reasoning, and other real-world tasks.

- **Index methodology:** https://artificialanalysis.ai/articles/artificial-analysis-intelligence-index-v5

- AA v5 uses nine evaluations across knowledge work, coding, science, reasoning, and related capabilities. Approximately 60% of the index uses private test sets or held-out answers.

- Scores are recorded at the highest published reasoning effort where available. The reasoning configuration is included when known. Production workloads may use lower reasoning effort and achieve different results.

- Scores from older index versions, including v4.x, are not directly comparable with v5.

- A benchmark score is a comparative signal, not a guarantee of performance on a particular task.

- Provider documentation is used to establish model capabilities and intended workloads when independent benchmark evidence is unavailable.



## 2. Tier Definitions



The following ranges cover the full score scale without gaps.



| Tier | Name | AA v5 score | Interpretation |

|---|---|---:|---|

| T1 | Frontier | 58 and above | Strong candidates for demanding reasoning, complex coding, and high-stakes workloads. |

| T2 | Strong | 50–57 | Candidates for most general-purpose production workloads. |

| T3 | Efficient | 30–49 | Candidates for well-defined workloads where cost efficiency matters. |

| T4 | Lightweight | Below 30 | Candidates for simple, constrained, high-volume workloads. |



**Important:** These thresholds are TokenTrim's product classification, not official Artificial Analysis categories. A model's tier does not establish that it is suitable for every task.



Where a model has no comparable AA v5 score, its placement is provisional and based on provider documentation or engineering judgment.



## 3. Model Placements



The table distinguishes between benchmark-supported placements and provisional placements. Model IDs are the provider API identifiers, not display names.



| Provider / model | Engine ID | Tier | AA v5 evidence |
|---|---|---|---|
| Claude Fable 5.2 | `claude-fable-5-2` | T1 | 65 — Max |
| GPT-6.3 Astra | `gpt-6.3-astra` | T1 | 64 — Max |
| Gemini 4 Neon | `gemini-4-neon` | T1 | 62 — Xhigh |
| Gemini 4 Carbon | `gemini-4-carbon` | T1 | 60 — High |
| GPT-6.2 Sol | `gpt-6.2-sol` | T2 | 57 — Max |
| Claude Sonnet 5.5 | `claude-sonnet-5-5` | T2 | 55 — Max |
| Gemini 4 Hydrogen | `gemini-4-hydrogen` | T2 | 54 — Xhigh |
| DeepSeek V4.1 Flash 1214 | `deepseek-flash` | T3 | 41 — Max |
| Claude Haiku 5.5 | `claude-haiku-5-5` | T3 | 37 — Max |
| GPT-6 Luna | `gpt-6-luna` | T4 | 28 — Max |
| Mistral Large 4 | `mistral-large-4-0` | T4 | 26 — High |
| DeepSeek V4 Pro 0813 | `deepseek-v4-pro` | T4 | 23 — Max |
| Mistral Small 4 | `mistral-small-4-0-26-03` | T4 | 4 — AA v5 |
| GPT-OSS 120B on Groq | `openai/gpt-oss-120b` | T4 | 4 — AA v5 |
| Ministral 3 14B | `ministral-3-14b-25-12` | T4 provisional | No verified individual AA v5 score |
| GPT-OSS 20B on Groq | `openai/gpt-oss-20b` | T4 provisional | No verified individual AA v5 score |

### 3.1 Benchmark Sources



**OpenAI**



- GPT-6.3 Astra: https://artificialanalysis.ai/articles/gpt-6-3-astra-new-number-two-intelligence

- GPT-6.2 Sol: https://artificialanalysis.ai/models/releases/gpt-6-2-sol

- GPT-6 Luna: https://artificialanalysis.ai/models/gpt-6-luna

- Official model documentation and API identifiers: https://developers.openai.com/api/docs/models



**Anthropic**



- Claude Fable 5.2 and GPT-6.3 Astra comparison: https://artificialanalysis.ai/articles/gpt-6-3-astra-new-number-two-intelligence

- Claude Sonnet 5.5 and Haiku 5.5 comparison: https://artificialanalysis.ai/models/releases/comparisons/claude-haiku-5-5-vs-claude-sonnet-5-5

- Individual Haiku 5.5 benchmark: https://artificialanalysis.ai/models/claude-haiku-5-5

- Official model documentation and API identifiers: https://platform.claude.com/docs/en/models/overview



**Google Gemini**

- Gemini 4 Neon: https://artificialanalysis.ai/models/gemini-4-neon
- Gemini 4 Carbon: https://artificialanalysis.ai/models/gemini-4-carbon
- Gemini 4 Hydrogen: https://artificialanalysis.ai/models/gemini-4-hydrogen
- Official Google Cloud model lifecycle and API identifiers: https://docs.cloud.google.com/gemini/platform/models/model-versions


**DeepSeek**



- DeepSeek V4.1 Flash 1214: https://artificialanalysis.ai/models/deepseek-v4-1-flash

- DeepSeek V4 Pro 0813: https://artificialanalysis.ai/models/deepseek-v4-pro

- Official model identifiers and pricing: https://api-docs.deepseek.com/quick_start/pricing/



**Mistral**



- Mistral Large 4: https://artificialanalysis.ai/models/mistral-large-4/

- Mistral Small 4: https://artificialanalysis.ai/models/mistral-small-4

- Official model documentation: https://docs.mistral.ai/models

- Official API pricing and model catalogue: https://docs.mistral.ai/inference/pricing



**Groq / hosted open-weight models**



- GPT-OSS 120B: https://artificialanalysis.ai/models/gpt-oss-120b

- Official Groq GPT-OSS 120B documentation: https://console.groq.com/docs/model/openai/gpt-oss-120b

- Official Groq GPT-OSS 20B documentation: https://console.groq.com/docs/model/openai/gpt-oss-20b

- Official Groq Qwen 3.8 27B documentation: https://console.groq.com/docs/model/qwen/qwen3.8-27b

- Complete supported model catalogue: https://console.groq.com/docs/models



Where a model has no verified individual benchmark result, the provider's model documentation is supplied as a capability reference, not as proof of a numerical score.



## 4. Minimum Tier by Task Type and Quality Requirement



The recommender only suggests models at or above the minimum tier for the selected task and quality requirement.



| Task type | Must stay frontier | Good enough is fine | Cheapest that works |

|---|---|---|---|

| Classification / extraction | T1 | T3 or better | T4 or better, subject to validation |

| Summarisation | T1 | T3 or better | T3 or better |

| Chat | T1 | T2 or better | T3 or better |

| RAG / Q&A | T1 | T2 or better | T3 or better |

| Code generation | T1 | T2 or better | T2 or better |

| Agentic / multi-step | T1 | T2 or better | T2 or better |



The three quality requirements have the following meanings:



- **Must stay frontier:** Only T1 models are eligible.

- **Good enough is fine:** Models from the specified minimum tier upward are eligible.

- **Cheapest that works:** Models from the lower task-specific minimum tier upward are eligible.



A model meeting the minimum tier is not automatically guaranteed to preserve the original model's output quality.



## 5. Why Each Task Type Sits Where It Does



### 5.1 Classification / Extraction (down to T4)



Classification and extraction often involve well-defined outputs, such as assigning categories, extracting fields, routing requests, and identifying structured information.



Google's lightweight Flash-Lite models are intended for efficient, high-volume workloads. Provider documentation should be used to confirm suitability for a particular extraction or classification task.



Source: https://ai.google.dev/gemini-api/docs/models



**Judgment:** T4 is permitted for simple and constrained workloads because outputs can often be validated using schemas, rules, or deterministic checks. Complex extraction involving ambiguity, nuanced context, or high consequences may require T3 or higher. The recommendation must not assume that every classification workload is suitable for the smallest model.



### 5.2 Summarisation (down to T3)



Summarisation can often use efficient models, particularly when the input is short and the expected output is straightforward.



Google's model documentation provides capability and model-selection information for its efficient Flash model family.



Source: https://ai.google.dev/gemini-api/docs/models



**Judgment:** T3 is the minimum for cost-oriented recommendations. Summarising long documents requires preserving context, important details, and factual accuracy. Weaker models may omit important information or produce oversimplified summaries. The available general intelligence benchmark does not directly establish equivalent summarisation quality.



### 5.3 Chat and RAG / Q&A (T2 for good enough, T3 minimum)



Chat and retrieval-augmented generation require contextual understanding and consistent responses.



AA v5 includes knowledge-work evaluations, but its composite score does not directly measure the quality of every RAG implementation.



For RAG, hallucination behaviour matters particularly when the supplied context does not contain an answer. Artificial Analysis reports that GPT-6.3 Astra hallucinates on 64% of questions it cannot answer, compared with 59% for Claude Fable 5.2.



Source: https://artificialanalysis.ai/articles/gpt-6-3-astra-new-number-two-intelligence



**Judgment:** T2 is the conservative minimum for users selecting "Good enough is fine." T3 is permitted for users selecting "Cheapest that works," provided they accept the potential quality trade-off. Retrieval quality, source relevance, and context construction also influence RAG accuracy. A higher model tier does not guarantee fewer hallucinations.



### 5.4 Code Generation and Agentic / Multi-step (T2 minimum)



Coding represents 25% of the AA v5 index weighting. The index also includes evaluations of complex work involving multiple steps, tool interactions, and task completion.



Source: https://artificialanalysis.ai/articles/artificial-analysis-intelligence-index-v5



**Judgment:** T2 is the minimum for cost-oriented recommendations. Code generation requires correctness, debugging, and adherence to constraints. In agentic workloads, errors can compound across dependent steps. Therefore, the recommender does not allow T3 or T4 models for these tasks under the current quality policy.



## 6. Judgment Calls and Known Limitations



1. **Benchmark score versus real-world performance:** AA scores are comparative indicators, not production guarantees. Actual performance depends on the user's prompts, data, tools, reasoning settings, and task requirements.



2. **Price is not cost per task:** Models use different numbers of reasoning tokens and generate different output lengths. Artificial Analysis reports a cost of $6.13 per Intelligence Index task for GPT-6.3 Astra at maximum effort, compared with $26.54 for Claude Fable 5.2. GPT-6.3 Astra also uses approximately six times fewer output tokens in that evaluation. TokenTrim's initial cost comparison assumes that supplied workload token counts remain constant across alternatives. This can overstate or understate actual savings. Source: https://artificialanalysis.ai/articles/gpt-6-3-astra-new-number-two-intelligence



3. **Google model selection:** The selectable Google lineup consists of Gemini 4 Neon, Gemini 4 Carbon, and Gemini 4 Hydrogen. Their benchmark scores are recorded using Artificial Analysis Intelligence Index v5, and their API identifiers and pricing are documented in `PRICING_SOURCES.md`. Gemini 4 Argon is excluded because it is deprecated. Older Gemini 3 models are not included in the current selectable lineup.


4. **DeepSeek naming and versioning:** The API identifier `deepseek-flash` is currently served by DeepSeek V4.1 Flash 1214. The API identifier `deepseek-v4-pro` is served by DeepSeek V4 Pro 0813. TokenTrim must associate each score with the exact evaluated release and must not transfer scores between releases. Sources: https://api-docs.deepseek.com/quick_start/pricing/ and https://artificialanalysis.ai/models/deepseek-v4-1-flash



5. **Mixed index versions:** No v4.x score is presented as an AA v5 score. Historical scores may be retained for research, but must be labelled with their original index version and must not be directly compared with v5 results.



6. **Missing benchmark evidence:** Ministral 3 14B and GPT-OSS 20B have provisional placements because a comparable individual AA v5 score was not verified. Their tier assignments are product judgments, not independent benchmark findings.


7. **Open-weight models on Groq:** GPT-OSS 120B and GPT-OSS 20B are the currently selected hosted open-weight models in the pricing database. Qwen 3.8 27B is documented as a candidate but is not included in the selectable lineup because its preview status and production suitability have not been established. Benchmark scores for a model are not necessarily specific to Groq's inference implementation. Hosting provider, quantisation, and serving configuration can affect latency and potentially output behaviour.



8. **Incomplete provider lineups:** The current DeepSeek API catalogue exposes two models: DeepSeek V4.1 Flash 1214 and DeepSeek V4 Pro 0813. The assignment requires flagship, mid-tier, and smallest models within every provider. A third DeepSeek model must be verified before claiming full provider coverage. No third model is invented in this document.



9. **Tokenizer differences:** Different tokenizers can produce different token counts for equivalent text. The first version assumes supplied workload token counts remain constant across model alternatives. This simplifying assumption may affect savings estimates.



10. **Reasoning effort:** Benchmark scores are measured at specified reasoning-effort settings. Production workloads may use lower reasoning effort and achieve different results.



11. **Task-specific validation:** The tier system is a recommendation filter, not a guarantee of output quality. Users should validate cheaper alternatives against representative examples from their own workloads before switching production traffic.



## 7. Future Work



- Verify exact API model identifiers and current availability for every selectable model.

- Resolve the missing third DeepSeek model using an officially supported and priced API model, or document the provider limitation in the implementation.

- Add workload-specific quality tests for classification, extraction, summarisation, coding, and RAG.

- Evaluate actual token consumption and reasoning-token differences across alternative models.

- Refine recommendation thresholds using real customer feedback.

- Revisit model placements whenever providers release new models or benchmark evidence changes.



## 8. Implementation Rule



The recommendation engine must use the task-specific minimum tier and the user's quality requirement to filter eligible models.



It must then compare the eligible models using verified pricing data.



A model without verified pricing or a current supported API identifier must not be recommended as a selectable alternative.



Benchmark-only models may appear in research and comparison documentation, but they must not be included in executable recommendations until their pricing and availability are verified.
