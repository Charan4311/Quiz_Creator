import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { FiBarChart2, FiUsers, FiFileText, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import '../../styles/admin.css';

const AdminLayout = ({ children }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <h3>Admin Panel</h3>
        <NavLink to="/admin" end className={({ isActive }) => `admin-nav-link${isActive ? ' active' : ''}`}>
          <FiBarChart2 className="admin-icon" /> Dashboard
        </NavLink>
        <NavLink to="/admin/users" className={({ isActive }) => `admin-nav-link${isActive ? ' active' : ''}`}>
          <FiUsers className="admin-icon" /> Users
        </NavLink>
        <NavLink to="/admin/quizzes" className={({ isActive }) => `admin-nav-link${isActive ? ' active' : ''}`}>
          <FiFileText className="admin-icon" /> Quizzes
        </NavLink>
        <div style={{ marginTop: 'auto', padding: '20px 0 0' }}>
          <button onClick={handleLogout} className="admin-nav-link" style={{ background: 'none', border: 'none', cursor: 'pointer', width: '100%', textAlign: 'left', color: 'var(--danger)' }}>
            <FiLogOut className="admin-icon" /> Logout
          </button>
        </div>
      </aside>
      <div className="admin-content">{children}</div>
    </div>
  );
};

export default AdminLayout;
