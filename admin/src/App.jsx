import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAdminStore } from './store/adminStore';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import QuestionCRUD from './pages/QuestionCRUD';
import CourseCRUD from './pages/CourseCRUD';
import UserDirectory from './pages/UserDirectory';

// Guard for protected admin paths
function AdminProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAdminStore();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-dark-bg flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-light-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const { initAuth, initTheme } = useAdminStore();

  useEffect(() => {
    initAuth();
    initTheme();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route path="/dashboard" element={
          <AdminProtectedRoute>
            <Dashboard />
          </AdminProtectedRoute>
        } />
        
        <Route path="/questions" element={
          <AdminProtectedRoute>
            <QuestionCRUD />
          </AdminProtectedRoute>
        } />
        
        <Route path="/courses" element={
          <AdminProtectedRoute>
            <CourseCRUD />
          </AdminProtectedRoute>
        } />
        
        <Route path="/users" element={
          <AdminProtectedRoute>
            <UserDirectory />
          </AdminProtectedRoute>
        } />

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
