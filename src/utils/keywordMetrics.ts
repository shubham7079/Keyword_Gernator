import { FilterState, KeywordItem, SortDirection, SortField } from '../types';

export interface WordFrequencyRow {
  phrase: string;
  count: number;
  coverage: number; // percentage of total keywords containing this n-gram
}

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'of', 'to', 'in', 'on', 'at', 'by', 'is', 'are', 'be', 'it', 'that', 'this',
]);

export function computeWordFrequencies(
  keywords: KeywordItem[],
  ngramSize: 1 | 2 | 3 | 4
): WordFrequencyRow[] {
  if (keywords.length === 0) return [];
  const counts = new Map<string, number>();

  for (const item of keywords) {
    const words = item.keyword
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s'-]/gu, ' ')
      .split(/\s+/)
      .filter(Boolean);

    const seenInRow = new Set<string>();
    for (let i = 0; i <= words.length - ngramSize; i++) {
      const slice = words.slice(i, i + ngramSize);
      if (ngramSize === 1 && (slice[0].length < 2 || STOP_WORDS.has(slice[0]))) {
        continue;
      }
      const phrase = slice.join(' ');
      if (!seenInRow.has(phrase)) {
        seenInRow.add(phrase);
        counts.set(phrase, (counts.get(phrase) || 0) + 1);
      }
    }
  }

  const total = keywords.length;
  return Array.from(counts.entries())
    .map(([phrase, count]) => ({
      phrase,
      count,
      coverage: Math.round((count / total) * 1000) / 10,
    }))
    .filter((row) => row.count >= (ngramSize === 1 ? 2 : 2) || total < 15)
    .sort((a, b) => b.count - a.count || a.phrase.localeCompare(b.phrase))
    .slice(0, 120);
}

export function applyKeywordFilters(
  keywords: KeywordItem[],
  filters: FilterState
): KeywordItem[] {
  const includeTerms = filters.contains
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const excludeTerms = filters.notContains
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const wcMin = filters.wordCountMin !== '' ? Number(filters.wordCountMin) : null;
  const wcMax = filters.wordCountMax !== '' ? Number(filters.wordCountMax) : null;
  const apMin = filters.apMin !== '' ? Number(filters.apMin) : null;
  const apMax = filters.apMax !== '' ? Number(filters.apMax) : null;
  const diffMin = filters.diffMin !== '' ? Number(filters.diffMin) : null;
  const diffMax = filters.diffMax !== '' ? Number(filters.diffMax) : null;
  const scoreMin = filters.scoreMin !== '' ? Number(filters.scoreMin) : null;
  const scoreMax = filters.scoreMax !== '' ? Number(filters.scoreMax) : null;
  const ctrMin = filters.ctrMin !== '' ? Number(filters.ctrMin) : null;

  return keywords.filter((item) => {
    const lower = item.keyword.toLowerCase();

    if (includeTerms.length > 0 && !includeTerms.every((t) => lower.includes(t))) {
      return false;
    }
    if (excludeTerms.length > 0 && excludeTerms.some((t) => lower.includes(t))) {
      return false;
    }
    if (wcMin !== null && item.wordCount < wcMin) return false;
    if (wcMax !== null && item.wordCount > wcMax) return false;
    if (apMin !== null && item.ap < apMin) return false;
    if (apMax !== null && item.ap > apMax) return false;
    if (diffMin !== null && item.difficulty < diffMin) return false;
    if (diffMax !== null && item.difficulty > diffMax) return false;
    if (scoreMin !== null && item.score < scoreMin) return false;
    if (scoreMax !== null && item.score > scoreMax) return false;
    if (ctrMin !== null && (item.ctrScore ?? 0) < ctrMin) return false;
    if (filters.hotOnly && !item.hot) return false;
    if (filters.intent && item.intent !== filters.intent) return false;
    if (filters.sourceFilter && item.source !== filters.sourceFilter) return false;

    return true;
  });
}

export function countActiveFilters(filters: FilterState): number {
  let count = 0;
  if (filters.contains.trim()) count++;
  if (filters.notContains.trim()) count++;
  if (filters.wordCountMin || filters.wordCountMax) count++;
  if (filters.apMin || filters.apMax) count++;
  if (filters.diffMin || filters.diffMax) count++;
  if (filters.scoreMin || filters.scoreMax) count++;
  if (filters.ctrMin) count++;
  if (filters.hotOnly) count++;
  if (filters.intent) count++;
  if (filters.sourceFilter) count++;
  return count;
}

