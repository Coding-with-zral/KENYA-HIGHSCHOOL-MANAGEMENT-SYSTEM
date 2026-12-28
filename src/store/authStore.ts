import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserRole =
  | 'admin'
  | 'principal'
  | 'teacher'
  | 'student'
  | 'parent'
  | 'accountant'
  | 'librarian'
  | 'warden'
  | 'driver';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  schoolId: string;
  subject?: string;
  studentId?: string;
  linkedStudentIds?: string[];
}

export interface StoredAccount {
  user: User;
  password: string;
}

const INITIAL_ACCOUNTS: StoredAccount[] = [
  {
    user: { id: '1', name: 'Admin User', email: 'admin@school.ke', role: 'admin', schoolId: 'SCHOOL001' },
    password: 'password123',
  },
  {
    user: { id: '5', name: 'Dr. Margaret Wanjiku', email: 'principal@school.ke', role: 'principal', schoolId: 'SCHOOL001' },
    password: 'password123',
  },
  {
    user: { id: '2', name: 'John Kipchoge', email: 'teacher@school.ke', role: 'teacher', schoolId: 'SCHOOL001', subject: 'Core Mathematics' },
    password: 'password123',
  },
  {
    user: { id: '6', name: 'Mary Achieng', email: 'teacher2@school.ke', role: 'teacher', schoolId: 'SCHOOL001', subject: 'Integrated Science' },
    password: 'password123',
  },
  {
    user: { id: '3', name: 'Brian Kiptoo', email: 'student@school.ke', role: 'student', schoolId: 'SCHOOL001', studentId: 's1' },
    password: 'password123',
  },
  {
    user: { id: '7', name: 'Peter Kiptoo', email: 'parent@school.ke', role: 'parent', schoolId: 'SCHOOL001', linkedStudentIds: ['s1', 's4'] },
    password: 'password123',
  },
  {
    user: { id: '4', name: 'James Mwangi', email: 'accountant@school.ke', role: 'accountant', schoolId: 'SCHOOL001' },
    password: 'password123',
  },
  {
    user: { id: '8', name: 'Esther Wanjala', email: 'librarian@school.ke', role: 'librarian', schoolId: 'SCHOOL001' },
    password: 'password123',
  },
  {
    user: { id: '9', name: 'David Korir', email: 'warden@school.ke', role: 'warden', schoolId: 'SCHOOL001' },
    password: 'password123',
  },
  {
    user: { id: '10', name: 'Joseph Korir', email: 'driver@school.ke', role: 'driver', schoolId: 'SCHOOL001' },
    password: 'password123',
  },
];

interface AuthStore {
  user: User | null;
  token: string | null;
  accounts: StoredAccount[];
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
  createAccount: (input: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    subject?: string;
    studentId?: string;
    linkedStudentIds?: string[];
  }) => { ok: boolean; message: string };
  deleteAccount: (id: string) => { ok: boolean; message: string };
  resetAccountPassword: (id: string, newPassword: string) => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      accounts: INITIAL_ACCOUNTS,

      login: async (email: string, password: string) => {
        const normalized = email.trim().toLowerCase();
        const found = get().accounts.find((a) => a.user.email.toLowerCase() === normalized);
        if (!found) throw { response: { data: { message: 'Account not found. Check credentials or create one in Admin Settings.' } } };
        if (found.password !== password) throw { response: { data: { message: 'Invalid password.' } } };
        const token = `demo-token-${found.user.id}`;
        set({ user: found.user, token });
      },

      logout: () => set({ user: null, token: null }),
      setUser: (user: User) => set({ user }),

      createAccount: (input) => {
        const normalized = input.email.trim().toLowerCase();
        if (!normalized || !input.name.trim() || !input.password) {
          return { ok: false, message: 'Name, email, and password are required.' };
        }
        if (get().accounts.some((a) => a.user.email.toLowerCase() === normalized)) {
          return { ok: false, message: 'An account with this email already exists.' };
        }
        const id = `u${Date.now()}`;
        const newUser: User = {
          id,
          name: input.name.trim(),
          email: normalized,
          role: input.role,
          schoolId: 'SCHOOL001',
          subject: input.subject || undefined,
          studentId: input.studentId || undefined,
          linkedStudentIds: input.linkedStudentIds?.length ? input.linkedStudentIds : undefined,
        };
        set((state) => ({
          accounts: [...state.accounts, { user: newUser, password: input.password }],
        }));
        return { ok: true, message: `Account created for ${newUser.name} (${newUser.role}).` };
      },

      deleteAccount: (id) => {
        const current = get().user;
        if (current?.id === id) {
          return { ok: false, message: 'You cannot delete the currently signed-in account.' };
        }
        set((state) => ({ accounts: state.accounts.filter((a) => a.user.id !== id) }));
        return { ok: true, message: 'Account removed.' };
      },

      resetAccountPassword: (id, newPassword) => {
        if (!newPassword.trim()) return;
        set((state) => ({
          accounts: state.accounts.map((a) =>
            a.user.id === id ? { ...a, password: newPassword.trim() } : a
          ),
        }));
      },
    }),
    {
      name: 'auth-store',
      version: 2,
      migrate: (persisted: any, version: number) => {
        if (!persisted || version < 2) {
          const existing = Array.isArray(persisted?.accounts) ? persisted.accounts : [];
          return {
            user: persisted?.user || null,
            token: persisted?.token || null,
            accounts: existing.length ? existing : INITIAL_ACCOUNTS,
          };
        }
        return persisted as AuthStore;
      },
    }
  )
);
