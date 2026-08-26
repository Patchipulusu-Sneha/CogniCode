import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useUserStore } from '../store/userStore';
import Header from '../components/Header';
import MonacoEditorWorkspace from '../components/MonacoEditorWorkspace';
import GroqAIDrawer from '../components/GroqAIDrawer';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { 
  Play, 
  Send, 
  Bot, 
  ChevronLeft, 
  Terminal, 
  Clock, 
  HardDrive, 
  Activity,
  CheckCircle,
  XCircle,
  HelpCircle
} from 'lucide-react';

export default function ProblemWorkspace() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { 
    user, 
    activeProblem, 
    activeProblemSubmissions, 
    fetchProblemDetails, 
    runCode, 
    submitCode 
  } = useUserStore();

  const [activeTab, setActiveTab] = useState('description');
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const [editorTheme, setEditorTheme] = useState('vs-dark');
  const [aiOpen, setAiOpen] = useState(false);

  // Resizable split panels
  const [leftWidth, setLeftWidth] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!isDragging) return;
    const handleMouseMove = (e) => {
      const percentage = (e.clientX / window.innerWidth) * 100;
      if (percentage >= 20 && percentage <= 80) {
        setLeftWidth(percentage);
      }
    };
    const handleMouseUp = () => setIsDragging(false);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  // Console output panel
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [consoleOutput, setConsoleOutput] = useState(null);
  const [executing, setExecuting] = useState(false);
  const [executionType, setExecutionType] = useState('');

  useEffect(() => {
    fetchProblemDetails(id);
  }, [id]);

  if (!activeProblem) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-dark-bg flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-light-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const handleRun = async () => {
    setExecuting(true);
    setExecutionType('run');
    setConsoleOpen(true);
    setConsoleOutput({ status: 'Executing...', details: 'Running your code against sample test cases...' });
    try {
      const res = await runCode(activeProblem.id, language, code);
      setConsoleOutput(res);
    } catch (err) {
      setConsoleOutput({ status: 'Error', compile_error: err.message });
    } finally {
      setExecuting(false);
    }
  };

  const handleSubmit = async () => {
    if (!user) {
      alert("Please sign in to submit code!");
      navigate('/auth');
      return;
    }
    setExecuting(true);
    setExecutionType('submit');
    setConsoleOpen(true);
    setConsoleOutput({ status: 'Submitting...', details: 'Evaluating code against all system test cases...' });
    try {
      const res = await submitCode(activeProblem.id, language, code);
      setConsoleOutput(res);
      setActiveTab('submissions');
    } catch (err) {
      setConsoleOutput({ status: 'Error', compile_error: err.message });
    } finally {
      setExecuting(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-dark-bg transition-colors duration-300 overflow-hidden">
      <Header />

      {/* Main Workspace split panel */}
      <div className={`flex-1 flex overflow-hidden p-1.5 gap-1.5 ${isDragging ? 'select-none' : ''}`}>

        {/* Left Side: Tabs Area */}
        <div
          className="flex flex-col bg-white dark:bg-dark-cardDark border border-gray-200 dark:border-dark-accent/20 rounded-xl overflow-hidden shadow-lg"
          style={{ width: `${leftWidth}%` }}
        >
          {/* Tab Navigation header */}
          <div className="flex items-center justify-between border-b border-gray-250 dark:border-dark-accent/15 bg-gray-50 dark:bg-dark-cardDark px-3 py-1 shrink-0">
            <div className="flex items-center gap-1">
              <button
                onClick={() => navigate('/explorer')}
                className="p-1 rounded hover:bg-gray-200 dark:hover:bg-dark-cardMedium/50 text-gray-500 dark:text-gray-400"
              >
                <ChevronLeft size={16} />
              </button>
              <div className="h-4 w-[1px] bg-gray-250 dark:bg-dark-accent/20 mx-1"></div>
              {['description', 'solutions', 'submissions'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                    activeTab === tab
                      ? 'bg-light-primary text-white dark:bg-dark-accent dark:text-dark-bg'
                      : 'text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-dark-cardMedium/30'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-gray-200/60 dark:bg-dark-bg/60 text-gray-500 dark:text-gray-400 border border-gray-300 dark:border-dark-accent/10">
              {activeProblem.category}
            </span>
          </div>

          {/* Tab Content Panels */}
          <div className="flex-1 overflow-y-auto p-6 leading-relaxed select-text">
            {activeTab === 'description' && (
              <div className="space-y-6 text-light-text dark:text-dark-text prose dark:prose-invert max-w-none text-sm">
                <div>
                  <h1 className="text-xl font-bold tracking-tight mb-2">
                    {activeProblem.id}. {activeProblem.title}
                  </h1>
                  <span className={`inline-block px-2.5 py-0.5 text-[10px] font-bold uppercase rounded border ${
                    activeProblem.difficulty === 'Easy' ? 'text-green-500 border-green-200 bg-green-500/10' :
                    activeProblem.difficulty === 'Medium' ? 'text-yellow-500 border-yellow-200 bg-yellow-500/10' :
                    'text-red-500 border-red-200 bg-red-500/10'
                  }`}>
                    {activeProblem.difficulty}
                  </span>
                </div>
                <div className="border-t border-gray-100 dark:border-dark-accent/10 pt-4">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {activeProblem.description}
                  </ReactMarkdown>
                </div>
                {activeProblem.constraints && (
                  <div className="bg-gray-50 dark:bg-dark-bg/40 border border-gray-250 dark:border-dark-accent/15 p-4 rounded-xl">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Constraints:</h3>
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {activeProblem.constraints}
                    </ReactMarkdown>
                  </div>
                )}
                {activeProblem.sampleTestCases?.map((tc, idx) => (
                  <div key={idx} className="space-y-2">
                    <h4 className="font-bold text-xs text-gray-500">Example {idx + 1}:</h4>
                    <div className="bg-gray-100 dark:bg-dark-bg/70 border border-gray-200 dark:border-dark-accent/10 p-3.5 rounded-xl font-mono text-xs space-y-1.5">
                      <div><span className="text-gray-400">Input:</span> {tc.input}</div>
                      <div><span className="text-gray-400">Output:</span> {tc.output}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'solutions' && (
              <div className="space-y-4 text-light-text dark:text-dark-text text-sm">
                <h2 className="text-lg font-bold">Solutions &amp; Hints</h2>
                <p className="text-gray-500 dark:text-gray-400">
                  Stuck on this problem? Below are logic hints and directions to design an efficient algorithm.
                </p>
                <div className="space-y-4 pt-4">
                  <div className="p-4 rounded-xl border border-blue-200 dark:border-dark-accent/20 bg-blue-50/20 dark:bg-dark-cardMedium/10">
                    <h3 className="font-bold text-light-primary dark:text-dark-accent flex items-center gap-1">💡 Hint 1: Optimal Space Tradeoff</h3>
                    <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                      Instead of using two nested loops to check all pairs (which takes O(N²) time), is there a way to verify the complement of the active element instantly?
                    </p>
                  </div>
                  <div className="p-4 rounded-xl border border-gray-200 dark:border-dark-accent/10 bg-gray-50 dark:bg-dark-bg/30">
                    <h3 className="font-bold text-gray-600 dark:text-gray-400">⚡ Complexity Guidelines</h3>
                    <ul className="list-disc pl-5 mt-2 space-y-1 text-xs text-gray-500 dark:text-gray-400">
                      <li>Time Complexity: Try to achieve <code className="font-mono px-1 bg-black/10 dark:bg-black/30 rounded">O(N)</code>.</li>
                      <li>Space Complexity: Storing elements in a hash map results in <code className="font-mono px-1 bg-black/10 dark:bg-black/30 rounded">O(N)</code>.</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'submissions' && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-light-text dark:text-dark-text">Your Submission History</h2>
                {activeProblemSubmissions.length === 0 ? (
                  <div className="text-center py-10 text-gray-500 dark:text-gray-400 text-sm">
                    No submissions found for this problem yet. Hit "Submit Code" on the editor to send one!
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activeProblemSubmissions.map((sub, idx) => (
                      <div
                        key={idx}
                        className={`p-4 rounded-2xl border transition-all ${
                          sub.status === 'Accepted'
                            ? 'bg-green-50/20 border-green-200 dark:bg-green-950/10 dark:border-green-900/30'
                            : 'bg-red-50/20 border-red-200 dark:bg-red-950/10 dark:border-red-900/30'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-2">
                            {sub.status === 'Accepted' ? (
                              <CheckCircle className="text-green-500 shrink-0" size={18} />
                            ) : (
                              <XCircle className="text-red-500 shrink-0" size={18} />
                            )}
                            <span className={`font-bold text-sm ${sub.status === 'Accepted' ? 'text-green-500' : 'text-red-500'}`}>
                              {sub.status}
                            </span>
                            <span className="text-[10px] uppercase font-bold text-gray-400 bg-gray-150 dark:bg-dark-bg px-2 py-0.5 rounded">
                              {sub.language}
                            </span>
                          </div>
                          <span className="text-[10px] text-gray-400">
                            {new Date(sub.timestamp).toLocaleDateString()} {new Date(sub.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        {sub.status === 'Accepted' && (
                          <div className="flex items-center gap-4 mt-3 text-xs text-gray-500 dark:text-gray-400 font-semibold border-t border-dashed border-gray-200 dark:border-gray-800 pt-2.5">
                            <span className="flex items-center gap-1"><Clock size={13} /> Runtime: {sub.runtime} ms</span>
                            <span className="flex items-center gap-1"><HardDrive size={13} /> Memory: {sub.memory} MB</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Resizable Divider */}
        <div
          onMouseDown={() => setIsDragging(true)}
          className={`w-1.5 cursor-col-resize self-stretch flex items-center justify-center rounded transition-colors ${
            isDragging ? 'bg-light-primary/40 dark:bg-dark-accent/40' : 'hover:bg-light-primary/20 dark:hover:bg-dark-accent/20'
          }`}
          title="Drag to resize panels"
        >
          <div className="w-[2px] h-8 bg-gray-300 dark:bg-dark-accent/30 rounded"></div>
        </div>

        {/* Right Side: Editor Area & Console Output */}
        <div
          className="flex flex-col gap-3 overflow-hidden relative"
          style={{ width: `${100 - leftWidth}%` }}
        >
          <div className="flex-1 overflow-hidden">
            <MonacoEditorWorkspace
              problem={activeProblem}
              language={language}
              setLanguage={setLanguage}
              code={code}
              setCode={setCode}
              theme={editorTheme}
              setTheme={setEditorTheme}
            />
          </div>

          {/* Console Output */}
          {consoleOpen && (
            <div className="h-64 bg-white dark:bg-dark-cardDark border border-gray-250 dark:border-dark-accent/25 rounded-2xl shadow-xl flex flex-col overflow-hidden shrink-0 transition-all duration-300">
              <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50 dark:bg-dark-cardDark border-b border-gray-250 dark:border-dark-accent/15 shrink-0">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                  <Terminal size={14} /> Execution Console
                </span>
                <button
                  onClick={() => setConsoleOpen(false)}
                  className="text-xs font-bold text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white"
                >
                  Close
                </button>
              </div>

              <div className="flex-1 p-4 overflow-y-auto font-mono text-xs space-y-3 select-text bg-gray-50/50 dark:bg-dark-bg/25">
                {consoleOutput?.status === 'Executing...' || consoleOutput?.status === 'Submitting...' ? (
                  <div className="flex items-center gap-3 text-light-primary dark:text-dark-accent">
                    <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
                    <div className="space-y-1">
                      <span className="font-bold">{consoleOutput.status}</span>
                      <p className="text-[10px] text-gray-400">{consoleOutput.details}</p>
                    </div>
                  </div>
                ) : consoleOutput?.status === 'Compile Error' ? (
                  <div className="text-red-500 space-y-2">
                    <span className="font-bold">❌ Compilation / Run Error:</span>
                    <pre className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 rounded-xl text-[11px] text-red-400 whitespace-pre-wrap">
                      {consoleOutput.compile_error}
                    </pre>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className={`font-black text-sm px-2.5 py-0.5 rounded ${
                        consoleOutput?.status === 'Accepted' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'
                      }`}>
                        {consoleOutput?.status}
                      </span>
                      {consoleOutput?.runtime !== undefined && (
                        <span className="text-gray-500 text-[10px] font-bold">
                          Runtime: {consoleOutput.runtime} ms | Memory: {consoleOutput.memory} MB
                        </span>
                      )}
                    </div>
                    {consoleOutput?.testCases && (
                      <div className="space-y-2">
                        {consoleOutput.testCases.map((tc, idx) => (
                          <div key={idx} className={`p-3 rounded-xl border ${
                            tc.passed ? 'bg-green-50/10 border-green-200/20' : 'bg-red-50/10 border-red-200/20'
                          }`}>
                            <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 mb-1.5">
                              <span>Test Case {idx + 1}</span>
                              <span className={tc.passed ? 'text-green-500' : 'text-red-500'}>
                                {tc.passed ? 'Passed' : 'Failed'}
                              </span>
                            </div>
                            <div className="space-y-1 font-mono text-[10px] text-gray-500 dark:text-gray-400">
                              <div>Input: <code className="bg-black/10 dark:bg-black/30 px-1 py-0.2 rounded text-gray-300">{tc.input.replace(/\n/g, ', ')}</code></div>
                              <div>Expected: <code className="text-green-400">{tc.expected}</code></div>
                              <div>Actual: <code className={tc.passed ? 'text-green-400' : 'text-red-400'}>{tc.actual}</code></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Bottom Bar */}
          <div className="py-1.5 px-3 bg-white dark:bg-dark-cardDark border border-gray-200 dark:border-dark-accent/20 rounded-xl shadow flex items-center justify-between shrink-0">
            <button
              onClick={() => setAiOpen(!aiOpen)}
              className="px-3 py-1.5 bg-purple-500/10 dark:bg-dark-accent/10 border border-purple-300/30 dark:border-dark-accent/20 text-purple-600 dark:text-dark-accent font-bold text-[10px] uppercase tracking-wider rounded-lg hover:opacity-90 flex items-center gap-1 transition-all"
            >
              <Bot size={13} /> Ask AI Mentor
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={handleRun}
                disabled={executing}
                className="px-3 py-1.5 border border-gray-300 dark:border-dark-accent/30 text-light-text dark:text-dark-text hover:bg-gray-150 dark:hover:bg-dark-cardMedium/50 font-bold text-[10px] uppercase tracking-wider rounded-lg flex items-center gap-1 transition-all disabled:opacity-40"
              >
                <Play size={10} /> Run Code
              </button>
              <button
                onClick={handleSubmit}
                disabled={executing}
                className="px-3 py-1.5 bg-light-primary text-white dark:bg-dark-accent dark:text-dark-bg font-bold text-[10px] uppercase tracking-wider rounded-lg shadow flex items-center gap-1 hover:opacity-90 transition-all disabled:opacity-40"
              >
                <Send size={10} /> Submit Code
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Groq AI sliding panel drawer */}
      <GroqAIDrawer
        isOpen={aiOpen}
        onClose={() => setAiOpen(false)}
        code={code}
        problem={activeProblem}
        language={language}
      />
    </div>
  );
}
