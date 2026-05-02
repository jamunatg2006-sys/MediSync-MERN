import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Activity, User, Mail, Lock, Eye, EyeOff, 
  ArrowRight, CheckCircle, AlertCircle, UserPlus,
  Stethoscope, Shield, Heart, Sparkles
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const Register = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'patient'
  });

  const roles = [
    { id: 'patient', name: 'Patient', icon: <Heart size={18} />, color: '#10b981' },
    { id: 'doctor', name: 'Doctor', icon: <Stethoscope size={18} />, color: '#6366f1' },
    { id: 'admin', name: 'Admin', icon: <Shield size={18} />, color: '#f59e0b' }
  ];

  const handleChange = (e) => {
    setError('');
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleRoleChange = (role) => {
    setFormData({
      ...formData,
      role
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setIsLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      setIsLoading(false);
      return;
    }

    try {
      const response = await axios.post('http://localhost:5000/api/auth/register', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role
      });

      if (response.data.success) {
        setSuccess('Account created successfully! Redirecting...');
        // Auto login after registration
        setTimeout(() => {
          login(formData.email, formData.password);
          navigate('/');
        }, 2000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const currentRole = roles.find(r => r.id === formData.role);

  return (
    <div className="register-page">
      {/* Animated Background */}
      <div className="register-bg">
        <div className="gradient-orb-blue"></div>
        <div className="gradient-orb-purple"></div>
        <div className="gradient-orb-teal"></div>
        <div className="grid-overlay"></div>
      </div>

      <div className="register-wrapper">
        <div className="register-container">
          {/* Logo */}
          <motion.div 
            className="register-logo"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="logo-icon">
              <Activity size={32} />
            </div>
            <div className="logo-text">
              <span className="logo-main">MediSync</span>
              <span className="logo-sub">AI</span>
            </div>
          </motion.div>

          {/* Header */}
          <motion.div 
            className="register-header"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <h2>Create Account</h2>
            <p>Join the clinical intelligence revolution</p>
          </motion.div>

          {/* Messages */}
          <AnimatePresence>
            {error && (
              <motion.div className="error-message" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <AlertCircle size={16} />
                <span>{error}</span>
              </motion.div>
            )}
            {success && (
              <motion.div className="success-message" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <CheckCircle size={16} />
                <span>{success}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Role Selection */}
          <div className="role-selection-register">
            <p className="role-label">I want to sign up as</p>
            <div className="role-buttons">
              {roles.map((role) => (
                <button
                  key={role.id}
                  className={`role-btn ${formData.role === role.id ? 'active' : ''}`}
                  style={{ '--role-color': role.color }}
                  onClick={() => handleRoleChange(role.id)}
                >
                  {role.icon}
                  <span>{role.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Registration Form */}
          <motion.form 
            className="register-form"
            onSubmit={handleSubmit}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <div className="input-group">
              <User className="input-icon" size={18} />
              <input
                type="text"
                name="name"
                placeholder="Full Name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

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
                placeholder="Password (min. 6 characters)"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <div className="input-group">
              <Lock className="input-icon" size={18} />
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
              <button type="button" className="password-toggle" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <button type="submit" className={`register-btn ${isLoading ? 'loading' : ''}`} disabled={isLoading}>
              {isLoading ? (
                <div className="loading-spinner"></div>
              ) : (
                <>
                  <UserPlus size={18} />
                  <span>Create Account</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </motion.form>

          {/* Login Link */}
          <div className="login-link">
            <p>Already have an account? <Link to="/login">Sign In</Link></p>
          </div>
        </div>
      </div>

      <style>{`
        .register-page {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(135deg, #0a0a2a 0%, #0f0f2e 25%, #1a1a3a 50%, #0f0f2e 75%, #0a0a2a 100%);
          overflow-y: auto;
        }

        .register-page::-webkit-scrollbar { width: 6px; }
        .register-page::-webkit-scrollbar-track { background: rgba(0,0,0,0.3); border-radius: 10px; }
        .register-page::-webkit-scrollbar-thumb { background: linear-gradient(135deg, #6366f1, #a855f7); border-radius: 10px; }

        .register-bg {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          z-index: 0;
          overflow: hidden;
        }

        .gradient-orb-blue, .gradient-orb-purple, .gradient-orb-teal, .grid-overlay {
          position: absolute;
          animation: floatOrb 12s ease-in-out infinite;
        }

        .gradient-orb-blue {
          top: -20%;
          left: -10%;
          width: 500px;
          height: 500px;
          background: radial-gradient(circle, rgba(59,130,246,0.3) 0%, transparent 70%);
          border-radius: 50%;
          filter: blur(60px);
        }

        .gradient-orb-purple {
          bottom: -20%;
          right: -10%;
          width: 500px;
          height: 500px;
          background: radial-gradient(circle, rgba(139,92,246,0.25) 0%, transparent 70%);
          border-radius: 50%;
          filter: blur(60px);
          animation: floatOrb 15s ease-in-out infinite reverse;
        }

        .gradient-orb-teal {
          top: 40%;
          left: 30%;
          width: 400px;
          height: 400px;
          background: radial-gradient(circle, rgba(20,184,166,0.15) 0%, transparent 70%);
          border-radius: 50%;
          filter: blur(80px);
          animation: pulseGlow 8s ease-in-out infinite;
        }

        .grid-overlay {
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-image: linear-gradient(rgba(99,102,241,0.03) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(99,102,241,0.03) 1px, transparent 1px);
          background-size: 50px 50px;
          animation: gridMove 20s linear infinite;
        }

        @keyframes floatOrb {
          0%,100% { transform: translate(0,0) scale(1); }
          33% { transform: translate(40px,-40px) scale(1.1); }
          66% { transform: translate(-30px,30px) scale(0.9); }
        }
        @keyframes pulseGlow {
          0%,100% { opacity: 0.5; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.2); }
        }
        @keyframes gridMove {
          0% { transform: translate(0,0); }
          100% { transform: translate(50px,50px); }
        }

        .register-wrapper {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          padding: 4rem 2rem;
        }

        .register-container {
          max-width: 480px;
          width: 100%;
          background: rgba(15,15,45,0.7);
          backdrop-filter: blur(20px);
          border-radius: 2rem;
          border: 1px solid rgba(99,102,241,0.2);
          padding: 2.5rem;
          box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5);
        }

        .register-logo {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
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
        }

        .logo-text { display: flex; align-items: baseline; gap: 0.15rem; }
        .logo-main { font-size: 1.6rem; font-weight: 800; background: linear-gradient(135deg, #fff, #a5b4fc); -webkit-background-clip: text; background-clip: text; color: transparent; }
        .logo-sub { font-size: 1.2rem; font-weight: 700; color: #a855f7; }

        .register-header { text-align: center; margin-bottom: 1.5rem; }
        .register-header h2 { font-size: 1.75rem; font-weight: 700; margin-bottom: 0.5rem; background: linear-gradient(135deg, #fff, #a5b4fc); -webkit-background-clip: text; background-clip: text; color: transparent; }
        .register-header p { color: #94a3b8; font-size: 0.9rem; }

        .error-message, .success-message {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem;
          border-radius: 0.75rem;
          margin-bottom: 1rem;
          font-size: 0.85rem;
        }
        .error-message { background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.3); color: #ef4444; }
        .success-message { background: rgba(16,185,129,0.1); border: 1px solid rgba(16,185,129,0.3); color: #10b981; }

        .role-selection-register { margin-bottom: 1.5rem; }
        .role-label { font-size: 0.8rem; font-weight: 600; color: #64748b; margin-bottom: 0.75rem; }
        .role-buttons { display: flex; gap: 0.75rem; }
        .role-btn {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.6rem;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 0.75rem;
          color: #cbd5e1;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        .role-btn.active { background: var(--role-color); border-color: var(--role-color); color: white; }
        .role-btn:hover:not(.active) { background: rgba(99,102,241,0.2); }

        .register-form { display: flex; flex-direction: column; gap: 1rem; margin-bottom: 1.5rem; }
        .input-group { position: relative; }
        .input-icon { position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); color: #64748b; }
        .input-group input {
          width: 100%;
          padding: 0.9rem 1rem 0.9rem 2.5rem;
          background: rgba(0,0,0,0.4);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 0.75rem;
          color: white;
          font-size: 0.9rem;
          transition: all 0.3s ease;
        }
        .input-group input:focus { outline: none; border-color: #6366f1; box-shadow: 0 0 15px rgba(99,102,241,0.2); }
        .password-toggle { position: absolute; right: 1rem; top: 50%; transform: translateY(-50%); background: none; border: none; color: #64748b; cursor: pointer; }

        .register-btn {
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
        .register-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 10px 25px -5px rgba(99,102,241,0.4); }
        .register-btn.loading { opacity: 0.7; cursor: not-allowed; }
        .loading-spinner { width: 20px; height: 20px; border: 2px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin 0.8s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }

        .login-link { text-align: center; margin-top: 1rem; }
        .login-link p { font-size: 0.85rem; color: #64748b; }
        .login-link a { color: #6366f1; text-decoration: none; font-weight: 600; }
        .login-link a:hover { text-decoration: underline; }

        @media (max-width: 480px) {
          .register-container { padding: 1.5rem; }
          .role-buttons { flex-direction: column; }
        }
      `}</style>
    </div>
  );
};

export default Register;