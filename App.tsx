import React, { useState, useEffect } from 'react';
import { Plus, RotateCcw, Target, CalendarCheck, ChevronDown, ChevronUp, Settings2, ListTodo, Star, Sparkles, Bot, Repeat, Play, Activity, Zap, Flame } from 'lucide-react';
import { DailyProgress, JumpSession, EncouragementData, UserProfile } from './types';
import { CircularProgress } from './components/CircularProgress';
import { RewardModal } from './components/RewardModal';
import { ManualEntryModal } from './components/ManualEntryModal';
import { FutureGoalsPanel } from './components/FutureGoalsPanel';
import { HistoryModal } from './components/HistoryModal';
import { AICoachModal } from './components/AICoachModal';
import { generateEncouragement } from './services/geminiService';

const DEFAULT_TARGET = 1000;
const STORAGE_KEY = 'jump_rope_pro_v1';
const HISTORY_KEY = 'jump_rope_history_v1';
const FUTURE_GOALS_KEY = 'jump_rope_future_goals_v1';
const USER_PROFILE_KEY = 'jump_rope_user_profile_v1';
const AUTO_APPLY_KEY = 'jump_rope_auto_apply_v1';

// Emotional Value Slogans (Post-Goal: Persistence/Encouragement)
const EMOTIONAL_SLOGANS = [
  "今天的你，比昨天更耀眼！✨",
  "汗水是脂肪的眼淚，你贏了！💧",
  "這份自律，是你給自己最棒的禮物。🎁",
  "不僅跳過了繩子，更跨越了懶惰。🔥",
  "享受心跳加速的感覺，那是活著的節奏。❤️",
  "堅持很酷，你更酷。😎",
  "你的堅持，終將美好。🌟"
];

// Trash Talk / Motivation Slogans (Pre-Goal)
const PRE_GOAL_SLOGANS = [
  "繩子還在地上，你在幹嘛？👀",
  "脂肪不會自己燃燒，快動起來！🔥",
  "今天不跳，明天變胖。🐷",
  "只有幾下？認真的嗎？🙄",
  "藉口不能燃燒卡路里。❌",
  "你的教練正在看著你發懶。😠",
  "動起來好嗎？繩子都長蜘蛛網了。🕸️",
  "想瘦就別廢話，跳就對了。💪",
  "隔壁阿嬤都跳得比你多。👵"
];

