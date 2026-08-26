import { create } from 'zustand';
import { api } from '../services/api';

export const useAdminStore = create((set, get) => ({
  admin: null,
  isAuthenticated: false,
  isLoading: false,
  authError: null,
  theme: localStorage.getItem('admin_theme') || 'dark',
  analytics: null,
  questions: [],
  courses: [],
  users: [],

  // Theme Management
  toggleTheme: () => {
    const currentTheme = get().theme;
    const nextTheme = currentTheme === 'light' ? 'dark' : 'light';
    localStorage.setItem('admin_theme', nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    set({ theme: nextTheme });
  },

  initTheme: () => {
    const theme = get().theme;
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  },

  // Auth Operations
  initAuth: async () => {
    set({ isLoading: true });
    try {
      const admin = await api.getCurrentAdmin();
      if (admin) {
        set({ admin, isAuthenticated: true, isLoading: false });
      } else {
        set({ admin: null, isAuthenticated: false, isLoading: false });
      }
    } catch (err) {
      set({ admin: null, isAuthenticated: false, isLoading: false });
    }
  },

  login: async (username, password) => {
    set({ isLoading: true, authError: null });
    try {
      const data = await api.login(username, password);
      set({ admin: data.user, isAuthenticated: true, isLoading: false });
      return true;
    } catch (err) {
      set({ authError: err.message, isLoading: false });
      return false;
    }
  },

  logout: () => {
    sessionStorage.removeItem('admin_token');
    set({ admin: null, isAuthenticated: false });
  },

  // Users management
  fetchUsers: async () => {
    try {
      const users = await api.getUsers();
      set({ users });
    } catch (err) {
      console.error(err);
    }
  },

  toggleUserStatus: async (userId) => {
    try {
      await api.toggleUserStatus(userId);
      // Re-fetch users
      const users = await api.getUsers();
      set({ users });
    } catch (err) {
      console.error(err);
    }
  },

  // Analytics management
  fetchAnalytics: async () => {
    try {
      const analytics = await api.getAnalyticsSummary();
      set({ analytics });
    } catch (err) {
      console.error(err);
    }
  },

  // Questions CRUD
  fetchQuestions: async () => {
    try {
      const questions = await api.getQuestions();
      set({ questions });
    } catch (err) {
      console.error(err);
    }
  },

  createQuestion: async (questionData) => {
    try {
      await api.createQuestion(questionData);
      const questions = await api.getQuestions();
      set({ questions });
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  },

  updateQuestion: async (id, questionData) => {
    try {
      await api.updateQuestion(id, questionData);
      const questions = await api.getQuestions();
      set({ questions });
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  },

  deleteQuestion: async (id) => {
    try {
      await api.deleteQuestion(id);
      const questions = await api.getQuestions();
      set({ questions });
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  },

  // Courses CRUD
  fetchCourses: async () => {
    try {
      const courses = await api.getCourses();
      set({ courses });
    } catch (err) {
      console.error(err);
    }
  },

  createCourseModule: async (courseId, moduleData) => {
    try {
      await api.createCourseModule(courseId, moduleData);
      const courses = await api.getCourses();
      set({ courses });
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  },

  updateCourseModule: async (courseId, moduleId, moduleData) => {
    try {
      await api.updateCourseModule(courseId, moduleId, moduleData);
      const courses = await api.getCourses();
      set({ courses });
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  },

  deleteCourseModule: async (courseId, moduleId) => {
    try {
      await api.deleteCourseModule(courseId, moduleId);
      const courses = await api.getCourses();
      set({ courses });
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  }
}));
