import React from 'react';
import {Download, FolderOpen, Trash2, X} from 'lucide-react';
import {LANG_META, type Dictionary} from '../i18n';
import type {SavedDraft, SupportedLang} from '../types';
import {buildCombinedExport, downloadTextFile} from '../utils/youtube';

interface HistoryDrawerProps {
  open: boolean;
  onClose: () => void;
  t: Dictionary;
  drafts: SavedDraft[];
  onOpenDraft: (draft: SavedDraft) => void;
  onDeleteDraft: (id: string) => void;
  onDownloaded: () => void;
}

const LANG_ORDER: SupportedLang[] = ['ckb', 'ar', 'en'];

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  open,
  onClose,
  t,
  drafts,
  onOpenDraft,
  onDeleteDraft,
  onDownloaded,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.historyTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[85dvh] w-full max-w-lg flex-col rounded-t-3xl border border-slate-200 bg-white pb-safe shadow-xl sm:rounded-2xl dark:border-slate-800 dark:bg-[#111c1f]">
        <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-slate-300 sm:hidden dark:bg-slate-700" />
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {t.historyTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-3">
          {drafts.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.historyEmpty}
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {drafts.map((draft) => {
                const filledLangs = LANG_ORDER.filter((l) => draft.texts[l].trim().length > 0);
                const formattedDate = new Date(draft.updatedAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <li key={draft.id} className="py-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {draft.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                          <span className="tabular-nums">{formattedDate}</span>
                          {filledLangs.length > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>
                                {filledLangs.map((l) => LANG_META[l].short).join(' / ')}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onOpenDraft(draft)}
                          aria-label={t.openDraft}
                          title={t.openDraft}
                          className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-teal-700 hover:bg-teal-50 dark:text-teal-400 dark:hover:bg-teal-950/40"
                        >
                          <FolderOpen className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const combined = buildCombinedExport(draft.texts);
                            if (combined) {
                              downloadTextFile(`yousif-kurdi-${draft.id.slice(0, 6)}.txt`, combined);
                              onDownloaded();
                            }
                          }}
                          aria-label={t.downloadAll}
                          title={t.downloadAll}
                          className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteDraft(draft.id)}
                          aria-label={t.deleteDraft}
                          title={t.deleteDraft}
                          className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