export function sortKeywords(
  keywords: KeywordItem[],
  field: SortField,
  direction: SortDirection
): KeywordItem[] {
  const dir = direction === 'asc' ? 1 : -1;
  return [...keywords].sort((a, b) => {
    let cmp = 0;
    switch (field) {
      case 'keyword':
        cmp = a.keyword.localeCompare(b.keyword);
        break;
      case 'intent':
        cmp = a.intent.localeCompare(b.intent);
        break;
      case 'source':
        cmp = a.source.localeCompare(b.source);
        break;
      case 'ap':
        cmp = a.ap - b.ap;
        break;
      case 'difficulty':
        cmp = a.difficulty - b.difficulty;
        break;
      case 'ctrScore':
        cmp = (a.ctrScore ?? 0) - (b.ctrScore ?? 0);
        break;
      case 'hot':
        cmp = Number(a.hot) - Number(b.hot);
        break;
      case 'homeTabScore':
        cmp = a.homeTabScore - b.homeTabScore;
        break;
      case 'score':
      default:
        cmp = a.score - b.score;
        break;
    }
    if (cmp !== 0) return cmp * dir;
    return (b.ctrScore ?? 0) - (a.ctrScore ?? 0);
  });
}

export function packYouTubeTags(keywords: KeywordItem[], maxChars = 500): {
  tags: string[];
  formatted: string;
  charCount: number;
} {
  const sorted = [...keywords].sort(
    (a, b) => (b.ctrScore ?? 0) + b.score - ((a.ctrScore ?? 0) + a.score)
  );
  const tags: string[] = [];
  let charCount = 0;

  for (const item of sorted) {
    const tag = item.keyword.trim();
    if (!tag || tags.some((t) => t.toLowerCase() === tag.toLowerCase())) continue;
    const addition = tags.length === 0 ? tag.length : tag.length + 2; // ", "
    if (charCount + addition <= maxChars) {
      tags.push(tag);
      charCount += addition;
    }
    if (charCount >= maxChars - 12) break;
  }

  return {
    tags,
    formatted: tags.join(', '),
    charCount,
  };
}

function escapeCsvCell(value: string | number | boolean): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function triggerFileDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportKeywordsFile(
  keywords: KeywordItem[],
  format: 'csv' | 'csve' | 'tsv' | 'tags',
  seedSlug: string
) {
  const safeSlug = (seedSlug || 'youtube-keywords')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  if (format === 'tags') {
    const packed = packYouTubeTags(keywords, 500);
    const fullList = keywords.map((k) => k.keyword).join('\n');
    const content = `=== YOUTUBE VIDEO TAGS (500-CHAR STUDIO PACK: ${packed.charCount}/500 chars) ===\n${packed.formatted}\n\n=== ALL ${keywords.length} HIGH-CTR KEYWORDS ===\n${fullList}\n`;
    triggerFileDownload(content, `${safeSlug}-youtube-tags.txt`, 'text/plain;charset=utf-8');
    return;
  }

  const sep = format === 'tsv' ? '\t' : ',';
  const headers = [
    'Keyword',
    'Seed Keyword',
    'Intent',
    'Click Trigger',
    'Source',
    'Country',
    'AP',
    'CTR Score',
    'Home Tab Score',
    'Popularity Score',
    'Difficulty',
    'Difficulty Level',
    'Hot',
    'Word Count',
  ];

  const rows = keywords.map((k) =>
    [
      k.keyword,
      k.seed,
      k.intent,
      k.clickTrigger || '',
      k.source,
      k.country,
      k.ap,
      k.ctrScore ?? 0,
      k.homeTabScore,
      k.score,
      k.difficulty,
      k.difficultyLabel,
      k.hot ? 'YES' : 'NO',
      k.wordCount,
    ]
      .map((cell) => (format === 'tsv' ? String(cell).replace(/\t/g, ' ') : escapeCsvCell(cell)))
      .join(sep)
  );

  const body = [headers.join(sep), ...rows].join('\r\n');
  const bom = format === 'csve' ? '\uFEFF' : '';
  const ext = format === 'tsv' ? 'tsv' : 'csv';
  const mime =
    format === 'tsv' ? 'text/tab-separated-values;charset=utf-8' : 'text/csv;charset=utf-8';

  triggerFileDownload(`${bom}${body}`, `${safeSlug}-keywords.${ext}`, mime);
}

export function exportWordFrequencyFile(
  rows: WordFrequencyRow[],
  ngramSize: number,
  seedSlug: string
) {
  const safeSlug = (seedSlug || 'youtube-keywords')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const header = `${ngramSize}-Word Phrase,Frequency,Coverage (%)`;
  const lines = rows.map(
    (r) => `${escapeCsvCell(r.phrase)},${r.count},${r.coverage}%`
  );
  triggerFileDownload(
    `\uFEFF${[header, ...lines].join('\r\n')}`,
    `${safeSlug}-${ngramSize}word-frequency.csv`,
    'text/csv;charset=utf-8'
  );
}
