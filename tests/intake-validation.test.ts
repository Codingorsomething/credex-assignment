
import { describe, expect, it } from "vitest";
import { validateWorkloadLines } from "../src/lib/intake-validation";

describe("LLM workload output validation", () => {
  it("accepts valid structured workload output", () => {
    const llmOutput = [
      {
        id: "line-1",
        modelId: "gpt-6.2-sol",
        requestsPerMonth: 10000,
        inputTokens: 1200,
        outputTokens: 500,
        task: "chat",
        quality: "good_enough",
        cachedPrefixShare: 0.4,
        batchableShare: 0.2,
      },
    ];

    const result = validateWorkloadLines(llmOutput);

    expect(result.success).toBe(true);
    expect(result.data).toHaveLength(1);
    expect(result.errors).toHaveLength(0);
  });

  it("rejects malformed output and invalid field values", () => {
    const llmOutput = [
      {
        id: "line-1",
        modelId: "gpt-6.2-sol",
        requestsPerMonth: -100,
        inputTokens: "not-a-number",
        outputTokens: 500,
        task: "invalid-task",
        quality: "good_enough",
        cachedPrefixShare: 1.5,
        batchableShare: 0.2,
      },
    ];

    const result = validateWorkloadLines(llmOutput);

    expect(result.success).toBe(false);
    expect(result.data).toBeUndefined();
    expect(result.errors.length).toBeGreaterThan(0);
  });
  it("rejects model IDs that do not exist in the pricing catalogue", () => {
    const llmOutput = [
      {
        id: "line-1",
        modelId: "invented-model-999",
        requestsPerMonth: 10000,
        inputTokens: 1200,
        outputTokens: 500,
        task: "chat",
        quality: "good_enough",
        cachedPrefixShare: 0.4,
        batchableShare: 0.2,
      },
    ];

    const result = validateWorkloadLines(llmOutput);

    expect(result.success).toBe(false);
    expect(result.errors).toContain("Line 1: Unknown model ID.");
  });
});
