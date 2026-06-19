import { create } from 'zustand';

export type Role = 'admin' | 'parent' | 'student';

export interface User {
  id: string;
  name: string;
  role: Role;
  phone?: string;
  studentId?: string; // For parent to link to student
  parentId?: string; // For student to link to parent
  username?: string; // For student or admin
}

interface AuthState {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  login: (user) => set({ user }),
  logout: () => set({ user: null }),
}));
