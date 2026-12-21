\# Project Retrospective — TokenTrim



\## 1. The Hardest Bug I Hit, and How I Found It



One of the most frustrating issues during development was the readability of the workload form's dropdown fields. The options and selected values did not consistently have sufficient contrast against the background. This was particularly noticeable when selecting workload characteristics, because the selected text could appear too faint to read.



Initially, I suspected that the problem was related to the overall Tailwind styling or the dropdown component's background. I tried adjusting the styling and checking the rendered form, but the issue persisted in the selected values. I then inspected the individual select elements and their classes rather than changing the entire form.



The eventual fix involved explicitly applying dark text and full opacity to the select elements using `!text-slate-900` and `opacity-100`. I checked all four dropdown fields after making the changes to ensure the selected values were readable. This taught me that a page can look visually polished while still having small usability problems that affect the actual interaction. It also reinforced the importance of checking rendered UI behaviour rather than assuming that a successful build means the interface is correct.



\## 2. A Decision I Reversed During the Week



An important architectural decision was to keep the core cost-analysis engine deterministic instead of making an LLM responsible for calculating and recommending every cost comparison.



During development, AI-assisted functionality was useful for turning natural-language workload descriptions into structured inputs. However, using an LLM for the actual arithmetic would introduce unnecessary inference costs, unpredictable responses and additional opportunities for calculation errors.



I therefore kept model pricing in a structured dataset and implemented the main calculations in TypeScript. Input and output token prices, cached-token rates and applicable batch discounts are represented separately. The engine calculates estimated costs using these values rather than asking an LLM to perform financial arithmetic.



The AI-assisted intake remains a separate feature, while the cost engine handles the calculations. This separation made the application easier to test and allowed deterministic unit tests to verify calculation behaviour. It also reduced the need for paid inference during ordinary report generation. The decision helped clarify the product architecture: AI should assist with interpreting user input, while calculations should remain reproducible and independently testable.



\## 3. How My Intake Prompt Evolved



The intake feature needed to convert plain-English workload descriptions into structured information that the cost engine could use. An early challenge was that natural-language descriptions can omit important details or combine several workload characteristics in one sentence.



For example, a user might describe a workload as: "We process customer support messages throughout the day, with short questions, longer conversation histories and occasional detailed responses."



A useful intake system cannot simply extract a model name or guess token counts from this description. It needs to distinguish known information from missing information and avoid presenting assumptions as facts.



The prompt and validation approach therefore focused on producing structured output that could be checked before being used. Zod-based validation provides a boundary between the model response and application logic. The intake route also handles invalid responses and failures instead of blindly trusting generated output.



I treated the prompt as an input-parsing component rather than as the source of truth for cost calculations. This made the feature more predictable and helped keep the deterministic engine independent of the model's interpretation.



\## 4. How I Used AI Coding Tools



I used ChatGPT and Claude during development. They helped me understand implementation options, reason through errors, draft code, review approaches and work through unfamiliar integrations. I used them across frontend development, API routes, validation, testing and documentation.



However, I did not treat generated code as automatically correct. I checked suggestions against the existing project structure, ran the application, inspected the interface and used the test suite to verify important behaviour.



One example was the workload form's dropdown contrast issue. Initial styling suggestions did not fully resolve the readability of the selected values. By checking the actual rendered fields, I identified that explicit text-colour and opacity classes were needed. I verified the correction across all four dropdowns rather than assuming the proposed styling had worked.



I also used independent testing for the cost engine because financial calculations should not depend on trusting an AI-generated explanation. AI tools accelerated development, but implementation decisions, verification and final integration remained my responsibility.



\## 5. Self-Rating



\- \*\*Discipline — 8/10:\*\* I maintained progress across implementation, testing, documentation and deployment, although balancing the different deliverables was challenging.

\- \*\*Code quality — 8/10:\*\* I separated the cost engine, validation, API routes and UI components, and added automated tests, while recognizing that further production hardening is possible.

\- \*\*Design sense — 8/10:\*\* I focused on making workload entry, cost comparisons and report generation understandable, and improved visual issues discovered during testing.

\- \*\*Problem-solving — 9/10:\*\* I worked through integration issues, debugging, validation and deployment problems instead of stopping at the first working interface.

\- \*\*Product thinking — 8/10:\*\* I considered the actual problem of controlling LLM expenditure, the usefulness of recommendations, report sharing and the potential business model, while identifying assumptions that still need customer validation.

