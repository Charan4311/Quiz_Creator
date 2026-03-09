import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FiFileText, FiBarChart2, FiAward, FiZap, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import { AiFillSmile, AiFillFrown } from 'react-icons/ai';
import API from '../api/axios';
import { useToast } from '../components/Toast';
import '../styles/results.css';

const Results = () => {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get(`/attempt/${attemptId}`)
      .then(res => setData(res.data))
      .catch(() => { addToast('Failed to load results', 'error'); navigate('/dashboard'); })
      .finally(() => setLoading(false));
  }, [attemptId]);

  const formatTime = (s) => {
    if (!s) return '—';
    const m = Math.floor(s / 60), sec = s % 60;
    return m ? `${m}m ${sec}s` : `${sec}s`;
  };

  const handleExportPDF = () => {
    window.open(`${import.meta.env.VITE_API_URL}/export/pdf/${data.attempt.quizId._id}`, '_blank');
  };

  const handleExportCSV = () => {
    window.open(`${import.meta.env.VITE_API_URL}/export/csv/${data.attempt.quizId._id}`, '_blank');
  };

  if (loading) return <div className="page-loader"><div className="spinner"></div></div>;
  if (!data) return null;

  const { attempt, results } = data;
  const pct = Math.round((attempt.score / attempt.totalQuestions) * 100);
  const pass = pct >= 60;

  return (
    <div className="results-page">
      <div className={`score-banner ${pass ? 'pass' : 'fail'}`}>
        <div className="score-circle">
          <span className="score-pct">{pct}%</span>
          <span className="score-label">{pass ? 'PASS' : 'FAIL'}</span>
        </div>
        <h2>{pass ? <><AiFillSmile style={{ marginRight: 8 }} /> Great Job!</> : <><AiFillFrown style={{ marginRight: 8 }} /> Keep Practicing</>}</h2>
        <p>{attempt.quizId?.title}</p>
        <div className="score-meta">
          <div className="score-meta-item">
            <span style={{ color: 'var(--success)' }}>{attempt.score}</span>
            <p>Correct</p>
          </div>
          <div className="score-meta-item">
            <span style={{ color: 'var(--danger)' }}>{attempt.totalQuestions - attempt.score}</span>
            <p>Wrong</p>
          </div>
          <div className="score-meta-item">
            <span>{attempt.totalQuestions}</span>
            <p>Total</p>
          </div>
          <div className="score-meta-item">
            <span>{formatTime(attempt.timeTaken)}</span>
            <p>Time</p>
          </div>
        </div>
      </div>

      <div className="export-actions">
        <button className="btn btn-secondary" onClick={handleExportPDF}><FiFileText style={{ marginRight: 6 }} /> Download PDF</button>
        <button className="btn btn-secondary" onClick={handleExportCSV}><FiBarChart2 style={{ marginRight: 6 }} /> Download CSV</button>
        <button className="btn btn-secondary" onClick={() => navigate(`/leaderboard/${attempt.quizId._id}`)}><FiAward style={{ marginRight: 6 }} /> Leaderboard</button>
      </div>

      <div className="review-section">
        <h2>Question Review</h2>
        {results.map((r, i) => (
          <div key={i} className={`review-question ${r.isCorrect ? 'correct' : 'wrong'}`}>
            <div className="review-q-header">
              <span className="review-status">{r.isCorrect ? <FiCheckCircle style={{ color: 'var(--success)' }} /> : <FiXCircle style={{ color: 'var(--danger)' }} />}</span>
              <span className="review-q-text"><strong>Q{i + 1}.</strong> {r.question}</span>
            </div>
            <div className="review-answers">
              <div className={`review-answer-item ${r.isCorrect ? 'correct-answer' : 'user-answer'}`}>
                <span className="label">Your Answer</span>
                {r.userAnswer || <em style={{ color: 'var(--text-muted)' }}>No answer</em>}
              </div>
              <div className="review-answer-item correct-answer">
                <span className="label">Correct Answer</span>
                {r.correctAnswer}
              </div>
            </div>
            {r.explanation && (
              <div className="review-explanation">
                <FiZap style={{ marginRight: 6, display: 'inline' }} /> {r.explanation}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="results-cta">
        <Link to="/generate"><button className="btn btn-primary btn-lg"><FiZap style={{ marginRight: 6 }} /> Generate New Quiz</button></Link>
        <Link to="/dashboard"><button className="btn btn-secondary"><FiBarChart2 style={{ marginRight: 6 }} /> Dashboard</button></Link>
      </div>
    </div>
  );
};

export default Results;
