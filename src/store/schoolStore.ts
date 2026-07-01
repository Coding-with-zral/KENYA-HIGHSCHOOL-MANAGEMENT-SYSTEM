import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type StudentStatus = 'Active' | 'Pending Fees' | 'Suspended' | 'Graduated';
export type FormLevel = 'Form 1' | 'Form 2' | 'Form 3' | 'Form 4';
export type Stream = 'North' | 'South' | 'East' | 'West';

export interface Student {
  id: string;
  name: string;
  admission: string;
  form: FormLevel;
  stream: Stream;
  feeBalance: number;
  status: StudentStatus;
  guardian: string;
  phone: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  form: string;
  date: string;
  status: 'Present' | 'Absent' | 'Late';
}

export interface ExamResult {
  id: string;
  studentId: string;
  studentName: string;
  subject: string;
  form: string;
  examType: 'Mid-Term' | 'End-Term' | 'KCSE Mock';
  score: number;
  grade: string;
  term: string;
}

export interface LibraryBook {
  id: string;
  title: string;
  author: string;
  isbn: string;
  subject: string;
  available: boolean;
  borrowedBy?: string;
  dueDate?: string;
}

export interface HostelRecord {
  id: string;
  studentId: string;
  studentName: string;
  hostel: string;
  room: string;
  bed: string;
  status: 'Resident' | 'On Leave' | 'Absent';
}

const getGrade = (score: number): string => {
  if (score >= 80) return 'A';
  if (score >= 75) return 'A-';
  if (score >= 70) return 'B+';
  if (score >= 65) return 'B';
  if (score >= 60) return 'B-';
  if (score >= 55) return 'C+';
  if (score >= 50) return 'C';
  if (score >= 45) return 'C-';
  if (score >= 40) return 'D+';
  if (score >= 35) return 'D';
  return 'E';
};

const INITIAL_STUDENTS: Student[] = [
  { id: 's1', name: 'Brian Kiptoo', admission: 'HS2026/001', form: 'Form 4', stream: 'West', feeBalance: 12500, status: 'Active', guardian: 'Peter Kiptoo', phone: '0722-001001' },
  { id: 's2', name: 'Faith Chebet', admission: 'HS2026/002', form: 'Form 3', stream: 'North', feeBalance: 0, status: 'Active', guardian: 'Agnes Chebet', phone: '0733-002002' },
  { id: 's3', name: 'Kevin Langat', admission: 'HS2026/003', form: 'Form 2', stream: 'East', feeBalance: 8000, status: 'Pending Fees', guardian: 'David Langat', phone: '0711-003003' },
  { id: 's4', name: 'Grace Kipchoge', admission: 'HS2026/004', form: 'Form 1', stream: 'South', feeBalance: 5000, status: 'Active', guardian: 'Ruth Kipchoge', phone: '0700-004004' },
  { id: 's5', name: 'Daniel Waweru', admission: 'HS2026/005', form: 'Form 4', stream: 'North', feeBalance: 0, status: 'Active', guardian: 'Paul Waweru', phone: '0722-005005' },
  { id: 's6', name: 'Mercy Achieng', admission: 'HS2026/006', form: 'Form 3', stream: 'East', feeBalance: 3000, status: 'Active', guardian: 'Jane Achieng', phone: '0733-006006' },
  { id: 's7', name: 'Samuel Otieno', admission: 'HS2026/007', form: 'Form 2', stream: 'West', feeBalance: 0, status: 'Active', guardian: 'Collins Otieno', phone: '0711-007007' },
  { id: 's8', name: 'Purity Njeri', admission: 'HS2026/008', form: 'Form 1', stream: 'North', feeBalance: 15000, status: 'Pending Fees', guardian: 'John Njeri', phone: '0700-008008' },
];

const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  { id: 'a1', studentId: 's1', studentName: 'Brian Kiptoo', form: 'Form 4', date: '2026-07-01', status: 'Present' },
  { id: 'a2', studentId: 's2', studentName: 'Faith Chebet', form: 'Form 3', date: '2026-07-01', status: 'Present' },
  { id: 'a3', studentId: 's3', studentName: 'Kevin Langat', form: 'Form 2', date: '2026-07-01', status: 'Absent' },
  { id: 'a4', studentId: 's4', studentName: 'Grace Kipchoge', form: 'Form 1', date: '2026-07-01', status: 'Late' },
  { id: 'a5', studentId: 's5', studentName: 'Daniel Waweru', form: 'Form 4', date: '2026-07-01', status: 'Present' },
];

