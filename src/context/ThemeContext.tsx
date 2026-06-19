import * as React from 'react';

export type ThemeMode = 'auto' | 'light' | 'night';

interface ThemeContextType {
  themeMode: ThemeMode;
  isNight: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = React.createContext<ThemeContextType | undefined>(undefined);

const checkIsNightTime = (): boolean => {
  const hour = new Date().getHours();
  // 晚上 18:00 到次日早上 06:00 属于夜间时段
  return hour >= 18 || hour < 6;
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 从本地存储初始化，默认为自动 'auto'
  const [themeMode, setThemeModeState] = React.useState<ThemeMode>(() => {
    const saved = localStorage.getItem('k12-eye-care-theme-mode');
    return (saved as ThemeMode) || 'auto';
  });

  const [isNight, setIsNight] = React.useState<boolean>(() => {
    if (themeMode === 'light') return false;
    if (themeMode === 'night') return true;
    return checkIsNightTime();
  });

  // 设置并持久化主题
  const setThemeMode = React.useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
    localStorage.setItem('k12-eye-care-theme-mode', mode);
  }, []);

  // 循环/手动切换顺序： 自动（auto）-> 护眼白天（light）-> 极致夜间（night）
  const toggleTheme = React.useCallback(() => {
    if (themeMode === 'auto') {
      setThemeMode('light');
    } else if (themeMode === 'light') {
      setThemeMode('night');
    } else {
      setThemeMode('auto');
    }
  }, [themeMode, setThemeMode]);

  // 根据模式和当前时间动态更新 isNight 实感状态
  React.useEffect(() => {
    const updateIsNight = () => {
      if (themeMode === 'light') {
        setIsNight(false);
      } else if (themeMode === 'night') {
        setIsNight(true);
      } else {
        setIsNight(checkIsNightTime());
      }
    };

    updateIsNight();

    // 每一分钟轮询检查一次时间，实现自动根据当地时间无缝切换
    const timer = setInterval(updateIsNight, 60000);
    return () => clearInterval(timer);
  }, [themeMode]);

  // We now isolate the data-theme attribute locally to the student layout container
  // to avoid spillover effects into login, register, or parent dashboards.

  return (
    <ThemeContext.Provider value={{ themeMode, isNight, setThemeMode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = React.useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
