import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiGlobe, FiLock, FiUsers, FiTrash2, FiPlay, FiAward, FiZap } from 'react-icons/fi';
import API from '../api/axios';
import { useToast } from '../components/Toast';
import '../styles/components.css';
import '../styles/explore.css';

const MyQuizzes = () => {
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Invite modal state
  const [inviteModal, setInviteModal] = useState(null); // quizId
  const [inviteQuery, setInviteQuery] = useState('');
  const [inviteResults, setInviteResults] = useState([]);
  const [inviteLoading, setInviteLoading] = useState(false);
  const [invitedList, setInvitedList] = useState([]); // current quiz invitedUsers

  useEffect(() => {
    API.get('/quiz/my-quizzes')
      .then(res => setQuizzes(res.data.quizzes))
      .catch(() => addToast('Failed to load quizzes', 'error'))
      .finally(() => setLoading(false));
  }, []);

  // Search users for invite
  useEffect(() => {
    if (!inviteModal || inviteQuery.length < 2) { setInviteResults([]); return; }
    const t = setTimeout(async () => {
      setInviteLoading(true);
      try {
        const { data } = await API.get('/quiz/search-users', { params: { q: inviteQuery } });
        setInviteResults(data.users.filter(u => !invitedList.find(i => i._id === u._id)));
      } catch { /* ignore */ } finally { setInviteLoading(false); }
    }, 300);
    return () => clearTimeout(t);
  }, [inviteQuery, inviteModal, invitedList]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this quiz?')) return;
    try {
      await API.delete(`/quiz/${id}`);
      setQuizzes(prev => prev.filter(q => q._id !== id));
      addToast('Quiz deleted', 'success');
    } catch { addToast('Failed to delete quiz', 'error'); }
  };

  const handleTogglePublic = async (quiz) => {
    try {
      const { data } = await API.patch(`/quiz/${quiz._id}/toggle-public`);
      setQuizzes(prev => prev.map(q => q._id === quiz._id ? { ...q, isPublic: data.isPublic } : q));
      addToast(`Quiz is now ${data.isPublic ? 'public' : 'private'}`, 'success');
    } catch { addToast('Failed to toggle visibility', 'error'); }
  };

  const openInvite = (quiz) => {
    setInviteModal(quiz._id);
    setInvitedList(quiz.invitedUsers || []);
    setInviteQuery('');
    setInviteResults([]);
  };

  const addInvite = async (user) => {
    try {
      await API.post(`/quiz/${inviteModal}/invite`, { emails: [user.email] });
      setInvitedList(prev => [...prev, user]);
      setQuizzes(prev => prev.map(q => q._id === inviteModal
        ? { ...q, invitedUsers: [...(q.invitedUsers || []), user] } : q));
      setInviteQuery('');
      setInviteResults([]);
      addToast(`${user.name} invited!`, 'success');
    } catch { addToast('Failed to invite user', 'error'); }
  };

  const removeInvite = async (userId) => {
    try {
      await API.delete(`/quiz/${inviteModal}/invite/${userId}`);
      setInvitedList(prev => prev.filter(u => u._id !== userId));
      setQuizzes(prev => prev.map(q => q._id === inviteModal
        ? { ...q, invitedUsers: (q.invitedUsers || []).filter(u => u._id !== userId) } : q));
      addToast('Invitation removed', 'success');
    } catch { addToast('Failed to remove invite', 'error'); }
  };

  if (loading) return <div className="page-loader"><div className="spinner"></div></div>;

  return (
    <div className="my-quizzes-page">
      <div className="my-quizzes-header">
        <h1>My Quizzes ({quizzes.length})</h1>
        <Link to="/generate"><button className="btn btn-primary"><FiZap style={{ marginRight: 4 }} /> Generate New</button></Link>
      </div>
      {quizzes.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><FiGlobe size={48} /></div>
          <h3>No quizzes yet</h3>
          <p>Start generating AI-powered quizzes from topics or PDFs</p>
          <Link to="/generate"><button className="btn btn-primary">Generate Quiz</button></Link>
        </div>
      ) : (
        <div className="quiz-grid">
          {quizzes.map(q => (
            <div key={q._id} className="quiz-card-wrapper" style={{ display: 'flex', flexDirection: 'column' }}>
              <div className="quiz-card" style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <h3 style={{ margin: 0, flex: 1 }}>{q.title}</h3>
                  <div style={{ display: 'flex', gap: 4, flexShrink: 0, marginLeft: 8 }}>
                    <span className={`badge badge-${q.difficulty}`}>{q.difficulty}</span>
                    {q.isPublic
                      ? <span className="badge" style={{ background: 'rgba(34,197,94,0.15)', color: 'var(--success)' }}><FiGlobe size={12} /> Public</span>
                      : <span className="badge" style={{ background: 'rgba(156,163,175,0.15)', color: 'var(--text-muted)' }}><FiLock size={12} /> Private</span>}
                  </div>
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: 13, margin: '4px 0 12px' }}>
                  {q.questions?.length ?? 0} questions · {new Date(q.createdAt).toLocaleDateString()}
                </p>
                {q.invitedUsers?.length > 0 && (
                  <p style={{ fontSize: 12, color: 'var(--primary-light)', marginBottom: 8 }}>
                    <FiUsers size={12} style={{ marginRight: 4, display: 'inline' }} /> {q.invitedUsers.length} friend{q.invitedUsers.length !== 1 ? 's' : ''} invited
                  </p>
                )}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button className="btn btn-primary btn-sm" onClick={() => navigate(`/quiz/${q._id}`)}><FiPlay size={12} style={{ marginRight: 4 }} /> Take</button>
                  <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/leaderboard/${q._id}`)}><FiAward size={12} /></button>
                  <button className="btn btn-secondary btn-sm" onClick={() => handleTogglePublic(q)} title={q.isPublic ? 'Make Private' : 'Make Public'}>
                    {q.isPublic ? <><FiLock size={12} style={{ marginRight: 4 }} /> Private</> : <><FiGlobe size={12} style={{ marginRight: 4 }} /> Public</>}
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={() => openInvite(q)}><FiUsers size={12} style={{ marginRight: 4 }} /> Invite</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(q._id)}><FiTrash2 size={12} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Invite Modal */}
      {inviteModal && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setInviteModal(null); }}>
          <div className="modal-box" style={{ maxWidth: 480 }}>
            <div className="modal-header">
              <h3><FiUsers style={{ marginRight: 8 }} /> Invite Friends</h3>
              <button className="modal-close" onClick={() => setInviteModal(null)}>✕</button>
            </div>
            <div style={{ padding: '16px 20px' }}>
              <div className="invite-search-box">
                <input type="text" className="invite-search-input" placeholder="Search by name or email..."
                  value={inviteQuery} onChange={e => setInviteQuery(e.target.value)} autoFocus />
                {(inviteResults.length > 0 || inviteLoading) && (
                  <div className="invite-dropdown">
                    {inviteLoading && <div style={{ padding: '10px 14px', color: 'var(--text-muted)', fontSize: 13 }}>Searching...</div>}
                    {inviteResults.map(u => (
                      <div key={u._id} className="invite-user-option" onClick={() => addInvite(u)}>
                        <div className="user-avatar-xs">{u.name.charAt(0)}</div>
                        <div className="user-info"><div className="name">{u.name}</div><div className="email">{u.email}</div></div>
                        <span style={{ marginLeft: 'auto', fontSize: 13, color: 'var(--primary-light)' }}>+ Invite</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {invitedList.length > 0 && (
                <div style={{ marginTop: 16 }}>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 10 }}>Currently invited ({invitedList.length})</p>
                  <div className="invited-chips">
                    {invitedList.map(u => (
                      <div key={u._id} className="invited-chip">
                        <div style={{ width: 18, height: 18, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: '#fff', fontWeight: 700 }}>{u.name?.charAt(0)}</div>
                        {u.name || u.email}
                        <button type="button" onClick={() => removeInvite(u._id)}>✕</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {invitedList.length === 0 && !inviteQuery && (
                <p style={{ marginTop: 12, color: 'var(--text-muted)', fontSize: 13 }}>Search for friends to invite them to this quiz.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyQuizzes;
