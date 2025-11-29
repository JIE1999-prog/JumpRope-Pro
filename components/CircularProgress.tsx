import React from 'react';
import { Coffee, Crown } from 'lucide-react';
import { AppTheme } from '../types';

interface CircularProgressProps {
  current: number;
  target: number;
  size?: number;
  strokeWidth?: number;
  theme?: AppTheme;
}

export const CircularProgress: React.FC<CircularProgressProps> = ({ 
  current, 
  target, 
  size = 280, 
  strokeWidth = 24,
  theme = 'sakura'
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  
  const isRestDay = target === 0;
  const isDark = theme === 'dark';

  // Calculate percentage, max at 100%
  const percentage = isRestDay ? 0 : Math.min(100, Math.max(0, (current / target) * 100));
  const offset = circumference - (percentage / 100) * circumference;

  const isCompleted = !isRestDay && percentage >= 100;

  // Determine which gradient ID to use based on theme and completion
  let strokeUrl = "url(#roseGradient)";
  if (isDark) {
    // Dark mode
    if (isCompleted) {
      // User requested "standard gradient yellow" for completed state in dark mode
      // This is brighter and less "bronze" than the metallic one
      strokeUrl = "url(#standardGoldGradient)";
    } else {
      // Metallic feel for progress (unfinished)
      strokeUrl = "url(#goldGradient)";
    }
  } else if (isCompleted) {
    strokeUrl = "url(#completedGradient)";
  }

  // Text gradient class
  const textGradientClass = isDark 
    ? "from-yellow-200 via-yellow-400 to-yellow-600 drop-shadow-md brightness-110" // Metallic Gold Text
    : "from-rose-400 to-rose-600"; // Rose Text

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      {/* Background Circle */}
      <svg width={size} height={size} className={`transform -rotate-90 drop-shadow-xl ${isDark ? 'filter drop-shadow-[0_0_15px_rgba(234,179,8,0.3)]' : ''}`}>
        <defs>
          <linearGradient id="completedGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fb7185" /> {/* Rose 400 */}
            <stop offset="100%" stopColor="#e11d48" /> {/* Rose 600 */}
          </linearGradient>
          <linearGradient id="roseGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fb7185" /> {/* Rose 400 */}
            <stop offset="100%" stopColor="#e11d48" /> {/* Rose 600 */}
          </linearGradient>
          {/* Metallic Gold Gradient for Dark Mode (Unfinished/Progress & Track) */}
          <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" /> {/* Yellow 200 - Shine */}
            <stop offset="30%" stopColor="#facc15" /> {/* Yellow 400 - Gold */}
            <stop offset="70%" stopColor="#ca8a04" /> {/* Yellow 600 - Dark Gold */}
            <stop offset="100%" stopColor="#854d0e" /> {/* Yellow 800 - Bronze */}
          </linearGradient>
          {/* Standard Gold Gradient for Dark Mode (Completed) - Brighter, "Standard" */}
          <linearGradient id="standardGoldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
             <stop offset="0%" stopColor="#fef08a" /> {/* Yellow 200 */}
             <stop offset="100%" stopColor="#eab308" /> {/* Yellow 500 */}
          </linearGradient>
        </defs>

        {/* Track Circle (Background) */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={isDark ? "url(#goldGradient)" : "rgba(255, 255, 255, 0.6)"}
          strokeWidth={strokeWidth}
          fill="transparent"
          opacity={isDark ? 0.3 : 1}
        />
        {/* Progress Circle (Foreground) */}
        {!isRestDay && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={strokeUrl} 
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        )}
        
        {/* Rest Day Ring */}
        {isRestDay && (
           <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={isDark ? "#334155" : "#e2e8f0"} 
            strokeWidth={4}
            fill="transparent"
            strokeDasharray="8 8"
          />
        )}
      </svg>
      
      {/* Center Text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {isRestDay ? (
          <>
             <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-2 shadow-sm">
                <Coffee size={32} className="text-slate-400" />
             </div>
             <span className={`text-3xl font-black tracking-tight mb-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
               休息日
             </span>
             <span className="text-sm text-slate-400 font-bold tracking-wider">
               好好放鬆一下吧
             </span>
          </>
        ) : (
          <>
            <span className={`text-sm font-bold tracking-widest uppercase mb-1 ${isDark ? 'text-yellow-200/80' : 'text-rose-400'}`}>
              今日累積
            </span>
            <span 
              className={`text-6xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-br ${textGradientClass}`} 
            >
              {current}
            </span>
            
            {isCompleted ? (
              <div className={`flex items-center space-x-2 mt-3 px-4 py-1.5 rounded-full border shadow-md animate-float ${
                isDark 
                  ? 'bg-gradient-to-r from-yellow-400 to-yellow-500 border-yellow-300 text-white' 
                  : 'bg-gradient-to-r from-rose-400 to-rose-500 border-rose-300 text-white'
              }`}>
                 <Crown size={16} fill="currentColor" />
                 <span className="text-sm font-black tracking-wide">今日達標</span>
              </div>
            ) : (
              <div className={`flex items-center space-x-1 mt-2 px-3 py-1 rounded-full border ${isDark ? 'bg-yellow-900/30 border-yellow-700/50' : 'bg-yellow-50 border-yellow-200'}`}>
                <span className={`font-medium text-sm ${isDark ? 'text-yellow-400' : 'text-yellow-600'}`}>目標</span>
                <span className={`font-bold text-sm ${isDark ? 'text-yellow-300' : 'text-yellow-700'}`}>{target}</span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
