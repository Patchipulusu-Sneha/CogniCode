import React, { useState, useEffect } from 'react';
import { useUserStore } from '../store/userStore';
import { NavLink } from 'react-router-dom';
import Header from '../components/Header';
import { Search, Filter, CheckCircle2, Circle, AlertCircle, RefreshCw } from 'lucide-react';

export default function ProblemExplorer() {
  const { user, problems, fetchProblems } = useUserStore();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedTags, setSelectedTags] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  useEffect(() => {
    fetchProblems();
  }, []);

  // Sync solver statuses
  const getProblemStatus = (problemId) => {
    if (!user) return 'Todo';
    const parsedId = parseInt(problemId);
    if (user.solved.includes(parsedId)) {
      return 'Solved';
    }
    // Simple mock logic for attempted - if user has submissions for this problem that are not accepted
    // For simplicity, we can check if it's attempted or in localStorage. We will look up mock submissions
    const mockDb = JSON.parse(localStorage.getItem('leetcode_mock_db') || '{}');
    const userSubs = mockDb.submissions?.filter(s => s.userId === user.id && s.problemId === parsedId) || [];
    if (userSubs.length > 0) {
      return 'Attempted';
    }
    return 'Todo';
  };

  // Get all unique tags from problems list
  const allTags = Array.from(new Set(problems.flatMap(p => p.tags || [])));

  const handleTagToggle = (tag) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(prev => prev.filter(t => t !== tag));
    } else {
      setSelectedTags(prev => [...prev, tag]);
    }
    setCurrentPage(1);
  };

  // Filter Logic
  const filteredProblems = problems.filter(problem => {
    const status = getProblemStatus(problem.id);
    
    // Search match
    const matchesSearch = problem.title.toLowerCase().includes(search.toLowerCase()) || 
                          problem.description.toLowerCase().includes(search.toLowerCase());
    
    // Category match
    const matchesCategory = selectedCategory === 'All' || problem.category === selectedCategory;

    // Difficulty match
    const matchesDifficulty = selectedDifficulty === 'All' || problem.difficulty === selectedDifficulty;

    // Status match
    const matchesStatus = selectedStatus === 'All' || status === selectedStatus;

    // Tags match (all selected tags must be present)
    const matchesTags = selectedTags.length === 0 || selectedTags.every(t => problem.tags?.includes(t));

    return matchesSearch && matchesCategory && matchesDifficulty && matchesStatus && matchesTags;
  });

  // Pagination bounds
  const totalPages = Math.ceil(filteredProblems.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProblems = filteredProblems.slice(startIndex, startIndex + itemsPerPage);

  const getDifficultyColor = (diff) => {
    switch (diff) {
      case 'Easy': return 'text-green-500 bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900/30';
      case 'Medium': return 'text-yellow-500 bg-yellow-50 dark:bg-yellow-950/20 border-yellow-200 dark:border-yellow-900/30';
      case 'Hard': return 'text-red-500 bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900/30';
      default: return 'text-gray-500 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-bg transition-colors duration-300">
      <Header />

      <main className="max-w-7xl mx-auto px-2 py-2">
        <div className="flex flex-col lg:flex-row gap-2">
          
          {/* Left Panel: Category Filter Menu */}
          <div className="w-full lg:w-1/4 shrink-0 space-y-2">
            <div className="p-3 rounded-xl bg-white dark:bg-dark-cardDark border border-gray-200 dark:border-dark-accent/20 shadow-md">
              <h3 className="text-xs font-bold text-gray-500 dark:text-dark-accent uppercase tracking-wider mb-2">
                Categories
              </h3>
              <div className="flex flex-col gap-1">
                {['All', 'Algorithms', 'Database', 'Shell', 'Concurrency'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => { setSelectedCategory(cat); setCurrentPage(1); }}
                    className="w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:bg-gray-100 dark:hover:bg-dark-cardMedium/30"
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Stats Panel */}
            {user && (
              <div className="p-3 rounded-xl bg-white dark:bg-dark-cardDark border border-gray-200 dark:border-dark-accent/20 shadow-md">
                <h3 className="text-xs font-bold text-gray-500 dark:text-dark-accent uppercase tracking-wider mb-2">
                  Solve Progress
                </h3>
                <div className="space-y-2">
                  <div>
                    <div className="flex justify-between text-[10px] font-semibold text-gray-500 dark:text-gray-400 mb-1">
                      <span>Solved Questions</span>
                      <span>{user.solved.length} / {problems.length}</span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 dark:bg-dark-bg rounded-full overflow-hidden">
                      <div
                        className="h-full bg-light-primary dark:bg-dark-accent transition-all duration-500"
                        style={{ width: `${(user.solved.length / (problems.length || 1)) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 pt-1.5 text-center text-[9px] font-bold">
                    <div className="p-1.5 bg-green-50 dark:bg-green-950/20 text-green-500 rounded-lg">
                      <span>Easy</span>
                      <span className="block text-xs font-black">
                        {problems.filter(p => p.difficulty === 'Easy' && user.solved.includes(p.id)).length}
                      </span>
                    </div>
                    <div className="p-1.5 bg-yellow-50 dark:bg-yellow-950/20 text-yellow-500 rounded-lg">
                      <span>Medium</span>
                      <span className="block text-xs font-black">
                        {problems.filter(p => p.difficulty === 'Medium' && user.solved.includes(p.id)).length}
                      </span>
                    </div>
                    <div className="p-1.5 bg-red-50 dark:bg-red-950/20 text-red-500 rounded-lg">
                      <span>Hard</span>
                      <span className="block text-xs font-black">
                        {problems.filter(p => p.difficulty === 'Hard' && user.solved.includes(p.id)).length}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Panel: Problems Lists */}
          <div className="flex-1 space-y-2">
            
            {/* Filter controls row */}
            <div className="p-3.5 rounded-xl bg-white dark:bg-dark-cardDark border border-gray-200 dark:border-dark-accent/20 shadow-md space-y-3">
              <div className="flex flex-col md:flex-row gap-3">
                {/* Search Bar */}
                <div className="flex-1 relative">
                  <Search size={18} className="absolute left-3.5 top-3 text-gray-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                    placeholder="Search problems by name or keyword..."
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 dark:bg-dark-bg/60 border border-gray-200 dark:border-dark-accent/20 rounded-xl text-light-text dark:text-dark-text outline-none focus:border-light-primary dark:focus:border-dark-accent transition-colors"
                  />
                </div>

                <div className="flex gap-2">
                  {/* Difficulty Filter */}
                  <select
                    value={selectedDifficulty}
                    onChange={(e) => { setSelectedDifficulty(e.target.value); setCurrentPage(1); }}
                    className="px-3.5 py-2.5 text-sm bg-gray-50 dark:bg-dark-bg/60 border border-gray-200 dark:border-dark-accent/20 rounded-xl text-light-text dark:text-dark-text outline-none"
                  >
                    <option value="All">Difficulty</option>
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>

                  {/* Status Filter */}
                  <select
                    value={selectedStatus}
                    onChange={(e) => { setSelectedStatus(e.target.value); setCurrentPage(1); }}
                    className="px-3.5 py-2.5 text-sm bg-gray-50 dark:bg-dark-bg/60 border border-gray-200 dark:border-dark-accent/20 rounded-xl text-light-text dark:text-dark-text outline-none"
                  >
                    <option value="All">Status</option>
                    <option value="Solved">Solved</option>
                    <option value="Attempted">Attempted</option>
                    <option value="Todo">Todo</option>
                  </select>
                </div>
              </div>

              {/* Tag filtering badges */}
              {allTags.length > 0 && (
                <div className="pt-2 border-t border-gray-100 dark:border-dark-accent/10">
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-2 font-semibold">
                    <Filter size={12} /> Filter by Tags:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {allTags.map(tag => {
                      const isSelected = selectedTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          onClick={() => handleTagToggle(tag)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
                            isSelected
                              ? 'bg-light-primary text-white border-light-primary dark:bg-dark-accent dark:text-dark-bg dark:border-dark-accent'
                              : 'bg-gray-50 text-gray-500 border-gray-200 dark:bg-dark-bg/30 dark:text-gray-400 dark:border-dark-accent/15 hover:bg-gray-100 dark:hover:bg-dark-cardMedium/30'
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Problems table card */}
            <div className="bg-white dark:bg-dark-cardDark border border-gray-200 dark:border-dark-accent/20 rounded-2xl overflow-hidden shadow-md">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-100 dark:divide-dark-accent/10">
                  <thead className="bg-gray-50 dark:bg-dark-cardMedium/20">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider w-16">
                        Status
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">
                        Title
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider w-28">
                        Difficulty
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider w-28">
                        Acceptance
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider w-20">
                        Solve
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-dark-accent/10">
                    {paginatedProblems.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400 font-medium">
                          No problems found matching your filters. Try selecting different criteria.
                        </td>
                      </tr>
                    ) : (
                      paginatedProblems.map(p => {
                        const status = getProblemStatus(p.id);
                        return (
                          <tr key={p.id} className="hover:bg-gray-50/50 dark:hover:bg-dark-cardMedium/10 transition-colors">
                            <td className="px-6 py-4">
                              {status === 'Solved' && (
                                <CheckCircle2 className="text-green-500" size={18} title="Solved" />
                              )}
                              {status === 'Attempted' && (
                                <AlertCircle className="text-yellow-500" size={18} title="Attempted" />
                              )}
                              {status === 'Todo' && (
                                <Circle className="text-gray-300 dark:text-gray-600" size={18} title="Todo" />
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <NavLink
                                to={`/workspace/${p.id}`}
                                className="font-bold text-light-text dark:text-dark-text hover:text-light-primary dark:hover:text-dark-accent block"
                              >
                                {p.id}. {p.title}
                              </NavLink>
                              <div className="flex gap-1.5 mt-1.5">
                                {p.tags?.map(t => (
                                  <span key={t} className="text-[10px] px-2 py-0.5 rounded-md bg-gray-100 text-gray-500 dark:bg-dark-bg/60 dark:text-gray-400 border border-gray-200 dark:border-dark-accent/10">
                                    {t}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`px-2.5 py-1 text-xs font-bold rounded-lg border ${getDifficultyColor(p.difficulty)}`}>
                                {p.difficulty}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400">
                              {p.acceptance}
                            </td>
                            <td className="px-6 py-4">
                              <NavLink
                                to={`/workspace/${p.id}`}
                                className="px-3.5 py-1.5 text-xs font-bold bg-light-primary hover:bg-light-primary/95 text-white dark:bg-dark-accent dark:text-dark-bg rounded-lg shadow transition-opacity"
                              >
                                Code
                              </NavLink>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table pagination controller */}
              {totalPages > 1 && (
                <div className="px-6 py-4 bg-gray-50 dark:bg-dark-cardMedium/10 border-t border-gray-150 dark:border-dark-accent/10 flex items-center justify-between">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    className="px-3.5 py-1.5 text-xs font-semibold border border-gray-250 dark:border-dark-accent/25 rounded-lg bg-white dark:bg-dark-bg text-light-text dark:text-dark-text hover:bg-gray-100 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    className="px-3.5 py-1.5 text-xs font-semibold border border-gray-250 dark:border-dark-accent/25 rounded-lg bg-white dark:bg-dark-bg text-light-text dark:text-dark-text hover:bg-gray-100 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>

          </div>

        </div>
      </main>
    </div>
  );
}
