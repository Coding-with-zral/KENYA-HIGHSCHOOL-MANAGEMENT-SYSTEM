import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type StudentStatus = 'Active' | 'Pending Fees' | 'Suspended' | 'Graduated';
export type SchoolLevel = 'Junior School' | 'Senior School';
export type GradeLevel =
  | 'Grade 7'
  | 'Grade 8'
  | 'Grade 9'
  | 'Grade 10'
  | 'Grade 11'
  | 'Grade 12';
export type FormLevel = GradeLevel;
export type Stream = 'North' | 'South' | 'East' | 'West';
export type Pathway = 'STEM' | 'Social Sciences' | 'Arts & Sports Science';
export type CBCCompetency = 'EE' | 'ME' | 'AE' | 'BE';
export type AssessmentType =
  | 'Formative SBA'
  | 'Summative Mid-Term'
  | 'Summative End-Term'
  | 'KJSEA Mock'
  | 'Senior School Assessment';
export type PaymentMethod = 'M-Pesa' | 'Bank Transfer' | 'Cash' | 'Card';
export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';

export const JUNIOR_GRADES: GradeLevel[] = ['Grade 7', 'Grade 8', 'Grade 9'];
export const SENIOR_GRADES: GradeLevel[] = ['Grade 10', 'Grade 11', 'Grade 12'];
export const ALL_GRADES: GradeLevel[] = [...JUNIOR_GRADES, ...SENIOR_GRADES];
export const STREAMS: Stream[] = ['North', 'South', 'East', 'West'];
export const PATHWAYS: Pathway[] = ['STEM', 'Social Sciences', 'Arts & Sports Science'];
export const DAYS_OF_WEEK: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
export const TIME_SLOTS: string[] = [
  '08:00 - 09:00',
  '09:00 - 10:00',
  '10:30 - 11:30',
  '11:30 - 12:30',
  '14:00 - 15:00',
  '15:00 - 16:00',
];

export const PATHWAY_TRACKS: Record<Pathway, string[]> = {
  STEM: ['Pure Sciences', 'Applied Sciences', 'Technical Studies'],
  'Social Sciences': ['Humanities & Business Studies', 'Languages & Literature'],
  'Arts & Sports Science': ['Performing Arts', 'Visual Arts', 'Sports Science'],
};

export const PATHWAY_META: Record<
  Pathway,
  { icon: string; badge: string; bar: string; cardBg: string; border: string; description: string; subjects: string[] }
> = {
  STEM: {
    icon: '🔬',
    badge: 'bg-blue-100 text-blue-700',
    bar: 'bg-blue-600',
    cardBg: 'bg-blue-50',
    border: 'border-blue-200',
    description: 'Science, Technology, Engineering & Mathematics for innovation and technical careers.',
    subjects: ['Physics', 'Chemistry', 'Biology', 'Computer Studies', 'Core Mathematics', 'Engineering Design', 'Agriculture'],
  },
  'Social Sciences': {
    icon: '🌍',
    badge: 'bg-emerald-100 text-emerald-700',
    bar: 'bg-emerald-600',
    cardBg: 'bg-emerald-50',
    border: 'border-emerald-200',
    description: 'Humanities, Business, Law, Economics, Languages & Literature studies.',
    subjects: ['History & Citizenship', 'Geography', 'Business Studies', 'Economics', 'Literature in English', 'Fasihi ya Kiswahili', 'CRE / IRE'],
  },
  'Arts & Sports Science': {
    icon: '🎨',
    badge: 'bg-amber-100 text-amber-700',
    bar: 'bg-amber-500',
    cardBg: 'bg-amber-50',
    border: 'border-amber-200',
    description: 'Creative expression, Performing & Visual Arts, Athletics and Sports Science.',
    subjects: ['Fine Arts', 'Music & Dance', 'Theatre & Film', 'Sports Science', 'Physical Education', 'Media Studies'],
  },
};

export const JSS_SUBJECTS: string[] = [
  'English', 'Kiswahili', 'Mathematics', 'Integrated Science', 'Social Studies',
  'Pre-Technical Studies', 'Agriculture & Nutrition', 'Creative Arts & Sports', 'Religious Education',
];

export const SENIOR_COMPULSORY_SUBJECTS: string[] = [
  'English', 'Kiswahili', 'Core Mathematics', 'Community Service Learning', 'Physical Education',
];

export const SENIOR_ELECTIVE_SUBJECTS: string[] = [
  'Physics', 'Chemistry', 'Biology', 'Computer Studies', 'Engineering Design', 'Agriculture',
  'History & Citizenship', 'Geography', 'Business Studies', 'Economics', 'Literature in English',
  'CRE / IRE', 'Fine Arts', 'Music & Dance', 'Theatre & Film', 'Sports Science',
];

export const ALL_SUBJECTS: string[] = Array.from(
  new Set([...JSS_SUBJECTS, ...SENIOR_COMPULSORY_SUBJECTS, ...SENIOR_ELECTIVE_SUBJECTS])
);

export const getSchoolLevel = (grade: GradeLevel): SchoolLevel =>
  JUNIOR_GRADES.includes(grade) ? 'Junior School' : 'Senior School';

export const getCBCCompetency = (score: number): CBCCompetency => {
  if (score >= 80) return 'EE';
  if (score >= 60) return 'ME';
  if (score >= 40) return 'AE';
  return 'BE';
};

export const CBC_META: Record<
  CBCCompetency,
  { label: string; full: string; range: string; points: number; badge: string; bar: string }
> = {
  EE: { label: 'EE', full: 'Exceeding Expectations', range: '80–100%', points: 4, badge: 'bg-green-100 text-green-700', bar: 'bg-green-600' },
  ME: { label: 'ME', full: 'Meeting Expectations', range: '60–79%', points: 3, badge: 'bg-blue-100 text-blue-700', bar: 'bg-blue-600' },
  AE: { label: 'AE', full: 'Approaching Expectations', range: '40–59%', points: 2, badge: 'bg-yellow-100 text-yellow-700', bar: 'bg-yellow-500' },
  BE: { label: 'BE', full: 'Below Expectations', range: '0–39%', points: 1, badge: 'bg-red-100 text-red-700', bar: 'bg-red-600' },
};

export interface SchoolProfile {
  name: string;
  motto: string;
  location: string;
  paybill: string;
  term: string;
  academicYear: string;
  logoEmoji: string;
  phone: string;
  email: string;
}

export interface Student {
  id: string;
  name: string;
  admission: string;
  assessmentNo?: string;
  grade: GradeLevel;
  level: SchoolLevel;
  stream: Stream;
  pathway?: Pathway;
  pathwayTrack?: string;
  feeBalance: number;
  status: StudentStatus;
  guardian: string;
  phone: string;
}

export interface Teacher {
  id: string;
  name: string;
  dept: string;
  subject: string;
  schoolLevel: 'Junior School' | 'Senior School' | 'Both';
  tsc: string;
  email: string;
  phone: string;
  status: 'Active' | 'On Leave';
}

export interface StaffAttendanceRecord {
  id: string;
  teacherId: string;
  teacherName: string;
  date: string;
  status: 'Present' | 'Absent' | 'On Leave';
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  grade: GradeLevel;
  level: SchoolLevel;
  date: string;
  status: 'Present' | 'Absent' | 'Late';
}

export interface ExamResult {
  id: string;
  studentId: string;
  studentName: string;
  subject: string;
  grade: GradeLevel;
  schoolLevel: SchoolLevel;
  examType: AssessmentType;
  score: number;
  competency: CBCCompetency;
  term: string;
}

