
export type Provider =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "groq";

export type Tier = 1 | 2 | 3 | 4;

export interface ModelPrice {
  id: string;
  modelId: string;
  provider: Provider;
  name: string;
  tier: Tier;
  tierVerified: boolean;

  inputPerM: number;
  outputPerM: number;

  cacheReadPerM?: number;
  cacheWritePerM?: number;

  // Optional pricing for long-context requests
  longContextThreshold?: number;
  longContextInputPerM?: number;
  longContextOutputPerM?: number;
  longContextCacheReadPerM?: number;
  longContextCacheWritePerM?: number;

  batchDiscount?: number;
  batchStacksWithCache: boolean;

  openWeight?: boolean;
  apiPlatform?: string;

  priceCheckedOn: string;
  sourceUrl: string;
}
