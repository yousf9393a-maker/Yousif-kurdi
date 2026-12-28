import React from 'react';
import {
  BookmarkPlus,
  Columns3,
  Copy,
  Download,
  FileDown,
  Languages,
  Loader2,
  Trash2,
} from 'lucide-react';
import {LANG_META, type Dictionary} from '../i18n';
import type {SupportedLang, TrilingualTexts} from '../types';
import {countWordsAndChars} from '../utils/youtube';

interface EditorPanelProps {
  t: Dictionary;
  texts: TrilingualTexts;
  activeLang: SupportedLang;
  onChangeActiveLang: (lang: SupportedLang) => void;
  onChangeText: (lang: SupportedLang, value: string) => void;
  compareAll: boolean;
  onToggleCompareAll: () => void;
  isTranslating: boolean;
  onTranslateActive: () => void;
  onCopyActive: () => void;
  onDownloadActive: () => void;
  onDownloadAll: () => void;
  onSaveDraft: () => void;
  onClearActive: () => void;
  onClearAll: () => void;
}

const LANG_ORDER: SupportedLang[] = ['ckb', 'ar', 'en'];

export const EditorPanel: React.FC<EditorPanelProps> = ({
  t,
  texts,
  activeLang,
  onChangeActiveLang,
  onChangeText,
  compareAll,
  onToggleCompareAll,
  isTranslating,
  onTranslateActive,
  onCopyActive,
  onDownloadActive,
  onDownloadAll,
  onSaveDraft,
  onClearActive,
  onClearAll,
}) => {
  const placeholderFor = (lang: SupportedLang) => {
    if (lang === 'ckb') return t.placeholderCkb;
    if (lang === 'ar') return t.placeholderAr;
    return t.placeholderEn;
  };

  const visibleLangs = compareAll ? LANG_ORDER : [activeLang];
  const hasAnyText = Boolean(texts.ckb.trim() || texts.ar.trim() || texts.en.trim());

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111c1f]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
          {t.editorTitle}
        </h2>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSaveDraft}
            disabled={!hasAnyText}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <BookmarkPlus className="h-3.5 w-3.5 shrink-0" />
            <span>{t.saveDraft}</span>
          </button>

          <button
            type="button"
            onClick={onToggleCompareAll}
            className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors ${
              compareAll
                ? 'bg-teal-700 text-white dark:bg-teal-600'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <Columns3 className="h-3.5 w-3.5 shrink-0" />
            <span>{compareAll ? t.tabsView : t.compareAll}</span>
          </button>
        </div>
      </div>

      {/* Language Tabs (Hidden in Compare All 3 mode) */}
      {!compareAll && (
        <div
          role="tablist"
          className="mb-4 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80"
        >
          {LANG_ORDER.map((lang) => {
            const active = activeLang === lang;
            const hasContent = Boolean(texts[lang].trim());
            return (
              <button
                key={lang}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeActiveLang(lang)}
                className={`min-h-[42px] whitespace-nowrap rounded-lg px-2 text-xs font-semibold transition-colors sm:text-sm ${
                  active
                    ? 'bg-white text-teal-800 shadow-xs dark:bg-[#111c1f] dark:text-teal-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                <span>{LANG_META[lang].label}</span>
                {hasContent && !active && (
                  <span className="ms-1.5 text-[10px] text-teal-700 dark:text-teal-400">•</span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Textarea Editors */}
      <div className={compareAll ? 'space-y-5' : ''}>
        {visibleLangs.map((lang) => {
          const meta = LANG_META[lang];
          const {words, chars} = countWordsAndChars(texts[lang]);
          return (
            <div key={lang}>
              <div className="mb-2 flex items-baseline justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
                  <span>{meta.label}</span>
                  <span aria-hidden="true" className="font-normal text-slate-400">
                    ·
                  </span>
                  <span className="font-mono-tabular font-normal text-slate-500 dark:text-slate-400">
                    {meta.scriptHint}
                  </span>
                </div>
                <div className="tabular-nums flex items-center gap-1.5">
                  <span>
                    {words} {t.wordsLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {chars} {t.charsLabel}
                  </span>
                </div>
              </div>

              <textarea
                value={texts[lang]}
                onChange={(e) => onChangeText(lang, e.target.value)}
                dir={meta.dir}
                lang={lang}
                rows={compareAll ? 6 : 12}
                placeholder={placeholderFor(lang)}
                className="w-full resize-y rounded-xl border border-slate-300 bg-slate-50/80 p-4 text-[15px] leading-[1.85] text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-teal-600 focus:bg-white dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-500 dark:focus:bg-slate-900"
              />
            </div>
          );
        })}
      </div>

      {/* Translate Active Button */}
      <div className="mt-4">
        <button
          type="button"
          onClick={onTranslateActive}
          disabled={isTranslating || !texts[activeLang].trim()}
          className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-amber-500/50 bg-amber-50 px-4 text-sm font-semibold text-amber-800 transition-colors hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-300 dark:hover:bg-amber-950/50"
        >
          {isTranslating ? (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
          ) : (
            <Languages className="h-4 w-4 shrink-0" />
          )}
          <span className="truncate">
            {isTranslating ? t.translating : t.translateActiveBtn}
          </span>
        </button>
      </div>

      {/* Copy, Download, Clear Actions */}
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <button
          type="button"
          onClick={onCopyActive}
          disabled={!texts[activeLang].trim()}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <Copy className="h-4 w-4 shrink-0" />
          <span>{t.copy}</span>
        </button>

        <button
          type="button"
          onClick={onDownloadActive}
          disabled={!texts[activeLang].trim()}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <Download className="h-4 w-4 shrink-0" />
          <span>{t.download}</span>
        </button>

        <button
          type="button"
          onClick={onDownloadAll}
          disabled={!hasAnyText}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <FileDown className="h-4 w-4 shrink-0" />
          <span>{t.downloadAll}</span>
        </button>

        <button
          type="button"
          onClick={compareAll ? onClearAll : onClearActive}
          disabled={compareAll ? !hasAnyText : !texts[activeLang].trim()}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-transparent px-3 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-40 dark:border-slate-800 dark:text-red-400 dark:hover:bg-red-950/30"
        >
          <Trash2 className="h-4 w-4 shrink-0" />
          <span>{compareAll ? t.resetAll : t.clearText}</span>
        </button>
      </div>
    </section>
  );
};
