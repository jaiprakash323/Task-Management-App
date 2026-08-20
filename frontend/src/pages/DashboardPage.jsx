import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from '../components/Navbar';
import { StatsOverview } from '../components/StatsOverview';
import { FilterBar } from '../components/FilterBar';
import { TaskCard } from '../components/TaskCard';
import { TaskModal } from '../components/TaskModal';
import { TaskDetailModal } from '../components/TaskDetailModal';
import { Pagination } from '../components/Pagination';
import { taskService } from '../services/api';
import { Sparkles, Layers, AlertCircle, CheckCircle2, Loader2, RefreshCw } from 'lucide-react';

export const DashboardPage = () => {
  const [tasks, setTasks] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 9, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  // Filters State
  const [filters, setFilters] = useState({
    status: 'ALL',
    priority: 'ALL',
    search: '',
    startDate: '',
    endDate: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
    page: 1,
    limit: 9,
  });

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedTaskDetail, setSelectedTaskDetail] = useState(null);

  // Stats calculation
  const [allStats, setAllStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    done: 0,
    highPriority: 0,
  });

  const showToast = (message, type = 'success') => {
    setToastMessage({ message, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Fetch tasks with current filters
  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await taskService.getTasks(filters);
      setTasks(response.data || []);
      setMeta(response.meta || { total: 0, page: 1, limit: 9, totalPages: 1 });

      // Fetch unfiltered count summary for stats cards
      const statsRes = await taskService.getTasks({ limit: 1000 });
      const allTasksList = statsRes.data || [];
      setAllStats({
        total: statsRes.meta?.total || allTasksList.length,
        pending: allTasksList.filter((t) => t.status === 'PENDING').length,
        inProgress: allTasksList.filter((t) => t.status === 'IN_PROGRESS').length,
        done: allTasksList.filter((t) => t.status === 'DONE').length,
        highPriority: allTasksList.filter((t) => t.priority === 'HIGH').length,
      });
    } catch (err) {
      console.error('Fetch tasks error:', err);
      setError('Failed to fetch tasks. Please check your backend connection.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleFilterChange = (newFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const handleResetFilters = () => {
    setFilters({
      status: 'ALL',
      priority: 'ALL',
      search: '',
      startDate: '',
      endDate: '',
      sortBy: 'createdAt',
      sortOrder: 'desc',
      page: 1,
      limit: 9,
    });
  };

  const handleOpenCreateModal = () => {
    setTaskToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task) => {
    setTaskToEdit(task);
    setIsModalOpen(true);
  };

  const handleOpenDetailModal = (task) => {
    setSelectedTaskDetail(task);
    setIsDetailModalOpen(true);
  };

  const handleSaveTask = async (formData, taskId) => {
    if (taskId) {
      await taskService.updateTask(taskId, formData);
      showToast('Task updated successfully!');
    } else {
      await taskService.createTask(formData);
      showToast('Task created! Confirmation email dispatched.');
    }
    fetchTasks();
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await taskService.deleteTask(taskId);
      showToast('Task deleted successfully');
      fetchTasks();
    } catch (err) {
      showToast('Failed to delete task', 'error');
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const formData = new FormData();
      formData.append('status', newStatus);
      const updated = await taskService.updateTask(taskId, formData);
      if (newStatus === 'DONE') {
        showToast('Task completed! Notification email dispatched 🎉');
      } else {
        showToast(`Task status updated to ${newStatus}`);
      }
      fetchTasks();
    } catch (err) {
      showToast('Failed to update task status', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <Navbar onOpenCreateModal={handleOpenCreateModal} />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Toast Notification Banner */}
        {toastMessage && (
          <div
            className={`fixed bottom-6 right-6 z-50 p-4 rounded-2xl border shadow-2xl flex items-center gap-3 animate-in slide-in-from-bottom-5 duration-300 ${
              toastMessage.type === 'error'
                ? 'bg-rose-950/90 border-rose-500/30 text-rose-200'
                : 'bg-indigo-950/90 border-indigo-500/30 text-indigo-200'
            }`}
          >
            {toastMessage.type === 'error' ? (
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            )}
            <span className="text-sm font-semibold">{toastMessage.message}</span>
          </div>
        )}

        {/* Overview Stat Cards */}
        <StatsOverview
          stats={allStats}
          activeFilter={filters.status}
          onFilterSelect={(statusId) => {
            if (statusId === 'HIGH_PRIORITY') {
              handleFilterChange({ priority: 'HIGH', status: 'ALL', page: 1 });
            } else {
              handleFilterChange({ status: statusId, priority: 'ALL', page: 1 });
            }
          }}
        />

        {/* Filter & Search Bar */}
        <FilterBar
          filters={filters}
          onFilterChange={handleFilterChange}
          onResetFilters={handleResetFilters}
        />

        {/* Error Alert */}
        {error && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={fetchTasks}
              className="px-3 py-1 rounded-lg bg-rose-500/20 text-rose-200 hover:bg-rose-500/30 text-xs font-semibold flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Loading Skeleton View */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="glass-card p-6 rounded-2xl border border-slate-800/60 animate-pulse space-y-4"
              >
                <div className="flex justify-between items-center">
                  <div className="h-5 bg-slate-800 rounded-lg w-24"></div>
                  <div className="h-4 bg-slate-800 rounded-md w-12"></div>
                </div>
                <div className="h-6 bg-slate-800 rounded-lg w-3/4"></div>
                <div className="h-12 bg-slate-800/50 rounded-xl w-full"></div>
                <div className="h-4 bg-slate-800 rounded-md w-1/2"></div>
              </div>
            ))}
          </div>
        ) : tasks.length > 0 ? (
          <>
            {/* Task Grid Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {tasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onEdit={handleOpenEditModal}
                  onDelete={handleDeleteTask}
                  onStatusChange={handleStatusChange}
                  onViewDetails={handleOpenDetailModal}
                />
              ))}
            </div>

            {/* Pagination Controls */}
            <Pagination
              meta={meta}
              onPageChange={(page) => handleFilterChange({ page })}
              onLimitChange={(limit) => handleFilterChange({ limit, page: 1 })}
            />
          </>
        ) : (
          /* Empty State Illustration */
          <div className="glass-panel p-12 rounded-3xl border border-slate-800 text-center flex flex-col items-center justify-center my-8 max-w-lg mx-auto space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Layers className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-1">No Tasks Found</h3>
              <p className="text-sm text-slate-400">
                {filters.search || filters.status !== 'ALL' || filters.priority !== 'ALL'
                  ? 'No tasks match your filter criteria. Try adjusting or resetting your search filters.'
                  : 'Your task list is empty. Get started by creating your first task!'}
              </p>
            </div>
            <button
              onClick={handleOpenCreateModal}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Create New Task</span>
            </button>
          </div>
        )}
      </main>

      {/* Task Modal (Create & Edit) */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTask}
        taskToEdit={taskToEdit}
      />

      {/* Task Detail Modal */}
      <TaskDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        task={selectedTaskDetail}
        onEdit={handleOpenEditModal}
        onDelete={handleDeleteTask}
        onStatusChange={handleStatusChange}
      />
    </div>
  );
};
