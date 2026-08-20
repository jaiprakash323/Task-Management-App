import React from 'react';
import { Search, Filter, Calendar, SlidersHorizontal, RotateCcw, X } from 'lucide-react';

export const FilterBar = ({ filters, onFilterChange, onResetFilters }) => {
  const hasActiveFilters =
    filters.status !== 'ALL' ||
    filters.priority !== 'ALL' ||
    filters.search !== '' ||
    filters.startDate !== '' ||
    filters.endDate !== '' ||
    filters.sortBy !== 'createdAt';

  return (
    <div className="glass-panel p-4 rounded-2xl border border-slate-800/80 mb-6 space-y-4">
      {/* Top Search & Primary Filters Row */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        {/* Search Bar */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="filter-search"
            name="search"
            type="text"
            aria-label="Search tasks by title, description, or location"
            value={filters.search}
            onChange={(e) => onFilterChange({ search: e.target.value, page: 1 })}
            placeholder="Search by title, description, or location..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl text-sm glass-input placeholder-slate-500"
          />
          {filters.search && (
            <button
              onClick={() => onFilterChange({ search: '', page: 1 })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Quick Status Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {[
            { id: 'ALL', label: 'All Status' },
            { id: 'PENDING', label: 'Pending' },
            { id: 'IN_PROGRESS', label: 'In Progress' },
            { id: 'DONE', label: 'Done' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => onFilterChange({ status: item.id, page: 1 })}
              className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                filters.status === item.id
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-slate-900/80 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Advanced Filters Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-800/60 text-xs">
        {/* Priority Filter */}
        <div className="flex items-center gap-2 bg-slate-900/60 border border-slate-800 px-3 py-2 rounded-xl">
          <Filter className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
          <label htmlFor="filter-priority" className="text-slate-400 font-medium shrink-0">Priority:</label>
          <select
            id="filter-priority"
            name="priority"
            aria-label="Filter tasks by priority"
            value={filters.priority}
            onChange={(e) => onFilterChange({ priority: e.target.value, page: 1 })}
            className="bg-transparent text-slate-200 font-semibold focus:outline-none w-full cursor-pointer"
          >
            <option value="ALL" className="bg-slate-900 text-slate-200">All Priorities</option>
            <option value="HIGH" className="bg-slate-900 text-rose-400">High Priority</option>
            <option value="MEDIUM" className="bg-slate-900 text-amber-400">Medium Priority</option>
            <option value="LOW" className="bg-slate-900 text-slate-300">Low Priority</option>
          </select>
        </div>

        {/* Date Range Start & End */}
        <div className="flex items-center gap-2 bg-slate-900/60 border border-slate-800 px-3 py-1.5 rounded-xl">
          <Calendar className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
          <div className="flex items-center gap-1 w-full">
            <input
              id="filter-start-date"
              name="startDate"
              type="date"
              aria-label="Filter tasks start date"
              value={filters.startDate || ''}
              onChange={(e) => onFilterChange({ startDate: e.target.value, page: 1 })}
              className="bg-transparent text-slate-200 focus:outline-none w-full cursor-pointer text-xs"
              placeholder="Start"
            />
            <span className="text-slate-600">-</span>
            <input
              id="filter-end-date"
              name="endDate"
              type="date"
              aria-label="Filter tasks end date"
              value={filters.endDate || ''}
              onChange={(e) => onFilterChange({ endDate: e.target.value, page: 1 })}
              className="bg-transparent text-slate-200 focus:outline-none w-full cursor-pointer text-xs"
              placeholder="End"
            />
          </div>
        </div>

        {/* Sort Field & Order */}
        <div className="flex items-center gap-2 bg-slate-900/60 border border-slate-800 px-3 py-2 rounded-xl">
          <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
          <label htmlFor="filter-sort-by" className="text-slate-400 font-medium shrink-0">Sort By:</label>
          <select
            id="filter-sort-by"
            name="sortBy"
            aria-label="Sort tasks by field"
            value={filters.sortBy}
            onChange={(e) => onFilterChange({ sortBy: e.target.value, page: 1 })}
            className="bg-transparent text-slate-200 font-semibold focus:outline-none w-full cursor-pointer"
          >
            <option value="createdAt" className="bg-slate-900">Created Date</option>
            <option value="dueDate" className="bg-slate-900">Due Date</option>
            <option value="priority" className="bg-slate-900">Priority Level</option>
            <option value="title" className="bg-slate-900">Title (A-Z)</option>
          </select>
        </div>

        {/* Sort Order & Reset Button */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onFilterChange({ sortOrder: filters.sortOrder === 'asc' ? 'desc' : 'asc', page: 1 })}
            className="flex-1 py-2 px-3 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-300 font-semibold hover:bg-slate-800 transition-colors flex items-center justify-center gap-1.5"
          >
            <span>{filters.sortOrder === 'asc' ? '↑ Ascending' : '↓ Descending'}</span>
          </button>

          {hasActiveFilters && (
            <button
              onClick={onResetFilters}
              title="Reset Filters"
              className="py-2 px-3 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 font-medium hover:bg-indigo-500/20 transition-colors flex items-center gap-1 shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
