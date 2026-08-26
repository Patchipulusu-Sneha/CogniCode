import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useUserStore } from '../store/userStore';
import { Sun, Moon, LogOut, Code, User, Award, BookOpen, Flame } from 'lucide-react';

export default function Header() {
  const { user, logout, theme, toggleTheme } = useUserStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <header className="sticky top-0 bg-white/80 dark:bg-dark-bg/85 backdrop-blur-md border-b border-gray-200 dark:border-dark-accent/20 z-40 px-6 py-1.5 transition-colors duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <NavLink to="/explorer" className="flex items-center gap-2 font-bold text-xl text-light-text dark:text-dark-text tracking-tight group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-light-primary to-blue-600 dark:from-dark-cardDark dark:to-dark-accent text-white flex items-center justify-center font-extrabold text-sm shadow-md group-hover:scale-105 transition-transform">
            ⚡
          </div>
          <span>CogniCode</span>
        </NavLink>

        {/* Navigation Routes */}
        <nav className="hidden md:flex items-center gap-1.5">
          <NavLink
            to="/explorer"
            className={({ isActive }) =>
              `px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-light-primary/10 text-light-primary dark:bg-dark-accent/15 dark:text-dark-accent'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-cardDark/50'
              }`
            }
          >
            <span className="flex items-center gap-1.5"><Code size={16} /> Problems</span>
          </NavLink>
          <NavLink
            to="/courses"
            className={({ isActive }) =>
              `px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-light-primary/10 text-light-primary dark:bg-dark-accent/15 dark:text-dark-accent'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-cardDark/50'
              }`
            }
          >
            <span className="flex items-center gap-1.5"><BookOpen size={16} /> CS Courses</span>
          </NavLink>
          <NavLink
            to="/leaderboard"
            className={({ isActive }) =>
              `px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-light-primary/10 text-light-primary dark:bg-dark-accent/15 dark:text-dark-accent'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-cardDark/50'
              }`
            }
          >
            <span className="flex items-center gap-1.5"><Award size={16} /> Leaderboard</span>
          </NavLink>
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-light-primary/10 text-light-primary dark:bg-dark-accent/15 dark:text-dark-accent'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-cardDark/50'
              }`
            }
          >
            <span className="flex items-center gap-1.5"><User size={16} /> Profile</span>
          </NavLink>
        </nav>

        {/* Right Side Options */}
        <div className="flex items-center gap-4">
          {/* User Score & Streak Panel */}
          {user && (
            <div className="hidden sm:flex items-center gap-3.5 px-3 py-1 bg-gray-100 dark:bg-dark-cardDark/50 border border-gray-200 dark:border-dark-accent/15 rounded-xl text-xs font-semibold">
              <span className="flex items-center gap-1 text-yellow-500" title="Streak count">
                <Flame size={14} className="fill-current" />
                <span>{user.streak || 0}d</span>
              </span>
              <span className="text-gray-300">|</span>
              <span className="text-light-primary dark:text-dark-accent" title="Accumulated score">
                🏆 {user.points || 0} pts
              </span>
            </div>
          )}

          {/* Theme Controller */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl border border-gray-200 dark:border-dark-accent/25 hover:bg-gray-100 dark:hover:bg-dark-cardDark text-gray-600 dark:text-gray-400 transition-colors"
            title="Toggle Light/Dark Theme"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="p-2 rounded-xl border border-red-200 dark:border-red-950/20 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
            title="Sign Out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
