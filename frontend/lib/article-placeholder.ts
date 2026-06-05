export type PlaceholderCategory =
  | "ai"
  | "nvidia"
  | "semiconductor"
  | "apple"
  | "finance"
  | "news";

const PLACEHOLDER_POOLS: Record<PlaceholderCategory, string[]> = {
  ai: [
    "/placeholders/ai-1.svg",
    "/placeholders/ai-2.svg",
    "/placeholders/ai-3.svg",
    "/placeholders/ai-4.svg",
  ],
  nvidia: [
    "/placeholders/nvidia-1.svg",
    "/placeholders/nvidia-2.svg",
    "/placeholders/nvidia-3.svg",
    "/placeholders/nvidia-4.svg",
  ],
  semiconductor: [
    "/placeholders/semiconductor-1.svg",
    "/placeholders/semiconductor-2.svg",
    "/placeholders/semiconductor-3.svg",
    "/placeholders/semiconductor-4.svg",
  ],
  apple: [
    "/placeholders/apple-1.svg",
    "/placeholders/apple-2.svg",
    "/placeholders/apple-3.svg",
    "/placeholders/apple-4.svg",
  ],
  finance: [
    "/placeholders/finance-1.svg",
    "/placeholders/finance-2.svg",
    "/placeholders/finance-3.svg",
    "/placeholders/finance-4.svg",
  ],
  news: [
    "/placeholders/news-1.svg",
    "/placeholders/news-2.svg",
    "/placeholders/news-3.svg",
    "/placeholders/news-4.svg",
  ],
};

const CATEGORY_RULES: Array<{
  category: PlaceholderCategory;
  patterns: RegExp[];
}> = [
  {
    category: "ai",
    patterns: [
      /\bai\b/i,
      /artificial intelligence/i,
      /machine learning/i,
      /\bllm\b/i,
      /chatgpt/i,
      /openai/i,
      /deep learning/i,
      /neural/i,
      /anthropic/i,
      /gemini\b/i,
    ],
  },
  {
    category: "nvidia",
    patterns: [/nvidia/i, /\bgeforce\b/i, /\bcuda\b/i, /jensen huang/i, /\bh100\b/i, /\bblackwell\b/i],
  },
  {
    category: "semiconductor",
    patterns: [
      /semiconductor/i,
      /\bchip\b/i,
      /\bgpu\b/i,
      /tsmc/i,
      /\bintel\b/i,
      /\bamd\b/i,
      /silicon/i,
      /microprocessor/i,
      /foundry/i,
    ],
  },
  {
    category: "apple",
    patterns: [
      /\bapple\b/i,
      /iphone/i,
      /\bios\b/i,
      /macbook/i,
      /ipad/i,
      /wwdc/i,
      /app store/i,
      /airpods/i,
    ],
  },
  {
    category: "finance",
    patterns: [
      /finance/i,
      /\bstock\b/i,
      /market/i,
      /trading/i,
      /nasdaq/i,
      /s&p/i,
      /invest/i,
      /wall street/i,
      /earnings/i,
      /crypto/i,
      /bitcoin/i,
      /fed\b/i,
      /treasury/i,
    ],
  },
];

function matchCategory(text: string): PlaceholderCategory | null {
  for (const rule of CATEGORY_RULES) {
    if (rule.patterns.some((pattern) => pattern.test(text))) {
      return rule.category;
    }
  }
  return null;
}

export function detectPlaceholderCategory(
  keyword: string | null | undefined,
  title: string,
  source: string
): PlaceholderCategory {
  if (keyword?.trim()) {
    const fromKeyword = matchCategory(keyword.trim());
    if (fromKeyword) return fromKeyword;
  }

  const fromArticle = matchCategory(`${title} ${source}`);
  if (fromArticle) return fromArticle;

  return "news";
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

class CategoryPicker {
  private queues = new Map<PlaceholderCategory, string[]>();

  pick(category: PlaceholderCategory): string {
    let queue = this.queues.get(category);
    if (!queue?.length) {
      queue = shuffle([...PLACEHOLDER_POOLS[category]]);
      this.queues.set(category, [...queue]);
    }

    const picked = queue.pop();
    if (!picked) {
      return PLACEHOLDER_POOLS[category][0];
    }

    this.queues.set(category, queue);
    return picked;
  }
}

export function assignPlaceholdersForPage(
  articles: Array<{ url: string; title: string; source: string }>,
  searchKeyword?: string | null
): Map<string, string> {
  const assignments = new Map<string, string>();
  const picker = new CategoryPicker();

  for (const article of articles) {
    const category = detectPlaceholderCategory(
      searchKeyword,
      article.title,
      article.source
    );
    assignments.set(article.url, picker.pick(category));
  }

  return assignments;
}

export function getPlaceholderSrc(
  keyword: string | null | undefined,
  title: string,
  source: string
): string {
  const category = detectPlaceholderCategory(keyword, title, source);
  const pool = PLACEHOLDER_POOLS[category];
  return pool[Math.floor(Math.random() * pool.length)];
}
