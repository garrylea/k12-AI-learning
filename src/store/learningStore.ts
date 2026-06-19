import { create } from 'zustand';

export interface StarNode {
  id: string;
  title: string;
  type: 'review' | 'learn' | 'practice' | 'test';
  status: 'locked' | 'unlocked' | 'current' | 'completed';
  path: string;
  description: string;
}

export interface MistakeQuestion {
  id: string;
  stem: string;
  options: { id: string; content: string }[];
  correctAnswer: string;
  analysis: string;
  knowledgePoint: string;
  historicalErrors: number;
}

export interface ChatMessage {
  id: string;
  role: 'ai' | 'user';
  content: string;
  timestamp: string;
}

export interface ChatSession {
  id: string;
  topic: string;
  messages: ChatMessage[];
  timestamp: string;
}

export interface AttentionWarning {
  id: string;
  timestamp: string;
  input: string;
  lessonTitle: string;
  aiResponse: string;
}

export interface Reward {
  id: string;
  title: string;
  cost: number;
  status: 'pending' | 'approved' | 'rejected' | 'claimed';
  grade: 'primary' | 'secondary';
}

interface LearningState {
  currentSubject: string | null;
  lastRoute: string | null;
  resumeState: { pathname: string; lessonTitle: string } | null;
  stars: StarNode[];
  mistakes: MistakeQuestion[];
  completedMistakesCount: number;
  chatSessions: ChatSession[];
  warnings: AttentionWarning[];
  parentConfig: {
    dailyLimitMinutes: number;
    usageMinutesToday: number;
    disabledStart: string;
    disabledEnd: string;
    weeklyTargetLessons: number;
    weeklyTargetGoal: number;
    parentVerified: boolean;
  };
  rewards: Reward[];
  completedSectionIds: string[];
  setSubject: (subject: string | null) => void;
  setLastRoute: (route: string | null) => void;
  saveResumePoint: (pathname: string, lessonTitle: string) => void;
  clearResumePoint: () => void;
  completeNode: (id: string) => void;
  unlockNode: (id: string) => void;
  completeSection: (id: string) => void;
  addMistake: (mistake: MistakeQuestion) => void;
  clearMistake: (id: string) => void;
  addChatMessage: (sessionId: string, topic: string, role: 'ai' | 'user', content: string) => void;
  addWarning: (input: string, lessonTitle: string, aiResponse: string) => void;
  updateParentConfig: (config: Partial<LearningState['parentConfig']>) => void;
  approveReward: (id: string) => void;
  rejectReward: (id: string) => void;
  claimReward: (id: string) => void;
}

