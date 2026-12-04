export type UserRole = 'student' | 'admin';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  bio: string;
  createdAt: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  moduleId: string;
  courseId: string;
  title: string;
  passingScore: number;
  questions: QuizQuestion[];
}

export interface Assignment {
  id: string;
  moduleId: string;
  courseId: string;
  title: string;
  instructions: string;
  deliverableType: string;
}

export interface Lesson {
  id: string;
  moduleId: string;
  courseId: string;
  orderIndex: number;
  title: string;
  durationMinutes: number;
  contentMarkdown: string;
  practicalExample: string;
  videoUrl: string;
  resourcePdfTitle: string;
  resourcePdfContent: string;
  contentStatus: 'complete' | 'needs_content';
}

export interface CourseModule {
  id: string;
  courseId: string;
  orderIndex: number;
  title: string;
  objectives: string[];
  lessons: Lesson[];
  quiz?: Quiz;
  assignment?: Assignment;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  category: string;
  level: string;
  summary: string;
  description: string;
  duration: string;
  imageUrl: string;
  featured: boolean;
  isFree: boolean;
  priceInr: number;
  status: 'published' | 'draft' | 'in_progress';
  modules: CourseModule[];
}

export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  enrolledAt: string;
}

export interface LessonProgress {
  userId: string;
  courseId: string;
  lessonId: string;
  completedAt: string;
}

export interface QuizAttempt {
  id: string;
  userId: string;
  quizId: string;
  courseId: string;
  score: number;
  passed: boolean;
  attemptedAt: string;
}

export interface AssignmentSubmission {
  id: string;
  userId: string;
  studentName?: string;
  studentEmail?: string;
  assignmentId: string;
  courseId: string;
  submissionText: string;
  submissionUrl: string;
  status: 'submitted' | 'reviewed';
  feedback: string;
  submittedAt: string;
}

export interface Certificate {
  id: string;
  certificateCode: string;
  userId: string;
  studentName: string;
  courseId: string;
  courseTitle: string;
  issuedAt: string;
  revoked: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  category: string;
  publishedAt: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt: string;
}

export interface AdminAnalytics {
  totalStudents: number;
  totalCourses: number;
  publishedCourses: number;
  totalLessons: number;
  completedLessonsCount: number;
  totalEnrollments: number;
  totalQuizAttempts: number;
  totalSubmissions: number;
  totalCertificates: number;
  totalInquiries: number;
}
