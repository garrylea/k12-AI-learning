import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLearningStore } from '../../store/learningStore';
import { ArrowLeft, Lock, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface SectionNode {
  id: string;
  title: string;
  path: string;
  status: 'completed' | 'current' | 'locked';
}

interface ChapterNode {
  id: string;
  num: string;
  title: string;
  type: 'geometry' | 'algebra';
  status: 'completed' | 'current' | 'locked';
  x: number; // Percentage coordinate for canvas positioning
  y: number; // Percentage coordinate for canvas positioning
  sections: SectionNode[];
}

export default function LevelMap() {
  const navigate = useNavigate();
  const { mistakes, currentSubject, saveResumePoint, completedSectionIds } = useLearningStore();
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // Compute status based on global completed store for a mock dynamic progression
  const getSimulatedStatus = (id: string, reqIds: string[] = []) => {
    if (completedSectionIds.includes(id)) return 'completed';
    // If it's not completed, check if all requirements are completed
    const allReqMet = reqIds.every(req => completedSectionIds.includes(req));
    return allReqMet ? 'current' : 'locked';
  };

  const chapters: ChapterNode[] = [
    {
      id: 'ch-11',
      num: '第十一章',
      title: '三角形',
      type: 'geometry',
      status: 'completed',
      x: 15,
      y: 46,
      sections: [
        { id: '11-1', title: '11.1 与三角形有关的线段', path: '/student/learn', status: getSimulatedStatus('11-1') },
        { id: '11-2', title: '11.2 与三角形有关的角', path: '/student/learn', status: getSimulatedStatus('11-2', ['11-1']) },
        { id: '11-3', title: '11.3 多边形及其内角和', path: '/student/learn', status: getSimulatedStatus('11-3', ['11-2']) },
        { id: '11-test', title: '第十一章 单元检测', path: '/student/unit-test', status: getSimulatedStatus('11-test', ['11-3']) }
      ]
    },
    {
      id: 'ch-12',
      num: '第十二章',
      title: '全等三角形',
      type: 'geometry',
      status: 'current',
      x: 42,
      y: 50,
      sections: [
        { id: '12-1', title: '12.1 全等三角形', path: '/student/learn', status: getSimulatedStatus('12-1') },
        { id: '12-2', title: '12.2 三角形全等的判定', path: '/student/learn', status: getSimulatedStatus('12-2', ['12-1']) },
        { id: '12-3', title: '12.3 角的平分线的性质', path: '/student/learn', status: getSimulatedStatus('12-3', ['12-2']) },
        { id: '12-test', title: '第十二章 期中检测', path: '/student/unit-test', status: getSimulatedStatus('12-test', ['12-3']) }
      ]
    },
    {
      id: 'ch-13',
      num: '第十三章',
      title: '轴对称',
      type: 'geometry',
      status: 'locked',
      x: 65,
      y: 42,
      sections: [
        { id: '13-1', title: '13.1 轴对称', path: '/student/learn', status: getSimulatedStatus('13-1', ['12-test']) },
        { id: '13-2', title: '13.2 画轴对称图形', path: '/student/learn', status: getSimulatedStatus('13-2', ['13-1']) },
        { id: '13-test', title: '第十三章 单元检测', path: '/student/unit-test', status: getSimulatedStatus('13-test', ['13-2']) }
      ]
    },
    {
      id: 'ch-14',
      num: '第十四章',
      title: '整式的乘法与因式分解',
      type: 'algebra',
      status: 'locked',
      x: 82,
      y: 62,
      sections: [
        { id: '14-1', title: '14.1 整式的乘法', path: '/student/learn', status: getSimulatedStatus('14-1', ['13-test']) },
        { id: '14-2', title: '14.2 乘法公式', path: '/student/learn', status: getSimulatedStatus('14-2', ['14-1']) },
        { id: '14-3', title: '14.3 因式分解', path: '/student/learn', status: getSimulatedStatus('14-3', ['14-2']) },
        { id: '14-test', title: '第十四章 单元检测', path: '/student/unit-test', status: getSimulatedStatus('14-test', ['14-3']) }
      ]
    },
    {
      id: 'ch-15',
      num: '第十五章',
      title: '分式',
      type: 'algebra',
      status: 'locked',
      x: 92,
      y: 35,
      sections: [
        { id: '15-1', title: '15.1 分式', path: '/student/learn', status: getSimulatedStatus('15-1', ['14-test']) },
        { id: '15-2', title: '15.2 分式的运算', path: '/student/learn', status: getSimulatedStatus('15-2', ['15-1']) },
        { id: '15-3', title: '15.3 分式方程', path: '/student/learn', status: getSimulatedStatus('15-3', ['15-2']) },
        { id: '15-test', title: '第十五章 期末统考', path: '/student/unit-test', status: getSimulatedStatus('15-test', ['15-3']) }
      ]
    }
  ];

  // Re-compute chapter status on the fly based on sections
  chapters.forEach(ch => {
    const allSecMet = ch.sections.every(s => s.status === 'completed');
    const anySecMetOrCurrent = ch.sections.some(s => s.status === 'completed' || s.status === 'current');
    if (allSecMet) ch.status = 'completed';
    else if (anySecMetOrCurrent) ch.status = 'current';
    else ch.status = 'locked';
  });

  // Default selection to 第十二章 (the main active chapter) or the current one
  const [selectedChapter, setSelectedChapter] = useState<ChapterNode>(
    chapters.find(c => c.id === 'ch-12') || chapters[0]
  );

  const activeMistakesCount = mistakes.length;

  const handleSublevelClick = (task: SectionNode) => {
    if (task.status === 'locked') {
      setErrorNotice(`「${task.title}」是锁定关卡，请先按顺序完成前面的学习！`);
      setTimeout(() => setErrorNotice(null), 3000);
      return;
    }

    // Only update the resume coordinate if we are advancing the 'current' active node.
    // If it's a completed node, the user is just reviewing, so we preserve the existing breakthrough point.
    if (task.status === 'current') {
      saveResumePoint(task.path, task.title);
    }

    // If there are previous mistakes and we are stepping into a new or current section,
    // force review first to ensure errors are cleared.
    if (task.status === 'current' && activeMistakesCount > 0) {
      navigate('/student/review');
      return;
    }

    // Otherwise, go directly to the learning node
    navigate(task.path);
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-slate-900 flex flex-col justify-between p-6 md:p-12 font-sans relative overflow-hidden">
      {/* Background soft eyecare atmosphere details */}
      <div className="absolute top-0 right-0 w-[450px] h-[450px] bg-[#F59E0B]/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-40 left-0 w-[400px] h-[400px] bg-[#2563EB]/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-6xl w-full mx-auto flex-1 flex flex-col justify-between">
        {/* Simplified and polished Header */}
        <header className="flex items-center gap-4 border-b border-slate-100 pb-5">
          <button 
            onClick={() => navigate('/student/disciplines')}
            className="p-2.5 rounded-full bg-white border border-slate-200 shadow-sm hover:bg-slate-50 transition-colors text-slate-600 focus:outline-none"
            title="返回描述"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="text-sm font-semibold tracking-wide text-brand-primary uppercase">
              {currentSubject || '数学'}
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              初二人教版上册数学
            </h1>
          </div>
        </header>

        {errorNotice && (
          <div className="my-3 max-w-xl mx-auto bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-xs text-center font-medium shadow-sm">
            {errorNotice}
          </div>
        )}

        {/* Dynamic single visual canvas structure */}
        <main className="flex-1 my-6 flex flex-col items-stretch">
          
          <div className="w-full bg-[#0c1424] rounded-3xl relative p-6 border border-slate-800 shadow-inner overflow-hidden flex flex-col justify-between min-h-[460px] md:min-h-[520px]">
            {/* Ambient galaxy dark grid overlay */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-900 via-[#0c1424] to-[#060a12] pointer-events-none"></div>

            {/* Svg lines for sequential star link paths */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
              <line 
                x1="15%" y1="46%" 
                x2="42%" y2="50%" 
                stroke="#38bdf8" 
                strokeWidth="2.5" 
                strokeDasharray="6 4"
                opacity="0.7"
              />
              <line 
                x1="42%" y1="50%" 
                x2="65%" y2="42%" 
                stroke="#64748b" 
                strokeWidth="2" 
                strokeDasharray="5 5"
                opacity="0.3"
              />
              <line 
                x1="65%" y1="42%" 
                x2="82%" y2="62%" 
                stroke="#64748b" 
                strokeWidth="2" 
                strokeDasharray="5 5"
                opacity="0.2"
              />
              <line 
                x1="82%" y1="62%" 
                x2="92%" y2="35%" 
                stroke="#64748b" 
                strokeWidth="2" 
                strokeDasharray="5 5"
                opacity="0.2"
              />
            </svg>

            {/* Galaxy Coordinate Planets nodes */}
            <div className="absolute inset-0 z-10">
              {chapters.map((ch) => {
                const isSelected = selectedChapter.id === ch.id;
                const isCompleted = ch.status === 'completed';
                const isLocked = ch.status === 'locked';
                const isCh12 = ch.id === 'ch-12'; // The extreme focus chapter

                return (
                  <button
                    key={ch.id}
                    onClick={() => setSelectedChapter(ch)}
                    style={{ left: `${ch.x}%`, top: `${ch.y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group focus:outline-none"
                  >
                    {/* Glowing effect ring behind Chapter 12 */}
                    <span className={`absolute -inset-6 rounded-full blur-md transition-all opacity-45 ${
                      isCh12 
                        ? 'bg-amber-500 scale-125 animate-pulse' 
                        : isSelected 
                        ? 'bg-cyan-500 scale-110' 
                        : isCompleted 
                        ? 'bg-emerald-500/40 hover:scale-105' 
                        : 'group-hover:bg-slate-700/20'
                    }`}></span>

                    {/* Variable size round star circle node */}
                    <div className={`rounded-full flex flex-col items-center justify-center border-2 shadow-lg transition-all transform duration-300 relative z-20 ${
                      isCh12 
                        ? 'w-16 h-16 bg-[#162238] border-amber-400 text-amber-300 scale-110 drop-shadow-[0_0_12px_rgba(245,158,11,0.5)]'
                        : isSelected 
                        ? 'w-11 h-11 bg-[#1e293b] text-cyan-400 border-cyan-400'
                        : isCompleted
                        ? 'w-10 h-10 bg-[#064e3b] text-emerald-400 border-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.3)]'
                        : 'w-10 h-10 bg-[#182030] text-slate-600 border-slate-800'
                    }`}>
                      {isLocked ? (
                        <Lock className="w-4 h-4 text-slate-600" />
                      ) : (
                        <span className={`font-mono font-black ${isCh12 ? 'text-xl' : 'text-sm'}`}>
                          {ch.id.replace('ch-', '')}
                        </span>
                      )}
                      
                      {isCompleted && (
                        <div className="absolute -bottom-1 -right-1 bg-emerald-500 rounded-full text-white p-0.5 shadow-sm border border-[#064e3b]">
                          <CheckCircle className="w-3 h-3" />
                        </div>
                      )}
                    </div>

                    {/* Chapter title directly underneath node */}
                    <div className="absolute pt-2 left-1/2 -translate-x-1/2 whitespace-nowrap pointer-events-none">
                      <div className={`px-2 py-0.5 rounded text-[10px] md:text-[11px] font-bold shadow transition-colors ${
                        isCh12
                          ? 'bg-amber-950/90 text-amber-300 border border-amber-500/40'
                          : isSelected 
                          ? 'bg-slate-900 text-cyan-400 border border-cyan-500/30' 
                          : 'bg-[#151f32]/90 text-slate-400 border border-slate-800'
                      }`}>
                        {ch.title}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Embedded elegant tasks sub-navigation workflow container inside bottom of star area */}
            <div className="relative z-20 mt-auto bg-slate-950/80 backdrop-blur-md rounded-2xl p-4 border border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fade-in">
              <div className="flex-shrink-0">
                <span className="text-[10px] font-bold tracking-tight bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                  {selectedChapter.num}
                </span>
                <h3 className="text-sm font-bold text-slate-200 mt-1">{selectedChapter.title}</h3>
              </div>
              
              <div className="flex flex-wrap md:flex-nowrap gap-2 items-center flex-1 justify-end">
                {selectedChapter.sections.map((section) => {
                  const isTaskCompleted = section.status === 'completed';
                  const isTaskLocked = section.status === 'locked';
                  return (
                    <button
                      key={section.id}
                      onClick={() => handleSublevelClick(section)}
                      disabled={isTaskLocked}
                      className={`text-xs px-3.5 py-2 rounded-xl border flex items-center gap-1.5 transition-all select-none font-medium ${
                        isTaskCompleted
                          ? 'bg-emerald-950/40 border-emerald-900/60 text-emerald-400 hover:bg-emerald-950/60'
                          : isTaskLocked
                          ? 'bg-slate-900/35 border-slate-900 text-slate-600 cursor-not-allowed opacity-35'
                          : 'bg-[#ff7b39] hover:bg-[#e46425] text-white border-transparent shadow shadow-orange-500/30 font-bold animate-pulse'
                      }`}
                    >
                      {isTaskCompleted ? (
                        <CheckCircle className="w-3.5 h-3.5" />
                      ) : isTaskLocked ? (
                        <Lock className="w-3.5 h-3.5" />
                      ) : (
                        <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                      )}
                      <span>{section.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}
