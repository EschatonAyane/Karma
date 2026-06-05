import { writeFileSync, mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const dir = join(dirname(fileURLToPath(import.meta.url)), "../public/placeholders");
mkdirSync(dir, { recursive: true });

const variants = {
  "ai-1": { bg: ["#0f172a", "#1e1b4b", "#0c4a6e"], accent: "#22d3ee", label: "NEURAL NETWORKS", motif: "network" },
  "ai-2": { bg: ["#1a1033", "#312e81", "#4c1d95"], accent: "#c084fc", label: "MACHINE LEARNING", motif: "brain" },
  "ai-3": { bg: ["#0c1222", "#164e63", "#0e7490"], accent: "#2dd4bf", label: "DEEP LEARNING", motif: "streams" },
  "ai-4": { bg: ["#111827", "#1f2937", "#374151"], accent: "#60a5fa", label: "GENERATIVE AI", motif: "spark" },
  "nvidia-1": { bg: ["#0a0f0a", "#14532d", "#052e16"], accent: "#76ff03", label: "GPU COMPUTING", motif: "gpu" },
  "nvidia-2": { bg: ["#0f172a", "#14532d", "#1e3a2f"], accent: "#4ade80", label: "AI ACCELERATORS", motif: "tensor" },
  "nvidia-3": { bg: ["#111827", "#166534", "#0f172a"], accent: "#86efac", label: "DATACENTER AI", motif: "rack" },
  "nvidia-4": { bg: ["#052e16", "#134e4a", "#0f172a"], accent: "#bbf7d0", label: "CUDA PLATFORM", motif: "grid" },
  "semiconductor-1": { bg: ["#0f172a", "#134e4a"], accent: "#2dd4bf", label: "SEMICONDUCTORS", motif: "chip" },
  "semiconductor-2": { bg: ["#1e1b4b", "#312e81"], accent: "#818cf8", label: "SILICON WAFER", motif: "wafer" },
  "semiconductor-3": { bg: ["#0f172a", "#1e293b"], accent: "#38bdf8", label: "MICROCHIPS", motif: "pcb" },
  "semiconductor-4": { bg: ["#172554", "#1e3a8a"], accent: "#93c5fd", label: "PROCESSORS", motif: "die" },
  "apple-1": { bg: ["#111827", "#1e3a5f"], accent: "#38bdf8", label: "TECH & MOBILE", motif: "phone" },
  "apple-2": { bg: ["#1f2937", "#374151"], accent: "#e2e8f0", label: "SMART DEVICES", motif: "laptop" },
  "apple-3": { bg: ["#0f172a", "#334155"], accent: "#94a3b8", label: "CONSUMER TECH", motif: "tablet" },
  "apple-4": { bg: ["#1e293b", "#475569"], accent: "#cbd5e1", label: "MOBILE ECOSYSTEM", motif: "watch" },
  "finance-1": { bg: ["#0f172a", "#14532d"], accent: "#34d399", label: "FINANCE & MARKETS", motif: "chart" },
  "finance-2": { bg: ["#1c1917", "#422006"], accent: "#fbbf24", label: "WALL STREET", motif: "candles" },
  "finance-3": { bg: ["#0f172a", "#1e3a5f"], accent: "#60a5fa", label: "GLOBAL MARKETS", motif: "globe" },
  "finance-4": { bg: ["#14532d", "#0f172a"], accent: "#4ade80", label: "INVESTING", motif: "coins" },
  "news-1": { bg: ["#0f172a", "#1e293b"], accent: "#38bdf8", label: "BREAKING NEWS", motif: "paper" },
  "news-2": { bg: ["#1e1b4b", "#312e81"], accent: "#a78bfa", label: "HEADLINES", motif: "broadcast" },
  "news-3": { bg: ["#0c4a6e", "#0f172a"], accent: "#7dd3fc", label: "WORLD NEWS", motif: "globe-news" },
  "news-4": { bg: ["#1f2937", "#111827"], accent: "#f472b6", label: "LATEST STORIES", motif: "stack" },
};

function motifSvg(motif, accent) {
  const m = {
    network: `<circle cx="400" cy="210" r="22" fill="${accent}"/><g stroke="${accent}" stroke-width="2" opacity=".7"><line x1="400" y1="210" x2="260" y2="130"/><line x1="400" y1="210" x2="540" y2="130"/><line x1="400" y1="210" x2="230" y2="290"/><line x1="400" y1="210" x2="570" y2="290"/></g><g fill="${accent}" opacity=".8"><circle cx="260" cy="130" r="14"/><circle cx="540" cy="130" r="14"/><circle cx="230" cy="290" r="12"/><circle cx="570" cy="290" r="12"/></g>`,
    brain: `<path d="M330 180c30-40 110-40 140 0 25 35 10 90-70 100-80-10-95-65-70-100z" fill="${accent}" opacity=".25" stroke="${accent}" stroke-width="3"/><path d="M360 200c20-20 60-20 80 0M350 240h100" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>`,
    streams: `<g stroke="${accent}" stroke-width="3" opacity=".8"><path d="M180 300c60-120 120-60 180-150s120-30 180 90"/><path d="M160 330c80-80 140-40 200-120s150-20 220 80" opacity=".6"/></g>`,
    spark: `<path d="M400 120l30 90 95 10-70 60 20 95-75-45-75 45 20-95-70-60 95-10z" fill="${accent}" opacity=".75"/>`,
    gpu: `<rect x="310" y="130" width="180" height="160" rx="14" fill="#1e293b" stroke="${accent}" stroke-width="4"/><rect x="335" y="155" width="130" height="110" rx="8" fill="#0f172a" stroke="${accent}" stroke-width="2" opacity=".6"/><g fill="${accent}"><rect x="270" y="160" width="28" height="10" rx="2"/><rect x="270" y="190" width="28" height="10" rx="2"/><rect x="270" y="220" width="28" height="10" rx="2"/><rect x="502" y="160" width="28" height="10" rx="2"/><rect x="502" y="190" width="28" height="10" rx="2"/><rect x="502" y="220" width="28" height="10" rx="2"/></g>`,
    tensor: `<g fill="${accent}" opacity=".7"><rect x="280" y="160" width="50" height="50" rx="6"/><rect x="350" y="160" width="50" height="50" rx="6"/><rect x="420" y="160" width="50" height="50" rx="6"/><rect x="315" y="230" width="50" height="50" rx="6"/><rect x="385" y="230" width="50" height="50" rx="6"/></g>`,
    rack: `<g stroke="${accent}" stroke-width="3" fill="#1e293b"><rect x="300" y="110" width="200" height="220" rx="8"/><line x1="320" y1="150" x2="480" y2="150"/><line x1="320" y1="190" x2="480" y2="190"/><line x1="320" y1="230" x2="480" y2="230"/><line x1="320" y1="270" x2="480" y2="270"/></g>`,
    grid: `<g stroke="${accent}" stroke-width="2" opacity=".65">${Array.from({length:6},(_,r)=>Array.from({length:10},(_,c)=>`<rect x="${220+c*36}" y="${120+r*36}" width="28" height="28" rx="4" fill="${accent}" opacity="${0.15+(r+c)%3*0.1}"/>`).join('')).join('')}</g>`,
    chip: `<rect x="320" y="140" width="160" height="140" rx="10" fill="#1e293b" stroke="${accent}" stroke-width="3"/><rect x="345" y="165" width="110" height="90" rx="6" fill="#0f172a" stroke="${accent}" stroke-width="2"/>`,
    wafer: `<circle cx="400" cy="210" r="95" fill="#1e293b" stroke="${accent}" stroke-width="3"/><g stroke="${accent}" stroke-width="1" opacity=".5">${Array.from({length:5},(_,i)=>`<rect x="${330+i*18}" y="150" width="14" height="120" rx="2" fill="${accent}" opacity=".15"/>`).join('')}</g>`,
    pcb: `<rect x="290" y="120" width="220" height="180" rx="8" fill="#1e293b" stroke="${accent}" stroke-width="2"/><g stroke="${accent}" opacity=".7"><path d="M320 150h160M320 190h120M320 230h150M360 150v120"/></g>`,
    die: `<rect x="350" y="160" width="100" height="100" fill="${accent}" opacity=".2" stroke="${accent}" stroke-width="3"/><g stroke="${accent}" stroke-width="1.5">${Array.from({length:4},(_,i)=>`<line x1="350" y1="${180+i*20}" x2="450" y2="${180+i*20}"/><line x1="${370+i*20}" y1="160" x2="${370+i*20}" y2="260"/>`).join('')}</g>`,
    phone: `<rect x="355" y="90" width="90" height="240" rx="18" fill="#334155" stroke="${accent}" stroke-width="3"/><rect x="370" y="115" width="60" height="185" rx="6" fill="${accent}" opacity=".35"/>`,
    laptop: `<rect x="260" y="200" width="280" height="18" rx="4" fill="#475569"/><path d="M290 200L310 120h180l20 80z" fill="#334155" stroke="${accent}" stroke-width="3"/><rect x="320" y="135" width="160" height="55" rx="4" fill="${accent}" opacity=".3"/>`,
    tablet: `<rect x="310" y="110" width="180" height="240" rx="16" fill="#334155" stroke="${accent}" stroke-width="3"/><rect x="330" y="135" width="140" height="190" rx="8" fill="${accent}" opacity=".3"/>`,
    watch: `<rect x="355" y="150" width="90" height="120" rx="22" fill="#334155" stroke="${accent}" stroke-width="3"/><circle cx="400" cy="210" r="38" fill="${accent}" opacity=".25"/><rect x="330" y="188" width="40" height="12" rx="4" fill="#475569"/><rect x="430" y="188" width="40" height="12" rx="4" fill="#475569"/>`,
    chart: `<path d="M180 300 L280 230 L380 260 L480 170 L580 200 L620 150" stroke="${accent}" stroke-width="5" fill="none" stroke-linecap="round"/><g fill="${accent}"><circle cx="280" cy="230" r="8"/><circle cx="480" cy="170" r="8"/><circle cx="620" cy="150" r="8"/></g>`,
    candles: `<g fill="${accent}">${[0,1,2,3,4,5,6,7].map(i=>`<rect x="${270+i*40}" y="${200+(i%3)*20}" width="16" height="${80-(i%4)*15}" rx="2" opacity="${0.5+(i%3)*0.15}"/>`).join('')}</g>`,
    globe: `<circle cx="400" cy="210" r="80" fill="none" stroke="${accent}" stroke-width="3"/><ellipse cx="400" cy="210" rx="80" ry="30" stroke="${accent}" stroke-width="2" opacity=".6"/><ellipse cx="400" cy="210" rx="30" ry="80" stroke="${accent}" stroke-width="2" opacity=".6"/>`,
    coins: `<g fill="${accent}" opacity=".8"><circle cx="340" cy="230" r="42"/><circle cx="410" cy="200" r="48"/><circle cx="470" cy="240" r="38"/></g><g stroke="#0f172a" stroke-width="3" fill="none"><circle cx="340" cy="230" r="42"/><circle cx="410" cy="200" r="48"/><circle cx="470" cy="240" r="38"/></g>`,
    paper: `<rect x="270" y="100" width="260" height="220" rx="10" fill="#334155" stroke="${accent}" stroke-width="2"/><rect x="295" y="125" width="210" height="45" rx="6" fill="${accent}" opacity=".7"/><rect x="295" y="185" width="160" height="8" rx="4" fill="#94a3b8" opacity=".6"/><rect x="295" y="205" width="190" height="8" rx="4" fill="#94a3b8" opacity=".5"/><rect x="295" y="225" width="175" height="8" rx="4" fill="#94a3b8" opacity=".5"/>`,
    broadcast: `<circle cx="400" cy="220" r="55" fill="${accent}" opacity=".2" stroke="${accent}" stroke-width="3"/><path d="M400 175v90M355 220h90" stroke="${accent}" stroke-width="4" stroke-linecap="round"/><path d="M250 220c0-80 70-130 150-130s150 50 150 130" stroke="${accent}" stroke-width="3" fill="none" opacity=".5"/>`,
    "globe-news": `<circle cx="400" cy="210" r="70" stroke="${accent}" stroke-width="3" fill="${accent}" opacity=".15"/><path d="M330 210h140M400 140v140" stroke="${accent}" stroke-width="2"/><circle cx="400" cy="210" r="70" fill="none" stroke="${accent}" stroke-width="2" opacity=".5"/>`,
    stack: `<rect x="300" y="170" width="200" height="28" rx="6" fill="${accent}" opacity=".85"/><rect x="310" y="205" width="200" height="28" rx="6" fill="${accent}" opacity=".65"/><rect x="320" y="240" width="200" height="28" rx="6" fill="${accent}" opacity=".45"/>`,
  };
  return m[motif] ?? m.network;
}

for (const [name, v] of Object.entries(variants)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450" fill="none">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="800" y2="450" gradientUnits="userSpaceOnUse">
      <stop stop-color="${v.bg[0]}"/>
      <stop offset="1" stop-color="${v.bg[1] ?? v.bg[0]}"/>
    </linearGradient>
  </defs>
  <rect width="800" height="450" fill="url(#bg)"/>
  ${motifSvg(v.motif, v.accent)}
  <text x="400" y="400" text-anchor="middle" fill="#94a3b8" font-family="system-ui,sans-serif" font-size="17" font-weight="600" letter-spacing="0.18em">${v.label}</text>
</svg>`;
  writeFileSync(join(dir, `${name}.svg`), svg);
  console.log("wrote", `${name}.svg`);
}
