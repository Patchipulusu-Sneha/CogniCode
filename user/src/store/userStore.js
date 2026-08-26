import { create } from 'zustand';
import { api } from '../services/api';

export const useUserStore = create((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  authError: null,
  theme: localStorage.getItem('theme') || 'dark',
  problems: [],
  activeProblem: null,
  activeProblemSubmissions: [],
  courses: [],
  activeCourse: null,
  activeModule: null,
  leaderboard: [],
  
  // Theme Management
  toggleTheme: () => {
    const currentTheme = get().theme;
    const nextTheme = currentTheme === 'light' ? 'dark' : 'light';
    localStorage.setItem('theme', nextTheme);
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
      const user = await api.getCurrentUser();
      if (user) {
        set({ user, isAuthenticated: true, isLoading: false });
      } else {
        set({ user: null, isAuthenticated: false, isLoading: false });
      }
    } catch (err) {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  login: async (username, password) => {
    set({ isLoading: true, authError: null });
    try {
      const data = await api.login(username, password);
      set({ user: data.user, isAuthenticated: true, isLoading: false });
      return true;
    } catch (err) {
      set({ authError: err.message, isLoading: false });
      return false;
    }
  },

  register: async (username, email, password) => {
    set({ isLoading: true, authError: null });
    try {
      await api.register(username, email, password);
      set({ isLoading: false });
      return true;
    } catch (err) {
      set({ authError: err.message, isLoading: false });
      return false;
    }
  },

  logout: () => {
    sessionStorage.removeItem('user_token');
    set({ user: null, isAuthenticated: false });
  },

  updateProfile: async (updateData) => {
    const currentUser = get().user;
    if (!currentUser) return;
    try {
      const updatedUser = await api.updateProfile(currentUser.id, updateData);
      set({ user: updatedUser });
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  },

  // Problem Explorer
  fetchProblems: async () => {
    try {
      const problems = await api.getProblems();
      set({ problems });
    } catch (err) {
      console.error('Error fetching problems:', err);
    }
  },

  fetchProblemDetails: async (id) => {
    try {
      const activeProblem = await api.getProblem(id);
      set({ activeProblem });
      const submissions = await api.getSubmissions(id, get().user?.id);
      set({ activeProblemSubmissions: submissions });
    } catch (err) {
      console.error('Error fetching problem details:', err);
    }
  },

  fetchSubmissions: async (problemId) => {
    try {
      const submissions = await api.getSubmissions(problemId, get().user?.id);
      set({ activeProblemSubmissions: submissions });
    } catch (err) {
      console.error('Error fetching submissions:', err);
    }
  },

  runCode: async (problemId, language, code) => {
    try {
      return await api.runCode(problemId, language, code);
    } catch (err) {
      return { status: 'Compile Error', compile_error: err.message };
    }
  },

  submitCode: async (problemId, language, code) => {
    const user = get().user;
    if (!user) return null;
    try {
      const res = await api.submitCode(problemId, language, code, user.id);
      // Re-fetch submissions for active view
      const submissions = await api.getSubmissions(problemId, user.id);
      set({ activeProblemSubmissions: submissions });
      // Re-fetch user profile data to update solved counts/streaks/points
      const updatedUser = await api.getCurrentUser();
      set({ user: updatedUser });
      return res;
    } catch (err) {
      console.error('Error submitting code:', err);
      return null;
    }
  },

  // Courses
  fetchCourses: async () => {
    try {
      const courses = await api.getCourses();
      set({ courses });
    } catch (err) {
      console.error('Error fetching courses:', err);
    }
  },

  selectCourse: (course) => {
    set({ activeCourse: course, activeModule: course?.modules[0] || null });
  },

  selectModule: (module) => {
    set({ activeModule: module });
  },

  // Leaderboard
  fetchLeaderboard: async () => {
    try {
      const leaderboard = await api.getLeaderboard();
      set({ leaderboard });
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
    }
  }
}));
