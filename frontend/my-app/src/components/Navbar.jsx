import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Activity, Stethoscope, LogOut, User, Menu, X, 
  Shield, Heart, LayoutDashboard, FileText, Users, 
  Sparkles, Home, UserPlus, LogIn
} from 'lucide-react';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMobileMenuOpen(false);
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

const getNavLinks = () => {
  // Home button for everyone
  const commonLinks = [
    { path: '/', name: 'Home', icon: <Home size={18} /> }
  ];
  
  // If not logged in, only show Home
  if (!user) {
    return commonLinks;
  }

  // Role-specific links (without Home - will add separately)
  let roleLinks = [];
  switch(user.role) {
    case 'patient':
      roleLinks = [
        { path: '/patient-dashboard', name: 'My Health', icon: <Heart size={18} /> },
        { path: '/patient-profile', name: 'Profile', icon: <User size={18} /> }
      ];
      break;
    case 'doctor':
      roleLinks = [
        { path: '/doctor-dashboard', name: 'Dashboard', icon: <LayoutDashboard size={18} /> },
        { path: '/doctor-profile', name: 'Profile', icon: <User size={18} /> }
      ];
      break;
    case 'admin':
      roleLinks = [
        { path: '/admin-dashboard', name: 'Analytics', icon: <LayoutDashboard size={18} /> }
      ];
      break;
    default:
      roleLinks = [];
  }
  
  // Combine Home + role links
  return [...commonLinks, ...roleLinks];
};

  const navLinks = getNavLinks();

  return (
    <>
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="nav-container">
          {/* Logo */}
          <Link to="/" className="logo" onClick={() => setMobileMenuOpen(false)}>
            <div className="logo-icon-wrapper">
              <Activity className="logo-icon" />
            </div>
            <div className="logo-text">
              <span className="logo-main">MediSync</span>
              <span className="logo-sub">AI</span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="nav-links">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`nav-link ${isActive(link.path) ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="nav-icon">{link.icon}</span>
                <span>{link.name}</span>
                <span className="nav-glow"></span>
              </Link>
            ))}
          </div>

          {/* Right side - User info or Auth buttons */}
          <div className="nav-actions">
            {user ? (
              <>
                <div className="user-info">
                  <div className="user-avatar">
                    {user.name?.charAt(0) || 'U'}
                  </div>
                  <div className="user-details">
                    <span className="user-name">{user.name?.split(' ')[0] || user.name}</span>
                    <span className={`user-role role-${user.role}`}>{user.role}</span>
                  </div>
                </div>
                <button onClick={handleLogout} className="logout-btn" title="Logout">
                  <LogOut size={18} />
                </button>
              </>
            ) : (
              <div className="auth-buttons">
                <Link to="/login">
                  <button className="btn-login">
                    <LogIn size={16} />
                    <span>Login</span>
                  </button>
                </Link>
                <Link to="/register">
                  <button className="btn-signup">
                    <UserPlus size={16} />
                    <span>Sign Up</span>
                  </button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="mobile-menu">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="mobile-nav-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="mobile-nav-icon">{link.icon}</span>
                <span>{link.name}</span>
              </Link>
            ))}
            
            {user ? (
              <>
                <div className="mobile-divider"></div>
                <div className="mobile-user-section">
                  <div className="mobile-user-avatar">{user.name?.charAt(0) || 'U'}</div>
                  <div className="mobile-user-name">{user.name}</div>
                  <div className={`mobile-user-role role-${user.role}`}>{user.role}</div>
                </div>
                <button onClick={handleLogout} className="mobile-logout-btn">
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
                  <LogIn size={16} />
                  <span>Login</span>
                </Link>
                <Link to="/register" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
                  <UserPlus size={16} />
                  <span>Sign Up</span>
                </Link>
              </>
            )}
          </div>
        )}
      </nav>

      <style>{`
        .navbar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 1000;
          padding: 1rem 2rem;
          transition: all 0.3s ease;
          background: rgba(10, 10, 42, 0.8);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(99, 102, 241, 0.1);
        }

        .navbar.scrolled {
          padding: 0.7rem 2rem;
          background: rgba(10, 10, 42, 0.95);
          border-bottom-color: rgba(99, 102, 241, 0.2);
        }

        .nav-container {
          max-width: 1400px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          text-decoration: none;
        }

        .logo-icon-wrapper {
          width: 42px;
          height: 42px;
          background: linear-gradient(135deg, #6366f1, #a855f7);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .logo-icon {
          width: 24px;
          height: 24px;
          color: white;
        }

        .logo-text {
          display: flex;
          align-items: baseline;
          gap: 0.15rem;
        }

        .logo-main {
          font-size: 1.4rem;
          font-weight: 800;
          background: linear-gradient(135deg, #ffffff, #a5b4fc);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .logo-sub {
          font-size: 1rem;
          font-weight: 700;
          color: #a855f7;
        }

        .nav-links {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .nav-link {
          position: relative;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          color: #cbd5e1;
          text-decoration: none;
          font-weight: 500;
          font-size: 0.9rem;
          border-radius: 8px;
          transition: all 0.3s ease;
        }

        .nav-link:hover {
          color: white;
          background: rgba(99, 102, 241, 0.1);
        }

        .nav-link.active {
          color: #a5b4fc;
          background: rgba(99, 102, 241, 0.15);
        }

        .nav-glow {
          position: absolute;
          bottom: 0;
          left: 50%;
          width: 0;
          height: 2px;
          background: linear-gradient(90deg, #6366f1, #a855f7);
          transition: all 0.3s ease;
          transform: translateX(-50%);
        }

        .nav-link:hover .nav-glow,
        .nav-link.active .nav-glow {
          width: 70%;
        }

        .nav-actions {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .user-info {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.4rem 0.8rem;
          background: rgba(255,255,255,0.05);
          border-radius: 40px;
          border: 1px solid rgba(255,255,255,0.1);
        }

        .user-avatar {
          width: 32px;
          height: 32px;
          background: linear-gradient(135deg, #6366f1, #a855f7);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          color: white;
        }

        .user-details {
          display: flex;
          flex-direction: column;
        }

        .user-name {
          font-size: 0.8rem;
          font-weight: 600;
          color: white;
        }

        .user-role {
          font-size: 0.6rem;
          padding: 0.1rem 0.3rem;
          border-radius: 4px;
          text-align: center;
        }

        .user-role.role-patient { background: rgba(16,185,129,0.2); color: #10b981; }
        .user-role.role-doctor { background: rgba(99,102,241,0.2); color: #a5b4fc; }
        .user-role.role-admin { background: rgba(245,158,11,0.2); color: #f59e0b; }

        .logout-btn {
          background: rgba(239,68,68,0.15);
          border: 1px solid rgba(239,68,68,0.3);
          padding: 0.5rem;
          border-radius: 8px;
          color: #ef4444;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .logout-btn:hover {
          background: rgba(239,68,68,0.3);
          transform: scale(1.05);
        }

        .auth-buttons {
          display: flex;
          gap: 0.75rem;
        }

        .btn-login, .btn-signup {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1.2rem;
          border-radius: 8px;
          font-weight: 600;
          font-size: 0.85rem;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .btn-login {
          background: transparent;
          border: 1px solid rgba(99,102,241,0.5);
          color: #a5b4fc;
        }

        .btn-login:hover {
          background: rgba(99,102,241,0.1);
          transform: translateY(-2px);
        }

        .btn-signup {
          background: linear-gradient(135deg, #6366f1, #4f46e5);
          border: none;
          color: white;
        }

        .btn-signup:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(99,102,241,0.3);
        }

        .mobile-menu-btn {
          display: none;
          background: rgba(99,102,241,0.1);
          border: 1px solid rgba(99,102,241,0.3);
          border-radius: 8px;
          padding: 0.5rem;
          color: #a5b4fc;
          cursor: pointer;
        }

        .mobile-menu {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background: rgba(10,10,42,0.98);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(99,102,241,0.2);
          padding: 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .mobile-nav-link {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.8rem 1rem;
          color: #cbd5e1;
          text-decoration: none;
          border-radius: 10px;
          transition: all 0.3s ease;
        }

        .mobile-nav-link:hover {
          background: rgba(99,102,241,0.1);
          color: #a5b4fc;
          transform: translateX(5px);
        }

        .mobile-divider {
          height: 1px;
          background: rgba(255,255,255,0.1);
          margin: 0.5rem 0;
        }

        .mobile-user-section {
          text-align: center;
          padding: 1rem;
          background: rgba(255,255,255,0.05);
          border-radius: 12px;
        }

        .mobile-user-avatar {
          width: 50px;
          height: 50px;
          background: linear-gradient(135deg, #6366f1, #a855f7);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          font-weight: bold;
          color: white;
          margin: 0 auto 0.5rem;
        }

        .mobile-user-name {
          font-weight: 600;
          margin-bottom: 0.25rem;
        }

        .mobile-user-role {
          font-size: 0.7rem;
          padding: 0.2rem 0.5rem;
          border-radius: 20px;
          display: inline-block;
        }

        .mobile-logout-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.8rem;
          background: rgba(239,68,68,0.15);
          border: 1px solid rgba(239,68,68,0.3);
          border-radius: 10px;
          color: #ef4444;
          cursor: pointer;
        }

        @media (max-width: 968px) {
          .navbar { padding: 0.8rem 1.5rem; }
          .nav-links { display: none; }
          .user-info { display: none; }
          .mobile-menu-btn { display: flex; }
          .logo-icon-wrapper { width: 36px; height: 36px; }
          .logo-main { font-size: 1.2rem; }
          .logo-sub { font-size: 0.85rem; }
        }
      `}</style>
    </>
  );
};

export default Navbar;