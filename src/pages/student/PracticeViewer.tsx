import { useState, useEffect } from 'react';
import { EyeCard } from '../../components/atoms/EyeCard';
import { EyeButton } from '../../components/atoms/EyeButton';
import { ChevronRight, Clock, Edit3, X, CheckCircle, XCircle, MessageCircle, Sparkles, BookOpen, ChevronLeft } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { cn } from '../../lib/utils';
import { useNavigate } from 'react-router-dom';
import { useLearningStore } from '../../store/learningStore';

interface PracticeQuestion {
  id: string;
  stem: string;
  options: { id: string; content: string }[];
  correctAnswer: string;
  hints: string[];
  explanation: string;
  kPoint: string;
}

const PRACTICE_POOL: PracticeQuestion[] = [
  {
    id: 'pq-1',
    stem: '已知关于 $x$ 的方程 $x^2 - 3x + 2 = 0$ 的两个实数根为 $x_1, x_2$，则两实根之和 $x_1 + x_2$ 的值为（　　）',
    options: [
      { id: 'A', content: '$-3$' },
      { id: 'B', content: '$3$' },
      { id: 'C', content: '$-2$' },
      { id: 'D', content: '$2$' },
    ],
    correctAnswer: 'B',
    hints: [
      '第一重探索：先在草稿纸上找出方程的各项系数：$a = 1$, $b = -3$, $c = 2$。',
      '第二重探索：思考在自学关卡中见到的“韦达定理”。两根之和的公式与 $a, b$ 有什么对应关系？',
      '递进提示：公式为 $x_1 + x_2 = -\\frac{b}{a}$。当把有负号的 $b = -3$ 代入计算时，要注意分子正负号相消哦！'
    ],
    explanation: `
根据韦达定理（根与系数关系）：
对于 $ax^2 + bx + c = 0$，有 $x_1 + x_2 = -\\frac{b}{a}$。

本题中 $a=1, b=-3$。
代入得 $x_1 + x_2 = -\\frac{-3}{1} = 3$。
故选择 **B**。
    `,
    kPoint: '韦达定理求根和'
  },
  {
    id: 'pq-2',
    stem: '已知一元二次方程 $2x^2 + 5x - 3 = 0$ 的两个根为 $x_1, x_2$，则两实根之积 $x_1 \\cdot x_2$ 的值为（　　）',
    options: [
      { id: 'A', content: '$\\frac{5}{2}$' },
      { id: 'B', content: '$-\\frac{5}{2}$' },
      { id: 'C', content: '$-\\frac{3}{2}$' },
      { id: 'D', content: '$-3$' },
    ],
    correctAnswer: 'C',
    hints: [
      '第一重探索：先找出方程的二次项系数 $a = 2$，一次项系数 $b = 5$，和常数项 $c = -3$。',
      '第二重探索：回顾韦达定理中关于两根之积的定理。两根相乘所得积与常数项 $c$ 有什么比例关系？',
      '递进提示：公式为 $x_1 \\cdot x_2 = \\frac{c}{a}$。将 $c = -3$ 和 $a = 2$ 直接带入，仔细求其比重，选 C。'
    ],
    explanation: `
根据韦达定理：
两实数根之积的值为 $x_1 \\cdot x_2 = \\frac{c}{a}$。

此处 $a = 2, c = -3$。
代入得 $x_1 \\cdot x_2 = -\\frac{3}{2}$。
故选择 **C**。
    `,
    kPoint: '韦达定理求两根之积'
  }
];

