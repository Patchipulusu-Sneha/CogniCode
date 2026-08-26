import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAdminStore } from '../store/adminStore';
import { 
  LayoutDashboard, 
  Code2, 
  BookOpenCheck, 
  Users, 
  LogOut, 
  Sun, 
  Moon, 
  ShieldAlert 
} from 'lucide-react';

export default function AdminLayout({ children }) {
  const { admin, logout, theme, toggleTheme } = useAdminStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-dark-bg transition-colors duration-300 overflow-hidden text-sm">
      
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-gray-250 dark:border-dark-accent/20 bg-white dark:bg-dark-cardDark flex flex-col justify-between shrink-0">
        <div>
          {/* Brand header */}
          <div className="p-6 border-b border-gray-200 dark:border-dark-accent/15 bg-gray-50 dark:bg-dark-cardDark flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#2F3675] to-[#70A6C1] text-white flex items-center justify-center font-black text-sm">
              🛡️
            </div>
            <div>
              <h2 className="font-extrabold text-light-text dark:text-dark-text leading-tight">Admin Console</h2>
              <span className="text-[9px] uppercase font-bold text-gray-400 tracking-wider">Management Core</span>
            </div>
          </div>

          {/* Navigation Links list */}
          <nav className="p-4 space-y-1">
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-light-primary text-white dark:bg-dark-accent dark:text-dark-bg font-bold shadow'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-cardMedium/30'
                }`
              }
            >
              <LayoutDashboard size={18} /> Dashboard
            </NavLink>
            
            <NavLink
              to="/questions"
              className={({ isActive }) =>
                `w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-light-primary text-white dark:bg-dark-accent dark:text-dark-bg font-bold shadow'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-cardMedium/30'
                }`
              }
            >
              <Code2 size={18} /> Questions CRUD
            </NavLink>

            <NavLink
              to="/courses"
              className={({ isActive }) =>
                `w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-light-primary text-white dark:bg-dark-accent dark:text-dark-bg font-bold shadow'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-cardMedium/30'
                }`
              }
            >
              <BookOpenCheck size={18} /> Course CRUD
            </NavLink>

            <NavLink
              to="/users"
              className={({ isActive }) =>
                `w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-light-primary text-white dark:bg-dark-accent dark:text-dark-bg font-bold shadow'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-cardMedium/30'
                }`
              }
            >
              <Users size={18} /> User Directory
            </NavLink>
          </nav>
        </div>

        {/* Sidebar Footer Panel */}
        <div className="p-4 border-t border-gray-200 dark:border-dark-accent/15 bg-gray-50/50 dark:bg-dark-bg/20 space-y-3">
          {admin && (
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-gray-100 dark:bg-dark-bg/60 border border-gray-250 dark:border-dark-accent/10">
              <div className="w-7 h-7 rounded-full bg-light-primary/10 dark:bg-dark-accent/20 text-light-primary dark:text-dark-accent flex items-center justify-center font-bold text-xs uppercase">
                {admin.username?.substring(0,2)}
              </div>
              <div className="text-[11px] truncate">
                <span className="block font-bold text-light-text dark:text-dark-text leading-none mb-0.5">{admin.username}</span>
                <span className="text-gray-400 leading-none">{admin.email}</span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <button
              onClick={toggleTheme}
              className="flex-1 py-2 px-3 border border-gray-300 dark:border-dark-accent/25 hover:bg-gray-100 dark:hover:bg-dark-cardMedium/50 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 text-gray-600 dark:text-gray-400 transition-colors"
            >
              {theme === 'dark' ? (
                <><Sun size={14} /> Light</>
              ) : (
                <><Moon size={14} /> Dark</>
              )}
            </button>

            <button
              onClick={handleLogout}
              className="p-2 border border-red-200 dark:border-red-950/20 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-colors"
              title="Logout Admin"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Panel Content container */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Simple Page Header */}
        <header className="h-16 border-b border-gray-200 dark:border-dark-accent/20 bg-white dark:bg-dark-cardDark flex items-center justify-between px-8 shrink-0">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
            <ShieldAlert size={14} /> Secure Administration Session
          </span>
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-ping"></span>
            <span className="text-xs font-bold text-green-500">Live MockDB Connected</span>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 select-text">
          {children}
        </div>
      </main>
    </div>
  );
}
