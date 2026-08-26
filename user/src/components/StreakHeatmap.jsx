import React from 'react';

export default function StreakHeatmap({ streakDates = [], activeDays = 0 }) {
  // Generate dates for the last 365 days
  const today = new Date();
  const days = [];
  
  // Go back 365 days
  for (let i = 364; i >= 0; i--) {
    const d = new Date();
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const isActive = streakDates.includes(dateStr);
    days.push({
      dateStr,
      dayOfWeek: d.getDay(),
      isActive
    });
  }

  // Group days by week (Sunday to Saturday)
  const weeks = [];
  let currentWeek = [];
  
  // Pre-fill first week days to align grid
  const firstDayOfWeek = days[0].dayOfWeek;
  for (let i = 0; i < firstDayOfWeek; i++) {
    currentWeek.push(null);
  }

  days.forEach((day) => {
    currentWeek.push(day);
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  });

  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push(null);
    }
    weeks.push(currentWeek);
  }

  // Simple day labels
  const dayLabels = ['Sun', '', 'Tue', '', 'Thu', '', 'Sat'];
  const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // Get current active streak
  const sortedDates = [...streakDates].sort((a, b) => new Date(b) - new Date(a));
  let currentStreakCount = 0;
  if (sortedDates.length > 0) {
    const todayStr = today.toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    if (sortedDates[0] === todayStr || sortedDates[0] === yesterdayStr) {
      // Walk backwards to count streak
      let checkDate = new Date(sortedDates[0]);
      while (true) {
        const checkStr = checkDate.toISOString().split('T')[0];
        if (streakDates.includes(checkStr)) {
          currentStreakCount++;
          checkDate.setDate(checkDate.getDate() - 1);
        } else {
          break;
        }
      }
    }
  }

  return (
    <div className="p-5 rounded-2xl glass-panel text-light-text dark:text-dark-text shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div>
          <h3 className="text-lg font-semibold tracking-tight">Consistency Heatmap</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">Your daily login and compilation activity</p>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-center">
            <span className="block text-2xl font-bold text-light-primary dark:text-dark-accent">
              🔥 {currentStreakCount}
            </span>
            <span className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider">Current Streak</span>
          </div>
          <div className="text-center border-l border-gray-200 dark:border-dark-accent/20 pl-6">
            <span className="block text-2xl font-bold text-light-primary dark:text-dark-accent">
              📆 {activeDays}
            </span>
            <span className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider">Active Days</span>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto select-none py-2">
        <div className="flex gap-2 min-w-[700px]">
          {/* Weekday labels */}
          <div className="grid grid-rows-7 text-[9px] text-gray-400 font-medium justify-between pr-2 py-1 h-[90px]">
            {dayLabels.map((lbl, idx) => (
              <span key={idx} className="h-[10px] flex items-center">{lbl}</span>
            ))}
          </div>

          {/* Grid columns */}
          <div className="flex gap-[3px]">
            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="grid grid-rows-7 gap-[3px]">
                {week.map((day, dIdx) => {
                  if (!day) {
                    return <div key={dIdx} className="w-[10px] h-[10px] bg-transparent" />;
                  }
                  return (
                    <div
                      key={dIdx}
                      title={`${day.dateStr}: ${day.isActive ? 'Active' : 'No Activity'}`}
                      className={`w-[10px] h-[10px] rounded-[1px] transition-colors duration-200 ${
                        day.isActive
                          ? 'bg-light-primary dark:bg-dark-accent'
                          : 'bg-gray-100 dark:bg-dark-cardDark/50 border border-gray-200 dark:border-dark-accent/10'
                      }`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center text-[10px] text-gray-400 dark:text-gray-500 mt-2">
        <div>Less</div>
        <div className="flex gap-1 items-center">
          <div className="w-[10px] h-[10px] rounded-[1px] bg-gray-100 dark:bg-dark-cardDark/50 border border-gray-200 dark:border-dark-accent/10" />
          <div className="w-[10px] h-[10px] rounded-[1px] bg-light-primary/30 dark:bg-dark-accent/30" />
          <div className="w-[10px] h-[10px] rounded-[1px] bg-light-primary/70 dark:bg-dark-accent/70" />
          <div className="w-[10px] h-[10px] rounded-[1px] bg-light-primary dark:bg-dark-accent" />
          <span className="ml-1">More</span>
        </div>
      </div>
    </div>
  );
}