export default function PracticeViewer() {
  const navigate = useNavigate();
  const { completeNode, completeSection } = useLearningStore();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isDraftOpen, setIsDraftOpen] = useState(false);
  const [draftContent, setDraftContent] = useState('');
  
  // Controlled Hints state (Strict Hints Only - Principle 5)
  const [isHintsOpen, setIsHintsOpen] = useState(false);
  const [visibleHintIndex, setVisibleHintIndex] = useState(0);
  
  // Classroom timer simulation
  const [timeLeft, setTimeLeft] = useState(540); // 9 minutes

  useEffect(() => {
    if (timeLeft <= 0) return;
    const interval = setInterval(() => {
      setTimeLeft(t => t - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timeLeft]);

  const activeQuestion = PRACTICE_POOL[currentIndex];
  const isCorrect = selectedOption === activeQuestion.correctAnswer;

  const handleOptionClick = (id: string) => {
    if (isSubmitted) return;
    setSelectedOption(id);
  };

  const handleSubmit = () => {
    if (!selectedOption) return;
    setIsSubmitted(true);
  };

  const handleNext = () => {
    // If it's the last question, complete practice and route to unit test unlock
    if (currentIndex === PRACTICE_POOL.length - 1) {
      completeNode('node-practice');
      completeSection('12-2'); // Hardcoded unlock for '12-2' logic in Level Map prototype
      navigate('/student/level-map');
    } else {
      // Go to next question
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsSubmitted(false);
      setIsHintsOpen(false);
      setVisibleHintIndex(0);
    }
  };

  const handleShowMoreHint = () => {
    if (visibleHintIndex < activeQuestion.hints.length - 1) {
      setVisibleHintIndex(prev => prev + 1);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="h-full flex flex-col relative font-sans">
      <header className="mb-4 pt-1 flex items-center justify-between flex-shrink-0 relative z-10">
        <div className="flex items-center text-eye-text-primary font-bold text-lg tracking-tight">
          <span>课堂练习强化巩固</span>
          <span className="ml-4 px-2.5 py-0.5 rounded-full bg-eye-bg-secondary text-eye-text-secondary text-xs">
            当前：第 {currentIndex + 1} / {PRACTICE_POOL.length} 题
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center text-xs text-eye-text-secondary bg-[#FDFCF8] px-3.5 py-1.5 rounded-full border border-[#E8EDE4] shadow-sm">
            <Clock className="w-3.5 h-3.5 mr-1.5 text-eye-accent-primary" />
            <span>建议用时 {formatTime(timeLeft)}</span>
          </div>
          <button 
            onClick={() => setIsDraftOpen(!isDraftOpen)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold shadow-sm transition-all duration-300",
              isDraftOpen 
                ? "bg-eye-accent-primary border-eye-accent-primary text-white" 
                : "border-eye-bg-secondary bg-[#FDFCF8] text-eye-text-secondary hover:bg-eye-bg-secondary"
            )}
            title="草稿板"
          >
            <Edit3 className="w-4 h-4" />
            <span>草稿板</span>
          </button>
        </div>
      </header>

      {/* Main core problem pane */}
      <div className="flex-1 overflow-hidden relative flex flex-col">
        <EyeCard elevation="low" className="flex-1 flex flex-col justify-center px-12 py-6 bg-[#FDFCF8] border border-[#E8EDE4] w-full shadow-sm overflow-y-auto no-scrollbar pr-12 relative">
          <div className="w-full max-w-3xl mx-auto space-y-6">
            <div className="text-xs text-eye-text-muted flex items-center gap-2">
              <span className="bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded border border-emerald-200">随堂测试题</span>
              <span>考查重点：{activeQuestion.kPoint}</span>
            </div>

            {/* Question Stem */}
            <div className="prose prose-slate w-full text-eye-text-primary leading-loose space-y-4 text-[17px] font-medium">
              <ReactMarkdown
                remarkPlugins={[remarkMath]}
                rehypePlugins={[rehypeKatex]}
              >
                {activeQuestion.stem}
              </ReactMarkdown>
            </div>

            {/* Options layout */}
            <div className="w-full mt-8 space-y-4">
              {activeQuestion.options.map(option => {
                const isSelected = selectedOption === option.id;
                const isRightAnswer = option.id === activeQuestion.correctAnswer;
                
                let stateClass = "border-transparent bg-[#F9F8F3] hover:bg-eye-bg-secondary cursor-pointer border";
                if (isSubmitted) {
                  if (isSelected && isRightAnswer) {
                    stateClass = "bg-eye-state-success border-green-500/30 cursor-default text-green-950 font-semibold";
                  } else if (isSelected && !isRightAnswer) {
                    stateClass = "bg-eye-state-error border-rose-500/30 cursor-default text-rose-950";
                  } else if (!isSelected && isRightAnswer) {
                    stateClass = "border-green-500/35 bg-transparent cursor-default opacity-85 text-green-950 font-semibold"; 
                  } else {
                    stateClass = "border-transparent bg-slate-50/20 opacity-50 cursor-default";
                  }
                } else if (isSelected) {
                  stateClass = "bg-[#EDF2FA] border-eye-accent-primary cursor-pointer text-cyan-950 font-semibold";
                }

                return (
                  <div 
                    key={option.id}
                    onClick={() => handleOptionClick(option.id)}
                    className={cn(
                      "flex items-center gap-4 px-6 py-4 rounded-eye transition-all duration-300 border-2",
                      stateClass,
                      !isSubmitted && "shadow-sm"
                    )}
                  >
                    <div className={cn(
                      "flex-shrink-0 w-8 h-8 rounded-full border flex items-center justify-center font-bold text-sm transition-all duration-200",
                      isSelected && !isSubmitted ? "border-eye-accent-primary text-eye-accent-primary bg-cyan-100/30" : "border-slate-300 text-eye-text-muted",
                      isSubmitted && isSelected && isRightAnswer && "border-green-600 text-green-700 bg-white",
                      isSubmitted && isSelected && !isRightAnswer && "border-rose-600 text-rose-700 bg-white",
                      isSubmitted && !isSelected && isRightAnswer && "border-green-600 text-green-700 bg-white",
                    )}>
                      {option.id}
                    </div>
                    
                    <div className="flex-1 prose prose-slate max-w-none text-eye-text-primary text-[17px]">
                      <ReactMarkdown
                        remarkPlugins={[remarkMath]}
                        rehypePlugins={[rehypeKatex]}
                      >
                        {option.content}
                      </ReactMarkdown>
                    </div>

                    {isSubmitted && isSelected && isRightAnswer && (
                      <CheckCircle className="w-5.5 h-5.5 text-green-600 flex-shrink-0" />
                    )}
                    {isSubmitted && isSelected && !isRightAnswer && (
                      <XCircle className="w-5.5 h-5.5 text-rose-600 flex-shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </EyeCard>
      </div>

      <div className="flex-shrink-0 flex justify-center py-4 bg-eye-bg-primary">
        {!isSubmitted ? (
          <div className="w-full flex justify-center gap-3 max-w-md mx-auto">
            <EyeButton 
              size="lg" 
              variant="secondary"
              className="flex-1 text-eye-accent-primary border border-cyan-100 bg-[#EDF2FA]/60 hover:bg-[#EDF2FA] gap-1.5"
              onClick={() => setIsHintsOpen(true)}
            >
              <MessageCircle className="w-4 h-4 text-eye-accent-primary animate-pulse" />
              <span>求助</span>
            </EyeButton>
            <EyeButton 
              size="lg" 
              className="flex-1 shadow"
              disabled={!selectedOption}
              onClick={handleSubmit}
            >
              提交
            </EyeButton>
          </div>
        ) : (
          <div className="w-full flex justify-center max-w-sm mx-auto">
            <EyeButton 
              size="lg" 
              className="w-full shadow gap-1.5"
              onClick={handleNext}
            >
              <span>下一题</span>
              <ChevronRight className="w-4 h-4" />
            </EyeButton>
          </div>
        )}
      </div>

      {/* Socratic Hint Sidebar (Strict Hints Only - Principle 5) */}
      {isHintsOpen && (
        <div className="fixed inset-0 z-40 flex justify-end">
          <div 
            className="absolute inset-0 bg-black/10 backdrop-blur-[2px] transition-opacity cursor-pointer"
            onClick={() => setIsHintsOpen(false)}
          />
          <div className="w-[450px] bg-[#FAF9F5] h-full border-l border-[#E8EDE4] shadow-2xl flex flex-col relative z-50 animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between p-4 border-b border-[#E8EDE4] bg-[#FDFCF8]">
              <h3 className="font-bold flex items-center gap-2 text-eye-text-primary text-sm tracking-wide">
                <Sparkles className="w-4.5 h-4.5 text-eye-accent-primary" />
                <span>受控苏格拉底思路启发（无答复输入）</span>
              </h3>
              <button 
                onClick={() => setIsHintsOpen(false)} 
                className="p-1.5 hover:bg-eye-bg-secondary rounded-full transition-colors"
              >
                <X className="w-4.5 h-4.5 text-eye-text-muted" />
              </button>
            </div>
            
            <div className="flex-1 p-5 overflow-y-auto space-y-5">
              <div className="bg-white p-4 rounded-xl border border-[#E8EDE4] text-xs leading-relaxed text-[#5F7D50] space-y-1">
                <span className="font-bold text-[#4B633F] block">🔒 练习受控说明：</span>
                根据“保护学生心流与测试公信力”的教学规则：在做练习时去除自由和随意地跟 AI 攀谈，防止投机直接获取现成答案。仅能以选择式点击提取苏格拉底引导思路：
              </div>

              {/* Incremental hint display card deck */}
              <div className="space-y-4 pt-2">
                {activeQuestion.hints.map((hint, idx) => {
                  if (idx > visibleHintIndex) return null;
                  return (
                    <div 
                      key={idx} 
                      className="bg-white p-4 rounded-xl shadow-sm border border-[#E8EDE4] animate-in fade-in slide-in-from-bottom duration-300 flex gap-3"
                    >
                      <div className="w-6 h-6 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold flex items-center justify-center flex-shrink-0 select-none">
                        {idx + 1}
                      </div>
                      <div className="text-sm font-medium text-eye-text-primary leading-relaxed">
                        <ReactMarkdown
                          remarkPlugins={[remarkMath]}
                          rehypePlugins={[rehypeKatex]}
                        >
                          {hint}
                        </ReactMarkdown>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Clue button footer (if any left) */}
            <div className="p-4 bg-white border-t border-[#E8EDE4] flex justify-center">
              {visibleHintIndex < activeQuestion.hints.length - 1 ? (
                <EyeButton 
                  size="md" 
                  onClick={handleShowMoreHint}
                  className="w-full bg-eye-accent-primary gap-1"
                >
                  <span>点击获取下一阶启发思路</span>
                  <ChevronRight className="w-4 h-4" />
                </EyeButton>
              ) : (
                <div className="text-xs text-center text-eye-text-muted font-semibold bg-emerald-50/50 py-2.5 px-4 rounded-full border border-emerald-100 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  已经提取全部思路级！快回到左侧依靠自己写算攻克吧。
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Scratch board */}
      {isDraftOpen && (
        <div className="absolute right-0 top-16 bottom-20 w-85 bg-[#FFFDF9]/95 border border-[#E8EDE4] shadow-xl rounded-l-2xl rounded-r-lg z-20 flex flex-col transition-all duration-300 animate-in slide-in-from-right">
           <div className="flex items-center justify-between p-4 border-b border-[#E8EDE4]">
             <h3 className="font-bold text-eye-text-secondary flex items-center gap-2 text-xs">
               <Edit3 className="w-4 h-4 text-eye-text-muted" />
               <span>眼护智能草稿画板</span>
             </h3>
             <button onClick={() => setIsDraftOpen(false)} className="text-eye-text-muted hover:text-eye-text-primary p-1 bg-eye-bg-secondary rounded-full transition-colors">
               <X className="w-4 h-4" />
             </button>
           </div>
           <div className="flex-1 p-4">
             <textarea 
               value={draftContent}
               onChange={(e) => setDraftContent(e.target.value)}
               className="w-full h-full bg-transparent resize-none outline-none text-eye-text-primary text-sm leading-relaxed font-mono" 
               placeholder="在此处进行系数计算与分部展开...
例如第一题中：
x^2 - 3x + 2 = 0
a = 1, b = -3
两根之和为 -b/a = -(-3)/1 = 3"
             ></textarea>
           </div>
        </div>
      )}
    </div>
  );
}
