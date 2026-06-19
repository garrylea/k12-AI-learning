import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle2, Circle, Lock, LogOut, ArrowLeft, Sun, Moon, Clock } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuthStore } from '../../store/authStore';
import { useLearningStore } from '../../store/learningStore';
import { useTheme } from '../../context/ThemeContext';

export default function StudentLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { mistakes, stars } = useLearningStore();
  const { themeMode, isNight, setThemeMode } = useTheme();

  const isReview = location.pathname.includes('review');
  const isLearn = location.pathname.includes('learn');
  const isPractice = location.pathname.includes('practice');
  const isUnitTest = location.pathname.includes('unit-test');

  const activeMistapesCount = mistakes.length;

  // Compute status on the fly based on mistakes and student progress
  const reviewStatus = activeMistapesCount > 0 ? (isReview ? 'current' : 'unlocked') : 'completed';
  
  const learnStatus = activeMistapesCount > 0 
    ? 'locked' 
    : (isLearn ? 'current' : (stars.find(s => s.id === 'node-learn')?.status || 'unlocked'));
    
  const practiceStatus = activeMistapesCount > 0 
    ? 'locked' 
    : (isPractice ? 'current' : (stars.find(s => s.id === 'node-practice')?.status || 'locked'));
    
  const testStatus = activeMistapesCount > 0 
    ? 'locked' 
    : (isUnitTest ? 'current' : (stars.find(s => s.id === 'node-test')?.status || 'locked'));

  const curriculumTasks = [
    { id: 1, type: 'review', title: '错题清零（前一课）', status: reviewStatus, path: '/student/review' },
    { id: 2, type: 'learn', title: '12.2 一元二次方程的解法', status: learnStatus, path: '/student/learn' },
    { id: 3, type: 'practice', title: '课堂练习', status: practiceStatus, path: '/student/practice' },
    { id: 4, type: 'unit-test', title: '第十二章 单元检测', status: testStatus, path: '/student/unit-test' },
  ];
  
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div data-theme={isNight ? 'night' : 'light'} className="student-theme-container flex h-screen bg-eye-bg-primary w-full">
      {/* 侧边栏 */}
      <aside className="w-72 border-r border-eye-bg-secondary bg-eye-bg-primary flex flex-col">
        <div className="p-6 mb-2 mt-4 pb-2">
          <button 
            onClick={() => navigate('/student/level-map')}
            className="flex items-center gap-1.5 text-xs font-semibold text-eye-text-secondary hover:text-eye-text-primary transition-colors mb-3 bg-eye-bg-secondary/40 px-2.5 py-1.5 rounded-full border border-eye-bg-secondary/40"
          >
            <ArrowLeft size={12} />
            <span>返回关卡星地图</span>
          </button>
          
          <h2 className="text-sm font-medium text-eye-text-muted mb-1">今日任务</h2>
          <h1 className="text-xl font-bold tracking-tight text-eye-text-primary mb-3">数学 · 初二上</h1>

          {/* 极致护眼切换胶囊 */}
          <div className="flex items-center justify-between p-2 rounded-xl bg-eye-bg-secondary/40 border border-eye-bg-secondary/60 text-xs">
            <span className="font-semibold text-eye-text-secondary pl-1.5">护眼模式</span>
            <div className="flex bg-eye-bg-primary/90 border border-eye-bg-secondary/30 p-1 rounded-lg shadow-sm gap-0.5">
              <button
                onClick={() => setThemeMode('light')}
                className={cn(
                  "p-1 rounded-md transition-all duration-300 flex items-center justify-center cursor-pointer",
                  themeMode === 'light' 
                    ? "bg-amber-50 text-amber-700 shadow-xs scale-105" 
                    : "text-eye-text-muted hover:text-eye-text-primary"
                )}
                title="护眼日间模式"
              >
                <Sun size={12} />
              </button>
              <button
                onClick={() => setThemeMode('night')}
                className={cn(
                  "p-1 rounded-md transition-all duration-300 flex items-center justify-center cursor-pointer",
                  themeMode === 'night' 
                    ? "bg-stone-700 text-amber-100 shadow-xs scale-105" 
                    : "text-eye-text-muted hover:text-eye-text-primary"
                )}
                title="护眼夜间模式"
              >
                <Moon size={12} />
              </button>
              <button
                onClick={() => setThemeMode('auto')}
                className={cn(
                  "p-1 rounded-md transition-all duration-300 flex items-center justify-center cursor-pointer",
                  themeMode === 'auto' 
                    ? "bg-eye-accent-primary text-white shadow-xs scale-105" 
                    : "text-eye-text-muted hover:text-eye-text-primary"
                )}
                title="时区自动切换 (智能)"
              >
                <Clock size={12} />
              </button>
            </div>
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-4 overflow-y-auto mt-2">
          {curriculumTasks.map((task, index) => {
            const isTaskLocked = task.status === 'locked';
            return (
              <div 
                key={task.id} 
                className={cn("relative", !isTaskLocked ? 'cursor-pointer' : 'opacity-60 cursor-not-allowed')}
                onClick={() => {
                  if (!isTaskLocked) {
                    navigate(task.path);
                  }
                }}
              >
                {index !== curriculumTasks.length - 1 && (
                  <div className="absolute left-4 top-8 bottom-[-16px] w-[2px] bg-eye-bg-secondary" />
                )}
                <div
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-eye transition-all duration-300",
                    task.status === 'current' 
                      ? "bg-[#FDFCF8] shadow-sm border border-[#E8EDE4]" 
                      : "border border-transparent hover:bg-eye-bg-secondary/40"
                  )}
                >
                  <div className="relative z-10 flex items-center justify-center bg-eye-bg-primary">
                    {task.status === 'completed' && <CheckCircle2 className="w-6 h-6 text-green-600 fill-green-50" />}
                    {task.status === 'current' && <Circle className="w-6 h-6 text-eye-accent-primary fill-blue-50" />}
                    {task.status === 'locked' && <Lock className="w-5 h-5 text-eye-text-muted/60 mx-[2px]" />}
                    {task.status === 'unlocked' && <Circle className="w-5 h-5 text-eye-accent-primary/60 mx-[2px]" />}
                    {task.status === 'pending' && <Circle className="w-5 h-5 text-eye-bg-secondary mx-[2px]" />}
                  </div>
                  <div>
                    <div className={cn(
                      "text-sm font-medium",
                      task.status === 'current' ? "text-eye-accent-primary font-semibold" : "text-eye-text-primary",
                      isTaskLocked && "text-eye-text-muted"
                    )}>
                      {task.title}
                    </div>
                    <div className="text-xs text-eye-text-muted mt-1">
                      {task.type === 'review' && (activeMistapesCount > 0 ? `有 ${activeMistapesCount} 道错题未清` : '已清空完毕')}
                      {task.type === 'learn' && '核心知识'}
                      {task.type === 'practice' && '思路提示'}
                      {task.type === 'unit-test' && '闭卷测试'}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </nav>

        {/* 个人信息摘要 */}
        <div className="p-4 mt-auto">
          <div className="flex items-center justify-between p-3 rounded-eye bg-[#FDFCF8] border border-[#E8EDE4] shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-eye-accent-primary flex items-center justify-center text-white font-bold text-lg">
                {user?.name?.[0] || '学'}
              </div>
              <div>
                <div className="text-sm font-medium text-eye-text-primary">{user?.name || '学生'}</div>
                <div className="text-xs text-eye-text-muted">专注学习中...</div>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="p-2 text-eye-text-secondary hover:text-red-500 hover:bg-white rounded-eye transition-colors"
              title="退出登录"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* 主内容区域 */}
      <main className="flex-1 relative overflow-hidden flex flex-col">
        <div className="flex-1 overflow-hidden w-full p-8 relative">
          <div className="max-w-4xl mx-auto h-full relative">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
