
export type TaskType =
  | "chat"
  | "classification"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";

export type QualityReq =
  | "frontier"
  | "good_enough"
  | "cheapest";

export interface WorkloadLine {
  id: string;
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  quality: QualityReq;
  cachedPrefixShare: number;
  batchableShare: number;
}