export interface LibraryBook {
  id: string;
  title: string;
  author: string;
  isbn: string;
  subject: string;
  schoolLevel: SchoolLevel | 'Both';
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

export interface CSLProject {
  id: string;
  studentId: string;
  studentName: string;
  grade: GradeLevel;
  level: SchoolLevel;
  title: string;
  category: 'Environmental' | 'Community Health' | 'Civic Education' | 'Digital Literacy' | 'School Improvement';
  hours: number;
  status: 'In Progress' | 'Submitted' | 'Approved';
  date: string;
}

export interface FeeStructureItem {
  grade: GradeLevel;
  level: SchoolLevel;
  tuition: number;
  boarding: number;
  activityAndCSL: number;
}

export interface FeePayment {
  id: string;
  studentId: string;
  studentName: string;
  grade: GradeLevel;
  amount: number;
  method: PaymentMethod;
  reference: string;
  date: string;
  term: string;
  recordedBy: string;
}

export interface TransportRoute {
  id: string;
  name: string;
  busPlate: string;
  driverName: string;
  driverPhone: string;
  capacity: number;
  fuelLitres: number;
  distanceKm: number;
  status: 'Active' | 'Maintenance' | 'Standby';
  stops: string[];
  assignedStudentIds: string[];
}

export interface TimetableSlot {
  id: string;
  day: DayOfWeek;
  time: string;
  grade: GradeLevel;
  subject: string;
  teacher: string;
  room: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  category: 'Assessment' | 'Term Date' | 'CSL' | 'Parents' | 'Sports' | 'Holiday';
  level: 'All' | SchoolLevel;
  description: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  audience: 'All' | 'Junior School' | 'Senior School' | 'Parents' | 'Staff';
  pinned?: boolean;
  author: string;
  date: string;
}

export interface SMSLog {
  id: string;
  audience: string;
  recipients: number;
  message: string;
  status: 'Queued' | 'Sent';
  sentBy: string;
  date: string;
}

export interface InboxMessage {
  id: string;
  studentId: string;
  studentName: string;
  senderName: string;
  senderRole: 'parent' | 'student' | 'teacher' | 'admin' | 'principal';
  subject: string;
  body: string;
  date: string;
  read: boolean;
}

export interface WelfareRecord {
  id: string;
  studentId: string;
  studentName: string;
  grade: GradeLevel;
  type: 'Merit' | 'Guidance' | 'Disciplinary';
  title: string;
  description: string;
  points: number;
  status: 'Resolved' | 'Open' | 'Awarded';
  reportedBy: string;
  date: string;
}

export interface Club {
  id: string;
  name: string;
  category: 'STEM' | 'Arts & Culture' | 'Sports' | 'Civic & Service' | 'Academic';
  patron: string;
  meetingDay: string;
  memberIds: string[];
}

const INITIAL_SCHOOL_PROFILE: SchoolProfile = {
  name: 'Kenya CBC High School',
  motto: 'Competence, Character & Innovation',
  location: 'Eldoret, Uasin Gishu County',
  paybill: '522522',
  term: 'Term 2 2026',
  academicYear: '2026',
  logoEmoji: '🎓',
  phone: '+254 700 123 456',
  email: 'info@kenyacbc.sc.ke',
};

const INITIAL_STUDENTS: Student[] = [
  { id: 's1', name: 'Brian Kiptoo', admission: 'SSS2026/001', assessmentNo: 'KNEC-12-00412', grade: 'Grade 12', level: 'Senior School', stream: 'West', pathway: 'STEM', pathwayTrack: 'Pure Sciences', feeBalance: 12500, status: 'Active', guardian: 'Peter Kiptoo', phone: '0722-001001' },
  { id: 's2', name: 'Faith Chebet', admission: 'SSS2026/002', assessmentNo: 'KNEC-11-00318', grade: 'Grade 11', level: 'Senior School', stream: 'North', pathway: 'Social Sciences', pathwayTrack: 'Humanities & Business Studies', feeBalance: 0, status: 'Active', guardian: 'Agnes Chebet', phone: '0733-002002' },
  { id: 's3', name: 'Kevin Langat', admission: 'JSS2026/003', assessmentNo: 'KJSEA-09-00145', grade: 'Grade 9', level: 'Junior School', stream: 'East', pathway: 'STEM', pathwayTrack: 'Technical Studies', feeBalance: 8000, status: 'Pending Fees', guardian: 'David Langat', phone: '0711-003003' },
  { id: 's4', name: 'Grace Kipchoge', admission: 'JSS2026/004', assessmentNo: 'KEMIS-07-00204', grade: 'Grade 7', level: 'Junior School', stream: 'South', feeBalance: 5000, status: 'Active', guardian: 'Peter Kiptoo', phone: '0722-001001' },
  { id: 's5', name: 'Daniel Waweru', admission: 'SSS2026/005', assessmentNo: 'KNEC-12-00455', grade: 'Grade 12', level: 'Senior School', stream: 'North', pathway: 'STEM', pathwayTrack: 'Applied Sciences', feeBalance: 0, status: 'Active', guardian: 'Paul Waweru', phone: '0722-005005' },
  { id: 's6', name: 'Mercy Achieng', admission: 'SSS2026/006', assessmentNo: 'KNEC-10-00511', grade: 'Grade 10', level: 'Senior School', stream: 'East', pathway: 'Arts & Sports Science', pathwayTrack: 'Performing Arts', feeBalance: 3000, status: 'Active', guardian: 'Jane Achieng', phone: '0733-006006' },
  { id: 's7', name: 'Samuel Otieno', admission: 'JSS2026/007', assessmentNo: 'KEMIS-08-00189', grade: 'Grade 8', level: 'Junior School', stream: 'West', feeBalance: 0, status: 'Active', guardian: 'Collins Otieno', phone: '0711-007007' },
  { id: 's8', name: 'Purity Njeri', admission: 'JSS2026/008', assessmentNo: 'KJSEA-09-00172', grade: 'Grade 9', level: 'Junior School', stream: 'North', pathway: 'Social Sciences', pathwayTrack: 'Languages & Literature', feeBalance: 15000, status: 'Pending Fees', guardian: 'John Njeri', phone: '0700-008008' },
  { id: 's9', name: 'Ian Mutua', admission: 'SSS2026/009', assessmentNo: 'KNEC-10-00542', grade: 'Grade 10', level: 'Senior School', stream: 'South', pathway: 'STEM', pathwayTrack: 'Technical Studies', feeBalance: 0, status: 'Active', guardian: 'Joseph Mutua', phone: '0720-009009' },
  { id: 's10', name: 'Sharon Moraa', admission: 'SSS2026/010', assessmentNo: 'KNEC-11-00394', grade: 'Grade 11', level: 'Senior School', stream: 'West', pathway: 'Arts & Sports Science', pathwayTrack: 'Sports Science', feeBalance: 4500, status: 'Active', guardian: 'Esther Moraa', phone: '0712-010010' },
  { id: 's11', name: 'Caleb Kiprono', admission: 'JSS2026/011', assessmentNo: 'KJSEA-09-00199', grade: 'Grade 9', level: 'Junior School', stream: 'West', feeBalance: 0, status: 'Active', guardian: 'Noah Kiprono', phone: '0721-011011' },
  { id: 's12', name: 'Lydia Wambui', admission: 'SSS2026/012', assessmentNo: 'KNEC-12-00480', grade: 'Grade 12', level: 'Senior School', stream: 'East', pathway: 'Social Sciences', pathwayTrack: 'Humanities & Business Studies', feeBalance: 0, status: 'Active', guardian: 'Mary Wambui', phone: '0701-012012' },
];

const INITIAL_TEACHERS: Teacher[] = [
  { id: 't1', name: 'John Kipchoge', dept: 'STEM & Technical', subject: 'Core Mathematics', schoolLevel: 'Senior School', tsc: 'TSC/001/2020', email: 'j.kipchoge@school.ke', phone: '0722-111001', status: 'Active' },
  { id: 't2', name: 'Mary Achieng', dept: 'Sciences & Agriculture', subject: 'Integrated Science', schoolLevel: 'Junior School', tsc: 'TSC/002/2019', email: 'm.achieng@school.ke', phone: '0733-111002', status: 'Active' },
  { id: 't3', name: 'Grace Wanjiku', dept: 'Languages & Social Sciences', subject: 'English', schoolLevel: 'Both', tsc: 'TSC/003/2021', email: 'g.wanjiku@school.ke', phone: '0711-111003', status: 'Active' },
  { id: 't4', name: 'Samuel Otieno', dept: 'Arts, Sports & CSL', subject: 'Creative Arts & Sports', schoolLevel: 'Junior School', tsc: 'TSC/004/2018', email: 's.otieno@school.ke', phone: '0722-111004', status: 'Active' },
  { id: 't5', name: 'Peter Mwangi', dept: 'STEM & Technical', subject: 'Pre-Technical Studies', schoolLevel: 'Both', tsc: 'TSC/005/2022', email: 'p.mwangi@school.ke', phone: '0700-111005', status: 'Active' },
  { id: 't6', name: 'Rose Chebet', dept: 'Languages & Social Sciences', subject: 'Economics', schoolLevel: 'Senior School', tsc: 'TSC/006/2020', email: 'r.chebet@school.ke', phone: '0733-111006', status: 'On Leave' },
];

const INITIAL_STAFF_ATTENDANCE: StaffAttendanceRecord[] = [
  { id: 'sa1', teacherId: 't1', teacherName: 'John Kipchoge', date: '2026-07-01', status: 'Present' },
  { id: 'sa2', teacherId: 't2', teacherName: 'Mary Achieng', date: '2026-07-01', status: 'Present' },
  { id: 'sa3', teacherId: 't3', teacherName: 'Grace Wanjiku', date: '2026-07-01', status: 'Present' },
  { id: 'sa4', teacherId: 't6', teacherName: 'Rose Chebet', date: '2026-07-01', status: 'On Leave' },
];

const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  { id: 'a1', studentId: 's1', studentName: 'Brian Kiptoo', grade: 'Grade 12', level: 'Senior School', date: '2026-07-01', status: 'Present' },
  { id: 'a2', studentId: 's2', studentName: 'Faith Chebet', grade: 'Grade 11', level: 'Senior School', date: '2026-07-01', status: 'Present' },
  { id: 'a3', studentId: 's3', studentName: 'Kevin Langat', grade: 'Grade 9', level: 'Junior School', date: '2026-07-01', status: 'Absent' },
  { id: 'a4', studentId: 's4', studentName: 'Grace Kipchoge', grade: 'Grade 7', level: 'Junior School', date: '2026-07-01', status: 'Late' },
  { id: 'a5', studentId: 's5', studentName: 'Daniel Waweru', grade: 'Grade 12', level: 'Senior School', date: '2026-07-01', status: 'Present' },
  { id: 'a6', studentId: 's8', studentName: 'Purity Njeri', grade: 'Grade 9', level: 'Junior School', date: '2026-07-01', status: 'Present' },
];

