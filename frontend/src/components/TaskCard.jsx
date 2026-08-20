import React from 'react';
import { WeatherBadge } from './WeatherBadge';
import { Calendar, Paperclip, Edit3, Trash2, CheckCircle2, Clock, Flame, ExternalLink, Image as ImageIcon, FileText } from 'lucide-react';

export const TaskCard = ({ task, onEdit, onDelete, onStatusChange, onViewDetails }) => {
  const getStatusBadge = (status) => {
    switch (status) {
      case 'DONE':
        return {
          label: 'Completed',
          icon: CheckCircle2,
          style: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
        };
      case 'IN_PROGRESS':
        return {
          label: 'In Progress',
          icon: Flame,
          style: 'bg-sky-500/10 text-sky-400 border-sky-500/30',
        };
      default:
        return {
          label: 'Pending',
          icon: Clock,
          style: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
        };
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'HIGH':
        return {
          label: 'HIGH',
          style: 'bg-rose-500/15 text-rose-400 border-rose-500/30 font-bold',
        };
      case 'MEDIUM':
        return {
          label: 'MEDIUM',
          style: 'bg-amber-500/15 text-amber-300 border-amber-500/30 font-semibold',
        };
      default:
        return {
          label: 'LOW',
          style: 'bg-slate-800 text-slate-400 border-slate-700 font-medium',
        };
    }
  };

  const statusInfo = getStatusBadge(task.status);
  const priorityInfo = getPriorityBadge(task.priority);
  const StatusIcon = statusInfo.icon;

  const isOverdue =
    task.dueDate &&
    task.status !== 'DONE' &&
    new Date(task.dueDate) < new Date(new Date().setHours(0, 0, 0, 0));

  const isImageFile =
    task.fileType?.startsWith('image/') ||
    (task.fileUrl && /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(task.fileUrl));

  return (
    <div className="glass-card p-5 rounded-2xl border transition-all duration-200 hover:shadow-xl hover:shadow-indigo-500/5 flex flex-col justify-between group relative overflow-hidden">
      {/* Top Header: Status & Priority */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${statusInfo.style}`}>
              <StatusIcon className="w-3.5 h-3.5" />
              <span>{statusInfo.label}</span>
            </span>
            <span className={`px-2 py-0.5 rounded-md text-[10px] uppercase tracking-wider border ${priorityInfo.style}`}>
              {priorityInfo.label}
            </span>
          </div>

          {/* Quick Action Menu */}
          <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onEdit(task)}
              title="Edit Task"
              className="p-1.5 text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-colors"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(task._id)}
              title="Delete Task"
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Title */}
        <h3
          onClick={() => onViewDetails(task)}
          className={`font-bold text-slate-100 text-lg mb-2 cursor-pointer hover:text-indigo-400 transition-colors line-clamp-1 ${
            task.status === 'DONE' ? 'line-through opacity-70' : ''
          }`}
        >
          {task.title}
        </h3>

        {/* Description */}
        {task.description && (
          <p className="text-slate-400 text-sm mb-4 line-clamp-2 leading-relaxed">
            {task.description}
          </p>
        )}
      </div>

      {/* Attachments & Weather Badges */}
      <div className="space-y-3 mt-2">
        {/* Live Weather Badge (if task location is specified) */}
        {task.location && (
          <WeatherBadge weather={task.weather} location={task.location} compact={true} />
        )}

        {/* File Attachment Pill / Thumbnail */}
        {task.fileUrl && (
          <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800/80 flex items-center justify-between gap-3 group/file">
            <div className="flex items-center gap-2.5 min-w-0">
              {isImageFile ? (
                <div className="w-8 h-8 rounded-lg overflow-hidden bg-slate-800 shrink-0 border border-slate-700">
                  <img src={task.fileUrl} alt="Attachment" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
              )}
              <div className="truncate">
                <p className="text-xs font-semibold text-slate-200 truncate">
                  {task.fileName || 'Attached File'}
                </p>
                <p className="text-[10px] text-slate-500">Document attachment</p>
              </div>
            </div>
            <a
              href={task.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/20 rounded-lg transition-colors shrink-0 flex items-center gap-1 text-xs font-medium"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        {/* Footer Row: Due Date & Quick Status Switch */}
        <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs">
          {/* Due Date Indicator */}
          {task.dueDate ? (
            <div className={`flex items-center gap-1.5 ${isOverdue ? 'text-rose-400 font-semibold' : 'text-slate-400'}`}>
              <Calendar className="w-3.5 h-3.5" />
              <span>{new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              {isOverdue && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 uppercase font-bold">
                  Overdue
                </span>
              )}
            </div>
          ) : (
            <span className="text-slate-600 text-[11px]">No due date</span>
          )}

          {/* Quick Status Toggle Button */}
          <button
            onClick={() => {
              const nextStatus =
                task.status === 'PENDING'
                  ? 'IN_PROGRESS'
                  : task.status === 'IN_PROGRESS'
                  ? 'DONE'
                  : 'PENDING';
              onStatusChange(task._id, nextStatus);
            }}
            className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 hover:underline flex items-center gap-1"
          >
            <span>Mark {task.status === 'PENDING' ? 'In Progress' : task.status === 'IN_PROGRESS' ? 'Done' : 'Pending'}</span>
            <span>→</span>
          </button>
        </div>
      </div>
    </div>
  );
};
