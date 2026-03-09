import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiClock, FiCheckCircle, FiXCircle, FiTarget } from 'react-icons/fi';
import API from '../api/axios';
import { useToast } from '../components/Toast';
import '../styles/quiz.css';

const TakeQuiz = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [quiz, setQuiz] = useState(null);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const timerRef = useRef();

  useEffect(() => {
    API.get(`/quiz/${id}`)
      .then(res => {
        setQuiz(res.data.quiz);
        setAnswers(new Array(res.data.quiz.questions.length).fill(''));
        timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000);
      })
      .catch(() => { addToast('Failed to load quiz', 'error'); navigate('/dashboard'); })
      .finally(() => setLoading(false));
    return () => clearInterval(timerRef.current);
  }, [id]);

  const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const setAnswer = (val) => {
    setAnswers(prev => { const a = [...prev]; a[current] = val; return a; });
  };

  const handleSubmit = async () => {
    clearInterval(timerRef.current);
    setSubmitting(true);
    try {
      const res = await API.post('/attempt/submit', { quizId: id, answers, timeTaken: seconds });
      navigate(`/results/${res.data.attemptId}`);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to submit', 'error');
      setSubmitting(false);
    }
  };

  if (loading) return <div className="page-loader"><div className="spinner"></div></div>;
  if (!quiz) return null;

  const q = quiz.questions[current];
  const progress = ((current + 1) / quiz.questions.length) * 100;
  const letters = ['A', 'B', 'C', 'D'];

  return (
    <div className="quiz-page">
      <div className="quiz-header">
        <div className="quiz-meta">
          <h1>{quiz.title}</h1>
          <div className="quiz-timer"><FiClock style={{ marginRight: 6 }} /> {formatTime(seconds)}</div>
        </div>
        <div className="quiz-progress-bar">
          <div className="quiz-progress-fill" style={{ width: `${progress}%` }}></div>
        </div>
        <div className="quiz-progress-text">Question {current + 1} of {quiz.questions.length}</div>
      </div>

      <div className="question-card">
        <span className="question-type-badge">{q.type === 'mcq' ? 'Multiple Choice' : q.type === 'truefalse' ? 'True / False' : 'Short Answer'}</span>
        <p className="question-text">{q.question}</p>

        {q.type === 'mcq' && (
          <div className="options-list">
            {q.options.map((opt, i) => (
              <button key={i} className={`option-btn${answers[current] === opt ? ' selected' : ''}`} onClick={() => setAnswer(opt)}>
                <span className="option-letter">{letters[i]}</span>
                {opt}
              </button>
            ))}
          </div>
        )}

        {q.type === 'truefalse' && (
          <div className="tf-options">
            <button className={`tf-btn true-btn${answers[current] === 'True' ? ' selected' : ''}`} onClick={() => setAnswer('True')}><FiCheckCircle style={{ marginRight: 4 }} /> True</button>
            <button className={`tf-btn false-btn${answers[current] === 'False' ? ' selected' : ''}`} onClick={() => setAnswer('False')}><FiXCircle style={{ marginRight: 4 }} /> False</button>
          </div>
        )}

        {q.type === 'short' && (
          <textarea
            className="short-answer-input"
            placeholder="Type your answer here..."
            value={answers[current]}
            onChange={e => setAnswer(e.target.value)}
          />
        )}
      </div>

      {/* Dots */}
      <div className="quiz-dots">
        {quiz.questions.map((_, i) => (
          <div key={i} className={`quiz-dot${answers[i] ? ' answered' : ''}${i === current ? ' current' : ''}`} onClick={() => setCurrent(i)} style={{ cursor: 'pointer' }}></div>
        ))}
      </div>

      <div className="quiz-nav" style={{ marginTop: 20 }}>
        <button className="btn btn-secondary" onClick={() => setCurrent(c => c - 1)} disabled={current === 0}>← Previous</button>
        {current < quiz.questions.length - 1 ? (
          <button className="btn btn-primary" onClick={() => setCurrent(c => c + 1)}>Next →</button>
        ) : (
          <button className="btn btn-success btn-lg" onClick={handleSubmit} disabled={submitting}>
            {submitting ? <><span className="spinner spinner-sm"></span> Submitting...</> : <><FiTarget style={{ marginRight: 6 }} /> Submit Quiz</>}
          </button>
        )}
      </div>
    </div>
  );
};

export default TakeQuiz;
