export const TRENDING_TOPICS = [
  "AI",
  "NVIDIA",
  "Apple",
  "OpenAI",
  "Tesla",
  "Bitcoin",
  "Ukraine",
  "Climate",
  "SpaceX",
  "Election",
  "Healthcare",
  "Olympics",
] as const;

export type TrendingTopic = (typeof TRENDING_TOPICS)[number];
