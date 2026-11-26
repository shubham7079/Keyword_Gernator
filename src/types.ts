export type KeywordSourceMode = 'youtube_viral' | 'youtube' | 'youtube_shorts' | 'google';

export type KeywordIntent =
  | 'Home Feed'
  | 'Search How-To'
  | 'Shorts Viral'
  | 'Comparison'
  | 'Trending';

export interface KeywordItem {
  id: string;
  keyword: string;
  seed: string;
  source: 'YouTube' | 'Web + YT' | 'Shorts' | 'Google' | 'YT Algo + Web';
  country: string;
  language: string;
  ap: number; // Autocomplete Position 1-15
  difficulty: number; // 1-10
  difficultyLabel: 'Low' | 'Med' | 'High';
  hot: boolean;
  ctrScore: number; // 0-100 Click-Through Rate potential
  clickTrigger: string; // Why viewers click on Search / Home Tab
  homeTabScore: number; // 0-100 Browse/Home-Tab click potential
  score: number; // 0-100 Popularity Score
  wordCount: number;
  intent: KeywordIntent;
}

export interface GroundingSource {
  title: string;
  url: string;
}

export interface HighCtrHighlight {
  keyword: string;
  trigger: string;
  whyItGetsClicks: string;
}

export interface AlgorithmInsight {
  summary: string;
  winningAngles: string[];
  thumbnailCues: string[];
  topHighCtrKeywords: HighCtrHighlight[];
  sources: GroundingSource[];
  groundedLive: boolean;
}

export interface ViralTitleIdea {
  title: string;
  angle: string;
  ctrReason: string;
}

export interface ViralStrategy {
  titles: ViralTitleIdea[];
  shortsHooks: string[];
  descriptionOpener: string;
  channelKeywords: string[];
  homeTabTips: string[];
  generatedBy: 'ai' | 'heuristic';
}

export interface FilterState {
  contains: string;
  notContains: string;
  wordCountMin: string;
  wordCountMax: string;
  apMin: string;
  apMax: string;
  diffMin: string;
  diffMax: string;
  scoreMin: string;
  scoreMax: string;
  ctrMin: string;
  hotOnly: boolean;
  intent: string;
  sourceFilter: string;
}

export type SortField =
  | 'keyword'
  | 'intent'
  | 'source'
  | 'ap'
  | 'difficulty'
  | 'ctrScore'
  | 'hot'
  | 'homeTabScore'
  | 'score';

export type SortDirection = 'asc' | 'desc';

export interface SavedList {
  id: string;
  name: string;
  seed: string;
  country: string;
  language: string;
  sourceMode: KeywordSourceMode;
  createdAt: string;
  keywords: KeywordItem[];
  strategy: ViralStrategy | null;
  algorithmInsight?: AlgorithmInsight | null;
}

export interface SearchProgress {
  active: boolean;
  percent: number;
  found: number;
  stage: string;
  seed: string;
}
