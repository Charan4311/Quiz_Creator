import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './components/Toast';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import Navbar from './components/Navbar';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import GenerateQuiz from './pages/GenerateQuiz';
import TakeQuiz from './pages/TakeQuiz';
import Results from './pages/Results';
import MyQuizzes from './pages/MyQuizzes';
import ExploreQuizzes from './pages/ExploreQuizzes';
import Leaderboard from './pages/Leaderboard';

import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import QuizModeration from './pages/admin/QuizModeration';

import './styles/global.css';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ToastProvider>
          <Navbar />
          <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/generate" element={<ProtectedRoute><GenerateQuiz /></ProtectedRoute>} />
            <Route path="/quiz/:id" element={<ProtectedRoute><TakeQuiz /></ProtectedRoute>} />
            <Route path="/results/:attemptId" element={<ProtectedRoute><Results /></ProtectedRoute>} />
            <Route path="/my-quizzes" element={<ProtectedRoute><MyQuizzes /></ProtectedRoute>} />
            <Route path="/explore" element={<ProtectedRoute><ExploreQuizzes /></ProtectedRoute>} />
            <Route path="/leaderboard/:id" element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} />

            <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
            <Route path="/admin/users" element={<AdminRoute><UserManagement /></AdminRoute>} />
            <Route path="/admin/quizzes" element={<AdminRoute><QuizModeration /></AdminRoute>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          </main>
        </ToastProvider>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
