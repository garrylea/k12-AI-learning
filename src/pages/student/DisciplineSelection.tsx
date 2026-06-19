import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLearningStore } from '../../store/learningStore';
import { useAuthStore } from '../../store/authStore';
import { BookOpen, HelpCircle, ArrowRight, BookMarked, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

export default function DisciplineSelection() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const { resumeState, clearResumePoint, setSubject } = useLearningStore();
  const [showResumeModal, setShowResumeModal] = useState(false);

  const activeSubjects = [
    {
      id: 'math',
      name: '数学',
      desc: '初二人教版数学 · 一元二次方程章节',
      bannerColor: 'from-[#FF6B35] to-[#FF8C61]',
      textColor: 'text-white',
      badge: '首发开放',
      active: true,
      concepts: 8
    },
    {
      id: 'chinese',
      name: '语文',
      desc: '部编版七年级语文基础文言文解析',
      bannerColor: 'from-slate-100 to-slate-200',
      textColor: 'text-slate-500',
      badge: '敬请期待',
      active: false,
      concepts: 0
    },
    {
      id: 'english',
      name: '英语',
      desc: '人教版初中常考核心语法与句型巧记',
      bannerColor: 'from-slate-100 to-slate-200',
      textColor: 'text-slate-500',
      badge: '敬请期待',
      active: false,
      concepts: 0
    }
  ];

  const handleSubjectSelect = (subjectId: string) => {
    if (subjectId !== 'math') return;
    
    setSubject('数学');

    if (resumeState) {
      setShowResumeModal(true);
    } else {
      navigate('/student/level-map');
    }
  };

  const handleResumeConfirm = () => {
    if (resumeState) {
      navigate(resumeState.pathname);
    } else {
      navigate('/student/level-map');
    }
    setShowResumeModal(false);
  };

  const handleResumeFresh = () => {
    clearResumePoint();
    navigate('/student/level-map');
    setShowResumeModal(false);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col items-center justify-center p-6 relative font-sans overflow-hidden">
      {/* Background abstract elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-primary/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-40 left-0 w-[400px] h-[400px] bg-[#2563EB]/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-4xl w-full relative z-10 space-y-12">
        <header className="text-center md:text-left">
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
            你好，{user?.name || '小明'}！
          </h1>
        </header>

        {/* Subjects Card Deck */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {activeSubjects.map((sub) => {
            return (
              <motion.div
                key={sub.id}
                whileHover={sub.active ? { y: -8, scale: 1.03 } : {}}
                onClick={() => handleSubjectSelect(sub.id)}
                className={`p-8 rounded-3xl border bg-white flex flex-col items-center justify-center gap-6 h-64 relative transition-all duration-300 ${
                  sub.active
                    ? 'border-slate-200/80 shadow-md hover:shadow-xl cursor-pointer'
                    : 'border-slate-100 opacity-55 cursor-not-allowed bg-slate-50/30'
                }`}
              >
                <div className={`p-5 rounded-2xl bg-gradient-to-tr ${sub.bannerColor} ${sub.textColor} shadow-sm`}>
                  <BookMarked className="w-10 h-10 text-white" />
                </div>
                <div className="text-center animate-fade-in">
                  <h3 className="text-3xl font-black text-slate-900 tracking-tight">{sub.name}</h3>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* State Recovery Dialog / 断点续学模态窗 */}
      {showResumeModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-[4px] flex items-center justify-center.p-4 z-50 animate-in fade-in duration-300">
          <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 relative flex flex-col">
            <div className="p-4 bg-brand-primary/10 rounded-xl w-fit text-brand-primary mb-4">
              <BookOpen className="w-6 h-6" />
            </div>
            
            <h3 className="text-xl font-extrabold text-slate-900 mb-1.5">检测到未完成的学习记忆</h3>
            <p className="text-slate-500 text-sm leading-relaxed mb-6">
              系统帮您记录了上次未完成的进度：<br/>
              在 <span className="font-semibold text-slate-800">「{resumeState?.lessonTitle}」</span> 学段。您是否现在继续回到中断的工作区继续学习？
            </p>

            <div className="flex flex-col gap-2.5">
              <button
                onClick={handleResumeConfirm}
                className="w-full bg-brand-primary text-white py-3 rounded-xl font-medium hover:bg-brand-hover transition-colors shadow-sm"
              >
                是的，点击恢复进度并续学
              </button>
              <button
                onClick={handleResumeFresh}
                className="w-full bg-slate-100 text-slate-600 py-3 rounded-xl font-medium hover:bg-slate-200 transition-colors"
              >
                不必了，重新回到关卡大厅
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
