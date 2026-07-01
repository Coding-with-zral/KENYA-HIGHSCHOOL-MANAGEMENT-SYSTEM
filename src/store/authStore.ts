import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'principal' | 'teacher' | 'student' | 'parent' | 'accountant' | 'librarian' | 'warden' | 'driver';
  schoolId: string;
  subject?: string; // for teachers
}

interface AuthStore {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
}

const DEMO_USERS: Record<string, { user: User; password: string }> = {
  'admin@school.ke': {
    user: { id: '1', name: 'Admin User', email: 'admin@school.ke', role: 'admin', schoolId: 'SCHOOL001' },
    password: 'password123',
  },
  'principal@school.ke': {
    user: { id: '5', name: 'Dr. Margaret Wanjiku', email: 'principal@school.ke', role: 'principal', schoolId: 'SCHOOL001' },
    password: 'password123',
  },
  'teacher@school.ke': {
    user: { id: '2', name: 'John Kipchoge', email: 'teacher@school.ke', role: 'teacher', schoolId: 'SCHOOL001', subject: 'Mathematics' },
    password: 'password123',
  },
  'teacher2@school.ke': {
    user: { id: '6', name: 'Mary Achieng', email: 'teacher2@school.ke', role: 'teacher', schoolId: 'SCHOOL001', subject: 'Biology' },
    password: 'password123',
  },
  'student@school.ke': {
    user: { id: '3', name: 'Brian Kiptoo', email: 'student@school.ke', role: 'student', schoolId: 'SCHOOL001' },
    password: 'password123',
  },
  'accountant@school.ke': {
    user: { id: '4', name: 'James Mwangi', email: 'accountant@school.ke', role: 'accountant', schoolId: 'SCHOOL001' },
    password: 'password123',
  },
};

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      token: null,

      login: async (email: string, password: string) => {
        const demoUser = DEMO_USERS[email];
        if (!demoUser) throw { response: { data: { message: 'User not found. Check demo credentials below.' } } };
        if (demoUser.password !== password) throw { response: { data: { message: 'Invalid password.' } } };
        const token = `demo-token-${demoUser.user.id}`;
        set({ user: demoUser.user, token });
      },

      logout: () => set({ user: null, token: null }),
      setUser: (user: User) => set({ user }),
    }),
    { name: 'auth-store' }
  )
);
