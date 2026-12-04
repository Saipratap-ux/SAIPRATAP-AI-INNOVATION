import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, setAuthToken } from '../services/api.ts';
import type {
  AssignmentSubmission,
  Certificate,
  Course,
  Enrollment,
  LessonProgress,
  QuizAttempt,
  User,
} from '../types/index.ts';

interface AdminSetupStatus {
  configuredViaEnv: boolean;
  adminClaimed: boolean;
}

interface StudentState {
  enrollments: Enrollment[];
  progress: LessonProgress[];
  quizAttempts: QuizAttempt[];
  submissions: AssignmentSubmission[];
  certificates: Certificate[];
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  adminSetup: AdminSetupStatus;
  courses: Course[];
  coursesLoading: boolean;
  studentState: StudentState;
  refreshAuth: () => Promise<void>;
  refreshCourses: () => Promise<void>;
  refreshStudentState: () => Promise<void>;
  login: (email: string, password: string) => Promise<User>;
  register: (fullName: string, email: string, password: string) => Promise<User>;
  claimAdmin: (fullName: string, email: string, password: string) => Promise<User>;
  adminLogin: (payload: { email?: string; password?: string; passcode?: string }) => Promise<User>;
  logout: () => Promise<void>;
  enrollCourse: (courseId: string) => Promise<void>;
  toggleLessonComplete: (courseId: string, lessonId: string) => Promise<boolean>;
}

const emptyStudentState: StudentState = {
  enrollments: [],
  progress: [],
  quizAttempts: [],
  submissions: [],
  certificates: [],
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [adminSetup, setAdminSetup] = useState<AdminSetupStatus>({
    configuredViaEnv: false,
    adminClaimed: false,
  });
  const [courses, setCourses] = useState<Course[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [studentState, setStudentState] = useState<StudentState>(emptyStudentState);

  const refreshCourses = useCallback(async () => {
    setCoursesLoading(true);
    try {
      const res = await apiRequest<{ courses: Course[] }>('/api/courses');
      setCourses(res.courses);
    } catch (err) {
      console.error('Failed to load courses:', err);
    } finally {
      setCoursesLoading(false);
    }
  }, []);

  const refreshStudentState = useCallback(async () => {
    try {
      const data = await apiRequest<StudentState>('/api/student/state');
      setStudentState(data);
    } catch {
      setStudentState(emptyStudentState);
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await apiRequest<{ user: User | null; adminSetup: AdminSetupStatus }>(
        '/api/auth/me'
      );
      setUser(res.user);
      setAdminSetup(res.adminSetup);
      if (res.user) {
        await refreshStudentState();
      } else {
        setStudentState(emptyStudentState);
      }
    } catch {
      setUser(null);
      setStudentState(emptyStudentState);
    } finally {
      setLoading(false);
    }
  }, [refreshStudentState]);

  useEffect(() => {
    void refreshAuth();
    void refreshCourses();
  }, [refreshAuth, refreshCourses]);

  const login = async (email: string, password: string) => {
    const res = await apiRequest<{ user: User; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setAuthToken(res.token);
    setUser(res.user);
    await Promise.all([refreshStudentState(), refreshCourses()]);
    return res.user;
  };

  const register = async (fullName: string, email: string, password: string) => {
    const res = await apiRequest<{ user: User; token: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ fullName, email, password }),
    });
    setAuthToken(res.token);
    setUser(res.user);
    await refreshStudentState();
    return res.user;
  };

  const claimAdmin = async (fullName: string, email: string, password: string) => {
    const res = await apiRequest<{ user: User; token: string }>('/api/auth/admin-claim', {
      method: 'POST',
      body: JSON.stringify({ fullName, email, password }),
    });
    setAuthToken(res.token);
    setUser(res.user);
    setAdminSetup((prev) => ({ ...prev, adminClaimed: true }));
    await Promise.all([refreshStudentState(), refreshCourses()]);
    return res.user;
  };

  const adminLogin = async (payload: { email?: string; password?: string; passcode?: string }) => {
    const res = await apiRequest<{ user: User; token: string }>('/api/auth/admin-login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setAuthToken(res.token);
    setUser(res.user);
    await Promise.all([refreshStudentState(), refreshCourses()]);
    return res.user;
  };

  const logout = async () => {
    await apiRequest('/api/auth/logout', { method: 'POST' });
    setAuthToken(null);
    setUser(null);
    setStudentState(emptyStudentState);
    await refreshCourses();
  };

  const enrollCourse = async (courseId: string) => {
    await apiRequest('/api/enrollments', {
      method: 'POST',
      body: JSON.stringify({ courseId }),
    });
    await refreshStudentState();
  };

  const toggleLessonComplete = async (courseId: string, lessonId: string) => {
    const res = await apiRequest<{ completed: boolean; progress: LessonProgress[] }>(
      '/api/progress/toggle',
      {
        method: 'POST',
        body: JSON.stringify({ courseId, lessonId }),
      }
    );
    await refreshStudentState();
    return res.completed;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        adminSetup,
        courses,
        coursesLoading,
        studentState,
        refreshAuth,
        refreshCourses,
        refreshStudentState,
        login,
        register,
        claimAdmin,
        adminLogin,
        logout,
        enrollCourse,
        toggleLessonComplete,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
