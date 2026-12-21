"use client";

import { useEffect, useState } from "react";
import { pricing } from "../data/pricing";
import type { Provider } from "../lib/types";
import type {
  QualityReq,
  TaskType,
  WorkloadLine,
} from "../lib/workload";

const STORAGE_KEY = "tokentrim-workloads";
interface InferredField {
  field: string;
  lineIndex: number;
  reason: string;
}

const providers: { id: Provider; name: string }[] = [
  { id: "openai", name: "OpenAI" },
  { id: "anthropic", name: "Anthropic" },
  { id: "google", name: "Google Gemini" },
  { id: "mistral", name: "Mistral" },
  { id: "deepseek", name: "DeepSeek" },
  { id: "groq", name: "Groq" },
];

const tasks: { value: TaskType; label: string }[] = [
  { value: "chat", label: "Chat" },
  { value: "classification", label: "Classification" },
  { value: "summarisation", label: "Summarisation" },
  { value: "code", label: "Code generation" },
  { value: "rag", label: "RAG" },
  { value: "agentic", label: "Agentic workflows" },
];

const qualityOptions: { value: QualityReq; label: string }[] = [
  { value: "frontier", label: "Frontier — highest capability" },
  { value: "good_enough", label: "Good enough — balanced" },
  { value: "cheapest", label: "Cheapest — cost first" },
];

function createWorkload(): WorkloadLine {
  return {
    id: crypto.randomUUID(),
    modelId: pricing[0].id,
    requestsPerMonth: 10000,
    inputTokens: 1000,
    outputTokens: 500,
    task: "chat",
    quality: "good_enough",
    cachedPrefixShare: 0,
    batchableShare: 0,
  };
}

function loadSavedWorkloads(): WorkloadLine[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return [createWorkload()];

    const parsed: unknown = JSON.parse(saved);

    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [createWorkload()];
    }

    return parsed as WorkloadLine[];
  } catch {
    return [createWorkload()];
  }
}

interface WorkloadFormProps {
  onWorkloadsChange: (workloads: WorkloadLine[]) => void;
}

export default function WorkloadForm({
  onWorkloadsChange,
}: WorkloadFormProps) {	
  const [workloads, setWorkloads] = useState<WorkloadLine[]>([]);
  const [ready, setReady] = useState(false);
  const [intakeDescription, setIntakeDescription] = useState("");
const [isExtracting, setIsExtracting] = useState(false);
const [intakeError, setIntakeError] = useState("");
const [extractedWorkloads, setExtractedWorkloads] = useState<WorkloadLine[]>([]);
const [inferredFields, setInferredFields] = useState<InferredField[]>([]);
    useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setWorkloads(loadSavedWorkloads());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workloads));
    } catch {
      // Browser storage unavailable.
    }
  }, [workloads, ready]);

  useEffect(() => {
    if (ready) {
      onWorkloadsChange(workloads);
    }
  }, [workloads, ready, onWorkloadsChange]);
async function handleExtract() {
  setIsExtracting(true);
  setIntakeError("");
  setExtractedWorkloads([]);
  setInferredFields([]);

  try {
    const response = await fetch("/api/intake", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        description: intakeDescription,
      }),
    });

    const data = (await response.json()) as {
      workloads?: WorkloadLine[];
      inferredFields?: InferredField[];
      error?: string;
    };

    if (!response.ok) {
      throw new Error(data.error || "Unable to extract workloads.");
    }

    if (
      !Array.isArray(data.workloads) ||
      !Array.isArray(data.inferredFields)
    ) {
      throw new Error("The AI returned an invalid response.");
    }

    setExtractedWorkloads(data.workloads);
    setInferredFields(data.inferredFields);
  } catch (error) {
    setIntakeError(
      error instanceof Error
        ? error.message
        : "Something went wrong. Please use the manual form.",
    );
  } finally {
    setIsExtracting(false);
  }
}
  function updateWorkload(
    id: string,
    changes: Partial<WorkloadLine>,
  ) {
    setWorkloads((current) =>
      current.map((line) =>
        line.id === id ? { ...line, ...changes } : line,
      ),
    );
  }
function updateExtractedWorkload(
  id: string,
  changes: Partial<WorkloadLine>,
) {
  setExtractedWorkloads((current) =>
    current.map((line) =>
      line.id === id ? { ...line, ...changes } : line,
    ),
  );
}

