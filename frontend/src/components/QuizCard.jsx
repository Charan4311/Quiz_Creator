import { useNavigate } from 'react-router-dom';
import { FiFileText, FiCalendar } from 'react-icons/fi';
import '../styles/components.css';

const difficultyLabel = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
const sourceLabel = { prompt: 'Prompt', pdf: 'PDF' };

const QuizCard = ({ quiz, onDelete, showActions = true }) => {
  const navigate = useNavigate();

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="quiz-card">
      <div className="quiz-card-header">
        <h3 className="quiz-card-title">{quiz.title}</h3>
        <div className="quiz-card-badges">
          <span className={`badge badge-${quiz.difficulty}`}>{difficultyLabel[quiz.difficulty]}</span>
          <span className={`badge badge-${quiz.source}`}>{sourceLabel[quiz.source]}</span>
        </div>
      </div>
      <div className="quiz-card-meta">
        <span><FiFileText style={{ marginRight: 6 }} /> {quiz.questions?.length ?? quiz.questionCount ?? '?'} questions</span>
        <span><FiCalendar style={{ marginRight: 6 }} /> {formatDate(quiz.createdAt)}</span>
      </div>
      {showActions && (
        <div className="quiz-card-actions">
          <button className="btn btn-primary btn-sm" onClick={() => navigate(`/quiz/${quiz._id}`)}>
            Take Quiz
          </button>
          {onDelete && (
            <button className="btn btn-danger btn-sm" onClick={() => onDelete(quiz._id)}>
              Delete
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default QuizCard;
