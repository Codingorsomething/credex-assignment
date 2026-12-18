
import { pricing } from "../data/pricing";
import type { ModelPrice, Tier } from "./types";
import type { QualityReq, TaskType, WorkloadLine } from "./workload";

const MODELS = pricing;
const MILLION = 1_000_000;

export const ASSUMPTIONS = {
  committedDiscount: 0.20,
  cacheHitRate: 0.90,
  smallModelMinTier: 3 as Tier,
  routingEasyShare: {
    chat: 0.50,
    classification: 0.70,
    summarisation: 0.50,
    rag: 0.40,
  } as Partial<Record<TaskType, number>>,
};

const MAX_TIER: Record<TaskType, Record<QualityReq, Tier>> = {
  classification: { frontier: 1, good_enough: 3, cheapest: 4 },
  summarisation: { frontier: 1, good_enough: 3, cheapest: 3 },
  chat: { frontier: 1, good_enough: 2, cheapest: 3 },
  rag: { frontier: 1, good_enough: 2, cheapest: 3 },
  code: { frontier: 1, good_enough: 2, cheapest: 2 },
  agentic: { frontier: 1, good_enough: 2, cheapest: 2 },
};

export interface Flags {
  cache: boolean;
  batch: boolean;
}

export interface PlanPart {
  model: ModelPrice;
  share: number;
}

export function getModel(id: string): ModelPrice {
  const model = MODELS.find(
    (item) => item.id === id || item.modelId === id,
  );

  if (!model) {
    throw new Error(`Unknown model: ${id}`);
  }

  return model;
}

function validateLine(line: WorkloadLine): void {
  const numbers = [
    line.requestsPerMonth,
    line.inputTokens,
    line.outputTokens,
  ];

  if (numbers.some((n) => !Number.isFinite(n) || n < 0)) {
    throw new Error("Requests and token counts must be non-negative numbers");
  }

  for (const share of [
    line.cachedPrefixShare,
    line.batchableShare,
  ]) {
    if (!Number.isFinite(share) || share < 0 || share > 1) {
      throw new Error("Shares must be between 0 and 1");
    }
  }
}


/** Cost of one request on one model, in USD. */
export function perRequestCost(
  model: ModelPrice,
  line: WorkloadLine,
  flags: Flags,
): number {
  // Use long-context rates when the input exceeds the threshold.
  const isLongContext =
    model.longContextThreshold !== undefined &&
    line.inputTokens > model.longContextThreshold;

  const inputRate = isLongContext
    ? model.longContextInputPerM ?? model.inputPerM
    : model.inputPerM;

  const outputRate = isLongContext
    ? model.longContextOutputPerM ?? model.outputPerM
    : model.outputPerM;

  const cacheReadRate = isLongContext
    ? model.longContextCacheReadPerM ?? model.cacheReadPerM
    : model.cacheReadPerM;

  const cacheWriteRate = isLongContext
    ? model.longContextCacheWritePerM ?? model.cacheWritePerM
    : model.cacheWritePerM;

  const outputCost = (line.outputTokens * outputRate) / MILLION;
  const standardInputCost = (line.inputTokens * inputRate) / MILLION;
  const listCost = standardInputCost + outputCost;

  let realtimeCost = listCost;

  // Apply caching only to the repeated-prefix share.
  if (
    flags.cache &&
    cacheReadRate !== undefined &&
    cacheReadRate < inputRate &&
    line.cachedPrefixShare > 0
  ) {
    const hitRate = ASSUMPTIONS.cacheHitRate;
    const missPrice = cacheWriteRate ?? inputRate;

    const averageCachedRate =
      hitRate * cacheReadRate + (1 - hitRate) * missPrice;

    const prefixShare = line.cachedPrefixShare;

    const cachedInputCost =
      (line.inputTokens *
        ((1 - prefixShare) * inputRate +
          prefixShare * averageCachedRate)) /
      MILLION;

    realtimeCost = Math.min(listCost, cachedInputCost + outputCost);
  }

  // Apply batch pricing only to the eligible share.
  if (
    !flags.batch ||
    model.batchDiscount === undefined ||
    line.batchableShare === 0
  ) {
    return realtimeCost;
  }

  const discount = model.batchDiscount;

  const batchCost = model.batchStacksWithCache
    ? realtimeCost * (1 - discount)
    : Math.min(listCost * (1 - discount), realtimeCost);

  const batchShare = line.batchableShare;

  return (
    (1 - batchShare) * realtimeCost +
    batchShare * batchCost
  );
}


