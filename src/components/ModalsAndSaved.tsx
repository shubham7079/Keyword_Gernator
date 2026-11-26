import React, { useEffect, useState } from 'react';
import { Bookmark, Download, FolderOpen, Trash2, X } from 'lucide-react';
import { KeywordItem, SavedList, SearchProgress } from '../types';

/* 1. Live Search Progress Overlay (with working Stop Search) */
interface ProgressModalProps {
  progress: SearchProgress;
  onStop: () => void;
}

export const ProgressModal: React.FC<ProgressModalProps> = ({ progress, onStop }) => {
  if (!progress.active) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="progress-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px] p-4"
    >
      <div className="w-full max-w-md bg-white dark:bg-[#1a2023] border border-slate-200 dark:border-[#2c3639] rounded-2xl p-6 shadow-xl text-center">
        <p className="text-xs font-semibold text-[#255a55] dark:text-[#7aa39c] mb-1">
          Live YouTube &amp; Web Keyword Scan
        </p>
        <h2
          id="progress-title"
          className="text-lg font-bold text-slate-900 dark:text-[#e8eef0] truncate"
        >
          Researching “{progress.seed}”
        </h2>
        <p className="text-xs text-slate-500 dark:text-[#8b969c] mt-1 min-h-[1.25rem]">
          {progress.stage}
        </p>

        {/* Progress Bar */}
        <div className="mt-5 mb-2 w-full h-2.5 rounded-full bg-slate-100 dark:bg-[#121618] overflow-hidden">
          <div
            className="h-full bg-[#31756e] dark:bg-[#5a9e95] transition-all duration-200"
            style={{ width: `${Math.max(4, progress.percent)}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-xs font-mono-num text-slate-500 dark:text-[#8b969c]">
          <span>Progress</span>
          <span>{progress.percent}%</span>
        </div>

        {/* Live Counter */}
        <div className="my-5 py-4 border-y border-slate-100 dark:border-[#232b2e]">
          <div className="font-mono-num text-4xl font-extrabold text-slate-900 dark:text-[#e8eef0]">
            {progress.found}
          </div>
          <div className="text-xs font-medium text-slate-500 dark:text-[#8b969c] mt-1">
            Unique Keywords Discovered
          </div>
        </div>

        <button
          type="button"
          onClick={onStop}
          className="w-full h-10 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-950/50 text-red-700 dark:text-red-300 text-sm font-semibold transition-colors cursor-pointer"
        >
          Stop Search &amp; Keep Found Keywords
        </button>

        <p className="mt-4 text-xs text-slate-500 dark:text-[#8b969c]">
          Tip: High Home Tab % combined with AP #1–#3 indicates strong browse and search demand.
        </p>
      </div>
    </div>
  );
};

/* 2. Export Modal */
interface ExportModalProps {
  open: boolean;
  totalCount: number;
  selectedCount: number;
  onClose: () => void;
  onExport: (scope: 'all' | 'selected', format: 'csv' | 'csve' | 'tsv' | 'tags') => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  open,
  totalCount,
  selectedCount,
  onClose,
  onExport,
}) => {
  const [scope, setScope] = useState<'all' | 'selected'>('all');
  const [format, setFormat] = useState<'csv' | 'csve' | 'tsv' | 'tags'>('csv');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-white dark:bg-[#1a2023] border border-slate-200 dark:border-[#2c3639] rounded-2xl p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 id="export-modal-title" className="text-lg font-bold text-slate-900 dark:text-[#e8eef0]">
              Export Keywords
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#8b969c] mt-0.5">
              Download as CSV, Excel CSV, TSV, or YouTube Studio 500-char Tags.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-[#232b2e] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="export-scope" className="block text-xs font-semibold text-slate-700 dark:text-[#d5dce0] mb-1.5">
              Keywords to Export
            </label>
            <select
              id="export-scope"
              value={scope}
              onChange={(e) => setScope(e.target.value as 'all' | 'selected')}
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2c3639] bg-[#fafbfc] dark:bg-[#121618] text-slate-900 dark:text-[#e8eef0] text-sm font-medium focus:outline-none focus:border-[#31756e]"
            >
              <option value="all">All visible keywords ({totalCount})</option>
              <option value="selected" disabled={selectedCount === 0}>
                Selected checked keywords ({selectedCount})
              </option>
            </select>
          </div>

          <div>
            <label htmlFor="export-format" className="block text-xs font-semibold text-slate-700 dark:text-[#d5dce0] mb-1.5">
              Export Format
            </label>
            <select
              id="export-format"
              value={format}
              onChange={(e) =>
                setFormat(e.target.value as 'csv' | 'csve' | 'tsv' | 'tags')
              }
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2c3639] bg-[#fafbfc] dark:bg-[#121618] text-slate-900 dark:text-[#e8eef0] text-sm font-medium focus:outline-none focus:border-[#31756e]"
            >
              <option value="csv">Comma Separated Values (.CSV)</option>
              <option value="csve">CSV for Microsoft Excel (.CSV with UTF-8 BOM)</option>
              <option value="tsv">Tab Separated Values (.TSV)</option>
              <option value="tags">YouTube Studio 500-Char Tags + Full List (.TXT)</option>
            </select>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-lg border border-slate-200 dark:border-[#2c3639] text-xs font-semibold text-slate-700 dark:text-[#d5dce0] hover:bg-slate-50 dark:hover:bg-[#232b2e] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onExport(scope, format);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#31756e] hover:bg-[#255a55] text-white text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Download File
          </button>
        </div>
      </div>
    </div>
  );
};

/* 3. Delete Confirmation Modal */
interface DeleteModalProps {
  open: boolean;
  count: number;
  onClose: () => void;
  onConfirm: () => void;
}

export const DeleteModal: React.FC<DeleteModalProps> = ({
  open,
  count,
  onClose,
  onConfirm,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-sm bg-white dark:bg-[#1a2023] border border-slate-200 dark:border-[#2c3639] rounded-2xl p-6 shadow-xl">
        <h2 id="delete-modal-title" className="text-base font-bold text-slate-900 dark:text-[#e8eef0]">
          Remove {count} selected {count === 1 ? 'keyword' : 'keywords'}?
        </h2>
        <p className="text-xs text-slate-500 dark:text-[#8b969c] mt-1.5">
          This removes the checked rows from your active working list.
        </p>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-lg border border-slate-200 dark:border-[#2c3639] text-xs font-semibold text-slate-700 dark:text-[#d5dce0] hover:bg-slate-50 dark:hover:bg-[#232b2e] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="h-9 px-4 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
};

/* 4. Save List Modal */
interface SaveListModalProps {
  open: boolean;
  defaultName: string;
  keywordCount: number;
  onClose: () => void;
  onSave: (name: string) => void;
}

export const SaveListModal: React.FC<SaveListModalProps> = ({
  open,
  defaultName,
  keywordCount,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState(defaultName);

  useEffect(() => {
    if (open) setName(defaultName);
  }, [open, defaultName]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-white dark:bg-[#1a2023] border border-slate-200 dark:border-[#2c3639] rounded-2xl p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 id="save-modal-title" className="text-lg font-bold text-slate-900 dark:text-[#e8eef0]">
              Save Keyword List
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#8b969c] mt-0.5">
              Store all {keywordCount} keywords and your Home Tab pack in this browser for instant recall.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close save modal"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-[#232b2e] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            onSave(name.trim());
            onClose();
          }}
        >
          <label htmlFor="save-list-name" className="block text-xs font-semibold text-slate-700 dark:text-[#d5dce0] mb-1.5">
            Collection Name
          </label>
          <input
            id="save-list-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={80}
            autoFocus
            className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2c3639] bg-[#fafbfc] dark:bg-[#121618] text-slate-900 dark:text-[#e8eef0] text-sm focus:outline-none focus:border-[#31756e]"
          />

          <div className="mt-5 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-lg border border-slate-200 dark:border-[#2c3639] text-xs font-semibold text-slate-700 dark:text-[#d5dce0] hover:bg-slate-50 dark:hover:bg-[#232b2e] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#31756e] hover:bg-[#255a55] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              Save List
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* 5. Saved Lists Section */
interface SavedListsSectionProps {
  lists: SavedList[];
  onLoad: (list: SavedList) => void;
  onDelete: (id: string) => void;
  onExportList: (keywords: KeywordItem[], name: string) => void;
}

export const SavedListsSection: React.FC<SavedListsSectionProps> = ({
  lists,
  onLoad,
  onDelete,
  onExportList,
}) => {
  return (
    <section id="saved" className="py-10 border-t border-slate-200/80 dark:border-[#232b2e]">
      <div className="max-w-[1280px] mx-auto px-5">
        <div className="mb-5">
          <p className="text-xs font-semibold text-[#255a55] dark:text-[#7aa39c] mb-1">
            Local Workspace Archive
          </p>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-[#e8eef0]">
            Saved Keyword Lists
          </h2>
          <p className="text-sm text-slate-600 dark:text-[#9aa6ad] mt-1">
            Reopen previous topic research, compare niches, or export saved lists anytime—no signup required.
          </p>
        </div>

        {lists.length === 0 ? (
          <div className="bg-white dark:bg-[#1a2023] border border-slate-200 dark:border-[#2c3639] rounded-xl p-8 text-center">
            <p className="text-sm font-semibold text-slate-800 dark:text-[#d5dce0]">
              No saved keyword lists yet
            </p>
            <p className="text-xs text-slate-500 dark:text-[#8b969c] mt-1">
              Run a search above and click “Save” in the toolbar to store your keyword list and Home Tab pack here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {lists.map((list) => {
              const hotCount = list.keywords.filter((k) => k.hot).length;
              return (
                <article
                  key={list.id}
                  className="bg-white dark:bg-[#1a2023] border border-slate-200 dark:border-[#2c3639] rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="text-xs text-slate-500 dark:text-[#8b969c] mb-1.5">
                      <span>{list.country.toUpperCase()}</span>
                      <span className="mx-1.5">·</span>
                      <span className="font-mono-num">{list.keywords.length} keywords</span>
                      <span className="mx-1.5">·</span>
                      <span className="font-mono-num text-orange-600 dark:text-orange-400">
                        {hotCount} Hot
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-[#e8eef0] truncate">
                      {list.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-[#8b969c] mt-1">
                      Seed: <span className="font-medium text-slate-700 dark:text-[#d5dce0]">{list.seed}</span>
                      <span className="mx-1.5">·</span>
                      {new Date(list.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-[#232b2e]">
                    <button
                      type="button"
                      onClick={() => onLoad(list)}
                      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#31756e] hover:bg-[#255a55] text-white text-xs font-semibold cursor-pointer"
                    >
                      <FolderOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      Open List
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onExportList(list.keywords, list.seed)}
                        title="Export CSV"
                        aria-label={`Export ${list.name} as CSV`}
                        className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-[#9aa6ad] dark:hover:text-white dark:hover:bg-[#232b2e] cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(list.id)}
                        title="Delete saved list"
                        aria-label={`Delete ${list.name}`}
                        className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:text-[#9aa6ad] dark:hover:text-red-400 dark:hover:bg-red-950/30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
