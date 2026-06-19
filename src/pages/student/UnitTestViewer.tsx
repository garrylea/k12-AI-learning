import { useState, useEffect } from 'react';
import { EyeCard } from '../../components/atoms/EyeCard';
import { EyeButton } from '../../components/atoms/EyeButton';
import { ChevronRight, ChevronLeft, Clock, Edit3, X, CheckCircle, XCircle, Grid, Play, FileCheck, Search, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { cn } from '../../lib/utils';
import { useNavigate } from 'react-router-dom';
import AnalysisChatView from './AnalysisChatView';

export default function UnitTestViewer() {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  
  // testStatus enum: 'testing' | 'grading' | 'result' | 'analysis'
  const [testStatus, setTestStatus] = useState<'testing' | 'grading' | 'result' | 'analysis'>('testing');
  const [analyzingQuestion, setAnalyzingQuestion] = useState<any>(null);

  const [isDraftOpen, setIsDraftOpen] = useState(false);
  const [showSheet, setShowSheet] = useState(false);

  // MOCK DATA for Unit Test with analysis text
  const questions = [
    {
      id: 'q_u_1',
      type: 'single_choice',
      stem: '下列方程中，是一元二次方程的是（　　）',
      options: [
        { id: 'A', content: '$x^2 - 3y = 0$' },
        { id: 'B', content: '$x^2 + \\frac{1}{x} = 2$' },
        { id: 'C', content: '$x^2 - 2x + 1 = 0$' },
        { id: 'D', content: '$x^3 - x^2 = 0$' },
      ],
      correctAnswer: 'C',
      analysis: '一元二次方程的定义是：只含有一个未知数，并且未知数的最高次数是 2 的整式方程。\n- A选项含有两个未知数，是二元二次方程；\n- B选项中 $\\frac{1}{x}$ 是分式，所以不是整式方程；\n- C选项化简后为 $x^2 - 2x + 1 = 0$，符合定义要求；\n- D选项的最高次数是 3，是一元三次方程。因此选 C。'
    },
    {
      id: 'q_u_2',
      type: 'single_choice',
      stem: '方程 $x^2 = 4x$ 的根是（　　）',
      options: [
        { id: 'A', content: '$x = 4$' },
        { id: 'B', content: '$x = 0$' },
        { id: 'C', content: '$x_1 = 0, x_2 = 4$' },
        { id: 'D', content: '$x_1 = 0, x_2 = -4$' },
      ],
      correctAnswer: 'C',
      analysis: '将方程移项得 $x^2 - 4x = 0$，提取公因式得 $x(x - 4) = 0$。\n由此可得 $x=0$ 或 $x-4=0$。\n解得 $x_1=0,\\ x_2=4$。切忌在方程两边同时除以 $x$，这会漏掉 $x=0$ 这个根。'
    },
    {
      id: 'q_u_3',
      type: 'single_choice',
      stem: '若用配方法解方程 $x^2 - 6x - 5 = 0$，配方正确的是（　　）',
      options: [
        { id: 'A', content: '$(x-3)^2 = 14$' },
        { id: 'B', content: '$(x-3)^2 = 5$' },
        { id: 'C', content: '$(x+3)^2 = 14$' },
        { id: 'D', content: '$(x-3)^2 = -4$' },
      ],
      correctAnswer: 'A',
      analysis: '解：移项，得 $x^2 - 6x = 5$。\n方程两边同时加上一次项系数一半的平方，即 $(-3)^2 = 9$，\n得 $x^2 - 6x + 9 = 5 + 9$，\n配方，得 $(x-3)^2 = 14$。故选 A。'
    },
    {
      id: 'q_u_4',
      type: 'single_choice',
      stem: '关于 $x$ 的一元二次方程 $x^2 - 4x + k = 0$ 有两个相等的实数根，则 $k$ 的值是（　　）',
      options: [
        { id: 'A', content: '$k = 4$' },
        { id: 'B', content: '$k = -4$' },
        { id: 'C', content: '$k = 2$' },
        { id: 'D', content: '$k = -2$' },
      ],
      correctAnswer: 'A',
      analysis: '根据一元二次方程的判别式，有两个相等实数根需满足 $\\Delta = b^2 - 4ac = 0$。\n代入题设，得到 $(-4)^2 - 4(1)(k) = 0$，\n即 $16 - 4k = 0$，解得 $k=4$。'
    },
    {
      id: 'q_u_5',
      type: 'single_choice',
      stem: '方程 $2x^2 - 3x + 1 = 0$ 的根的情况是（　　）',
      options: [
        { id: 'A', content: '有两个不相等的实数根' },
        { id: 'B', content: '有两个相等的实数根' },
        { id: 'C', content: '没有实数根' },
        { id: 'D', content: '无法确定' },
      ],
      correctAnswer: 'A',
      analysis: '计算判别式 $\\Delta = b^2 - 4ac$：\n在这里 $a=2, b=-3, c=1$。\n$\\Delta = (-3)^2 - 4 \\times 2 \\times 1 = 9 - 8 = 1 > 0$。\n因为 $\\Delta > 0$，所以该方程有两个不相等的实数根。故选 A。'
    }
  ];

  const question = questions[currentIndex];
  const selectedOption = answers[question.id];
  const allAnswered = Object.keys(answers).length === questions.length;

  const handleOptionClick = (id: string) => {
    if (testStatus !== 'testing') return;
    setAnswers(prev => ({ ...prev, [question.id]: id }));
  };

  const handleNext = () => {
    // Note: AI is secretly grading in background as explained, but UI-wise we just advance.
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleSubmit = () => {
    if (!allAnswered) return;
    
    // Simulate AI grading the last question and compiling the report
    setTestStatus('grading');
    setShowSheet(false);
    
    setTimeout(() => {
      setTestStatus('result');
    }, 2000);
  };

  if (testStatus === 'analysis' && analyzingQuestion) {
    return (
      <AnalysisChatView 
        question={analyzingQuestion} 
        userAnswer={answers[analyzingQuestion.id]}
        onBack={() => {
          setTestStatus('result');
          setAnalyzingQuestion(null);
        }} 
      />
    );
  }

  if (testStatus === 'grading') {
    return (
      <div className="h-full flex flex-col items-center justify-center animate-in fade-in duration-500">
        <EyeCard className="p-12 border-eye-accent-primary/20 bg-[#FDFCF8] flex flex-col items-center max-w-md w-full shadow-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#E4EBF0]">
             <div className="h-full bg-eye-accent-primary animate-[pulse_1.5s_ease-in-out_infinite]" style={{ width: '100%' }}></div>
          </div>
          <Sparkles className="w-12 h-12 text-eye-accent-primary mb-6 animate-pulse" />
          <h2 className="text-xl font-bold text-eye-text-primary mb-2">正在进行试卷判卷...</h2>
          <p className="text-sm text-eye-text-secondary text-center leading-relaxed">
            AI 正在评估您最后一道题目的答题情况，<br/>并生成专属的错题解析报告，请稍候。
          </p>
        </EyeCard>
      </div>
    );
  }

  if (testStatus === 'result') {
    const wrongQuestions = questions.filter(q => answers[q.id] !== q.correctAnswer);
    const score = (questions.length - wrongQuestions.length) * (100 / questions.length);

    return (
      <div className="h-full flex flex-col relative animate-in fade-in zoom-in-95 duration-500">
        <header className="mb-6 pt-1 flex flex-col flex-shrink-0">
          <div className="flex items-center text-eye-text-primary font-bold text-2xl tracking-tight mb-2">
            单元检测报告
          </div>
          <p className="text-eye-text-secondary text-sm">
            本试卷共 {questions.length} 题，您做对了 {questions.length - wrongQuestions.length} 题，得分 
            <span className={cn("ml-1 font-bold text-lg", score >= 80 ? "text-green-600" : score >= 60 ? "text-yellow-600" : "text-red-600")}>
              {score} 分
            </span>。
          </p>
        </header>

        <div className="flex-1 overflow-y-auto space-y-6 pb-20">
          {wrongQuestions.length === 0 ? (
            <EyeCard className="p-12 text-center bg-eye-bg-secondary flex flex-col items-center border-dashed border-2">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-eye-text-primary">全对了，太棒了！</h3>
              <p className="text-eye-text-secondary mt-2">你已经完全掌握了本单元的知识点。</p>
            </EyeCard>
          ) : (
            <>
              <div className="flex items-center justify-between text-eye-text-primary border-b border-eye-bg-secondary pb-2">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <FileCheck className="w-5 h-5 text-[#D32F2F]"/>
                  错题与解析
                </h3>
                <span className="text-sm font-medium bg-[#F8BBD0]/50 text-[#C62828] px-3 py-1 rounded-full">
                  共计 {wrongQuestions.length} 道错题
                </span>
              </div>
              
              <div className="space-y-4">
                {wrongQuestions.map((q, idx) => (
                  <EyeCard key={q.id} className="p-6 bg-[#FDFCF8] flex flex-col gap-4">
                    <div className="flex items-start justify-between gap-6">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-3">
                          <span className="bg-eye-bg-secondary text-eye-text-secondary text-xs px-2 py-0.5 rounded-sm font-medium">
                            单选题
                          </span>
                        </div>
                        <div className="prose prose-sm prose-slate w-full text-eye-text-primary leading-loose text-[15px]">
                          <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                            {q.stem}
                          </ReactMarkdown>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-3 flex-shrink-0 min-w-[200px]">
                        <div className="text-sm border border-eye-bg-secondary px-4 py-3 rounded-eye w-full bg-white shadow-sm flex flex-col gap-1">
                          <div className="flex items-center justify-between">
                            <span className="text-eye-text-secondary">您的答案:</span>
                            <span className="text-[#D32F2F] font-bold">{answers[q.id]}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-eye-text-secondary">正确答案:</span>
                            <span className="text-[#388E3C] font-bold">{q.correctAnswer}</span>
                          </div>
                        </div>
                        <EyeButton 
                          className="w-full gap-2 mt-1 shadow-sm group"
                          onClick={() => {
                            setAnalyzingQuestion(q);
                            setTestStatus('analysis');
                          }}
                        >
                          获取 AI 解析
                          <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                        </EyeButton>
                      </div>
                    </div>
                  </EyeCard>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // default 'testing' render
  return (
    <div className="h-full flex flex-col relative">
      <header className="mb-4 pt-1 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center text-eye-text-primary font-bold text-lg tracking-tight">
          单元检测：第十二章
          <span className="ml-4 px-2.5 py-0.5 rounded-eye-sm bg-eye-bg-secondary text-eye-text-secondary text-sm font-medium">
            {currentIndex + 1} / {questions.length} 题
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowSheet(!showSheet)}
            className="flex items-center justify-center px-4 py-1.5 rounded-full border border-eye-bg-secondary bg-[#FDFCF8] hover:bg-eye-bg-secondary text-eye-text-secondary transition-colors shadow-sm text-sm gap-2"
          >
            <Grid className="w-4 h-4" />
            答题卡
          </button>
          <div className="flex items-center text-eye-text-secondary text-sm bg-[#FDFCF8] px-4 py-1.5 rounded-full border border-eye-bg-secondary shadow-sm">
            <Clock className="w-4 h-4 mr-2" />
            45:00
          </div>
          <button 
            onClick={() => setIsDraftOpen(!isDraftOpen)}
            className="flex items-center justify-center p-2 rounded-full border border-eye-bg-secondary bg-[#FDFCF8] hover:bg-eye-bg-secondary text-eye-text-secondary transition-colors shadow-sm"
            title="草稿板"
          >
            <Edit3 className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* 题目展示区 */}
      <EyeCard elevation="low" className="flex-1 flex flex-col justify-center px-12 py-6 mb-4 bg-[#FDFCF8] border border-eye-bg-secondary w-full shadow-sm overflow-hidden no-scrollbar relative">
        <div className="w-full max-w-3xl mx-auto">
          {/* 题干 */}
          <div className="prose prose-slate w-full text-eye-text-primary leading-loose space-y-4 text-lg">
            <ReactMarkdown
              remarkPlugins={[remarkMath]}
              rehypePlugins={[rehypeKatex]}
            >
              {question.stem}
            </ReactMarkdown>
          </div>

          {/* 选项区，垂直排列 */}
          <div className="w-full mt-6 space-y-4">
          {question.options.map(option => {
            const isSelected = selectedOption === option.id;
            
            let stateClass = "border-transparent bg-white hover:bg-eye-bg-secondary cursor-pointer border";
            if (isSelected) {
              stateClass = "bg-eye-state-info border-eye-accent-primary cursor-pointer";
            }

            return (
              <div 
                key={option.id}
                onClick={() => handleOptionClick(option.id)}
                className={cn(
                  "flex items-center gap-4 px-6 py-3.5 rounded-eye transition-all duration-300 shadow-sm",
                  stateClass
                )}
              >
                <div className={cn(
                  "flex-shrink-0 w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold text-sm",
                  isSelected ? "border-eye-accent-primary text-eye-accent-primary" : "border-eye-text-muted text-eye-text-muted",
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
              </div>
            );
          })}
          </div>
        </div>
      </EyeCard>

      {/* 底部操作区 */}
      <div className="flex-shrink-0 flex justify-between items-center pb-2">
        <div className="flex-shrink-0">
          <EyeButton 
            variant="secondary"
            className="gap-2"
            disabled={currentIndex === 0}
            onClick={handlePrev}
          >
            <ChevronLeft className="w-5 h-5" />
            上一题
          </EyeButton>
        </div>
        
        <div className="flex gap-4 items-center">
          {currentIndex < questions.length - 1 ? (
            <EyeButton 
              className="gap-2 px-8 shadow-md"
              onClick={handleNext}
            >
              下一题
              <ChevronRight className="w-5 h-5" />
            </EyeButton>
          ) : (
             <EyeButton 
              className={cn(
                "px-8 transition-colors", 
                allAnswered ? "shadow-md" : "opacity-50 cursor-not-allowed border-none shadow-none"
              )}
              disabled={!allAnswered}
              onClick={handleSubmit}
              title={!allAnswered ? "请做完所有题目后再交卷" : "确定提交判卷"}
            >
              交卷
            </EyeButton>
          )}
        </div>
      </div>

      {/* 答题卡抽屉 */}
      {showSheet && (
        <div className="absolute right-0 top-16 bottom-20 w-80 bg-[#FDFCF8]/95 backdrop-blur-sm border border-eye-bg-secondary shadow-2xl rounded-l-eye-lg rounded-r-eye z-20 flex flex-col transition-all duration-300">
           <div className="flex items-center justify-between p-4 border-b border-eye-bg-secondary">
             <h3 className="font-medium text-eye-text-primary flex items-center gap-2 text-sm">
               <Grid className="w-4 h-4 text-eye-accent-primary" />
               答题卡
             </h3>
             <button onClick={() => setShowSheet(false)} className="text-eye-text-muted hover:text-eye-text-primary p-1 bg-eye-bg-secondary rounded-full">
               <X className="w-4 h-4" />
             </button>
           </div>
           <div className="flex-1 p-6 overflow-y-auto w-full">
             <div className="grid grid-cols-5 gap-3">
               {questions.map((q, idx) => {
                 const hasAnswered = !!answers[q.id];
                 const isCurrent = currentIndex === idx;
                 let cellClass = "w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium border cursor-pointer hover:border-eye-accent-primary transition-colors";
                 
                 if (isCurrent) {
                   cellClass += " border-eye-accent-primary ring-2 ring-eye-accent-primary/20 bg-white text-eye-accent-primary";
                 } else if (hasAnswered) {
                   cellClass += " bg-eye-state-info border-eye-text-secondary text-eye-text-primary";
                 } else {
                   cellClass += " border-eye-bg-secondary text-eye-text-secondary bg-white";
                 }

                 return (
                   <button 
                    key={q.id} 
                    className={cellClass}
                    onClick={() => {
                      setCurrentIndex(idx);
                      if (window.innerWidth < 768) setShowSheet(false);
                    }}
                   >
                     {idx + 1}
                   </button>
                 );
               })}
             </div>
           </div>
           
           <div className="p-4 border-t border-eye-bg-secondary text-center w-full">
             <EyeButton 
              className={cn("w-full", !allAnswered ? "opacity-50 hover:bg-eye-accent-primary" : "")} 
              disabled={!allAnswered} 
              onClick={handleSubmit}
             >
               {allAnswered ? "确认交卷" : "还有未完成题目"}
             </EyeButton>
           </div>
        </div>
      )}

      {/* 草稿板浮层 */}
      {isDraftOpen && (
        <div className="absolute right-0 top-16 bottom-20 w-80 bg-[#FDFCF8]/95 backdrop-blur-sm border border-eye-bg-secondary shadow-2xl rounded-l-eye-lg rounded-r-eye z-20 flex flex-col transition-all duration-300">
           <div className="flex items-center justify-between p-4 border-b border-eye-bg-secondary">
             <h3 className="font-medium text-eye-text-primary flex items-center gap-2 text-sm">
               <Edit3 className="w-4 h-4 text-eye-text-muted" />
               草稿板
             </h3>
             <button onClick={() => setIsDraftOpen(false)} className="text-eye-text-muted hover:text-eye-text-primary p-1 bg-eye-bg-secondary rounded-full">
               <X className="w-4 h-4" />
             </button>
           </div>
           <div className="flex-1 p-4">
             <textarea 
               className="w-full h-full bg-transparent resize-none outline-none text-eye-text-primary text-sm leading-relaxed" 
               placeholder="在这里随意写写画画..."
             ></textarea>
           </div>
        </div>
      )}
    </div>
  );
}

