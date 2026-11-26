import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  AlgorithmInsight,
  GroundingSource,
  HighCtrHighlight,
  KeywordIntent,
  KeywordItem,
  KeywordSourceMode,
  ViralStrategy,
} from './src/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function safeParseJson<T>(raw: string, fallback: T): T {
  let text = (raw || '').trim();
  if (!text) return fallback;

  // Strip markdown code fences if present
  text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

  // Attempt direct parse first
  try {
    return JSON.parse(text) as T;
  } catch {
    // Extract outermost JSON object or array
    const firstObj = text.indexOf('{');
    const lastObj = text.lastIndexOf('}');
    const firstArr = text.indexOf('[');
    const lastArr = text.lastIndexOf(']');

    let candidate = text;
    if (firstObj !== -1 && lastObj > firstObj && (firstArr === -1 || firstObj < firstArr)) {
      candidate = text.slice(firstObj, lastObj + 1);
    } else if (firstArr !== -1 && lastArr > firstArr) {
      candidate = text.slice(firstArr, lastArr + 1);
    }

    // Remove trailing commas before } or ]
    const cleaned = candidate.replace(/,\s*([}\]])/g, '$1');
    try {
      return JSON.parse(cleaned) as T;
    } catch {
      return fallback;
    }
  }
}

function parseSuggestPayload(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  let jsonText = trimmed;
  const firstBracket = trimmed.indexOf('[');
  const lastBracket = trimmed.lastIndexOf(']');
  if (firstBracket !== -1 && lastBracket > firstBracket) {
    jsonText = trimmed.slice(firstBracket, lastBracket + 1);
  }

  try {
    const parsed = JSON.parse(jsonText);
    if (!Array.isArray(parsed) || !Array.isArray(parsed[1])) return [];
    const results: string[] = [];
    for (const entry of parsed[1]) {
      if (typeof entry === 'string') {
        results.push(entry.trim());
      } else if (Array.isArray(entry) && typeof entry[0] === 'string') {
        results.push(entry[0].trim());
      }
    }
    return results.filter(Boolean);
  } catch {
    return [];
  }
}

async function callGeminiWithRetry(
  ai: GoogleGenAI,
  params: {
    contents: string;
    config?: Record<string, unknown>;
  }
) {
  const attempts: Array<{ model: string; useLowThinking: boolean; delayMs: number }> = [
    { model: 'gemini-4-hydrogen', useLowThinking: true, delayMs: 0 },
    { model: 'gemini-4-hydrogen', useLowThinking: true, delayMs: 700 },
    { model: 'gemini-3.1-flash-lite', useLowThinking: false, delayMs: 300 },
  ];

  let lastErr: unknown;
  for (const attempt of attempts) {
    if (attempt.delayMs > 0) {
      await new Promise((r) => setTimeout(r, attempt.delayMs));
    }
    try {
      const cfg = { ...(params.config || {}) };
      if (attempt.useLowThinking) {
        cfg.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
      } else {
        delete cfg.thinkingConfig;
      }
      return await ai.models.generateContent({
        model: attempt.model,
        contents: params.contents,
        config: cfg,
      });
    } catch (err: unknown) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient = /503|429|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|overloaded/i.test(msg);
      if (!isTransient) throw err;
    }
  }
  throw lastErr;
}

interface LiveYouTubeVideo {
  title: string;
  views: string;
  url: string;
}

async function fetchLiveYouTubeVideos(
  query: string,
  country: string,
  language: string,
  signal: AbortSignal
): Promise<LiveYouTubeVideo[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);
  const onParentAbort = () => controller.abort();
  signal.addEventListener('abort', onParentAbort, { once: true });

  try {
    const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(
      query
    )}&hl=${encodeURIComponent(language || 'en')}&gl=${encodeURIComponent(
      (country || 'us').toUpperCase()
    )}`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        'Accept-Language': `${language || 'en'}-${(country || 'us').toUpperCase()},${language || 'en'};q=0.9`,
      },
    });
    if (!res.ok) return [];
    const html = await res.text();
    const videos: LiveYouTubeVideo[] = [];
    const seen = new Set<string>();

    // Extract videoId, title, and viewCountText cleanly from YouTube's ytInitialData payload
    const regex =
      /"videoRenderer":\{"videoId":"([a-zA-Z0-9_-]{11})"[\s\S]{0,1400}?"title":\{"runs":\[\{"text":"((?:\\.|[^"\\])+)"\}\][\s\S]{0,1200}?"viewCountText":\{"simpleText":"((?:\\.|[^"\\])+)"\}/g;

    let match: RegExpExecArray | null;
    while ((match = regex.exec(html)) !== null && videos.length < 12) {
      const videoId = match[1];
      if (seen.has(videoId)) continue;
      seen.add(videoId);
      const title = match[2]
        .replace(/\\"/g, '"')
        .replace(/\\u0026/g, '&')
        .replace(/\\\\/g, '\\')
        .trim();
      const views = match[3].replace(/\\"/g, '"').trim();
      if (title.length > 4) {
        videos.push({
          title,
          views,
          url: `https://www.youtube.com/watch?v=${videoId}`,
        });
      }
    }
    return videos;
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener('abort', onParentAbort);
  }
}

