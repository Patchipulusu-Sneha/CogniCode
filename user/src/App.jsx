import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useUserStore } from './store/userStore';
import Auth from './pages/Auth';
import ProblemExplorer from './pages/ProblemExplorer';
import ProblemWorkspace from './pages/ProblemWorkspace';
import CoursesCatalog from './pages/CoursesCatalog';
import CourseWorkspace from './pages/CourseWorkspace';
import Leaderboard from './pages/Leaderboard';
import Profile from './pages/Profile';

// Protected Route Guard component
function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useUserStore();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-dark-bg flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-light-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/auth" replace />;
}

export default function App() {
  const { initAuth, initTheme } = useUserStore();

  useEffect(() => {
    initAuth();
    initTheme();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={<Auth />} />
        
        <Route path="/explorer" element={
          <ProtectedRoute>
            <ProblemExplorer />
          </ProtectedRoute>
        } />
        
        <Route path="/workspace/:id" element={
          <ProtectedRoute>
            <ProblemWorkspace />
          </ProtectedRoute>
        } />
        
        <Route path="/courses" element={
          <ProtectedRoute>
            <CoursesCatalog />
          </ProtectedRoute>
        } />
        
        <Route path="/courses/:courseId" element={
          <ProtectedRoute>
            <CourseWorkspace />
          </ProtectedRoute>
        } />
        
        <Route path="/leaderboard" element={
          <ProtectedRoute>
            <Leaderboard />
          </ProtectedRoute>
        } />
        
        <Route path="/profile" element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to="/explorer" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
