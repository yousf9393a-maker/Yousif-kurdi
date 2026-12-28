export type SupportedLang = 'ckb' | 'ar' | 'en';
export type SpokenLang = 'auto' | SupportedLang;
export type DurationMode = 'auto' | '10' | '20' | '30' | '45' | '60' | 'custom';
export type SegmentStatus = 'queued' | 'running' | 'done' | 'skipped' | 'error';

export interface SegmentItem {
  index: number;
  startSec: number;
  endSec: number;
  label: string;
  status: SegmentStatus;
  error?: string;
}

export interface VideoPreview {
  videoId: string;
  canonicalUrl: string;
  title: string | null;
  authorName: string | null;
  thumbnailUrl: string;
  durationSeconds: number | null;
}

export type TrilingualTexts = Record<SupportedLang, string>;

export interface SavedDraft {
  id: string;
  title: string;
  youtubeUrl: string;
  createdAt: string;
  updatedAt: string;
  texts: TrilingualTexts;
}

export interface TranscribeSegmentResponse {
  endOfVideo: boolean;
  detectedLanguage: SupportedLang;
  transcript: string;
  translations: TrilingualTexts;
}
