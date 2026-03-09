import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiGlobe, FiUsers, FiSearch, FiLink2, FiCalendar, FiTarget, FiAward } from 'react-icons/fi';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import '../styles/explore.css';

const TABS = [
  { key: 'public', label: 'Global Quizzes', icon: FiGlobe, desc: 'Open to everyone' },
  { key: 'shared', label: 'Shared With Me', icon: FiUsers, desc: 'Friends invited you' },
];

const ExploreQuizzes = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState('public');
  const [publicQuizzes, setPublicQuizzes] = useState([]);
  const [sharedQuizzes, setSharedQuizzes] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchPublic = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/quiz/public', { params: { search, difficulty, page, limit: 12 } });
      setPublicQuizzes(data.quizzes);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch {
      addToast('Failed to load public quizzes', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, difficulty, page]);

  const fetchShared = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/quiz/shared');
      setSharedQuizzes(data.quizzes);
    } catch {
      addToast('Failed to load shared quizzes', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab === 'public') fetchPublic();
    else fetchShared();
  }, [tab, fetchPublic, fetchShared]);

  const formatTime = (s) => {
    if (!s) return null;
    return new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const quizzes = tab === 'public' ? publicQuizzes : sharedQuizzes;

  return (
    <div className="explore-page">
      <div className="explore-header">
        <div>
          <h1><FiGlobe style={{ marginRight: 8 }} /> Explore Quizzes</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: 6 }}>Participate in global quizzes or take quizzes your friends shared with you</p>
        </div>
      </div>

      <div className="explore-tabs">
        {TABS.map(t => {
          const Icon = t.icon;
          return (
            <button key={t.key} className={`explore-tab${tab === t.key ? ' active' : ''}`} onClick={() => { setTab(t.key); setPage(1); }}>
              <Icon style={{ marginRight: 6 }} /> {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'public' && (
        <div className="explore-filters">
          <div className="explore-search">
            <FiSearch />
            <input
              type="text"
              placeholder="Search quizzes..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <select className="explore-filter-select" value={difficulty} onChange={e => { setDifficulty(e.target.value); setPage(1); }}>
            <option value="">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
      )}

      {loading ? (
        <div className="page-loader"><div className="spinner"></div></div>
      ) : quizzes.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">{tab === 'public' ? <FiGlobe size={48} /> : <FiUsers size={48} />}</div>
          <h3>{tab === 'public' ? 'No public quizzes yet' : 'No shared quizzes'}</h3>
          <p>{tab === 'public' ? 'Be the first to publish a quiz!' : 'Ask a friend to share a quiz with you'}</p>
        </div>
      ) : (
        <>
          {tab === 'public' && <p style={{ color: 'var(--text-muted)', marginBottom: 16, fontSize: 14 }}>{total} public quiz{total !== 1 ? 'zes' : ''} available</p>}
          <div className="quiz-grid">
            {quizzes.map(q => (
              <PublicQuizCard key={q._id} quiz={q} tab={tab} navigate={navigate} currentUserId={user?._id} />
            ))}
          </div>

          {tab === 'public' && totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 28 }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setPage(p => p - 1)} disabled={page === 1}>← Prev</button>
              <span style={{ padding: '6px 14px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 13 }}>
                {page} / {totalPages}
              </span>
              <button className="btn btn-secondary btn-sm" onClick={() => setPage(p => p + 1)} disabled={page === totalPages}>Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

const medalColors = ['gold', 'silver', 'bronze'];

const PublicQuizCard = ({ quiz, tab, navigate, currentUserId }) => {
  const diff = quiz.difficulty;

  return (
    <div className="quiz-card">
      <div className="quiz-card-header">
        <h3 className="quiz-card-title">{quiz.title}</h3>
        <div className="quiz-card-badges">
          <span className={`badge badge-${diff}`}>{diff}</span>
          <span className={`badge badge-${quiz.source}`}>{quiz.source}</span>
        </div>
      </div>

      <div className="quiz-card-owner">
        <div className="avatar-xs">{quiz.createdBy?.name?.charAt(0) ?? '?'}</div>
        by <strong>{quiz.createdBy?.name ?? 'Unknown'}</strong>
        {tab === 'shared' && <span className="shared-badge"><FiLink2 size={12} style={{ marginRight: 4, display: 'inline' }} /> Shared</span>}
      </div>

      <div className="quiz-card-meta">
        <span><FiCalendar size={12} style={{ marginRight: 4, display: 'inline' }} /> {new Date(quiz.createdAt).toLocaleDateString()}</span>
        {quiz.isPublic && <span style={{ color: 'var(--success)' }}><FiGlobe size={12} style={{ marginRight: 4, display: 'inline' }} /> Public</span>}
      </div>

      <div className="quiz-card-actions">
        <button className="btn btn-primary btn-sm" onClick={() => navigate(`/quiz/${quiz._id}`)}>
          <FiTarget size={12} style={{ marginRight: 4, display: 'inline' }} /> Take Quiz
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/leaderboard/${quiz._id}`)}>
          <FiAward size={12} />
        </button>
      </div>
    </div>
  );
};

export default ExploreQuizzes;
