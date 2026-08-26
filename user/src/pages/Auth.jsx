import React, { useState, useEffect } from 'react';
import { useUserStore } from '../store/userStore';
import { useNavigate } from 'react-router-dom';
import { LogIn, UserPlus, Lock, Mail, User, ShieldAlert } from 'lucide-react';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, register, isAuthenticated, authError, isLoading } = useUserStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/explorer');
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLogin) {
      const success = await login(username, password);
      if (success) navigate('/explorer');
    } else {
      const success = await register(username, email, password);
      if (success) {
        setIsLogin(true);
        setUsername('');
        setPassword('');
        alert('Registration successful! Please login.');
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-dark-bg transition-colors duration-300 p-4">
      {/* Background Gradients */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-light-primary/10 dark:bg-dark-cardDark/40 rounded-full filter blur-3xl -z-10 animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-dark-accent/15 rounded-full filter blur-3xl -z-10 animate-pulse" style={{ animationDelay: '1s' }}></div>

      <div className="w-full max-w-md p-8 rounded-3xl glass-panel-heavy shadow-2xl transition-all duration-300">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-light-primary to-dark-accent dark:from-dark-cardDark dark:to-dark-accent text-white font-extrabold text-2xl shadow-lg mb-3 animate-glow">
            ⚡
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-light-text dark:text-dark-text">
            {isLogin ? 'Welcome Back CogniCode' : 'Create Your Account'}
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
            {isLogin ? 'Unlock your potential, one compilation at a time.' : 'Join the elite coding and learning platform today.'}
          </p>
        </div>

        {/* Error Alert */}
        {authError && (
          <div className="flex items-center gap-2.5 p-3.5 mb-5 text-sm text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-2xl">
            <ShieldAlert size={18} className="shrink-0" />
            <span className="font-medium leading-tight">{authError}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
              Username
            </label>
            <div className="relative">
              <User className="absolute left-3 top-3 text-gray-400" size={16} />
              <input
                type="text"
                required
                placeholder="e.g. student"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 dark:bg-dark-bg/60 border border-gray-300 dark:border-dark-accent/30 rounded-2xl text-light-text dark:text-dark-text outline-none focus:border-light-primary dark:focus:border-dark-accent transition-colors"
              />
            </div>
          </div>

          {!isLogin && (
            <div>
              <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 text-gray-400" size={16} />
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 dark:bg-dark-bg/60 border border-gray-300 dark:border-dark-accent/30 rounded-2xl text-light-text dark:text-dark-text outline-none focus:border-light-primary dark:focus:border-dark-accent transition-colors"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-gray-400" size={16} />
              <input
                type="password"
                required
                placeholder={isLogin ? '••••••••' : 'Minimum 6 characters'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 dark:bg-dark-bg/60 border border-gray-300 dark:border-dark-accent/30 rounded-2xl text-light-text dark:text-dark-text outline-none focus:border-light-primary dark:focus:border-dark-accent transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-gradient-to-r from-light-primary to-blue-600 dark:from-dark-cardDark dark:to-dark-cardMedium text-white font-bold rounded-2xl shadow-lg hover:opacity-95 transition-opacity flex items-center justify-center gap-2 mt-6 disabled:opacity-50"
          >
            {isLoading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : isLogin ? (
              <>
                <LogIn size={18} /> Sign In
              </>
            ) : (
              <>
                <UserPlus size={18} /> Create Account
              </>
            )}
          </button>
        </form>

        {/* Tab Switch Links */}
        <div className="text-center mt-6">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-xs font-semibold text-light-primary dark:text-dark-accent hover:underline bg-transparent"
          >
            {isLogin ? "Don't have an account? Sign Up" : 'Already have an account? Sign In'}
          </button>
        </div>

        {/* Test Accounts Tip */}
        {isLogin && (
          <div className="mt-8 p-3 rounded-2xl bg-gray-100 dark:bg-dark-cardDark/50 border border-gray-200 dark:border-dark-accent/15 text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">
            <span className="font-bold text-light-primary dark:text-dark-accent">💡 Presentation Tip:</span> Use username <code className="font-mono bg-white dark:bg-dark-bg px-1 py-0.5 rounded text-red-400">student</code> and password <code className="font-mono bg-white dark:bg-dark-bg px-1 py-0.5 rounded text-red-400">password</code> to log in with full preloaded metrics.
          </div>
        )}
      </div>
    </div>
  );
}
