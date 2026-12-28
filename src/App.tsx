import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Download, WifiOff, X} from 'lucide-react';
import {EditorPanel} from './components/EditorPanel';
import {Header} from './components/Header';
import {HistoryDrawer} from './components/HistoryDrawer';
import {InstallSheet} from './components/InstallSheet';
import {SourcePanel} from './components/SourcePanel';
import {useOnlineStatus, usePWAInstall} from './hooks/usePWAInstall';
import {DICTIONARIES, formatMessage, LANG_META} from './i18n';
import type {
  DurationMode,
  SavedDraft,
  SegmentItem,
  SpokenLang,
  SupportedLang,
  TranscribeSegmentResponse,
  TrilingualTexts,
  VideoPreview,
} from './types';
import {
  buildCombinedExport,
  buildSegments,
  copyToClipboard,
  downloadTextFile,
  MAX_VIDEO_MINUTES,
  parseYouTubeUrl,
} from './utils/youtube';

const PREFS_KEY = 'yousif_kurdi_prefs_v2';
const TEXTS_KEY = 'yousif_kurdi_texts_v2';
const DRAFTS_KEY = 'yousif_kurdi_drafts_v2';
const LANG_ORDER: SupportedLang[] = ['ckb', 'ar', 'en'];

interface StoredPrefs {
  uiLang: SupportedLang;
  theme: 'light' | 'dark';
}

function loadPrefs(): StoredPrefs {
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  const fallback: StoredPrefs = {
    uiLang: 'ckb',
    theme: prefersDark ? 'dark' : 'light',
  };
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StoredPrefs>;
    return {
      uiLang:
        parsed.uiLang === 'ckb' || parsed.uiLang === 'ar' || parsed.uiLang === 'en'
          ? parsed.uiLang
          : fallback.uiLang,
      theme: parsed.theme === 'dark' || parsed.theme === 'light' ? parsed.theme : fallback.theme,
    };
  } catch {
    return fallback;
  }
}