const INITIAL_EXAMS: ExamResult[] = [
  { id: 'e1', studentId: 's1', studentName: 'Brian Kiptoo', subject: 'Core Mathematics', grade: 'Grade 12', schoolLevel: 'Senior School', examType: 'Senior School Assessment', score: 84, competency: 'EE', term: 'Term 2 2026' },
  { id: 'e2', studentId: 's1', studentName: 'Brian Kiptoo', subject: 'Physics', grade: 'Grade 12', schoolLevel: 'Senior School', examType: 'Summative Mid-Term', score: 78, competency: 'ME', term: 'Term 2 2026' },
  { id: 'e3', studentId: 's1', studentName: 'Brian Kiptoo', subject: 'Biology', grade: 'Grade 12', schoolLevel: 'Senior School', examType: 'Formative SBA', score: 91, competency: 'EE', term: 'Term 2 2026' },
  { id: 'e4', studentId: 's2', studentName: 'Faith Chebet', subject: 'History & Citizenship', grade: 'Grade 11', schoolLevel: 'Senior School', examType: 'Summative Mid-Term', score: 74, competency: 'ME', term: 'Term 2 2026' },
  { id: 'e5', studentId: 's2', studentName: 'Faith Chebet', subject: 'English', grade: 'Grade 11', schoolLevel: 'Senior School', examType: 'Summative End-Term', score: 82, competency: 'EE', term: 'Term 2 2026' },
  { id: 'e6', studentId: 's3', studentName: 'Kevin Langat', subject: 'Integrated Science', grade: 'Grade 9', schoolLevel: 'Junior School', examType: 'KJSEA Mock', score: 67, competency: 'ME', term: 'Term 2 2026' },
  { id: 'e7', studentId: 's3', studentName: 'Kevin Langat', subject: 'Pre-Technical Studies', grade: 'Grade 9', schoolLevel: 'Junior School', examType: 'KJSEA Mock', score: 81, competency: 'EE', term: 'Term 2 2026' },
  { id: 'e8', studentId: 's4', studentName: 'Grace Kipchoge', subject: 'Mathematics', grade: 'Grade 7', schoolLevel: 'Junior School', examType: 'Formative SBA', score: 56, competency: 'AE', term: 'Term 2 2026' },
  { id: 'e9', studentId: 's4', studentName: 'Grace Kipchoge', subject: 'English', grade: 'Grade 7', schoolLevel: 'Junior School', examType: 'Summative Mid-Term', score: 76, competency: 'ME', term: 'Term 2 2026' },
  { id: 'e10', studentId: 's5', studentName: 'Daniel Waweru', subject: 'Chemistry', grade: 'Grade 12', schoolLevel: 'Senior School', examType: 'Senior School Assessment', score: 88, competency: 'EE', term: 'Term 2 2026' },
  { id: 'e11', studentId: 's6', studentName: 'Mercy Achieng', subject: 'Music & Dance', grade: 'Grade 10', schoolLevel: 'Senior School', examType: 'Formative SBA', score: 86, competency: 'EE', term: 'Term 2 2026' },
  { id: 'e12', studentId: 's8', studentName: 'Purity Njeri', subject: 'Social Studies', grade: 'Grade 9', schoolLevel: 'Junior School', examType: 'KJSEA Mock', score: 73, competency: 'ME', term: 'Term 2 2026' },
  { id: 'e13', studentId: 's11', studentName: 'Caleb Kiprono', subject: 'Agriculture & Nutrition', grade: 'Grade 9', schoolLevel: 'Junior School', examType: 'KJSEA Mock', score: 52, competency: 'AE', term: 'Term 2 2026' },
  { id: 'e14', studentId: 's12', studentName: 'Lydia Wambui', subject: 'Economics', grade: 'Grade 12', schoolLevel: 'Senior School', examType: 'Senior School Assessment', score: 76, competency: 'ME', term: 'Term 2 2026' },
  { id: 'e15', studentId: 's7', studentName: 'Samuel Otieno', subject: 'Creative Arts & Sports', grade: 'Grade 8', schoolLevel: 'Junior School', examType: 'Formative SBA', score: 38, competency: 'BE', term: 'Term 2 2026' },
];

