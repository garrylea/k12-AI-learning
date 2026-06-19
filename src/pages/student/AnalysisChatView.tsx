import { useState, useRef, useEffect } from 'react';
import { EyeCard } from '../../components/atoms/EyeCard';
import { EyeButton } from '../../components/atoms/EyeButton';
import { ChevronLeft, Send, User, Bot, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { cn } from '../../lib/utils';
import 'katex/dist/katex.min.css';
import { useLearningStore } from '../../store/learningStore';

export default function AnalysisChatView({ question, userAnswer, onBack }: { question: any; userAnswer: string; onBack: () => void }) {
  const { addChatMessage, addWarning, chatSessions } = useLearningStore();
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sync session log history or seed an initial Socratic greetings
  useEffect(() => {
    const sesId = `sess-test-${question.id}`;
    const testSession = chatSessions.find(s => s.id === sesId);
    if (testSession) {
      setMessages(testSession.messages);
    } else {
      setMessages([
        { id: 1, role: 'ai', content: `你好！在试卷中你在第这个题目选择了【${userAnswer}】，而本题的正确答案是【${question.correctAnswer}】。我们不妨先一起来找找错误原因好不好？你当时作答时，是怎么对它展开计算的呢？` }
      ]);
    }
  }, [question, userAnswer, chatSessions]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;

    const text = input.trim();
    setInput('');

    const sesId = `sess-test-${question.id}`;
    const userMsg = { id: Date.now(), role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    addChatMessage(sesId, `一元二次方程单元测试 - 错题 ${question.id} 讨论`, 'user', text);

    setTimeout(() => {
      let reply = '';
      const lowInput = text.toLowerCase();
      const isOffTopic = lowInput.includes('游戏') || 
                          lowInput.includes('玩') || 
                          lowInput.includes('卡池') || 
                          lowInput.includes('原神') || 
                          lowInput.includes('好无聊') || 
                          lowInput.includes('代写') || 
                          lowInput.includes('动漫');

      if (isOffTopic) {
        reply = '我们要严谨对待错题解析哦。考试中不妥协，课后我们也能踏踏实实。让我们回归到题目的解析步骤：这里有对方程式做移项或求判别式。思考一下对于一元二次方程，我们要如何提取公因式展开呢？';
        addWarning(text, `测试错题 · ${question.id}`, reply);
      } else if (lowInput.includes('移项') || lowInput.includes('公因式') || lowInput.includes('解法') || lowInput.includes('漏掉') || lowInput.includes('等于0')) {
        reply = '你注意到了很核心的细节！比如 $x^2 = 4x$ 这个方程，如果我们在方程两侧直接除以 $x$，就会下意识地把 $x=0$ 这个根弄丢了，因为我们无法保证除数非零。所以正确的操作是先把 $4x$ 移项到左侧：$x^2 - 4x = 0$。这样的话，提取公因式有什么好处呢？';
      } else if (lowInput.includes('不会') || lowInput.includes('不懂') || lowInput.includes('为什么') || lowInput.includes('解析')) {
        reply = '别气馁，我们一重重看。题目是 $x^2 - 6x - 5 = 0$ 进行配方。配方的核心是保持原式两边不变的同时，在含有 $x^2 - 6x$ 这一侧，加上一次项系数 $-6$ 一半的平方，也即加多少？你可以心算或写在草稿纸上回答我。';
      } else {
        reply = '说得太准确了！通过这一步，原方程的系数漏洞便被完美堵住了。在平时做一元二次方程题目时，判别式和移项都是极易犯错的地方，你现在对这个关键点是不是感觉豁然开朗了？';
      }

      setMessages(prev => [...prev, { id: Date.now(), role: 'ai', content: reply }]);
      addChatMessage(sesId, `一元二次方程单元测试 - 错题 ${question.id} 讨论`, 'ai', reply);
    }, 850);
  };

  return (
    <div className="h-full flex flex-col pt-2 animate-in fade-in zoom-in-95 duration-500">
      <header className="mb-4 flex items-center gap-4 flex-shrink-0">
        <button 
          onClick={onBack}
          className="p-2 -ml-2 rounded-full hover:bg-eye-bg-secondary text-eye-text-secondary transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-eye-text-primary font-bold text-lg tracking-tight">
          AI 错题解析与思辨辅导
        </div>
      </header>

      <div className="flex-1 min-h-0 flex gap-4 overflow-hidden">
        {/* Left Side: Question Context & Initial Analysis */}
        <div className="w-1/2 flex flex-col gap-4 overflow-y-auto no-scrollbar pr-2">
          <EyeCard className="p-6 bg-[#FDFCF8]">
            <h3 className="font-medium text-eye-text-secondary mb-4 text-xs flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-eye-accent-primary"></span>
              原题回顾
            </h3>
            <div className="prose prose-slate w-full text-eye-text-primary leading-loose space-y-4">
              <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                {question.stem}
              </ReactMarkdown>
            </div>
            <div className="mt-6 flex flex-col gap-3">
              {question.options.map((opt: any) => {
                const isSelected = opt.id === userAnswer;
                const isCorrect = opt.id === question.correctAnswer;
                return (
                  <div key={opt.id} className={cn(
                    "px-4 py-2 border rounded-eye text-sm flex items-center gap-3 border-2 transition-all duration-300",
                    isCorrect ? "bg-[#E2F0D9] border-green-500/30 text-[#2E7D32]" :
                    isSelected ? "bg-[#FCE4D6] border-rose-500/30 text-[#C62828]" :
                    "border-slate-100 bg-white text-eye-text-secondary opacity-75"
                  )}>
                    <span className="font-bold">{opt.id}.</span> 
                    <div className="prose prose-sm prose-slate text-eye-text-primary h-auto">
                      <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>{opt.content}</ReactMarkdown>
                    </div>
                    {isSelected && !isCorrect && <span className="ml-auto text-xs font-bold bg-rose-500/10 px-2 py-0.5 rounded text-rose-800">你的错选</span>}
                    {isCorrect && <span className="ml-auto text-xs font-bold bg-green-500/10 px-2 py-0.5 rounded text-green-800">标准答案</span>}
                  </div>
                );
              })}
            </div>
          </EyeCard>

          <EyeCard className="p-6 bg-[#FDFCF8] border border-slate-200 shadow-sm">
             <h3 className="font-medium text-eye-text-secondary mb-4 text-xs flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-eye-accent-primary"></span>
              详细参考解析
            </h3>
            <div className="prose prose-slate w-full text-[15px] leading-relaxed text-[#3C4A35]">
              <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                {question.analysis || '暂无详细文字解析。'}
              </ReactMarkdown>
            </div>
          </EyeCard>
        </div>

        {/* Right Side: Chat Interface */}
        <EyeCard className="w-1/2 flex flex-col overflow-hidden bg-[#FDFCF8] border border-slate-200 shadow-sm">
           <div className="p-4 border-b border-[#E8EDE4] flex items-center gap-2 bg-white">
             <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-300 flex items-center justify-center shadow-sm">
               <Bot className="w-4 h-4 text-emerald-800" />
             </div>
             <div>
               <div className="text-sm font-bold text-eye-text-primary">AI Socratic 辅导探究</div>
               <div className="text-xs text-eye-text-muted">实时苏格拉底解法疏导</div>
             </div>
           </div>

           <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div className="bg-[#FAF9F5] p-3.5 rounded-xl border border-dashed border-[#E8EDE4] text-xs leading-relaxed text-[#5F7D50] flex gap-1.5 Items-start">
                <Sparkles className="w-4 h-4 text-eye-accent-primary flex-shrink-0 mt-0.5 animate-spin" />
                <span>你刚刚在此题选错了。让我们通过对话剖析底层概念漏洞，我仍然不会给你现成公式，一起来拆解。</span>
              </div>

             {messages.map(msg => (
               <div key={msg.id} className={cn("flex gap-3", msg.role === 'user' ? "flex-row-reverse" : "flex-row")}>
                 <div className={cn(
                   "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold border shadow-sm",
                   msg.role === 'user' 
                     ? "bg-[#EDF2FA] text-cyan-800 border-cyan-100" 
                     : "bg-[#D6EAD3]/30 text-emerald-800 border-[#C1DFBD]"
                 )}>
                   {msg.role === 'user' ? '我' : 'AI'}
                 </div>
                 <div className={cn(
                   "max-w-[80%] px-4 py-2.5 rounded-xl text-sm leading-relaxed font-semibold",
                   msg.role === 'user' 
                    ? "bg-[#EDF2FA] text-cyan-950" 
                    : "bg-white border border-slate-200 text-eye-text-primary shadow-sm"
                 )}>
                   <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>{msg.content}</ReactMarkdown>
                 </div>
               </div>
             ))}
             <div ref={messagesEndRef} />
           </div>

           <div className="p-4 bg-white border-t border-[#E8EDE4]">
             <div className="flex items-center border border-slate-200 rounded-xl px-4 pt-1.5 pb-1.5 bg-[#FAF9F5] focus-within:border-eye-accent-primary focus-within:bg-white transition-all duration-300">
               <input 
                 value={input}
                 onChange={e => setInput(e.target.value)}
                 onKeyDown={e => {
                   if (e.key === 'Enter' && !e.shiftKey) {
                     e.preventDefault();
                     handleSend();
                   }
                 }}
                 placeholder="向 AI 倾诉或写出你的展开障碍..."
                 className="flex-1 bg-transparent border-none outline-none text-sm py-1.5 placeholder:text-eye-text-muted"
               />
               <button 
                onClick={handleSend}
                disabled={!input.trim()}
                className="w-8 h-8 rounded-full bg-eye-accent-primary text-white flex items-center justify-center hover:bg-eye-accent-hover disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
               >
                 <Send className="w-3.5 h-3.5 ml-0.5" />
               </button>
             </div>
           </div>
        </EyeCard>
      </div>
    </div>
  );
}
