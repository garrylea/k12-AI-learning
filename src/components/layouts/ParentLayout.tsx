import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, LogOut, Users, AlertTriangle, X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuthStore } from '../../store/authStore';

export default function ParentLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, user } = useAuthStore();
  const [showAlert, setShowAlert] = useState(true);

  const navItems = [
    { icon: <LayoutDashboard size={20} />, label: '学情看板', path: '/parent/dashboard' },
    { icon: <Users size={20} />, label: '学生账号管理', path: '/parent/accounts' },
  ];
  
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans">
      {/* Sidebar for Parent */}
      <aside className="w-64 border-r border-slate-200 bg-white flex flex-col">
        <div className="p-6 mb-2 mt-4">
          <h2 className="text-sm font-medium text-slate-500 mb-1">家长端</h2>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">学情监控中心</h1>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 overflow-y-auto mt-4">
          {navItems.map((item) => (
            <div
              key={item.path}
              onClick={() => navigate(item.path)}
              className={cn(
                "flex items-center gap-3 p-3 rounded-lg transition-all duration-300 cursor-pointer",
                location.pathname === item.path 
                  ? "bg-parent-primary/10 shadow-sm border border-parent-primary/20 text-parent-primary" 
                  : "border border-transparent text-slate-600 hover:bg-slate-100"
              )}
            >
              <div className={cn("flex items-center justify-center", location.pathname === item.path ? "text-parent-primary" : "text-slate-400")}>
                {item.icon}
              </div>
              <span className="text-sm font-medium">{item.label}</span>
            </div>
          ))}
        </nav>

        {/* User / Logout */}
        <div className="p-4 mt-auto">
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-parent-primary/10 flex items-center justify-center text-parent-primary font-bold text-lg">
                {user?.name?.[0] || '家'}
              </div>
              <div>
                <div className="text-sm font-medium text-slate-900">{user?.name || '家长'}</div>
                <div className="text-xs text-slate-500">{user?.phone || '已绑定'}</div>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="p-2 text-slate-400 hover:text-red-500 hover:bg-white rounded-md transition-colors"
              title="退出登录"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative overflow-hidden flex flex-col">
        {/* Floating Alert Banner */}
        {showAlert && (
          <div className="bg-amber-50 border-b border-amber-200 px-6 py-3 flex items-start sm:items-center justify-between shadow-sm z-10 transition-all shrink-0">
            <div className="flex items-start sm:items-center gap-3">
              <div className="bg-amber-100 p-1.5 rounded-md text-amber-600 mt-0.5 sm:mt-0">
                <AlertTriangle size={18} className="stroke-[2.5px]" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-amber-900">异常行为注意预警</h4>
                <p className="text-xs text-amber-800 mt-0.5">小明在昨天的「数学：全等三角形」单元测试中，存在 2 次频繁切换后台行为，疑似查阅资料，请关注其真实掌握情况。</p>
              </div>
            </div>
            <button 
              onClick={() => setShowAlert(false)}
              className="p-1 text-amber-500 hover:text-amber-700 hover:bg-amber-100 rounded-md transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        )}

        <div className="flex-1 overflow-auto p-8">
          <div className="max-w-5xl mx-auto w-full">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
