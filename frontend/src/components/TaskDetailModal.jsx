import React from 'react';
import { X, Calendar, MapPin, ExternalLink, Edit3, Trash2, FileText, CheckCircle2, Clock, Flame } from 'lucide-react';
import { WeatherBadge } from './WeatherBadge';

export const TaskDetailModal = ({ isOpen, onClose, task, onEdit, onDelete, onStatusChange }) => {
  if (!isOpen || !task) return null;

  const isImageFile =
    task.fileType?.startsWith('image/') ||
    (task.fileUrl && /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(task.fileUrl));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="glass-panel w-full max-w-2xl rounded-2xl border border-slate-800 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">Task Details</span>
            <span className="text-slate-600">•</span>
            <span className="text-xs text-slate-400">ID: {task._id.slice(-6)}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onEdit(task);
              }}
              className="p-1.5 text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-colors"
              title="Edit Task"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                onClose();
                onDelete(task._id);
              }}
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
              title="Delete Task"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Title & Badges */}
          <div>
            <h1 className="text-2xl font-bold text-white mb-3">{task.title}</h1>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className={`px-3 py-1 rounded-full font-semibold border ${
                task.status === 'DONE'
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : task.status === 'IN_PROGRESS'
                  ? 'bg-sky-500/10 text-sky-400 border-sky-500/30'
                  : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
              }`}>
                {task.status}
              </span>
              <span className={`px-2.5 py-1 rounded-md uppercase font-bold text-[10px] border ${
                task.priority === 'HIGH'
                  ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                  : task.priority === 'MEDIUM'
                  ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}>
                {task.priority} PRIORITY
              </span>
              {task.dueDate && (
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-300">
                  <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Due {new Date(task.dueDate).toLocaleDateString()}</span>
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          {task.description ? (
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
              <h4 className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Description</h4>
              <p className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">{task.description}</p>
            </div>
          ) : (
            <p className="text-sm text-slate-500 italic">No description provided for this task.</p>
          )}

          {/* Weather Widget */}
          {task.location && (
            <div>
              <h4 className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Live Weather Context</h4>
              <WeatherBadge weather={task.weather} location={task.location} compact={false} />
            </div>
          )}

          {/* File Attachment Section */}
          {task.fileUrl && (
            <div>
              <h4 className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">File Attachment</h4>
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <FileText className="w-5 h-5 text-indigo-400" />
                    <div>
                      <p className="text-sm font-semibold text-slate-200">{task.fileName || 'Attached Document'}</p>
                      <p className="text-xs text-slate-400">Attached file</p>
                    </div>
                  </div>
                  <a
                    href={task.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-indigo-600/20"
                  >
                    <span>View File</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                {/* Embedded Image Preview if file is image */}
                {isImageFile && (
                  <div className="rounded-lg overflow-hidden border border-slate-800 bg-slate-950 max-h-64 flex items-center justify-center">
                    <img src={task.fileUrl} alt="Task Attachment" className="max-h-64 object-contain" />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Status Transition Row */}
          <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400">Update Task Status:</span>
            <div className="flex items-center gap-2">
              {['PENDING', 'IN_PROGRESS', 'DONE'].map((st) => (
                <button
                  key={st}
                  onClick={() => onStatusChange(task._id, st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    task.status === st
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
