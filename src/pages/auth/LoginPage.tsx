import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { LogIn, User, Lock, BookOpen } from 'lucide-react';
import { motion } from 'motion/react';

export default function LoginPage() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Auto Identify Role by identifier
    if (identifier.toLowerCase() === 'admin') {
      login({ id: 'admin-1', name: '系统管理员', role: 'admin', username: identifier });
      navigate('/admin/dashboard');
    } else if (/^\d{11}$/.test(identifier)) {
      login({ id: 'parent-1', name: '家长', role: 'parent', phone: identifier, studentId: 'student-1' });
      navigate('/parent/dashboard');
    } else {
      login({ id: 'student-1', name: '小明', role: 'student', username: identifier });
      navigate('/student/disciplines');
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4 font-sans">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-eye-lg shadow-xl overflow-hidden"
      >
        <div className="bg-brand-primary p-8 text-center text-white">
          <div className="bg-white/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <BookOpen className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">智能学习系统</h1>
          <p className="text-white/80 mt-2 text-sm font-medium">陪伴您成长的每一步</p>
        </div>

        <div className="p-8">
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-eye-text-secondary mb-1">
                用户名 / 手机号
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-eye-text-muted">
                  <User className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-neutral-200 rounded-eye focus:ring-2 focus:ring-brand-primary focus:border-transparent transition-all outline-none bg-neutral-50"
                  placeholder="学生输入用户名，家长输入手机号"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-eye-text-secondary mb-1">
                密码
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-eye-text-muted">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-neutral-200 rounded-eye focus:ring-2 focus:ring-brand-primary focus:border-transparent transition-all outline-none bg-neutral-50"
                  placeholder="请输入您的密码"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-brand-primary text-white py-3 rounded-eye font-medium hover:bg-brand-hover transition-colors flex justify-center items-center gap-2 mt-8 shadow-sm"
            >
              <LogIn className="w-5 h-5" />
              <span>验证登录</span>
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-eye-bg-tertiary text-center text-sm text-eye-text-secondary">
            还没有账号？{' '}
            <Link to="/register" className="text-brand-primary font-medium hover:underline transition-colors">
              立即注册
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
