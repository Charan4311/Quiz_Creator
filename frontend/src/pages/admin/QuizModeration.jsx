import { useState, useEffect, useCallback } from 'react';
import { FiTrash2 } from 'react-icons/fi';
import API from '../../api/axios';
import AdminLayout from './AdminLayout';
import { useToast } from '../../components/Toast';
import '../../styles/admin.css';

const QuizModeration = () => {
  const { addToast } = useToast();
  const [quizzes, setQuizzes] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({ difficulty: '', source: '' });
  const [loading, setLoading] = useState(true);
  const [confirmId, setConfirmId] = useState(null);

  const fetchQuizzes = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/admin/quizzes', { params: { page, limit: 15, ...filters } });
      setQuizzes(data.quizzes);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch {
      addToast('Failed to load quizzes', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => { fetchQuizzes(); }, [fetchQuizzes]);

  const handleDelete = async (id) => {
    try {
      await API.delete(`/admin/quizzes/${id}`);
      setQuizzes(prev => prev.filter(q => q._id !== id));
      setTotal(t => t - 1);
      addToast('Quiz deleted', 'success');
    } catch {
      addToast('Failed to delete quiz', 'error');
    }
    setConfirmId(null);
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <AdminLayout>
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 24 }}>Quiz Moderation</h1>

      <div className="data-table-container">
        <div className="table-header">
          <h2>All Quizzes ({total})</h2>
          <div className="table-filters">
            <select value={filters.difficulty} onChange={e => { setFilters(f => ({ ...f, difficulty: e.target.value })); setPage(1); }}>
              <option value="">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
            <select value={filters.source} onChange={e => { setFilters(f => ({ ...f, source: e.target.value })); setPage(1); }}>
              <option value="">All Sources</option>
              <option value="prompt">Prompt</option>
              <option value="pdf">PDF</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div style={{ padding: 40, textAlign: 'center' }}><div className="spinner" style={{ margin: '0 auto' }}></div></div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Owner</th>
                <th>Difficulty</th>
                <th>Source</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {quizzes.map(q => (
                <tr key={q._id}>
                  <td style={{ maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{q.title}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{q.createdBy?.name || '—'}</td>
                  <td><span className={`badge badge-${q.difficulty}`}>{q.difficulty}</span></td>
                  <td><span className={`badge badge-${q.source}`}>{q.source}</span></td>
                  <td style={{ color: 'var(--text-muted)' }}>{formatDate(q.createdAt)}</td>
                  <td>
                    <button className="action-btn action-btn-danger" onClick={() => setConfirmId(q._id)}>
                      <FiTrash2 size={14} style={{ marginRight: 4, display: 'inline' }} /> Delete
                    </button>
                  </td>
                </tr>
              ))}
              {quizzes.length === 0 && (
                <tr><td colSpan="6" style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>No quizzes found</td></tr>
              )}
            </tbody>
          </table>
        )}

        {totalPages > 1 && (
          <div className="pagination">
            <span className="page-info">Page {page} of {totalPages}</span>
            <button onClick={() => setPage(p => p - 1)} disabled={page === 1}>← Prev</button>
            <button onClick={() => setPage(p => p + 1)} disabled={page === totalPages}>Next →</button>
          </div>
        )}
      </div>

      {confirmId && (
        <div className="modal-overlay" onClick={() => setConfirmId(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3><FiTrash2 size={18} style={{ marginRight: 6, display: 'inline' }} /> Delete Quiz</h3>
            <p>Are you sure you want to permanently delete this quiz and all its attempts?</p>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setConfirmId(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(confirmId)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default QuizModeration;
