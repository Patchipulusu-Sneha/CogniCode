import React, { useState, useEffect } from 'react';
import { useAdminStore } from '../store/adminStore';
import { useNavigate } from 'react-router-dom';
import { Shield, KeyRound, UserCheck, ShieldAlert } from 'lucide-react';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { login, isAuthenticated, authError, isLoading, initTheme } = useAdminStore();
  const navigate = useNavigate();

  useEffect(() => {
    initTheme();
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const success = await login(username, password);
    if (success) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-dark-bg transition-colors duration-300 p-4">
      {/* Background shapes */}
      <div className="absolute top-1/3 left-1/3 w-80 h-80 bg-red-500/5 rounded-full filter blur-3xl -z-10 animate-pulse"></div>
      <div className="absolute bottom-1/3 right-1/3 w-80 h-80 bg-indigo-500/5 rounded-full filter blur-3xl -z-10 animate-pulse" style={{ animationDelay: '1.2s' }}></div>

      <div className="w-full max-w-md p-8 rounded-3xl glass-panel-heavy shadow-2xl transition-all duration-300">
        
        {/* Brand Shield Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-red-600 to-indigo-700 text-white font-extrabold text-2xl shadow-lg mb-3">
            🛡️
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-light-text dark:text-dark-text">
            Admin Portal Access
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 font-medium">
            Authentication required for structural platform changes.
          </p>
        </div>

        {/* Error alert box */}
        {authError && (
          <div className="flex items-center gap-2.5 p-3.5 mb-5 text-sm text-red-650 dark:text-red-300 bg-red-55/10 border border-red-500/20 rounded-2xl">
            <ShieldAlert size={18} className="shrink-0" />
            <span className="font-semibold leading-tight">{authError}</span>
          </div>
        )}

        {/* Credentials Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
              Admin Username
            </label>
            <div className="relative">
              <UserCheck className="absolute left-3 top-3 text-gray-400" size={16} />
              <input
                type="text"
                required
                placeholder="Username (e.g. admin)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 dark:bg-dark-bg/60 border border-gray-300 dark:border-dark-accent/30 rounded-2xl text-light-text dark:text-dark-text outline-none focus:border-light-primary dark:focus:border-dark-accent transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
              Secure Key
            </label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-3 text-gray-400" size={16} />
              <input
                type="password"
                required
                placeholder="Admin Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 dark:bg-dark-bg/60 border border-gray-300 dark:border-dark-accent/30 rounded-2xl text-light-text dark:text-dark-text outline-none focus:border-light-primary dark:focus:border-dark-accent transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-gradient-to-r from-red-650 to-indigo-750 text-white font-bold rounded-2xl shadow-lg hover:opacity-95 transition-opacity flex items-center justify-center gap-2 mt-6 disabled:opacity-50"
            style={{ backgroundImage: 'linear-gradient(135deg, #2F3675 0%, #315594 100%)' }}
          >
            {isLoading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                <Shield size={18} /> Authenticate Session
              </>
            )}
          </button>
        </form>

        <div className="mt-8 p-3.5 rounded-2xl bg-gray-100 dark:bg-dark-cardDark/50 border border-gray-200 dark:border-dark-accent/15 text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed text-center">
          💡 Use credentials: <code className="font-bold text-light-primary dark:text-dark-accent">admin</code> / <code className="font-bold text-light-primary dark:text-dark-accent">admin</code>
        </div>
      </div>
    </div>
  );
}
