import { Outlet, useNavigate } from 'react-router-dom';
import { Settings, Users, LogOut } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

export default function AdminLayout() {
  const navigate = useNavigate();
  const { logout, user } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-neutral-50">
      <aside className="w-64 bg-slate-900 flex flex-col text-white">
        <div className="p-6 mb-2 mt-4 text-center">
          <h1 className="text-xl font-bold tracking-tight text-white mb-1">系统管理中心</h1>
          <span className="text-xs bg-slate-800 text-slate-300 px-2 py-1 rounded-full">管理员</span>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-4">
          <div className="flex items-center gap-3 p-3 rounded-md bg-indigo-600 text-white cursor-pointer">
            <Users size={20} />
            <span className="text-sm font-medium">用户管理</span>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-md text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer transition-colors">
            <Settings size={20} />
            <span className="text-sm font-medium">系统配置</span>
          </div>
        </nav>

        <div className="p-4 mt-auto space-y-2 border-t border-slate-800">
            <div className="flex items-center gap-3 p-3 rounded-md cursor-default text-white mb-2">
              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-indigo-400 font-bold">
                {user?.name?.[0] || '管'}
              </div>
              <span className="text-sm font-medium">{user?.name || 'Admin'}</span>
            </div>
            <div 
              onClick={handleLogout}
              className="flex items-center gap-3 p-3 rounded-md cursor-pointer transition-all hover:bg-red-500/10 text-red-400 font-medium"
            >
              <LogOut size={20} />
              <span className="text-sm">退出登录</span>
            </div>
        </div>
      </aside>

      <main className="flex-1 relative overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
