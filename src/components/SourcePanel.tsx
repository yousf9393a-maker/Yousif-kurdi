import React, {useState} from 'react';
import {
  AlertCircle,
  Check,
  ClipboardPaste,
  Loader2,
  Play,
  Square,
  Video,
  X,
} from 'lucide-react';
import {formatMessage, LANG_META, type Dictionary} from '../i18n';
import type {
  DurationMode,
  SegmentItem,
  SpokenLang,
  SupportedLang,
  VideoPreview,
} from '../types';

interface SourcePanelProps {
  t: Dictionary;
  youtubeUrl: string;
  onChangeUrl: (url: string) => void;
  onPasteUrl: () => void;
  urlError: string | null;
  preview: VideoPreview | null;
  durationMode: DurationMode;
  onChangeDurationMode: (mode: DurationMode) => void;
  customMinutes: number;
  onChangeCustomMinutes: (minutes: number) => void;
  plannedSegmentCount: number;
  spokenLang: SpokenLang;
  onChangeSpokenLang: (lang: SpokenLang) => void;
  translateTargets: Record<SupportedLang, boolean>;
  onToggleTranslateTarget: (lang: SupportedLang) => void;
  includeTimestamps: boolean;
  onToggleTimestamps: () => void;
  isRunning: boolean;
  onStart: () => void;
  onStop: () => void;
  segments: SegmentItem[];
  progressStatus: string;
  progressPercent: number;
  runError: string | null;
}

const DURATION_OPTIONS: Array<{value: DurationMode; label?: string}> = [
  {value: 'auto'},
  {value: '10', label: '10'},
  {value: '20', label: '20'},
  {value: '30', label: '30'},
  {value: '45', label: '45'},
  {value: '60', label: '60'},
  {value: 'custom'},
];

const ALL_LANGS: SupportedLang[] = ['ckb', 'ar', 'en'];

