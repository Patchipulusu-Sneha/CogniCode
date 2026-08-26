import axios from 'axios';
import { getMockDb, saveMockDb } from '../store/mockDb';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const client = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

client.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const api = {
  // Admin Authentication
  login: async (username, password) => {
    try {
      const res = await client.post('/admin/login', { username, password });
      sessionStorage.setItem('admin_token', res.data.token);
      return res.data;
    } catch (err) {
      console.warn('API connection failed. Falling back to local MockDB.');
      const db = getMockDb();
      const isAdmin = db.admin.username === username && db.admin.password === password;
      if (!isAdmin) {
        throw new Error('Invalid Admin Credentials');
      }
      sessionStorage.setItem('admin_token', 'mock_admin_token');
      return { success: true, token: 'mock_admin_token', user: db.admin };
    }
  },

  getCurrentAdmin: async () => {
    try {
      const res = await client.get('/admin/me');
      return res.data;
    } catch (err) {
      const token = sessionStorage.getItem('admin_token');
      if (!token || token !== 'mock_admin_token') return null;
      const db = getMockDb();
      return db.admin;
    }
  },

  // Users Management
  getUsers: async () => {
    try {
      const res = await client.get('/admin/users');
      return res.data;
    } catch (err) {
      const db = getMockDb();
      return db.users;
    }
  },

  toggleUserStatus: async (userId) => {
    try {
      const res = await client.post(`/admin/users/${userId}/toggle-status`);
      return res.data;
    } catch (err) {
      const db = getMockDb();
      const index = db.users.findIndex(u => u.id === userId);
      if (index === -1) throw new Error('User not found');
      
      const newStatus = db.users[index].status === 'Active' ? 'Banned' : 'Active';
      db.users[index].status = newStatus;
      saveMockDb(db);
      return db.users[index];
    }
  },

  // Questions CRUD
  getQuestions: async () => {
    try {
      const res = await client.get('/admin/questions');
      return res.data;
    } catch (err) {
      const db = getMockDb();
      return db.problems;
    }
  },

  createQuestion: async (questionData) => {
    try {
      const res = await client.post('/admin/questions', questionData);
      return res.data;
    } catch (err) {
      const db = getMockDb();
      const newId = db.problems.reduce((max, p) => p.id > max ? p.id : max, 0) + 1;
      const newQuestion = {
        id: newId,
        acceptance: "100.0%",
        category: questionData.category || "Algorithms",
        ...questionData
      };
      db.problems.push(newQuestion);
      saveMockDb(db);
      return newQuestion;
    }
  },

  updateQuestion: async (id, questionData) => {
    try {
      const res = await client.put(`/admin/questions/${id}`, questionData);
      return res.data;
    } catch (err) {
      const db = getMockDb();
      const index = db.problems.findIndex(p => p.id === parseInt(id));
      if (index === -1) throw new Error('Question not found');
      
      db.problems[index] = { ...db.problems[index], ...questionData };
      saveMockDb(db);
      return db.problems[index];
    }
  },

  deleteQuestion: async (id) => {
    try {
      const res = await client.delete(`/admin/questions/${id}`);
      return res.data;
    } catch (err) {
      const db = getMockDb();
      db.problems = db.problems.filter(p => p.id !== parseInt(id));
      saveMockDb(db);
      return { success: true, message: "Question deleted successfully" };
    }
  },

  // Courses CRUD
  getCourses: async () => {
    try {
      const res = await client.get('/admin/courses');
      return res.data;
    } catch (err) {
      const db = getMockDb();
      return db.courses;
    }
  },

  createCourseModule: async (courseId, moduleData) => {
    try {
      const res = await client.post(`/admin/courses/${courseId}/modules`, moduleData);
      return res.data;
    } catch (err) {
      const db = getMockDb();
      const courseIdx = db.courses.findIndex(c => c.id === courseId);
      if (courseIdx === -1) throw new Error('Course not found');
      
      const newModuleId = `${courseId}-${db.courses[courseIdx].modules.length + 1}`;
      const newModule = {
        id: newModuleId,
        mcqs: [],
        tableData: [],
        ...moduleData
      };
      db.courses[courseIdx].modules.push(newModule);
      saveMockDb(db);
      return newModule;
    }
  },

  updateCourseModule: async (courseId, moduleId, moduleData) => {
    try {
      const res = await client.put(`/admin/courses/${courseId}/modules/${moduleId}`, moduleData);
      return res.data;
    } catch (err) {
      const db = getMockDb();
      const courseIdx = db.courses.findIndex(c => c.id === courseId);
      if (courseIdx === -1) throw new Error('Course not found');
      
      const modIdx = db.courses[courseIdx].modules.findIndex(m => m.id === moduleId);
      if (modIdx === -1) throw new Error('Module not found');

      db.courses[courseIdx].modules[modIdx] = { 
        ...db.courses[courseIdx].modules[modIdx], 
        ...moduleData 
      };
      saveMockDb(db);
      return db.courses[courseIdx].modules[modIdx];
    }
  },

  deleteCourseModule: async (courseId, moduleId) => {
    try {
      const res = await client.delete(`/admin/courses/${courseId}/modules/${moduleId}`);
      return res.data;
    } catch (err) {
      const db = getMockDb();
      const courseIdx = db.courses.findIndex(c => c.id === courseId);
      if (courseIdx === -1) throw new Error('Course not found');
      
      db.courses[courseIdx].modules = db.courses[courseIdx].modules.filter(m => m.id !== moduleId);
      saveMockDb(db);
      return { success: true, message: "Module deleted successfully" };
    }
  },

  // Global Analytics Summary (Users list, submissions list, problems list metrics)
  getAnalyticsSummary: async () => {
    try {
      const res = await client.get('/admin/analytics');
      return res.data;
    } catch (err) {
      const db = getMockDb();
      const totalUsers = db.users.length;
      const totalQuestions = db.problems.length;
      const totalSubmissions = db.submissions.length;
      
      // Submissions over the last few days
      const submissionTrends = [
        { name: 'Mon', count: 4 },
        { name: 'Tue', count: 7 },
        { name: 'Wed', count: 12 },
        { name: 'Thu', count: 8 },
        { name: 'Fri', count: 15 },
        { name: 'Sat', count: 18 },
        { name: 'Sun', count: totalSubmissions }
      ];

      // Question breakdown
      const difficultyBreakdown = [
        { name: 'Easy', value: db.problems.filter(p => p.difficulty === 'Easy').length },
        { name: 'Medium', value: db.problems.filter(p => p.difficulty === 'Medium').length },
        { name: 'Hard', value: db.problems.filter(p => p.difficulty === 'Hard').length }
      ];

      // Topic distribution
      const tags = db.problems.flatMap(p => p.tags);
      const tagCounts = tags.reduce((acc, tag) => {
        acc[tag] = (acc[tag] || 0) + 1;
        return acc;
      }, {});
      
      const topicDistribution = Object.keys(tagCounts).map(name => ({
        name,
        count: tagCounts[name]
      }));

      return {
        totalUsers,
        totalQuestions,
        totalSubmissions,
        submissionTrends,
        difficultyBreakdown,
        topicDistribution
      };
    }
  }
};
