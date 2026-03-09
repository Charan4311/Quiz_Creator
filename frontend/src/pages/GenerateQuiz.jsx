import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiZap, FiMessageSquare, FiFileText, FiGlobe, FiLock, FiUsers, FiLink2, FiTarget, FiAward, FiCheckCircle } from 'react-icons/fi';
import API from '../api/axios';
import { useToast } from '../components/Toast';
import '../styles/generate.css';
import '../styles/explore.css';

const GenerateQuiz = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const fileRef = useRef();

  const [source, setSource] = useState('prompt');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [count, setCount] = useState(10);
  const [file, setFile] = useState(null);
  const [dragover, setDragover] = useState(false);
  const [isPublic, setIsPublic] = useState(false);
  const [loading, setLoading] = useState(false);
  const [quiz, setQuiz] = useState(null);
  const [error, setError] = useState('');

  const [inviteQuery, setInviteQuery] = useState('');
  const [inviteResults, setInviteResults] = useState([]);
  const [invitedUsers, setInvitedUsers] = useState([]);
  const [inviteLoading, setInviteLoading] = useState(false);
  const inviteRef = useRef();

  useEffect(() => {
    if (inviteQuery.length < 2) { setInviteResults([]); return; }
    const t = setTimeout(async () => {
      setInviteLoading(true);
      try {
        const { data } = await API.get('/quiz/search-users', { params: { q: inviteQuery } });
        setInviteResults(data.users.filter(u => !invitedUsers.find(i => i._id === u._id)));
      } catch (e) { /* ignore */ }
      finally { setInviteLoading(false); }
    }, 300);
    return () => clearTimeout(t);
  }, [inviteQuery, invitedUsers]);

  const handleFile = (f) => {
    if (f?.type === 'application/pdf') setFile(f);
    else addToast('Only PDF files are allowed', 'error');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragover(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const addInvite = (user) => {
    setInvitedUsers(prev => [...prev, user]);
    setInviteQuery('');
    setInviteResults([]);
  };

  const removeInvite = (id) => setInvitedUsers(prev => prev.filter(u => u._id !== id));

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError('');
    setQuiz(null);
    setLoading(true);
    try {
      let res;
      const inviteEmails = invitedUsers.map(u => u.email);
      if (source === 'pdf') {
        if (!file) { addToast('Please select a PDF file', 'error'); setLoading(false); return; }
        const fd = new FormData();
        fd.append('pdf', file);
        fd.append('difficulty', difficulty);
        fd.append('count', count);
        fd.append('isPublic', isPublic);
        inviteEmails.forEach(em => fd.append('inviteEmails', em));
        res = await API.post('/quiz/generate', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        if (!topic.trim()) { addToast('Please enter a topic', 'error'); setLoading(false); return; }
        res = await API.post('/quiz/generate', { topic, difficulty, count, isPublic, inviteEmails });
      }
      setQuiz(res.data.quiz);
      addToast('Quiz generated successfully!', 'success');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate quiz');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="generate-page">
      <h1><FiZap style={{ marginRight: 8 }} /> Generate Quiz</h1>
      <p>Create a quiz from a topic or PDF using AI</p>

      <div className="source-toggle">
        <button type="button" className={`toggle-btn${source === 'prompt' ? ' active' : ''}`} onClick={() => setSource('prompt')}><FiMessageSquare style={{ marginRight: 4 }} /> From Prompt</button>
        <button type="button" className={`toggle-btn${source === 'pdf' ? ' active' : ''}`} onClick={() => setSource('pdf')}><FiFileText style={{ marginRight: 4 }} /> From PDF</button>
      </div>

      <form className="generate-form" onSubmit={handleGenerate}>
        {source === 'prompt' ? (
          <div className="form-group">
            <label>Topic</label>
            <input type="text" placeholder="e.g. World War II, Python programming..." value={topic} onChange={e => setTopic(e.target.value)} />
          </div>
        ) : (
          <div className="form-group">
            <label>Upload PDF</label>
            <div className={`drop-zone${dragover ? ' dragover' : ''}`} onClick={() => fileRef.current.click()}
              onDragOver={e => { e.preventDefault(); setDragover(true); }}
              onDragLeave={() => setDragover(false)} onDrop={handleDrop}>
              <div className="drop-icon"><FiFileText size={32} /></div>
              <p>Drag & drop PDF here or click to browse</p>
              <span>Max size: 10MB</span>
            </div>
            <input ref={fileRef} type="file" accept="application/pdf" style={{ display: 'none' }} onChange={e => handleFile(e.target.files[0])} />
            {file && (
              <div className="file-selected">
                <span><FiCheckCircle style={{ marginRight: 4, display: 'inline' }} /> {file.name}</span>
                <button type="button" onClick={() => { setFile(null); fileRef.current.value = ''; }}>✕</button>
              </div>
            )}
          </div>
        )}

        <div className="form-group">
          <label>Difficulty</label>
          <select value={difficulty} onChange={e => setDifficulty(e.target.value)}>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>

        <div className="form-group">
          <label>Number of Questions: <strong style={{ color: 'var(--primary)' }}>{count}</strong></label>
          <div className="range-container">
            <span>5</span>
            <input type="range" min="5" max="30" value={count} onChange={e => setCount(Number(e.target.value))} />
            <span>30</span>
          </div>
        </div>

        <div className="form-group">
          <label>Visibility</label>
          <div className={`visibility-toggle${isPublic ? ' public' : ''}`} onClick={() => setIsPublic(v => !v)}>
            <div className={`toggle-switch${isPublic ? ' on' : ''}`}><div className="toggle-knob"></div></div>
            <div className="visibility-text">
              <h5>{isPublic ? <><FiGlobe style={{ marginRight: 4, display: 'inline' }} /> Public Quiz</> : <><FiLock style={{ marginRight: 4, display: 'inline' }} /> Private Quiz</>}</h5>
              <p>{isPublic ? 'Anyone can browse and take this quiz. Shows on global leaderboard.' : 'Only you or invited friends can access this quiz.'}</p>
            </div>
          </div>
        </div>

        <div className="invite-section">
          <h4><FiUsers style={{ marginRight: 6 }} /> Invite Friends</h4>
          <div className="invite-search-box" ref={inviteRef}>
            <input type="text" className="invite-search-input" placeholder="Search by name or email..."
              value={inviteQuery} onChange={e => setInviteQuery(e.target.value)} />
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
          {invitedUsers.length > 0 && (
            <div className="invited-chips">
              {invitedUsers.map(u => (
                <div key={u._id} className="invited-chip">
                  <div style={{ width: 18, height: 18, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: '#fff', fontWeight: 700 }}>{u.name.charAt(0)}</div>
                  {u.name}
                  <button type="button" onClick={() => removeInvite(u._id)}>✕</button>
                </div>
              ))}
            </div>
          )}
          {invitedUsers.length > 0 && (
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
              <FiLink2 style={{ marginRight: 4, display: 'inline' }} /> {invitedUsers.length} friend{invitedUsers.length !== 1 ? 's' : ''} will find this quiz in their "Shared With Me" tab.
            </p>
          )}
        </div>

        {error && <div className="error-msg" style={{ marginTop: 16 }}>{error}</div>}

        <button type="submit" className="generate-btn" disabled={loading} style={{ marginTop: 20 }}>
          {loading ? <><span className="spinner spinner-sm"></span> Generating with AI...</> : <><FiZap style={{ marginRight: 6 }} /> Generate Quiz</>}
        </button>
      </form>

      {quiz && (
        <div className="quiz-preview">
          <div className="preview-header">
            <h2><FiCheckCircle style={{ marginRight: 6, color: 'var(--success)' }} /> {quiz.title}</h2>
            <div style={{ display: 'flex', gap: 8 }}>
              <span className={`badge badge-${quiz.difficulty}`}>{quiz.difficulty}</span>
              {quiz.isPublic && <span className="badge" style={{ background: 'rgba(34,197,94,0.15)', color: 'var(--success)' }}><FiGlobe size={12} /> Public</span>}
              {quiz.invitedUsers?.length > 0 && <span className="badge" style={{ background: 'rgba(59,130,246,0.15)', color: '#60a5fa' }}><FiUsers size={12} /> {quiz.invitedUsers.length} invited</span>}
            </div>
          </div>
          <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>{quiz.questions.length} questions generated</p>
          {quiz.questions.slice(0, 3).map((q, i) => (
            <div key={i} className="preview-question">
              <p><strong>Q{i + 1}.</strong> {q.question}</p>
              {q.type === 'mcq' && (
                <div className="preview-options">
                  {q.options.map((o, j) => <span key={j} className="preview-option">{String.fromCharCode(65 + j)}. {o}</span>)}
                </div>
              )}
              <div className="preview-answer"><FiCheckCircle style={{ marginRight: 4, display: 'inline' }} /> {q.answer}</div>
            </div>
          ))}
          {quiz.questions.length > 3 && <p style={{ color: 'var(--text-muted)', marginTop: 12, fontStyle: 'italic' }}>+ {quiz.questions.length - 3} more questions...</p>}
          <div className="preview-actions">
            <button className="btn btn-primary btn-lg" onClick={() => navigate(`/quiz/${quiz._id}`)}><FiTarget style={{ marginRight: 6 }} /> Take Quiz Now</button>
            <button className="btn btn-secondary" onClick={() => navigate(`/leaderboard/${quiz._id}`)}><FiAward style={{ marginRight: 6 }} /> Leaderboard</button>
            <button className="btn btn-secondary" onClick={() => { setQuiz(null); setInvitedUsers([]); setIsPublic(false); }}>Generate Another</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default GenerateQuiz;
