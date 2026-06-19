import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore, Role } from '../../store/authStore';

interface ProtectedRouteProps {
  allowedRoles: Role[];
}

export default function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const user = useAuthStore((state) => state.user);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    // If logged in but not the right role, bounce them to their respective default route
    if (user.role === 'student') return <Navigate to="/student/disciplines" replace />;
    if (user.role === 'parent') return <Navigate to="/parent/dashboard" replace />;
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  }

  return <Outlet />;
}
