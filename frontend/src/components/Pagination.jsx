import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const Pagination = ({ meta, onPageChange, onLimitChange }) => {
  if (!meta || meta.total === 0) return null;

  const { page, totalPages, total, limit, hasPrevPage, hasNextPage } = meta;

  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  // Generate visible page numbers array
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, page - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);

    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className="glass-panel px-4 py-3 rounded-2xl border border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 text-xs text-slate-400">
      {/* Item Summary & Items Per Page Selector */}
      <div className="flex items-center gap-4">
        <span>
          Showing <strong className="text-slate-200">{startItem}</strong>-
          <strong className="text-slate-200">{endItem}</strong> of{' '}
          <strong className="text-slate-200">{total}</strong> tasks
        </span>

        <div className="flex items-center gap-1.5 border-l border-slate-800 pl-4">
          <label htmlFor="pagination-limit">Show:</label>
          <select
            id="pagination-limit"
            name="limit"
            aria-label="Select items per page"
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            className="bg-slate-900 border border-slate-800 text-slate-200 px-2 py-1 rounded-lg font-semibold focus:outline-none cursor-pointer"
          >
            <option value={6}>6</option>
            <option value={9}>9</option>
            <option value={15}>15</option>
            <option value={30}>30</option>
          </select>
        </div>
      </div>

      {/* Page Navigation Controls */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={!hasPrevPage}
          className="p-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          title="Previous Page"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {getPageNumbers().map((p) => (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={`w-8 h-8 rounded-xl font-bold transition-all ${
              p === page
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
            }`}
          >
            {p}
          </button>
        ))}

        <button
          onClick={() => onPageChange(page + 1)}
          disabled={!hasNextPage}
          className="p-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          title="Next Page"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