function confirmExtractedWorkloads() {
  if (extractedWorkloads.length === 0) return;

  setWorkloads(extractedWorkloads);
  setExtractedWorkloads([]);
  setInferredFields([]);
  setIntakeDescription("");
  setIntakeError("");
}

  function addWorkload() {
    const next = createWorkload();
    setWorkloads((current) => [...current, next]);
  }

  function removeWorkload(id: string) {
    setWorkloads((current) =>
      current.length === 1
        ? current
        : current.filter((line) => line.id !== id),
    );
  }

  function updateProvider(
    id: string,
    provider: Provider,
  ) {
    const firstModel = pricing.find(
      (model) => model.provider === provider,
    );

    if (!firstModel) return;

    updateWorkload(id, { modelId: firstModel.id });
  }

  function handleProviderChange(
    id: string,
    provider: Provider,
  ) {
    updateProvider(id, provider);
  }

  function handleModelChange(
    id: string,
    modelId: string,
  ) {
    updateWorkload(id, { modelId });
  }

  function handleNumberChange(
    id: string,
    field:
      | "requestsPerMonth"
      | "inputTokens"
      | "outputTokens"
      | "cachedPrefixShare"
      | "batchableShare",
    value: string,
  ) {
    const number = Number(value);

    if (!Number.isFinite(number) || number < 0) return;

    if (
      (field === "cachedPrefixShare" ||
        field === "batchableShare") &&
      number > 100
    ) {
      return;
    }

    updateWorkload(id, {
      [field]:
        field === "cachedPrefixShare" ||
        field === "batchableShare"
          ? number / 100
          : Math.floor(number),
    });
  }

  if (!ready) {
    return (
      <div className="text-sm text-slate-500">
        Loading your saved workloads...
      </div>
    );
  }

  return (
    <section className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Your API workloads
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Add the models and usage patterns your team currently pays for.
          </p>
        </div>

        
      </div>

       <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5 sm:p-7">
  <div className="mb-4">
    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
      AI-powered intake
    </span>
    <h3 className="mt-2 text-xl font-bold text-slate-900">
      Describe your API workload
    </h3>
    <p className="mt-1 text-sm text-slate-600">
     Tell us how your team uses AI, and we&apos;ll extract the workload details
      for you to review.
    </p>
  </div>

  <textarea
    value={intakeDescription}
    onChange={(event) => setIntakeDescription(event.target.value)}
    maxLength={2000}
    placeholder="Example: We run a support bot handling 40,000 chats per month..."
    rows={5}
    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
  />

  <div className="mt-2 flex items-center justify-between">
    <span className="text-xs text-slate-500">
      {intakeDescription.length}/2000 characters
    </span>

    <button
      type="button"
      onClick={handleExtract}
      disabled={isExtracting || !intakeDescription.trim()}
      className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {isExtracting ? "Extracting..." : "Extract workloads"}
    </button>
  </div>

  {intakeError && (
    <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
      {intakeError}
    </p>
  )}
</div>
      {extractedWorkloads.length > 0 && (
  <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm sm:p-7">
    <div className="mb-5">
      <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
        AI extraction complete
      </span>
      <h3 className="mt-2 text-xl font-bold text-slate-900">
        Review your extracted workloads
      </h3>
      <p className="mt-1 text-sm text-slate-500">
        Check and edit the extracted values before confirming. Your existing
        workloads won&apos;t change until you confirm.
      </p>
    </div>

    {extractedWorkloads.map((line, index) => {
      const selectedModel = pricing.find(
        (model) => model.id === line.modelId,
      );

      const currentProvider = selectedModel?.provider ?? "openai";

      const modelsForLine = pricing.filter(
        (model) => model.provider === currentProvider,
      );

      const isInferred = (field: string) =>
        inferredFields.some(
          (item) => item.lineIndex === index && item.field === field,
        );

      return (
        <div
          key={line.id}
          className="mb-5 rounded-xl border border-slate-200 bg-slate-50 p-4"
        >
          <h4 className="mb-4 font-semibold text-slate-900">
            Extracted workload {index + 1}
          </h4>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
             <label
  htmlFor={`extracted-model-${line.id}`}
  className="mb-1 block text-sm font-medium text-slate-700"
>
  Model
</label>
<select
  id={`extracted-model-${line.id}`}
  value={line.modelId}
                onChange={(event) =>
                  updateExtractedWorkload(line.id, {
                    modelId: event.target.value,
                  })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                {modelsForLine.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.name}
                  </option>
                ))}
              </select>
              {isInferred("modelId") && (
                <span className="text-xs font-medium text-amber-700">
                  AI inferred
                </span>
              )}
            </div>

            {(
              [
                ["requestsPerMonth", "Monthly API requests"],
                ["inputTokens", "Average input tokens"],
                ["outputTokens", "Average output tokens"],
              ] as const
            ).map(([field, label]) => (
              <div key={field}>
                <label
  htmlFor={`extracted-${field}-${line.id}`}
  className="mb-1 block text-sm font-medium text-slate-700"
>
  {label}
</label>
<input
  id={`extracted-${field}-${line.id}`}
  type="number"
                  min="0"
                  value={line[field]}
                  onChange={(event) =>
                    updateExtractedWorkload(line.id, {
                      [field]: Math.max(0, Math.floor(Number(event.target.value) || 0)),
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                />
                {isInferred(field) && (
                  <span className="text-xs font-medium text-amber-700">
                    AI inferred
                  </span>
                )}
              </div>
            ))}

            <div>
              <label
  htmlFor={`task-type-${line.id}`}
  className="mb-2 block text-sm font-medium text-slate-700"
>
  Task type
</label>
<select
  id={`task-type-${line.id}`}
  value={line.task}
                onChange={(event) =>
                  updateExtractedWorkload(line.id, {
                    task: event.target.value as TaskType,
                  })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm !text-slate-900 opacity-100"
              >
                {tasks.map((task) => (
  <option
    key={task.value}
    value={task.value}
    className="bg-white text-slate-900"
  >
    {task.label}
  </option>
))}
              </select>
              {isInferred("task") && (
                <span className="text-xs font-medium text-amber-700">
                  AI inferred
                </span>
              )}
            </div>

            <div>
             <label
  htmlFor={`quality-${line.id}`}
  className="mb-2 block text-sm font-medium text-slate-700"
>
  Quality requirement
</label>
<select
  id={`quality-${line.id}`}
  value={line.quality}
                onChange={(event) =>
                  updateExtractedWorkload(line.id, {
                    quality: event.target.value as QualityReq,
                  })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm !text-slate-900 opacity-100"
              >
                {qualityOptions.map((option) => (
  <option
    key={option.value}
    value={option.value}
    className="bg-white text-slate-900"
  >
    {option.label}
  </option>
))}
              </select>
              {isInferred("quality") && (
                <span className="text-xs font-medium text-amber-700">
                  AI inferred
                </span>
              )}
            </div>

            {(
              [
                ["cachedPrefixShare", "Repeated-prefix share (%)"],
                ["batchableShare", "Batch-eligible share (%)"],
              ] as const
            ).map(([field, label]) => (
              <div key={field}>
                <label
  htmlFor={`extracted-share-${field}-${line.id}`}
  className="mb-1 block text-sm font-medium text-slate-700"
>
  {label}
</label>
<input
  id={`extracted-share-${field}-${line.id}`}
  type="number"
                  min="0"
                  max="100"
                  value={line[field] * 100}
                  onChange={(event) =>
                    updateExtractedWorkload(line.id, {
                      [field]: Math.min(
                        100,
                        Math.max(0, Number(event.target.value) || 0),
                      ) / 100,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                />
                {isInferred(field) && (
                  <span className="text-xs font-medium text-amber-700">
                    AI inferred
                  </span>
                )}
              </div>
            ))}
          </div>

          {inferredFields
            .filter((item) => item.lineIndex === index)
            .map((item, itemIndex) => (
              <p
                key={`${item.field}-${itemIndex}`}
                className="mt-2 text-xs text-amber-700"
              >
                {item.field}: {item.reason}
              </p>
            ))}
        </div>
      );
    })}

    <button
      type="button"
      onClick={confirmExtractedWorkloads}
      className="w-full rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white transition hover:bg-emerald-700"
    >
      Confirm and use these workloads
    </button>
  </div>
)}

      {workloads.map((line, index) => {
        const selectedModel = pricing.find(
          (model) => model.id === line.modelId,
        );

        const currentProvider =
          selectedModel?.provider ?? "openai";

        const modelsForLine = pricing.filter(
          (model) => model.provider === currentProvider,
        );

        return (
          <div
            key={line.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                  Workload {index + 1}
                </p>
                <h3 className="mt-1 text-lg font-semibold text-slate-900">
                  Model usage details
                </h3>
              </div>

              <button
                type="button"
                onClick={() => removeWorkload(line.id)}
                disabled={workloads.length === 1}
                className="rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
              >
                Remove
              </button>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Provider
                </label>
                <select
                  value={currentProvider}
                  onChange={(event) =>
                    handleProviderChange(
                      line.id,
                      event.target.value as Provider,
                    )
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  {providers.map((provider) => (
                    <option key={provider.id} value={provider.id}>
                      {provider.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
  htmlFor={`workload-model-${line.id}`}
  className="mb-2 block text-sm font-medium text-slate-700"
>
  Model
</label>
<select
  id={`workload-model-${line.id}`}
  value={line.modelId}
                  onChange={(event) =>
                    handleModelChange(line.id, event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  {modelsForLine.map((model) => (
                    <option key={model.id} value={model.id}>
                      {model.name}
                      {!model.tierVerified ? " (tier unverified)" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
  htmlFor={`requests-${line.id}`}
  className="mb-2 block text-sm font-medium text-slate-700"
>
  Monthly API requests
</label>
<input
  id={`requests-${line.id}`}
  type="number"
                  min="0"
                  value={line.requestsPerMonth}
                  onChange={(event) =>
                    handleNumberChange(
                      line.id,
                      "requestsPerMonth",
                      event.target.value,
                    )
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label
  htmlFor={`input-tokens-${line.id}`}
  className="mb-2 block text-sm font-medium text-slate-700"
>
  Average input tokens per request
</label>
<input
  id={`input-tokens-${line.id}`}
  type="number"
                  min="0"
                  value={line.inputTokens}
                  onChange={(event) =>
                    handleNumberChange(
                      line.id,
                      "inputTokens",
                      event.target.value,
                    )
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label
  htmlFor={`output-tokens-${line.id}`}
  className="mb-2 block text-sm font-medium text-slate-700"
>
  Average output tokens per request
</label>
<input
  id={`output-tokens-${line.id}`}
  type="number"
                  min="0"
                  value={line.outputTokens}
                  onChange={(event) =>
                    handleNumberChange(
                      line.id,
                      "outputTokens",
                      event.target.value,
                    )
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label
  htmlFor={`workload-task-${line.id}`}
  className="mb-2 block text-sm font-medium text-slate-700"
>
  Task type
</label>
<select
  id={`workload-task-${line.id}`}
  value={line.task}
                  onChange={(event) =>
                    updateWorkload(line.id, {
                      task: event.target.value as TaskType,
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm !text-slate-900 opacity-100 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  {tasks.map((task) => (
  <option
    key={task.value}
    value={task.value}
    className="bg-white text-slate-900"
  >
    {task.label}
  </option>
))}
                </select>
              </div>

              <div>
                <label
  htmlFor={`workload-quality-${line.id}`}
  className="mb-2 block text-sm font-medium text-slate-700"
>
  Quality requirement
</label>
<select
  id={`workload-quality-${line.id}`}
  value={line.quality}
                  onChange={(event) =>
                    updateWorkload(line.id, {
                      quality: event.target.value as QualityReq,
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm !text-slate-900 opacity-100 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  {qualityOptions.map((option) => (
  <option
    key={option.value}
    value={option.value}
    className="bg-white text-slate-900"
  >
    {option.label}
  </option>
))}
                </select>
              </div>

              <div>
                <label
  htmlFor={`workload-cached-share-${line.id}`}
  className="mb-2 block text-sm font-medium text-slate-700"
>
  Repeated-prefix share (%)
</label>
<input
  id={`workload-cached-share-${line.id}`}
  type="number"
                  min="0"
                  max="100"
                  value={line.cachedPrefixShare * 100}
                  onChange={(event) =>
                    handleNumberChange(
                      line.id,
                      "cachedPrefixShare",
                      event.target.value,
                    )
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
                <p className="mt-1 text-xs text-slate-500">
                  How much of your input is repeated across requests?
                </p>
              </div>

              <div>
                <label
  htmlFor={`workload-batch-share-${line.id}`}
  className="mb-2 block text-sm font-medium text-slate-700"
>
  Batch-eligible share (%)
</label>
<input
  id={`workload-batch-share-${line.id}`}
  type="number"
                  min="0"
                  max="100"
                  value={line.batchableShare * 100}
                  onChange={(event) =>
                    handleNumberChange(
                      line.id,
                      "batchableShare",
                      event.target.value,
                    )
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
                <p className="mt-1 text-xs text-slate-500">
                  What share of requests can tolerate asynchronous processing?
                </p>
              </div>
            </div>

            {selectedModel && (
              <div className="mt-5 rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-600">
                Current list price: ${selectedModel.inputPerM} / million
                input tokens · ${selectedModel.outputPerM} / million
                output tokens
              </div>
            )}
          </div>
        );
      })}

      <button
        type="button"
        onClick={addWorkload}
        className="w-full rounded-xl border-2 border-dashed border-slate-300 px-4 py-4 text-sm font-semibold text-slate-600 transition hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700"
      >
        + Add another workload
      </button>

      <p className="text-xs text-slate-500">
        Your workload entries are saved locally in this browser. They are not
        uploaded to a server.
      </p>
    </section>
  );
}