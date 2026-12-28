import type {SegmentItem, SupportedLang} from '../types';

export const SEGMENT_SECONDS = 600; // 10 minutes
export const MAX_VIDEO_MINUTES = 60;

export function parseYouTubeUrl(input: string): {videoId: string; canonicalUrl: string} | null {
  if (!input) return null;
  let parsed: URL;
  try {
    parsed = new URL(input.trim());
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '');
  let videoId: string | null = null;

  if (host === 'youtu.be') {
    videoId = parsed.pathname.split('/').filter(Boolean)[0] ?? null;
  } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (parsed.pathname === '/watch') {
      videoId = parsed.searchParams.get('v');
    } else if (
      parsed.pathname.startsWith('/shorts/') ||
      parsed.pathname.startsWith('/live/') ||
      parsed.pathname.startsWith('/embed/')
    ) {
      videoId = parsed.pathname.split('/').filter(Boolean)[1] ?? null;
    }
  }

  if (!videoId || !/^[a-zA-Z0-9_-]{11}$/.test(videoId)) return null;

  return {
    videoId,
    canonicalUrl: `https://www.youtube.com/watch?v=${videoId}`,
  };
}

export function formatTime(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function buildSegments(totalMinutes: number): SegmentItem[] {
  const safeMinutes = Math.min(MAX_VIDEO_MINUTES, Math.max(1, Math.ceil(totalMinutes)));
  const totalSec = safeMinutes * 60;
  const segments: SegmentItem[] = [];
  for (let start = 0; start < totalSec; start += SEGMENT_SECONDS) {
    const end = Math.min(totalSec, start + SEGMENT_SECONDS);
    segments.push({
      index: segments.length,
      startSec: start,
      endSec: end,
      label: `${formatTime(start)}–${formatTime(end)}`,
      status: 'queued',
    });
  }
  return segments;
}

export function countWordsAndChars(text: string): {words: number; chars: number} {
  const chars = text.length;
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  return {words, chars};
}

export function downloadTextFile(filename: string, content: string): void {
  // Include UTF-8 BOM so Kurdish Sorani & Arabic display properly in desktop & mobile editors
  const blob = new Blob(['\uFEFF' + content], {type: 'text/plain;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export function buildCombinedExport(texts: Record<SupportedLang, string>): string {
  const sections: string[] = [];
  if (texts.ckb.trim()) {
    sections.push(`=== کوردی سۆرانی ===\n${texts.ckb.trim()}`);
  }
  if (texts.ar.trim()) {
    sections.push(`=== العربية ===\n${texts.ar.trim()}`);
  }
  if (texts.en.trim()) {
    sections.push(`=== English ===\n${texts.en.trim()}`);
  }
  return sections.join('\n\n────────────────────\n\n');
}