export const useLearningStore = create<LearningState>((set) => ({
  currentSubject: null,
  lastRoute: null,
  resumeState: null,
  completedMistakesCount: 0,
  completedSectionIds: ['11-1', '11-2', '11-3', '11-test', '12-1'],
  
  stars: [
    { id: 'node-review', title: '主线错题清零', type: 'review', status: 'current', path: '/student/review', description: '温故知新，扫清前置障碍' },
    { id: 'node-learn', title: '12.2 一元二次方程的解法', type: 'learn', status: 'unlocked', path: '/student/learn', description: '学习求根公式与判别式的基本原理' },
    { id: 'node-practice', title: '随堂强化练习', type: 'practice', status: 'locked', path: '/student/practice', description: '真题精练，掌握公式应用技巧' },
    { id: 'node-test', title: '第十二章 单元检测', type: 'test', status: 'locked', path: '/student/unit-test', description: '严肃测评，检验学习实效' }
  ],

  mistakes: [
    {
      id: 'm-1',
      stem: '已知关于 $x$ 的一元二次方程 $x^2 - (2m-1)x + m^2 = 0$ 有两个实数根，则 $m$ 的取值范围是（　　）',
      options: [
        { id: 'A', content: '$m > \\frac{1}{4}$' },
        { id: 'B', content: '$m \\ge \\frac{1}{4}$' },
        { id: 'C', content: '$m < \\frac{1}{4}$' },
        { id: 'D', content: '$m \\le \\frac{1}{4}$' },
      ],
      correctAnswer: 'D',
      analysis: '因为方程有两个实数根（并非互不相等的实数根），因此根的判别式 $\\Delta \\ge 0$。\n\n$\\Delta = [-(2m-1)]^2 - 4 \\times 1 \\times m^2 = 4m^2 - 4m + 1 - 4m^2 = -4m + 1 \\ge 0$，解得 $m \\le \\frac{1}{4}$，选D。',
      knowledgePoint: '一元二次方程判别式的应用',
      historicalErrors: 2
    },
    {
      id: 'm-2',
      stem: '若方程 $x^2 + 2x + a = 0$ 有实数根，则实数 $a$ 的最大值为（　　）',
      options: [
        { id: 'A', content: '$a = 1$' },
        { id: 'B', content: '$a = -1$' },
        { id: 'C', content: '$a > 1$' },
        { id: 'D', content: '$a < 2$' },
      ],
      correctAnswer: 'A',
      analysis: '方程有实数根 $\\implies \\Delta = b^2 - 4ac \\ge 0$。\n\n代入数值有：$2^2 - 4 \\times 1 \\times a \\ge 0 \\implies 4 - 4a \\ge 0 \\implies a \\le 1$。因此 $a$ 的最大值为 1。选A。',
      knowledgePoint: '一元二次方程根的判别式计算',
      historicalErrors: 1
    }
  ],

  warnings: [
    {
      id: 'w-1',
      timestamp: '2026-06-17 19:40',
      lessonTitle: '12.2 一元二次方程的解法 · 讨论',
      input: '这个好无聊，你陪我聊聊原神最新的卡池吧！',
      aiResponse: '我是你的学习助手，游戏的话题在课后可以跟好朋友聊哦。现在我们还是专注于公式推导吧！'
    }
  ],

  chatSessions: [
    {
      id: 'sess-learn',
      topic: '12.2 一元二次方程解法求根推导',
      timestamp: '2026-06-17 19:20',
      messages: [
        { id: 'msg-1', role: 'ai', content: '这是一元二次方程的求根公式。想一想，配方的关键步骤是两边加上什么呢？', timestamp: '19:20' },
        { id: 'msg-2', role: 'user', content: '是一次项系数一半的绝对值吧？再平方？', timestamp: '19:21' },
        { id: 'msg-3', role: 'ai', content: '非常棒！就是加上一次项系数一半的平方。这样左边就能凑成完全平方式了。接下来我们看看怎么开平方。', timestamp: '19:21' }
      ]
    }
  ],

  parentConfig: {
    dailyLimitMinutes: 45,
    usageMinutesToday: 18,
    disabledStart: '21:00',
    disabledEnd: '08:00',
    weeklyTargetLessons: 3,
    weeklyTargetGoal: 5,
    parentVerified: false
  },

  rewards: [
    { id: 'r-1', title: '周末玩平板电脑电脑 30 分钟', cost: 10, status: 'approved', grade: 'primary' },
    { id: 'r-2', title: '兑换一副无线蓝牙耳机', cost: 100, status: 'pending', grade: 'secondary' },
    { id: 'r-3', title: '周末和爸爸妈妈去吃一次游乐场大餐', cost: 50, status: 'claimed', grade: 'secondary' }
  ],

  setSubject: (subject) => set({ currentSubject: subject }),
  setLastRoute: (route) => set({ lastRoute: route }),
  
  saveResumePoint: (pathname, lessonTitle) => set({ 
    resumeState: { pathname, lessonTitle } 
  }),
  
  clearResumePoint: () => set({ resumeState: null }),

  completeNode: (id) => set((state) => {
    const updatedStars = state.stars.map((s) => {
      if (s.id === id) {
        return { ...s, status: 'completed' as const };
      }
      return s;
    });

    // Automatically unlock the next node in the logical sequence
    const currentIndex = state.stars.findIndex((s) => s.id === id);
    if (currentIndex !== -1 && currentIndex < state.stars.length - 1) {
      const nextNode = state.stars[currentIndex + 1];
      updatedStars[currentIndex + 1] = {
        ...nextNode,
        status: nextNode.status === 'locked' ? 'unlocked' : nextNode.status
      };
    }

    return { stars: updatedStars };
  }),

  unlockNode: (id) => set((state) => ({
    stars: state.stars.map((s) => s.id === id ? { ...s, status: 'unlocked' as const } : s)
  })),

  completeSection: (id) => set((state) => {
    if (!state.completedSectionIds.includes(id)) {
      return { completedSectionIds: [...state.completedSectionIds, id] };
    }
    return state;
  }),

  addMistake: (mistake) => set((state) => ({
    mistakes: [...state.mistakes, mistake]
  })),

  clearMistake: (id) => set((state) => {
    const remainingMistakes = state.mistakes.filter((m) => m.id !== id);
    return {
      mistakes: remainingMistakes,
      completedMistakesCount: state.completedMistakesCount + 1
    };
  }),

  addChatMessage: (sessionId, topic, role, content) => set((state) => {
    const sessions = [...state.chatSessions];
    let session = sessions.find((s) => s.id === sessionId);
    
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${timeStr}`;

    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      role,
      content,
      timestamp: timeStr
    };

    if (!session) {
      session = {
        id: sessionId,
        topic,
        timestamp: dateStr,
        messages: [newMessage]
      };
      sessions.unshift(session); // Insert at beginning of parental feed
    } else {
      session.messages.push(newMessage);
      session.timestamp = dateStr; // Update active date
    }

    return { chatSessions: sessions };
  }),

  addWarning: (input, lessonTitle, aiResponse) => set((state) => {
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    
    const newWarning: AttentionWarning = {
      id: `w-${Date.now()}`,
      timestamp: dateStr,
      lessonTitle,
      input,
      aiResponse
    };

    return { warnings: [newWarning, ...state.warnings] };
  }),

  updateParentConfig: (config) => set((state) => ({
    parentConfig: { ...state.parentConfig, ...config }
  })),

  approveReward: (id) => set((state) => ({
    rewards: state.rewards.map((r) => r.id === id ? { ...r, status: 'approved' as const } : r)
  })),

  rejectReward: (id) => set((state) => ({
    rewards: state.rewards.map((r) => r.id === id ? { ...r, status: 'rejected' as const } : r)
  })),

  claimReward: (id) => set((state) => ({
    rewards: state.rewards.map((r) => r.id === id ? { ...r, status: 'claimed' as const } : r)
  }))
}));
