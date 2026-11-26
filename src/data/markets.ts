import { FilterState, KeywordSourceMode } from '../types';

export interface MarketOption {
  code: string;
  name: string;
}

export const COUNTRIES: MarketOption[] = [
  { code: 'us', name: 'United States' },
  { code: 'in', name: 'India' },
  { code: 'uk', name: 'United Kingdom' },
  { code: 'ca', name: 'Canada' },
  { code: 'au', name: 'Australia' },
  { code: 'de', name: 'Germany' },
  { code: 'fr', name: 'France' },
  { code: 'br', name: 'Brazil' },
  { code: 'mx', name: 'Mexico' },
  { code: 'es', name: 'Spain' },
  { code: 'it', name: 'Italy' },
  { code: 'jp', name: 'Japan' },
  { code: 'kr', name: 'South Korea' },
  { code: 'id', name: 'Indonesia' },
  { code: 'ph', name: 'Philippines' },
  { code: 'pk', name: 'Pakistan' },
  { code: 'bd', name: 'Bangladesh' },
  { code: 'ng', name: 'Nigeria' },
  { code: 'za', name: 'South Africa' },
  { code: 'ae', name: 'United Arab Emirates' },
  { code: 'sa', name: 'Saudi Arabia' },
  { code: 'sg', name: 'Singapore' },
  { code: 'my', name: 'Malaysia' },
  { code: 'nl', name: 'Netherlands' },
  { code: 'pl', name: 'Poland' },
  { code: 'tr', name: 'Turkey' },
  { code: 'vn', name: 'Vietnam' },
  { code: 'th', name: 'Thailand' },
  { code: 'ar', name: 'Argentina' },
  { code: 'co', name: 'Colombia' },
  { code: 'cl', name: 'Chile' },
  { code: 'eg', name: 'Egypt' },
  { code: 'ie', name: 'Ireland' },
  { code: 'ke', name: 'Kenya' },
  { code: 'np', name: 'Nepal' },
  { code: 'pt', name: 'Portugal' },
  { code: 'ro', name: 'Romania' },
  { code: 'tw', name: 'Taiwan' },
  { code: 'hk', name: 'Hong Kong' },
  { code: 'ua', name: 'Ukraine' },
];

export const LANGUAGES: MarketOption[] = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'Hindi' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ar', name: 'Arabic' },
  { code: 'id', name: 'Indonesian' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'it', name: 'Italian' },
  { code: 'nl', name: 'Dutch' },
  { code: 'pl', name: 'Polish' },
  { code: 'ru', name: 'Russian' },
  { code: 'tr', name: 'Turkish' },
  { code: 'vi', name: 'Vietnamese' },
  { code: 'th', name: 'Thai' },
  { code: 'bn', name: 'Bengali' },
  { code: 'ta', name: 'Tamil' },
  { code: 'te', name: 'Telugu' },
  { code: 'ur', name: 'Urdu' },
  { code: 'mr', name: 'Marathi' },
  { code: 'pa', name: 'Punjabi' },
  { code: 'zh-CN', name: 'Chinese (Simplified)' },
  { code: 'zh-TW', name: 'Chinese (Traditional)' },
];

export const SOURCE_MODES: Array<{ value: KeywordSourceMode; label: string; desc: string }> = [
  {
    value: 'youtube_viral',
    label: 'YouTube + Web Viral',
    desc: 'Combines live YouTube & Google search autocomplete for Home Tab & search demand',
  },
  {
    value: 'youtube',
    label: 'YouTube Autocomplete',
    desc: 'Pure YouTube search bar suggestions for long-form titles and tags',
  },
  {
    value: 'youtube_shorts',
    label: 'YouTube Shorts',
    desc: 'Fast-hook Shorts phrases, trending challenges, and short viral angles',
  },
  {
    value: 'google',
    label: 'Internet Search (Google)',
    desc: 'Broad web search demand viewers also look up as video explainers',
  },
];

export const DEPTH_OPTIONS: Array<{ value: number; label: string }> = [
  { value: 60, label: '50+ Keywords (Fast)' },
  { value: 100, label: '100+ Keywords (Deep)' },
  { value: 150, label: '150+ Keywords (Max Viral)' },
];

export const STARTER_TOPICS: string[] = [
  'ai tools for productivity',
  'home workout no equipment',
  'street food recipes',
  'best * laptop 2026',
  'how to grow on youtube',
  'budget travel india',
];

export const DEFAULT_FILTERS: FilterState = {
  contains: '',
  notContains: '',
  wordCountMin: '',
  wordCountMax: '',
  apMin: '',
  apMax: '',
  diffMin: '',
  diffMax: '',
  scoreMin: '',
  scoreMax: '',
  ctrMin: '',
  hotOnly: false,
  intent: '',
  sourceFilter: '',
};
