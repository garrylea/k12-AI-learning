import React from 'react';

export default function AdminDashboard() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">管理员主页</h1>
      <div className="bg-white p-6 rounded-lg shadow-sm border border-neutral-200">
        <p className="text-neutral-600">欢迎来到核心管理后台。此处可管理所有学生信息和系统配置。</p>
      </div>
    </div>
  );
}