function loadTexts(): TrilingualTexts {
  const empty: TrilingualTexts = {ckb: '', ar: '', en: ''};
  try {
    const raw = localStorage.getItem(TEXTS_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<TrilingualTexts>;
    return {
      ckb: typeof parsed.ckb === 'string' ? parsed.ckb : '',
      ar: typeof parsed.ar === 'string' ? parsed.ar : '',
      en: typeof parsed.en === 'string' ? parsed.en : '',
    };
  } catch {
    return empty;
  }
}

function loadDrafts(): SavedDraft[] {
  try {
    const raw = localStorage.getItem(DRAFTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedDraft[]) : [];
  } catch {
    return [];
  }
}

function appendSection(existing: string, addition: string): string {
  const cleanAdd = addition.trim();
  if (!cleanAdd) return existing;
  const cleanExisting = existing.trim();
  return cleanExisting ? `${cleanExisting}\n\n${cleanAdd}` : cleanAdd;
}

export default function App() {
  const [prefs, setPrefs] = useState<StoredPrefs>(loadPrefs);
  const [texts, setTexts] = useState<TrilingualTexts>(loadTexts);
  const [drafts, setDrafts] = useState<SavedDraft[]>(loadDrafts);

  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [urlError, setUrlError] = useState<string | null>(null);
  const [preview, setPreview] = useState<VideoPreview | null>(null);

  const [durationMode, setDurationMode] = useState<DurationMode>('auto');
  const [customMinutes, setCustomMinutes] = useState(20);
  const [spokenLang, setSpokenLang] = useState<SpokenLang>('auto');
  const [translateTargets, setTranslateTargets] = useState<Record<SupportedLang, boolean>>({
    ckb: false,
    ar: true,
    en: true,
  });
  const [includeTimestamps, setIncludeTimestamps] = useState(true);

  const [isRunning, setIsRunning] = useState(false);
  const [segments, setSegments] = useState<SegmentItem[]>([]);
  const [progressStatus, setProgressStatus] = useState('');
  const [progressPercent, setProgressPercent] = useState(0);
  const [runError, setRunError] = useState<string | null>(null);

  const [activeEditorLang, setActiveEditorLang] = useState<SupportedLang>('ckb');
  const [compareAll, setCompareAll] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [installSheetOpen, setInstallSheetOpen] = useState(false);
  const [installBannerDismissed, setInstallBannerDismissed] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const isOnline = useOnlineStatus();
  const {canPromptNative, isInstalled, isIOS, install} = usePWAInstall();

  const t = DICTIONARIES[prefs.uiLang];

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2800);
  }, []);

  // Sync HTML lang, dir, and dark class
  useEffect(() => {
    document.documentElement.lang = prefs.uiLang;
    document.documentElement.dir = LANG_META[prefs.uiLang].dir;
    document.documentElement.classList.toggle('dark', prefs.theme === 'dark');
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota issues
    }
  }, [prefs]);

  // Persist editor texts automatically
  useEffect(() => {
    try {
      localStorage.setItem(TEXTS_KEY, JSON.stringify(texts));
    } catch {
      // Ignore storage quota issues
    }
  }, [texts]);

  // Persist saved drafts automatically
  useEffect(() => {
    try {
      localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts));
    } catch {
      // Ignore storage quota issues
    }
  }, [drafts]);

  // Fetch video preview & optional duration metadata
  useEffect(() => {
    const trimmed = youtubeUrl.trim();
    if (!trimmed) {
      setPreview(null);
      setUrlError(null);
      return;
    }

    const parsed = parseYouTubeUrl(trimmed);
    if (!parsed) {
      setPreview(null);
      return;
    }

    setUrlError(null);
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/oembed?url=${encodeURIComponent(parsed.canonicalUrl)}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as VideoPreview;
        setPreview(data);
      } catch {
        // Ignore abort / network errors for preview
      }
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [youtubeUrl]);

  const effectiveMinutes = useMemo(() => {
    if (durationMode === 'auto') {
      if (preview?.durationSeconds && preview.durationSeconds > 0) {
        return Math.min(MAX_VIDEO_MINUTES, Math.max(1, Math.ceil(preview.durationSeconds / 60)));
      }
      return MAX_VIDEO_MINUTES;
    }
    if (durationMode === 'custom') {
      return Math.min(MAX_VIDEO_MINUTES, Math.max(1, customMinutes));
    }
    return Math.min(MAX_VIDEO_MINUTES, Number.parseInt(durationMode, 10) || MAX_VIDEO_MINUTES);
  }, [durationMode, customMinutes, preview]);

  const plannedSegmentCount = useMemo(
    () => buildSegments(effectiveMinutes).length,
    [effectiveMinutes]
  );

  const handleChangeSpokenLang = (lang: SpokenLang) => {
    setSpokenLang(lang);
    if (lang !== 'auto') {
      setTranslateTargets((prev) => ({...prev, [lang]: false}));
    }
  };

  const handleToggleTranslateTarget = (lang: SupportedLang) => {
    if (spokenLang === lang) return;
    setTranslateTargets((prev) => ({...prev, [lang]: !prev[lang]}));
  };

  const handlePasteUrl = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip.trim()) {
        setYoutubeUrl(clip.trim());
        setUrlError(null);
      }
    } catch {
      showToast(t.youtubePlaceholder);
    }
  };

  const handleSaveDraft = useCallback(
    (overrideTexts?: TrilingualTexts, silent = false) => {
      const targetTexts = overrideTexts ?? texts;
      if (!targetTexts.ckb.trim() && !targetTexts.ar.trim() && !targetTexts.en.trim()) {
        if (!silent) showToast(t.errEmptyText);
        return;
      }

      const fallbackTitle = (
        targetTexts.ckb.trim() ||
        targetTexts.ar.trim() ||
        targetTexts.en.trim()
      )
        .split('\n')[0]
        .slice(0, 60);

      const now = new Date().toISOString();
      const draft: SavedDraft = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: preview?.title || fallbackTitle || t.appName,
        youtubeUrl: preview?.canonicalUrl || youtubeUrl.trim(),
        createdAt: now,
        updatedAt: now,
        texts: {...targetTexts},
      };

      setDrafts((prev) => [draft, ...prev].slice(0, 40));
      if (!silent) showToast(t.draftSaved);
    },
    [texts, preview, youtubeUrl, t.appName, t.draftSaved, t.errEmptyText, showToast]
  );

  const handleStartTranscription = async () => {
    if (isRunning) return;

    const parsed = parseYouTubeUrl(youtubeUrl);
    if (!parsed) {
      setUrlError(t.errInvalidUrl);
      return;
    }

    if (!isOnline) {
      showToast(t.errOffline);
      return;
    }

    const targets = LANG_ORDER.filter((lang) => lang !== spokenLang && translateTargets[lang]);
    const initialSegments = buildSegments(effectiveMinutes);

    setUrlError(null);
    setRunError(null);
    setIsRunning(true);
    setSegments(initialSegments);
    setProgressPercent(0);
    setProgressStatus('');

    const workingTexts: TrilingualTexts = {ckb: '', ar: '', en: ''};
    setTexts(workingTexts);

    const controller = new AbortController();
    abortRef.current = controller;

    let primaryDetected: SupportedLang | null = null;
    let workingSegments = [...initialSegments];
    let completedProperly = false;

    try {
      for (let i = 0; i < workingSegments.length; i++) {
        const current = workingSegments[i];
        workingSegments = workingSegments.map((s, idx) =>
          idx === i ? {...s, status: 'running'} : s
        );
        setSegments(workingSegments);
        setProgressPercent(Math.round((i / workingSegments.length) * 100));
        setProgressStatus(
          formatMessage(t.processingSegment, {
            i: i + 1,
            n: workingSegments.length,
            range: current.label,
          })
        );

        const res = await fetch('/api/transcribe-segment', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            youtubeUrl: parsed.canonicalUrl,
            startSec: current.startSec,
            endSec: current.endSec,
            spokenLang,
            targetLangs: targets,
            includeTimestamps,
          }),
          signal: controller.signal,
        });

        const payload = (await res.json().catch(() => ({}))) as Partial<TranscribeSegmentResponse> & {
          error?: string;
        };

        if (!res.ok) {
          throw new Error(payload.error || `Request failed (${res.status})`);
        }

        if (payload.endOfVideo) {
          workingSegments = workingSegments.map((s, idx) =>
            idx >= i ? {...s, status: 'skipped'} : s
          );
          setSegments(workingSegments);
          setProgressPercent(100);
          setProgressStatus(t.completedAll);
          completedProperly = true;
          break;
        }

        const detected: SupportedLang =
          payload.detectedLanguage === 'ckb' ||
          payload.detectedLanguage === 'ar' ||
          payload.detectedLanguage === 'en'
            ? payload.detectedLanguage
            : spokenLang !== 'auto'
            ? spokenLang
            : 'ckb';

        if (!primaryDetected) {
          primaryDetected = detected;
          setActiveEditorLang(primaryDetected);
        }

        if (payload.transcript) {
          workingTexts[detected] = appendSection(workingTexts[detected], payload.transcript);
        }

        if (payload.translations) {
          for (const lang of LANG_ORDER) {
            if (lang !== detected && payload.translations[lang]) {
              workingTexts[lang] = appendSection(workingTexts[lang], payload.translations[lang]);
            }
          }
        }

        setTexts({...workingTexts});

        workingSegments = workingSegments.map((s, idx) =>
          idx === i ? {...s, status: 'done'} : s
        );
        setSegments(workingSegments);
        setProgressPercent(Math.round(((i + 1) / workingSegments.length) * 100));

        if (i === workingSegments.length - 1) {
          setProgressStatus(t.completedAll);
          completedProperly = true;
        }
      }

      if (
        completedProperly &&
        (workingTexts.ckb.trim() || workingTexts.ar.trim() || workingTexts.en.trim())
      ) {
        handleSaveDraft(workingTexts, true);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        const doneCount = workingSegments.filter((s) => s.status === 'done').length;
        setSegments(
          workingSegments.map((s) => (s.status === 'running' ? {...s, status: 'queued'} : s))
        );
        setProgressPercent(Math.round((doneCount / workingSegments.length) * 100));
        setProgressStatus(t.stoppedEarly);
      } else {
        const message = err instanceof Error ? err.message : 'Unexpected transcription error.';
        setSegments(
          workingSegments.map((s) =>
            s.status === 'running' ? {...s, status: 'error', error: message} : s
          )
        );
        setRunError(message);
        showToast(message);
      }
    } finally {
      abortRef.current = null;
      setIsRunning(false);
    }
  };

  const handleStopTranscription = () => {
    abortRef.current?.abort();
  };

  const handleTranslateActive = async () => {
    const sourceText = texts[activeEditorLang].trim();
    if (!sourceText) {
      showToast(t.errEmptyText);
      return;
    }
    if (!isOnline) {
      showToast(t.errOffline);
      return;
    }

    const targets = LANG_ORDER.filter((l) => l !== activeEditorLang);
    setIsTranslating(true);
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          text: sourceText,
          sourceLang: activeEditorLang,
          targetLangs: targets,
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as {
        translations?: Partial<TrilingualTexts>;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(payload.error || `Translation failed (${res.status})`);
      }

      if (payload.translations) {
        setTexts((prev) => ({
          ckb: payload.translations?.ckb ? payload.translations.ckb.trim() : prev.ckb,
          ar: payload.translations?.ar ? payload.translations.ar.trim() : prev.ar,
          en: payload.translations?.en ? payload.translations.en.trim() : prev.en,
        }));
      }
      showToast(t.completedAll);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Translation failed.';
      showToast(message);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleCopyActive = async () => {
    const value = texts[activeEditorLang].trim();
    if (!value) {
      showToast(t.errEmptyText);
      return;
    }
    const ok = await copyToClipboard(value);
    if (ok) showToast(t.copied);
  };

  const handleDownloadActive = () => {
    const value = texts[activeEditorLang].trim();
    if (!value) {
      showToast(t.errEmptyText);
      return;
    }
    downloadTextFile(`yousif-kurdi-${activeEditorLang}.txt`, value);
    showToast(t.downloaded);
  };

  const handleDownloadAll = () => {
    const combined = buildCombinedExport(texts);
    if (!combined) {
      showToast(t.errEmptyText);
      return;
    }
    downloadTextFile('yousif-kurdi-all.txt', combined);
    showToast(t.downloaded);
  };

  const handleInstallClick = async () => {
    if (canPromptNative) {
      const accepted = await install();
      if (accepted) setInstallBannerDismissed(true);
    } else {
      setInstallSheetOpen(true);
    }
  };

  return (
    <div className="min-h-dvh bg-[#f4f7f6] pb-safe text-[#0e1718] dark:bg-[#0b1315] dark:text-[#eef4f4]">
      <Header
        uiLang={prefs.uiLang}
        onChangeUiLang={(lang) => setPrefs((prev) => ({...prev, uiLang: lang}))}
        t={t}
        isDark={prefs.theme === 'dark'}
        onToggleTheme={() =>
          setPrefs((prev) => ({...prev, theme: prev.theme === 'dark' ? 'light' : 'dark'}))
        }
        draftCount={drafts.length}
        onOpenHistory={() => setHistoryOpen(true)}
        showInstallButton={!isInstalled}
        onInstallClick={handleInstallClick}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Offline Notice */}
        {!isOnline && (
          <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-200">
            <WifiOff className="h-4 w-4 shrink-0" />
            <span>{t.offlineBanner}</span>
          </div>
        )}

        {/* Android Install Prompt Banner */}
        {canPromptNative && !isInstalled && !installBannerDismissed && (
          <section className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50/90 px-4 py-3.5 dark:border-teal-800/70 dark:bg-teal-950/40">
            <div className="min-w-0">
              <p className="text-sm font-bold text-teal-950 dark:text-teal-100">
                {t.installTitle}
              </p>
              <p className="text-xs text-teal-800 dark:text-teal-300">{t.installBannerDesc}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handleInstallClick}
                className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-teal-700 px-4 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{t.installNow}</span>
              </button>
              <button
                type="button"
                onClick={() => setInstallBannerDismissed(true)}
                aria-label={t.close}
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-teal-800 hover:bg-teal-100 dark:text-teal-300 dark:hover:bg-teal-900/50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </section>
        )}

        {/* Intro Heading + Mobile Language Switcher */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:mb-7 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <h1 className="text-balance text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {t.heroTitle}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-slate-400">
              {t.heroSubtitle}
            </p>
          </div>

          <div
            role="group"
            aria-label="Language switcher"
            className="grid grid-cols-3 gap-1 rounded-xl bg-slate-200/70 p-1 sm:hidden dark:bg-slate-800/80"
          >
            {LANG_ORDER.map((lang) => {
              const active = prefs.uiLang === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setPrefs((prev) => ({...prev, uiLang: lang}))}
                  className={`min-h-[38px] whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-teal-700 text-white dark:bg-teal-600'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {LANG_META[lang].label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 2-Column Studio Grid (stacks cleanly on mobile) */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SourcePanel
              t={t}
              youtubeUrl={youtubeUrl}
              onChangeUrl={setYoutubeUrl}
              onPasteUrl={handlePasteUrl}
              urlError={urlError}
              preview={preview}
              durationMode={durationMode}
              onChangeDurationMode={setDurationMode}
              customMinutes={customMinutes}
              onChangeCustomMinutes={setCustomMinutes}
              plannedSegmentCount={plannedSegmentCount}
              spokenLang={spokenLang}
              onChangeSpokenLang={handleChangeSpokenLang}
              translateTargets={translateTargets}
              onToggleTranslateTarget={handleToggleTranslateTarget}
              includeTimestamps={includeTimestamps}
              onToggleTimestamps={() => setIncludeTimestamps((prev) => !prev)}
              isRunning={isRunning}
              onStart={handleStartTranscription}
              onStop={handleStopTranscription}
              segments={segments}
              progressStatus={progressStatus}
              progressPercent={progressPercent}
              runError={runError}
            />
          </div>

          <div className="lg:col-span-7">
            <EditorPanel
              t={t}
              texts={texts}
              activeLang={activeEditorLang}
              onChangeActiveLang={setActiveEditorLang}
              onChangeText={(lang, value) => setTexts((prev) => ({...prev, [lang]: value}))}
              compareAll={compareAll}
              onToggleCompareAll={() => setCompareAll((prev) => !prev)}
              isTranslating={isTranslating}
              onTranslateActive={handleTranslateActive}
              onCopyActive={handleCopyActive}
              onDownloadActive={handleDownloadActive}
              onDownloadAll={handleDownloadAll}
              onSaveDraft={() => handleSaveDraft()}
              onClearActive={() => setTexts((prev) => ({...prev, [activeEditorLang]: ''}))}
              onClearAll={() => setTexts({ckb: '', ar: '', en: ''})}
            />
          </div>
        </div>
      </main>

      <footer className="mx-auto max-w-7xl px-4 pb-8 pt-2 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-4 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
          <span>{t.appName}</span>
          <a
            href="/api/download-project"
            download="yousif-kurdi.zip"
            className="inline-flex min-h-[36px] items-center gap-1.5 font-semibold text-teal-700 underline-offset-4 transition-colors hover:text-teal-800 hover:underline dark:text-teal-400 dark:hover:text-teal-300"
          >
            <Download className="h-3.5 w-3.5 shrink-0" />
            <span>{t.downloadProjectZip}</span>
          </a>
        </div>
      </footer>

      <HistoryDrawer
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        t={t}
        drafts={drafts}
        onOpenDraft={(draft) => {
          setTexts({...draft.texts});
          if (draft.youtubeUrl) setYoutubeUrl(draft.youtubeUrl);
          const firstFilled = LANG_ORDER.find((l) => draft.texts[l].trim());
          if (firstFilled) setActiveEditorLang(firstFilled);
          setHistoryOpen(false);
        }}
        onDeleteDraft={(id) => setDrafts((prev) => prev.filter((d) => d.id !== id))}
        onDownloaded={() => showToast(t.downloaded)}
      />

      <InstallSheet
        open={installSheetOpen}
        onClose={() => setInstallSheetOpen(false)}
        t={t}
        isIOS={isIOS}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full bg-slate-900 px-5 py-2.5 text-center text-xs font-semibold text-white shadow-lg dark:bg-slate-100 dark:text-slate-900"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
