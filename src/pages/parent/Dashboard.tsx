import { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, CartesianGrid
} from 'recharts';
import { 
  Target, CheckCircle2, Clock, AlertCircle, BadgeCheck, Settings2, Sparkles, MessageSquare 
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useLearningStore } from '../../store/learningStore';

// Static diagnostics metrics
const overallStats = [
  { label: '本期总学时', value: '4小时 30分钟', icon: <Clock size={18} className="text-blue-600" />, trend: '适度护眼' },
  { label: '点亮知识星', value: '28 / 39', icon: <CheckCircle2 size={18} className="text-emerald-600" />, trend: '本周+4' },
  { label: '当前弱项分布', value: '3 处重难点', icon: <AlertCircle size={18} className="text-rose-600" />, trend: '错题待清' },
  { label: '测试综合得分率', value: '91.8 %', icon: <Target size={18} className="text-amber-600" />, trend: '优秀' },
];

const studyTimeData = [
  { day: '周一', hours: 0.8 },
  { day: '周二', hours: 0.6 },
  { day: '周三', hours: 1.2 },
  { day: '周四', hours: 0.5 },
  { day: '周五', hours: 0.9 },
  { day: '周六', hours: 1.8 },
  { day: '周日', hours: 1.1 },
];

const masteryData = [
  { name: '已彻底掌握', value: 28, color: '#4ADE80' },  // success tone
  { name: '部分熟练', value: 8, color: '#FCD34D' },    // warning tone
  { name: '急需强化', value: 3, color: '#F87171' }     // error tone
];

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<'diagnostics' | 'monitoring' | 'behavior'>('diagnostics');
  
  // Zustand state stores
  const { 
    chatSessions, parentConfig, rewards, 
    updateParentConfig, approveReward, rejectReward 
  } = useLearningStore();

  // Selected chat playback session state
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);

  // Behavior limits settings local inputs
  const [alertMsg, setAlertMsg] = useState<string | null>(null);

  const selectedSession = chatSessions.find(s => s.id === selectedSessionId);

  const handleGoalChange = (newGoal: number) => {
    updateParentConfig({ weeklyTargetGoal: newGoal });
    triggerFloatingMsg('周学习目标已成功修改为 ' + newGoal + ' 项课程！');
  };

  const handleTimeLimitChange = (minutes: number) => {
    updateParentConfig({ dailyLimitMinutes: minutes });
    triggerFloatingMsg('学生端单日学习时限已被调整为 ' + minutes + ' 分钟！');
  };

  const handleToggleBlock = (start: string, end: string) => {
    updateParentConfig({ disabledStart: start, disabledEnd: end });
    triggerFloatingMsg(`夜间全封闭时段已更新为 ${start} 至 ${end}`);
  };

  const triggerFloatingMsg = (msg: string) => {
    setAlertMsg(msg);
    setTimeout(() => {
      setAlertMsg(null);
    }, 3000);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 text-slate-800">
      
      {/* Floating success toast notifier */}
      {alertMsg && (
        <div className="fixed top-6 right-6 bg-slate-900 text-white text-sm font-semibold px-5 py-3 rounded-xl shadow-2xl border border-slate-800 flex items-center gap-2 z-50 animate-in slide-in-from-top duration-300">
          <BadgeCheck className="w-5 h-5 text-emerald-400" />
          <span>{alertMsg}</span>
        </div>
      )}

      {/* Branded Parent Dashboard Title Block */}
      <header className="flex flex-col md:flex-row justify-between md:items-center gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center gap-2 text-blue-600 font-bold text-xs uppercase tracking-wider mb-1">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
            <span>家长控制台（PRO BLUE 专业蓝）</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">小明的双轨学情监控中心</h1>
          <p className="text-slate-500 text-sm mt-1">
            实时诊断孩子每一次自学、练习和严肃评测；多维度把控 AI 人机对话，坚守纯净专注。
          </p>
        </div>
        
        {/* Device environmental stats */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 border border-blue-100 rounded-lg text-xs font-semibold text-blue-700">
          <Clock className="w-3.5 h-3.5" />
          <span>小明上次登录：18分钟前 (学习中)</span>
        </div>
      </header>

      {/* Tabs Navigation Layout (Professional Blue styling) */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab('diagnostics')}
          className={cn(
            "px-6 py-4 text-[15px] font-bold border-b-2 transition-all flex items-center gap-2",
            activeTab === 'diagnostics' 
              ? "border-blue-600 text-blue-600 bg-blue-50/20" 
              : "border-transparent text-slate-500 hover:text-slate-900"
          )}
        >
          <Target className="w-4.5 h-4.5" />
          <span>维度学情大盘</span>
        </button>
        <button
          onClick={() => {
            setActiveTab('monitoring');
            if (chatSessions.length > 0 && !selectedSessionId) {
              setSelectedSessionId(chatSessions[0].id);
            }
          }}
          className={cn(
            "px-6 py-4 text-[15px] font-bold border-b-2 transition-all flex items-center gap-2 relative",
            activeTab === 'monitoring' 
              ? "border-blue-600 text-blue-600 bg-blue-50/20" 
              : "border-transparent text-slate-500 hover:text-slate-900"
          )}
        >
          <MessageSquare className="w-4.5 h-4.5" />
          <span>AI 辅导全透明回放</span>
          <span className="bg-blue-100 text-blue-700 text-[10px] font-black px-1.5 py-0.5 rounded-full">
            {chatSessions.length} 会话
          </span>
        </button>
        <button
          onClick={() => setActiveTab('behavior')}
          className={cn(
            "px-6 py-4 text-[15px] font-bold border-b-2 transition-all flex items-center gap-2",
            activeTab === 'behavior' 
              ? "border-blue-600 text-blue-600 bg-blue-50/20" 
              : "border-transparent text-slate-500 hover:text-slate-900"
          )}
        >
          <Settings2 className="w-4.5 h-4.5" />
          <span>时长管控与目标</span>
        </button>
      </div>

      {/* Active Tab Panel Rendering */}
      
      {/* Tab 1: DIAGNOSTICS PANELS */}
      {activeTab === 'diagnostics' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          
          {/* Stats Cards Decks */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {overallStats.map((stat, idx) => (
              <div key={idx} className="p-5 flex flex-col justify-between bg-white rounded-xl border border-slate-200 hover:border-blue-200 transition-all shadow-sm">
                <div className="flex items-center justify-between text-slate-500 mb-3 text-sm font-medium">
                  <span>{stat.label}</span>
                  {stat.icon}
                </div>
                <div className="flex items-end justify-between">
                  <span className="text-xl font-extrabold text-slate-900">{stat.value}</span>
                  <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100/55">
                    {stat.trend}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Pie Chart: Mastery proportion */}
            <div className="p-6 bg-white rounded-xl border border-slate-200 flex flex-col shadow-sm">
              <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-1.5">
                <span className="w-1.5 h-3.5 bg-blue-600 rounded-full"></span>
                <span>核心知识单元熟练度分布</span>
              </h2>
              <div className="flex-1 min-h-[220px] relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={masteryData}
                      innerRadius={55}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                      stroke="none"
                    >
                      {masteryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none mt-[-36px]">
                  <div className="text-center">
                    <div className="text-2xl font-black text-slate-900">76 %</div>
                    <div className="text-[10px] text-slate-500 font-bold">常考攻克率</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bar Chart: Daily Study Hours */}
            <div className="p-6 col-span-1 lg:col-span-2 bg-white rounded-xl border border-slate-200 flex flex-col shadow-sm">
              <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-1.5">
                <span className="w-1.5 h-3.5 bg-blue-600 rounded-full"></span>
                <span>小明本周每日学习时长 (小时)</span>
              </h2>
              <div className="flex-1 min-h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={studyTimeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                    <Tooltip cursor={{ fill: '#f1f5f9', opacity: 0.3 }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                    <Bar dataKey="hours" name="学习用时" fill="#3B82F6" radius={[4, 4, 0, 0]} maxBarSize={35} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Real-time curriculum learning summary */}
          <div className="p-6 bg-amber-50/50 border border-amber-200 rounded-xl flex gap-4 items-center">
            <Sparkles className="w-10 h-10 text-amber-500 flex-shrink-0 animate-pulse" />
            <div className="text-sm text-slate-700 leading-relaxed">
              <span className="font-bold text-amber-900">智学系统本周学情建议：</span>
              孩子在求根公式和韦达定理等大项掌握非常牢靠，在“单元测验”中也取得了优秀成绩。由于系统具有“错题强制拦截”机制，当前孩子暂不存在过期未复练错题。本周学习目标（完成5个跃点）正在有序推进中，无需父母过度催促。
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: AI TUTORING MONITORING & TRANSPARENCY PLAYBACK */}
      {activeTab === 'monitoring' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-300">
          
          {/* Left panel: Session Thread List */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-4 shadow-sm">
            <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-1.5">
              <MessageSquare className="w-4.5 h-4.5 text-blue-600 animate-pulse" />
              <span>人机 AI 对话回放检索夹</span>
            </h2>

            <div className="space-y-2 max-h-[450px] overflow-y-auto">
              {chatSessions.map((sess) => {
                const isActive = selectedSessionId === sess.id;
                const lastMsg = sess.messages[sess.messages.length - 1];

                return (
                  <div
                    key={sess.id}
                    onClick={() => setSelectedSessionId(sess.id)}
                    className={cn(
                      "p-3 rounded-lg border transition-all duration-300 cursor-pointer text-left space-y-2",
                      isActive 
                        ? "border-blue-600 bg-blue-50/30 text-blue-900" 
                        : "border-slate-100 hover:bg-slate-50 text-slate-700"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-blue-700 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-sm">
                        数学辅导
                      </span>
                      <span className="text-[10px] text-slate-400 font-semibold">{sess.timestamp}</span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 tracking-tight leading-snug">
                      {sess.topic}
                    </h4>
                    <p className="text-xs text-slate-400 truncate font-medium">
                      下段消息：{lastMsg ? lastMsg.content : '暂无消息'}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right panel: Active Dialog timeline list */}
          <div className="col-span-1 lg:col-span-2 bg-white rounded-xl border border-slate-200 flex flex-col shadow-sm overflow-hidden h-[540px]">
            {selectedSession ? (
              <div className="flex-1 flex flex-col overflow-hidden">
                <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">回放会话：{selectedSession.topic}</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">对话全透明存证时间：{selectedSession.timestamp}</p>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-bold bg-emerald-50 px-2.5 py-1 rounded">
                    <BadgeCheck className="w-4 h-4" />
                    <span>苏格拉底受控度评定: 优</span>
                  </div>
                </div>

                {/* Dialog Timeline Container */}
                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                  {selectedSession.messages.map((msg, index) => {
                    const isAI = msg.role === 'ai';
                    return (
                      <div key={index} className={cn("flex gap-3", !isAI && "flex-row-reverse")}>
                        <div className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs select-none shadow-sm border flex-shrink-0",
                          isAI 
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200" 
                            : "bg-blue-50 text-blue-800 border-blue-200"
                        )}>
                          {isAI ? 'AI' : '子'}
                        </div>
                        <div className={cn(
                          "p-3.5 max-w-[75%] rounded-xl text-sm font-medium leading-relaxed shadow-sm border",
                          isAI 
                            ? "bg-slate-50 text-slate-900 border-slate-100" 
                            : "bg-blue-600/5 border-blue-100 text-blue-950"
                        )}>
                          {msg.content}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col justify-center items-center p-8 text-center text-slate-400 space-y-2">
                <MessageSquare className="w-12 h-12 text-slate-300 animate-bounce" />
                <h4 className="text-sm font-bold text-slate-500">挑选左侧的任意一个对话批次</h4>
                <p className="text-xs max-w-sm">
                  系统会自动抓取孩子在「错题排查」、「知识自学讨论」、「考后解析探讨」中的每一句聊天记录。
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: BEHAVIOR SETTINGS & REWARDS CHECKS */}
      {activeTab === 'behavior' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-300 text-left">
          
          {/* Controls settings column */}
          <div className="col-span-1 lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-1.5">
                <Settings2 className="w-4.5 h-4.5 text-blue-600" />
                <span>眼部健康时限与封闭设置</span>
              </h2>

              {/* Time limits slider controls */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-slate-700">单日学习时长最高限制：</span>
                  <span className="text-sm font-extrabold text-blue-700">{parentConfig.dailyLimitMinutes} 分钟</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[30, 45, 60, 90].map((mins) => (
                    <button
                      key={mins}
                      onClick={() => handleTimeLimitChange(mins)}
                      className={cn(
                        "py-2.5 rounded-lg border text-xs font-bold transition-all",
                        parentConfig.dailyLimitMinutes === mins
                          ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                          : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                      )}
                    >
                      {mins} 分钟
                    </button>
                  ))}
                </div>
                <p className="text-xs text-slate-400 font-medium">
                  超出此时间限制学生端将被提示“休息眼睛”并锁仓，由家长在家长端手动续期除外。
                </p>
              </div>

              {/* Night blocker settings */}
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-slate-700">夜间全封闭时段：</span>
                  <span className="text-sm font-extrabold text-slate-700 bg-slate-50 border border-slate-200 px-3 py-1 rounded">
                    {parentConfig.disabledStart} 至 {parentConfig.disabledEnd}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => handleToggleBlock('20:30', '08:00')}
                    className="py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 transition-all"
                  >
                    20:30 - 次日8:00
                  </button>
                  <button
                    onClick={() => handleToggleBlock('21:00', '08:00')}
                    className="py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 transition-all"
                  >
                    21:00 - 次日8:00 (推荐)
                  </button>
                  <button
                    onClick={() => handleToggleBlock('22:00', '08:30')}
                    className="py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 transition-all"
                  >
                    22:00 - 次日8:30
                  </button>
                </div>
              </div>

              {/* Weekly goals targets setup */}
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-slate-700">本周课程大节点指标：</span>
                  <span className="text-sm font-extrabold text-[#388E3C]">{parentConfig.weeklyTargetGoal} 节课</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min={2}
                    max={10}
                    value={parentConfig.weeklyTargetGoal}
                    onChange={(e) => handleGoalChange(Number(e.target.value))}
                    className="flex-1 accent-blue-600 cursor-pointer h-1.5 bg-slate-200 rounded-full"
                  />
                  <span className="text-xs text-slate-400 font-bold ml-2">滑动滑动调整指标</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right panel: Physical Rewards claim approvals */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-sm">
            <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-1.5">
              <BadgeCheck className="w-4.5 h-4.5 text-blue-600" />
              <span>专注积分/实体礼券核兑</span>
            </h2>

            <div className="space-y-3">
              {rewards.map((rew) => {
                return (
                  <div key={rew.id} className="p-3 bg-slate-50 border border-slate-100 rounded-lg text-xs flex flex-col gap-2 relative">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-slate-900 text-sm">{rew.title}</span>
                      <span className={cn(
                        "font-extrabold px-2 py-0.5 rounded text-[10px]",
                        rew.status === 'approved' ? "bg-green-150 text-green-700 bg-green-50" :
                        rew.status === 'pending' ? "bg-amber-150 text-amber-700 bg-amber-50" :
                        "bg-slate-200 text-slate-600"
                      )}>
                        {rew.status === 'approved' && '已准许线下兑现'}
                        {rew.status === 'pending' && '等待审核批准'}
                        {rew.status === 'claimed' && '已完成领用'}
                        {rew.status === 'rejected' && '已驳回锁定'}
                      </span>
                    </div>

                    <div className="text-slate-400 font-bold">花费金币：{rew.cost} 专注金币</div>
                    
                    {rew.status === 'pending' && (
                      <div className="flex gap-2 mt-1">
                        <button
                          onClick={() => approveReward(rew.id)}
                          className="flex-1 bg-blue-600 hover:bg-blue-700 py-1.5 text-[11px] font-bold text-white rounded transition-colors"
                        >
                          准许兑现奖赏
                        </button>
                        <button
                          onClick={() => rejectReward(rew.id)}
                          className="flex-1 bg-slate-100 hover:bg-slate-200 py-1.5 text-[11px] text-slate-600 rounded transition-colors"
                        >
                          拒绝/返还积分
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