const INITIAL_EXAMS: ExamResult[] = [
  { id: 'e1', studentId: 's1', studentName: 'Brian Kiptoo', subject: 'Mathematics', form: 'Form 4', examType: 'Mid-Term', score: 82, grade: 'A', term: 'Term 2 2026' },
  { id: 'e2', studentId: 's1', studentName: 'Brian Kiptoo', subject: 'English', form: 'Form 4', examType: 'Mid-Term', score: 75, grade: 'B+', term: 'Term 2 2026' },
  { id: 'e3', studentId: 's1', studentName: 'Brian Kiptoo', subject: 'Biology', form: 'Form 4', examType: 'Mid-Term', score: 91, grade: 'A', term: 'Term 2 2026' },
  { id: 'e4', studentId: 's2', studentName: 'Faith Chebet', subject: 'Mathematics', form: 'Form 3', examType: 'Mid-Term', score: 68, grade: 'B', term: 'Term 2 2026' },
  { id: 'e5', studentId: 's2', studentName: 'Faith Chebet', subject: 'English', form: 'Form 3', examType: 'Mid-Term', score: 80, grade: 'A', term: 'Term 2 2026' },
  { id: 'e6', studentId: 's3', studentName: 'Kevin Langat', subject: 'Mathematics', form: 'Form 2', examType: 'Mid-Term', score: 55, grade: 'C+', term: 'Term 2 2026' },
  { id: 'e7', studentId: 's5', studentName: 'Daniel Waweru', subject: 'Mathematics', form: 'Form 4', examType: 'End-Term', score: 88, grade: 'A', term: 'Term 2 2026' },
  { id: 'e8', studentId: 's5', studentName: 'Daniel Waweru', subject: 'Chemistry', form: 'Form 4', examType: 'End-Term', score: 72, grade: 'B+', term: 'Term 2 2026' },
];

const INITIAL_BOOKS: LibraryBook[] = [
  { id: 'b1', title: 'Mathematics Form 4', author: 'KIE', isbn: '978-9966-25-001', subject: 'Mathematics', available: true },
  { id: 'b2', title: 'English Grammar Advanced', author: 'Oxford', isbn: '978-0-19-001', subject: 'English', available: false, borrowedBy: 'Brian Kiptoo', dueDate: '2026-07-15' },
  { id: 'b3', title: 'Biology Form 3 & 4', author: 'KIE', isbn: '978-9966-25-002', subject: 'Biology', available: true },
  { id: 'b4', title: 'History & Government', author: 'KIE', isbn: '978-9966-25-003', subject: 'History', available: false, borrowedBy: 'Faith Chebet', dueDate: '2026-07-10' },
  { id: 'b5', title: 'Chemistry Practical', author: 'KIE', isbn: '978-9966-25-004', subject: 'Chemistry', available: true },
  { id: 'b6', title: 'Kiswahili Fasihi', author: 'EAEP', isbn: '978-9966-25-005', subject: 'Kiswahili', available: true },
  { id: 'b7', title: 'Physics Form 1-4', author: 'KIE', isbn: '978-9966-25-006', subject: 'Physics', available: false, borrowedBy: 'Daniel Waweru', dueDate: '2026-06-30' },
  { id: 'b8', title: 'Geography of Kenya', author: 'KIE', isbn: '978-9966-25-007', subject: 'Geography', available: true },
];

const INITIAL_HOSTEL: HostelRecord[] = [
  { id: 'h1', studentId: 's1', studentName: 'Brian Kiptoo', hostel: 'Boys A', room: 'A-12', bed: 'Bed 2', status: 'Resident' },
  { id: 'h2', studentId: 's3', studentName: 'Kevin Langat', hostel: 'Boys A', room: 'A-08', bed: 'Bed 1', status: 'Resident' },
  { id: 'h3', studentId: 's5', studentName: 'Daniel Waweru', hostel: 'Boys B', room: 'B-21', bed: 'Bed 3', status: 'On Leave' },
  { id: 'h4', studentId: 's7', studentName: 'Samuel Otieno', hostel: 'Boys B', room: 'B-05', bed: 'Bed 1', status: 'Resident' },
  { id: 'h5', studentId: 's2', studentName: 'Faith Chebet', hostel: 'Girls', room: 'G-14', bed: 'Bed 2', status: 'Resident' },
  { id: 'h6', studentId: 's4', studentName: 'Grace Kipchoge', hostel: 'Girls', room: 'G-03', bed: 'Bed 4', status: 'Absent' },
  { id: 'h7', studentId: 's6', studentName: 'Mercy Achieng', hostel: 'Girls', room: 'G-07', bed: 'Bed 1', status: 'Resident' },
  { id: 'h8', studentId: 's8', studentName: 'Purity Njeri', hostel: 'Girls', room: 'G-11', bed: 'Bed 3', status: 'Resident' },
];

