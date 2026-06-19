/**
 * In-memory news deduplication via title clustering.
 *
 * Algorithm (see deduplicateArticles):
 * 1. Normalize titles (case, punctuation, accents).
 * 2. Tokenize with stop-word removal; build word + bigram sets.
 * 3. Extract semantic keys (numbers, entity-like tokens).
 * 4. Greedy union-find clustering: pair articles when combined similarity
 *    meets threshold AND minimum overlap gates (avoids false positives).
 * 5. Per cluster, pick primary by source tier, then image, then recency.
 * 6. Attach alternate sources for UI coverage links.
 */

export type DeduplicableArticle = {
  title: string;
  source: string;
  link: string;
  publishedAt: string;
  image: string | null;
  summary?: string | null;
  feedSource?: string;
  feedSourceLabel?: string;
};

export type AlternateSource = {
  title: string;
  source: string;
  link: string;
  publishedAt: string;
};

export type DeduplicatedArticle = DeduplicableArticle & {
  alternateSources: AlternateSource[];
  clusterSize: number;
};

export type DeduplicationConfig = {
  /** Combined similarity threshold in [0, 1]. Default 0.55 */
  threshold: number;
  /** Minimum shared significant tokens required (unless entity+number match). */
  minSharedTokens: number;
};

export type DeduplicationStats = {
  fetched: number;
  clusters: number;
  removed: number;
  returned: number;
};

const DEFAULT_CONFIG: DeduplicationConfig = {
  threshold: 0.55,
  minSharedTokens: 2,
};

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "but",
  "in",
  "on",
  "at",
  "to",
  "for",
  "of",
  "with",
  "by",
  "from",
  "as",
  "is",
  "was",
  "are",
  "were",
  "be",
  "been",
  "being",
  "have",
  "has",
  "had",
  "do",
  "does",
  "did",
  "will",
  "would",
  "could",
  "should",
  "may",
  "might",
  "must",
  "shall",
  "can",
  "need",
  "it",
  "its",
  "this",
  "that",
  "these",
  "those",
  "i",
  "you",
  "he",
  "she",
  "we",
  "they",
  "what",
  "which",
  "who",
  "whom",
  "when",
  "where",
  "why",
  "how",
  "all",
  "each",
  "every",
  "both",
  "few",
  "more",
  "most",
  "other",
  "some",
  "such",
  "no",
  "nor",
  "not",
  "only",
  "own",
  "same",
  "so",
  "than",
  "too",
  "very",
  "just",
  "about",
  "into",
  "through",
  "during",
  "before",
  "after",
  "above",
  "below",
  "up",
  "down",
  "out",
  "off",
  "over",
  "under",
  "again",
  "further",
  "then",
  "once",
  "here",
  "there",
  "s",
  "t",
  "re",
  "ve",
  "ll",
  "d",
  "m",
  "new",
  "latest",
  "report",
  "reports",
  "reported",
  "say",
  "says",
  "said",
  "announces",
  "announced",
  "announce",
  "unveils",
  "unveiled",
  "unveil",
  "introduces",
  "introduced",
  "introduce",
  "launches",
  "launched",
  "launch",
  "next",
  "generation",
]);

/** Canonical forms for synonymous product/event terms in headlines. */
const SYNONYM_GROUPS: string[][] = [
  ["chip", "accelerator", "processor", "gpu", "silicon", "soc"],
  ["iphone", "smartphone", "handset"],
  ["earnings", "profit", "revenue", "results"],
  ["merger", "acquisition", "takeover", "buyout"],
  ["stock", "shares", "equity"],
  ["fed", "federal", "reserve", "fomc"],
];

const SYNONYM_LOOKUP = new Map<string, string>(
  SYNONYM_GROUPS.flatMap((group) => {
    const canonical = group[0];
    return group.map((word) => [word, canonical]);
  }),
);

/** Higher = preferred as primary article. */
const SOURCE_TIERS: Array<{ pattern: RegExp; score: number }> = [
  { pattern: /\breuters\b/i, score: 100 },
  { pattern: /\bassociated press\b|\bap news\b|\b(?:^|\s)ap(?:\s|$)/i, score: 99 },
  { pattern: /\bbloomberg\b/i, score: 98 },
  { pattern: /\bfinancial times\b|\bft\.com\b|\b(?:^|\s)ft(?:\s|$)/i, score: 97 },
  { pattern: /\bwall street journal\b|\bwsj\b/i, score: 96 },
  { pattern: /\bcnbc\b/i, score: 95 },
  { pattern: /\bbbc\b/i, score: 94 },
  { pattern: /\bthe guardian\b|\bguardian\b/i, score: 93 },
  { pattern: /\bnew york times\b|\bnytimes\b|\bnyt\b/i, score: 92 },
  { pattern: /\bwashington post\b/i, score: 91 },
  { pattern: /\bthe economist\b|\beconomist\b/i, score: 90 },
  { pattern: /\bmarketwatch\b/i, score: 88 },
  { pattern: /\byahoo finance\b|\byahoo\b/i, score: 70 },
  { pattern: /\bmsn\b/i, score: 65 },
  { pattern: /\bbenzinga\b/i, score: 60 },
];

