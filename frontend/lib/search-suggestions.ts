export const SEARCH_SUGGESTIONS = ["AI", "NVIDIA", "Apple"] as const;

export type SearchSuggestion = (typeof SEARCH_SUGGESTIONS)[number];