interface SchoolStore {
  students: Student[];
  attendance: AttendanceRecord[];
  exams: ExamResult[];
  books: LibraryBook[];
  hostel: HostelRecord[];

  // Students
  addStudent: (student: Omit<Student, 'id'>) => void;
  updateStudent: (id: string, updates: Partial<Student>) => void;
  promoteStudent: (id: string) => string;
  promoteAll: (fromForm: FormLevel) => number;

  // Attendance
  markAttendance: (record: Omit<AttendanceRecord, 'id'>) => void;
  updateAttendance: (id: string, status: AttendanceRecord['status']) => void;

  // Exams
  addExamResult: (result: Omit<ExamResult, 'id' | 'grade'>) => void;
  updateExamResult: (id: string, score: number) => void;

  // Library
  borrowBook: (bookId: string, studentName: string, dueDate: string) => void;
  returnBook: (bookId: string) => void;
  addBook: (book: Omit<LibraryBook, 'id'>) => void;

  // Hostel
  updateHostelStatus: (id: string, status: HostelRecord['status']) => void;
  assignHostel: (record: Omit<HostelRecord, 'id'>) => void;
}

const FORM_ORDER: FormLevel[] = ['Form 1', 'Form 2', 'Form 3', 'Form 4'];

export const useSchoolStore = create<SchoolStore>()(
  persist(
    (set, get) => ({
      students: INITIAL_STUDENTS,
      attendance: INITIAL_ATTENDANCE,
      exams: INITIAL_EXAMS,
      books: INITIAL_BOOKS,
      hostel: INITIAL_HOSTEL,

      addStudent: (student) => {
        const id = `s${Date.now()}`;
        set((state) => ({ students: [...state.students, { ...student, id }] }));
      },

      updateStudent: (id, updates) => {
        set((state) => ({
          students: state.students.map((s) => (s.id === id ? { ...s, ...updates } : s)),
        }));
      },

      promoteStudent: (id) => {
        const student = get().students.find((s) => s.id === id);
        if (!student) return 'Student not found';
        const currentIndex = FORM_ORDER.indexOf(student.form);
        if (currentIndex === 3) return `${student.name} is already in Form 4 (graduating class)`;
        const nextForm = FORM_ORDER[currentIndex + 1];
        set((state) => ({
          students: state.students.map((s) => (s.id === id ? { ...s, form: nextForm } : s)),
        }));
        return `${student.name} promoted from ${student.form} to ${nextForm}`;
      },

      promoteAll: (fromForm) => {
        const students = get().students.filter((s) => s.form === fromForm);
        const currentIndex = FORM_ORDER.indexOf(fromForm);
        if (currentIndex === 3) return 0;
        const nextForm = FORM_ORDER[currentIndex + 1];
        set((state) => ({
          students: state.students.map((s) =>
            s.form === fromForm ? { ...s, form: nextForm } : s
          ),
        }));
        return students.length;
      },

      markAttendance: (record) => {
        const id = `a${Date.now()}`;
        set((state) => ({ attendance: [...state.attendance, { ...record, id }] }));
      },

      updateAttendance: (id, status) => {
        set((state) => ({
          attendance: state.attendance.map((a) => (a.id === id ? { ...a, status } : a)),
        }));
      },

      addExamResult: (result) => {
        const id = `e${Date.now()}`;
        const grade = getGrade(result.score);
        set((state) => ({ exams: [...state.exams, { ...result, id, grade }] }));
      },

      updateExamResult: (id, score) => {
        const grade = getGrade(score);
        set((state) => ({
          exams: state.exams.map((e) => (e.id === id ? { ...e, score, grade } : e)),
        }));
      },

      borrowBook: (bookId, studentName, dueDate) => {
        set((state) => ({
          books: state.books.map((b) =>
            b.id === bookId ? { ...b, available: false, borrowedBy: studentName, dueDate } : b
          ),
        }));
      },

      returnBook: (bookId) => {
        set((state) => ({
          books: state.books.map((b) =>
            b.id === bookId ? { ...b, available: true, borrowedBy: undefined, dueDate: undefined } : b
          ),
        }));
      },

      addBook: (book) => {
        const id = `b${Date.now()}`;
        set((state) => ({ books: [...state.books, { ...book, id }] }));
      },

      updateHostelStatus: (id, status) => {
        set((state) => ({
          hostel: state.hostel.map((h) => (h.id === id ? { ...h, status } : h)),
        }));
      },

      assignHostel: (record) => {
        const id = `h${Date.now()}`;
        set((state) => ({ hostel: [...state.hostel, { ...record, id }] }));
      },
    }),
    { name: 'school-store' }
  )
);
