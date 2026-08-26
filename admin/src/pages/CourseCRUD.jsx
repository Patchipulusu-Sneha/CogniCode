import React, { useState, useEffect } from 'react';
import { useAdminStore } from '../store/adminStore';
import AdminLayout from '../components/AdminLayout';
import { Plus, Trash2, Save, FileText, BookOpen, HelpCircle, Terminal, Check } from 'lucide-react';

export default function CourseCRUD() {
  const { courses, fetchCourses, createCourseModule, updateCourseModule, deleteCourseModule } = useAdminStore();
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedModule, setSelectedModule] = useState(null);

  // Edit states
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [sandboxQuery, setSandboxQuery] = useState('');
  const [schemaText, setSchemaText] = useState('');
  const [tableDataJson, setTableDataJson] = useState('[]');
  const [mcqs, setMcqs] = useState([]);

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    if (courses.length > 0 && !selectedCourse) {
      setSelectedCourse(courses[0]);
    } else if (selectedCourse) {
      // Refresh selectedCourse context from updated courses
      const refreshed = courses.find(c => c.id === selectedCourse.id);
      setSelectedCourse(refreshed);
    }
  }, [courses]);

  useEffect(() => {
    if (selectedModule) {
      setTitle(selectedModule.title || '');
      setContent(selectedModule.content || '');
      setSandboxQuery(selectedModule.sandboxQuery || '');
      setSchemaText(selectedModule.schema || '');
      setTableDataJson(JSON.stringify(selectedModule.tableData || [], null, 2));
      setMcqs(selectedModule.mcqs || []);
    } else {
      setTitle('');
      setContent('');
      setSandboxQuery('');
      setSchemaText('');
      setTableDataJson('[]');
      setMcqs([]);
    }
  }, [selectedModule]);

  const handleAddModule = async () => {
    if (!selectedCourse) return;
    const newModuleData = {
      title: 'New Study Module',
      content: '## New Module Content\nStart writing markdown course curriculum guidelines here.',
      sandboxQuery: 'SELECT * FROM Users',
      schema: 'Users(id INT, name VARCHAR, country VARCHAR)',
      tableData: [],
      mcqs: []
    };
    
    const success = await createCourseModule(selectedCourse.id, newModuleData);
    if (success) {
      alert('Module added to syllabus.');
      // Auto-select the newly added module
      const refreshedCourse = getUpdatedCourse(selectedCourse.id);
      if (refreshedCourse && refreshedCourse.modules.length > 0) {
        setSelectedModule(refreshedCourse.modules[refreshedCourse.modules.length - 1]);
      }
    }
  };

  const getUpdatedCourse = (id) => {
    // Helper to extract course from active store
    const store = useAdminStore.getState();
    return store.courses.find(c => c.id === id);
  };

  const handleDeleteModule = async (modId) => {
    if (!selectedCourse) return;
    if (window.confirm("Are you sure you want to delete this module from course syllabus?")) {
      const success = await deleteCourseModule(selectedCourse.id, modId);
      if (success) {
        alert('Module removed.');
        setSelectedModule(null);
      }
    }
  };

  // MCQ functions
  const handleAddMcq = () => {
    const newMcq = {
      id: `mcq-${Date.now()}`,
      question: 'New MCQ question?',
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      answer: 0,
      explanation: 'Explanation for correct choice.'
    };
    setMcqs(prev => [...prev, newMcq]);
  };

  const handleRemoveMcq = (idx) => {
    setMcqs(prev => prev.filter((_, i) => i !== idx));
  };

  const handleMcqChange = (idx, field, val) => {
    const next = [...mcqs];
    next[idx][field] = val;
    setMcqs(next);
  };

  const handleMcqOptionChange = (mIdx, oIdx, val) => {
    const next = [...mcqs];
    next[mIdx].options[oIdx] = val;
    setMcqs(next);
  };

  const handleSaveModule = async () => {
    if (!selectedCourse || !selectedModule) return;
    
    let parsedTableData = [];
    try {
      parsedTableData = JSON.parse(tableDataJson);
      if (!Array.isArray(parsedTableData)) throw new Error('Root must be an array');
    } catch (e) {
      alert(`Invalid JSON format in Sandbox Database rows: ${e.message}`);
      return;
    }

    const updatedData = {
      title,
      content,
      sandboxQuery,
      schema: schemaText,
      tableData: parsedTableData,
      mcqs
    };

    const success = await updateCourseModule(selectedCourse.id, selectedModule.id, updatedData);
    if (success) {
      alert('Module changes saved successfully!');
      // Update selected module reference
      const refreshedCourse = getUpdatedCourse(selectedCourse.id);
      const refreshedMod = refreshedCourse.modules.find(m => m.id === selectedModule.id);
      setSelectedModule(refreshedMod);
    } else {
      alert('Failed to update module.');
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        
        {/* Page header */}
        <div>
          <h1 className="text-2xl font-extrabold text-light-text dark:text-dark-text tracking-tight flex items-center gap-2">
            Course syllabus and Modules CRUD
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Build study articles, manage interactive terminal environments, and build check-in MCQs for SQL, OS, DBMS, and CN.
          </p>
        </div>

        {/* Course selection tab row */}
        <div className="flex border-b border-gray-250 dark:border-dark-accent/20 gap-1.5 overflow-x-auto pb-1 shrink-0">
          {courses.map(course => (
            <button
              key={course.id}
              onClick={() => { setSelectedCourse(course); setSelectedModule(null); }}
              className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all ${
                selectedCourse?.id === course.id
                  ? 'border-light-primary text-light-primary dark:border-dark-accent dark:text-dark-accent'
                  : 'border-transparent text-gray-500 hover:text-gray-300'
              }`}
            >
              {course.id.toUpperCase()}: {course.title.split(' ')[0]}
            </button>
          ))}
        </div>

        {/* Dual pane section workspace */}
        <div className="flex gap-6 h-[600px] items-stretch overflow-hidden">
          
          {/* Left Pane: selectedCourse Modules Outline */}
          <div className="w-72 border border-gray-250 dark:border-dark-accent/20 bg-white dark:bg-dark-cardDark rounded-2xl flex flex-col overflow-hidden shrink-0 shadow-sm">
            <div className="p-3 bg-gray-50 dark:bg-dark-cardDark border-b border-gray-250 dark:border-dark-accent/15 flex justify-between items-center shrink-0">
              <span className="text-[10px] font-bold uppercase text-gray-400">Course Syllabus</span>
              <button
                onClick={handleAddModule}
                className="text-[10px] font-bold text-light-primary dark:text-dark-accent hover:underline flex items-center gap-0.5"
              >
                + Add Module
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1 select-none">
              {selectedCourse?.modules?.map((mod, idx) => (
                <div
                  key={mod.id}
                  className={`w-full group flex items-center justify-between px-3 py-2.5 rounded-xl text-xs transition-all ${
                    selectedModule?.id === mod.id
                      ? 'bg-light-primary text-white dark:bg-dark-accent dark:text-dark-bg font-bold shadow'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-cardMedium/30'
                  }`}
                >
                  <button
                    onClick={() => setSelectedModule(mod)}
                    className="flex-1 text-left flex items-start gap-2 overflow-hidden"
                  >
                    <FileText size={14} className="mt-0.5 shrink-0" />
                    <span className="truncate pr-1">M{idx + 1}: {mod.title}</span>
                  </button>
                  
                  <button
                    onClick={() => handleDeleteModule(mod.id)}
                    className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-650 p-0.5 rounded transition-opacity"
                    title="Delete Module"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
              {(!selectedCourse?.modules || selectedCourse.modules.length === 0) && (
                <div className="text-center py-10 text-gray-400 text-xs font-semibold">
                  Syllabus is empty. Click "+ Add Module".
                </div>
              )}
            </div>
          </div>

          {/* Right Pane: Selected Module Form Editor */}
          <div className="flex-1 border border-gray-250 dark:border-dark-accent/20 bg-white dark:bg-dark-cardDark rounded-2xl flex flex-col overflow-hidden shadow-sm">
            {selectedModule ? (
              <>
                {/* Editor header */}
                <div className="px-6 py-3 bg-gray-50 dark:bg-dark-cardDark border-b border-gray-250 dark:border-dark-accent/15 flex items-center justify-between shrink-0">
                  <div className="text-xs font-bold text-gray-500 dark:text-dark-accent uppercase">
                    Editing: {selectedModule.id}
                  </div>
                  <button
                    onClick={handleSaveModule}
                    className="px-3.5 py-1.5 bg-light-primary text-white dark:bg-dark-accent dark:text-dark-bg font-bold text-xs uppercase tracking-wider rounded-xl shadow flex items-center gap-1 hover:opacity-90 transition-opacity"
                  >
                    <Save size={13} /> Save Module
                  </button>
                </div>

                {/* Editor Content Area */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  
                  {/* Module Basic title & markdown */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                      <BookOpen size={14} /> Curriculum Study Info
                    </h3>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Module Title</label>
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-gray-50 dark:bg-dark-bg/60 border border-gray-300 dark:border-dark-accent/25 rounded-xl text-light-text dark:text-dark-text outline-none focus:border-dark-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Curriculum Content (Markdown)</label>
                      <textarea
                        rows={6}
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono bg-gray-50 dark:bg-dark-bg/60 border border-gray-300 dark:border-dark-accent/25 rounded-xl text-light-text dark:text-dark-text outline-none focus:border-dark-accent"
                      />
                    </div>
                  </div>

                  {/* Terminal Sandbox configuration */}
                  <div className="space-y-4 border-t border-gray-150 dark:border-dark-accent/10 pt-6">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                      <Terminal size={14} /> Sandbox Environment Parameters
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Active Schema/Heading Title</label>
                        <input
                          type="text"
                          value={schemaText}
                          onChange={(e) => setSchemaText(e.target.value)}
                          placeholder="e.g. Users(id INT, name VARCHAR)"
                          className="w-full px-3 py-2 text-xs bg-gray-50 dark:bg-dark-bg/60 border border-gray-300 dark:border-dark-accent/25 rounded-xl text-light-text dark:text-dark-text outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Boilerplate query/command</label>
                        <input
                          type="text"
                          value={sandboxQuery}
                          onChange={(e) => setSandboxQuery(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-gray-50 dark:bg-dark-bg/60 border border-gray-300 dark:border-dark-accent/25 rounded-xl text-light-text dark:text-dark-text outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Sandbox Database mock rows (JSON Array)</label>
                      <textarea
                        rows={4}
                        value={tableDataJson}
                        onChange={(e) => setTableDataJson(e.target.value)}
                        placeholder="[ { 'id': 1, 'name': 'Alice' } ]"
                        className="w-full px-3 py-2 text-xs font-mono bg-gray-50 dark:bg-dark-bg/60 border border-gray-300 dark:border-dark-accent/25 rounded-xl text-light-text dark:text-dark-text outline-none"
                      />
                    </div>
                  </div>

                  {/* Multiple choice questions MCQs builder */}
                  <div className="space-y-4 border-t border-gray-150 dark:border-dark-accent/10 pt-6">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                        <HelpCircle size={14} /> Multiple Choice Questions (MCQ) Builder
                      </h3>
                      <button
                        type="button"
                        onClick={handleAddMcq}
                        className="text-[10px] font-bold text-light-primary dark:text-dark-accent"
                      >
                        + Add MCQ
                      </button>
                    </div>

                    {mcqs.map((mcq, mIdx) => (
                      <div
                        key={mcq.id || mIdx}
                        className="p-4 bg-gray-50 dark:bg-dark-bg/40 border border-gray-200 dark:border-dark-accent/15 rounded-2xl space-y-4 relative"
                      >
                        <button
                          type="button"
                          onClick={() => handleRemoveMcq(mIdx)}
                          className="absolute right-3 top-3 text-red-500 hover:text-red-750 p-1 rounded"
                          title="Remove MCQ"
                        >
                          <Trash2 size={14} />
                        </button>

                        <div>
                          <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1">Question Text</label>
                          <input
                            type="text"
                            value={mcq.question}
                            onChange={(e) => handleMcqChange(mIdx, 'question', e.target.value)}
                            className="w-[90%] px-2.5 py-1.5 text-xs bg-white dark:bg-dark-bg border border-gray-250 dark:border-dark-accent/20 rounded-lg text-light-text dark:text-dark-text"
                          />
                        </div>

                        {/* Options inputs */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {mcq.options?.map((opt, oIdx) => (
                            <div key={oIdx}>
                              <label className="block text-[9px] font-semibold text-gray-400 mb-0.5">Choice {oIdx + 1}</label>
                              <input
                                type="text"
                                value={opt}
                                onChange={(e) => handleMcqOptionChange(mIdx, oIdx, e.target.value)}
                                className="w-full px-2.5 py-1 text-xs bg-white dark:bg-dark-bg border border-gray-250 dark:border-dark-accent/20 rounded-lg text-light-text dark:text-dark-text"
                              />
                            </div>
                          ))}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1 font-sans">Correct choice answer</label>
                            <select
                              value={mcq.answer}
                              onChange={(e) => handleMcqChange(mIdx, 'answer', parseInt(e.target.value))}
                              className="w-full px-2 py-1.5 text-xs bg-white dark:bg-dark-bg border border-gray-250 dark:border-dark-accent/20 rounded-lg text-light-text dark:text-dark-text outline-none"
                            >
                              <option value={0}>Option 1</option>
                              <option value={1}>Option 2</option>
                              <option value={2}>Option 3</option>
                              <option value={3}>Option 4</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1">Explanation details</label>
                            <input
                              type="text"
                              value={mcq.explanation}
                              onChange={(e) => handleMcqChange(mIdx, 'explanation', e.target.value)}
                              className="w-full px-2 py-1.5 text-xs bg-white dark:bg-dark-bg border border-gray-250 dark:border-dark-accent/20 rounded-lg text-light-text dark:text-dark-text"
                            />
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>

                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-6">
                <BookOpen size={48} className="stroke-1 mb-2 opacity-50" />
                <span className="font-bold text-sm">No Module Selected</span>
                <p className="text-xs opacity-75 mt-1 text-center max-w-xs">
                  Choose a syllabus topic from the left outline tree or click "+ Add Module" to begin structuring curriculum.
                </p>
              </div>
            )}
          </div>

        </div>

      </div>
    </AdminLayout>
  );
}