const INITIAL_BOOKS: LibraryBook[] = [
  { id: 'b1', title: 'Core Mathematics Grade 12', author: 'KICD / KLB', isbn: '978-9966-25-101', subject: 'Core Mathematics', schoolLevel: 'Senior School', available: true },
  { id: 'b2', title: 'Integrated Science Grade 9', author: 'KICD / Oxford', isbn: '978-0-19-092', subject: 'Integrated Science', schoolLevel: 'Junior School', available: false, borrowedBy: 'Kevin Langat', dueDate: '2026-07-15' },
  { id: 'b3', title: 'Pre-Technical Studies Grade 7–9', author: 'KICD / Mentor', isbn: '978-9966-25-103', subject: 'Pre-Technical Studies', schoolLevel: 'Junior School', available: true },
  { id: 'b4', title: 'History & Citizenship Grade 11', author: 'KICD / Moran', isbn: '978-9966-25-104', subject: 'History & Citizenship', schoolLevel: 'Senior School', available: false, borrowedBy: 'Faith Chebet', dueDate: '2026-07-10' },
  { id: 'b5', title: 'Senior School Physics Practical', author: 'KICD / KLB', isbn: '978-9966-25-105', subject: 'Physics', schoolLevel: 'Senior School', available: true },
  { id: 'b6', title: 'Kiswahili Fasihi & Lugha', author: 'EAEP', isbn: '978-9966-25-106', subject: 'Kiswahili', schoolLevel: 'Both', available: true },
  { id: 'b7', title: 'Computer Studies & Coding', author: 'KICD / Longhorn', isbn: '978-9966-25-107', subject: 'Computer Studies', schoolLevel: 'Senior School', available: false, borrowedBy: 'Daniel Waweru', dueDate: '2026-06-30' },
  { id: 'b8', title: 'Creative Arts & Sports Guide', author: 'KICD', isbn: '978-9966-25-108', subject: 'Creative Arts & Sports', schoolLevel: 'Junior School', available: true },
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

const INITIAL_CSL: CSLProject[] = [
  { id: 'c1', studentId: 's1', studentName: 'Brian Kiptoo', grade: 'Grade 12', level: 'Senior School', title: 'Solar Water Pump Maintenance Drive', category: 'Environmental', hours: 42, status: 'Approved', date: '2026-06-18' },
  { id: 'c2', studentId: 's2', studentName: 'Faith Chebet', grade: 'Grade 11', level: 'Senior School', title: 'Voter & Civic Literacy Outreach', category: 'Civic Education', hours: 28, status: 'Submitted', date: '2026-06-25' },
  { id: 'c3', studentId: 's3', studentName: 'Kevin Langat', grade: 'Grade 9', level: 'Junior School', title: 'School Tree Nursery & Composting', category: 'Environmental', hours: 18, status: 'In Progress', date: '2026-07-01' },
  { id: 'c4', studentId: 's6', studentName: 'Mercy Achieng', grade: 'Grade 10', level: 'Senior School', title: 'Youth Mental Health Awareness Drama', category: 'Community Health', hours: 30, status: 'Approved', date: '2026-06-12' },
  { id: 'c5', studentId: 's8', studentName: 'Purity Njeri', grade: 'Grade 9', level: 'Junior School', title: 'Peer Digital Literacy Club', category: 'Digital Literacy', hours: 14, status: 'Submitted', date: '2026-06-29' },
];

const INITIAL_FEE_STRUCTURE: FeeStructureItem[] = [
  { grade: 'Grade 7', level: 'Junior School', tuition: 12000, boarding: 14000, activityAndCSL: 3500 },
  { grade: 'Grade 8', level: 'Junior School', tuition: 12000, boarding: 14000, activityAndCSL: 3500 },
  { grade: 'Grade 9', level: 'Junior School', tuition: 13500, boarding: 14500, activityAndCSL: 4500 },
  { grade: 'Grade 10', level: 'Senior School', tuition: 18000, boarding: 18500, activityAndCSL: 5500 },
  { grade: 'Grade 11', level: 'Senior School', tuition: 18000, boarding: 18500, activityAndCSL: 5500 },
  { grade: 'Grade 12', level: 'Senior School', tuition: 19500, boarding: 19000, activityAndCSL: 6500 },
];

const INITIAL_PAYMENTS: FeePayment[] = [
  { id: 'p1', studentId: 's1', studentName: 'Brian Kiptoo', grade: 'Grade 12', amount: 32500, method: 'M-Pesa', reference: 'UB7K9L2M1P', date: '2026-05-12', term: 'Term 2 2026', recordedBy: 'James Mwangi' },
  { id: 'p2', studentId: 's2', studentName: 'Faith Chebet', grade: 'Grade 11', amount: 42000, method: 'Bank Transfer', reference: 'KCB-982341', date: '2026-05-08', term: 'Term 2 2026', recordedBy: 'James Mwangi' },
  { id: 'p3', studentId: 's4', studentName: 'Grace Kipchoge', grade: 'Grade 7', amount: 24500, method: 'M-Pesa', reference: 'UB8R4T6W2Q', date: '2026-05-14', term: 'Term 2 2026', recordedBy: 'James Mwangi' },
  { id: 'p4', studentId: 's5', studentName: 'Daniel Waweru', grade: 'Grade 12', amount: 45000, method: 'M-Pesa', reference: 'UB9M3X1Z8V', date: '2026-05-04', term: 'Term 2 2026', recordedBy: 'James Mwangi' },
  { id: 'p5', studentId: 's6', studentName: 'Mercy Achieng', grade: 'Grade 10', amount: 39000, method: 'Cash', reference: 'CSH-2026-044', date: '2026-05-19', term: 'Term 2 2026', recordedBy: 'James Mwangi' },
  { id: 'p6', studentId: 's9', studentName: 'Ian Mutua', grade: 'Grade 10', amount: 42000, method: 'Card', reference: 'POS-77412', date: '2026-05-20', term: 'Term 2 2026', recordedBy: 'James Mwangi' },
];

const INITIAL_ROUTES: TransportRoute[] = [
  { id: 'r1', name: 'Route A — Eldoret Town & Kapsoya', busPlate: 'KDA 412B', driverName: 'Joseph Korir', driverPhone: '0722-401001', capacity: 52, fuelLitres: 140, distanceKm: 28, status: 'Active', stops: ['Town Stage', 'Kapsoya', 'Maili Nne', 'School Gate'], assignedStudentIds: ['s1', 's4', 's7'] },
  { id: 'r2', name: 'Route B — Langas & Pioneer', busPlate: 'KDC 889K', driverName: 'Bernard Kiprotich', driverPhone: '0733-402002', capacity: 45, fuelLitres: 95, distanceKm: 22, status: 'Active', stops: ['Langas Centre', 'Pioneer Estate', 'Annex', 'School Gate'], assignedStudentIds: ['s2', 's6', 's9'] },
  { id: 'r3', name: 'Route C — Huruma & Kimumu', busPlate: 'KDE 205M', driverName: 'Patrick Ochieng', driverPhone: '0711-403003', capacity: 40, fuelLitres: 62, distanceKm: 19, status: 'Maintenance', stops: ['Huruma', 'Kimumu', 'Chepkoilel', 'School Gate'], assignedStudentIds: ['s3', 's8'] },
];

const INITIAL_TIMETABLE: TimetableSlot[] = [
  { id: 'tt1', day: 'Monday', time: '08:00 - 09:00', grade: 'Grade 12', subject: 'Core Mathematics', teacher: 'John Kipchoge', room: 'SSS Lab 1' },
  { id: 'tt2', day: 'Monday', time: '09:00 - 10:00', grade: 'Grade 12', subject: 'Physics', teacher: 'Peter Mwangi', room: 'Physics Lab' },
  { id: 'tt3', day: 'Tuesday', time: '08:00 - 09:00', grade: 'Grade 12', subject: 'Biology', teacher: 'Mary Achieng', room: 'Bio Lab' },
  { id: 'tt4', day: 'Wednesday', time: '10:30 - 11:30', grade: 'Grade 12', subject: 'Community Service Learning', teacher: 'Samuel Otieno', room: 'Field Hub' },
  { id: 'tt5', day: 'Thursday', time: '14:00 - 15:00', grade: 'Grade 12', subject: 'English', teacher: 'Grace Wanjiku', room: 'Room 12W' },
  { id: 'tt6', day: 'Friday', time: '09:00 - 10:00', grade: 'Grade 12', subject: 'Chemistry', teacher: 'Peter Mwangi', room: 'Chem Lab' },
  { id: 'tt7', day: 'Monday', time: '08:00 - 09:00', grade: 'Grade 9', subject: 'Integrated Science', teacher: 'Mary Achieng', room: 'JSS Lab 2' },
  { id: 'tt8', day: 'Tuesday', time: '10:30 - 11:30', grade: 'Grade 9', subject: 'Pre-Technical Studies', teacher: 'Peter Mwangi', room: 'Tech Workshop' },
  { id: 'tt9', day: 'Wednesday', time: '09:00 - 10:00', grade: 'Grade 9', subject: 'Social Studies', teacher: 'Grace Wanjiku', room: 'Room 9E' },
  { id: 'tt10', day: 'Thursday', time: '11:30 - 12:30', grade: 'Grade 9', subject: 'Creative Arts & Sports', teacher: 'Samuel Otieno', room: 'Main Pitch' },
  { id: 'tt11', day: 'Monday', time: '08:00 - 09:00', grade: 'Grade 7', subject: 'Mathematics', teacher: 'John Kipchoge', room: 'Room 7S' },
  { id: 'tt12', day: 'Wednesday', time: '08:00 - 09:00', grade: 'Grade 7', subject: 'English', teacher: 'Grace Wanjiku', room: 'Room 7S' },
  { id: 'tt13', day: 'Friday', time: '10:30 - 11:30', grade: 'Grade 7', subject: 'Agriculture & Nutrition', teacher: 'Mary Achieng', room: 'School Farm' },
];

const INITIAL_CALENDAR: CalendarEvent[] = [
  { id: 'ev1', title: 'Term 2 Opening & Reporting Day', date: '2026-05-04', category: 'Term Date', level: 'All', description: 'Boarders report by 4:00 PM; day scholars at 7:45 AM.' },
  { id: 'ev2', title: 'Grade 9 KJSEA Mock Series', date: '2026-07-06', category: 'Assessment', level: 'Junior School', description: 'National-format mock exams across all 9 core JSS learning areas.' },
  { id: 'ev3', title: 'Grade 12 Senior School Assessment', date: '2026-07-13', category: 'Assessment', level: 'Senior School', description: 'Pathway-specific summative papers for STEM, Social Sciences & Arts.' },
  { id: 'ev4', title: 'CSL Portfolio Submission Deadline', date: '2026-07-20', category: 'CSL', level: 'All', description: 'All Community Service Learning logs verified by class mentors.' },
  { id: 'ev5', title: 'Grade 9 Pathway Placement Forum', date: '2026-07-24', category: 'Parents', level: 'Junior School', description: 'Parents & learners meet HODs to finalize Senior School pathway choices.' },
  { id: 'ev6', title: 'Inter-School Athletics & Arts Gala', date: '2026-07-30', category: 'Sports', level: 'All', description: 'Track, field, drama, and music showcase hosted at the main stadium.' },
  { id: 'ev7', title: 'Term 2 Closing & Report Card Day', date: '2026-08-07', category: 'Term Date', level: 'All', description: 'CBC progress reports issued to parents and guardians.' },
];

const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  { id: 'an1', title: 'Grade 9 KJSEA Mock Timetable Published', body: 'Mocks begin next Monday at 8:00 AM. Ensure learners carry geometric sets and assessment numbers.', audience: 'Junior School', pinned: true, author: 'Dr. Margaret Wanjiku', date: '2026-06-28' },
  { id: 'an2', title: 'Senior School Pathway Placement Forum', body: 'Parents and Grade 9 learners are invited this Friday at 9:00 AM in the Main Hall.', audience: 'Parents', pinned: true, author: 'Admin User', date: '2026-06-26' },
  { id: 'an3', title: 'CSL Portfolio Verification Deadline', body: 'All Community Service Learning hours must be logged and verified by class mentors before 20th July.', audience: 'All', author: 'Samuel Otieno', date: '2026-06-24' },
  { id: 'an4', title: 'STEM Fair Team Commendation', body: 'Congratulations to our Senior School STEM team for ranking Top 3 at the regional innovation fair.', audience: 'Senior School', author: 'John Kipchoge', date: '2026-06-20' },
];

