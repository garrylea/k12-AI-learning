import { useState, useEffect } from 'react';
import { EyeCard } from '../../components/atoms/EyeCard';
import { EyeButton } from '../../components/atoms/EyeButton';
import { MessageCircle, CheckCircle, ChevronRight, ChevronLeft, X, Image as ImageIcon, Mic, BookOpen, Send, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { useNavigate } from 'react-router-dom';
import { useLearningStore } from '../../store/learningStore';
import { cn } from '../../lib/utils';

const TreasureHint = ({ children }: { children: React.ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="relative flex justify-center mt-4 mb-2 w-full">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="py-1.5 px-3 shadow-sm border border-[#E8EDE4] rounded-full bg-[#FAF9F5] text-eye-text-secondary text-xs font-medium flex items-center justify-center gap-1.5 hover:bg-white transition-colors"
      >
        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
        挖宝
      </button>
      
      {isOpen && (
        <div className="absolute bottom-full mb-3 left-0 z-[60] p-4 bg-[#FDFCF8] border border-amber-200/80 rounded-xl shadow-[0_10px_30px_rgba(0,0,0,0.08)] w-full animate-in fade-in slide-in-from-bottom-2 duration-200 text-left">
          <button 
            onClick={() => setIsOpen(false)}
            className="absolute top-2 right-2 text-slate-400 hover:bg-slate-100 rounded-full p-1 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
          <div className="flex gap-2.5 items-start">
            <Sparkles className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
            <div className="text-eye-text-primary text-[14px] font-normal pr-4 [&>p]:mb-0 [&>p]:leading-relaxed">
              {children}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const KNOWLEDGE_SLIDES = [
  {
    title: '【概念引入】一元二次方程的基本形式',
    content: `
我们已经掌握了一元一次方程（如 $3x + 2 = 0$）的解法。如果将未知数的最顶端指数提升为 2，它就演化成了**一元二次方程**。

在一元二次方程中，只含有一个未知数 $x$，并且未知数的最高次数是 2。它的**标准形式**规定为：

$$
ax^2 + bx + c = 0 \\quad (a \\neq 0)
$$

其中：
- $ax^2$ 称为**二次项**，其中 $a$ 是**二次项系数**。
- $bx$ 称为**一次项**，其中 $b$ 是**一次项系数**。
- $c$ 称为**常数项**。

---
> **思考练习：** 为什么定义里强调了二次项系数 $a$ 必须非零？如果 $a=0$，原方程还会是一个二次方程吗？试着理一理它的降级影响。
    `
  },
  {
    title: '【推导原理】配方法求通用解法',
    content: `
在数学推导中，为了求出这一类通用方程的数值解，我们不需要每一次都去瞎猜，而可以采用人类智慧凝聚的技法：**配方法**。

1. **同除二次系数：** 两边除以二次项系数 $a$ 得到：$x^2 + \\frac{b}{a}x + \\frac{c}{a} = 0$
2. **移走常数项：** $x^2 + \\frac{b}{a}x = -\\frac{c}{a}$

接下来的第3步，就是见证奇迹的时刻——我们要对左边的式子进行**完全配方**。
    `
  },
  {
    title: '【推导原理】核心步骤：加一次项系数一半的配方',
    content: `
承接上一步的方程式，我们来进行核心操作：

3. **加系数半平方：** 两边同时加上一次项系数一半的平方即 $(\\frac{b}{2a})^2$，使得左边凑成**完全平方式**！
$$
x^2 + \\frac{b}{a}x + \\left(\\frac{b}{2a}\\right)^2 = \\left(\\frac{b}{2a}\\right)^2 - \\frac{c}{a}
$$
$$
\\left(x + \\frac{b}{2a}\\right)^2 = \\frac{b^2 - 4ac}{4a^2}
$$

---
> **思考练习：** 看看等式右侧，分子 $b^2 - 4ac$ 的结果对最终开平方有什么限制呢？如果它是一个负数，左边的完全平方还能成立吗？
    `
  },
  {
    title: '【终极公式】求根公式',
    content: `
通过对配方公式两边开平方，我们得出了最经典的**求根公式**：

$$
x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a} \\quad (b^2 - 4ac \\ge 0)
$$

这其中，分号上方的根号部分 $b^2 - 4ac$ 被赋予了一个伟大的简记记号 $\\Delta$（读作 Delta），称为**根的判别式**。
    `
  },
  {
    title: '【终极公式】判别式定理',
    content: `
有了判别式 $\\Delta = b^2 - 4ac$，我们就可以快速判断方程实数根的情况：

- 当 **$\\Delta > 0$** 时，$x$ 有两个**互不相等的实数根**。
- 当 **$\\Delta = 0$** 时，开平方等于0，方程有**两个相等的实数根**，$x_1 = x_2 = -\\frac{b}{2a}$。
- 当 **$\\Delta < 0$** 时，在实数集范围内，负数无法开平方，因此方程**没有实数根**。

---
> **巩固练习：** 请在草稿本套算一下：方程 $x^2 - 4x + 4 = 0$ 对应的判别式 $\\Delta$ 究竟属于哪一种，方程有几个实根？
    `
  }
];

export default function KnowledgeViewer() {
  const navigate = useNavigate();
  const { completeNode, addChatMessage, addWarning, chatSessions } = useLearningStore();
  
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [activeSessionMessages, setActiveSessionMessages] = useState<{role: 'ai' | 'user', content: string}[]>([]);

  // Track chat connection with Store
  const learnSession = chatSessions.find(s => s.id === 'sess-learn');

  useEffect(() => {
    if (learnSession) {
      setActiveSessionMessages(learnSession.messages);
    } else {
      setActiveSessionMessages([
        { role: 'ai', content: '小同学！我是你的知识助学者，你可以向我提问本课时的原理推导（如：为什么一次项半平方是配方的核心步骤），我会对你发起启发提问哦！' }
      ]);
    }
  }, [learnSession]);

  const handleNextSlide = () => {
    if (currentSlideIndex < KNOWLEDGE_SLIDES.length - 1) {
      setCurrentSlideIndex(prev => prev + 1);
    }
  };

  const handlePrevSlide = () => {
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex(prev => prev - 1);
    }
  };

  const handleFinishLearning = () => {
    // Complete learn state inside central store
    completeNode('node-learn');
    navigate('/student/practice');
  };

  const handleSendChatMessage = () => {
    if (!chatInput.trim()) return;

    const text = chatInput.trim();
    setChatInput('');

    // Save student message in local state & store
    const userMsg = { role: 'user' as const, content: text };
    setActiveSessionMessages(prev => [...prev, userMsg]);
    addChatMessage('sess-learn', '12.2 一元二次方程解法求根推导', 'user', text);

    // AI responder with Socratic characteristics
    setTimeout(() => {
      let reply = '';
      const lowInput = text.toLowerCase();
      const isOffTopic = lowInput.includes('游戏') || 
                          lowInput.includes('玩') || 
                          lowInput.includes('卡池') || 
                          lowInput.includes('原神') || 
                          lowInput.includes('好无聊') || 
                          lowInput.includes('好烦') || 
                          lowInput.includes('动漫');

      if (isOffTopic) {
        reply = '小明同学，学习代数不仅能培养逻辑，也是在磨练沉静专注的大脑哦。游戏等娱乐活动在课后是很好的调剂，但现在我们要保持心流一致，试着思考：在公式中我们给二次项配常数，必须要加什么平方呢？';
        addWarning(text, '知识自学 · 12.2解法', reply);
      } else if (lowInput.includes('配方') || lowInput.includes('为什么加') || lowInput.includes('平方') || lowInput.includes('一半')) {
        reply = '很有深度的观察！我们知道完全平方公式是 $(x + k)^2 = x^2 + 2kx + k^2$。一次项系数是 $2k$，它的系数的一半就是 $k$，加上它一半的平方也就是 $k^2$，这样正好凑出了右边的三项，从而合并为左边的完全平方式了。你能指出我们展开中为什么要求 $a \\neq 0$ 吗？';
      } else if (lowInput.includes('判别式') || lowInput.includes('小于0') || lowInput.includes('无实根') || lowInput.includes('delta')) {
        reply = '因为求根公式中，判别式 $\\Delta = b^2 - 4ac$ 位于二次根号的内部（即 $\\sqrt{\\Delta}$）。在实数范围里，负数是不能开平方根的。因此一旦 $\\Delta < 0$，我们就根本无法套入求根计算，所以方程也就“无实根”。若此时我们需要它有唯一根，$\\Delta$ 该为多少？';
      } else {
        reply = '你的思路非常清晰，套用配方法展开确实能帮助理解其来源！接下来试着把这些推理记在脑子里，我们将一起套入练习题。有没有哪一步公式中正负号的展开需要我详细再提问题引导你做的？';
      }

      const aiMsg = { role: 'ai' as const, content: reply };
      setActiveSessionMessages(prev => [...prev, aiMsg]);
      addChatMessage('sess-learn', '12.2 一元二次方程解法求根推导', 'ai', reply);
    }, 700);
  };

  const isLastSlide = currentSlideIndex === KNOWLEDGE_SLIDES.length - 1;

  return (
    <div className="h-full flex flex-col relative">
      <header className="mb-4 pt-1 flex-shrink-0 flex items-center justify-between">
        <div>
          <div className="flex items-center text-xs text-eye-text-muted mb-1 font-medium">
            <span>代数知识层</span>
            <ChevronRight className="w-3.5 h-3.5 mx-1" />
            <span>一元二次方程解法</span>
          </div>
          <h1 className="text-xl font-bold text-eye-text-primary tracking-tight">12.2 知识自学与概念理解</h1>
        </div>
        
        {/* Progress slide indicator dot deck */}
        <div className="flex items-center gap-2.5 bg-[#FDFCF8] border border-[#E8EDE4] px-4 py-2 rounded-full shadow-sm text-xs text-eye-text-secondary font-bold">
          <BookOpen className="w-4 h-4 text-eye-accent-primary" />
          <span>通关进度：第 {currentSlideIndex + 1} / {KNOWLEDGE_SLIDES.length} 页</span>
        </div>
      </header>

      {/* Slide core content Card */}
      <div className="flex-1 overflow-hidden relative flex flex-col">
        <EyeCard elevation="low" className="flex-1 flex flex-col justify-center px-12 py-6 bg-[#FDFCF8] border border-[#E8EDE4] w-full shadow-sm relative overflow-y-auto no-scrollbar pr-12">
          <div className="w-full max-w-3xl mx-auto space-y-6">
            <h2 className="text-lg font-black tracking-tight text-eye-accent-primary flex items-center gap-2">
              <span className="w-1.5 h-4 bg-eye-accent-primary rounded-full"></span>
              {KNOWLEDGE_SLIDES[currentSlideIndex].title}
            </h2>

            <div className="prose prose-slate w-full text-eye-text-primary leading-loose space-y-4 text-[16px] font-medium border-t border-[#E8EDE4]/40 pt-4">
              <ReactMarkdown
                remarkPlugins={[remarkMath]}
                rehypePlugins={[rehypeKatex]}
                components={{
                  h3: ({node, ...props}) => <h3 className="text-[17px] font-bold mt-5 mb-2 text-eye-text-primary" {...props} />,
                  p: ({node, ...props}) => <p className="mb-4 text-[#3C4A35] leading-relaxed" {...props} />,
                  ul: ({node, ...props}) => <ul className="list-disc pl-6 mb-4 space-y-1.5 text-[#3C4A35]" {...props} />,
                  blockquote: ({node, ...props}) => <TreasureHint>{props.children}</TreasureHint>
                }}
              >
                {KNOWLEDGE_SLIDES[currentSlideIndex].content}
              </ReactMarkdown>
            </div>
          </div>

          {/* Floated Socratic ask trigger */}
          {!isChatOpen && (
            <button 
              onClick={() => setIsChatOpen(true)}
              className="absolute bottom-8 right-8 w-20 h-20 rounded-full bg-eye-accent-primary text-white flex flex-col items-center justify-center shadow-xl shadow-eye-accent-primary/40 hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 z-35 border-4 border-[#FDFCF8] group"
            >
              <MessageCircle className="w-6 h-6 mb-1 group-hover:scale-110 transition-transform duration-300" />
              <span className="font-semibold text-xs tracking-widest">思辨答疑</span>
            </button>
          )}
        </EyeCard>
      </div>

      {/* Page switcher controls Footer */}
      <div className="flex-shrink-0 flex items-center justify-between py-4 bg-eye-bg-primary gap-4">
        <EyeButton
          size="md"
          variant="secondary"
          onClick={handlePrevSlide}
          disabled={currentSlideIndex === 0}
          className="flex items-center gap-1.5 border border-slate-200"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>上一页</span>
        </EyeButton>

        {/* Dynamic sliding track indicators */}
        <div className="flex items-center gap-2">
          {KNOWLEDGE_SLIDES.map((_, idx) => (
            <div 
              key={idx} 
              className={cn(
                "h-2 rounded-full transition-all duration-300", 
                idx === currentSlideIndex ? "w-6 bg-eye-accent-primary" : "w-2 bg-eye-bg-secondary"
              )}
            />
          ))}
        </div>

        {!isLastSlide ? (
          <EyeButton
            size="md"
            onClick={handleNextSlide}
            className="flex items-center gap-1.5"
          >
            <span>下一页</span>
            <ChevronRight className="w-4 h-4" />
          </EyeButton>
        ) : (
          <EyeButton
            size="md"
            onClick={handleFinishLearning}
            className="flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800"
          >
            <CheckCircle className="w-4 h-4" />
            <span>我已读懂，开启针对练习</span>
          </EyeButton>
        )}
      </div>

      {/* Socratic Dialogue Side-drawer */}
      {isChatOpen && (
        <div className="fixed inset-0 z-40 flex justify-end">
          <div 
            className="absolute inset-0 bg-black/10 backdrop-blur-[2px] transition-opacity cursor-pointer"
            onClick={() => setIsChatOpen(false)}
          />
          <div className="w-[460px] bg-eye-bg-primary h-full border-l border-[#E8EDE4] shadow-2xl flex flex-col relative z-50 animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between p-4 border-b border-[#E8EDE4] bg-[#FDFCF8]">
              <h3 className="font-bold flex items-center gap-2 text-eye-text-primary text-base">
                <MessageCircle className="w-5 h-5 text-eye-accent-primary animate-pulse" />
                <span>知识概念思辨探究</span>
              </h3>
              <button 
                onClick={() => setIsChatOpen(false)} 
                className="p-1.5 hover:bg-eye-bg-secondary rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-eye-text-muted" />
              </button>
            </div>
            
            <div className="flex-1 p-5 overflow-y-auto space-y-4">
              <div className="bg-[#FAF9F5] p-4 rounded-xl border border-dashed border-[#E8EDE4] text-xs leading-relaxed text-eye-text-muted">
                <span className="font-bold text-eye-text-secondary block mb-1">💡 探究启发守则：</span>
                自主探究中，你可以要求我引导你在草稿本推演韦达定理的分母因子等。对话记录将对你和家长保持透明。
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

            <div className="p-4 bg-[#FDFCF8] border-t border-[#E8EDE4] space-y-3">
              <div className="relative">
                <textarea 
                  rows={2}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendChatMessage();
                    }
                  }}
                  placeholder="说出你的探究疑问（支持公式表达）..." 
                  className="w-full bg-eye-bg-primary border border-slate-200 focus:border-eye-accent-primary focus:ring-1 focus:ring-eye-accent-primary focus:bg-white rounded-xl py-3 px-4 outline-none transition-all resize-none text-eye-text-primary text-sm font-medium pr-14"
                />
                <button 
                  onClick={handleSendChatMessage}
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
    </div>
  );
}