function App() {
  const [hasStarted, setHasStarted] = useState(false); // Splash screen state
  const [count, setCount] = useState(0);
  const [target, setTarget] = useState(DEFAULT_TARGET);
  const [history, setHistory] = useState<DailyProgress[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>({ 
    name: '', age: '', height: '', weight: '', goalWeight: '', theme: 'sakura' 
  });
  const [futureGoals, setFutureGoals] = useState<Record<string, number>>({});
  const [isAutoApply, setIsAutoApply] = useState(true);
  const [isFutureGoalsOpen, setIsFutureGoalsOpen] = useState(false);
  
  // Modals
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [isRewardModalOpen, setIsRewardModalOpen] = useState(false);
  const [rewardData, setRewardData] = useState<EncouragementData | null>(null);
  const [isRewardLoading, setIsRewardLoading] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isAICoachModalOpen, setIsAICoachModalOpen] = useState(false);

  // Load data from local storage
  useEffect(() => {
    const savedProfile = localStorage.getItem(USER_PROFILE_KEY);
    if (savedProfile) setUserProfile(JSON.parse(savedProfile));

    const savedFutureGoals = localStorage.getItem(FUTURE_GOALS_KEY);
    const parsedFutureGoals = savedFutureGoals ? JSON.parse(savedFutureGoals) : {};
    setFutureGoals(parsedFutureGoals);

    const savedAutoApply = localStorage.getItem(AUTO_APPLY_KEY);
    // Default to true if not set, otherwise parse boolean
    const parsedAutoApply = savedAutoApply === null ? true : JSON.parse(savedAutoApply);
    setIsAutoApply(parsedAutoApply);

    const savedData = localStorage.getItem(STORAGE_KEY);
    const savedHistory = localStorage.getItem(HISTORY_KEY);
    
    if (savedHistory) setHistory(JSON.parse(savedHistory));

    const todayStr = new Date().toISOString().split('T')[0];

    if (savedData) {
      const { date, count: savedCount, target: savedTarget } = JSON.parse(savedData);
      
      if (date !== todayStr) {
        // Archiving yesterday's data
        const oldEntry: DailyProgress = {
          date,
          target: savedTarget,
          sessions: [], // We simplify by not storing sessions in history for now
          isCompleted: savedCount >= savedTarget && savedTarget > 0
        };
        // Add pseudo-sessions for total count
        oldEntry.sessions = [{ id: 'daily-total', count: savedCount, timestamp: new Date(date).getTime() }];

        setHistory(prev => {
          // Keep last 30 days
          const updated = [oldEntry, ...prev].slice(30);
          localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
          return updated;
        });

        // Check if there is a future goal for today AND auto-apply is enabled
        let newTarget = DEFAULT_TARGET;
        
        if (parsedAutoApply) {
          const todaysGoal = parsedFutureGoals[todayStr];
          if (todaysGoal !== undefined) {
             newTarget = todaysGoal;
          }
        } else {
           // If auto-apply is off, we keep the previous target (or default)
           newTarget = savedTarget; 
        }

        setCount(0);
        setTarget(newTarget);
      } else {
        setCount(savedCount);
        setTarget(savedTarget);
      }
    } else {
      // First time load or no data
      let newTarget = DEFAULT_TARGET;
      if (parsedAutoApply) {
         const todaysGoal = parsedFutureGoals[todayStr];
         if (todaysGoal !== undefined) newTarget = todaysGoal;
      }
      setTarget(newTarget);
    }
  }, []);

  // Save data to local storage
  useEffect(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ date: todayStr, count, target }));
  }, [count, target]);

  // Update Theme Background
  useEffect(() => {
    const isDark = userProfile.theme === 'dark';
    if (isDark) {
      // Deep Gray Gradient for "Deep Gray Style"
      document.body.style.background = 'linear-gradient(135deg, #0f172a 0%, #334155 100%)';
    } else {
      // Sakura Pink Gradient
      document.body.style.background = 'linear-gradient(135deg, #fff1f2 0%, #fbcfe8 100%)';
    }
  }, [userProfile.theme]);

  const handleUpdateProfile = (newProfile: UserProfile) => {
    setUserProfile(newProfile);
    localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(newProfile));
  };

  const toggleAutoApply = () => {
    const newValue = !isAutoApply;
    setIsAutoApply(newValue);
    localStorage.setItem(AUTO_APPLY_KEY, JSON.stringify(newValue));
  };

  const handleBatchGoalUpdate = (updatedGoals: Record<string, number>) => {
    const newGoals = { ...futureGoals, ...updatedGoals };
    setFutureGoals(newGoals);
    localStorage.setItem(FUTURE_GOALS_KEY, JSON.stringify(newGoals));
    
    // Check if today was updated
    const todayStr = new Date().toISOString().split('T')[0];
    if (updatedGoals[todayStr] !== undefined) {
      setTarget(updatedGoals[todayStr]);
    }
  };

  const addJumps = async (amount: number) => {
    const newCount = count + amount;
    setCount(newCount);

    // Check for goal completion (only if not Rest Day i.e. target > 0)
    // We check if we crossed the threshold just now
    if (target > 0 && count < target && newCount >= target) {
      setIsRewardLoading(true);
      setIsRewardModalOpen(true);
      const data = await generateEncouragement(newCount); 
      setRewardData(data);
      setIsRewardLoading(false);
    }
  };

  const handleConfirmManual = (amount: number, sets: number) => {
    const total = amount * sets;
    addJumps(total);
  };

  const handleReset = () => {
    if (window.confirm("確定要將今日累積次數歸零嗎？此動作無法復原。")) {
      setCount(0);
      setIsManualModalOpen(false);
    }
  };

  const getFormattedDate = (dateString?: string) => {
    const date = dateString ? new Date(dateString) : new Date();
    return date.toLocaleDateString('zh-TW', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric', 
      weekday: 'long' 
    });
  };

  const isDark = userProfile.theme === 'dark';
  const isGoalReached = target > 0 && count >= target;
  const isRestDay = target === 0;
  const currentSessions: JumpSession[] = count > 0 ? [{ id: 'today', count: count, timestamp: Date.now() }] : [];

  // Determine Slogan
  const currentSlogan = isGoalReached 
    ? EMOTIONAL_SLOGANS[count % EMOTIONAL_SLOGANS.length]
    : PRE_GOAL_SLOGANS[count % PRE_GOAL_SLOGANS.length];

  // --- WELCOME SCREEN RENDER ---
  if (!hasStarted) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center relative overflow-hidden transition-colors duration-500`}>
        {/* Background Decor */}
        <div className={`absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-[100px] opacity-40 ${isDark ? 'bg-blue-500' : 'bg-pink-300'}`}></div>
        <div className={`absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full blur-[100px] opacity-40 ${isDark ? 'bg-yellow-500' : 'bg-rose-300'}`}></div>

        <div className="z-10 flex flex-col items-center animate-pop-in space-y-8 p-6 text-center">
           {/* Logo Icon */}
           <div className={`w-24 h-24 rounded-[2rem] flex items-center justify-center shadow-2xl mb-2 backdrop-blur-md border transform rotate-3 ${
             isDark 
               ? 'bg-slate-800/50 border-white/20 text-yellow-400' 
               : 'bg-white/60 border-white/50 text-rose-500'
           }`}>
              <Activity size={48} fill="currentColor" />
           </div>

           <div>
              <h1 className={`text-5xl font-black mb-2 tracking-tight ${
                isDark ? 'text-white' : 'text-slate-800'
              }`}>
                JumpRope Pro
              </h1>
              <p className={`text-lg font-bold tracking-wide ${
                isDark ? 'text-slate-400' : 'text-slate-500'
              }`}>
                準備好今天的挑戰了嗎？
              </p>
           </div>

           <div className="pt-8">
              <button 
                onClick={() => setHasStarted(true)}
                className="group relative"
              >
                 {/* Ripple Effect */}
                 <div className={`absolute inset-0 rounded-3xl animate-ping opacity-75 ${
                   isDark ? 'bg-yellow-500' : 'bg-rose-400'
                 }`}></div>
                 
                 {/* Main Button - Updated to Rectangle with Rounded Corners */}
                 <div className={`relative w-64 h-20 rounded-3xl flex items-center justify-center shadow-2xl transition-transform group-active:scale-95 ${
                    isDark 
                      ? 'bg-gradient-to-br from-yellow-400 to-yellow-600 border-4 border-yellow-200 text-slate-900' 
                      : 'bg-gradient-to-br from-rose-400 to-rose-600 border-4 border-rose-200 text-white'
                 }`}>
                    <span className="text-3xl font-black italic tracking-wider">Go!Go!</span>
                 </div>
              </button>
           </div>
           
           <p className={`text-xs font-bold mt-12 opacity-60 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
             v1.0.0 • AI Fitness Tracker
           </p>
        </div>
      </div>
    );
  }

  // --- MAIN APP RENDER ---
  return (
    <div className={`min-h-screen flex flex-col items-center px-6 py-8 transition-colors duration-500`}>
      
      {/* Header */}
      <header className="w-full max-w-md flex justify-between items-start mb-8 animate-pop-in">
        <div>
           <p className={`text-sm font-bold tracking-widest uppercase mb-1 ${isDark ? 'text-slate-400' : 'text-rose-400'}`}>
             {getFormattedDate()}
           </p>
           <h1 className={`text-3xl font-black ${isDark ? 'text-white' : 'text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-pink-600'}`}>
             JumpRope Pro
           </h1>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setIsHistoryModalOpen(true)}
            className={`p-3 rounded-2xl shadow-lg transition-transform active:scale-95 ${isDark ? 'bg-slate-800 text-yellow-400 shadow-slate-900' : 'bg-white text-yellow-400 shadow-rose-100'}`}
          >
            <Star size={24} fill="currentColor" />
          </button>
           <button 
            onClick={() => setIsAICoachModalOpen(true)}
            className={`p-3 rounded-2xl shadow-lg transition-transform active:scale-95 ${isDark ? 'bg-slate-800 text-violet-400 shadow-slate-900' : 'bg-white text-violet-500 shadow-rose-100'}`}
          >
            <Bot size={24} />
          </button>
        </div>
      </header>

      {/* Main Progress */}
      <div className="mb-10 animate-pop-in" style={{ animationDelay: '0.1s' }}>
        <CircularProgress 
          current={count} 
          target={target} 
          theme={userProfile.theme}
        />
      </div>

      {/* Dynamic Slogan Card (Both Pre-Goal and Post-Goal) */}
      {!isRestDay && (
        <div className="w-full max-w-md mb-8 animate-pop-in">
           <div className={`rounded-2xl p-5 shadow-lg border relative overflow-hidden flex items-center justify-between 
             ${isGoalReached 
               ? (isDark ? 'bg-gradient-to-br from-yellow-900/40 to-yellow-800/20 border-yellow-700/30' : 'bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-100')
               : (isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100')
             }
           `}>
              <div className="flex items-start gap-4 relative z-10 flex-1">
                 <div className={`p-3 rounded-full shrink-0 
                    ${isGoalReached 
                       ? (isDark ? 'bg-yellow-500 text-yellow-900' : 'bg-yellow-400 text-white')
                       : (isDark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-500')
                    }
                 `}>
                    {isGoalReached ? <Sparkles size={24} fill="currentColor" /> : <Flame size={24} />}
                 </div>
                 <div>
                    <h3 className={`font-black text-lg mb-1 
                      ${isGoalReached 
                        ? (isDark ? 'text-yellow-100' : 'text-yellow-700')
                        : (isDark ? 'text-slate-200' : 'text-slate-800')
                      }
                    `}>
                      {isGoalReached ? "今日達標！" : "加油好嗎？"}
                    </h3>
                    <p className={`text-sm font-bold leading-relaxed 
                       ${isGoalReached 
                         ? (isDark ? 'text-yellow-200/80' : 'text-yellow-600')
                         : (isDark ? 'text-slate-400' : 'text-slate-500')
                       }
                    `}>
                      {userProfile.name ? `${userProfile.name}，` : ''}
                      {currentSlogan}
                    </p>
                 </div>
              </div>

              {/* Right Side - Clapping Interaction (Only when Goal Reached) */}
              {isGoalReached && (
                <div className="relative z-20 ml-2 animate-clap cursor-default">
                   <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg border-2 ${
                      isDark 
                        ? 'bg-gradient-to-b from-yellow-300 to-yellow-500 border-yellow-100' 
                        : 'bg-white border-yellow-200'
                   }`}>
                      <span className="text-2xl filter drop-shadow-sm">👏</span>
                   </div>
                </div>
              )}

              {/* Decoration */}
              {isGoalReached && (
                 <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-yellow-400/20 rounded-full blur-2xl pointer-events-none"></div>
              )}
           </div>
        </div>
      )}

      {/* Controls */}
      <div className="w-full max-w-md space-y-5 animate-pop-in" style={{ animationDelay: '0.2s' }}>
        
        {/* Quick Add Buttons */}
        <div className="grid grid-cols-4 gap-3">
          {[100, 200, 300, 500].map((amount) => (
            <button
              key={amount}
              onClick={() => addJumps(amount)}
              className={`py-4 rounded-2xl font-black text-lg shadow-md transition-all active:scale-95 border-2 
                ${isDark 
                  ? 'border-white text-white shadow-[0_0_15px_rgba(255,255,255,0.1)] hover:bg-white/10' 
                  : 'bg-white text-rose-600 border-rose-100 hover:border-rose-300 shadow-rose-100'
                }`}
            >
              +{amount}
            </button>
          ))}
        </div>

        {/* Manual Entry Button */}
        <button
          onClick={() => setIsManualModalOpen(true)}
          className={`w-full py-4 rounded-2xl font-bold text-lg shadow-lg flex items-center justify-center space-x-2 transition-all active:scale-95 border-2
            ${isDark 
              ? 'bg-slate-800 border-white text-white shadow-slate-900 hover:bg-slate-700' 
              : 'bg-rose-600 border-rose-600 text-white shadow-rose-200 hover:bg-rose-500'
            }`}
        >
          <Repeat size={22} />
          <span>手動 / 批量輸入</span>
        </button>

        {/* Goal Setting Panel (Collapsible) */}
        <div className={`rounded-3xl border shadow-sm transition-all overflow-hidden ${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-white'}`}>
           <div 
             className={`p-5 flex items-center justify-between cursor-pointer hover:bg-black/5 transition-colors`}
             onClick={() => setIsFutureGoalsOpen(!isFutureGoalsOpen)}
           >
              <h3 className={`font-bold flex items-center ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                <Target size={18} className={`mr-2 ${isDark ? 'text-yellow-400' : 'text-rose-500'}`} />
                未來計畫
              </h3>
              
              <div className="flex items-center space-x-3">
                <button 
                  onClick={(e) => { e.stopPropagation(); toggleAutoApply(); }}
                  className={`text-xs font-bold px-3 py-1.5 rounded-full transition-all flex items-center ${
                    isAutoApply 
                      ? (isDark ? 'bg-yellow-500 text-slate-900' : 'bg-rose-500 text-white')
                      : (isDark ? 'bg-slate-700 text-slate-500' : 'bg-slate-100 text-slate-400')
                  }`}
                >
                   {isAutoApply ? '已啟用' : '已停用'}
                </button>
                <ChevronDown size={20} className={`transition-transform duration-300 ${isFutureGoalsOpen ? 'rotate-180' : ''} ${isDark ? 'text-slate-400' : 'text-slate-400'}`} />
              </div>
           </div>
           
           {isFutureGoalsOpen && (
             <div className="px-5 pb-5 border-t border-slate-100/10">
                <FutureGoalsPanel 
                  futureGoals={futureGoals} 
                  onSave={handleBatchGoalUpdate}
                  isAutoApply={isAutoApply}
                  isDark={isDark}
                />
             </div>
           )}
        </div>

      </div>

      {/* Modals */}
      <RewardModal 
        isOpen={isRewardModalOpen} 
        onClose={() => setIsRewardModalOpen(false)} 
        data={rewardData}
        isLoading={isRewardLoading}
      />

      <ManualEntryModal 
        isOpen={isManualModalOpen} 
        onClose={() => setIsManualModalOpen(false)}
        onConfirm={handleConfirmManual}
        onReset={handleReset}
      />

      <HistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        sessions={currentSessions}
        history={history}
        getFormattedDate={getFormattedDate}
        userProfile={userProfile}
        onUpdateProfile={handleUpdateProfile}
        currentTarget={target}
      />

      <AICoachModal 
        isOpen={isAICoachModalOpen}
        onClose={() => setIsAICoachModalOpen(false)}
        userProfile={userProfile}
      />
    </div>
  );
}

export default App;