const INITIAL_SMS_LOGS: SMSLog[] = [
  { id: 'sm1', audience: 'Learners Owing Fees', recipients: 5, message: 'Dear Parent, kindly clear Term 2 fee balance via M-Pesa Paybill 522522 before 15th July.', status: 'Sent', sentBy: 'James Mwangi', date: '2026-06-25' },
  { id: 'sm2', audience: 'Grade 9', recipients: 3, message: 'Reminder: KJSEA Mock briefing takes place tomorrow at 8:30 AM. All learners expected on time.', status: 'Sent', sentBy: 'Dr. Margaret Wanjiku', date: '2026-06-27' },
];

const INITIAL_MESSAGES: InboxMessage[] = [
  { id: 'm1', studentId: 's1', studentName: 'Brian Kiptoo', senderName: 'Peter Kiptoo', senderRole: 'parent', subject: 'Grade 12 Physics Lab Coaching', body: 'Good afternoon teacher, could Brian join the Friday afternoon Physics practical revision group?', date: '2026-06-28', read: false },
  { id: 'm2', studentId: 's1', studentName: 'Brian Kiptoo', senderName: 'John Kipchoge', senderRole: 'teacher', subject: 'Re: Grade 12 Physics Lab Coaching', body: 'Yes, we meet every Friday 3:00–4:30 PM in the Physics Lab. Brian is very welcome.', date: '2026-06-28', read: true },
  { id: 'm3', studentId: 's4', studentName: 'Grace Kipchoge', senderName: 'Peter Kiptoo', senderRole: 'parent', subject: 'Late arrival on Monday', body: 'Grace will arrive around 8:15 AM due to a morning clinic appointment.', date: '2026-06-29', read: false },
];

const INITIAL_WELFARE: WelfareRecord[] = [
  { id: 'w1', studentId: 's1', studentName: 'Brian Kiptoo', grade: 'Grade 12', type: 'Merit', title: 'Regional Science Fair Winner', description: 'Led the solar water pump engineering showcase for Senior School STEM.', points: 25, status: 'Awarded', reportedBy: 'John Kipchoge', date: '2026-06-19' },
  { id: 'w2', studentId: 's6', studentName: 'Mercy Achieng', grade: 'Grade 10', type: 'Merit', title: 'Drama Festival Lead Performer', description: 'Awarded Best Spoken Word & Stage Direction.', points: 15, status: 'Awarded', reportedBy: 'Samuel Otieno', date: '2026-06-22' },
  { id: 'w3', studentId: 's3', studentName: 'Kevin Langat', grade: 'Grade 9', type: 'Guidance', title: 'KJSEA Revision Coaching', description: 'Paired with a Grade 12 peer mentor for Integrated Science prep.', points: 0, status: 'Open', reportedBy: 'Mary Achieng', date: '2026-06-27' },
  { id: 'w4', studentId: 's7', studentName: 'Samuel Otieno', grade: 'Grade 8', type: 'Disciplinary', title: 'Late Submission of Lab Journal', description: 'Reminder issued and parent notified; journal submitted next morning.', points: -5, status: 'Resolved', reportedBy: 'Mary Achieng', date: '2026-06-21' },
];

const INITIAL_CLUBS: Club[] = [
  { id: 'cl1', name: 'Robotics & STEM Innovators', category: 'STEM', patron: 'John Kipchoge', meetingDay: 'Wednesday 4:00 PM', memberIds: ['s1', 's3', 's5', 's9'] },
  { id: 'cl2', name: 'Drama, Music & Film Society', category: 'Arts & Culture', patron: 'Samuel Otieno', meetingDay: 'Thursday 4:00 PM', memberIds: ['s6', 's8', 's10'] },
  { id: 'cl3', name: 'Athletics & Football Squad', category: 'Sports', patron: 'Samuel Otieno', meetingDay: 'Tuesday 4:00 PM', memberIds: ['s1', 's7', 's10', 's11'] },
  { id: 'cl4', name: 'Environmental & Green Schools', category: 'Civic & Service', patron: 'Mary Achieng', meetingDay: 'Friday 3:30 PM', memberIds: ['s2', 's3', 's4', 's12'] },
  { id: 'cl5', name: 'Debate & Journalism Club', category: 'Academic', patron: 'Grace Wanjiku', meetingDay: 'Monday 4:00 PM', memberIds: ['s2', 's8', 's12'] },
];

export interface SchoolSnapshot {
  version: number;
  exportedAt: string;
  schoolProfile: SchoolProfile;
  students: Student[];
  teachers: Teacher[];
  staffAttendance: StaffAttendanceRecord[];
  attendance: AttendanceRecord[];
  exams: ExamResult[];
  books: LibraryBook[];
  hostel: HostelRecord[];
  cslProjects: CSLProject[];
  feeStructure: FeeStructureItem[];
  payments: FeePayment[];
  routes: TransportRoute[];
  timetable: TimetableSlot[];
  calendarEvents: CalendarEvent[];
  announcements: Announcement[];
  smsLogs: SMSLog[];
  messages: InboxMessage[];
  welfareRecords: WelfareRecord[];
  clubs: Club[];
}

