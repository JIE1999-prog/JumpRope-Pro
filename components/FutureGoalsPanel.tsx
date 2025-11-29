import React, { useState, useEffect } from 'react';
import { Coffee, Edit3, CheckCircle2, Save } from 'lucide-react';

interface FutureGoalsPanelProps {
  futureGoals: Record<string, number>;
  onSave: (updatedGoals: Record<string, number>) => void;
  isAutoApply?: boolean;
  isDark?: boolean;
}

export const FutureGoalsPanel: React.FC<FutureGoalsPanelProps> = ({ 
  futureGoals, 
  onSave, 
  isAutoApply = true,
  isDark = false
}) => {
  // Generate next 7 days
  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i + 1); // Start from tomorrow
    return d;
  });

  const [localGoals, setLocalGoals] = useState<Record<string, number>>(futureGoals);
  const [isSaved, setIsSaved] = useState(true);
  const [justSaved, setJustSaved] = useState(false);

  // Sync with prop when opened freshly or updated externally
  useEffect(() => {
    setLocalGoals(futureGoals);
  }, [futureGoals]);

  const handleLocalUpdate = (dateKey: string, val: number) => {
    setLocalGoals(prev => ({
      ...prev,
      [dateKey]: val
    }));
    setIsSaved(false);
    setJustSaved(false);
  };

  const handleConfirmSave = () => {
    onSave(localGoals);
    setIsSaved(true);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  };

  const getDayName = (date: Date) => {
    return date.toLocaleDateString('zh-TW', { weekday: 'short' });
  };

  const getDateString = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  // Helper to determine select value
  const getSelectValue = (target: number | undefined) => {
    if (target === 0) return '0';
    if (target === 500) return '500';
    if (target === 1000) return '1000';
    if (target === 2000) return '2000';
    if (target === undefined) return '1000'; // Default to 1000 visual
    return 'custom';
  };

  return (
    <div className={`space-y-4 transition-opacity ${!isAutoApply ? 'opacity-50 pointer-events-none grayscale' : ''}`}>
      <div className={`rounded-xl p-3 text-xs mb-2 border flex items-start ${isDark ? 'bg-blue-900/20 border-blue-800 text-blue-200' : 'bg-blue-50/50 border-blue-100 text-blue-600'}`}>
         <Edit3 size={14} className="mr-2 mt-0.5 flex-shrink-0" />
         在此設定未來的目標，按下確認鍵後生效。
      </div>

      <div className="max-h-64 overflow-y-auto pr-2 scrollbar-hide space-y-3">
        {dates.map((date) => {
          const dateKey = getDateString(date);
          // Use localGoals for display
          const savedTarget = localGoals[dateKey];
          const selectValue = getSelectValue(savedTarget);
          const isCustom = selectValue === 'custom';
          
          return (
            <div key={dateKey} className={`flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl border gap-3 sm:gap-0 ${isDark ? 'bg-slate-700/50 border-slate-600' : 'bg-slate-50 border-slate-100'}`}>
              <div className="flex items-center space-x-3">
                 <div className={`flex flex-col items-center border rounded-lg p-1.5 min-w-[3.5rem] ${isDark ? 'bg-slate-800 border-slate-600' : 'bg-white border-slate-200'}`}>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">{getDayName(date)}</span>
                    <span className={`text-sm font-black ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                      {date.getDate()}
                    </span>
                 </div>
                 {savedTarget === 0 && (
                   <span className="text-xs font-bold text-slate-400 bg-slate-200/20 px-2 py-1 rounded-full flex items-center">
                     <Coffee size={12} className="mr-1" /> 休息日
                   </span>
                 )}
              </div>
              
              <div className="flex items-center space-x-2 flex-1 justify-end">
                <div className="relative">
                  <select 
                    className={`appearance-none bg-transparent border rounded-xl pl-3 pr-8 py-2 text-sm font-bold outline-none transition-all ${
                        isDark 
                        ? 'bg-slate-800 border-slate-600 text-slate-200 focus:border-yellow-400' 
                        : (savedTarget === 0 ? 'border-slate-300 text-slate-500 bg-white' : 'border-rose-200 text-rose-600 bg-white focus:border-rose-400')
                    }`}
                    value={selectValue}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === 'custom') {
                        handleLocalUpdate(dateKey, 1000);
                      } else {
                        handleLocalUpdate(dateKey, parseInt(val));
                      }
                    }}
                  >
                    <option value="0">😴 休息日</option>
                    <option value="500">🌱 輕量 (500)</option>
                    <option value="1000">🏃 標準 (1000)</option>
                    <option value="2000">🔥 挑戰 (2000)</option>
                    <option value="custom">✏️ 自訂...</option>
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>

                {isCustom && (
                  <div className="flex items-center space-x-1 animate-pop-in">
                    <input 
                      type="number"
                      min="1"
                      step="50"
                      value={savedTarget || ''}
                      onChange={(e) => handleLocalUpdate(dateKey, parseInt(e.target.value) || 0)}
                      className={`w-20 border rounded-xl px-2 py-2 text-center font-bold outline-none text-sm ${
                          isDark 
                          ? 'bg-slate-800 border-slate-600 text-white focus:border-yellow-400' 
                          : 'bg-white border-rose-200 text-slate-700 focus:border-rose-400'
                      }`}
                    />
                    <span className="text-xs text-slate-400 font-bold whitespace-nowrap">下</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Confirm Button */}
      <div className="pt-2">
         <button 
           onClick={handleConfirmSave}
           disabled={isSaved}
           className={`w-full py-3 rounded-2xl font-bold flex items-center justify-center transition-all ${
             isSaved 
               ? (justSaved 
                   ? 'bg-green-500 text-white' 
                   : (isDark ? 'bg-slate-700 text-slate-400 cursor-default' : 'bg-slate-100 text-slate-400 cursor-default'))
               : (isDark 
                   ? 'bg-yellow-500 text-slate-900 hover:bg-yellow-400 shadow-lg shadow-yellow-900/20 active:scale-95' 
                   : 'bg-rose-600 text-white hover:bg-rose-500 shadow-lg shadow-rose-200 active:scale-95')
           }`}
         >
            {justSaved ? (
                <>
                  <CheckCircle2 size={18} className="mr-2" /> 已儲存設定
                </>
            ) : isSaved ? (
                <>
                  <Save size={18} className="mr-2" /> 設定已同步
                </>
            ) : (
                <>
                  <Save size={18} className="mr-2" /> 確認並儲存計畫
                </>
            )}
         </button>
      </div>
    </div>
  );
};