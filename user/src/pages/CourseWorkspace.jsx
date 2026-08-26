import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useUserStore } from '../store/userStore';
import Header from '../components/Header';
import CourseTerminalSandbox from '../components/CourseTerminalSandbox';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ChevronLeft, Check, X, FileText, ArrowRight, Play, BookOpen } from 'lucide-react';

export default function CourseWorkspace() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { 
    courses, 
    activeCourse, 
    activeModule, 
    fetchCourses, 
    selectCourse, 
    selectModule 
  } = useUserStore();

  // MCQ State trackers
  const [mcqAnswers, setMcqAnswers] = useState({}); // { mcqId: selectedOptionIndex }
  const [mcqSubmitted, setMcqSubmitted] = useState({}); // { mcqId: boolean }

  useEffect(() => {
    if (courses.length === 0) {
      fetchCourses();
    }
  }, []);

  useEffect(() => {
    if (courses.length > 0) {
      const course = courses.find(c => c.id === courseId);
      if (course) {
        selectCourse(course);
      } else {
        navigate('/courses');
      }
    }
  }, [courses, courseId]);

  // Reset MCQ answers when active module changes
  useEffect(() => {
    setMcqAnswers({});
    setMcqSubmitted({});
  }, [activeModule]);

  if (!activeCourse || !activeModule) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-dark-bg flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-light-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const handleOptionChange = (mcqId, optionIdx) => {
    if (mcqSubmitted[mcqId]) return; // locked after submit
    setMcqAnswers(prev => ({ ...prev, [mcqId]: optionIdx }));
  };

  const handleMcqSubmit = (mcqId) => {
    if (mcqAnswers[mcqId] === undefined) {
      alert("Please select an answer option first!");
      return;
    }
    setMcqSubmitted(prev => ({ ...prev, [mcqId]: true }));
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-dark-bg transition-colors duration-300 overflow-hidden">
      <Header />

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Module outline tree */}
        <aside className="w-72 border-r border-gray-200 dark:border-dark-accent/20 bg-white dark:bg-dark-cardDark shrink-0 flex flex-col overflow-hidden">
          <div className="p-4 border-b border-gray-250 dark:border-dark-accent/15 bg-gray-50 dark:bg-dark-cardDark flex items-center gap-2">
            <button
              onClick={() => navigate('/courses')}
              className="p-1 rounded hover:bg-gray-200 dark:hover:bg-dark-cardMedium/50 text-gray-500 dark:text-gray-400"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="font-bold text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Module Outline
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-1">
            {activeCourse.modules?.map((mod, idx) => (
              <button
                key={mod.id}
                onClick={() => selectModule(mod)}
                className={`w-full flex items-start gap-2.5 px-3.5 py-3 rounded-xl text-left transition-all ${
                  activeModule.id === mod.id
                    ? 'bg-light-primary text-white dark:bg-dark-accent dark:text-dark-bg font-bold shadow'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-cardMedium/30'
                }`}
              >
                <FileText size={16} className="mt-0.5 shrink-0" />
                <div className="text-xs">
                  <div className="uppercase tracking-wider font-semibold opacity-70 text-[9px] mb-0.5">
                    Module {idx + 1}
                  </div>
                  <div className="line-clamp-2 leading-snug">{mod.title}</div>
                </div>
              </button>
            ))}
            {(!activeCourse.modules || activeCourse.modules.length === 0) && (
              <div className="text-center py-6 text-xs text-gray-400">
                No modules loaded for this course yet.
              </div>
            )}
          </div>
        </aside>

        {/* Center/Right Panels: Split Screen Workspace */}
        <div className="flex-1 flex overflow-hidden p-1 gap-1">
          {/* Main Module Content: Study Markdown + MCQs */}
          <div className="flex-1 bg-white dark:bg-dark-cardDark border border-gray-200 dark:border-dark-accent/20 rounded-lg overflow-y-auto p-3 shadow-md select-text">
            
            {/* Topic header */}
            <div className="mb-6 pb-4 border-b border-gray-100 dark:border-dark-accent/10">
              <span className="text-[10px] font-bold uppercase tracking-wider text-light-primary dark:text-dark-accent">
                {activeCourse.title}
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-light-text dark:text-dark-text mt-1">
                {activeModule.title}
              </h1>
            </div>

            {/* Study Guide Content */}
            <article className="prose dark:prose-invert max-w-none text-sm text-light-text dark:text-dark-text mb-10 leading-relaxed">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {activeModule.content}
              </ReactMarkdown>
            </article>

            {/* Embedded MCQ Builder */}
            {activeModule.mcqs && activeModule.mcqs.length > 0 && (
              <div className="border-t border-gray-200 dark:border-dark-accent/15 pt-8 space-y-8 mb-6">
                <div className="flex items-center gap-2 mb-4">
                  <BookOpen size={18} className="text-light-primary dark:text-dark-accent" />
                  <h2 className="text-lg font-bold text-light-text dark:text-dark-text">Check Your Understanding</h2>
                </div>

                {activeModule.mcqs.map((mcq, mIdx) => {
                  const selectedIdx = mcqAnswers[mcq.id];
                  const isSubmitted = mcqSubmitted[mcq.id];
                  const isCorrect = selectedIdx === mcq.answer;

                  return (
                    <div
                      key={mcq.id}
                      className="p-5 bg-gray-50 dark:bg-dark-bg/40 border border-gray-200 dark:border-dark-accent/15 rounded-2xl space-y-4"
                    >
                      <h4 className="font-bold text-sm text-light-text dark:text-dark-text">
                        Q{mIdx + 1}: {mcq.question}
                      </h4>

                      <div className="space-y-2">
                        {mcq.options.map((opt, oIdx) => {
                          const isOptionSelected = selectedIdx === oIdx;
                          let btnStyle = 'border-gray-250 dark:border-dark-accent/20 bg-white dark:bg-dark-cardDark';
                          
                          if (isOptionSelected) {
                            btnStyle = 'border-light-primary dark:border-dark-accent bg-light-primary/5 dark:bg-dark-accent/10';
                          }

                          if (isSubmitted) {
                            if (oIdx === mcq.answer) {
                              btnStyle = 'border-green-500 bg-green-500/10 text-green-600 dark:text-green-400';
                            } else if (isOptionSelected) {
                              btnStyle = 'border-red-500 bg-red-500/10 text-red-600 dark:text-red-400';
                            }
                          }

                          return (
                            <button
                              key={oIdx}
                              disabled={isSubmitted}
                              onClick={() => handleOptionChange(mcq.id, oIdx)}
                              className={`w-full text-left px-4 py-3 rounded-xl border text-xs font-semibold flex items-center justify-between transition-all ${btnStyle}`}
                            >
                              <span>{opt}</span>
                              {isSubmitted && oIdx === mcq.answer && <Check size={14} className="text-green-500 shrink-0" />}
                              {isSubmitted && isOptionSelected && oIdx !== mcq.answer && <X size={14} className="text-red-500 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>

                      {/* Controls / feedback footer */}
                      {!isSubmitted ? (
                        <button
                          onClick={() => handleMcqSubmit(mcq.id)}
                          className="px-4 py-2 bg-light-primary hover:bg-light-primary/95 text-white dark:bg-dark-accent dark:text-dark-bg font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow"
                        >
                          Submit Answer <ArrowRight size={12} />
                        </button>
                      ) : (
                        <div className="mt-4 p-4 bg-white dark:bg-dark-bg/60 border border-gray-200 dark:border-dark-accent/10 rounded-xl space-y-2">
                          <div className={`font-bold text-xs ${isCorrect ? 'text-green-500' : 'text-red-500'}`}>
                            {isCorrect ? '✓ Correct Answer!' : '✗ Incorrect. Study the explanation below:'}
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                            {mcq.explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Area: Interactive Sandbox Console */}
          <div className="w-[450px] shrink-0 flex flex-col gap-3">
            <CourseTerminalSandbox module={activeModule} />
            <div className="p-4 bg-white dark:bg-dark-cardDark border border-gray-250 dark:border-dark-accent/15 rounded-2xl shadow text-xs text-gray-500 leading-relaxed">
              <span className="font-bold text-light-primary dark:text-dark-accent">💡 Terminal Guide:</span> Type queries exactly matching the database schema to see result updates. For SQL, try: <code className="font-mono text-red-400 px-1 bg-black/10 rounded">SELECT * FROM Users WHERE country = 'USA'</code>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
