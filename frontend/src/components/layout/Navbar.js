import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import './Navbar.css';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const { notifications } = useSocket();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setIsProfileMenuOpen(false);
  };

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const unreadNotifications = notifications.filter(n => !n.read).length;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo and brand */}
        <Link to="/" className="navbar-brand">
          <div className="brand-icon">SD</div>
          <span className="brand-text">Student Dialogue</span>
        </Link>

        {/* Desktop navigation */}
        <div className="navbar-nav desktop-nav">
          <Link 
            to="/topics" 
            className={`nav-link ${isActive('/topics') ? 'active' : ''}`}
          >
            Topics
          </Link>
          <Link 
            to="/debates" 
            className={`nav-link ${isActive('/debates') ? 'active' : ''}`}
          >
            Debates
          </Link>
          <Link 
            to="/leaderboard" 
            className={`nav-link ${isActive('/leaderboard') ? 'active' : ''}`}
          >
            Leaderboard
          </Link>
        </div>

        {/* User actions */}
        <div className="navbar-actions">
          {isAuthenticated ? (
            <>
              {/* Notifications */}
              <div className="notification-icon">
                <button className="icon-button">
                  <span className="notification-bell">🔔</span>
                  {unreadNotifications > 0 && (
                    <span className="notification-badge">{unreadNotifications}</span>
                  )}
                </button>
              </div>

              {/* Create debate button */}
              <Link to="/debates/create" className="btn btn-primary btn-sm">
                Create Debate
              </Link>

              {/* Profile dropdown */}
              <div className="profile-dropdown">
                <button 
                  className="profile-button"
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                >
                  <div className="profile-avatar">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.username} />
                    ) : (
                      <span>{user.firstName?.[0]}{user.lastName?.[0]}</span>
                    )}
                  </div>
                  <span className="profile-name">{user.username}</span>
                  <span className="dropdown-arrow">▼</span>
                </button>

                {isProfileMenuOpen && (
                  <div className="dropdown-menu">
                    <Link 
                      to={`/profile/${user.id}`} 
                      className="dropdown-item"
                      onClick={() => setIsProfileMenuOpen(false)}
                    >
                      View Profile
                    </Link>
                    <Link 
                      to="/profile/edit" 
                      className="dropdown-item"
                      onClick={() => setIsProfileMenuOpen(false)}
                    >
                      Edit Profile
                    </Link>
                    <div className="dropdown-divider"></div>
                    {(user.role === 'moderator' || user.role === 'admin') && (
                      <>
                        <Link 
                          to="/topics/create" 
                          className="dropdown-item"
                          onClick={() => setIsProfileMenuOpen(false)}
                        >
                          Create Topic
                        </Link>
                        <Link 
                          to="/admin/reports" 
                          className="dropdown-item"
                          onClick={() => setIsProfileMenuOpen(false)}
                        >
                          Reports
                        </Link>
                      </>
                    )}
                    {user.role === 'admin' && (
                      <>
                        <Link 
                          to="/admin" 
                          className="dropdown-item"
                          onClick={() => setIsProfileMenuOpen(false)}
                        >
                          Admin Dashboard
                        </Link>
                        <Link 
                          to="/admin/users" 
                          className="dropdown-item"
                          onClick={() => setIsProfileMenuOpen(false)}
                        >
                          User Management
                        </Link>
                        <Link 
                          to="/admin/analytics" 
                          className="dropdown-item"
                          onClick={() => setIsProfileMenuOpen(false)}
                        >
                          Analytics
                        </Link>
                      </>
                    )}
                    <div className="dropdown-divider"></div>
                    <button 
                      className="dropdown-item logout-item"
                      onClick={handleLogout}
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-outline btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </div>
          )}

          {/* Mobile menu button */}
          <button 
            className="mobile-menu-button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <span className="hamburger"></span>
            <span className="hamburger"></span>
            <span className="hamburger"></span>
          </button>
        </div>
      </div>

      {/* Mobile navigation */}
      {isMenuOpen && (
        <div className="mobile-nav">
          <Link 
            to="/topics" 
            className={`mobile-nav-link ${isActive('/topics') ? 'active' : ''}`}
            onClick={() => setIsMenuOpen(false)}
          >
            Topics
          </Link>
          <Link 
            to="/debates" 
            className={`mobile-nav-link ${isActive('/debates') ? 'active' : ''}`}
            onClick={() => setIsMenuOpen(false)}
          >
            Debates
          </Link>
          <Link 
            to="/leaderboard" 
            className={`mobile-nav-link ${isActive('/leaderboard') ? 'active' : ''}`}
            onClick={() => setIsMenuOpen(false)}
          >
            Leaderboard
          </Link>
          
          {isAuthenticated ? (
            <>
              <div className="mobile-nav-divider"></div>
              <Link 
                to={`/profile/${user.id}`} 
                className="mobile-nav-link"
                onClick={() => setIsMenuOpen(false)}
              >
                My Profile
              </Link>
              <Link 
                to="/debates/create" 
                className="mobile-nav-link"
                onClick={() => setIsMenuOpen(false)}
              >
                Create Debate
              </Link>
              {(user.role === 'moderator' || user.role === 'admin') && (
                <Link 
                  to="/topics/create" 
                  className="mobile-nav-link"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Create Topic
                </Link>
              )}
              {user.role === 'admin' && (
                <Link 
                  to="/admin" 
                  className="mobile-nav-link"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Admin Dashboard
                </Link>
              )}
              <button 
                className="mobile-nav-link logout-item"
                onClick={() => {
                  handleLogout();
                  setIsMenuOpen(false);
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <div className="mobile-nav-divider"></div>
              <Link 
                to="/login" 
                className="mobile-nav-link"
                onClick={() => setIsMenuOpen(false)}
              >
                Login
              </Link>
              <Link 
                to="/register" 
                className="mobile-nav-link"
                onClick={() => setIsMenuOpen(false)}
              >
                Register
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;