export const SourcePanel: React.FC<SourcePanelProps> = ({
  t,
  youtubeUrl,
  onChangeUrl,
  onPasteUrl,
  urlError,
  preview,
  durationMode,
  onChangeDurationMode,
  customMinutes,
  onChangeCustomMinutes,
  plannedSegmentCount,
  spokenLang,
  onChangeSpokenLang,
  translateTargets,
  onToggleTranslateTarget,
  includeTimestamps,
  onToggleTimestamps,
  isRunning,
  onStart,
  onStop,
  segments,
  progressStatus,
  progressPercent,
  runError,
}) => {
  const [thumbFailed, setThumbFailed] = useState(false);

  const detectedMinutes = preview?.durationSeconds
    ? Math.max(1, Math.ceil(preview.durationSeconds / 60))
    : null;

  const getStatusLabel = (status: SegmentItem['status']) => {
    if (status === 'done') return t.segmentDone;
    if (status === 'running') return t.segmentRunning;
    if (status === 'skipped') return t.segmentSkipped;
    if (status === 'error') return t.segmentError;
    return t.segmentQueued;
  };

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111c1f]">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
          {t.youtubeLabel}
        </h2>
        <span className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
          {formatMessage(t.segmentPlan, {n: plannedSegmentCount})}
        </span>
      </div>

      {/* URL Input */}
      <div className="flex items-stretch gap-2">
        <div className="relative min-w-0 flex-1">
          <input
            type="url"
            value={youtubeUrl}
            onChange={(e) => {
              setThumbFailed(false);
              onChangeUrl(e.target.value);
            }}
            dir="ltr"
            inputMode="url"
            autoComplete="off"
            placeholder={t.youtubePlaceholder}
            className="min-h-[46px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 pe-10 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-teal-600 focus:bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-500 dark:focus:bg-slate-900"
          />
          {youtubeUrl && (
            <button
              type="button"
              onClick={() => {
                setThumbFailed(false);
                onChangeUrl('');
              }}
              aria-label={t.clear}
              className="absolute inset-y-0 end-0 inline-flex w-10 items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onPasteUrl}
          className="inline-flex min-h-[46px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ClipboardPaste className="h-4 w-4 shrink-0" />
          <span>{t.paste}</span>
        </button>
      </div>

      {urlError && (
        <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{urlError}</span>
        </p>
      )}

      {/* Video Preview */}
      {preview && (
        <div className="mt-4 flex items-center gap-3.5 border-y border-slate-100 py-3.5 dark:border-slate-800/80">
          <div className="h-16 w-28 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-teal-800 to-slate-900">
            {!thumbFailed && preview.thumbnailUrl ? (
              <img
                src={preview.thumbnailUrl}
                alt={preview.title || t.videoPreviewFallback}
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
                onError={() => setThumbFailed(true)}
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center text-white/80">
                <Video className="h-5 w-5" />
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-sm font-semibold leading-snug text-slate-900 dark:text-slate-100">
              {preview.title || t.videoPreviewFallback}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span>{preview.authorName || 'YouTube'}</span>
              {detectedMinutes !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {formatMessage(t.detectedDuration, {m: Math.min(detectedMinutes, 999)})}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Duration Selection */}
      <div className="mt-5">
        <label className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-400">
          {t.durationLabel}
        </label>
        <div className="flex flex-wrap gap-1.5">
          {DURATION_OPTIONS.map((opt) => {
            const active = durationMode === opt.value;
            const text =
              opt.value === 'auto'
                ? t.durationAuto
                : opt.value === 'custom'
                ? t.durationCustom
                : `${opt.label} ${t.minutesUnit}`;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChangeDurationMode(opt.value)}
                disabled={isRunning}
                className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors disabled:opacity-50 ${
                  active
                    ? 'bg-teal-700 text-white dark:bg-teal-600'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {text}
              </button>
            );
          })}
        </div>

        {durationMode === 'custom' && (
          <div className="mt-3 flex items-center gap-3">
            <label
              htmlFor="custom-minutes-input"
              className="text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              {t.minutesInputPrompt}
            </label>
            <input
              id="custom-minutes-input"
              type="number"
              min={1}
              max={60}
              value={customMinutes}
              onChange={(e) => {
                const parsed = Number.parseInt(e.target.value, 10);
                onChangeCustomMinutes(
                  Number.isFinite(parsed) ? Math.min(60, Math.max(1, parsed)) : 10
                );
              }}
              dir="ltr"
              disabled={isRunning}
              className="tabular-nums min-h-[40px] w-24 rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm font-medium text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
        )}
      </div>

      {/* Spoken Language & Simultaneous Translations */}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="spoken-lang-select"
            className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-400"
          >
            {t.spokenLangLabel}
          </label>
          <select
            id="spoken-lang-select"
            value={spokenLang}
            onChange={(e) => onChangeSpokenLang(e.target.value as SpokenLang)}
            disabled={isRunning}
            className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-medium text-slate-900 outline-none focus:border-teal-600 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="auto">{t.langAuto}</option>
            <option value="ckb">{LANG_META.ckb.label}</option>
            <option value="ar">{LANG_META.ar.label}</option>
            <option value="en">{LANG_META.en.label}</option>
          </select>
        </div>

        <div>
          <span className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-400">
            {t.translateToLabel}
          </span>
          <div className="flex flex-wrap gap-2">
            {ALL_LANGS.map((lang) => {
              const disabled = isRunning || spokenLang === lang;
              const checked = spokenLang !== lang && translateTargets[lang];
              return (
                <button
                  key={lang}
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  disabled={disabled}
                  onClick={() => onToggleTranslateTarget(lang)}
                  className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                    checked
                      ? 'border-teal-700 bg-teal-50 text-teal-800 dark:border-teal-500 dark:bg-teal-950/60 dark:text-teal-200'
                      : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  {checked && <Check className="h-3.5 w-3.5 shrink-0" />}
                  <span>{LANG_META[lang].short}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Timestamps Checkbox */}
      <label className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
        <input
          type="checkbox"
          checked={includeTimestamps}
          onChange={onToggleTimestamps}
          disabled={isRunning}
          className="h-4.5 w-4.5 rounded border-slate-300 accent-teal-700"
        />
        <span>{t.includeTimestamps}</span>
      </label>

      {/* Primary Action */}
      <div className="mt-5 flex items-center gap-2.5">
        {!isRunning ? (
          <button
            type="button"
            onClick={onStart}
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-teal-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 active:scale-[0.99] dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            <Play className="h-4 w-4 shrink-0 fill-current" />
            <span>{t.startTranscribe}</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              disabled
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-teal-700/80 px-5 text-sm font-semibold text-white dark:bg-teal-600/80"
            >
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
              <span>{t.transcribing}</span>
            </button>
            <button
              type="button"
              onClick={onStop}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-red-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
            >
              <Square className="h-3.5 w-3.5 shrink-0 fill-current" />
              <span>{t.stop}</span>
            </button>
          </>
        )}
      </div>

      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{t.publicVideoNote}</p>

      {/* Progress Section */}
      {segments.length > 0 && (
        <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {t.progressTitle}
            </h3>
            <span className="font-mono-tabular text-sm font-semibold text-teal-700 dark:text-teal-400">
              {progressPercent}%
            </span>
          </div>

          <div
            className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-teal-700 transition-transform duration-300 ease-out dark:bg-teal-500"
              style={{
                width: '100%',
                transform: `scaleX(${Math.max(0, Math.min(1, progressPercent / 100))})`,
                transformOrigin: 'left center',
              }}
            />
          </div>

          {progressStatus && (
            <p className="mt-2.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              {progressStatus}
            </p>
          )}

          {runError && (
            <p className="mt-2 flex items-start gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{runError}</span>
            </p>
          )}

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {segments.map((seg) => {
              const statusClass =
                seg.status === 'done'
                  ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300'
                  : seg.status === 'running'
                  ? 'border-teal-300 bg-teal-50 text-teal-800 dark:border-teal-700 dark:bg-teal-950/40 dark:text-teal-200'
                  : seg.status === 'error'
                  ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300'
                  : seg.status === 'skipped'
                  ? 'border-slate-200/70 bg-slate-50/60 text-slate-400 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-500'
                  : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400';

              return (
                <div
                  key={seg.index}
                  className={`flex flex-col items-center justify-center rounded-xl border px-2.5 py-2 text-center ${statusClass}`}
                >
                  <span dir="ltr" className="font-mono-tabular text-xs font-semibold">
                    {seg.label}
                  </span>
                  <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium">
                    {seg.status === 'running' && <Loader2 className="h-3 w-3 animate-spin" />}
                    {seg.status === 'done' && <Check className="h-3 w-3" />}
                    {seg.status === 'error' && <AlertCircle className="h-3 w-3" />}
                    <span>{getStatusLabel(seg.status)}</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