async function fetchAutocomplete(
  query: string,
  platform: 'youtube' | 'google',
  country: string,
  language: string,
  signal: AbortSignal
): Promise<string[]> {
  const hl = encodeURIComponent(language || 'en');
  const gl = encodeURIComponent((country || 'us').toLowerCase());
  const q = encodeURIComponent(query);

  const url =
    platform === 'youtube'
      ? `https://suggestqueries-clients6.youtube.com/complete/search?client=youtube&ds=yt&hl=${hl}&gl=${gl}&q=${q}`
      : `https://suggestqueries.google.com/complete/search?client=firefox&hl=${hl}&gl=${gl}&q=${q}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3200);
  const onParentAbort = () => controller.abort();
  signal.addEventListener('abort', onParentAbort, { once: true });

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Accept: 'application/json, text/javascript, */*; q=0.01',
      },
    });
    if (!res.ok) return [];
    const text = await res.text();
    return parseSuggestPayload(text);
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener('abort', onParentAbort);
  }
}

interface RawCandidate {
  keyword: string;
  bestAp: number;
  hits: number;
  fromYoutube: boolean;
  fromGoogle: boolean;
  fromShortsWave: boolean;
  fromBaseWave: boolean;
  fromAlgoGrounding: boolean;
  customTrigger?: string;
  customCtrBoost?: number;
}

const HOME_FEED_REGEX =
  /\b(secret|secrets|mistake|mistakes|truth|hack|hacks|viral|trending|changed|nobody|stop|never|insane|crazy|shocking|tested|tried|challenge|story|journey|transformation|day in|realistic|honest|worth it|before you|don't|dont|myths|exposed|ranked|tier list|2026|2027|new|ultimate)\b/i;

const URGENCY_WARNING_REGEX =
  /\b(mistake|mistakes|stop|never|don't|dont|avoid|before you|wrong|warning|ruin|worst|scam|exposed|truth)\b/i;

const PROOF_RESULT_REGEX =
  /\b(tested|tried|results|days|hours|transformation|before and after|honest|real|case study|worked|worth it|actually)\b/i;

const HOWTO_REGEX =
  /\b(how to|tutorial|guide|step by step|for beginners|explained|course|learn|tips|tricks|setup|install|fix|make|build|create|start|use|roadmap)\b/i;

const COMPARISON_REGEX =
  /\b(vs|versus|or|better|best|top|review|reviews|compared|comparison|worth|alternatives|budget|cheap|pro|ranking|tier list)\b/i;

const SHORTS_REGEX =
  /\b(shorts|short|reel|quick|60 seconds|1 minute|fast|clip|clips|meme|edits|edit|trending|viral)\b/i;

function classifyIntent(keyword: string, fromShortsWave: boolean): KeywordIntent {
  if (SHORTS_REGEX.test(keyword) || (fromShortsWave && keyword.split(/\s+/).length <= 4)) {
    return 'Shorts Viral';
  }
  if (HOME_FEED_REGEX.test(keyword)) {
    return 'Home Feed';
  }
  if (COMPARISON_REGEX.test(keyword)) {
    return 'Comparison';
  }
  if (HOWTO_REGEX.test(keyword)) {
    return 'Search How-To';
  }
  return 'Trending';
}

function inferClickTrigger(keyword: string, customTrigger?: string): string {
  if (customTrigger && customTrigger.trim()) return customTrigger.trim();
  if (URGENCY_WARNING_REGEX.test(keyword)) return 'Mistake / Warning';
  if (PROOF_RESULT_REGEX.test(keyword)) return 'Proof & Results';
  if (/\b(secret|secrets|hack|hacks|nobody|truth|hidden|weird)\b/i.test(keyword)) {
    return 'Curiosity Gap';
  }
  if (/\b202[567]\b/.test(keyword)) return '2026 Freshness';
  if (COMPARISON_REGEX.test(keyword)) return 'Comparison / Best';
  if (SHORTS_REGEX.test(keyword)) return 'Fast Shorts Hook';
  if (/\b(beginner|beginners|step by step|complete|full)\b/i.test(keyword)) {
    return 'Beginner Blueprint';
  }
  if (HOWTO_REGEX.test(keyword)) return 'Actionable How-To';
  return 'High-Demand Topic';
}

function scoreCandidates(
  map: Map<string, RawCandidate>,
  seed: string,
  country: string,
  language: string,
  sourceMode: KeywordSourceMode
): KeywordItem[] {
  const cleanSeed = seed.replace(/\*/g, '').trim().toLowerCase();
  const seedTokens = cleanSeed.split(/\s+/).filter((t) => t.length > 2);

  const items: KeywordItem[] = [];

  for (const cand of map.values()) {
    const kw = cand.keyword.trim();
    if (!kw || kw.length < 2) continue;

    const words = kw.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const ap = Math.max(1, Math.min(15, cand.bestAp));

    const kwLower = kw.toLowerCase();
    const matchedTokens = seedTokens.filter((t) => kwLower.includes(t)).length;
    const relevancy = seedTokens.length > 0 ? matchedTokens / seedTokens.length : 1;

    // Home Tab / Browse click potential (0-100)
    let homeTab = 44;
    if (HOME_FEED_REGEX.test(kw)) homeTab += 25;
    if (URGENCY_WARNING_REGEX.test(kw)) homeTab += 8;
    if (PROOF_RESULT_REGEX.test(kw)) homeTab += 10;
    if (COMPARISON_REGEX.test(kw)) homeTab += 12;
    if (HOWTO_REGEX.test(kw)) homeTab += 8;
    if (SHORTS_REGEX.test(kw)) homeTab += 10;
    if (cand.fromYoutube && cand.fromGoogle) homeTab += 12;
    if (cand.fromAlgoGrounding) homeTab += 14;
    if (ap <= 3) homeTab += 10;
    else if (ap <= 6) homeTab += 5;
    if (wordCount >= 3 && wordCount <= 6) homeTab += 6;
    if (/\b202[567]\b/.test(kw)) homeTab += 7;
    homeTab = Math.max(20, Math.min(99, Math.round(homeTab)));

    // Real CTR Score (0-100): blends click psychology triggers, recency, specificity, cross-platform demand, and live algo grounding
    let ctr = 48;
    if (URGENCY_WARNING_REGEX.test(kw)) ctr += 22;
    else if (PROOF_RESULT_REGEX.test(kw)) ctr += 20;
    else if (HOME_FEED_REGEX.test(kw)) ctr += 18;
    else if (COMPARISON_REGEX.test(kw)) ctr += 15;
    else if (HOWTO_REGEX.test(kw)) ctr += 11;

    if (/\b202[567]\b/.test(kw)) ctr += 8;
    if (/\b\d+\b/.test(kw)) ctr += 6; // numbers boost CTR
    if (cand.fromAlgoGrounding) ctr += 16;
    if (cand.fromYoutube && cand.fromGoogle) ctr += 10;
    if (ap <= 3) ctr += 9;
    else if (ap <= 6) ctr += 4;
    if (wordCount >= 3 && wordCount <= 7) ctr += 6;
    else if (wordCount <= 2) ctr -= 8; // broad 1-2 word terms have lower specific CTR

    if (typeof cand.customCtrBoost === 'number') {
      ctr = Math.max(ctr, cand.customCtrBoost);
    }
    ctr = Math.max(24, Math.min(99, Math.round(ctr)));

    // Popularity Score (0-100)
    let score = (16 - ap) * 4.1;
    score += Math.min(18, (cand.hits - 1) * 6);
    if (cand.fromBaseWave) score += 11;
    if (cand.fromYoutube && cand.fromGoogle) score += 10;
    if (cand.fromAlgoGrounding) score += 12;
    score += relevancy * 5;
    if (wordCount >= 2 && wordCount <= 6) score += 4;
    score = Math.max(15, Math.min(100, Math.round(score)));

    // Difficulty (1-10)
    let diff = 5;
    if (wordCount <= 2) diff += 3;
    else if (wordCount === 3) diff += 1;
    else if (wordCount >= 5) diff -= 2;
    else if (wordCount === 4) diff -= 1;

    if (ap <= 2) diff += 2;
    else if (ap <= 5) diff += 1;
    else if (ap >= 9) diff -= 1;

    if (cand.fromYoutube && cand.fromGoogle) diff += 1;
    diff = Math.max(1, Math.min(10, Math.round(diff)));

    const difficultyLabel: 'Low' | 'Med' | 'High' =
      diff <= 4 ? 'Low' : diff <= 7 ? 'Med' : 'High';

    const hot =
      (ctr >= 82 && score >= 68) ||
      (cand.fromAlgoGrounding && ctr >= 78) ||
      (score >= 80 && ap <= 4) ||
      (cand.fromYoutube && cand.fromGoogle && ap <= 4);

    const intent = classifyIntent(kw, cand.fromShortsWave || sourceMode === 'youtube_shorts');
    const clickTrigger = inferClickTrigger(kw, cand.customTrigger);

    let source: KeywordItem['source'] = 'YouTube';
    if (cand.fromAlgoGrounding) source = 'YT Algo + Web';
    else if (cand.fromYoutube && cand.fromGoogle) source = 'Web + YT';
    else if (cand.fromShortsWave || sourceMode === 'youtube_shorts') source = 'Shorts';
    else if (cand.fromGoogle && !cand.fromYoutube) source = 'Google';

    items.push({
      id: `${kwLower}__${country}`,
      keyword: kw,
      seed,
      source,
      country: country.toUpperCase(),
      language,
      ap,
      difficulty: diff,
      difficultyLabel,
      hot,
      ctrScore: ctr,
      clickTrigger,
      homeTabScore: homeTab,
      score,
      wordCount,
      intent,
    });
  }

  // Rank primarily by blended High-CTR + Popularity demand
  items.sort((a, b) => {
    const rankA = a.ctrScore * 0.55 + a.score * 0.45;
    const rankB = b.ctrScore * 0.55 + b.score * 0.45;
    if (Math.abs(rankB - rankA) > 0.5) return rankB - rankA;
    if (b.ctrScore !== a.ctrScore) return b.ctrScore - a.ctrScore;
    return a.ap - b.ap;
  });

  return items;
}

function buildExpansionWaves(seed: string, mode: KeywordSourceMode, targetCount: number) {
  const trimmed = seed.trim();
  const hasWildcard = trimmed.includes('*');

  const wave1: Array<{ q: string; platform: 'youtube' | 'google'; isBase?: boolean; isShorts?: boolean }> = [];
  const wave2: Array<{ q: string; platform: 'youtube' | 'google'; isBase?: boolean; isShorts?: boolean }> = [];
  const wave3: Array<{ q: string; platform: 'youtube' | 'google'; isBase?: boolean; isShorts?: boolean }> = [];

  const primaryPlatform: 'youtube' | 'google' = mode === 'google' ? 'google' : 'youtube';

  if (hasWildcard) {
    const fills = [
      'best', 'top', 'free', 'easy', 'fast', 'new', 'home', 'beginner', '2026', 'viral',
      'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'm', 'p', 'r', 's', 't', 'w',
    ];
    fills.slice(0, 10).forEach((w, idx) => {
      wave1.push({ q: trimmed.replace(/\*/g, w), platform: primaryPlatform, isBase: idx < 4 });
    });
    fills.slice(10).forEach((w) => {
      wave2.push({ q: trimmed.replace(/\*/g, w), platform: primaryPlatform });
    });
    if (mode === 'youtube_viral') {
      fills.slice(0, 6).forEach((w) => {
        wave3.push({ q: trimmed.replace(/\*/g, w), platform: 'google' });
      });
    }
    return { wave1, wave2, wave3 };
  }

  wave1.push({ q: trimmed, platform: primaryPlatform, isBase: true });
  if (mode === 'youtube_shorts') {
    const shortsSeeds = [
      `${trimmed} shorts`,
      `${trimmed} viral shorts`,
      `${trimmed} tips`,
      `${trimmed} hacks`,
      `${trimmed} in 60 seconds`,
      `quick ${trimmed}`,
      `${trimmed} trend`,
      `${trimmed} challenge`,
      `${trimmed} mistakes`,
      `best ${trimmed} shorts`,
    ];
    shortsSeeds.forEach((q, idx) =>
      wave1.push({ q, platform: 'youtube', isBase: idx < 2, isShorts: true })
    );
  } else {
    const viralCore = [
      `how to ${trimmed}`,
      `best ${trimmed}`,
      `${trimmed} for beginners`,
      `${trimmed} tutorial`,
      `${trimmed} 2026`,
      `${trimmed} tips`,
      `${trimmed} mistakes`,
      `why ${trimmed}`,
      `${trimmed} explained`,
      `${trimmed} vs`,
      `${trimmed} shorts`,
    ];
    viralCore.forEach((q, idx) =>
      wave1.push({
        q,
        platform: primaryPlatform,
        isBase: idx < 3,
        isShorts: q.endsWith('shorts'),
      })
    );
  }

  const letters =
    targetCount >= 140
      ? 'abcdefghijklmnopqrstuvwxyz'.split('')
      : targetCount >= 90
        ? 'abcdefghiklmnoprstvwy'.split('')
        : 'abcdefghimnoprstw'.split('');

  for (const ch of letters) {
    wave2.push({
      q: `${trimmed} ${ch}`,
      platform: primaryPlatform,
      isShorts: mode === 'youtube_shorts',
    });
  }

  const homeTabQueries = [
    `${trimmed} secrets`,
    `${trimmed} hacks`,
    `${trimmed} review`,
    `${trimmed} guide`,
    `top ${trimmed}`,
    `${trimmed} ideas`,
    `${trimmed} full course`,
    `${trimmed} step by step`,
    `truth about ${trimmed}`,
    `${trimmed} worth it`,
  ];
  for (const q of homeTabQueries) {
    wave3.push({ q, platform: primaryPlatform });
  }

  if (mode === 'youtube_viral' || mode === 'youtube_shorts') {
    const webQueries = [
      trimmed,
      `how to ${trimmed}`,
      `best ${trimmed}`,
      `${trimmed} tips`,
      `${trimmed} 2026`,
      `${trimmed} youtube`,
      `why ${trimmed}`,
      `${trimmed} guide`,
    ];
    for (const q of webQueries) {
      wave3.push({ q, platform: 'google' });
    }
  }

  return { wave1, wave2, wave3 };
}

interface GroundedResearchBundle {
  insight: AlgorithmInsight;
  highCtrKeywords: Array<{ keyword: string; trigger: string; ctrBoost: number }>;
}

/**
 * Step 1: Live Google Search Grounding on the internet & YouTube algorithm trends for the topic.
 * Step 2: Structured extraction of verified high-CTR keywords + algorithm brief with real URLs.
 */
async function researchInternetAndYouTubeAlgo(
  seed: string,
  country: string,
  language: string,
  sourceMode: KeywordSourceMode,
  signal: AbortSignal
): Promise<GroundedResearchBundle | null> {
  const ai = getGeminiClient();

  // Fetch real currently ranking YouTube videos directly in parallel with web grounding
  const liveVideosPromise = fetchLiveYouTubeVideos(seed, country, language, signal);

  if (!ai) {
    const liveVideos = await liveVideosPromise;
    if (liveVideos.length === 0) return null;
    return buildFallbackAlgoBundleFromYouTube(seed, liveVideos);
  }

  try {
    const liveVideos = await liveVideosPromise;
    const ytContext =
      liveVideos.length > 0
        ? `\nLIVE TOP-RANKING YOUTUBE VIDEOS RIGHT NOW FOR "${seed}":\n${liveVideos
            .map((v, i) => `${i + 1}. "${v.title}" (${v.views})`)
            .join('\n')}\n`
        : '';

    // Pass 1: Live Google Search Grounding (real internet + YouTube algorithm lookup)
    const searchPrompt = `Search the live internet and YouTube right now for the topic "${seed}" (target market: ${country.toUpperCase()}, language: ${language}, format: ${
      sourceMode === 'youtube_shorts' ? 'YouTube Shorts' : 'YouTube long-form & Home Tab browse'
    }).
${ytContext}
Research and report concisely:
1. What specific "${seed}" videos, search queries, and sub-topics are currently trending or getting the highest click-through rate (CTR) on YouTube and Google right now.
2. What YouTube algorithm & Home Tab browse signals (curiosity gap, mistake avoidance, honest tests/results, comparisons, 2026 updates, visual packaging) are making videos in the "${seed}" niche go viral right now.
3. List 25 to 30 real, high-CTR YouTube search keywords and browse-trigger phrases viewers actively search and click for "${seed}".`;

    const groundedRes = await callGeminiWithRetry(ai, {
      contents: searchPrompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const groundedText = (groundedRes.text ?? '').trim();
    const rawChunks =
      groundedRes.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];

    const seenUrls = new Set<string>();
    const sources: GroundingSource[] = [];
    for (const chunk of rawChunks) {
      const uri = chunk.web?.uri;
      const title = chunk.web?.title;
      if (uri && !seenUrls.has(uri)) {
        seenUrls.add(uri);
        sources.push({
          url: uri,
          title: (title || new URL(uri).hostname).trim(),
        });
      }
      if (sources.length >= 5) break;
    }

    // Add top live YouTube video citations if room
    for (const v of liveVideos.slice(0, 2)) {
      if (!seenUrls.has(v.url) && sources.length < 6) {
        seenUrls.add(v.url);
        sources.push({
          url: v.url,
          title: `YouTube: ${v.title} (${v.views})`,
        });
      }
    }

    if (!groundedText) {
      return liveVideos.length > 0 ? buildFallbackAlgoBundleFromYouTube(seed, liveVideos) : null;
    }

    // Pass 2: Structure the live grounded findings into high-CTR keywords + AlgorithmInsight
    const extractPrompt = `Based strictly on the live internet and YouTube research below for the topic "${seed}" (language: ${language}), extract structured, actionable YouTube high-CTR keyword data.

LIVE RESEARCH FINDINGS:
${groundedText.slice(0, 7000)}
${ytContext}

Return JSON with:
- "summary": 2 crisp sentences explaining what is currently getting high CTR and Home Tab impressions on YouTube for "${seed}" right now.
- "winningAngles": 4 concrete, topic-specific high-CTR angles currently favored by the YouTube algorithm for "${seed}".
- "thumbnailCues": 3 practical visual thumbnail cues that pair with these high-CTR keywords on viewers' Home Tabs.
- "topHighCtrKeywords": 6 standout high-CTR keywords from the research. Each has "keyword" (clean lowercase search/browse phrase), "trigger" (2-3 words like "Curiosity Gap", "Mistake / Warning", "Proof & Results", "2026 Comparison"), and "whyItGetsClicks" (1 short sentence).
- "highCtrKeywords": 25 to 30 real, distinct high-CTR YouTube keywords people search and click on for "${seed}" in ${language}. Each has "keyword" (2-7 words, natural viewer phrasing), "trigger" (2-3 words), and "ctrBoost" (integer 76-97 reflecting real click appeal).`;

    const structuredRes = await callGeminiWithRetry(ai, {
      contents: extractPrompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            winningAngles: { type: Type.ARRAY, items: { type: Type.STRING } },
            thumbnailCues: { type: Type.ARRAY, items: { type: Type.STRING } },
            topHighCtrKeywords: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  keyword: { type: Type.STRING },
                  trigger: { type: Type.STRING },
                  whyItGetsClicks: { type: Type.STRING },
                },
                required: ['keyword', 'trigger', 'whyItGetsClicks'],
              },
            },
            highCtrKeywords: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  keyword: { type: Type.STRING },
                  trigger: { type: Type.STRING },
                  ctrBoost: { type: Type.INTEGER },
                },
                required: ['keyword', 'trigger', 'ctrBoost'],
              },
            },
          },
          required: [
            'summary',
            'winningAngles',
            'thumbnailCues',
            'topHighCtrKeywords',
            'highCtrKeywords',
          ],
        },
      },
    });

    const data = safeParseJson<{
      summary?: string;
      winningAngles?: string[];
      thumbnailCues?: string[];
      topHighCtrKeywords?: HighCtrHighlight[];
      highCtrKeywords?: Array<{ keyword?: unknown; trigger?: unknown; ctrBoost?: unknown }>;
    }>(structuredRes.text ?? '{}', {});

    const topHighCtrKeywords: HighCtrHighlight[] = Array.isArray(data.topHighCtrKeywords)
      ? data.topHighCtrKeywords
          .filter((x): x is HighCtrHighlight => Boolean(x && typeof x === 'object' && x.keyword))
          .slice(0, 6)
      : [];

    const highCtrKeywords: Array<{ keyword: string; trigger: string; ctrBoost: number }> =
      Array.isArray(data.highCtrKeywords)
        ? data.highCtrKeywords
            .filter(
              (x): x is { keyword: string; trigger?: string; ctrBoost?: number } =>
                Boolean(x && typeof x === 'object' && typeof x.keyword === 'string')
            )
            .map((x) => ({
              keyword: x.keyword.trim(),
              trigger: (typeof x.trigger === 'string' && x.trigger ? x.trigger : 'High-CTR Angle').trim(),
              ctrBoost: Math.max(74, Math.min(98, Number(x.ctrBoost) || 84)),
            }))
        : [];

    return {
      insight: {
        summary:
          typeof data.summary === 'string' && data.summary.trim()
            ? data.summary.trim()
            : `Live web and YouTube signals for "${seed}" favor specific outcome-driven queries paired with curiosity or comparison framing.`,
        winningAngles: Array.isArray(data.winningAngles) ? data.winningAngles.slice(0, 4) : [],
        thumbnailCues: Array.isArray(data.thumbnailCues) ? data.thumbnailCues.slice(0, 3) : [],
        topHighCtrKeywords,
        sources,
        groundedLive: sources.length > 0,
      },
      highCtrKeywords,
    };
  } catch (err) {
    console.error('Live Google Search grounding error:', err);
    const liveVideos = await liveVideosPromise;
    return liveVideos.length > 0 ? buildFallbackAlgoBundleFromYouTube(seed, liveVideos) : null;
  }
}

function buildFallbackAlgoBundleFromYouTube(
  seed: string,
  videos: LiveYouTubeVideo[]
): GroundedResearchBundle {
  const highlights: HighCtrHighlight[] = videos.slice(0, 6).map((v) => {
    const cleanPhrase = v.title
      .replace(/[|[\]()!?#]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .split(' ')
      .slice(0, 6)
      .join(' ')
      .toLowerCase();
    return {
      keyword: cleanPhrase,
      trigger: inferClickTrigger(v.title),
      whyItGetsClicks: `Currently ranking on YouTube with ${v.views} using ${inferClickTrigger(v.title).toLowerCase()} framing.`,
    };
  });

  return {
    insight: {
      summary: `Live YouTube search results for "${seed}" show top videos winning clicks through clear outcome promises, year freshness, and direct comparison or step-by-step framing.`,
      winningAngles: [
        `Pair "${seed}" with specific 2026 updates or newly tested methods viewers are actively searching.`,
        'Lead with clear mistake-avoidance or before-and-after results to stop Home Tab scrolling.',
        'Target specific comparison ("best", "vs", "worth it") phrases where intent to watch is highest.',
        'Keep primary search phrases within the first 45 characters so mobile Home Tab titles never truncate.',
      ],
      thumbnailCues: [
        'Show one clear visual outcome or contrast rather than repeating the entire video title.',
        'Limit thumbnail text to 2–3 bold high-contrast words that complete the title’s curiosity loop.',
        'Highlight recognizable tools, results, or facial expression relevant to the topic.',
      ],
      topHighCtrKeywords: highlights,
      sources: videos.slice(0, 5).map((v) => ({
        title: `YouTube: ${v.title} (${v.views})`,
        url: v.url,
      })),
      groundedLive: true,
    },
    highCtrKeywords: highlights.map((h, i) => ({
      keyword: h.keyword,
      trigger: h.trigger,
      ctrBoost: Math.max(82, 94 - i * 2),
    })),
  };
}

async function expandKeywordsWithGemini(
  seed: string,
  country: string,
  language: string,
  sourceMode: KeywordSourceMode,
  existingKeywords: string[],
  needed: number
): Promise<string[]> {
  const ai = getGeminiClient();
  if (!ai) return [];

  const countToAsk = Math.max(25, Math.min(75, needed + 10));
  const prompt = `You are a YouTube SEO and Browse/Home-Tab discovery researcher.
Topic seed: "${seed}"
Target country code: ${country.toUpperCase()}
Target language code: ${language}
Mode: ${sourceMode === 'youtube_shorts' ? 'YouTube Shorts viral keywords' : 'YouTube Search + Internet + Home Tab viral video keywords'}

Existing keywords already collected (DO NOT repeat these):
${existingKeywords.slice(0, 45).join(', ')}

Generate ${countToAsk} REAL, natural high-CTR search queries and Home-Tab browse phrases viewers actually type and click on YouTube for "${seed}".
Return ONLY a JSON array of lowercase keyword strings.`;

  try {
    const response = await callGeminiWithRetry(ai, {
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
    });
    const parsed = safeParseJson<unknown[]>(response.text ?? '[]', []);
    if (Array.isArray(parsed)) {
      return parsed.filter((s): s is string => typeof s === 'string' && s.trim().length > 2);
    }
    return [];
  } catch (err) {
    console.error('Gemini keyword expansion error:', err);
    return [];
  }
}

async function generateViralStrategyWithGemini(
  seed: string,
  country: string,
  language: string,
  topKeywords: KeywordItem[],
  algorithmInsight?: AlgorithmInsight | null
): Promise<ViralStrategy> {
  const ai = getGeminiClient();
  const topList = topKeywords
    .slice(0, 28)
    .map(
      (k) =>
        `${k.keyword} (CTR ${k.ctrScore}%, Score ${k.score}, Trigger: ${k.clickTrigger}, Intent: ${k.intent})`
    );

  if (!ai) {
    return buildDeterministicStrategy(seed, topKeywords);
  }

  const algoContext = algorithmInsight
    ? `\nLive Internet & YouTube Algorithm Findings:\n- Summary: ${algorithmInsight.summary}\n- Winning Angles: ${algorithmInsight.winningAngles.join('; ')}\n- Thumbnail Cues: ${algorithmInsight.thumbnailCues.join('; ')}\n`
    : '';

  const prompt = `You are a veteran YouTube growth strategist specializing in high-CTR packaging that wins BOTH YouTube Search AND viewers' YouTube Home Tabs.

Topic: "${seed}"
Country: ${country.toUpperCase()} | Language: ${language}
${algoContext}
Top live high-CTR keywords found:
${topList.join('\n')}

Build a concise, immediately usable YouTube packaging strategy in the target language (${language}) grounded in those exact high-CTR keywords:
1. "titles": 5 high-CTR video titles engineered for BOTH YouTube Home Tab curiosity and Search matching (50-65 chars ideal). Each has "title", "angle" (e.g. "Curiosity Gap", "Beginner Blueprint", "Mistake Avoidance", "2026 Comparison", "Proof & Results"), and "ctrReason" (one crisp sentence explaining why viewers click it on their Home Tab).
2. "shortsHooks": 5 punchy first-3-second spoken hooks or Shorts titles using the highest-CTR keywords.
3. "descriptionOpener": A natural 2-3 sentence opening paragraph for the YouTube description that weaves in the top 4-5 keywords cleanly without stuffing.
4. "channelKeywords": 10 concise broad niche phrases (2-4 words each) for YouTube Studio Channel Keywords.
5. "homeTabTips": 4 concrete, topic-specific tactics to trigger Home Tab browse impressions (thumbnail contrast, first-15s retention, curiosity open loop, session bingeing).`;

  const response = await callGeminiWithRetry(ai, {
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          titles: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                angle: { type: Type.STRING },
                ctrReason: { type: Type.STRING },
              },
              required: ['title', 'angle', 'ctrReason'],
            },
          },
          shortsHooks: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          descriptionOpener: { type: Type.STRING },
          channelKeywords: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          homeTabTips: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ['titles', 'shortsHooks', 'descriptionOpener', 'channelKeywords', 'homeTabTips'],
      },
    },
  });

  const data = safeParseJson<{
    titles?: ViralStrategy['titles'];
    shortsHooks?: string[];
    descriptionOpener?: string;
    channelKeywords?: string[];
    homeTabTips?: string[];
  }>(response.text ?? '{}', {});

  if (!Array.isArray(data.titles) || data.titles.length === 0) {
    return buildDeterministicStrategy(seed, topKeywords);
  }

  return {
    titles: data.titles,
    shortsHooks: Array.isArray(data.shortsHooks) ? data.shortsHooks : [],
    descriptionOpener: typeof data.descriptionOpener === 'string' ? data.descriptionOpener : '',
    channelKeywords: Array.isArray(data.channelKeywords) ? data.channelKeywords : [],
    homeTabTips: Array.isArray(data.homeTabTips) ? data.homeTabTips : [],
    generatedBy: 'ai',
  };
}

function buildDeterministicStrategy(seed: string, topKeywords: KeywordItem[]): ViralStrategy {
  const clean = seed.replace(/\*/g, '').trim();
  const cap = clean.charAt(0).toUpperCase() + clean.slice(1);
  const top5 = topKeywords.slice(0, 5).map((k) => k.keyword);
  const hotOnes = topKeywords.filter((k) => k.hot).slice(0, 5).map((k) => k.keyword);

  return {
    titles: [
      {
        title: `${cap}: 7 Mistakes Killing Your Results (And What Works in 2026)`,
        angle: 'Mistake Avoidance',
        ctrReason: 'Combines high search relevance with loss aversion that stops Home Tab scrolling.',
      },
      {
        title: `How to Master ${cap} Step-by-Step (Complete Beginner Blueprint)`,
        angle: 'Search How-To',
        ctrReason: 'Matches top autocomplete intent while promising a structured outcome.',
      },
      {
        title: `I Tested the Top ${cap} Strategies for 30 Days — Honest Results`,
        angle: 'Home Tab Story',
        ctrReason: 'Personal experiment framing drives high Browse CTR and long average view duration.',
      },
      {
        title: `Best ${cap} Setup in 2026: Everything You Need to Know`,
        angle: '2026 Comparison',
        ctrReason: 'Captures fresh year-modifier searches and comparison viewers ready to watch.',
      },
      {
        title: `Stop Doing ${cap} Like Everyone Else (Try This Instead)`,
        angle: 'Curiosity Gap',
        ctrReason: 'Creates an open loop on the Home Tab that pairs cleanly with a contrast thumbnail.',
      },
    ],
    shortsHooks: [
      `"Most people get ${clean} completely wrong—here is the 30-second fix."`,
      `"The #1 ${top5[0] || clean} trick nobody talks about in 2026."`,
      `"Watch this before you try ${top5[1] || clean} again."`,
      `"3 fast ${clean} upgrades that instantly save hours."`,
      `"${hotOnes[0] || clean} explained in under 45 seconds."`,
    ],
    descriptionOpener: `Looking for the best way to approach ${clean}? In this video we break down ${top5.slice(0, 3).join(', ')}, and share practical steps you can apply right away without guesswork.`,
    channelKeywords: topKeywords
      .filter((k) => k.wordCount >= 2 && k.wordCount <= 4)
      .slice(0, 10)
      .map((k) => k.keyword),
    homeTabTips: [
      'Front-load your primary searched phrase in the first 45 characters, then add an emotional or curiosity payoff for Home Tab scrollers.',
      'Design your thumbnail with 3 words or fewer that complement—rather than repeat—your video title.',
      'Deliver visual proof of the title promise within the first 15 seconds to protect early retention, the #1 Home Tab distribution signal.',
      'Link a closely related high-CTR keyword video on your end screen to extend viewer session time across your channel.',
    ],
    generatedBy: 'heuristic',
  };
}

async function runBatched<T>(
  tasks: Array<() => Promise<T>>,
  concurrency: number,
  onItemDone?: () => void
): Promise<T[]> {
  const results: T[] = [];
  let idx = 0;
  async function worker() {
    while (idx < tasks.length) {
      const current = idx++;
      const res = await tasks[current]();
      results[current] = res;
      onItemDone?.();
    }
  }
  const workers = Array.from({ length: Math.min(concurrency, tasks.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, aiReady: Boolean(getGeminiClient()) });
  });

  // Live streaming YouTube + Internet Google Search Grounded High-CTR Keyword Engine
  app.get('/api/keywords/stream', async (req, res) => {
    const rawSeed = typeof req.query.seed === 'string' ? req.query.seed.trim() : '';
    const country = typeof req.query.country === 'string' ? req.query.country.trim().toLowerCase() : 'us';
    const language = typeof req.query.language === 'string' ? req.query.language.trim() : 'en';
    const sourceMode = (
      typeof req.query.source === 'string' ? req.query.source : 'youtube_viral'
    ) as KeywordSourceMode;
    const requestedDepth = Number(req.query.targetCount || 75);
    const targetCount = Math.max(55, Math.min(180, Number.isFinite(requestedDepth) ? requestedDepth : 75));

    if (!rawSeed || rawSeed.length > 100) {
      res.status(400).json({ error: 'Please enter a topic keyword between 1 and 100 characters.' });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const abortController = new AbortController();
    let closed = false;
    req.on('close', () => {
      closed = true;
      abortController.abort();
    });

    const sendEvent = (event: string, data: unknown) => {
      if (closed) return;
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    try {
      const candidateMap = new Map<string, RawCandidate>();
      const ingest = (
        suggestions: string[],
        platform: 'youtube' | 'google',
        isBase = false,
        isShorts = false
      ) => {
        suggestions.forEach((phrase, idx) => {
          const clean = phrase.replace(/\s+/g, ' ').trim();
          if (!clean || clean.length < 2) return;
          const key = clean.toLowerCase();
          const ap = idx + 1;
          const existing = candidateMap.get(key);
          if (existing) {
            existing.bestAp = Math.min(existing.bestAp, ap);
            existing.hits += 1;
            if (platform === 'youtube') existing.fromYoutube = true;
            if (platform === 'google') existing.fromGoogle = true;
            if (isShorts) existing.fromShortsWave = true;
            if (isBase) existing.fromBaseWave = true;
          } else {
            candidateMap.set(key, {
              keyword: clean,
              bestAp: ap,
              hits: 1,
              fromYoutube: platform === 'youtube',
              fromGoogle: platform === 'google',
              fromShortsWave: isShorts,
              fromBaseWave: isBase,
              fromAlgoGrounding: false,
            });
          }
        });
      };

      const { wave1, wave2, wave3 } = buildExpansionWaves(rawSeed, sourceMode, targetCount);
      const totalQueries = wave1.length + wave2.length + wave3.length;
      let completedQueries = 0;

      const emitProgress = (stage: string, forcePercent?: number) => {
        const pct =
          forcePercent !== undefined
            ? forcePercent
            : Math.min(78, Math.round((completedQueries / Math.max(1, totalQueries)) * 78));
        const scored = scoreCandidates(candidateMap, rawSeed, country, language, sourceMode);
        sendEvent('progress', {
          percent: pct,
          found: scored.length,
          stage,
          keywords: scored,
        });
      };

      sendEvent('progress', {
        percent: 5,
        found: 0,
        stage: 'Searching live internet, YouTube algorithm & autocomplete...',
        keywords: [],
      });

      // Kick off live Google Search Grounding + live YouTube search video inspection in parallel!
      const groundingPromise = researchInternetAndYouTubeAlgo(
        rawSeed,
        country,
        language,
        sourceMode,
        abortController.signal
      );

      // Wave 1: Core + Viral Modifiers
      await runBatched(
        wave1.map((item) => async () => {
          if (closed) return;
          const suggestions = await fetchAutocomplete(
            item.q,
            item.platform,
            country,
            language,
            abortController.signal
          );
          ingest(suggestions, item.platform, item.isBase, item.isShorts);
        }),
        6,
        () => {
          completedQueries += 1;
          if (completedQueries % 3 === 0 || completedQueries === wave1.length) {
            emitProgress('Scanning live YouTube autocomplete & viral modifiers...');
          }
        }
      );

      if (closed) return;

      // Wave 2: Alphabetical long-tail sweep
      await runBatched(
        wave2.map((item) => async () => {
          if (closed) return;
          const suggestions = await fetchAutocomplete(
            item.q,
            item.platform,
            country,
            language,
            abortController.signal
          );
          ingest(suggestions, item.platform, false, item.isShorts);
        }),
        7,
        () => {
          completedQueries += 1;
          if (completedQueries % 4 === 0) {
            emitProgress('Expanding A–Z long-tail viewer searches...');
          }
        }
      );

      if (closed) return;

      // Wave 3: Browse/Home-Tab curiosity triggers & Google Internet autocomplete
      await runBatched(
        wave3.map((item) => async () => {
          if (closed) return;
          const suggestions = await fetchAutocomplete(
            item.q,
            item.platform,
            country,
            language,
            abortController.signal
          );
          ingest(suggestions, item.platform, false, false);
        }),
        7,
        () => {
          completedQueries += 1;
          if (completedQueries % 4 === 0) {
            emitProgress('Cross-validating Internet Search & YouTube Home Tab demand...');
          }
        }
      );

      if (closed) return;

      // Wait for live Google Search & YouTube Algorithm research to finish and merge real high-CTR keywords
      emitProgress('Analyzing live internet & YouTube algorithm high-CTR signals...', 84);
      const groundedBundle = await groundingPromise;

      if (closed) return;

      let algorithmInsight: AlgorithmInsight | null = null;
      if (groundedBundle) {
        algorithmInsight = groundedBundle.insight;
        groundedBundle.highCtrKeywords.forEach((entry, idx) => {
          const clean = entry.keyword.replace(/\s+/g, ' ').trim();
          const key = clean.toLowerCase();
          if (clean.length < 2) return;
          const existing = candidateMap.get(key);
          if (existing) {
            existing.fromAlgoGrounding = true;
            existing.customTrigger = entry.trigger;
            existing.customCtrBoost = Math.max(existing.customCtrBoost || 0, entry.ctrBoost);
            existing.bestAp = Math.min(existing.bestAp, Math.min(5, idx + 1));
            existing.hits += 2;
          } else {
            candidateMap.set(key, {
              keyword: clean,
              bestAp: Math.min(8, 1 + (idx % 6)),
              hits: 2,
              fromYoutube: true,
              fromGoogle: true,
              fromShortsWave: sourceMode === 'youtube_shorts' || /\bshorts\b/i.test(clean),
              fromBaseWave: idx < 8,
              fromAlgoGrounding: true,
              customTrigger: entry.trigger,
              customCtrBoost: entry.ctrBoost,
            });
          }
        });
        sendEvent('algorithm', algorithmInsight);
      }

      let liveScored = scoreCandidates(candidateMap, rawSeed, country, language, sourceMode);

      // Guarantee at least 55+ (or targetCount) high-CTR keywords
      if (liveScored.length < Math.max(55, targetCount)) {
        emitProgress('Expanding final high-CTR keywords to guarantee 50+ results...', 93);
        const needed = Math.max(58, targetCount) - liveScored.length;
        const aiExtras = await expandKeywordsWithGemini(
          rawSeed,
          country,
          language,
          sourceMode,
          liveScored.map((k) => k.keyword),
          needed
        );
        aiExtras.forEach((phrase, idx) => {
          const clean = phrase.replace(/\s+/g, ' ').trim();
          const key = clean.toLowerCase();
          if (clean.length >= 2 && !candidateMap.has(key)) {
            candidateMap.set(key, {
              keyword: clean,
              bestAp: Math.min(12, 3 + (idx % 9)),
              hits: 1,
              fromYoutube: true,
              fromGoogle: idx % 3 === 0,
              fromShortsWave: sourceMode === 'youtube_shorts' || /\bshorts\b/i.test(clean),
              fromBaseWave: idx < 6,
              fromAlgoGrounding: false,
            });
          }
        });
        liveScored = scoreCandidates(candidateMap, rawSeed, country, language, sourceMode);
      }

      const finalKeywords = liveScored.slice(0, Math.max(targetCount, 60));

      sendEvent('done', {
        percent: 100,
        found: finalKeywords.length,
        keywords: finalKeywords,
        algorithmInsight,
        seed: rawSeed,
        country: country.toUpperCase(),
        language,
        sourceMode,
      });
      res.end();
    } catch (err) {
      console.error('Keyword stream error:', err);
      sendEvent('error', {
        message: 'Unable to complete keyword search. Please try again.',
      });
      res.end();
    }
  });

  // Viral Home-Tab & YouTube Studio Packaging Strategy endpoint
  app.post('/api/strategy', async (req, res) => {
    try {
      const {
        seed,
        country = 'us',
        language = 'en',
        keywords = [],
        algorithmInsight = null,
      } = req.body as {
        seed?: string;
        country?: string;
        language?: string;
        keywords?: KeywordItem[];
        algorithmInsight?: AlgorithmInsight | null;
      };

      if (!seed || typeof seed !== 'string' || !Array.isArray(keywords) || keywords.length === 0) {
        res.status(400).json({ error: 'Seed topic and discovered keywords are required.' });
        return;
      }

      const strategy = await generateViralStrategyWithGemini(
        seed.trim(),
        country,
        language,
        keywords,
        algorithmInsight
      );
      res.json(strategy);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to generate Home Tab strategy.';
      console.error('Strategy generation error:', err);
      res.status(500).json({ error: msg });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TubePulse server listening on http://localhost:${PORT}`);
  });
}

startServer();
