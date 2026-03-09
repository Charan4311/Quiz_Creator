import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FiZap, FiGlobe, FiSettings } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import '../styles/navbar.css';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">
          <FiZap /> <span>Quiz</span>AI
        </Link>

        <div className="navbar-links">
          {user ? (
            <>
              <NavLink to="/dashboard" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Dashboard</NavLink>
              <NavLink to="/generate" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Generate</NavLink>
              <NavLink to="/my-quizzes" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>My Quizzes</NavLink>
              <NavLink to="/explore" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}><FiGlobe style={{ marginRight: 4 }} /> Explore</NavLink>
              {isAdmin && (
                <NavLink to="/admin" className={({ isActive }) => `nav-link admin-link${isActive ? ' active' : ''}`}><FiSettings style={{ marginRight: 4 }} /> Admin</NavLink>
              )}
              <div className="nav-user">
                <div className="nav-avatar">{user.name?.charAt(0).toUpperCase()}</div>
                <span className="nav-username">{user.name}</span>
                <button className="nav-btn nav-btn-outline" onClick={handleLogout}>Logout</button>
              </div>
            </>
          ) : (
            <>
              <NavLink to="/login" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Login</NavLink>
              <Link to="/register"><button className="nav-btn nav-btn-primary">Get Started</button></Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