interface SchoolStore {
  schoolProfile: SchoolProfile;
  students: Student[];
  teachers: Teacher[];
  staffAttendance: StaffAttendanceRecord[];
  attendance: AttendanceRecord[];
  exams: ExamResult[];
  books: LibraryBook[];
  hostel: HostelRecord[];
  cslProjects: CSLProject[];
  feeStructure: FeeStructureItem[];
  payments: FeePayment[];
  routes: TransportRoute[];
  timetable: TimetableSlot[];
  calendarEvents: CalendarEvent[];
  announcements: Announcement[];
  smsLogs: SMSLog[];
  messages: InboxMessage[];
  welfareRecords: WelfareRecord[];
  clubs: Club[];

  // Branding
  updateSchoolProfile: (updates: Partial<SchoolProfile>) => void;

  // Students & Pathways
  addStudent: (student: Omit<Student, 'id' | 'level'>) => void;
  importStudents: (rows: Omit<Student, 'id' | 'level'>[]) => number;
  updateStudent: (id: string, updates: Partial<Student>) => void;
  assignPathway: (id: string, pathway: Pathway, pathwayTrack?: string) => void;
  promoteStudent: (id: string) => string;
  promoteAll: (fromGrade: GradeLevel) => number;

  // Teachers & Staff Attendance
  addTeacher: (teacher: Omit<Teacher, 'id'>) => void;
  updateTeacher: (id: string, updates: Partial<Teacher>) => void;
  deleteTeacher: (id: string) => void;
  markStaffAttendance: (teacherId: string, teacherName: string, date: string, status: StaffAttendanceRecord['status']) => void;

  // Attendance
  markAttendance: (record: Omit<AttendanceRecord, 'id' | 'level'>) => void;
  updateAttendance: (id: string, status: AttendanceRecord['status']) => void;

  // Exams & CBC Assessment
  addExamResult: (result: Omit<ExamResult, 'id' | 'competency' | 'schoolLevel'>) => void;
  updateExamResult: (id: string, score: number) => void;

  // Library
  borrowBook: (bookId: string, studentName: string, dueDate: string) => void;
  returnBook: (bookId: string) => void;
  addBook: (book: Omit<LibraryBook, 'id'>) => void;

  // Hostel
  updateHostelStatus: (id: string, status: HostelRecord['status']) => void;
  assignHostel: (record: Omit<HostelRecord, 'id'>) => void;

  // CSL Projects
  addCSLProject: (project: Omit<CSLProject, 'id' | 'level'>) => void;
  updateCSLStatus: (id: string, status: CSLProject['status']) => void;

  // Finance
  recordPayment: (payment: Omit<FeePayment, 'id'>) => void;
  updateFeeStructure: (grade: GradeLevel, updates: Partial<Pick<FeeStructureItem, 'tuition' | 'boarding' | 'activityAndCSL'>>) => void;
  billGradeForTerm: (grade: GradeLevel) => number;

  // Transport
  addRoute: (route: Omit<TransportRoute, 'id' | 'assignedStudentIds'>) => void;
  updateRouteStatus: (id: string, status: TransportRoute['status']) => void;
  logFuel: (id: string, litres: number) => void;
  assignStudentToRoute: (routeId: string, studentId: string) => void;
  removeStudentFromRoute: (routeId: string, studentId: string) => void;

  // Timetable & Calendar
  addTimetableSlot: (slot: Omit<TimetableSlot, 'id'>) => void;
  removeTimetableSlot: (id: string) => void;
  addCalendarEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  removeCalendarEvent: (id: string) => void;

  // Communications
  addAnnouncement: (ann: Omit<Announcement, 'id'>) => void;
  deleteAnnouncement: (id: string) => void;
  sendSMS: (log: Omit<SMSLog, 'id' | 'status'>) => void;
  sendMessage: (msg: Omit<InboxMessage, 'id' | 'read'>) => void;
  markMessageRead: (id: string) => void;

  // Welfare & Clubs
  addWelfareRecord: (rec: Omit<WelfareRecord, 'id'>) => void;
  updateWelfareStatus: (id: string, status: WelfareRecord['status']) => void;
  addClub: (club: Omit<Club, 'id' | 'memberIds'>) => void;
  toggleClubMember: (clubId: string, studentId: string) => void;

  // Backup / Restore
  exportSnapshot: () => SchoolSnapshot;
  importSnapshot: (data: Partial<SchoolSnapshot>) => { ok: boolean; message: string };
  resetDemoData: () => void;
}

const mapLegacyGrade = (val: string): GradeLevel => {
  if (ALL_GRADES.includes(val as GradeLevel)) return val as GradeLevel;
  const legacyMap: Record<string, GradeLevel> = {
    'Form 1': 'Grade 9',
    'Form 2': 'Grade 10',
    'Form 3': 'Grade 11',
    'Form 4': 'Grade 12',
  };
  return legacyMap[val] || 'Grade 7';
};

