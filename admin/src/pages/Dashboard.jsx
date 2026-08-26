import React, { useEffect } from 'react';
import { useAdminStore } from '../store/adminStore';
import AdminLayout from '../components/AdminLayout';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
  BarChart, Bar, Legend
} from 'recharts';
import { Users, FileText, CheckCircle2, ChevronRight, BarChart3, Activity } from 'lucide-react';
import { NavLink } from 'react-router-dom';

export default function Dashboard() {
  const { analytics, fetchAnalytics } = useAdminStore();

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (!analytics) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-light-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      </AdminLayout>
    );
  }

  // Custom Colors
  const COLORS = ['#10B981', '#F59E0B', '#EF4444']; // green, yellow, red
  const THEME_PIE_COLORS = ['#70A6C1', '#315594', '#2F3675'];

  return (
    <AdminLayout>
      <div className="space-y-8">
        
        {/* Page Title */}
        <div>
          <h1 className="text-2xl font-extrabold text-light-text dark:text-dark-text tracking-tight flex items-center gap-2">
            <Activity className="text-light-primary dark:text-dark-accent" /> Platform Analytics Dashboard
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Real-time analytics and statistics representing student registrations, submissions, and database constraints.
          </p>
        </div>

        {/* Quick stats grid tiles */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="p-6 bg-white dark:bg-dark-cardDark border border-gray-250 dark:border-dark-accent/20 rounded-3xl shadow flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Registered Students</span>
              <span className="block text-3xl font-black text-light-text dark:text-dark-text mt-1">
                {analytics.totalUsers}
              </span>
            </div>
            <div className="p-3 bg-blue-50 dark:bg-dark-bg rounded-2xl">
              <Users className="text-light-primary dark:text-dark-accent" size={24} />
            </div>
          </div>

          <div className="p-6 bg-white dark:bg-dark-cardDark border border-gray-250 dark:border-dark-accent/20 rounded-3xl shadow flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Coding Questions</span>
              <span className="block text-3xl font-black text-light-text dark:text-dark-text mt-1">
                {analytics.totalQuestions}
              </span>
            </div>
            <div className="p-3 bg-yellow-50 dark:bg-dark-bg rounded-2xl">
              <FileText className="text-yellow-500 dark:text-dark-accent" size={24} />
            </div>
          </div>

          <div className="p-6 bg-white dark:bg-dark-cardDark border border-gray-250 dark:border-dark-accent/20 rounded-3xl shadow flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Total Submissions</span>
              <span className="block text-3xl font-black text-light-text dark:text-dark-text mt-1">
                {analytics.totalSubmissions}
              </span>
            </div>
            <div className="p-3 bg-green-50 dark:bg-dark-bg rounded-2xl">
              <CheckCircle2 className="text-green-500 dark:text-dark-accent" size={24} />
            </div>
          </div>

        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Submission curves over time */}
          <div className="lg:col-span-2 p-6 bg-white dark:bg-dark-cardDark border border-gray-250 dark:border-dark-accent/20 rounded-3xl shadow-md space-y-4">
            <div>
              <h3 className="text-sm font-bold text-light-text dark:text-dark-text">Submission Volume Trends</h3>
              <p className="text-[11px] text-gray-400">Total coding submissions logged over the past week</p>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.submissionTrends}>
                  <defs>
                    <linearGradient id="colorSub" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#70A6C1" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#70A6C1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2F3675" opacity={0.15} />
                  <XAxis dataKey="name" stroke="#888888" fontSize={11} />
                  <YAxis stroke="#888888" fontSize={11} />
                  <Tooltip contentStyle={{ background: '#1e1e1e', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
                  <Area type="monotone" dataKey="count" stroke="#70A6C1" fillOpacity={1} fill="url(#colorSub)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Difficulty Ratios breakdown donut */}
          <div className="lg:col-span-1 p-6 bg-white dark:bg-dark-cardDark border border-gray-250 dark:border-dark-accent/20 rounded-3xl shadow-md flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-light-text dark:text-dark-text">Difficulties Breakdown</h3>
              <p className="text-[11px] text-gray-400">Coding question levels ratios</p>
            </div>

            <div className="h-44 relative flex items-center justify-center my-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.difficultyBreakdown}
                    innerRadius={50}
                    outerRadius={65}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {analytics.difficultyBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="text-lg font-black text-light-text dark:text-dark-text">
                  {analytics.totalQuestions}
                </span>
                <span className="text-[9px] text-gray-400 font-bold uppercase">Tasks</span>
              </div>
            </div>

            {/* Legends list */}
            <div className="flex justify-around text-xs font-semibold text-gray-500 pt-2 border-t border-gray-150 dark:border-dark-accent/10">
              {analytics.difficultyBreakdown.map((d, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx] }}></span>
                  <span>{d.name}: {d.value}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Bottom charts row: Topic distribution */}
        <div className="p-6 bg-white dark:bg-dark-cardDark border border-gray-250 dark:border-dark-accent/20 rounded-3xl shadow-md space-y-4">
          <div>
            <h3 className="text-sm font-bold text-light-text dark:text-dark-text">Topic Domain Distribution</h3>
            <p className="text-[11px] text-gray-400">Total platform coding tasks mapped by programming tags</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.topicDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2F3675" opacity={0.15} />
                <XAxis dataKey="name" stroke="#888888" fontSize={11} />
                <YAxis stroke="#888888" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={{ background: '#1e1e1e', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
                <Bar dataKey="count" fill="#2563EB" radius={[4, 4, 0, 0]}>
                  {analytics.topicDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={THEME_PIE_COLORS[index % THEME_PIE_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </AdminLayout>
  );
}
