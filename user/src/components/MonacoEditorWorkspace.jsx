import React, { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import { Eye, EyeOff, Settings } from 'lucide-react';

export default function MonacoEditorWorkspace({
  problem,
  language,
  setLanguage,
  code,
  setCode,
  theme,
  setTheme
}) {
  const [showDriver, setShowDriver] = useState(false);
  const [fontSize, setFontSize] = useState(14);

  // Sync editor code with the template when language changes
  useEffect(() => {
    if (problem && problem.driverTemplates) {
      const template = problem.driverTemplates[language] || '';
      setCode(template);
    }
  }, [language, problem]);

  // Generate driver wrappers to show when the eye is clicked
  const getDriverCodeOverlay = () => {
    if (language === 'javascript') {
      return `// === PLATFORM RUNNER CONTEXT (READ-ONLY DRIVER WRAPPER) ===
const fs = require('fs');
const process = require('process');

// --- User Code Start ---
${code || '// [Your implementation goes here]'}
// --- User Code End ---

// Test suite executing inputs...
const input = fs.readFileSync('/dev/stdin', 'utf-8');
const lines = input.split('\\n');
const nums = JSON.parse(lines[0]);
const target = parseInt(lines[1]);
console.log(JSON.stringify(${problem?.title ? problem.title.charAt(0).toLowerCase() + problem.title.slice(1).replace(/\s/g, '') : 'solve'}(nums, target)));
`;
    } else if (language === 'python') {
      return `# === PLATFORM RUNNER CONTEXT (READ-ONLY DRIVER WRAPPER) ===
import sys
import json
from typing import List

# --- User Code Start ---
${code || '# [Your implementation goes here]'}
# --- User Code End ---

if __name__ == '__main__':
    lines = sys.stdin.read().splitlines()
    nums = json.loads(lines[0])
    target = int(lines[1])
    sol = Solution()
    print(json.dumps(sol.twoSum(nums, target)))
`;
    } else {
      return `// === PLATFORM RUNNER CONTEXT (READ-ONLY DRIVER WRAPPER) ===
#include <iostream>
#include <vector>
#include <string>

// --- User Code Start ---
${code || '// [Your implementation goes here]'}
// --- User Code End ---

// Standard system wrapper executing code...
`;
    }
  };

  const handleEditorChange = (value) => {
    if (!showDriver) {
      setCode(value);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-dark-bg border border-gray-200 dark:border-dark-accent/20 rounded-2xl overflow-hidden shadow-2xl">
      {/* Editor Header Bar */}
      <div className="flex items-center justify-between px-4 py-1.5 bg-gray-50 dark:bg-dark-cardDark border-b border-gray-200 dark:border-dark-accent/20">
        <div className="flex items-center gap-2">
          {/* Language Selector */}
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="px-2 py-0.5 text-xs bg-white dark:bg-dark-bg border border-gray-300 dark:border-dark-accent/30 rounded-lg text-light-text dark:text-dark-text outline-none focus:border-light-primary dark:focus:border-dark-accent"
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="cpp">C++</option>
            <option value="java">Java</option>
          </select>

          {/* Font Size Selector */}
          <select
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value))}
            className="px-2 py-0.5 text-xs bg-white dark:bg-dark-bg border border-gray-300 dark:border-dark-accent/30 rounded-lg text-light-text dark:text-dark-text outline-none focus:border-light-primary dark:focus:border-dark-accent"
            title="Font Size"
          >
            {[12, 13, 14, 15, 16, 18, 20].map(sz => (
              <option key={sz} value={sz}>{sz}px</option>
            ))}
          </select>

          {/* Eye Button to toggle boilerplate wrapper */}
          <button
            onClick={() => setShowDriver(!showDriver)}
            title={showDriver ? "Hide Driver Wrapper Code (Make Editable)" : "Show Driver Wrapper Code (Preview Full Run Context)"}
            className={`p-1 rounded-lg border transition-all duration-200 ${
              showDriver
                ? 'bg-light-primary/20 border-light-primary text-light-primary dark:bg-dark-accent/25 dark:border-dark-accent dark:text-dark-accent'
                : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-100 dark:bg-dark-bg dark:border-dark-accent/30 dark:text-gray-400 dark:hover:bg-dark-cardMedium/50'
            }`}
          >
            {showDriver ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        </div>

        {/* Editor Theme Switcher */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-semibold text-gray-400">Theme:</span>
          <button
            onClick={() => setTheme(theme === 'vs-dark' ? 'light' : 'vs-dark')}
            className="px-2 py-0.5 text-[10px] font-medium rounded-lg border border-gray-300 dark:border-dark-accent/30 bg-white dark:bg-dark-bg text-light-text dark:text-dark-text hover:bg-gray-100 dark:hover:bg-dark-cardMedium/50"
          >
            {theme === 'vs-dark' ? 'Light' : 'Dark'}
          </button>
        </div>
      </div>

      {/* Editor Body Area */}
      <div className="flex-1 flex relative">
        {/* Monaco Editor Container */}
        <div className="h-full w-full">
          <Editor
            height="100%"
            language={language === 'cpp' ? 'cpp' : language === 'javascript' ? 'javascript' : language}
            theme={theme}
            value={showDriver ? getDriverCodeOverlay() : code}
            onChange={handleEditorChange}
            options={{
              fontSize: fontSize,
              readOnly: showDriver,
              minimap: { enabled: false },
              automaticLayout: true,
              fontFamily: "Menlo, Monaco, 'Courier New', Courier, monospace",
              fontWeight: "600",
              cursorBlinking: 'smooth',
              cursorSmoothCaretAnimation: 'on',
              lineNumbersMinChars: 3,
              padding: { top: 6 }
            }}
          />
        </div>
      </div>
    </div>
  );
}
