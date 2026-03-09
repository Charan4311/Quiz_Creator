import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiFileText, FiTarget, FiStar, FiZap, FiBook, FiGlobe, FiUsers } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import QuizCard from '../components/QuizCard';
import { useToast } from '../components/Toast';
import '../styles/dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [sharedQuizzes, setSharedQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [qRes, aRes, sRes] = await Promise.all([
          API.get('/quiz/my-quizzes'),
          API.get('/attempt/history'),
          API.get('/quiz/shared').catch(() => ({ data: { quizzes: [] } })),
        ]);
        setQuizzes(qRes.data.quizzes.slice(0, 6));
        setAttempts(aRes.data.attempts);
        setSharedQuizzes(sRes.data.quizzes.slice(0, 4));
      } catch {
        addToast('Failed to load dashboard data', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const avgScore = attempts.length
    ? Math.round(attempts.reduce((acc, a) => acc + (a.score / a.totalQuestions) * 100, 0) / attempts.length)
    : 0;

  if (loading) return <div className="page-loader"><div className="spinner"></div></div>;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1>Welcome back, <span>{user?.name}</span> <FiZap style={{ display: 'inline' }} /></h1>
        <p>Here's an overview of your quiz activity</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple"><FiFileText size={24} /></div>
          <div className="stat-info">
            <h3>{quizzes.length}</h3>
            <p>Quizzes Created</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green"><FiTarget size={24} /></div>
          <div className="stat-info">
            <h3>{attempts.length}</h3>
            <p>Attempts Taken</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber"><FiStar size={24} /></div>
          <div className="stat-info">
            <h3>{avgScore}%</h3>
            <p>Average Score</p>
          </div>
        </div>
      </div>

      <div className="dashboard-actions">
        <Link to="/generate"><button className="btn btn-primary btn-lg"><FiZap style={{ marginRight: 6 }} /> Generate New Quiz</button></Link>
        <Link to="/my-quizzes"><button className="btn btn-secondary"><FiBook style={{ marginRight: 6 }} /> All My Quizzes</button></Link>
        <Link to="/explore"><button className="btn btn-secondary"><FiGlobe style={{ marginRight: 6 }} /> Explore Public</button></Link>
      </div>

      <div className="recent-section">
        <h2>Recent Quizzes</h2>
        {quizzes.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><FiFileText size={48} /></div>
            <h3>No quizzes yet</h3>
            <p>Generate your first AI-powered quiz</p>
            <Link to="/generate"><button className="btn btn-primary">Generate Quiz</button></Link>
          </div>
        ) : (
          <div className="quiz-grid">
            {quizzes.map(q => <QuizCard key={q._id} quiz={q} showActions />)}
          </div>
        )}
      </div>

      {sharedQuizzes.length > 0 && (
        <div className="recent-section" style={{ marginTop: 40 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2><FiUsers style={{ marginRight: 8, display: 'inline' }} /> Shared With Me</h2>
            <Link to="/explore" style={{ fontSize: 14, color: 'var(--primary-light)' }}>See all →</Link>
          </div>
          <div className="quiz-grid">
            {sharedQuizzes.map(q => (
              <div key={q._id} style={{ position: 'relative' }}>
                <div className="shared-badge">Shared</div>
                <QuizCard quiz={q} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
