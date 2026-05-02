import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Activity, Stethoscope, User, Shield, Mail, Lock, 
  Eye, EyeOff, ArrowRight, Sparkles, Heart, Brain,
  CheckCircle, AlertCircle, Fingerprint, LogIn
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [selectedRole, setSelectedRole] = useState('patient');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const roles = [
    { 
      id: 'patient', 
      name: 'Patient', 
      icon: <User size={22} />, 
      color: '#10b981', 
      bg: 'rgba(16, 185, 129, 0.1)',
      description: 'Access your unified health records',
      credentials: { email: 'patient@medisync.com', password: 'patient123' }
    },
    { 
      id: 'doctor', 
      name: 'Doctor', 
      icon: <Stethoscope size={22} />, 
      color: '#6366f1', 
      bg: 'rgba(99, 102, 241, 0.1)',
      description: 'View assigned patients & add consultations',
      credentials: { email: 'doctor@medisync.com', password: 'doctor123' }
    },
    { 
      id: 'admin', 
      name: 'Administrator', 
      icon: <Shield size={22} />, 
      color: '#f59e0b', 
      bg: 'rgba(245, 158, 11, 0.1)',
      description: 'Manage system & view audit logs',
      credentials: { email: 'admin@medisync.com', password: 'admin123' }
    }
  ];

  // Auto-fill credentials when role changes
  const handleRoleChange = (roleId) => {
    setSelectedRole(roleId);
    setError('');
    const role = roles.find(r => r.id === roleId);
    if (role) {
      setFormData({
        email: role.credentials.email,
        password: role.credentials.password
      });
    }
  };

  const handleChange = (e) => {
    setError('');
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const result = await login(formData.email, formData.password);
      
      if (result.success) {
        // Redirect based on role
        switch (result.user.role) {
          case 'patient':
            navigate('/patient-dashboard');
            break;
          case 'doctor':
            navigate('/doctor-dashboard');
            break;
          case 'admin':
            navigate('/admin-dashboard');
            break;
          default:
            navigate('/');
        }
      } else {
        setError(result.message || 'Invalid email or password');
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const currentRole = roles.find(r => r.id === selectedRole);

  return (
    <div className="login-page">
      {/* Animated Background */}
      <div className="login-bg">
        <div className="gradient-orb-blue"></div>
        <div className="gradient-orb-purple"></div>
        <div className="gradient-orb-teal"></div>
        <div className="grid-overlay"></div>
        
        {/* Floating medical icons */}
        {[...Array(20)].map((_, i) => (
          <div key={i} className="floating-icon" style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 15}s`,
            animationDuration: `${15 + Math.random() * 15}s`
          }}>
            {i % 3 === 0 ? <Heart size={16} /> : i % 3 === 1 ? <Brain size={16} /> : <Activity size={16} />}
          </div>
        ))}
      </div>

      {/* Main Container */}
      <div className="login-wrapper">
        <div className="login-container">
          {/* Logo */}
          <motion.div 
            className="login-logo"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="logo-icon">
              <Activity size={32} />
            </div>
            <div className="logo-text">
              <span className="logo-main">MediSync</span>
              <span className="logo-sub">AI</span>
            </div>
          </motion.div>

          {/* Welcome Text */}
          <motion.div 
            className="welcome-section"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
          >
            <h2>Welcome Back</h2>
            <p>Sign in to access your unified healthcare dashboard</p>
          </motion.div>

          {/* Error Message */}
          <AnimatePresence>
            {error && (
              <motion.div 
                className="error-message"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <AlertCircle size={16} />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Role Selection */}
          <div className="role-section">
            <p className="role-label">Select your role</p>
            <div className="role-cards">
              {roles.map((role) => (
                <motion.button
                  key={role.id}
                  className={`role-card ${selectedRole === role.id ? 'active' : ''}`}
                  style={{ '--role-color': role.color, '--role-bg': role.bg }}
                  onClick={() => handleRoleChange(role.id)}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="role-icon" style={{ color: role.color }}>
                    {role.icon}
                  </div>
                  <div className="role-info">
                    <span className="role-name">{role.name}</span>
                    <span className="role-desc">{role.description}</span>
                  </div>
                  {selectedRole === role.id && (
                    <motion.div 
                      className="role-check"
                      layoutId="activeRole"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                    >
                      <CheckCircle size={16} />
                    </motion.div>
                  )}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Login Form */}
          <motion.form 
            className="login-form"
            onSubmit={handleSubmit}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <div className="input-group">
              <Mail className="input-icon" size={18} />
              <input
                type="email"
                name="email"
                placeholder="Email address"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="input-group">
              <Lock className="input-icon" size={18} />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <button 
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <motion.button
              type="submit"
              className={`login-btn ${isLoading ? 'loading' : ''}`}
              style={{ '--btn-color': currentRole?.color }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="loading-spinner"></div>
              ) : (
                <>
                  <LogIn size={18} />
                  <span>Sign in as {currentRole?.name}</span>
                  <ArrowRight size={18} />
                </>
              )}
            </motion.button>
          </motion.form>

          {/* Demo Credentials */}
          <div className="demo-section">
            <div className="demo-header">
              <Fingerprint size={12} />
              <span>Demo Credentials</span>
            </div>
            <div className="demo-grid">
              {roles.map((role) => (
                <div 
                  key={role.id} 
                  className="demo-card"
                  onClick={() => handleRoleChange(role.id)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="demo-role" style={{ color: role.color }}>{role.name}</div>
                  <div className="demo-email">{role.credentials.email}</div>
                </div>
              ))}
            </div>
            <div className="demo-note">
              <span>All demo accounts use password: <strong>•••••••</strong></span>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .login-page {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(135deg, #0a0a2a 0%, #0f0f2e 25%, #1a1a3a 50%, #0f0f2e 75%, #0a0a2a 100%);
          overflow-y: auto;
          overflow-x: hidden;
        }

        /* Custom Scrollbar */
        .login-page::-webkit-scrollbar {
          width: 6px;
        }

        .login-page::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.3);
          border-radius: 10px;
        }

        .login-page::-webkit-scrollbar-thumb {
          background: linear-gradient(135deg, #6366f1, #a855f7);
          border-radius: 10px;
        }

        .login-bg {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          z-index: 0;
          overflow: hidden;
        }

        .gradient-orb-blue {
          position: absolute;
          top: -20%;
          left: -10%;
          width: 500px;
          height: 500px;
          background: radial-gradient(circle, rgba(59, 130, 246, 0.3) 0%, transparent 70%);
          border-radius: 50%;
          filter: blur(60px);
          animation: floatOrb 12s ease-in-out infinite;
        }

        .gradient-orb-purple {
          position: absolute;
          bottom: -20%;
          right: -10%;
          width: 500px;
          height: 500px;
          background: radial-gradient(circle, rgba(139, 92, 246, 0.25) 0%, transparent 70%);
          border-radius: 50%;
          filter: blur(60px);
          animation: floatOrb 15s ease-in-out infinite reverse;
        }

        .gradient-orb-teal {
          position: absolute;
          top: 40%;
          left: 30%;
          width: 400px;
          height: 400px;
          background: radial-gradient(circle, rgba(20, 184, 166, 0.15) 0%, transparent 70%);
          border-radius: 50%;
          filter: blur(80px);
          animation: pulseGlow 8s ease-in-out infinite;
        }

        .grid-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-image: linear-gradient(rgba(99, 102, 241, 0.03) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(99, 102, 241, 0.03) 1px, transparent 1px);
          background-size: 50px 50px;
          animation: gridMove 20s linear infinite;
        }

        .floating-icon {
          position: absolute;
          opacity: 0.1;
          animation: floatSlow linear infinite;
          pointer-events: none;
          color: #6366f1;
        }

        @keyframes floatOrb {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(40px, -40px) scale(1.1); }
          66% { transform: translate(-30px, 30px) scale(0.9); }
        }

        @keyframes pulseGlow {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.2); }
        }

        @keyframes gridMove {
          0% { transform: translate(0, 0); }
          100% { transform: translate(50px, 50px); }
        }

        @keyframes floatSlow {
          0% { transform: translateY(100vh) rotate(0deg); opacity: 0; }
          10% { opacity: 0.1; }
          90% { opacity: 0.1; }
          100% { transform: translateY(-100vh) rotate(360deg); opacity: 0; }
        }

        .login-wrapper {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          padding: 4rem 2rem;
        }

        .login-container {
          max-width: 500px;
          width: 100%;
          background: rgba(15, 15, 45, 0.7);
          backdrop-filter: blur(20px);
          border-radius: 2rem;
          border: 1px solid rgba(99, 102, 241, 0.2);
          padding: 2.5rem;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
        }

        .login-logo {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          margin-bottom: 2rem;
        }

        .logo-icon {
          width: 48px;
          height: 48px;
          background: linear-gradient(135deg, #6366f1, #a855f7);
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          box-shadow: 0 4px 15px rgba(99, 102, 241, 0.3);
        }

        .logo-text {
          display: flex;
          align-items: baseline;
          gap: 0.15rem;
        }

        .logo-main {
          font-size: 1.6rem;
          font-weight: 800;
          background: linear-gradient(135deg, #ffffff, #a5b4fc);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .logo-sub {
          font-size: 1.2rem;
          font-weight: 700;
          color: #a855f7;
        }

        .welcome-section {
          text-align: center;
          margin-bottom: 2rem;
        }

        .welcome-section h2 {
          font-size: 1.75rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
          background: linear-gradient(135deg, #fff, #a5b4fc);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .welcome-section p {
          color: #94a3b8;
          font-size: 0.9rem;
        }

        .error-message {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
          border-radius: 0.75rem;
          padding: 0.75rem;
          margin-bottom: 1.5rem;
          color: #ef4444;
          font-size: 0.85rem;
        }

        .role-section {
          margin-bottom: 1.5rem;
        }

        .role-label {
          font-size: 0.8rem;
          font-weight: 600;
          color: #64748b;
          margin-bottom: 0.75rem;
          letter-spacing: 0.5px;
        }

        .role-cards {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .role-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          width: 100%;
          text-align: left;
        }

        .role-card.active {
          background: var(--role-bg);
          border-color: var(--role-color);
          box-shadow: 0 0 20px rgba(99, 102, 241, 0.2);
        }

        .role-icon {
          width: 44px;
          height: 44px;
          background: var(--role-bg);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
        }

        .role-card.active .role-icon {
          transform: scale(1.05);
        }

        .role-info {
          flex: 1;
        }

        .role-name {
          display: block;
          font-weight: 600;
          font-size: 1rem;
          margin-bottom: 0.2rem;
        }

        .role-desc {
          display: block;
          font-size: 0.7rem;
          color: #94a3b8;
        }

        .role-check {
          color: var(--role-color);
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .input-group {
          position: relative;
        }

        .input-icon {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          color: #64748b;
        }

        .input-group input {
          width: 100%;
          padding: 0.9rem 1rem 0.9rem 2.5rem;
          background: rgba(0, 0, 0, 0.4);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 0.75rem;
          color: white;
          font-size: 0.9rem;
          transition: all 0.3s ease;
        }

        .input-group input:focus {
          outline: none;
          border-color: var(--role-color, #6366f1);
          box-shadow: 0 0 15px rgba(99, 102, 241, 0.2);
        }

        .password-toggle {
          position: absolute;
          right: 1rem;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: #64748b;
          cursor: pointer;
        }

        .login-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 1rem;
          background: linear-gradient(135deg, #6366f1, #4f46e5);
          border: none;
          border-radius: 0.75rem;
          color: white;
          font-weight: 600;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          margin-top: 0.5rem;
        }

        .login-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 25px -5px rgba(99, 102, 241, 0.4);
        }

        .login-btn.loading {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .loading-spinner {
          width: 20px;
          height: 20px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .demo-section {
          margin-top: 1.5rem;
          padding-top: 1.5rem;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
        }

        .demo-header {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.7rem;
          color: #64748b;
          margin-bottom: 0.75rem;
        }

        .demo-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 0.75rem;
          margin-bottom: 0.75rem;
        }

        .demo-card {
          flex: 1;
          min-width: 120px;
          background: rgba(0, 0, 0, 0.3);
          padding: 0.5rem;
          border-radius: 0.5rem;
          text-align: center;
          transition: all 0.3s ease;
          cursor: pointer;
        }

        .demo-card:hover {
          background: rgba(99, 102, 241, 0.2);
          transform: translateY(-2px);
        }

        .demo-role {
          display: block;
          font-size: 0.7rem;
          font-weight: 600;
          margin-bottom: 0.2rem;
        }

        .demo-email {
          display: block;
          font-size: 0.6rem;
          color: #94a3b8;
          font-family: monospace;
        }

        .demo-note {
          font-size: 0.6rem;
          color: #64748b;
          text-align: center;
        }

        .demo-note strong {
          color: #10b981;
        }

        @media (max-width: 480px) {
          .login-container {
            padding: 1.5rem;
          }
          
          .role-card {
            padding: 0.8rem;
          }
          
          .role-icon {
            width: 36px;
            height: 36px;
          }
          
          .demo-grid {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
};

export default Login;