function planCost(
  plan: PlanPart[],
  line: WorkloadLine,
  flags: Flags,
): number {
  return plan.reduce(
    (total, part) =>
      total +
      part.share *
        line.requestsPerMonth *
        perRequestCost(part.model, line, flags),
    0,
  );
}

function cheapest(
  pool: ModelPrice[],
  line: WorkloadLine,
  flags: Flags,
): ModelPrice | undefined {
  return [...pool].sort(
    (a, b) =>
      perRequestCost(a, line, flags) -
      perRequestCost(b, line, flags),
  )[0];
}

export interface LeverSavings {
  downgrade: number;
  routing: number;
  caching: number;
  batch: number;
  committed: number;
}

export interface LineResult {
  lineId: string;
  currentModelId: string;
  plan: { modelId: string; share: number }[];
  baselineMonthly: number;
  optimisedMonthly: number;
  savingsMonthly: number;
  levers: LeverSavings;
}


export function analyzeLine(line: WorkloadLine): LineResult {
  validateLine(line);

  const current = getModel(line.modelId);
  const currentPlan: PlanPart[] = [{ model: current, share: 1 }];

  const cost = (plan: PlanPart[], flags: Flags) =>
    planCost(plan, line, flags);

  // 1. Model downgrade
  const maxTier = MAX_TIER[line.task][line.quality];

  const downgradePool = MODELS.filter(
    (model) =>
      model.tierVerified &&
      model.tier <= maxTier &&
      model.id !== current.id &&
      cost([{ model, share: 1 }], { cache: false, batch: false }) <
        cost(currentPlan, { cache: false, batch: false }),
  );

  const best = cheapest(downgradePool, line, {
    cache: true,
    batch: true,
  });

  let afterDowngrade = currentPlan;

  if (
    best &&
    cost([{ model: best, share: 1 }], { cache: true, batch: true }) <
      cost(currentPlan, { cache: true, batch: true })
  ) {
    afterDowngrade = [{ model: best, share: 1 }];
  }

  // 2. Intelligent routing
  let afterRouting = afterDowngrade;

  const easyShare = ASSUMPTIONS.routingEasyShare[line.task];

  if (line.quality !== "frontier" && easyShare !== undefined) {
    const baseModel = afterDowngrade[0].model;

       const smallPool = MODELS.filter(
      (model) =>
        model.tierVerified &&
        model.tier >= ASSUMPTIONS.smallModelMinTier &&
        model.id !== baseModel.id,
    );

    const smallModel = cheapest(smallPool, line, {
      cache: true,
      batch: true,
    });

    if (smallModel) {
      const routedPlan: PlanPart[] = [
        { model: smallModel, share: easyShare },
        { model: baseModel, share: 1 - easyShare },
      ];

      if (
        cost(routedPlan, { cache: false, batch: false }) <
          cost(afterDowngrade, { cache: false, batch: false }) &&
        cost(routedPlan, { cache: true, batch: true }) <
          cost(afterDowngrade, { cache: true, batch: true })
      ) {
        afterRouting = routedPlan;
      }
    }
  }

  // 3–5. Apply remaining levers in order
  const c0 = cost(currentPlan, { cache: false, batch: false });
  const c1 = cost(afterDowngrade, { cache: false, batch: false });
  const c2 = cost(afterRouting, { cache: false, batch: false });
  const c3 = cost(afterRouting, { cache: true, batch: false });
  const c4 = cost(afterRouting, { cache: true, batch: true });
  const c5 = c4 * (1 - ASSUMPTIONS.committedDiscount);

  return {
    lineId: line.id,
    currentModelId: current.id,
    plan: afterRouting.map((part) => ({
      modelId: part.model.id,
      share: part.share,
    })),
    baselineMonthly: c0,
    optimisedMonthly: c5,
    savingsMonthly: c0 - c5,
    levers: {
      downgrade: c0 - c1,
      routing: c1 - c2,
      caching: c2 - c3,
      batch: c3 - c4,
      committed: c4 - c5,
    },
  };
}


