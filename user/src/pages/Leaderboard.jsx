import React, { useEffect, useState } from 'react';
import { useUserStore } from '../store/userStore';
import Header from '../components/Header';
import { Trophy, Award, Search, Users } from 'lucide-react';

export default function Leaderboard() {
  const { leaderboard, fetchLeaderboard } = useUserStore();
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const filteredLeaderboard = leaderboard.filter(u => 
    u.username.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filteredLeaderboard.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedList = filteredLeaderboard.slice(startIndex, startIndex + itemsPerPage);

  const getRankBadge = (rank) => {
    switch (rank) {
      case 1: return <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-yellow-500 text-white font-black text-xs shadow-md border-2 border-yellow-300">🥇</span>;
      case 2: return <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-300 text-slate-800 font-black text-xs shadow-md border-2 border-white">🥈</span>;
      case 3: return <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-amber-600 text-white font-black text-xs shadow-md border-2 border-amber-400">🥉</span>;
      default: return <span className="font-bold text-gray-500 text-xs">{rank}</span>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-bg transition-colors duration-300">
      <Header />

      <main className="max-w-4xl mx-auto px-2 py-3">
        
        {/* Leaderboard Header Cards */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-2.5 mb-4">
          <div>
            <h1 className="text-2xl font-extrabold text-light-text dark:text-dark-text tracking-tight flex items-center gap-2">
              <Trophy className="text-yellow-500" /> Coding Leaderboard
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Top global programmers ranked by points scored from correct solutions.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search size={16} className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search user..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              className="w-full pl-9 pr-4 py-2 bg-white dark:bg-dark-cardDark border border-gray-250 dark:border-dark-accent/20 rounded-xl text-xs text-light-text dark:text-dark-text outline-none focus:border-light-primary dark:focus:border-dark-accent"
            />
          </div>
        </div>

        {/* Global Podium View (Top 3) */}
        {filteredLeaderboard.length >= 3 && search === '' && (
          <div className="grid grid-cols-3 gap-4 mb-8 items-end max-w-lg mx-auto py-6">
            
            {/* Rank 2 */}
            <div className="flex flex-col items-center">
              <div className="text-center mb-1">
                <span className="block text-xs font-bold text-light-text dark:text-dark-text">{leaderboard[1]?.username}</span>
                <span className="text-[10px] text-gray-400 font-semibold">{leaderboard[1]?.points} pts</span>
              </div>
              <div className="w-full h-24 bg-gradient-to-t from-gray-300/40 to-gray-200/50 dark:from-dark-cardDark/50 dark:to-dark-cardMedium/30 rounded-t-2xl border-t border-x border-gray-200 dark:border-white/5 flex items-center justify-center">
                <span className="text-3xl">🥈</span>
              </div>
            </div>

            {/* Rank 1 */}
            <div className="flex flex-col items-center">
              <div className="text-center mb-1">
                <span className="block text-sm font-black text-light-text dark:text-dark-text">{leaderboard[0]?.username}</span>
                <span className="text-[10px] text-yellow-500 font-bold">{leaderboard[0]?.points} pts</span>
              </div>
              <div className="w-full h-32 bg-gradient-to-t from-yellow-500/25 to-yellow-500/10 dark:from-yellow-500/15 dark:to-yellow-500/5 rounded-t-2xl border-t-2 border-x border-yellow-500/30 flex items-center justify-center animate-glow">
                <span className="text-4xl animate-bounce">👑</span>
              </div>
            </div>

            {/* Rank 3 */}
            <div className="flex flex-col items-center">
              <div className="text-center mb-1">
                <span className="block text-xs font-bold text-light-text dark:text-dark-text">{leaderboard[2]?.username}</span>
                <span className="text-[10px] text-gray-400 font-semibold">{leaderboard[2]?.points} pts</span>
              </div>
              <div className="w-full h-20 bg-gradient-to-t from-amber-600/20 to-amber-600/10 dark:from-dark-cardDark/50 dark:to-dark-cardMedium/30 rounded-t-2xl border-t border-x border-gray-200 dark:border-white/5 flex items-center justify-center">
                <span className="text-3xl">🥉</span>
              </div>
            </div>

          </div>
        )}

        {/* Leaderboard Table */}
        <div className="bg-white dark:bg-dark-cardDark border border-gray-200 dark:border-dark-accent/20 rounded-2xl overflow-hidden shadow-md">
          <table className="min-w-full divide-y divide-gray-150 dark:divide-dark-accent/10">
            <thead className="bg-gray-50 dark:bg-dark-cardMedium/20">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider w-20">
                  Rank
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider w-28">
                  Solved
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider w-28">
                  Accuracy
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider w-28">
                  Score
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-accent/10">
              {paginatedList.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-gray-500 dark:text-gray-400 font-medium">
                    No users matching that username.
                  </td>
                </tr>
              ) : (
                paginatedList.map(u => (
                  <tr key={u.id} className="hover:bg-gray-50/50 dark:hover:bg-dark-cardMedium/10 transition-colors">
                    <td className="px-6 py-4">
                      {getRankBadge(u.rank)}
                    </td>
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-light-primary/10 dark:bg-dark-accent/15 text-light-primary dark:text-dark-accent flex items-center justify-center font-bold text-xs uppercase border border-light-primary/20 dark:border-dark-accent/20">
                        {u.username.substring(0, 2)}
                      </div>
                      <span className="font-bold text-light-text dark:text-dark-text text-sm">
                        {u.username}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400">
                      {u.solvedCount} Solved
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400">
                      {u.accuracy || 0}%
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 text-xs font-bold rounded-lg text-light-primary bg-light-primary/5 dark:text-dark-accent dark:bg-dark-accent/5">
                        🏆 {u.points} pts
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* Table pagination controller */}
          {totalPages > 1 && (
            <div className="px-6 py-4 bg-gray-50 dark:bg-dark-cardMedium/10 border-t border-gray-150 dark:border-dark-accent/10 flex items-center justify-between">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                className="px-3 py-1.5 text-[11px] font-semibold border border-gray-250 dark:border-dark-accent/25 rounded-lg bg-white dark:bg-dark-bg text-light-text dark:text-dark-text hover:bg-gray-100 disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                Page {currentPage} of {totalPages}
              </span>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                className="px-3 py-1.5 text-[11px] font-semibold border border-gray-250 dark:border-dark-accent/25 rounded-lg bg-white dark:bg-dark-bg text-light-text dark:text-dark-text hover:bg-gray-100 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
