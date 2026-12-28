import React from 'react';
import {Smartphone, X} from 'lucide-react';
import type {Dictionary} from '../i18n';

interface InstallSheetProps {
  open: boolean;
  onClose: () => void;
  t: Dictionary;
  isIOS: boolean;
}

export const InstallSheet: React.FC<InstallSheetProps> = ({open, onClose, t, isIOS}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.installGuideTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-t-3xl border border-slate-200 bg-white p-5 pb-safe shadow-xl sm:rounded-2xl sm:p-6 dark:border-slate-800 dark:bg-[#111c1f]">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-300 sm:hidden dark:bg-slate-700" />
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
              <Smartphone className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {t.installGuideTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <ol className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {isIOS ? (
            <>
              <li className="flex gap-2.5">
                <span className="font-mono-tabular font-semibold text-teal-700 dark:text-teal-400">
                  1.
                </span>
                <span>{t.installIosStep1}</span>
              </li>
              <li className="flex gap-2.5">
                <span className="font-mono-tabular font-semibold text-teal-700 dark:text-teal-400">
                  2.
                </span>
                <span>{t.installIosStep2}</span>
              </li>
            </>
          ) : (
            <>
              <li className="flex gap-2.5">
                <span className="font-mono-tabular font-semibold text-teal-700 dark:text-teal-400">
                  1.
                </span>
                <span>{t.installAndroidStep1}</span>
              </li>
              <li className="flex gap-2.5">
                <span className="font-mono-tabular font-semibold text-teal-700 dark:text-teal-400">
                  2.
                </span>
                <span>{t.installAndroidStep2}</span>
              </li>
            </>
          )}
        </ol>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 min-h-[46px] w-full rounded-xl bg-teal-700 text-sm font-semibold text-white transition-colors hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
        >
          {t.close}
        </button>
      </div>
    </div>
  );
};
