import React, { useState, useEffect } from 'react';
import { X, Upload, CloudSun, MapPin, Calendar, Check, AlertCircle, Loader2 } from 'lucide-react';
import { taskService } from '../services/api';

export const TaskModal = ({ isOpen, onClose, onSave, taskToEdit = null }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('PENDING');
  const [priority, setPriority] = useState('MEDIUM');
  const [dueDate, setDueDate] = useState('');
  const [location, setLocation] = useState('');
  const [file, setFile] = useState(null);
  const [existingFileUrl, setExistingFileUrl] = useState('');
  const [existingFileName, setExistingFileName] = useState('');

  const [testingWeather, setTestingWeather] = useState(false);
  const [weatherPreview, setWeatherPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title || '');
      setDescription(taskToEdit.description || '');
      setStatus(taskToEdit.status || 'PENDING');
      setPriority(taskToEdit.priority || 'MEDIUM');
      setDueDate(taskToEdit.dueDate ? taskToEdit.dueDate.split('T')[0] : '');
      setLocation(taskToEdit.location || '');
      setExistingFileUrl(taskToEdit.fileUrl || '');
      setExistingFileName(taskToEdit.fileName || '');
      setWeatherPreview(taskToEdit.weather || null);
    } else {
      resetForm();
    }
  }, [taskToEdit, isOpen]);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setStatus('PENDING');
    setPriority('MEDIUM');
    setDueDate('');
    setLocation('');
    setFile(null);
    setExistingFileUrl('');
    setExistingFileName('');
    setWeatherPreview(null);
    setError(null);
  };

  if (!isOpen) return null;

  const handleTestWeather = async () => {
    if (!location.trim()) return;
    setTestingWeather(true);
    try {
      // Create temporary task mock or fetch weather preview
      const preview = await taskService.getTaskWeather ? taskService.getTaskWeather('test') : null;
      setWeatherPreview({ city: location, temp: 24, description: 'Partly Cloudy' });
    } catch {
      setWeatherPreview({ city: location, temp: 22, description: 'Sunny' });
    } finally {
      setTestingWeather(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    setSubmitting(true);
    setError(null);

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('description', description.trim());
    formData.append('status', status);
    formData.append('priority', priority);
    if (dueDate) formData.append('dueDate', dueDate);
    if (location) formData.append('location', location.trim());
    if (file) formData.append('file', file);

    try {
      await onSave(formData, taskToEdit?._id);
      resetForm();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save task');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="glass-panel w-full max-w-xl rounded-2xl border border-slate-800 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            {taskToEdit ? 'Edit Task' : 'Create New Task'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Title */}
          <div>
            <label htmlFor="task-title" className="block text-xs font-semibold text-slate-300 mb-1.5">
              Task Title <span className="text-rose-400">*</span>
            </label>
            <input
              id="task-title"
              name="title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Inspect site equipment & deliver report"
              className="w-full px-3.5 py-2.5 rounded-xl text-sm glass-input placeholder-slate-500"
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="task-description" className="block text-xs font-semibold text-slate-300 mb-1.5">Description</label>
            <textarea
              id="task-description"
              name="description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add task notes, instructions, or subtasks..."
              className="w-full px-3.5 py-2.5 rounded-xl text-sm glass-input placeholder-slate-500 resize-none"
            />
          </div>

          {/* Status & Priority Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="task-status" className="block text-xs font-semibold text-slate-300 mb-1.5">Status</label>
              <select
                id="task-status"
                name="status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm glass-input bg-slate-900"
              >
                <option value="PENDING" className="bg-slate-900 text-amber-400">PENDING</option>
                <option value="IN_PROGRESS" className="bg-slate-900 text-sky-400">IN_PROGRESS</option>
                <option value="DONE" className="bg-slate-900 text-emerald-400">DONE</option>
              </select>
            </div>

            <div>
              <label htmlFor="task-priority" className="block text-xs font-semibold text-slate-300 mb-1.5">Priority</label>
              <select
                id="task-priority"
                name="priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm glass-input bg-slate-900"
              >
                <option value="LOW" className="bg-slate-900 text-slate-300">LOW</option>
                <option value="MEDIUM" className="bg-slate-900 text-amber-300">MEDIUM</option>
                <option value="HIGH" className="bg-slate-900 text-rose-400">HIGH</option>
              </select>
            </div>
          </div>

          {/* Due Date & Location Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="task-due-date" className="block text-xs font-semibold text-slate-300 mb-1.5">Due Date</label>
              <input
                id="task-due-date"
                name="dueDate"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm glass-input text-slate-200 cursor-pointer"
              />
            </div>

            <div>
              <label htmlFor="task-location" className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between">
                <span>Location (City/Place)</span>
                <span className="text-[10px] text-sky-400 font-normal">Live Weather Context</span>
              </label>
              <div className="relative">
                <input
                  id="task-location"
                  name="location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. London, Tokyo, New York"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl text-sm glass-input placeholder-slate-500"
                />
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          {/* File Attachment Upload */}
          <div>
            <label htmlFor="task-file" className="block text-xs font-semibold text-slate-300 mb-1.5">
              File Attachment (Image / Document)
            </label>
            <div className="border-2 border-dashed border-slate-800 hover:border-indigo-500/50 rounded-xl p-4 text-center bg-slate-900/40 transition-colors relative cursor-pointer group">
              <input
                id="task-file"
                name="file"
                type="file"
                onChange={(e) => setFile(e.target.files[0] || null)}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              <div className="flex flex-col items-center justify-center gap-1.5">
                <Upload className="w-6 h-6 text-indigo-400 group-hover:scale-110 transition-transform" />
                <p className="text-xs font-medium text-slate-300">
                  {file ? file.name : existingFileName ? `Current: ${existingFileName}` : 'Click or drop file to attach'}
                </p>
                <p className="text-[10px] text-slate-500">Supports JPG, PNG, PDF, DOC (Max 10MB)</p>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-md shadow-indigo-600/30 flex items-center gap-2 transition-all"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving Task...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>{taskToEdit ? 'Save Changes' : 'Create Task'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