export const useSchoolStore = create<SchoolStore>()(
  persist(
    (set, get) => ({
      schoolProfile: INITIAL_SCHOOL_PROFILE,
      students: INITIAL_STUDENTS,
      teachers: INITIAL_TEACHERS,
      staffAttendance: INITIAL_STAFF_ATTENDANCE,
      attendance: INITIAL_ATTENDANCE,
      exams: INITIAL_EXAMS,
      books: INITIAL_BOOKS,
      hostel: INITIAL_HOSTEL,
      cslProjects: INITIAL_CSL,
      feeStructure: INITIAL_FEE_STRUCTURE,
      payments: INITIAL_PAYMENTS,
      routes: INITIAL_ROUTES,
      timetable: INITIAL_TIMETABLE,
      calendarEvents: INITIAL_CALENDAR,
      announcements: INITIAL_ANNOUNCEMENTS,
      smsLogs: INITIAL_SMS_LOGS,
      messages: INITIAL_MESSAGES,
      welfareRecords: INITIAL_WELFARE,
      clubs: INITIAL_CLUBS,

      updateSchoolProfile: (updates) =>
        set((state) => ({ schoolProfile: { ...state.schoolProfile, ...updates } })),

      addStudent: (student) => {
        const id = `s${Date.now()}`;
        const level = getSchoolLevel(student.grade);
        set((state) => ({ students: [...state.students, { ...student, id, level }] }));
      },

      importStudents: (rows) => {
        const stamped = rows.map((student, idx) => ({
          ...student,
          id: `s${Date.now()}_${idx}`,
          level: getSchoolLevel(student.grade),
        }));
        set((state) => ({ students: [...state.students, ...stamped] }));
        return stamped.length;
      },

      updateStudent: (id, updates) => {
        set((state) => ({
          students: state.students.map((s) => {
            if (s.id !== id) return s;
            const grade = updates.grade ?? s.grade;
            const level = getSchoolLevel(grade);
            return { ...s, ...updates, grade, level };
          }),
        }));
      },

      assignPathway: (id, pathway, pathwayTrack) => {
        set((state) => ({
          students: state.students.map((s) =>
            s.id === id
              ? { ...s, pathway, pathwayTrack: pathwayTrack || PATHWAY_TRACKS[pathway][0] }
              : s
          ),
        }));
      },

      promoteStudent: (id) => {
        const student = get().students.find((s) => s.id === id);
        if (!student) return 'Student not found';
        const currentIndex = ALL_GRADES.indexOf(student.grade);
        if (currentIndex === ALL_GRADES.length - 1) {
          return `${student.name} is already in Grade 12 (Senior School graduating class)`;
        }
        const nextGrade = ALL_GRADES[currentIndex + 1];
        const nextLevel = getSchoolLevel(nextGrade);
        const transitioned = student.grade === 'Grade 9' && nextGrade === 'Grade 10';
        const defaultPathway = transitioned && !student.pathway ? 'STEM' : student.pathway;
        const defaultTrack =
          transitioned && !student.pathwayTrack && defaultPathway
            ? PATHWAY_TRACKS[defaultPathway][0]
            : student.pathwayTrack;

        set((state) => ({
          students: state.students.map((s) =>
            s.id === id
              ? { ...s, grade: nextGrade, level: nextLevel, pathway: defaultPathway, pathwayTrack: defaultTrack }
              : s
          ),
        }));
        if (transitioned) {
          return `${student.name} transitioned from Junior School (Grade 9) to Senior School (Grade 10 — ${defaultPathway})`;
        }
        return `${student.name} promoted from ${student.grade} to ${nextGrade}`;
      },

      promoteAll: (fromGrade) => {
        const studentsToPromote = get().students.filter((s) => s.grade === fromGrade);
        const currentIndex = ALL_GRADES.indexOf(fromGrade);
        if (currentIndex === -1 || currentIndex === ALL_GRADES.length - 1) return 0;
        const nextGrade = ALL_GRADES[currentIndex + 1];
        const nextLevel = getSchoolLevel(nextGrade);
        set((state) => ({
          students: state.students.map((s) => {
            if (s.grade !== fromGrade) return s;
            const pathway = nextLevel === 'Senior School' ? (s.pathway || 'STEM') : s.pathway;
            const pathwayTrack =
              nextLevel === 'Senior School' && pathway
                ? (s.pathwayTrack || PATHWAY_TRACKS[pathway][0])
                : s.pathwayTrack;
            return { ...s, grade: nextGrade, level: nextLevel, pathway, pathwayTrack };
          }),
        }));
        return studentsToPromote.length;
      },

      addTeacher: (teacher) => {
        const id = `t${Date.now()}`;
        set((state) => ({ teachers: [...state.teachers, { ...teacher, id }] }));
      },

      updateTeacher: (id, updates) => {
        set((state) => ({
          teachers: state.teachers.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        }));
      },

      deleteTeacher: (id) => {
        set((state) => ({
          teachers: state.teachers.filter((t) => t.id !== id),
          staffAttendance: state.staffAttendance.filter((a) => a.teacherId !== id),
        }));
      },

      markStaffAttendance: (teacherId, teacherName, date, status) => {
        set((state) => {
          const existing = state.staffAttendance.find((a) => a.teacherId === teacherId && a.date === date);
          if (existing) {
            return {
              staffAttendance: state.staffAttendance.map((a) =>
                a.id === existing.id ? { ...a, status } : a
              ),
            };
          }
          return {
            staffAttendance: [
              ...state.staffAttendance,
              { id: `sa${Date.now()}_${Math.floor(Math.random() * 99)}`, teacherId, teacherName, date, status },
            ],
          };
        });
      },

      markAttendance: (record) => {
        const id = `a${Date.now()}${Math.floor(Math.random() * 100)}`;
        const level = getSchoolLevel(record.grade);
        set((state) => ({ attendance: [...state.attendance, { ...record, id, level }] }));
      },

      updateAttendance: (id, status) => {
        set((state) => ({
          attendance: state.attendance.map((a) => (a.id === id ? { ...a, status } : a)),
        }));
      },

      addExamResult: (result) => {
        const id = `e${Date.now()}`;
        const competency = getCBCCompetency(result.score);
        const schoolLevel = getSchoolLevel(result.grade);
        set((state) => ({
          exams: [...state.exams, { ...result, id, competency, schoolLevel }],
        }));
      },

      updateExamResult: (id, score) => {
        const competency = getCBCCompetency(score);
        set((state) => ({
          exams: state.exams.map((e) => (e.id === id ? { ...e, score, competency } : e)),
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

      addCSLProject: (project) => {
        const id = `c${Date.now()}`;
        const level = getSchoolLevel(project.grade);
        set((state) => ({ cslProjects: [...state.cslProjects, { ...project, id, level }] }));
      },

      updateCSLStatus: (id, status) => {
        set((state) => ({
          cslProjects: state.cslProjects.map((c) => (c.id === id ? { ...c, status } : c)),
        }));
      },

      recordPayment: (payment) => {
        const id = `p${Date.now()}`;
        set((state) => {
          const updatedStudents = state.students.map((s) => {
            if (s.id !== payment.studentId) return s;
            const nextBalance = Math.max(0, s.feeBalance - payment.amount);
            const nextStatus: StudentStatus =
              nextBalance === 0 && s.status === 'Pending Fees' ? 'Active' : s.status;
            return { ...s, feeBalance: nextBalance, status: nextStatus };
          });
          return {
            payments: [{ ...payment, id }, ...state.payments],
            students: updatedStudents,
          };
        });
      },

      updateFeeStructure: (grade, updates) => {
        set((state) => ({
          feeStructure: state.feeStructure.map((item) =>
            item.grade === grade ? { ...item, ...updates } : item
          ),
        }));
      },

      billGradeForTerm: (grade) => {
        const feeItem = get().feeStructure.find((f) => f.grade === grade);
        if (!feeItem) return 0;
        const termTotal = feeItem.tuition + feeItem.boarding + feeItem.activityAndCSL;
        let count = 0;
        set((state) => ({
          students: state.students.map((s) => {
            if (s.grade !== grade) return s;
            count++;
            return {
              ...s,
              feeBalance: s.feeBalance + termTotal,
              status: s.status === 'Active' ? 'Pending Fees' : s.status,
            };
          }),
        }));
        return count;
      },

      addRoute: (route) => {
        const id = `r${Date.now()}`;
        set((state) => ({
          routes: [...state.routes, { ...route, id, assignedStudentIds: [] }],
        }));
      },

      updateRouteStatus: (id, status) => {
        set((state) => ({
          routes: state.routes.map((r) => (r.id === id ? { ...r, status } : r)),
        }));
      },

      logFuel: (id, litres) => {
        set((state) => ({
          routes: state.routes.map((r) =>
            r.id === id ? { ...r, fuelLitres: Math.max(0, r.fuelLitres + litres) } : r
          ),
        }));
      },

      assignStudentToRoute: (routeId, studentId) => {
        set((state) => ({
          routes: state.routes.map((r) => {
            const without = r.assignedStudentIds.filter((id) => id !== studentId);
            if (r.id === routeId) return { ...r, assignedStudentIds: [...without, studentId] };
            return { ...r, assignedStudentIds: without };
          }),
        }));
      },

      removeStudentFromRoute: (routeId, studentId) => {
        set((state) => ({
          routes: state.routes.map((r) =>
            r.id === routeId
              ? { ...r, assignedStudentIds: r.assignedStudentIds.filter((id) => id !== studentId) }
              : r
          ),
        }));
      },

      addTimetableSlot: (slot) => {
        const id = `tt${Date.now()}`;
        set((state) => ({ timetable: [...state.timetable, { ...slot, id }] }));
      },

      removeTimetableSlot: (id) => {
        set((state) => ({ timetable: state.timetable.filter((t) => t.id !== id) }));
      },

      addCalendarEvent: (event) => {
        const id = `ev${Date.now()}`;
        set((state) => ({
          calendarEvents: [...state.calendarEvents, { ...event, id }].sort((a, b) =>
            a.date.localeCompare(b.date)
          ),
        }));
      },

      removeCalendarEvent: (id) => {
        set((state) => ({ calendarEvents: state.calendarEvents.filter((e) => e.id !== id) }));
      },

      addAnnouncement: (ann) => {
        const id = `an${Date.now()}`;
        set((state) => ({ announcements: [{ ...ann, id }, ...state.announcements] }));
      },

      deleteAnnouncement: (id) => {
        set((state) => ({ announcements: state.announcements.filter((a) => a.id !== id) }));
      },

      sendSMS: (log) => {
        const id = `sm${Date.now()}`;
        set((state) => ({ smsLogs: [{ ...log, id, status: 'Sent' }, ...state.smsLogs] }));
      },

      sendMessage: (msg) => {
        const id = `m${Date.now()}`;
        set((state) => ({ messages: [{ ...msg, id, read: false }, ...state.messages] }));
      },

      markMessageRead: (id) => {
        set((state) => ({
          messages: state.messages.map((m) => (m.id === id ? { ...m, read: true } : m)),
        }));
      },

      addWelfareRecord: (rec) => {
        const id = `w${Date.now()}`;
        set((state) => ({ welfareRecords: [{ ...rec, id }, ...state.welfareRecords] }));
      },

      updateWelfareStatus: (id, status) => {
        set((state) => ({
          welfareRecords: state.welfareRecords.map((w) => (w.id === id ? { ...w, status } : w)),
        }));
      },

      addClub: (club) => {
        const id = `cl${Date.now()}`;
        set((state) => ({ clubs: [...state.clubs, { ...club, id, memberIds: [] }] }));
      },

      toggleClubMember: (clubId, studentId) => {
        set((state) => ({
          clubs: state.clubs.map((c) => {
            if (c.id !== clubId) return c;
            const exists = c.memberIds.includes(studentId);
            return {
              ...c,
              memberIds: exists ? c.memberIds.filter((id) => id !== studentId) : [...c.memberIds, studentId],
            };
          }),
        }));
      },

      exportSnapshot: () => {
        const s = get();
        return {
          version: 4,
          exportedAt: new Date().toISOString(),
          schoolProfile: s.schoolProfile,
          students: s.students,
          teachers: s.teachers,
          staffAttendance: s.staffAttendance,
          attendance: s.attendance,
          exams: s.exams,
          books: s.books,
          hostel: s.hostel,
          cslProjects: s.cslProjects,
          feeStructure: s.feeStructure,
          payments: s.payments,
          routes: s.routes,
          timetable: s.timetable,
          calendarEvents: s.calendarEvents,
          announcements: s.announcements,
          smsLogs: s.smsLogs,
          messages: s.messages,
          welfareRecords: s.welfareRecords,
          clubs: s.clubs,
        };
      },

      importSnapshot: (data) => {
        if (!data || typeof data !== 'object' || !Array.isArray(data.students)) {
          return { ok: false, message: 'Invalid backup file. Expected a JSON snapshot with a students array.' };
        }
        set((state) => ({
          schoolProfile: data.schoolProfile ? { ...state.schoolProfile, ...data.schoolProfile } : state.schoolProfile,
          students: data.students || state.students,
          teachers: Array.isArray(data.teachers) ? data.teachers : state.teachers,
          staffAttendance: Array.isArray(data.staffAttendance) ? data.staffAttendance : state.staffAttendance,
          attendance: Array.isArray(data.attendance) ? data.attendance : state.attendance,
          exams: Array.isArray(data.exams) ? data.exams : state.exams,
          books: Array.isArray(data.books) ? data.books : state.books,
          hostel: Array.isArray(data.hostel) ? data.hostel : state.hostel,
          cslProjects: Array.isArray(data.cslProjects) ? data.cslProjects : state.cslProjects,
          feeStructure: Array.isArray(data.feeStructure) ? data.feeStructure : state.feeStructure,
          payments: Array.isArray(data.payments) ? data.payments : state.payments,
          routes: Array.isArray(data.routes) ? data.routes : state.routes,
          timetable: Array.isArray(data.timetable) ? data.timetable : state.timetable,
          calendarEvents: Array.isArray(data.calendarEvents) ? data.calendarEvents : state.calendarEvents,
          announcements: Array.isArray(data.announcements) ? data.announcements : state.announcements,
          smsLogs: Array.isArray(data.smsLogs) ? data.smsLogs : state.smsLogs,
          messages: Array.isArray(data.messages) ? data.messages : state.messages,
          welfareRecords: Array.isArray(data.welfareRecords) ? data.welfareRecords : state.welfareRecords,
          clubs: Array.isArray(data.clubs) ? data.clubs : state.clubs,
        }));
        return { ok: true, message: `Imported ${data.students.length} learners and all linked school records.` };
      },

      resetDemoData: () => {
        set({
          schoolProfile: INITIAL_SCHOOL_PROFILE,
          students: INITIAL_STUDENTS,
          teachers: INITIAL_TEACHERS,
          staffAttendance: INITIAL_STAFF_ATTENDANCE,
          attendance: INITIAL_ATTENDANCE,
          exams: INITIAL_EXAMS,
          books: INITIAL_BOOKS,
          hostel: INITIAL_HOSTEL,
          cslProjects: INITIAL_CSL,
          feeStructure: INITIAL_FEE_STRUCTURE,
          payments: INITIAL_PAYMENTS,
          routes: INITIAL_ROUTES,
          timetable: INITIAL_TIMETABLE,
          calendarEvents: INITIAL_CALENDAR,
          announcements: INITIAL_ANNOUNCEMENTS,
          smsLogs: INITIAL_SMS_LOGS,
          messages: INITIAL_MESSAGES,
          welfareRecords: INITIAL_WELFARE,
          clubs: INITIAL_CLUBS,
        });
      },
    }),
    {
      name: 'school-store',
      version: 4,
      migrate: (persistedState: any, version: number) => {
        if (!persistedState || version < 4) {
          const oldStudents = Array.isArray(persistedState?.students) ? persistedState.students : [];
          const migratedStudents: Student[] = oldStudents.length
            ? oldStudents.map((s: any) => {
                const grade = mapLegacyGrade(s.grade || s.form);
                const level = getSchoolLevel(grade);
                return {
                  ...s,
                  grade,
                  level,
                  pathway: level === 'Senior School' ? (s.pathway || 'STEM') : s.pathway,
                  pathwayTrack:
                    level === 'Senior School'
                      ? (s.pathwayTrack || PATHWAY_TRACKS[(s.pathway as Pathway) || 'STEM'][0])
                      : s.pathwayTrack,
                };
              })
            : INITIAL_STUDENTS;

          return {
            schoolProfile: persistedState?.schoolProfile ? { ...INITIAL_SCHOOL_PROFILE, ...persistedState.schoolProfile } : INITIAL_SCHOOL_PROFILE,
            students: migratedStudents,
            teachers: Array.isArray(persistedState?.teachers) && persistedState.teachers.length ? persistedState.teachers : INITIAL_TEACHERS,
            staffAttendance: Array.isArray(persistedState?.staffAttendance) ? persistedState.staffAttendance : INITIAL_STAFF_ATTENDANCE,
            attendance: Array.isArray(persistedState?.attendance) && persistedState.attendance.length ? persistedState.attendance : INITIAL_ATTENDANCE,
            exams: Array.isArray(persistedState?.exams) && persistedState.exams.length ? persistedState.exams : INITIAL_EXAMS,
            books: Array.isArray(persistedState?.books) && persistedState.books.length ? persistedState.books : INITIAL_BOOKS,
            hostel: Array.isArray(persistedState?.hostel) && persistedState.hostel.length ? persistedState.hostel : INITIAL_HOSTEL,
            cslProjects: Array.isArray(persistedState?.cslProjects) && persistedState.cslProjects.length ? persistedState.cslProjects : INITIAL_CSL,
            feeStructure: Array.isArray(persistedState?.feeStructure) && persistedState.feeStructure.length ? persistedState.feeStructure : INITIAL_FEE_STRUCTURE,
            payments: Array.isArray(persistedState?.payments) && persistedState.payments.length ? persistedState.payments : INITIAL_PAYMENTS,
            routes: Array.isArray(persistedState?.routes) && persistedState.routes.length ? persistedState.routes : INITIAL_ROUTES,
            timetable: Array.isArray(persistedState?.timetable) && persistedState.timetable.length ? persistedState.timetable : INITIAL_TIMETABLE,
            calendarEvents: Array.isArray(persistedState?.calendarEvents) && persistedState.calendarEvents.length ? persistedState.calendarEvents : INITIAL_CALENDAR,
            announcements: Array.isArray(persistedState?.announcements) && persistedState.announcements.length ? persistedState.announcements : INITIAL_ANNOUNCEMENTS,
            smsLogs: Array.isArray(persistedState?.smsLogs) && persistedState.smsLogs.length ? persistedState.smsLogs : INITIAL_SMS_LOGS,
            messages: Array.isArray(persistedState?.messages) && persistedState.messages.length ? persistedState.messages : INITIAL_MESSAGES,
            welfareRecords: Array.isArray(persistedState?.welfareRecords) && persistedState.welfareRecords.length ? persistedState.welfareRecords : INITIAL_WELFARE,
            clubs: Array.isArray(persistedState?.clubs) && persistedState.clubs.length ? persistedState.clubs : INITIAL_CLUBS,
          };
        }
        return persistedState as SchoolStore;
      },
    }
  )
);
