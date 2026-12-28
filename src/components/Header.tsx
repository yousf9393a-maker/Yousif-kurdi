import React from 'react';
import {Download, History, Moon, Sun} from 'lucide-react';
import {LANG_META, type Dictionary} from '../i18n';
import type {SupportedLang} from '../types';

interface HeaderProps {
  uiLang: SupportedLang;
  onChangeUiLang: (lang: SupportedLang) => void;
  t: Dictionary;
  isDark: boolean;
  onToggleTheme: () => void;
  draftCount: number;
  onOpenHistory: () => void;
  showInstallButton: boolean;
  onInstallClick: () => void;
}

const LANG_ORDER: SupportedLang[] = ['ckb', 'ar', 'en'];

export const Header: React.FC<HeaderProps> = ({
  uiLang,
  onChangeUiLang,
  t,
  isDark,
  onToggleTheme,
  draftCount,
  onOpenHistory,
  showInstallButton,
  onInstallClick,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 pt-safe backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0e181b]/90">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:gap-6 sm:px-6">
        <div className="flex shrink-0 items-center gap-2.5">
          <img
            src="/icon.svg"
            alt={t.appName}
            className="h-8 w-8 shrink-0 rounded-lg object-cover"
            referrerPolicy="no-referrer"
          />
          <span className="whitespace-nowrap text-base font-bold tracking-tight text-slate-900 sm:text-lg dark:text-slate-100">
            {t.appName}
          </span>
        </div>

        <nav
          aria-label="Language switcher"
          className="hidden items-center gap-1 rounded-xl bg-slate-100 p-1 sm:flex dark:bg-slate-800/80"
        >
          {LANG_ORDER.map((lang) => {
            const active = uiLang === lang;
            return (
              <button
                key={lang}
                type="button"
                onClick={() => onChangeUiLang(lang)}
                className={`min-h-[34px] shrink-0 whitespace-nowrap rounded-lg px-3.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                  active
                    ? 'bg-teal-700 text-white shadow-xs dark:bg-teal-600'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {LANG_META[lang].short}
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenHistory}
            aria-label={t.history}
            title={t.history}
            className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <History className="h-4.5 w-4.5 shrink-0" />
            <span className="hidden text-xs font-semibold md:inline">{t.history}</span>
            {draftCount > 0 && (
              <span className="tabular-nums text-xs text-teal-700 dark:text-teal-400">
                {draftCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? t.lightTheme : t.darkTheme}
            title={isDark ? t.lightTheme : t.darkTheme}
            className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {isDark ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
          </button>

          {showInstallButton && (
            <button
              type="button"
              onClick={onInstallClick}
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-teal-700 px-3 text-xs font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              <Download className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">{t.installApp}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
