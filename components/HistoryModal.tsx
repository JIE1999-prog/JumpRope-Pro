import React, { useState, useEffect, useRef } from 'react';
import { X, CalendarDays, History, Trophy, Star, User, Ruler, Weight, Activity, Camera, Check, CheckCircle2, Settings, ChevronLeft, ChevronRight } from 'lucide-react';
import { DailyProgress, JumpSession, UserProfile, AppTheme } from '../types';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: JumpSession[];
  history: DailyProgress[];
  getFormattedDate: (dateString?: string) => string;
  userProfile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  currentTarget: number;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({ 
  isOpen, 
  onClose, 
  sessions, 
  history,
  getFormattedDate,
  userProfile,
  onUpdateProfile,
  currentTarget
}) => {
  const [activeTab, setActiveTab] = useState<'today' | 'history' | 'profile' | 'settings'>('today');
  const [editedProfile, setEditedProfile] = useState<UserProfile>(userProfile);
  const [isSaved, setIsSaved] = useState(false);
  
  // Calendar State
  const [calendarDate, setCalendarDate] = useState(new Date());

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setEditedProfile(userProfile);
      setIsSaved(false);
      setCalendarDate(new Date()); // Reset calendar to today when opening
    }
  }, [isOpen, userProfile]);

  if (!isOpen) return null;

  const handleProfileChange = (key: keyof UserProfile, value: string | AppTheme) => {
    setEditedProfile({
      ...editedProfile,
      [key]: value
    } as UserProfile);
    
    // For theme, update immediately
    if (key === 'theme') {
      onUpdateProfile({
        ...userProfile,
        [key]: value as AppTheme
      });
    } else {
      setIsSaved(false);
    }
  };

  const handleSaveProfile = () => {
    onUpdateProfile(editedProfile);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditedProfile({
          ...editedProfile,
          avatarUrl: reader.result as string
        });
        setIsSaved(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const getBMI = () => {
    const h = parseFloat(editedProfile.height);
    const w = parseFloat(editedProfile.weight);
    if (h > 0 && w > 0) {
      const bmi = w / ((h / 100) * (h / 100));
      return bmi.toFixed(1);
    }
    return '--';
  };

  const weightDiff = () => {
    const w = parseFloat(editedProfile.weight);
    const g = parseFloat(editedProfile.goalWeight);
    if (w > 0 && g > 0) {
      const diff = w - g;
      if (diff > 0) return `還有 ${diff.toFixed(1)} kg`;
      if (diff < 0) return `已超過目標 ${Math.abs(diff).toFixed(1)} kg`;
      return "已達成目標！";
    }
    return '';
  };

  // --- Calendar Logic ---
  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const changeMonth = (offset: number) => {
    const newDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + offset, 1);
    setCalendarDate(newDate);
  };

  const getMonthlyStats = () => {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    const daysInMonth = getDaysInMonth(calendarDate);
    
    let totalJumps = 0;
    let daysCompleted = 0;
    const todayStr = new Date().toISOString().split('T')[0];

    // Create map for O(1) lookup
    const historyMap = new Map<string, DailyProgress>();
    history.forEach(item => historyMap.set(item.date, item));

    for (let i = 1; i <= daysInMonth; i++) {
       const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
       
       let count = 0;
       let completed = false;

       if (dateStr === todayStr) {
          count = sessions.reduce((acc, s) => acc + s.count, 0);
          // Use currentTarget prop to determine completion for today
          completed = currentTarget > 0 && count >= currentTarget;
       } else {
          const entry = historyMap.get(dateStr);
          if (entry) {
             count = (entry as any).count || entry.sessions?.reduce((a, b) => a + b.count, 0) || 0;
             completed = entry.isCompleted;
          }
       }
       
       totalJumps += count;
       if (completed) daysCompleted++;
    }

    return { totalJumps, daysCompleted };
  };

  const renderCalendar = () => {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    const daysInMonth = getDaysInMonth(calendarDate);
    const firstDay = getFirstDayOfMonth(calendarDate);
    
    // Create map for O(1) lookup
    const historyMap = new Map<string, DailyProgress>();
    history.forEach(item => historyMap.set(item.date, item));
    
    const todayStr = new Date().toISOString().split('T')[0];

    const blanks = Array.from({ length: firstDay }, (_, i) => <div key={`blank-${i}`} className="min-h-[3.5rem]" />);
    
    const days = Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      
      let totalCount = 0;
      let isCompleted = false;

      // Logic to merge live today session with historical data
      if (dateStr === todayStr) {
         // Live data for today
         totalCount = sessions.reduce((acc, s) => acc + s.count, 0);
         isCompleted = currentTarget > 0 && totalCount >= currentTarget;
      } else {
         // Historical data
         const data = historyMap.get(dateStr);
         if (data) {
           totalCount = (data as any).count || data.sessions?.reduce((a, b) => a + b.count, 0) || 0;
           isCompleted = data.isCompleted;
         }
      }

      return (
        <div key={dateStr} className={`relative min-h-[3.5rem] border border-slate-100 rounded-lg flex flex-col items-center justify-start pt-1 transition-all ${dateStr === todayStr ? 'bg-rose-50 border-rose-200 ring-1 ring-rose-200' : 'bg-white'}`}>
           <span className={`text-[10px] font-bold ${dateStr === todayStr ? 'text-rose-600' : 'text-slate-400'}`}>
             {day}
           </span>
           
           {totalCount > 0 && (
             <div className="flex flex-col items-center justify-center flex-1 w-full animate-pop-in">
                <span className="text-[10px] font-black text-slate-600 leading-tight">{totalCount}</span>
                {isCompleted && (
                  <div className="mt-0.5 w-4 h-4 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-sm">
                     <Check size={10} strokeWidth={4} />
                  </div>
                )}
             </div>
           )}
        </div>
      );
    });

    return [...blanks, ...days];
  };

  const { totalJumps, daysCompleted } = getMonthlyStats();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative z-10 bg-white rounded-3xl shadow-2xl w-full max-w-md h-[85vh] flex flex-col animate-pop-in border border-rose-100 overflow-hidden">
        
        {/* Header */}
        <div className="p-5 border-b border-rose-100 flex items-center justify-between bg-white shrink-0">
          <h2 className="text-xl font-black text-slate-800 flex items-center">
            <span className="w-10 h-10 bg-rose-100 text-rose-500 rounded-full flex items-center justify-center mr-3">
               <Star size={20} fill="currentColor" />
            </span>
            個人運動中心
          </h2>
          <button 
            onClick={onClose} 
            className="p-2 bg-slate-50 hover:bg-rose-50 rounded-full transition-colors text-slate-400 hover:text-rose-500"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="p-4 bg-rose-50/50 shrink-0">
          <div className="flex p-1 bg-slate-100 rounded-xl overflow-x-auto scrollbar-hide">
             <button 
              onClick={() => setActiveTab('profile')}
              className={`flex-1 min-w-[60px] py-2 text-sm font-bold rounded-lg transition-all flex items-center justify-center ${activeTab === 'profile' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-400 hover:text-rose-600'}`}
            >
              <User size={16} className="sm:mr-2" /> <span className="hidden sm:inline">檔案</span>
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={`flex-1 min-w-[60px] py-2 text-sm font-bold rounded-lg transition-all flex items-center justify-center ${activeTab === 'history' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-400 hover:text-rose-600'}`}
            >
              <CalendarDays size={16} className="sm:mr-2" /> <span className="hidden sm:inline">歷史</span>
            </button>
            <button 
              onClick={() => setActiveTab('today')}
              className={`flex-1 min-w-[60px] py-2 text-sm font-bold rounded-lg transition-all flex items-center justify-center ${activeTab === 'today' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-400 hover:text-rose-600'}`}
            >
              <History size={16} className="sm:mr-2" /> <span className="hidden sm:inline">今日</span>
            </button>
             <button 
              onClick={() => setActiveTab('settings')}
              className={`flex-1 min-w-[60px] py-2 text-sm font-bold rounded-lg transition-all flex items-center justify-center ${activeTab === 'settings' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-400 hover:text-rose-600'}`}
            >
              <Settings size={16} className="sm:mr-2" /> <span className="hidden sm:inline">設定</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white scrollbar-hide">
          
          {/* TAB: TODAY */}
          {activeTab === 'today' && (
            <>
              <div className="flex items-center justify-between mb-2 px-2">
                 <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Today's Logs</span>
                 <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-md">
                   共 {sessions.length} 筆
                 </span>
              </div>
              
              {sessions.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 text-slate-400 space-y-2">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center">
                    <History size={32} className="opacity-20" />
                  </div>
                  <span className="text-sm font-bold">今天還沒有跳繩紀錄喔！</span>
                </div>
              ) : (
                sessions.map((session, index) => (
                  <div key={session.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100 group hover:border-rose-200 transition-colors">
                     <div className="flex items-center">
                        <div className="w-10 h-10 rounded-full bg-white text-rose-600 shadow-sm flex items-center justify-center text-sm font-black mr-4 border border-rose-100">
                          {sessions.length - index}
                        </div>
                        <div className="flex flex-col">
                           <span className="text-xs text-slate-400 font-bold mb-0.5">時間</span>
                           <span className="text-sm text-slate-600 font-bold">
                             {new Date(session.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                           </span>
                        </div>
                     </div>
                     <div className="text-xl font-black text-rose-600">
                       +{session.count}
                     </div>
                  </div>
                ))
              )}
            </>
          )}

          {/* TAB: HISTORY (CALENDAR MODE) */}
          {activeTab === 'history' && (
            <div className="h-full flex flex-col">
               {/* Calendar Controls */}
               <div className="flex items-center justify-between mb-4 px-2">
                  <button onClick={() => changeMonth(-1)} className="p-2 rounded-full hover:bg-slate-100 text-slate-500">
                     <ChevronLeft size={20} />
                  </button>
                  <h3 className="text-lg font-black text-slate-700">
                    {calendarDate.getFullYear()}年 {calendarDate.getMonth() + 1}月
                  </h3>
                  <button onClick={() => changeMonth(1)} className="p-2 rounded-full hover:bg-slate-100 text-slate-500">
                     <ChevronRight size={20} />
                  </button>
               </div>

               {/* Weekday Headers */}
               <div className="grid grid-cols-7 mb-2">
                  {['日', '一', '二', '三', '四', '五', '六'].map(day => (
                    <div key={day} className="text-center text-xs font-bold text-slate-400">
                      {day}
                    </div>
                  ))}
               </div>

               {/* Days Grid */}
               <div className="grid grid-cols-7 gap-1">
                  {renderCalendar()}
               </div>
               
               <div className="mt-4 p-3 bg-slate-50 rounded-xl flex items-center justify-center space-x-4">
                  <div className="flex items-center text-xs font-bold text-slate-500">
                     <div className="w-3 h-3 bg-rose-500 rounded-full mr-1.5"></div>
                     已達標 <span className="ml-1 text-rose-600 font-black">{daysCompleted}</span> 天
                  </div>
                  <div className="flex items-center text-xs font-bold text-slate-500">
                     總次數 <span className="ml-1 text-slate-800 font-black">{totalJumps}</span>
                  </div>
               </div>
            </div>
          )}

          {/* TAB: SETTINGS */}
          {activeTab === 'settings' && (
             <div className="pt-2 pb-6">
                <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center">
                  <Settings size={16} className="mr-2 text-rose-500" /> 
                  版面風格設定
                </h3>
                
                <div className="grid grid-cols-2 gap-4">
                  {/* Sakura Theme Option */}
                  <button 
                    onClick={() => handleProfileChange('theme', 'sakura')}
                    className={`relative p-4 rounded-2xl border-2 transition-all group overflow-hidden ${
                      editedProfile.theme !== 'dark' 
                        ? 'border-rose-500 ring-2 ring-rose-200 ring-offset-2' 
                        : 'border-slate-100 hover:border-rose-200'
                    }`}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-pink-50 to-rose-100 opacity-50"></div>
                    <div className="relative z-10 flex flex-col items-center">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-white to-pink-100 shadow-sm mb-3 flex items-center justify-center">
                         <div className="w-6 h-6 rounded-full bg-rose-400"></div>
                      </div>
                      <span className={`font-bold text-sm ${editedProfile.theme !== 'dark' ? 'text-rose-600' : 'text-slate-500'}`}>
                        櫻花粉調
                      </span>
                    </div>
                    {editedProfile.theme !== 'dark' && (
                      <div className="absolute top-2 right-2 text-rose-500">
                        <CheckCircle2 size={18} fill="currentColor" className="text-white" />
                      </div>
                    )}
                  </button>

                  {/* Dark Theme Option */}
                  <button 
                    onClick={() => handleProfileChange('theme', 'dark')}
                    className={`relative p-4 rounded-2xl border-2 transition-all group overflow-hidden ${
                      editedProfile.theme === 'dark' 
                        ? 'border-blue-500 ring-2 ring-blue-200 ring-offset-2' 
                        : 'border-slate-100 hover:border-slate-300'
                    }`}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-900"></div>
                    <div className="relative z-10 flex flex-col items-center">
                      <div className="w-12 h-12 rounded-full bg-white/10 shadow-sm mb-3 flex items-center justify-center border border-white/10">
                         <div className="w-6 h-6 rounded-full bg-blue-500"></div>
                      </div>
                      <span className={`font-bold text-sm ${editedProfile.theme === 'dark' ? 'text-white' : 'text-slate-400'}`}>
                        深邃夜空
                      </span>
                    </div>
                    {editedProfile.theme === 'dark' && (
                      <div className="absolute top-2 right-2 text-blue-400">
                        <CheckCircle2 size={18} fill="currentColor" className="text-slate-900" />
                      </div>
                    )}
                  </button>
                </div>

                <div className="mt-6 bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <p className="text-xs text-slate-500 leading-relaxed">
                    切換主題後，主畫面背景與文字顏色將會立即更新。個人運動中心將維持玫瑰紅配色，以保持清晰的閱讀體驗。
                  </p>
                </div>
             </div>
          )}

          {/* TAB: PROFILE */}
          {activeTab === 'profile' && (
             <div className="space-y-6 pt-2 pb-6">
                <div className="flex flex-col items-center justify-center">
                   <div 
                     className="relative group cursor-pointer"
                     onClick={handleAvatarClick}
                   >
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileChange} 
                        className="hidden" 
                        accept="image/*"
                      />
                      <div className="w-28 h-28 rounded-full bg-gradient-to-tr from-rose-300 to-pink-300 p-1 shadow-lg shadow-rose-200">
                        <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
                           {editedProfile.avatarUrl ? (
                             <img src={editedProfile.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                           ) : (
                             <User size={56} className="text-rose-200" />
                           )}
                        </div>
                      </div>
                      <div className="absolute bottom-1 right-1 bg-rose-600 text-white p-2 rounded-full border-4 border-white shadow-md hover:bg-rose-500 transition-colors">
                         <Camera size={16} />
                      </div>
                   </div>
                   <p className="mt-3 text-xs text-rose-400 font-bold">點擊照片可更換</p>

                   <div className="mt-4 px-8 w-full">
                      <div className="relative">
                         <input 
                           type="text" 
                           value={editedProfile.name}
                           onChange={(e) => handleProfileChange('name', e.target.value)}
                           placeholder="請輸入你的名字..."
                           className="w-full text-center bg-slate-50 border border-slate-100 focus:bg-white focus:border-rose-300 rounded-xl py-3 text-lg font-black text-slate-800 outline-none transition-all placeholder:font-normal placeholder:text-slate-400"
                         />
                      </div>
                   </div>
                </div>

                <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                   <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center">
                      <Activity size={16} className="mr-2 text-rose-500" /> 
                      身體數值
                      {getBMI() !== '--' && (
                        <span className="ml-auto text-xs font-black text-rose-500 bg-rose-50 px-2 py-1 rounded">BMI: {getBMI()}</span>
                      )}
                   </h3>
                   <div className="grid grid-cols-2 gap-4">
                      <div>
                         <label className="text-xs font-bold text-slate-400 mb-1 block">年齡</label>
                         <div className="relative">
                            <input 
                              type="number" 
                              value={editedProfile.age}
                              onChange={(e) => handleProfileChange('age', e.target.value)}
                              placeholder="0"
                              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700 font-bold focus:border-rose-400 outline-none transition-colors"
                            />
                            <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-bold">歲</span>
                         </div>
                      </div>
                      <div>
                         <label className="text-xs font-bold text-slate-400 mb-1 block">身高</label>
                         <div className="relative">
                            <input 
                              type="number" 
                              value={editedProfile.height}
                              onChange={(e) => handleProfileChange('height', e.target.value)}
                              placeholder="0"
                              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700 font-bold focus:border-rose-400 outline-none transition-colors"
                            />
                             <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-bold">cm</span>
                         </div>
                      </div>
                      <div className="col-span-2">
                         <label className="text-xs font-bold text-slate-400 mb-1 block">目前體重</label>
                         <div className="relative">
                             <Weight size={16} className="absolute left-3 top-2.5 text-slate-400" />
                            <input 
                              type="number" 
                              value={editedProfile.weight}
                              onChange={(e) => handleProfileChange('weight', e.target.value)}
                              placeholder="輸入體重..."
                              className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-10 py-2 text-slate-700 font-bold focus:border-rose-400 outline-none transition-colors"
                            />
                             <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-bold">kg</span>
                         </div>
                      </div>
                   </div>
                </div>

                <div className="bg-gradient-to-br from-rose-50 to-white rounded-2xl p-5 border border-rose-100">
                    <h3 className="text-sm font-bold text-rose-700 mb-4 flex items-center">
                      <Trophy size={16} className="mr-2" /> 
                      目標設定
                   </h3>
                   <div>
                         <label className="text-xs font-bold text-rose-400 mb-1 block">期望體重</label>
                         <div className="relative">
                            <input 
                              type="number" 
                              value={editedProfile.goalWeight}
                              onChange={(e) => handleProfileChange('goalWeight', e.target.value)}
                              placeholder="輸入目標..."
                              className="w-full bg-white border border-rose-200 rounded-xl px-3 py-3 text-lg text-rose-800 font-black focus:border-rose-400 outline-none placeholder:font-normal placeholder:text-rose-300 transition-colors"
                            />
                            <span className="absolute right-4 top-4 text-sm text-rose-300 font-bold">kg</span>
                         </div>
                         {weightDiff() && (
                           <p className="mt-2 text-xs font-bold text-rose-500 text-right">
                             距離目標: {weightDiff()}
                           </p>
                         )}
                    </div>
                </div>

                <div className="pt-2">
                   <button 
                     onClick={handleSaveProfile}
                     disabled={isSaved}
                     className={`w-full py-4 rounded-2xl font-bold shadow-lg shadow-rose-200 transition-all flex items-center justify-center ${
                       isSaved 
                       ? 'bg-green-500 text-white shadow-green-200' 
                       : 'bg-rose-600 text-white hover:bg-rose-500 active:scale-95'
                     }`}
                   >
                     {isSaved ? (
                       <>
                         <CheckCircle2 size={20} className="mr-2" />
                         已儲存設定！
                       </>
                     ) : (
                       <>
                         <Check size={20} className="mr-2" />
                         確認並儲存個人檔案
                       </>
                     )}
                   </button>
                </div>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};