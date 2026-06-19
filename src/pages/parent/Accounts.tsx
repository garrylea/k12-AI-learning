import React, { useState } from 'react';
import { Users, UserPlus, Target, KeyRound } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuthStore } from '../../store/authStore';

export default function AccountsManager() {
  const [students, setStudents] = useState([
    { id: 's1', name: '小明', username: 'xiaoming', created_at: '2023-01-10', status: 'active', age: 13, grade: '初二' }
  ]);
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [newStudent, setNewStudent] = useState({ name: '', username: '', password: '', age: '', grade: '' });
  const [alertMsg, setAlertMsg] = useState<string | null>(null);

  const triggerFloatingMsg = (msg: string) => {
    setAlertMsg(msg);
    setTimeout(() => setAlertMsg(null), 3000);
  };

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    setStudents([...students, { 
      id: `s${students.length + 1}`, 
      name: newStudent.name, 
      username: newStudent.username, 
      created_at: new Date().toISOString().split('T')[0],
      status: 'active',
      age: parseInt(newStudent.age) || 0,
      grade: newStudent.grade
    }]);
    setShowAddStudent(false);
    setNewStudent({ name: '', username: '', password: '', age: '', grade: '' });
    triggerFloatingMsg(`学生账号 ${newStudent.name} 已成功开通！`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">学生账号管理</h1>
          <p className="text-sm text-slate-500 mt-1">统一管理家庭内所有孩子的独立学习账号，设置初始密码与控制策略。</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-6">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            <h2 className="text-base font-bold text-slate-900">账号档案列表</h2>
          </div>
          {!showAddStudent && (
            <button
              onClick={() => setShowAddStudent(true)}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-4 py-2.5 rounded-lg transition-colors shadow-sm"
            >
              <UserPlus className="w-4 h-4" />
              <span>开通新账号</span>
            </button>
          )}
        </div>

        {showAddStudent ? (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 relative">
            <h3 className="text-sm font-bold text-slate-900 mb-5">配置新的学生子账号</h3>
            <form onSubmit={handleAddStudent} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">学生姓名</label>
                  <input
                    type="text"
                    required
                    value={newStudent.name}
                    onChange={(e) => setNewStudent({...newStudent, name: e.target.value})}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                    placeholder="如：二宝"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">登录用户名</label>
                  <input
                    type="text"
                    required
                    value={newStudent.username}
                    onChange={(e) => setNewStudent({...newStudent, username: e.target.value})}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                    placeholder="字母或数字，如：erbao"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">年龄</label>
                  <input
                    type="number"
                    required
                    min="3"
                    max="18"
                    value={newStudent.age}
                    onChange={(e) => setNewStudent({...newStudent, age: e.target.value})}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                    placeholder="如：13"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">年级</label>
                  <select
                    required
                    value={newStudent.grade}
                    onChange={(e) => setNewStudent({...newStudent, grade: e.target.value})}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none bg-white"
                  >
                    <option value="" disabled>请选择年级...</option>
                    <option value="小学一年级">小学一年级</option>
                    <option value="小学二年级">小学二年级</option>
                    <option value="小学三年级">小学三年级</option>
                    <option value="小学四年级">小学四年级</option>
                    <option value="小学五年级">小学五年级</option>
                    <option value="小学六年级">小学六年级</option>
                    <option value="初一">初一</option>
                    <option value="初二">初二</option>
                    <option value="初三">初三</option>
                    <option value="高一">高一</option>
                    <option value="高二">高二</option>
                    <option value="高三">高三</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">初始登录密码</label>
                <input
                  type="password"
                  required
                  value={newStudent.password}
                  onChange={(e) => setNewStudent({...newStudent, password: e.target.value})}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none max-w-md"
                  placeholder="设置一个好记的密码"
                />
              </div>
              
              <div className="flex gap-3 pt-4 border-t border-slate-200 mt-6 !mt-6">
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-5 py-2.5 rounded-lg transition-colors"
                >
                  确认开通
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddStudent(false)}
                  className="bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 text-sm font-bold px-5 py-2.5 rounded-lg transition-colors"
                >
                  取消
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {students.map((student) => (
              <div key={student.id} className="border border-slate-200 rounded-xl p-5 hover:border-blue-300 transition-colors bg-white">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex gap-3 items-center">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-lg">
                      {student.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-slate-900">{student.name}</h4>
                      <div className="flex items-center gap-1 text-xs text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded w-max mt-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        状态正常
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-slate-500 border-b border-slate-50 pb-2">
                    <span>登录账号</span>
                    <span className="font-bold text-slate-700">{student.username}</span>
                  </div>
                  <div className="flex justify-between text-slate-500 border-b border-slate-50 pb-2">
                    <span>年龄/年级</span>
                    <span className="font-medium text-slate-700">{student.age}岁 / {student.grade}</span>
                  </div>
                  <div className="flex justify-between text-slate-500 border-b border-slate-50 pb-2">
                    <span>开通日期</span>
                    <span className="font-medium">{student.created_at}</span>
                  </div>
                </div>

                <div className="flex gap-2 mt-5">
                  <button onClick={() => triggerFloatingMsg('密码重置邮件已发送至您的注册手机/邮箱。')} className="flex-1 flex items-center justify-center gap-1 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 transition-colors">
                    <KeyRound className="w-3.5 h-3.5" /> 重置密码
                  </button>
                  <button onClick={() => triggerFloatingMsg('请前往学情看板查看详细报告。')} className="flex-1 flex items-center justify-center gap-1 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg text-xs font-bold text-blue-700 transition-colors">
                    <Target className="w-3.5 h-3.5" /> 学习报告
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {alertMsg && (
        <div className="fixed top-4 right-4 bg-slate-900 text-white px-6 py-3 rounded-lg shadow-xl shadow-slate-900/10 flex items-center gap-2 z-50 animate-in slide-in-from-top-4">
          <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
          <span className="text-sm font-medium">{alertMsg}</span>
        </div>
      )}
    </div>
  );
}