type TitleFeatures = {
  tokens: Set<string>;
  bigrams: Set<string>;
  semanticKeys: Set<string>;
  numbers: Set<string>;
};

function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function canonicalToken(word: string): string {
  return SYNONYM_LOOKUP.get(word) ?? word;
}

function tokenize(title: string): string[] {
  return normalizeTitle(title)
    .split(" ")
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w))
    .map(canonicalToken);
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 1;
  if (a.size === 0 || b.size === 0) return 0;

  let intersection = 0;
  for (const item of a) {
    if (b.has(item)) intersection += 1;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function bigrams(tokens: string[]): Set<string> {
  const result = new Set<string>();
  for (let i = 0; i < tokens.length - 1; i += 1) {
    result.add(`${tokens[i]} ${tokens[i + 1]}`);
  }
  return result;
}

function extractFeatures(title: string): TitleFeatures {
  const norm = normalizeTitle(title);
  const tokens = tokenize(title);
  const tokenSet = new Set(tokens);

  const numbers = new Set<string>();
  for (const match of norm.matchAll(/\b\d{1,4}\b/g)) {
    numbers.add(match[0]);
  }

  const semanticKeys = new Set<string>(tokens);
  for (const n of numbers) {
    semanticKeys.add(`#${n}`);
  }

  return {
    tokens: tokenSet,
    bigrams: bigrams(tokens),
    semanticKeys,
    numbers,
  };
}

function countShared(a: Set<string>, b: Set<string>): number {
  let count = 0;
  for (const item of a) {
    if (b.has(item)) count += 1;
  }
  return count;
}

function sourcePriority(source: string): number {
  for (const tier of SOURCE_TIERS) {
    if (tier.pattern.test(source)) return tier.score;
  }
  return 50;
}

function publishedTimestamp(publishedAt: string): number {
  if (!publishedAt) return 0;
  const ts = Date.parse(publishedAt);
  return Number.isNaN(ts) ? 0 : ts;
}

/**
 * Combined title similarity with semantic entity/number awareness.
 * Returns value in [0, 1].
 */
export function titleSimilarity(a: TitleFeatures, b: TitleFeatures): number {
  const tokenSim = jaccard(a.tokens, b.tokens);
  const bigramSim = jaccard(a.bigrams, b.bigrams);
  const semanticSim = jaccard(a.semanticKeys, b.semanticKeys);

  const sharedNumbers = countShared(a.numbers, b.numbers);
  const sharedTokens = countShared(a.tokens, b.tokens);

  let combined = Math.max(
    tokenSim,
    semanticSim * 0.85 + tokenSim * 0.15,
    bigramSim * 0.7 + tokenSim * 0.3,
  );

  if (sharedNumbers > 0 && sharedTokens >= 1) {
    combined = Math.min(1, combined + 0.12);
  }

  if (sharedNumbers >= 2) {
    combined = Math.min(1, combined + 0.08);
  }

  return combined;
}

function shouldCluster(
  a: TitleFeatures,
  b: TitleFeatures,
  similarity: number,
  config: DeduplicationConfig,
): boolean {
  if (similarity < config.threshold) return false;

  const sharedTokens = countShared(a.tokens, b.tokens);
  const sharedNumbers = countShared(a.numbers, b.numbers);
  const sharedSemantic = countShared(a.semanticKeys, b.semanticKeys);

  if (sharedTokens >= config.minSharedTokens) return true;
  if (sharedNumbers >= 1 && sharedSemantic >= 2) return true;
  if (similarity >= config.threshold + 0.15) return true;

  return false;
}

class UnionFind {
  private parent: number[];

  constructor(size: number) {
    this.parent = Array.from({ length: size }, (_, i) => i);
  }

  find(x: number): number {
    if (this.parent[x] !== x) {
      this.parent[x] = this.find(this.parent[x]);
    }
    return this.parent[x];
  }

  union(a: number, b: number): void {
    const rootA = this.find(a);
    const rootB = this.find(b);
    if (rootA !== rootB) {
      this.parent[rootB] = rootA;
    }
  }
}

function pickPrimaryIndex(
  articles: DeduplicableArticle[],
  indices: number[],
): number {
  let best = indices[0];
  let bestScore = -Infinity;

  for (const idx of indices) {
    const article = articles[idx];
    const score =
      sourcePriority(article.source) * 1_000_000 +
      (article.image ? 10_000 : 0) +
      publishedTimestamp(article.publishedAt);

    if (score > bestScore) {
      bestScore = score;
      best = idx;
    }
  }

  return best;
}

function sortAlternates(sources: AlternateSource[]): AlternateSource[] {
  return [...sources].sort((a, b) => {
    const diff = sourcePriority(b.source) - sourcePriority(a.source);
    if (diff !== 0) return diff;
    return publishedTimestamp(b.publishedAt) - publishedTimestamp(a.publishedAt);
  });
}

/** Human-readable coverage line for a cluster. */
export function formatCoverageLabel(
  primarySource: string,
  alternates: AlternateSource[],
): string | null {
  if (alternates.length === 0) return null;

  const uniqueSources = [
    ...new Set(
      alternates
        .map((a) => a.source.trim())
        .filter((s) => s && s.toLowerCase() !== primarySource.toLowerCase()),
    ),
  ];

  if (uniqueSources.length === 0) {
    const n = alternates.length;
    return n === 1
      ? "Also reported by 1 other source"
      : `Also reported by ${n} other sources`;
  }

  if (uniqueSources.length === 1) {
    return `Also reported by ${uniqueSources[0]}`;
  }

  if (uniqueSources.length === 2) {
    return `Also reported by ${uniqueSources[0]} and ${uniqueSources[1]}`;
  }

  const shown = uniqueSources.slice(0, 2).join(", ");
  const remaining = uniqueSources.length - 2;
  return `Also reported by ${shown} and ${remaining} other source${remaining === 1 ? "" : "s"}`;
}

export function parseDedupConfigFromEnv(): DeduplicationConfig {
  const thresholdRaw = process.env.NEWS_DEDUP_THRESHOLD;
  const threshold = thresholdRaw ? Number.parseFloat(thresholdRaw) : DEFAULT_CONFIG.threshold;

  return {
    threshold: Number.isFinite(threshold)
      ? Math.min(1, Math.max(0.2, threshold))
      : DEFAULT_CONFIG.threshold,
    minSharedTokens: DEFAULT_CONFIG.minSharedTokens,
  };
}

export function isDedupEnabled(): boolean {
  const flag = process.env.NEWS_DEDUP_ENABLED?.trim().toLowerCase();
  return flag !== "false" && flag !== "0";
}

export function deduplicateArticles<T extends DeduplicableArticle>(
  articles: T[],
  config: DeduplicationConfig = DEFAULT_CONFIG,
): { articles: (T & DeduplicatedArticle)[]; stats: DeduplicationStats } {
  const fetched = articles.length;
  if (fetched === 0) {
    return {
      articles: [],
      stats: { fetched: 0, clusters: 0, removed: 0, returned: 0 },
    };
  }

  const features = articles.map((a) => extractFeatures(a.title));
  const uf = new UnionFind(fetched);

  for (let i = 0; i < fetched; i += 1) {
    for (let j = i + 1; j < fetched; j += 1) {
      const sim = titleSimilarity(features[i], features[j]);
      if (shouldCluster(features[i], features[j], sim, config)) {
        uf.union(i, j);
      }
    }
  }

  const clusterMap = new Map<number, number[]>();
  for (let i = 0; i < fetched; i += 1) {
    const root = uf.find(i);
    const group = clusterMap.get(root) ?? [];
    group.push(i);
    clusterMap.set(root, group);
  }

  const clusters = [...clusterMap.values()];
  const duplicateClusters = clusters.filter((g) => g.length > 1).length;
  const removed = clusters.reduce((sum, g) => sum + Math.max(0, g.length - 1), 0);

  const result: (T & DeduplicatedArticle)[] = clusters.map((indices) => {
    const primaryIdx = pickPrimaryIndex(articles, indices);
    const primary = articles[primaryIdx];

    const alternates = sortAlternates(
      indices
        .filter((idx) => idx !== primaryIdx)
        .map((idx) => ({
          title: articles[idx].title,
          source: articles[idx].source,
          link: articles[idx].link,
          publishedAt: articles[idx].publishedAt,
        })),
    );

    return {
      ...primary,
      alternateSources: alternates,
      clusterSize: indices.length,
    };
  });

  result.sort(
    (a, b) => publishedTimestamp(b.publishedAt) - publishedTimestamp(a.publishedAt),
  );

  return {
    articles: result,
    stats: {
      fetched,
      clusters: duplicateClusters,
      removed,
      returned: result.length,
    },
  };
}
