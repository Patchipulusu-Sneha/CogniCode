import axios from 'axios';
import { getMockDb, saveMockDb } from '../store/mockDb';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const client = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Configure token injection if it exists
client.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('user_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Real JavaScript execution helper for browser code-running
const executeJavaScript = (code, problem, testCases) => {
  try {
    // Extract the function name or find the function body
    // We expect user code to contain: function functionName(args) { ... }
    // We will evaluate the code to define the function, then run it.
    // To do this safely, we construct a function runner
    const cleanCode = code.trim();
    
    // Evaluate the code to get the function reference.
    // If user writes: function twoSum(nums, target) { ... }
    // We can evaluate it by wrapping it in an IIFE that returns the function, or by parsing the function definition.
    // A robust way to evaluate a standard function declaration is to prepend 'return ' before the function name, 
    // or wrap the code and retrieve the function. Let's find the function name.
    const match = cleanCode.match(/function\s+(\w+)\s*\(/);
    if (!match) {
      throw new Error("Could not find a valid JavaScript function declaration (e.g. 'function twoSum(nums, target) { ... }')");
    }
    const funcName = match[1];
    
    // Evaluate the full user code, then return the function reference
    const evaluator = new Function(`${cleanCode}; return ${funcName};`);
    const userFunc = evaluator();
    
    const results = [];
    let allPassed = true;
    
    for (let i = 0; i < testCases.length; i++) {
      const tc = testCases[i];
      // Split inputs by newline (each parameter on its own line)
      const inputLines = tc.input.split('\n');
      const parsedArgs = inputLines.map(line => {
        try {
          return JSON.parse(line.trim());
        } catch (e) {
          // Fallback to string if not valid JSON
          return line.trim();
        }
      });
      
      const startTime = performance.now();
      let output;
      try {
        output = userFunc(...parsedArgs);
      } catch (err) {
        results.push({
          testCaseIndex: i,
          input: tc.input,
          expected: tc.output,
          actual: `Runtime Error: ${err.message}`,
          passed: false
        });
        allPassed = false;
        continue;
      }
      const endTime = performance.now();
      const duration = Math.round(endTime - startTime);
      
      const expectedParsed = (() => {
        try {
          return JSON.parse(tc.output.trim());
        } catch (e) {
          return tc.output.trim();
        }
      })();
      
      // Compare output with expected output
      const passed = JSON.stringify(output) === JSON.stringify(expectedParsed);
      
      results.push({
        testCaseIndex: i,
        input: tc.input,
        expected: tc.output,
        actual: JSON.stringify(output),
        passed,
        runtime: duration || 1 // minimum 1ms
      });
      
      if (!passed) {
        allPassed = false;
      }
    }
    
    return { success: true, allPassed, results };
  } catch (error) {
    return { success: false, message: error.message };
  }
};

export const api = {
  // Authentication
  login: async (username, password) => {
    try {
      const res = await client.post('/auth/login', { username, password });
      sessionStorage.setItem('user_token', res.data.token);
      return res.data;
    } catch (err) {
      console.warn('API connection failed. Falling back to local MockDB.');
      const db = getMockDb();
      const user = db.users.find(u => u.username === username && u.password === password);
      if (!user) {
        throw new Error('Invalid username or password');
      }
      if (user.status === 'Banned') {
        throw new Error('This account has been banned by the Administrator.');
      }
      sessionStorage.setItem('user_token', `mock_token_${user.id}`);
      return { success: true, token: `mock_token_${user.id}`, user };
    }
  },

  register: async (username, email, password) => {
    try {
      const res = await client.post('/auth/register', { username, email, password });
      return res.data;
    } catch (err) {
      console.warn('API connection failed. Falling back to local MockDB.');
      const db = getMockDb();
      const exists = db.users.some(u => u.username === username || u.email === email);
      if (exists) {
        throw new Error('Username or Email already registered');
      }
      const newUser = {
        id: db.users.length + 1,
        username,
        password,
        email,
        solved: [],
        attempts: 0,
        streak: 1,
        streakDates: [new Date().toISOString().split('T')[0]],
        activeDays: 1,
        points: 0,
        accuracy: 0,
        status: 'Active',
        preferences: { theme: 'dark' }
      };
      db.users.push(newUser);
      saveMockDb(db);
      return { success: true, message: "User registered successfully", user: newUser };
    }
  },

  getCurrentUser: async () => {
    try {
      const res = await client.get('/auth/me');
      return res.data;
    } catch (err) {
      const token = sessionStorage.getItem('user_token');
      if (!token || !token.startsWith('mock_token_')) return null;
      const userId = parseInt(token.replace('mock_token_', ''));
      const db = getMockDb();
      const user = db.users.find(u => u.id === userId);
      return user || null;
    }
  },

  updateProfile: async (userId, updateData) => {
    try {
      const res = await client.put(`/auth/profile/${userId}`, updateData);
      return res.data;
    } catch (err) {
      const db = getMockDb();
      const index = db.users.findIndex(u => u.id === userId);
      if (index === -1) throw new Error('User not found');
      
      db.users[index] = { ...db.users[index], ...updateData };
      saveMockDb(db);
      return db.users[index];
    }
  },

  // Problems List & Single Problem
  getProblems: async () => {
    try {
      const res = await client.get('/problems');
      return res.data;
    } catch (err) {
      const db = getMockDb();
      return db.problems;
    }
  },

  getProblem: async (id) => {
    try {
      const res = await client.get(`/problems/${id}`);
      return res.data;
    } catch (err) {
      const db = getMockDb();
      const problem = db.problems.find(p => p.id === parseInt(id));
      if (!problem) throw new Error('Problem not found');
      return problem;
    }
  },

  // Run & Submit Code
  runCode: async (problemId, language, code) => {
    try {
      const res = await client.post(`/problems/${problemId}/run`, { language, code });
      return res.data;
    } catch (err) {
      // Local evaluation runner
      const db = getMockDb();
      const problem = db.problems.find(p => p.id === parseInt(problemId));
      if (!problem) throw new Error('Problem not found');
      
      const testCases = problem.sampleTestCases;
      
      if (language === 'javascript') {
        const evalResult = executeJavaScript(code, problem, testCases);
        if (!evalResult.success) {
          return { status: 'Compile Error', compile_error: evalResult.message };
        }
        return { 
          status: evalResult.allPassed ? 'Accepted' : 'Wrong Answer', 
          testCases: evalResult.results 
        };
      } else {
        // Simulated execution for other languages
        await new Promise(resolve => setTimeout(resolve, 800));
        return {
          status: 'Accepted',
          testCases: testCases.map((tc, idx) => ({
            testCaseIndex: idx,
            input: tc.input,
            expected: tc.output,
            actual: tc.output,
            passed: true,
            runtime: 12
          }))
        };
      }
    }
  },

  submitCode: async (problemId, language, code, userId) => {
    try {
      const res = await client.post(`/problems/${problemId}/submit`, { language, code, userId });
      return res.data;
    } catch (err) {
      const db = getMockDb();
      const problem = db.problems.find(p => p.id === parseInt(problemId));
      if (!problem) throw new Error('Problem not found');
      
      const allTestCases = [...problem.sampleTestCases, ...problem.hiddenTestCases];
      let submissionStatus = 'Accepted';
      let results = [];
      let compileError = '';
      let avgRuntime = 45;
      
      if (language === 'javascript') {
        const evalResult = executeJavaScript(code, problem, allTestCases);
        if (!evalResult.success) {
          submissionStatus = 'Compile Error';
          compileError = evalResult.message;
        } else {
          submissionStatus = evalResult.allPassed ? 'Accepted' : 'Wrong Answer';
          results = evalResult.results;
          if (results.length > 0) {
            avgRuntime = Math.round(results.reduce((sum, r) => sum + (r.runtime || 0), 0) / results.length);
          }
        }
      } else {
        // Simulated run for other languages
        await new Promise(resolve => setTimeout(resolve, 1000));
        results = allTestCases.map((tc, idx) => ({
          testCaseIndex: idx,
          input: tc.input,
          expected: tc.output,
          actual: tc.output,
          passed: true,
          runtime: 24
        }));
      }

      const memoryUsed = Math.round((40 + Math.random() * 5) * 10) / 10;
      
      // Update User stats in mockDB
      const userIndex = db.users.findIndex(u => u.id === userId);
      if (userIndex !== -1) {
        const user = db.users[userIndex];
        user.attempts += 1;
        
        if (submissionStatus === 'Accepted') {
          if (!user.solved.includes(parseInt(problemId))) {
            user.solved.push(parseInt(problemId));
            
            // Allocate points by difficulty
            const pointsMap = { Easy: 10, Medium: 20, Hard: 30 };
            user.points += pointsMap[problem.difficulty] || 10;
          }
          
          // Check streak dates
          const todayStr = new Date().toISOString().split('T')[0];
          if (!user.streakDates.includes(todayStr)) {
            user.streakDates.push(todayStr);
            user.activeDays += 1;
            
            // If completed yesterday, increment streak, else reset to 1
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];
            if (user.streakDates.includes(yesterdayStr)) {
              user.streak += 1;
            } else {
              user.streak = 1;
            }
          }
        }
        
        // Calculate new accuracy
        const userSubs = db.submissions.filter(s => s.userId === userId);
        const correctCount = userSubs.filter(s => s.status === 'Accepted').length + (submissionStatus === 'Accepted' ? 1 : 0);
        const totalCount = user.attempts;
        user.accuracy = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
        
        db.users[userIndex] = user;
      }
      
      // Create new submission record
      const newSubmission = {
        id: db.submissions.length + 101,
        userId,
        username: db.users.find(u => u.id === userId)?.username || 'anonymous',
        problemId: parseInt(problemId),
        problemTitle: problem.title,
        status: submissionStatus,
        runtime: submissionStatus === 'Accepted' ? avgRuntime : 0,
        memory: submissionStatus === 'Accepted' ? memoryUsed : 0,
        timestamp: new Date().toISOString(),
        code,
        language
      };
      
      db.submissions.unshift(newSubmission);
      saveMockDb(db);
      
      return newSubmission;
    }
  },

  getSubmissions: async (problemId, userId) => {
    try {
      const res = await client.get(`/problems/${problemId}/submissions`, { params: { userId } });
      return res.data;
    } catch (err) {
      const db = getMockDb();
      return db.submissions.filter(s => s.problemId === parseInt(problemId) && s.userId === parseInt(userId));
    }
  },

  // Courses
  getCourses: async () => {
    try {
      const res = await client.get('/courses');
      return res.data;
    } catch (err) {
      const db = getMockDb();
      return db.courses;
    }
  },

  getCourse: async (id) => {
    try {
      const res = await client.get(`/courses/${id}`);
      return res.data;
    } catch (err) {
      const db = getMockDb();
      const course = db.courses.find(c => c.id === id);
      if (!course) throw new Error('Course not found');
      return course;
    }
  },

  // Global Leaderboard
  getLeaderboard: async () => {
    try {
      const res = await client.get('/leaderboard');
      return res.data;
    } catch (err) {
      const db = getMockDb();
      // Sort users by points desc
      return db.users
        .filter(u => u.status === 'Active')
        .sort((a, b) => b.points - a.points)
        .map((u, idx) => ({
          rank: idx + 1,
          id: u.id,
          username: u.username,
          solvedCount: u.solved.length,
          accuracy: u.accuracy,
          points: u.points
        }));
    }
  }
};
