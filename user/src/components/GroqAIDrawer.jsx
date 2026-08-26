import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Key, Sparkles, MessageSquareCode, Settings } from 'lucide-react';
import axios from 'axios';

export default function GroqAIDrawer({ isOpen, onClose, code, problem, language }) {
  const [position, setPosition] = useState({ x: 20, y: 80 });
  const [isDraggingWindow, setIsDraggingWindow] = useState(false);
  const rel = useRef(null);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hello! I am your Groq-powered AI Coding Mentor. Paste your code, ask a question, or let me know what error you're getting, and I'll provide concise, guided hints. (I won't give away full solutions!)"
    }
  ]);
  const [inputMsg, setInputMsg] = useState('');
  const [apiKey, setApiKey] = useState(localStorage.getItem('groq_api_key') || '');
  const [showSettings, setShowSettings] = useState(false);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleMouseDown = (e) => {
    if (e.target.closest('button') || e.target.closest('input')) return;
    setIsDraggingWindow(true);
    rel.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y
    };
    e.preventDefault();
  };

  useEffect(() => {
    if (!isDraggingWindow) return;
    const handleMouseMove = (e) => {
      // Keep inside boundaries roughly
      const newX = Math.max(10, Math.min(window.innerWidth - 430, e.clientX - rel.current.x));
      const newY = Math.max(10, Math.min(window.innerHeight - 350, e.clientY - rel.current.y));
      setPosition({ x: newX, y: newY });
    };
    const handleMouseUp = () => {
      setIsDraggingWindow(false);
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDraggingWindow]);

  const handleSaveKey = (e) => {
    e.preventDefault();
    localStorage.setItem('groq_api_key', apiKey);
    setShowSettings(false);
    setMessages(prev => [...prev, { role: 'system', content: 'Groq API Key updated successfully.' }]);
  };

  const getSimulatedAiResponse = (userQuestion, activeCode) => {
    const lowerCode = (activeCode || '').toLowerCase();
    const lowerQuestion = userQuestion.toLowerCase();
    let answer = "I've analyzed your progress on this problem. Here are some hints to guide you:\n\n";

    if (problem?.title === "Two Sum") {
      if (lowerCode.includes('twosum')) {
        if (!lowerCode.includes('map') && !lowerCode.includes('hash')) {
          answer += "💡 **Optimization:** You are using a nested loop (O(n²)). Try using a HashMap/Object to store the numbers you have seen so far and their indices. This will reduce complexity to O(n)!\n\n";
        }
        if (!lowerCode.includes('return')) {
          answer += "⚠️ **Logic Error:** Your code doesn't seem to return anything. Make sure to return an array of indices `[index1, index2]`.\n\n";
        } else {
          answer += "💡 **Quick Tip:** Remember that the complement is calculated as `target - nums[i]`. Check if this complement exists in your lookup table.\n\n";
        }
      } else {
        answer += "💡 **Hint:** Define the `twoSum(nums, target)` function and ensure it accepts an array and a target integer.\n\n";
      }
    } else if (problem?.title === "Reverse Integer") {
      if (!lowerCode.includes('math.abs') && !lowerCode.includes('abs(')) {
        answer += "⚠️ **Edge Case:** Be careful with negative integers. Reversing `-123` should yield `-321`. Consider saving the sign first.\n\n";
      }
      if (!lowerCode.includes('2147483647') && !lowerCode.includes('pow(2')) {
        answer += "💡 **Constraint:** Don't forget that if the reversed integer overflows a 32-bit signed range `[-2^31, 2^31 - 1]`, you must return `0`.\n\n";
      }
    } else {
      answer += "💡 **Hint:** Break the problem down into sub-problems. Identify the base cases (e.g., empty arrays, null pointers) and handle them first.\n\n";
    }

    if (lowerQuestion.includes('error') || lowerQuestion.includes('bug')) {
      answer += "🔍 **Debugging:** Double-check your loop boundaries. Ensure your indexes are 0-indexed and stay within array limits.";
    } else {
      answer += "🔍 **Approach:** Walk through your algorithm manually with a small test case (like `[2, 7]` for target `9`) to verify the pointers.";
    }
    return answer;
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;

    const userText = inputMsg;
    setMessages(prev => [...prev, { role: 'user', content: userText }]);
    setInputMsg('');
    setLoading(true);

    const systemPrompt = `You are a strict LeetCode teaching assistant.
The student is working on the coding problem "${problem?.title || 'Unknown'}" with difficulty "${problem?.difficulty || 'Unknown'}".
The current programming language is "${language}".
The student's current code is:
\`\`\`${language}
${code}
\`\`\`

YOUR RULES:
1. Provide ONLY strategic hints, dry-runs, time/space complexity analyses, or point out compiler errors in their code.
2. NEVER output complete code blocks, complete functions, or copy-pasteable blocks that solve the problem.
3. Keep your explanation concise (less than 200 words).
4. Be encouraging but firm in promoting self-problem-solving.`;

    if (apiKey) {
      try {
        const response = await axios.post(
          'https://api.groq.com/openai/v1/chat/completions',
          {
            model: 'llama3-8b-8192',
            messages: [
              { role: 'system', content: systemPrompt },
              ...messages
                .filter(m => m.role !== 'system')
                .map(m => ({ role: m.role, content: m.content })),
              { role: 'user', content: userText }
            ],
            temperature: 0.2
          },
          {
            headers: {
              'Authorization': `Bearer ${apiKey}`,
              'Content-Type': 'application/json'
            }
          }
        );
        const reply = response.data.choices[0].message.content;
        setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
      } catch (err) {
        console.error(err);
        setMessages(prev => [
          ...prev,
          { 
            role: 'assistant', 
            content: `⚠️ Groq API connection failed: ${err.response?.data?.error?.message || err.message}. Falling back to local offline mentor.` 
          },
          { 
            role: 'assistant', 
            content: getSimulatedAiResponse(userText, code) 
          }
        ]);
      }
    } else {
      await new Promise(resolve => setTimeout(resolve, 800));
      const mockReply = getSimulatedAiResponse(userText, code);
      setMessages(prev => [...prev, { role: 'assistant', content: mockReply }]);
    }
    setLoading(false);
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed w-[420px] h-[50vh] bg-white dark:bg-dark-bg border border-gray-200 dark:border-dark-accent/30 shadow-2xl flex flex-col z-50 rounded-2xl overflow-hidden"
      style={{ left: `${position.x}px`, top: `${position.y}px` }}
    >
      {/* Window Header */}
      <div 
        onMouseDown={handleMouseDown}
        className="p-3 bg-gray-50 dark:bg-dark-cardDark border-b border-gray-200 dark:border-dark-accent/20 flex items-center justify-between cursor-grab active:cursor-grabbing select-none"
      >
        <div className="flex items-center gap-2 text-light-primary dark:text-dark-accent pointer-events-none">
          <Sparkles size={16} className="animate-pulse" />
          <h3 className="font-semibold text-xs text-light-text dark:text-dark-text">AI Coding Mentor</h3>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-1 rounded-lg hover:bg-gray-200 dark:hover:bg-dark-cardMedium/50 text-gray-500 dark:text-gray-400"
            title="Configure Groq Key"
          >
            <Settings size={14} />
          </button>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-gray-200 dark:hover:bg-dark-cardMedium/50 text-gray-500 dark:text-gray-400"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Groq Config Form Overlay */}
      {showSettings && (
        <div className="p-3 bg-blue-50 dark:bg-dark-cardMedium/40 border-b border-gray-200 dark:border-dark-accent/20">
          <form onSubmit={handleSaveKey} className="flex flex-col gap-1.5">
            <label className="text-[10px] font-semibold text-gray-600 dark:text-gray-300 flex items-center gap-1">
              <Key size={10} /> Groq API Key:
            </label>
            <div className="flex gap-2">
              <input
                type="password"
                placeholder="gsk_..."
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="flex-1 px-2.5 py-1 text-xs bg-white dark:bg-dark-bg border border-gray-300 dark:border-dark-accent/30 rounded-lg text-light-text dark:text-dark-text outline-none"
              />
              <button
                type="submit"
                className="px-2.5 py-1 text-xs bg-light-primary text-white dark:bg-dark-accent dark:text-dark-bg font-semibold rounded-lg hover:opacity-90 transition-opacity"
              >
                Save
              </button>
            </div>
            <p className="text-[9px] text-gray-500 dark:text-gray-400">
              Leave blank to use the local smart compiler-simulation fallback. Keys are saved in local storage.
            </p>
          </form>
        </div>
      )}

      {/* Chat Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 p-3 overflow-y-auto space-y-3 bg-gray-50/50 dark:bg-dark-bg/30"
      >
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${
              msg.role === 'user' ? 'justify-end' : msg.role === 'system' ? 'justify-center' : 'justify-start'
            }`}
          >
            {msg.role === 'system' ? (
              <span className="text-[9px] text-gray-500 dark:text-gray-400 bg-gray-200 dark:bg-dark-cardMedium/30 px-1.5 py-0.5 rounded">
                {msg.content}
              </span>
            ) : (
              <div
                className={`max-w-[85%] p-2.5 rounded-xl text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-light-primary text-white rounded-br-none shadow-md'
                    : 'bg-white dark:bg-dark-cardDark text-light-text dark:text-dark-text border border-gray-200 dark:border-dark-accent/10 rounded-bl-none shadow-sm'
                }`}
              >
                {msg.role === 'assistant' && (
                  <div className="flex items-center gap-1 mb-1 text-[9px] uppercase font-bold text-light-primary dark:text-dark-accent">
                    <MessageSquareCode size={9} /> mentor
                  </div>
                )}
                <div className="whitespace-pre-wrap">{msg.content}</div>
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-white dark:bg-dark-cardDark text-light-text dark:text-dark-text border border-gray-200 dark:border-dark-accent/10 p-2.5 rounded-xl rounded-bl-none shadow-sm flex items-center gap-1.5">
              <div className="flex space-x-1">
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
              <span className="text-[10px] text-gray-400">Groq is thinking...</span>
            </div>
          </div>
        )}
      </div>

      {/* Message Input Footer */}
      <form onSubmit={handleSendMessage} className="p-2 bg-white dark:bg-dark-bg border-t border-gray-200 dark:border-dark-accent/25 flex gap-1.5 shrink-0">
        <input
          type="text"
          placeholder="Ask for hints or paste errors..."
          value={inputMsg}
          onChange={(e) => setInputMsg(e.target.value)}
          className="flex-1 px-3 py-1.5 text-xs bg-gray-50 dark:bg-dark-cardDark border border-gray-300 dark:border-dark-accent/30 rounded-lg text-light-text dark:text-dark-text outline-none focus:border-light-primary dark:focus:border-dark-accent"
        />
        <button
          type="submit"
          disabled={loading || !inputMsg.trim()}
          className="p-2 bg-light-primary text-white dark:bg-dark-accent dark:text-dark-bg rounded-lg hover:opacity-90 transition-opacity disabled:opacity-40"
        >
          <Send size={12} />
        </button>
      </form>
    </div>
  );
}