export interface WorkloadResult {
  lines: LineResult[];
  baselineMonthly: number;
  optimisedMonthly: number;
  savingsMonthly: number;
  savingsAnnual: number;
  levers: LeverSavings;
}

export function analyzeWorkload(
  lines: WorkloadLine[],
): WorkloadResult {
  const results = lines.map(analyzeLine);

  const levers: LeverSavings = {
    downgrade: 0,
    routing: 0,
    caching: 0,
    batch: 0,
    committed: 0,
  };

  let baseline = 0;
  let optimised = 0;

  for (const result of results) {
    baseline += result.baselineMonthly;
    optimised += result.optimisedMonthly;

    for (const key of Object.keys(levers) as (keyof LeverSavings)[]) {
      levers[key] += result.levers[key];
    }
  }

  return {
    lines: results,
    baselineMonthly: baseline,
    optimisedMonthly: optimised,
    savingsMonthly: baseline - optimised,
    savingsAnnual: (baseline - optimised) * 12,
    levers,
  };
}




export interface ModelRecommendation {
  modelId: string;
  catalogId: string;
  name: string;
  provider: ModelPrice["provider"];
  tier: Tier;
  inputPerM: number;
  outputPerM: number;
  estimatedMonthlyCost: number;
  currentModelMonthlyCost: number;
  savingsMonthly: number;
  savingsPercent: number;
  qualityTradeoff: string;
  sourceUrl: string;
}

/**
 * Returns the cheapest verified-tier alternatives that:
 * - satisfy the workload's quality requirement;
 * - cost less than the selected model;
 * - use the same caching, batch and committed-capacity assumptions.
 *
 * The currently selected model is the comparison baseline,
 * not one of the three alternatives.
 */
export function recommendModels(
  line: WorkloadLine,
  limit = 3,
): ModelRecommendation[] {
  validateLine(line);

  if (!Number.isInteger(limit) || limit < 1 || limit > 10) {
    throw new Error("Recommendation limit must be an integer between 1 and 10.");
  }

  const current = getModel(line.modelId);
  const maxTier = MAX_TIER[line.task][line.quality];

  const flags: Flags = {
    cache: true,
    batch: true,
  };

  const committedFactor = 1 - ASSUMPTIONS.committedDiscount;

  const currentMonthlyCost =
    line.requestsPerMonth *
    perRequestCost(current, line, flags) *
    committedFactor;

  if (currentMonthlyCost <= 0) {
    return [];
  }

  return MODELS
    .filter(
      (model) =>
        model.tierVerified &&
        model.tier <= maxTier &&
        model.id !== current.id,
    )
    .map((model) => {
      const estimatedMonthlyCost =
        line.requestsPerMonth *
        perRequestCost(model, line, flags) *
        committedFactor;

      const savingsMonthly =
        currentMonthlyCost - estimatedMonthlyCost;

      let qualityTradeoff: string;

      if (model.tier > current.tier) {
        qualityTradeoff =
          "Lower capability than your current model, but within your selected quality requirement.";
      } else if (model.tier < current.tier) {
        qualityTradeoff =
          "Higher capability tier than your current model.";
      } else {
        qualityTradeoff =
          "Same quality tier as your current model.";
      }

      return {
        modelId: model.modelId,
        catalogId: model.id,
        name: model.name,
        provider: model.provider,
        tier: model.tier,
        inputPerM: model.inputPerM,
        outputPerM: model.outputPerM,
        estimatedMonthlyCost,
        currentModelMonthlyCost: currentMonthlyCost,
        savingsMonthly,
        savingsPercent:
          (savingsMonthly / currentMonthlyCost) * 100,
        qualityTradeoff,
        sourceUrl: model.sourceUrl,
      };
    })
    .filter((recommendation) => recommendation.savingsMonthly > 0)
    .sort(
      (a, b) =>
        a.estimatedMonthlyCost - b.estimatedMonthlyCost ||
        a.name.localeCompare(b.name),
    )
    .slice(0, limit);
}
