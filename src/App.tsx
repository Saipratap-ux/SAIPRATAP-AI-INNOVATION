import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { AuthProvider } from './context/AuthContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { ProtectedRoute } from './components/ProtectedRoute.tsx';
import { Home } from './pages/Home.tsx';
import { About } from './pages/About.tsx';
import { Courses } from './pages/Courses.tsx';
import { CourseDetails } from './pages/CourseDetails.tsx';
import { Bootcamp } from './pages/Bootcamp.tsx';
import { Internship } from './pages/Internship.tsx';
import { Projects } from './pages/Projects.tsx';
import { Contact } from './pages/Contact.tsx';
import { Login } from './pages/Login.tsx';
import { Register } from './pages/Register.tsx';
import { AiTutor } from './pages/AiTutor.tsx';
import { VerifyCertificate } from './pages/VerifyCertificate.tsx';
import { NotFound } from './pages/NotFound.tsx';
import { StudentDashboard } from './dashboard/StudentDashboard.tsx';
import { MyCourses } from './dashboard/MyCourses.tsx';
import { MyCertificates } from './dashboard/MyCertificates.tsx';
import { AdminDashboard } from './dashboard/AdminDashboard.tsx';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#080E1E] dark:text-slate-100">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/courses" element={<Courses />} />
                <Route path="/courses/:slug" element={<CourseDetails />} />
                <Route path="/bootcamp" element={<Bootcamp />} />
                <Route path="/internship" element={<Internship />} />
                <Route path="/projects" element={<Projects />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/faq" element={<Contact />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/ai-tutor" element={<AiTutor />} />
                <Route path="/verify" element={<VerifyCertificate />} />
                <Route path="/verify/:code" element={<VerifyCertificate />} />
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <StudentDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/my-courses"
                  element={
                    <ProtectedRoute>
                      <MyCourses />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/certificates"
                  element={
                    <ProtectedRoute>
                      <MyCertificates />
                    </ProtectedRoute>
                  }
                />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
