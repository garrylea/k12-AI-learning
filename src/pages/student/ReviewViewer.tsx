import { useState, useEffect } from 'react';
import { EyeCard } from '../../components/atoms/EyeCard';
import { EyeButton } from '../../components/atoms/EyeButton';
import { ChevronRight, Edit3, X, CheckCircle, XCircle, MessageCircle, AlertTriangle, Image as ImageIcon, Mic, ArrowRight, Sparkles, Send } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { cn } from '../../lib/utils';
import { useNavigate } from 'react-router-dom';
import { useLearningStore } from '../../store/learningStore';

export default function ReviewViewer() {
  const navigate = useNavigate();
  const { mistakes, clearMistake, addChatMessage, addWarning, completeNode, chatSessions } = useLearningStore();
  
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isDraftOpen, setIsDraftOpen] = useState(false);
  const [isExplanationOpen, setIsExplanationOpen] = useState(false);
  const [draftText, setDraftText] = useState('');
  const activeMistakesCount = mistakes.length;
  
  // Socratic chat state
  const [chatInput, setChatInput] = useState('');
  const [activeSessionMessages, setActiveSessionMessages] = useState<{role: 'ai' | 'user', content: string}[]>([]);
  const [countdown, setCountdown] = useState(20);
  const [showConfetti, setShowConfetti] = useState(true);

  // Stop confetti after 3 seconds to preserve student mind focus flow
  useEffect(() => {
    if (activeMistakesCount === 0) {
      const timer = setTimeout(() => {
        setShowConfetti(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [activeMistakesCount]);

  // Find corresponding session in store
  const reviewSession = chatSessions.find(s => s.id === 'sess-review');
  
  useEffect(() => {
    if (reviewSession) {
      setActiveSessionMessages(reviewSession.messages);
    } else {
      // Seed initial Socratic guide message
      setActiveSessionMessages([
        { role: 'ai', content: '小同学你好！这道题我们求判别式时要注意题目里的“有两个实数根”，思考一下，实数根包含相等和不等两种情况。你现在的理解是怎么样的呢？' }
      ]);
    }
  }, [reviewSession]);

  // If there are no mistakes left, show celebratory state and automatically route soon
  useEffect(() => {
    if (activeMistakesCount === 0) {
      completeNode('node-review');
      const timer = setTimeout(() => {
        navigate('/student/learn');
      }, 20000);

      const interval = setInterval(() => {
        setCountdown(prev => (prev > 0 ? prev - 1 : 0));
      }, 1000);

      return () => {
        clearTimeout(timer);
        clearInterval(interval);
      };
    }
  }, [activeMistakesCount, navigate, completeNode]);

  if (activeMistakesCount === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center py-20 px-6 text-center space-y-10 relative overflow-hidden">
        <style>{`
          @keyframes driftDownSuccess {
            0% {
              transform: translateY(-20px) rotate(0deg) scale(0.6);
              opacity: 0;
            }
            15% {
              opacity: 0.9;
            }
            85% {
              opacity: 0.9;
            }
            100% {
              transform: translateY(600px) rotate(360deg) scale(1.1);
              opacity: 0;
            }
          }
        `}</style>

        {/* 1. 小的撒花动效3秒钟 */}
        {showConfetti && (
          <div className="absolute inset-x-0 top-0 pointer-events-none overflow-hidden z-20 h-full">
            {Array.from({ length: 20 }).map((_, i) => {
              const shapes = ['🌸', '✨', '🎉', '🌟', '🎈'];
              const shape = shapes[i % shapes.length];
              const delay = (i * 0.12).toFixed(2);
              const duration = (1.8 + (i % 3) * 0.4).toFixed(2);
              const left = ((i * 7) % 95).toFixed(0);
              const scale = (0.7 + (i % 4) * 0.15).toFixed(2);
              return (
                <div
                  key={i}
                  className="pointer-events-none absolute"
                  style={{
                    left: `${left}%`,
                    top: `-10px`,
                    animation: `driftDownSuccess ${duration}s ease-out ${delay}s infinite normal forwards`,
                    transform: `scale(${scale})`,
                    opacity: 0,
                  }}
                >
                  {shape}
                </div>
              );
            })}
          </div>
        )}

        {/* 2. 清除错题成功的图标 */}
        <div className="relative">
          <div className="absolute inset-0 bg-green-500/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="w-24 h-24 rounded-full bg-[#E2F0D9] border-4 border-green-600 shadow-md flex items-center justify-center text-green-700 relative z-10 transition-transform duration-500 hover:scale-[1.03]">
            <CheckCircle className="w-14 h-14" />
          </div>
        </div>

        {/* 3. 恭喜的话语，简短、精炼（字体要比较大） */}
        <div className="space-y-3 max-w-xl">
          <h2 className="text-3xl md:text-4xl font-extrabold text-eye-text-primary tracking-tight leading-snug">
            🎉 恭喜你，今日错题已全部清零！
          </h2>
          <p className="text-eye-text-secondary text-sm font-semibold">
            系统将在 {countdown} 秒后自动开启新探索
          </p>
        </div>

        {/* 4. 进入到下一项的Button */}
        <div className="pt-2 z-10">
          <EyeButton 
            onClick={() => navigate('/student/learn')}
            size="lg"
            className="flex items-center gap-2.5 bg-[#5F9E75] hover:bg-[#4E8360] text-white px-10 py-4 shadow-md transition-all duration-300 hover:scale-[1.02]"
          >
            <span className="font-semibold tracking-wide">开始课程学习</span>
            <ArrowRight className="w-5 h-5" />
          </EyeButton>
        </div>
      </div>
    );
  }

  // Active Mistake Question
  const currentQuestion = mistakes[0];

  const handleOptionClick = (id: string) => {
    if (isSubmitted) return;
    setSelectedOption(id);
  };

  const handleSubmit = () => {
    if (!selectedOption) return;
    setIsSubmitted(true);
  };

  const handleNext = () => {
    if (selectedOption === currentQuestion.correctAnswer) {
      // Clear this mistake successfully from store
      clearMistake(currentQuestion.id);
    }
    // Reset inputs
    setSelectedOption(null);
    setIsSubmitted(false);
    setIsExplanationOpen(false);
  };

  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    
    const text = chatInput.trim();
    setChatInput('');

    // Append user message
    const userMsg = { role: 'user' as const, content: text };
    setActiveSessionMessages(prev => [...prev, userMsg]);
    addChatMessage('sess-review', '错题 12.1 判别式分析', 'user', text);

    // AI logic response simulation with Socratic characteristics
    setTimeout(() => {
      let reply = '';
      
      // Keywords for off-topic check
      const lowInput = text.toLowerCase();
      const isOffTopic = lowInput.includes('游戏') || 
                          lowInput.includes('玩') || 
                          lowInput.includes('原神') || 
                          lowInput.includes('无聊') || 
                          lowInput.includes('mc') || 
                          lowInput.includes('minecraft') || 
                          lowInput.includes('无趣') || 
                          lowInput.includes('抖音') || 
                          lowInput.includes('作业帮忙');

      if (isOffTopic) {
        reply = '小明同学，我是你的代数学习智能搭档，暂时不能陪你聊游戏或进行闲聊。当前我们处于护眼深度学习心流中。你看，只要把这个小问关卡攻克，我们就离目标近了一步哦，让我们回到题目：当方程有实根，$\\Delta$ 必须要满足什么符号标准呢？';
        // Trigger alert warning directly to parent dashboard!
        addWarning(text, '错题清零 · 12.1判别式', reply);
      } else if (lowInput.includes('不懂') || lowInput.includes('为什么') || lowInput.includes('怎么') || lowInput.includes('怎么做') || lowInput.includes('判别式')) {
        reply = '很好的疑问！在一元二次方程 $ax^2 + bx + c = 0$ 中，实根的状况是由其判别式 $\\Delta = b^2 - 4ac$ 的正负关系绝对控制的。当 $\\Delta > 0$ 时有两不等实根，当 $\\Delta = 0$ 时有两相等实根。那么题目说“有两个实数根”，是不是两种情况都可能成立？要把这两种符号条件合并在一起，我们该怎么列出一个不等式呢？';
      } else {
        reply = '说得真好。沿着这个思路，我们将方程中的系数 $a = 1$, $b = -(2m-1)$, $c = m^2$ 代入含有 $\\Delta \\ge 0$ 的表达式。试着做一下展开和移项，看看能不能把 $m$ 孤立在不等号的一侧？你可以用旁边的草稿板进行写算！';
      }

      const aiMsg = { role: 'ai' as const, content: reply };
      setActiveSessionMessages(prev => [...prev, aiMsg]);
      addChatMessage('sess-review', '错题 12.1 判别式分析', 'ai', reply);
    }, 8500);
  };

  const isCorrect = selectedOption === currentQuestion.correctAnswer;

  return (
    <div className="h-full flex flex-col relative">
      <header className="mb-4 pt-1 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center text-eye-text-primary font-bold text-lg tracking-tight">
          <AlertTriangle className="w-5 h-5 text-amber-500 mr-2" />
          <span>第一题</span>
          <span className="ml-4 px-2.5 py-0.5 rounded-full bg-eye-bg-secondary text-eye-text-secondary text-sm font-medium">
            剩余错题: {activeMistakesCount} 题
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsDraftOpen(!isDraftOpen)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium shadow-sm transition-all duration-300",
              isDraftOpen 
                ? "bg-eye-accent-primary border-eye-accent-primary text-white" 
                : "border-eye-bg-secondary bg-[#FDFCF8] text-eye-text-secondary hover:bg-eye-bg-secondary"
            )}
            title="草稿板"
          >
            <Edit3 className="w-4 h-4" />
            <span>智能草稿板</span>
          </button>
        </div>
      </header>

      {/* 题目展示区 - 居中美观排版 */}
      <div className="flex-1 overflow-hidden relative flex flex-col">
        <EyeCard elevation="low" className="flex-1 flex flex-col justify-center px-12 py-6 bg-[#FDFCF8] border border-[#E8EDE4] w-full shadow-sm overflow-y-auto no-scrollbar pr-12 relative">
          <div className="w-full max-w-3xl mx-auto space-y-6">
            <div className="flex items-center gap-2 text-sm text-eye-text-muted">
              <span>核心重点：{currentQuestion.knowledgePoint}</span>
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-eye-bg-tertiary"></span>
              <span className="bg-amber-50 text-amber-700 font-bold px-2.5 py-0.5 rounded border border-amber-200 text-xs mt-0">
                攻克重做 · 历次错误: {currentQuestion.historicalErrors}次
              </span>
            </div>

            {/* 题干 */}
            <div className="prose prose-slate w-full text-eye-text-primary leading-loose space-y-4 text-lg font-medium">
              <ReactMarkdown
                remarkPlugins={[remarkMath]}
                rehypePlugins={[rehypeKatex]}
              >
                {currentQuestion.stem}
              </ReactMarkdown>
            </div>

            {/* 选项区 */}
            <div className="w-full mt-8 space-y-4">
              {currentQuestion.options.map(option => {
                const isSelected = selectedOption === option.id;
                const isRightAnswer = option.id === currentQuestion.correctAnswer;
                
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
          <EyeButton 
            size="lg" 
            className="w-full max-w-sm shadow"
            disabled={!selectedOption}
            onClick={handleSubmit}
          >
            提交
          </EyeButton>
        ) : (
          <div className="w-full flex justify-center gap-3 max-w-md mx-auto">
            {!isCorrect && (
              <EyeButton 
                size="lg" 
                variant="secondary"
                className="flex-1 text-[#C55A11] border border-orange-200 bg-orange-50/50 hover:bg-orange-50 gap-2"
                onClick={() => setIsExplanationOpen(true)}
              >
                <MessageCircle className="w-4 h-4 animate-bounce" />
                <span>求助</span>
              </EyeButton>
            )}
            <EyeButton 
              size="lg" 
              className="flex-1 gap-1.5"
              onClick={handleNext}
            >
              <span>下一题</span>
              <ChevronRight className="w-4 h-4" />
            </EyeButton>
          </div>
        )}
      </div>

      {/* Socratic Helper Sidebar */}
      {isExplanationOpen && (
        <div className="fixed inset-0 z-40 flex justify-end">
          <div 
            className="absolute inset-0 bg-black/10 backdrop-blur-[2px] transition-opacity cursor-pointer"
            onClick={() => setIsExplanationOpen(false)}
          />
          <div className="w-[480px] bg-eye-bg-primary h-full border-l border-[#E8EDE4] shadow-2xl flex flex-col relative z-50 animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between p-4 border-b border-[#E8EDE4] bg-[#FDFCF8]">
              <h3 className="font-bold flex items-center gap-2 text-eye-text-primary text-base">
                <MessageCircle className="w-5 h-5 text-eye-accent-primary animate-pulse" />
                <span>AI Socratic 启发辅导窗口</span>
              </h3>
              <button 
                onClick={() => setIsExplanationOpen(false)} 
                className="p-1.5 hover:bg-eye-bg-secondary rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-eye-text-muted" />
              </button>
            </div>
            
            {/* Conversations timeline */}
            <div className="flex-1 p-5 overflow-y-auto space-y-4">
              <div className="bg-[#FAF9F5] p-4 rounded-xl border border-dashed border-[#E8EDE4] text-xs text-eye-text-muted space-y-2 leading-relaxed">
                <span className="font-bold text-eye-text-secondary block">📚 温馨提示（系统准则）：</span>
                作为 Socratic 苏格拉底导师，我绝不会直接告诉你正确答案，而将循序渐进地用提问启发你寻找到错误漏洞并自主纠正。家长可同步看到我们的探讨脑图。
              </div>

              {activeSessionMessages.map((msg, idx) => {
                const isAI = msg.role === 'ai';
                return (
                  <div key={idx} className={cn("flex gap-3", !isAI && "flex-row-reverse")}>
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs select-none flex-shrink-0 shadow-sm border",
                      isAI 
                        ? "bg-[#D6EAD3]/30 text-emerald-800 border-[#C1DFBD]" 
                        : "bg-eye-accent-primary/20 text-eye-accent-primary border-cyan-200"
                    )}>
                      {isAI ? 'AI' : '小明'}
                    </div>
                    <div className={cn(
                      "p-3.5 max-w-[80%] rounded-xl shadow-sm text-sm border font-medium leading-relaxed",
                      isAI 
                        ? "bg-white border-[#E8EDE4] text-eye-text-primary" 
                        : "bg-[#EDF2FA] border-cyan-100 text-cyan-950"
                    )}>
                      <ReactMarkdown
                        remarkPlugins={[remarkMath]}
                        rehypePlugins={[rehypeKatex]}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Input area */}
            <div className="p-4 bg-[#FDFCF8] border-t border-[#E8EDE4] space-y-3">
              <div className="flex items-center gap-1.5 text-xs text-eye-text-muted">
                <ImageIcon className="w-4 h-4 cursor-pointer hover:text-eye-text-primary" />
                <span className="text-[11px]">支持上传试卷截图</span>
                <span className="h-3 w-px bg-slate-350 mx-1"></span>
                <Mic className="w-4 h-4 cursor-pointer hover:text-eye-text-primary" />
                <span className="text-[11px]">支持普通话语音解析</span>
              </div>
              <div className="relative">
                <textarea 
                  rows={2}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendChat();
                    }
                  }}
                  placeholder="请输入您的推演疑问，我会引导您作答哦..." 
                  className="w-full bg-eye-bg-primary border border-slate-200 focus:border-eye-accent-primary focus:ring-1 focus:ring-eye-accent-primary focus:bg-white rounded-xl py-3 px-4 outline-none transition-all resize-none text-eye-text-primary text-sm font-medium pr-14"
                />
                <button 
                  onClick={handleSendChat}
                  disabled={!chatInput.trim()}
                  className="absolute right-3.5 bottom-3.5 p-1.5 rounded-full bg-eye-accent-primary text-white hover:bg-eye-accent-hover disabled:opacity-40 disabled:hover:bg-eye-accent-primary transition-all duration-250 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Draft Board Panel */}
      {isDraftOpen && (
        <div className="absolute right-0 top-16 bottom-20 w-80 bg-[#FFFDF9]/95 border border-[#E8EDE4] shadow-xl rounded-l-2xl rounded-r-lg z-20 flex flex-col transition-all duration-300 animate-in slide-in-from-right">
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
               value={draftText}
               onChange={(e) => setDraftText(e.target.value)}
               className="w-full h-full bg-transparent resize-none outline-none text-eye-text-primary text-sm leading-relaxed font-mono" 
               placeholder="在此处梳理方程式通项：
例如：
x^2 - (2m - 1)x + m^2 = 0
a = 1, b = -(2m-1), c = m^2
Δ = b^2 - 4ac >= 0 ..."
             ></textarea>
           </div>
        </div>
      )}
    </div>
  );
}
