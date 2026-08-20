import React from 'react';
import { Layers, Clock, Flame, CheckCircle2, AlertTriangle } from 'lucide-react';

export const StatsOverview = ({ stats, activeFilter, onFilterSelect }) => {
  const cards = [
    {
      id: 'ALL',
      title: 'Total Tasks',
      count: stats.total || 0,
      icon: Layers,
      color: 'from-indigo-500/20 to-purple-500/20 text-indigo-400 border-indigo-500/30',
      activeColor: 'bg-indigo-600/20 border-indigo-500 text-white',
    },
    {
      id: 'PENDING',
      title: 'Pending',
      count: stats.pending || 0,
      icon: Clock,
      color: 'from-amber-500/20 to-yellow-500/20 text-amber-400 border-amber-500/30',
      activeColor: 'bg-amber-600/20 border-amber-500 text-white',
    },
    {
      id: 'IN_PROGRESS',
      title: 'In Progress',
      count: stats.inProgress || 0,
      icon: Flame,
      color: 'from-sky-500/20 to-blue-500/20 text-sky-400 border-sky-500/30',
      activeColor: 'bg-sky-600/20 border-sky-500 text-white',
    },
    {
      id: 'DONE',
      title: 'Completed',
      count: stats.done || 0,
      icon: CheckCircle2,
      color: 'from-emerald-500/20 to-teal-500/20 text-emerald-400 border-emerald-500/30',
      activeColor: 'bg-emerald-600/20 border-emerald-500 text-white',
    },
    {
      id: 'HIGH_PRIORITY',
      title: 'High Priority',
      count: stats.highPriority || 0,
      icon: AlertTriangle,
      color: 'from-rose-500/20 to-red-500/20 text-rose-400 border-rose-500/30',
      activeColor: 'bg-rose-600/20 border-rose-500 text-white',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
      {cards.map((card) => {
        const Icon = card.icon;
        const isSelected = activeFilter === card.id;

        return (
          <button
            key={card.id}
            onClick={() => onFilterSelect(card.id)}
            className={`p-4 rounded-2xl border text-left transition-all duration-200 glass-card relative overflow-hidden group ${
              isSelected
                ? `${card.activeColor} ring-1 ring-white/20 shadow-lg scale-[1.02]`
                : 'border-slate-800/80 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-400 group-hover:text-slate-200 transition-colors">
                {card.title}
              </span>
              <div className={`p-2 rounded-xl bg-gradient-to-br ${card.color} border shadow-inner`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-extrabold text-white tracking-tight">
                {card.count}
              </span>
              <span className="text-[11px] text-slate-400 font-normal">tasks</span>
            </div>
          </button>
        );
      })}
    </div>
  );
};
