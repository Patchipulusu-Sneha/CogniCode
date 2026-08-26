import React, { useState, useEffect } from 'react';
import { useUserStore } from '../store/userStore';
import Header from '../components/Header';
import StreakHeatmap from '../components/StreakHeatmap';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { User, Mail, Lock, Settings, CheckCircle, Award, Target, Flame } from 'lucide-react';

export default function Profile() {
  const { user, problems, updateProfile, fetchProblems } = useUserStore();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProblems();
  }, []);

  useEffect(() => {
    if (user) {
      setUsername(user.username || '');
      setEmail(user.email || '');
    }
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-dark-bg flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-light-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // Calculate stats based on problems and user
  const totalEasy = problems.filter(p => p.difficulty === 'Easy').length || 1;
  const totalMedium = problems.filter(p => p.difficulty === 'Medium').length || 1;
  const totalHard = problems.filter(p => p.difficulty === 'Hard').length || 1;

  const solvedEasy = problems.filter(p => p.difficulty === 'Easy' && user.solved.includes(p.id)).length;
  const solvedMedium = problems.filter(p => p.difficulty === 'Medium' && user.solved.includes(p.id)).length;
  const solvedHard = problems.filter(p => p.difficulty === 'Hard' && user.solved.includes(p.id)).length;

  const totalSolved = solvedEasy + solvedMedium + solvedHard;

  // Recharts Solve Data
  const chartData = [
    { name: 'Solved', value: totalSolved || 1 },
    { name: 'Remaining', value: Math.max(problems.length - totalSolved, 0) || 1 }
  ];
  const COLORS = ['#2563EB', '#E5E7EB']; // light primary & gray
  const DARK_COLORS = ['#70A6C1', '#2F3675']; // accent & card dark

  // Calculate solved tags
  const solvedProblemTags = Array.from(
    new Set(
      problems
        .filter(p => user.solved.includes(p.id))
        .flatMap(p => p.tags || [])
    )
  );

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    const updateData = { username, email };
    if (password.trim() !== '') {
      updateData.password = password;
    }
    const success = await updateProfile(updateData);
    if (success) {
      alert('Profile updated successfully!');
      setEditMode(false);
      setPassword('');
    } else {
      alert('Failed to update profile.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-bg transition-colors duration-300">
      <Header />

      <main className="max-w-7xl mx-auto px-2 py-3">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5">
          
          {/* Left Column: Profile Card & Edit Forms */}
          <div className="lg:col-span-1 space-y-2.5">
            <div className="p-3 bg-white dark:bg-dark-cardDark border border-gray-250 dark:border-dark-accent/20 rounded-xl shadow-md flex flex-col items-center text-center">
              <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-light-primary to-blue-600 dark:from-dark-cardDark dark:to-dark-accent text-white flex items-center justify-center font-extrabold text-3xl shadow-lg mb-4 uppercase">
                {user.username?.substring(0, 2)}
              </div>
              <h2 className="text-xl font-bold text-light-text dark:text-dark-text">{user.username}</h2>
              <span className="text-xs text-gray-400 font-semibold mt-1">{user.email}</span>

              <div className="grid grid-cols-2 gap-4 w-full mt-6 pt-6 border-t border-gray-150 dark:border-dark-accent/15 text-center text-xs font-semibold text-gray-500">
                <div>
                  <span className="block text-lg font-black text-light-primary dark:text-dark-accent">
                    🏆 {user.points || 0}
                  </span>
                  <span>Total Score</span>
                </div>
                <div>
                  <span className="block text-lg font-black text-light-primary dark:text-dark-accent">
                    🎯 {user.accuracy || 0}%
                  </span>
                  <span>Accuracy</span>
                </div>
              </div>

              {!editMode ? (
                <button
                  onClick={() => setEditMode(true)}
                  className="w-full mt-6 py-2 border border-gray-300 dark:border-dark-accent/25 hover:bg-gray-100 dark:hover:bg-dark-cardMedium/50 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Settings size={14} /> Edit Profile Credentials
                </button>
              ) : (
                <form onSubmit={handleUpdateProfile} className="w-full mt-6 pt-6 border-t border-gray-150 dark:border-dark-accent/15 text-left space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Username</label>
                    <div className="relative">
                      <User className="absolute left-2.5 top-2.5 text-gray-400" size={14} />
                      <input
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 text-xs bg-gray-50 dark:bg-dark-bg/60 border border-gray-300 dark:border-dark-accent/30 rounded-xl outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-2.5 top-2.5 text-gray-400" size={14} />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 text-xs bg-gray-50 dark:bg-dark-bg/60 border border-gray-300 dark:border-dark-accent/30 rounded-xl outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">New Password</label>
                    <div className="relative">
                      <Lock className="absolute left-2.5 top-2.5 text-gray-400" size={14} />
                      <input
                        type="password"
                        placeholder="Leave blank to keep current"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 text-xs bg-gray-50 dark:bg-dark-bg/60 border border-gray-300 dark:border-dark-accent/30 rounded-xl outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 py-2 bg-light-primary text-white dark:bg-dark-accent dark:text-dark-bg font-bold rounded-xl text-xs"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditMode(false)}
                      className="flex-1 py-2 border border-gray-300 dark:border-dark-accent/25 rounded-xl text-xs text-gray-500 font-bold"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Right Column: Dashboard analytics */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Solved Question circular chart & accuracy ratios */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 bg-white dark:bg-dark-cardDark border border-gray-250 dark:border-dark-accent/20 rounded-3xl shadow-md">
              
              {/* Circular Solve Meter */}
              <div className="md:col-span-1 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-gray-150 dark:border-dark-accent/15 pb-6 md:pb-0 md:pr-6">
                <div className="w-32 h-32 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        innerRadius={45}
                        outerRadius={55}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        <Cell fill={document.documentElement.classList.contains('dark') ? DARK_COLORS[0] : COLORS[0]} />
                        <Cell fill={document.documentElement.classList.contains('dark') ? DARK_COLORS[1] : COLORS[1]} />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-black text-light-text dark:text-dark-text">{totalSolved}</span>
                    <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Solved</span>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-gray-400 mt-2">
                  Total Questions: {problems.length}
                </span>
              </div>

              {/* Difficulty Bars */}
              <div className="md:col-span-2 flex flex-col justify-center space-y-4 py-2">
                <h3 className="text-sm font-bold text-gray-600 dark:text-gray-300 flex items-center gap-1.5">
                  <Target size={16} /> Difficulty Ratios
                </h3>
                
                {/* Easy progress */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-gray-500">
                    <span className="text-green-500">Easy</span>
                    <span>{solvedEasy} / {totalEasy}</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 dark:bg-dark-bg/60 rounded-full overflow-hidden">
                    <div className="h-full bg-green-500 rounded-full" style={{ width: `${(solvedEasy / totalEasy) * 100}%` }}></div>
                  </div>
                </div>

                {/* Medium progress */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-gray-500">
                    <span className="text-yellow-500">Medium</span>
                    <span>{solvedMedium} / {totalMedium}</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 dark:bg-dark-bg/60 rounded-full overflow-hidden">
                    <div className="h-full bg-yellow-500 rounded-full" style={{ width: `${(solvedMedium / totalMedium) * 100}%` }}></div>
                  </div>
                </div>

                {/* Hard progress */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-gray-500">
                    <span className="text-red-500">Hard</span>
                    <span>{solvedHard} / {totalHard}</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 dark:bg-dark-bg/60 rounded-full overflow-hidden">
                    <div className="h-full bg-red-500 rounded-full" style={{ width: `${(solvedHard / totalHard) * 100}%` }}></div>
                  </div>
                </div>
              </div>

            </div>

            {/* Streak Heatmap Container */}
            <StreakHeatmap streakDates={user.streakDates} activeDays={user.activeDays} />

            {/* Solved Topics Tags */}
            <div className="p-6 bg-white dark:bg-dark-cardDark border border-gray-250 dark:border-dark-accent/20 rounded-3xl shadow-md">
              <h3 className="text-sm font-bold text-gray-600 dark:text-gray-300 flex items-center gap-1.5 mb-4">
                <Award size={16} /> Skills Domain Tags
              </h3>
              <div className="flex flex-wrap gap-2">
                {solvedProblemTags.map(tag => (
                  <span
                    key={tag}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-semibold border border-light-primary/20 bg-light-primary/5 text-light-primary dark:border-dark-accent/25 dark:bg-dark-accent/10 dark:text-dark-accent"
                  >
                    🚀 {tag}
                  </span>
                ))}
                {solvedProblemTags.length === 0 && (
                  <div className="text-xs text-gray-400 py-2">
                    Solve coding questions to earn tags and unlock skills representation.
                  </div>
                )}
              </div>
            </div>

          </div>

        </div>
      </main>
    </div>
  );
}
