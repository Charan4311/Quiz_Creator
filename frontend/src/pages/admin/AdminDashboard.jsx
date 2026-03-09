import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import AdminLayout from './AdminLayout';
import { useToast } from '../../components/Toast';
import '../../styles/admin.css';

const AdminDashboard = () => {
  const { addToast } = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/admin/stats')
      .then(res => setStats(res.data))
      .catch(() => addToast('Failed to load stats', 'error'))
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  if (loading) return <AdminLayout><div className="page-loader"><div className="spinner"></div></div></AdminLayout>;

  return (
    <AdminLayout>
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 24 }}>Admin Dashboard</h1>

      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div className="stat-number">{stats?.stats.totalUsers ?? 0}</div>
          <div className="stat-label">Total Users</div>
        </div>
        <div className="admin-stat-card">
          <div className="stat-number">{stats?.stats.totalQuizzes ?? 0}</div>
          <div className="stat-label">Total Quizzes</div>
        </div>
        <div className="admin-stat-card">
          <div className="stat-number">{stats?.stats.totalAttempts ?? 0}</div>
          <div className="stat-label">Total Attempts</div>
        </div>
        <div className="admin-stat-card">
          <div className="stat-number" style={{ color: 'var(--danger)' }}>{stats?.stats.suspendedUsers ?? 0}</div>
          <div className="stat-label">Suspended Users</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Recent Users */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>Recent Users</h2>
            <Link to="/admin/users" style={{ fontSize: 13, color: 'var(--primary-light)' }}>View all →</Link>
          </div>
          <div className="activity-list">
            {stats?.recentUsers?.map(u => (
              <div key={u._id} className="activity-item">
                <div className="activity-dot user"></div>
                <span>{u.name}</span>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.email}</span>
                <span className={`badge badge-${u.status}`}>{u.status}</span>
                <span className="activity-time">{formatDate(u.createdAt)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Quizzes */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>Recent Quizzes</h2>
            <Link to="/admin/quizzes" style={{ fontSize: 13, color: 'var(--primary-light)' }}>View all →</Link>
          </div>
          <div className="activity-list">
            {stats?.recentQuizzes?.map(q => (
              <div key={q._id} className="activity-item">
                <div className="activity-dot quiz"></div>
                <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{q.title}</span>
                <span className={`badge badge-${q.difficulty}`}>{q.difficulty}</span>
                <span className="activity-time">{formatDate(q.createdAt)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
