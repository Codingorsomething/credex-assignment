
import { describe, it, expect } from "vitest";
import { pricing } from "../src/data/pricing";
import {
  analyzeLine,
  perRequestCost,
  recommendModels,
} from "../src/lib/engine";
import type { WorkloadLine } from "../src/lib/workload";

const base: WorkloadLine = {
  id: "test-workload",
  modelId: "openai-gpt-6-2-sol",
  requestsPerMonth: 1000,
  inputTokens: 1000,
  outputTokens: 500,
  task: "chat",
  quality: "frontier",
  cachedPrefixShare: 0,
  batchableShare: 0,
};

const model = (id: string) => {
  const found = pricing.find((item) => item.id === id);
  if (!found) throw new Error(`Test model not found: ${id}`);
  return found;
};

describe("TokenTrim cost engine", () => {
  it("calculates baseline monthly cost correctly", () => {
    // 1000 requests x (1000 x $2 + 500 x $10) / 1M = $7
    expect(analyzeLine(base).baselineMonthly).toBeCloseTo(7, 6);
  });

  it("respects quality-tier restrictions when downgrading", () => {
    const result = analyzeLine({
      ...base,
      modelId: "anthropic-claude-fable-5-2",
      task: "code",
      quality: "good_enough",
    });

    expect(result.plan).toHaveLength(1);

    const recommended = model(result.plan[0].modelId);

    expect(recommended.tier).toBeLessThanOrEqual(2);
    expect(result.levers.downgrade).toBeGreaterThan(0);
  });

  it("does not downgrade or route frontier workloads", () => {
    const result = analyzeLine({
      ...base,
      modelId: "google-gemini-4-neon",
    });

    expect(result.plan).toEqual([
      { modelId: "google-gemini-4-neon", share: 1 },
    ]);

    expect(result.levers.downgrade).toBe(0);
    expect(result.levers.routing).toBe(0);
  });

  it("caching saves money only when a repeated prefix exists", () => {
    const workload = {
      ...base,
      modelId: "anthropic-claude-sonnet-5-5",
    };

    expect(
      analyzeLine({ ...workload, cachedPrefixShare: 0 })
        .levers.caching,
    ).toBe(0);

    expect(
      analyzeLine({ ...workload, cachedPrefixShare: 0.8 })
        .levers.caching,
    ).toBeGreaterThan(0);
  });

  it("does not double-count savings across optimization levers", () => {
    const workload: WorkloadLine = {
      ...base,
      modelId: "anthropic-claude-fable-5-2",
      requestsPerMonth: 100000,
      inputTokens: 4000,
      outputTokens: 400,
      task: "chat",
      quality: "good_enough",
      cachedPrefixShare: 0.9,
      batchableShare: 0,
    };

    const result = analyzeLine(workload);

    const totalLeverSavings = Object.values(result.levers)
      .reduce((sum, saving) => sum + saving, 0);

    expect(totalLeverSavings).toBeCloseTo(
      result.savingsMonthly,
      6,
    );

    expect(result.optimisedMonthly).toBeGreaterThanOrEqual(0);
    expect(
      result.plan.every(
        (part) => part.modelId !== "anthropic-claude-fable-5-2",
      ),
    ).toBe(true);
  });

  it("applies Anthropic batch discounts when caching is enabled", () => {
    const fable = model("anthropic-claude-fable-5-2");

    const workload = {
      ...base,
      cachedPrefixShare: 0.8,
      batchableShare: 1,
    };

    const withoutBatch = perRequestCost(
      fable,
      workload,
      { cache: true, batch: false },
    );

    const withBatch = perRequestCost(
      fable,
      workload,
      { cache: true, batch: true },
    );

    expect(withBatch).toBeCloseTo(withoutBatch * 0.5, 10);
  });

  it("does not invent a batch discount for Groq", () => {
    const groq = model("groq-gpt-oss-120b");

    const withoutBatch = perRequestCost(
      groq,
      base,
      { cache: false, batch: false },
    );

    const withBatch = perRequestCost(
      groq,
      base,
      { cache: true, batch: true },
    );

    expect(withBatch).toBeCloseTo(withoutBatch, 12);
  });

  it("applies committed capacity after the other savings", () => {
    const result = analyzeLine({
      ...base,
      modelId: "anthropic-claude-sonnet-5-5",
      cachedPrefixShare: 0.5,
      batchableShare: 0.5,
    });

    expect(result.levers.committed).toBeCloseTo(
      result.optimisedMonthly * 0.25,
      6,
    );
  });

  it("does not route code or frontier workloads", () => {
    const code = analyzeLine({
      ...base,
      modelId: "anthropic-claude-fable-5-2",
      task: "code",
      quality: "good_enough",
    });

    const frontier = analyzeLine({
      ...base,
      modelId: "google-gemini-4-neon",
      task: "chat",
      quality: "frontier",
    });

    expect(code.levers.routing).toBe(0);
    expect(frontier.levers.routing).toBe(0);
  });

  it("rejects invalid workload numbers and shares", () => {
    expect(() =>
      analyzeLine({ ...base, requestsPerMonth: -1 }),
    ).toThrow();

    expect(() =>
      analyzeLine({ ...base, cachedPrefixShare: 1.5 }),
    ).toThrow();
  });

  it("uses Haiku long-context rates above 100K input tokens", () => {
    const haiku = model("anthropic-claude-haiku-5-5");

    const workload = {
      ...base,
      inputTokens: 100001,
      outputTokens: 0,
    };

    const cost = perRequestCost(
      haiku,
      workload,
      { cache: false, batch: false },
    );

    expect(cost).toBeCloseTo(100001 * 0.5 / 1_000_000, 10);
  });

  it("returns only cheaper alternatives and excludes the current model", () => {
    const recommendations = recommendModels({
      ...base,
      modelId: "openai-gpt-6-2-sol",
      task: "chat",
      quality: "good_enough",
    });

    expect(recommendations.length).toBeLessThanOrEqual(3);

    expect(
      recommendations.every(
        (item) =>
          item.modelId !== "openai-gpt-6-2-sol" &&
          item.savingsMonthly > 0,
      ),
    ).toBe(true);
  });

  it("respects quality requirements and verified model tiers", () => {
    const recommendations = recommendModels({
      ...base,
      modelId: "anthropic-claude-sonnet-5-5",
      task: "code",
      quality: "good_enough",
    });

    for (const item of recommendations) {
      const catalogModel = model(item.catalogId);

      expect(catalogModel.tierVerified).toBe(true);
      expect(catalogModel.tier).toBeLessThanOrEqual(2);
    }
  });

  it("sorts recommendations by monthly cost and honours the result limit", () => {
    const recommendations = recommendModels(
      {
        ...base,
        modelId: "openai-gpt-6-2-sol",
        task: "chat",
        quality: "good_enough",
      },
      2,
    );

    expect(recommendations.length).toBeLessThanOrEqual(2);

    for (let i = 1; i < recommendations.length; i++) {
      expect(
        recommendations[i].estimatedMonthlyCost,
      ).toBeGreaterThanOrEqual(
        recommendations[i - 1].estimatedMonthlyCost,
      );
    }
  });
});
