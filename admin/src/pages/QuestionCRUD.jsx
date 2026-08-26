import React, { useState, useEffect } from 'react';
import { useAdminStore } from '../store/adminStore';
import AdminLayout from '../components/AdminLayout';
import { Plus, Trash2, Edit2, Search, X, Check, FileCode, Beaker, Info } from 'lucide-react';

export default function QuestionCRUD() {
  const { questions, fetchQuestions, createQuestion, updateQuestion, deleteQuestion } = useAdminStore();
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeFormTab, setActiveFormTab] = useState('basic'); // 'basic' | 'templates' | 'testcases'
  
  // Form fields
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState('Easy');
  const [category, setCategory] = useState('Algorithms');
  const [tagsText, setTagsText] = useState('');
  const [description, setDescription] = useState('');
  const [constraints, setConstraints] = useState('');
  
  // Language templates
  const [jsTemplate, setJsTemplate] = useState('');
  const [pyTemplate, setPyTemplate] = useState('');
  const [cppTemplate, setCppTemplate] = useState('');
  const [javaTemplate, setJavaTemplate] = useState('');

  // Test cases (array of { input: string, output: string })
  const [sampleTestCases, setSampleTestCases] = useState([{ input: '', output: '' }]);
  const [hiddenTestCases, setHiddenTestCases] = useState([{ input: '', output: '' }]);

  useEffect(() => {
    fetchQuestions();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setTitle('');
    setDifficulty('Easy');
    setCategory('Algorithms');
    setTagsText('Arrays, Strings');
    setDescription('### Problem Description\nWrite your markdown problem statement here.');
    setConstraints('- `1 <= nums.length <= 10^5`');
    setJsTemplate(`function solve() {\n  // Write your code here\n}`);
    setPyTemplate(`def solve():\n    # Write your code here\n    pass`);
    setCppTemplate(`class Solution {\npublic:\n    void solve() {\n        \n    }\n};`);
    setJavaTemplate(`class Solution {\n    public void solve() {\n        \n    }\n}`);
    setSampleTestCases([{ input: '', output: '' }]);
    setHiddenTestCases([{ input: '', output: '' }]);
    
    setActiveFormTab('basic');
    setIsModalOpen(true);
  };

  const openEditModal = (q) => {
    setEditingId(q.id);
    setTitle(q.title || '');
    setDifficulty(q.difficulty || 'Easy');
    setCategory(q.category || 'Algorithms');
    setTagsText(q.tags?.join(', ') || '');
    setDescription(q.description || '');
    setConstraints(q.constraints || '');
    setJsTemplate(q.driverTemplates?.javascript || '');
    setPyTemplate(q.driverTemplates?.python || '');
    setCppTemplate(q.driverTemplates?.cpp || '');
    setJavaTemplate(q.driverTemplates?.java || '');
    setSampleTestCases(q.sampleTestCases || [{ input: '', output: '' }]);
    setHiddenTestCases(q.hiddenTestCases || [{ input: '', output: '' }]);

    setActiveFormTab('basic');
    setIsModalOpen(true);
  };

  const handleAddSampleCase = () => setSampleTestCases(prev => [...prev, { input: '', output: '' }]);
  const handleRemoveSampleCase = (idx) => setSampleTestCases(prev => prev.filter((_, i) => i !== idx));
  const handleSampleCaseChange = (idx, field, val) => {
    const next = [...sampleTestCases];
    next[idx][field] = val;
    setSampleTestCases(next);
  };

  const handleAddHiddenCase = () => setHiddenTestCases(prev => [...prev, { input: '', output: '' }]);
  const handleRemoveHiddenCase = (idx) => setHiddenTestCases(prev => prev.filter((_, i) => i !== idx));
  const handleHiddenCaseChange = (idx, field, val) => {
    const next = [...hiddenTestCases];
    next[idx][field] = val;
    setHiddenTestCases(next);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      alert('Please fill out Title and Description!');
      return;
    }

    const tags = tagsText.split(',').map(t => t.trim()).filter(Boolean);
    const questionData = {
      title,
      difficulty,
      category,
      tags,
      description,
      constraints,
      driverTemplates: {
        javascript: jsTemplate,
        python: pyTemplate,
        cpp: cppTemplate,
        java: javaTemplate
      },
      sampleTestCases: sampleTestCases.filter(c => c.input.trim() || c.output.trim()),
      hiddenTestCases: hiddenTestCases.filter(c => c.input.trim() || c.output.trim())
    };

    let success;
    if (editingId) {
      success = await updateQuestion(editingId, questionData);
    } else {
      success = await createQuestion(questionData);
    }

    if (success) {
      setIsModalOpen(false);
      alert(editingId ? 'Question updated successfully!' : 'Question created successfully!');
    } else {
      alert('Failed to save question.');
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete problem "${id}. ${name}"?`)) {
      const success = await deleteQuestion(id);
      if (success) alert('Question deleted.');
    }
  };

  const filteredQuestions = questions.filter(q => 
    q.title.toLowerCase().includes(search.toLowerCase()) || 
    q.difficulty.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Table header bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-light-text dark:text-dark-text tracking-tight flex items-center gap-2">
              Coding Problems CRUD Portal
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Add new coding questions, modify constraints, define language starter code, and attach hidden test case evaluations.
            </p>
          </div>

          <div className="flex gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search size={16} className="absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search questions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs bg-white dark:bg-dark-cardDark border border-gray-250 dark:border-dark-accent/20 rounded-xl text-light-text dark:text-dark-text outline-none focus:border-light-primary dark:focus:border-dark-accent"
              />
            </div>
            <button
              onClick={openAddModal}
              className="px-4 py-2 bg-light-primary text-white dark:bg-dark-accent dark:text-dark-bg font-bold text-xs uppercase tracking-wider rounded-xl hover:opacity-90 flex items-center gap-1.5 transition-all shadow"
            >
              <Plus size={16} /> Add Question
            </button>
          </div>
        </div>

        {/* Question Directory Table */}
        <div className="bg-white dark:bg-dark-cardDark border border-gray-250 dark:border-dark-accent/20 rounded-2xl overflow-hidden shadow">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-150 dark:divide-dark-accent/10">
              <thead className="bg-gray-50 dark:bg-dark-cardMedium/20">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider w-16">ID</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Title</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider w-24">Category</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider w-24">Difficulty</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider w-24">Acceptance</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider w-28">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-dark-accent/10">
                {filteredQuestions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-gray-500 font-medium">
                      No questions found. Click "Add Question" to insert a new problem.
                    </td>
                  </tr>
                ) : (
                  filteredQuestions.map(q => (
                    <tr key={q.id} className="hover:bg-gray-50/50 dark:hover:bg-dark-cardMedium/10 transition-colors">
                      <td className="px-6 py-4 font-bold text-gray-400">{q.id}</td>
                      <td className="px-6 py-4">
                        <span className="font-bold text-light-text dark:text-dark-text text-sm block">{q.title}</span>
                        <div className="flex gap-1.5 mt-1">
                          {q.tags?.map(t => (
                            <span key={t} className="text-[9px] px-1.5 py-0.2 rounded bg-gray-100 dark:bg-dark-bg/60 text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-dark-accent/10">
                              {t}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400">{q.category}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          q.difficulty === 'Easy' ? 'text-green-500 border-green-200 bg-green-500/10' :
                          q.difficulty === 'Medium' ? 'text-yellow-500 border-yellow-200 bg-yellow-500/10' :
                          'text-red-500 border-red-200 bg-red-500/10'
                        }`}>
                          {q.difficulty}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400">{q.acceptance}</td>
                      <td className="px-6 py-4 flex gap-2">
                        <button
                          onClick={() => openEditModal(q)}
                          className="p-1.5 border border-gray-200 dark:border-dark-accent/20 hover:bg-gray-100 dark:hover:bg-dark-cardMedium text-gray-600 dark:text-gray-400 rounded-lg transition-colors"
                          title="Edit Problem"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => handleDelete(q.id, q.title)}
                          className="p-1.5 border border-red-200 dark:border-red-950/20 text-red-550 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors"
                          title="Delete Problem"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add/Edit Modal (Large overlay layout) */}
        {isModalOpen && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 p-4 select-text">
            <div className="bg-white dark:bg-dark-cardDark border border-gray-250 dark:border-dark-accent/35 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl animate-glow">
              {/* Modal Header */}
              <div className="px-6 py-4 bg-gray-50 dark:bg-dark-cardDark border-b border-gray-200 dark:border-dark-accent/15 flex justify-between items-center shrink-0">
                <h3 className="font-extrabold text-sm text-light-text dark:text-dark-text uppercase tracking-wider">
                  {editingId ? `Modify Coding Problem (ID: ${editingId})` : 'Create New Coding Problem'}
                </h3>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white">
                  <X size={18} />
                </button>
              </div>

              {/* Tab Selector inside modal */}
              <div className="px-6 bg-gray-50 dark:bg-dark-bg/20 border-b border-gray-200 dark:border-dark-accent/10 flex gap-2 shrink-0">
                {[
                  { id: 'basic', label: 'Basic Info', icon: <Info size={12} /> },
                  { id: 'templates', label: 'Starter Templates', icon: <FileCode size={12} /> },
                  { id: 'testcases', label: 'Test Cases', icon: <Beaker size={12} /> }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveFormTab(tab.id)}
                    className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 flex items-center gap-1.5 transition-all ${
                      activeFormTab === tab.id
                        ? 'border-light-primary text-light-primary dark:border-dark-accent dark:text-dark-accent'
                        : 'border-transparent text-gray-500 hover:text-gray-300'
                    }`}
                  >
                    {tab.icon} {tab.label}
                  </button>
                ))}
              </div>

              {/* Form Content body */}
              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* 1. Basic Info Tab */}
                {activeFormTab === 'basic' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="md:col-span-2">
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Problem Title</label>
                        <input
                          type="text"
                          required
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder="e.g. Two Sum"
                          className="w-full px-3 py-2 text-xs bg-gray-50 dark:bg-dark-bg/60 border border-gray-300 dark:border-dark-accent/25 rounded-xl text-light-text dark:text-dark-text outline-none focus:border-dark-accent"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Difficulty</label>
                        <select
                          value={difficulty}
                          onChange={(e) => setDifficulty(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-gray-50 dark:bg-dark-bg/60 border border-gray-300 dark:border-dark-accent/25 rounded-xl text-light-text dark:text-dark-text outline-none focus:border-dark-accent"
                        >
                          <option value="Easy">Easy</option>
                          <option value="Medium">Medium</option>
                          <option value="Hard">Hard</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Category</label>
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-gray-50 dark:bg-dark-bg/60 border border-gray-300 dark:border-dark-accent/25 rounded-xl text-light-text dark:text-dark-text outline-none focus:border-dark-accent"
                        >
                          <option value="Algorithms">Algorithms</option>
                          <option value="Database">Database</option>
                          <option value="Shell">Shell</option>
                          <option value="Concurrency">Concurrency</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Tags (Comma-separated)</label>
                        <input
                          type="text"
                          value={tagsText}
                          onChange={(e) => setTagsText(e.target.value)}
                          placeholder="e.g. Arrays, Hash Table"
                          className="w-full px-3 py-2 text-xs bg-gray-50 dark:bg-dark-bg/60 border border-gray-300 dark:border-dark-accent/25 rounded-xl text-light-text dark:text-dark-text outline-none focus:border-dark-accent"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Problem Description (Markdown Supported)</label>
                      <textarea
                        rows={6}
                        required
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Define problem statement, examples, etc."
                        className="w-full px-3 py-2 text-xs font-mono bg-gray-50 dark:bg-dark-bg/60 border border-gray-300 dark:border-dark-accent/25 rounded-xl text-light-text dark:text-dark-text outline-none focus:border-dark-accent"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Constraints (Markdown Supported)</label>
                      <textarea
                        rows={3}
                        value={constraints}
                        onChange={(e) => setConstraints(e.target.value)}
                        placeholder="Define limits on integers, array size, etc."
                        className="w-full px-3 py-2 text-xs font-mono bg-gray-50 dark:bg-dark-bg/60 border border-gray-300 dark:border-dark-accent/25 rounded-xl text-light-text dark:text-dark-text outline-none focus:border-dark-accent"
                      />
                    </div>
                  </div>
                )}

                {/* 2. Driver Code Templates Tab */}
                {activeFormTab === 'templates' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">JavaScript Starter</label>
                      <textarea
                        rows={8}
                        value={jsTemplate}
                        onChange={(e) => setJsTemplate(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono bg-gray-50 dark:bg-[#1e1e1e] border border-gray-300 dark:border-white/5 rounded-xl text-light-text dark:text-gray-300 outline-none focus:border-dark-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Python Starter</label>
                      <textarea
                        rows={8}
                        value={pyTemplate}
                        onChange={(e) => setPyTemplate(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono bg-gray-50 dark:bg-[#1e1e1e] border border-gray-300 dark:border-white/5 rounded-xl text-light-text dark:text-gray-300 outline-none focus:border-dark-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">C++ Starter</label>
                      <textarea
                        rows={8}
                        value={cppTemplate}
                        onChange={(e) => setCppTemplate(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono bg-gray-50 dark:bg-[#1e1e1e] border border-gray-300 dark:border-white/5 rounded-xl text-light-text dark:text-gray-300 outline-none focus:border-dark-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Java Starter</label>
                      <textarea
                        rows={8}
                        value={javaTemplate}
                        onChange={(e) => setJavaTemplate(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono bg-gray-50 dark:bg-[#1e1e1e] border border-gray-300 dark:border-white/5 rounded-xl text-light-text dark:text-gray-300 outline-none focus:border-dark-accent"
                      />
                    </div>
                  </div>
                )}

                {/* 3. Test Cases (Sample & Hidden) Tab */}
                {activeFormTab === 'testcases' && (
                  <div className="space-y-6">
                    {/* Sample Test cases */}
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Sample cases (Evaluated in Run Code)</h4>
                        <button
                          type="button"
                          onClick={handleAddSampleCase}
                          className="text-[10px] font-bold text-light-primary dark:text-dark-accent"
                        >
                          + Add Case
                        </button>
                      </div>
                      
                      {sampleTestCases.map((tc, idx) => (
                        <div key={idx} className="flex gap-2.5 items-start p-3 bg-gray-50 dark:bg-dark-bg/40 rounded-2xl border border-gray-200 dark:border-dark-accent/10">
                          <div className="flex-1 space-y-2">
                            <textarea
                              rows={1}
                              placeholder="Input (parameters on newlines)"
                              value={tc.input}
                              onChange={(e) => handleSampleCaseChange(idx, 'input', e.target.value)}
                              className="w-full px-2 py-1 bg-white dark:bg-dark-bg border border-gray-200 dark:border-dark-accent/25 rounded-lg text-[10px] font-mono"
                            />
                            <input
                              type="text"
                              placeholder="Expected Output (JSON formatted)"
                              value={tc.output}
                              onChange={(e) => handleSampleCaseChange(idx, 'output', e.target.value)}
                              className="w-full px-2 py-1 bg-white dark:bg-dark-bg border border-gray-200 dark:border-dark-accent/25 rounded-lg text-[10px] font-mono"
                            />
                          </div>
                          {sampleTestCases.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveSampleCase(idx)}
                              className="text-red-500 p-1 hover:bg-red-50 dark:hover:bg-red-950/20 rounded"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Hidden Test cases */}
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Hidden cases (Evaluated on Submit Code)</h4>
                        <button
                          type="button"
                          onClick={handleAddHiddenCase}
                          className="text-[10px] font-bold text-light-primary dark:text-dark-accent"
                        >
                          + Add Case
                        </button>
                      </div>

                      {hiddenTestCases.map((tc, idx) => (
                        <div key={idx} className="flex gap-2.5 items-start p-3 bg-gray-50 dark:bg-dark-bg/40 rounded-2xl border border-gray-200 dark:border-dark-accent/10">
                          <div className="flex-1 space-y-2">
                            <textarea
                              rows={1}
                              placeholder="Input (parameters on newlines)"
                              value={tc.input}
                              onChange={(e) => handleHiddenCaseChange(idx, 'input', e.target.value)}
                              className="w-full px-2 py-1 bg-white dark:bg-dark-bg border border-gray-200 dark:border-dark-accent/25 rounded-lg text-[10px] font-mono"
                            />
                            <input
                              type="text"
                              placeholder="Expected Output (JSON formatted)"
                              value={tc.output}
                              onChange={(e) => handleHiddenCaseChange(idx, 'output', e.target.value)}
                              className="w-full px-2 py-1 bg-white dark:bg-dark-bg border border-gray-200 dark:border-dark-accent/25 rounded-lg text-[10px] font-mono"
                            />
                          </div>
                          {hiddenTestCases.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveHiddenCase(idx)}
                              className="text-red-500 p-1 hover:bg-red-50 dark:hover:bg-red-950/20 rounded"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </form>

              {/* Modal Footer actions */}
              <div className="px-6 py-4 bg-gray-50 dark:bg-dark-cardDark border-t border-gray-200 dark:border-dark-accent/15 flex justify-end gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-dark-accent/25 text-gray-500 font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  className="px-5 py-2 bg-light-primary text-white dark:bg-dark-accent dark:text-dark-bg font-bold text-xs uppercase tracking-wider rounded-xl shadow hover:opacity-90 flex items-center gap-1.5"
                >
                  <Check size={14} /> Save Question
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </AdminLayout>
  );
}
