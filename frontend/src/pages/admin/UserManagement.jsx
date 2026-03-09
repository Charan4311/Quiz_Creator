import { useState, useEffect, useCallback } from 'react';
import { FiSearch, FiLock, FiCheckCircle, FiTrash2, FiAlertTriangle } from 'react-icons/fi';
import API from '../../api/axios';
import AdminLayout from './AdminLayout';
import { useToast } from '../../components/Toast';
import '../../styles/admin.css';

const UserManagement = () => {
  const { addToast } = useToast();
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [confirmModal, setConfirmModal] = useState(null); // { type, user }

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await API.get('/admin/users', { params: { page, limit: 15, search } });
      setUsers(res.data.users);
      setTotal(res.data.total);
      setTotalPages(res.data.totalPages);
    } catch {
      addToast('Failed to load users', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleToggleStatus = async (user) => {
    const newStatus = user.status === 'active' ? 'suspended' : 'active';
    try {
      await API.put(`/admin/users/${user._id}/status`, { status: newStatus });
      setUsers(prev => prev.map(u => u._id === user._id ? { ...u, status: newStatus } : u));
      addToast(`User ${newStatus === 'suspended' ? 'suspended' : 'activated'}`, 'success');
    } catch {
      addToast('Failed to update user status', 'error');
    }
    setConfirmModal(null);
  };

  const handleDelete = async (user) => {
    try {
      await API.delete(`/admin/users/${user._id}`);
      setUsers(prev => prev.filter(u => u._id !== user._id));
      setTotal(t => t - 1);
      addToast('User deleted', 'success');
    } catch {
      addToast('Failed to delete user', 'error');
    }
    setConfirmModal(null);
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <AdminLayout>
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 24 }}>User Management</h1>

      <div className="data-table-container">
        <div className="table-header">
          <h2>Users ({total})</h2>
          <div className="table-search">
            <FiSearch />
            <input
              type="text"
              placeholder="Search name or email..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
        </div>

        {loading ? (
          <div style={{ padding: 40, textAlign: 'center' }}><div className="spinner" style={{ margin: '0 auto' }}></div></div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{u.email}</td>
                  <td><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                  <td><span className={`badge badge-${u.status}`}>{u.status}</span></td>
                  <td style={{ color: 'var(--text-muted)' }}>{formatDate(u.createdAt)}</td>
                  <td>
                    <div className="table-actions">
                      <button
                        className={`action-btn ${u.status === 'active' ? 'action-btn-warning' : 'action-btn-success'}`}
                        onClick={() => setConfirmModal({ type: 'status', user: u })}
                      >
                        {u.status === 'active' ? <><FiLock size={14} style={{ marginRight: 4, display: 'inline' }} /> Suspend</> : <><FiCheckCircle size={14} style={{ marginRight: 4, display: 'inline' }} /> Activate</>}
                      </button>
                      <button className="action-btn action-btn-danger" onClick={() => setConfirmModal({ type: 'delete', user: u })}>
                        <FiTrash2 size={14} style={{ marginRight: 4, display: 'inline' }} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr><td colSpan="6" style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>No users found</td></tr>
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

      {/* Confirm Modal */}
      {confirmModal && (
        <div className="modal-overlay" onClick={() => setConfirmModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>{confirmModal.type === 'delete' ? <><FiTrash2 size={18} style={{ marginRight: 6, display: 'inline' }} /> Delete User</> : <><FiAlertTriangle size={18} style={{ marginRight: 6, display: 'inline' }} /> Change Status</>}</h3>
            <p>
              {confirmModal.type === 'delete'
                ? `Are you sure you want to delete "${confirmModal.user.name}"? This will also delete all their quizzes and attempts.`
                : `${confirmModal.user.status === 'active' ? 'Suspend' : 'Activate'} user "${confirmModal.user.name}"?`}
            </p>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setConfirmModal(null)}>Cancel</button>
              <button
                className={`btn ${confirmModal.type === 'delete' ? 'btn-danger' : 'btn-primary'}`}
                onClick={() => confirmModal.type === 'delete' ? handleDelete(confirmModal.user) : handleToggleStatus(confirmModal.user)}
              >
                {confirmModal.type === 'delete' ? 'Delete' : confirmModal.user.status === 'active' ? 'Suspend' : 'Activate'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default UserManagement;
