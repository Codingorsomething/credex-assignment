
import { getModel } from "./engine";
import type { QualityReq, TaskType, WorkloadLine } from "./workload";const TASK_TYPES: TaskType[] = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
];

const QUALITY_LEVELS: QualityReq[] = [
  "frontier",
  "good_enough",
  "cheapest",
];

export interface ValidationResult {
  success: boolean;
  data?: WorkloadLine[];
  errors: string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function validateWorkloadLines(
  value: unknown,
): ValidationResult {
  const errors: string[] = [];

  if (!Array.isArray(value)) {
    return {
      success: false,
      errors: ["Expected an array of workload lines."],
    };
  }

  if (value.length === 0 || value.length > 50) {
    return {
      success: false,
      errors: ["Workload must contain between 1 and 50 lines."],
    };
  }

  const validatedLines: WorkloadLine[] = [];

  value.forEach((line, index) => {
    const prefix = `Line ${index + 1}`;

    if (!isRecord(line)) {
      errors.push(`${prefix}: Expected an object.`);
      return;
    }

    const requiredStrings = ["id", "modelId"] as const;

    for (const field of requiredStrings) {
      if (
        typeof line[field] !== "string" ||
        line[field].trim().length === 0
      ) {
        errors.push(`${prefix}: ${field} must be a non-empty string.`);
      }
    }
    if (
  typeof line.modelId === "string" &&
  line.modelId.trim() !== ""
) {
  try {
    getModel(line.modelId);
  } catch {
    errors.push(`${prefix}: Unknown model ID.`);
  }
}

    const numericFields = [
      "requestsPerMonth",
      "inputTokens",
      "outputTokens",
      "cachedPrefixShare",
      "batchableShare",
    ] as const;

    for (const field of numericFields) {
      const number = line[field];

      if (typeof number !== "number" || !Number.isFinite(number)) {
        errors.push(`${prefix}: ${field} must be a finite number.`);
      } else if (number < 0) {
        errors.push(`${prefix}: ${field} cannot be negative.`);
      }
    }

    for (const field of ["cachedPrefixShare", "batchableShare"] as const) {
      const number = line[field];

      if (
        typeof number === "number" &&
        Number.isFinite(number) &&
        (number < 0 || number > 1)
      ) {
        errors.push(`${prefix}: ${field} must be between 0 and 1.`);
      }
    }

    if (!TASK_TYPES.includes(line.task as TaskType)) {
      errors.push(`${prefix}: Invalid task type.`);
    }

    if (!QUALITY_LEVELS.includes(line.quality as QualityReq)) {
      errors.push(`${prefix}: Invalid quality requirement.`);
    }

    if (
      typeof line.id === "string" &&
      line.id.trim() !== "" &&
      typeof line.modelId === "string" &&
      line.modelId.trim() !== "" &&
      numericFields.every(
        (field) =>
          typeof line[field] === "number" &&
          Number.isFinite(line[field]) &&
          (line[field] as number) >= 0,
      ) &&
      ["cachedPrefixShare", "batchableShare"].every(
        (field) =>
          typeof line[field as keyof typeof line] === "number" &&
          (line[field as keyof typeof line] as number) <= 1,
      ) &&
      TASK_TYPES.includes(line.task as TaskType) &&
      QUALITY_LEVELS.includes(line.quality as QualityReq)
    ) {
      validatedLines.push({
        id: line.id,
        modelId: line.modelId,
        requestsPerMonth: line.requestsPerMonth as number,
        inputTokens: line.inputTokens as number,
        outputTokens: line.outputTokens as number,
        task: line.task as TaskType,
        quality: line.quality as QualityReq,
        cachedPrefixShare: line.cachedPrefixShare as number,
        batchableShare: line.batchableShare as number,
      });
    }
  });

  if (errors.length > 0) {
    return { success: false, errors };
  }

  return {
    success: true,
    data: validatedLines,
    errors: [],
  };
}
