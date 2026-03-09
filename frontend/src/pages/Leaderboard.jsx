import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FiAward, FiClock, FiTarget, FiGlobe } from 'react-icons/fi';
import API from '../api/axios';
import { useToast } from '../components/Toast';
import '../styles/explore.css';

const rankIcon = (rank) => {
  if (rank === 1) return '🥇';
  if (rank === 2) return '🥈';
  if (rank === 3) return '🥉';
  return `#${rank}`;
};

const rankClass = (rank) => {
  if (rank === 1) return 'gold';
  if (rank === 2) return 'silver';
  if (rank === 3) return 'bronze';
  return '';
};

const formatTime = (s) => {
  if (!s && s !== 0) return '—';
  const m = Math.floor(s / 60), sec = s % 60;
  return m ? `${m}m ${sec}s` : `${sec}s`;
};

const Leaderboard = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get(`/quiz/${id}/leaderboard`)
      .then(res => setData(res.data))
      .catch(err => {
        addToast(err.response?.data?.message || 'Failed to load leaderboard', 'error');
        navigate(-1);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page-loader"><div className="spinner"></div></div>;
  if (!data) return null;

  const { quiz, leaderboard, myBest } = data;

  const myRankOnBoard = leaderboard.find(l => l.isMe);
  const myOverallRank = myBest
    ? leaderboard.findIndex(l => l.isMe) + 1 || '> 10'
    : null;

  return (
    <div className="leaderboard-page">
      <div style={{ marginBottom: 24 }}>
        <button className="btn btn-secondary btn-sm" onClick={() => navigate(-1)}>← Back</button>
      </div>

      <h1 className="leaderboard-title"><FiAward style={{ marginRight: 8 }} /> Leaderboard</h1>
      <p className="leaderboard-subtitle">{quiz.title}</p>

      {myBest && (
        <div className="my-rank-card">
          <div className="rank-num">
            {myOverallRank <= 3 ? rankIcon(myOverallRank) : `#${myOverallRank}`}
          </div>
          <div className="rank-info">
            <h4>Your Best Score</h4>
            <p>
              {myBest.score}/{myBest.totalQuestions} correct —&nbsp;
              {Math.round((myBest.score / myBest.totalQuestions) * 100)}% in {formatTime(myBest.timeTaken)}
            </p>
          </div>
        </div>
      )}

      {leaderboard.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><FiAward size={48} /></div>
          <h3>No attempts yet</h3>
          <p>Be the first to take this quiz!</p>
          <button className="btn btn-primary" onClick={() => navigate(`/quiz/${id}`)}>Take Quiz</button>
        </div>
      ) : (
        <>
          <div className="leaderboard-list">
            {leaderboard.map((entry, i) => (
              <div key={i} className={`leaderboard-item${entry.isMe ? ' me' : ''}`}>
                <div className={`lb-rank ${rankClass(entry.rank)}`}>
                  {rankIcon(entry.rank)}
                </div>
                <div className="lb-avatar">
                  {entry.name?.charAt(0)?.toUpperCase() ?? '?'}
                </div>
                <div className="lb-info">
                  <div className="lb-name">
                    {entry.name}
                    {entry.isMe && <span className="lb-me-badge" style={{ marginLeft: 8 }}>You</span>}
                  </div>
                  <div className="lb-time"><FiClock style={{ marginRight: 4 }} /> {formatTime(entry.timeTaken)}</div>
                </div>
                <div className="lb-score">
                  <div className="pct">{entry.percentage}%</div>
                  <div className="pts">{entry.score}/{entry.totalQuestions}</div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 28, textAlign: 'center', display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={() => navigate(`/quiz/${id}`)}>
              <FiTarget style={{ marginRight: 6 }} /> Take Quiz
            </button>
            <Link to="/explore"><button className="btn btn-secondary"><FiGlobe style={{ marginRight: 6 }} /> Explore More</button></Link>
          </div>
        </>
      )}
    </div>
  );
};

export default Leaderboard;
