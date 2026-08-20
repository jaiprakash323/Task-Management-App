import React from 'react';
import { useAuth } from '../context/AuthContext';
import { CheckSquare, LogOut, User, Sparkles } from 'lucide-react';

export const Navbar = ({ onOpenCreateModal }) => {
  const { user, logout } = useAuth();

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="sticky top-0 z-30 glass-panel border-b border-pink-500/20 bg-black/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-pink-600 via-fuchsia-600 to-rose-500 flex items-center justify-center shadow-lg shadow-pink-500/30 ring-1 ring-pink-400/30">
            <CheckSquare className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg text-white tracking-tight">TaskPulse</span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-pink-500/15 text-pink-300 border border-pink-500/30">
                PRO
              </span>
            </div>
            <p className="text-xs text-pink-200/60 font-normal hidden sm:block">Private Workspace</p>
          </div>
        </div>

        {/* Quick Actions & User Profile */}
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            onClick={onOpenCreateModal}
            className="flex items-center gap-2 bg-gradient-to-r from-pink-600 via-fuchsia-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-md shadow-pink-600/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Sparkles className="w-4 h-4 text-pink-200" />
            <span className="hidden xs:inline">New Task</span>
            <span className="xs:hidden">+</span>
          </button>

          <div className="h-6 w-px bg-pink-500/20 hidden xs:block" />

          {/* User Dropdown / Avatar */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5 bg-black/60 border border-pink-500/20 px-3 py-1.5 rounded-xl">
              <div className="w-7 h-7 rounded-lg bg-pink-500/20 border border-pink-500/40 text-pink-300 font-bold text-xs flex items-center justify-center">
                {getInitials(user?.name)}
              </div>
              <div className="text-left hidden md:block">
                <p className="text-xs font-semibold text-slate-100 leading-none">{user?.name || 'User'}</p>
                <p className="text-[11px] text-pink-200/60 leading-tight mt-0.5">{user?.email}</p>
              </div>
            </div>

            <button
              onClick={logout}
              title="Sign Out"
              className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors border border-transparent hover:border-rose-500/20"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
