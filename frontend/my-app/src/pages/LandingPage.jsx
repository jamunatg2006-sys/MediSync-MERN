import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Activity, AlertTriangle, CheckCircle, Clock, TrendingUp, 
  Users, Trophy, Zap, MapPin, Bell, ArrowRight, Target, 
  Award, Globe, Smartphone, Database, Cloud, Lock, Brain,
  Heart, Shield, TestTube, DollarSign, Star, Stethoscope,
  Sparkles, Hospital, FileText, UserPlus, LogIn, LayoutDashboard,
  Radio, Eye, BarChart, Calendar, Video, PhoneCall
} from 'lucide-react';
import '../styles/LandingPage.css';

const LandingPage = () => {
  const [typedText, setTypedText] = useState('');
  const [index, setIndex] = useState(0);
  const [showUnified, setShowUnified] = useState(false);
  const [showTransformation, setShowTransformation] = useState(false);
  const [showRedVisual, setShowRedVisual] = useState(true);
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [activeDemoTab, setActiveDemoTab] = useState('overview');
  const [stats, setStats] = useState({
    patients: 0,
    accuracy: 0,
    hospitals: 0,
    savings: 0,
  });

  const [liveFeed, setLiveFeed] = useState([
    { id: 1, type: "alert", text: "Unified health record accessed", time: "Just now", location: "City Hospital", priority: "Success" },
    { id: 2, type: "alert", text: "Duplicate test prevented - ECG", time: "2 min ago", location: "MediClinic", priority: "Medium" },
    { id: 3, type: "resolved", text: "AI diagnosis suggested: Hypertension risk", time: "5 min ago", location: "Health Center", priority: "Resolved" },
    { id: 4, type: "alert", text: "Drug interaction alert: Metformin + Lisinopril", time: "12 min ago", location: "Pharmacy", priority: "High" },
    { id: 5, type: "resolved", text: "Emergency QR accessed - Patient history shared", time: "18 min ago", location: "ER Unit", priority: "Resolved" },
  ]);

  const fullText = "Scattered records. Delayed care. Repeated tests.";
  const unifiedText = "MediSync AI — Unified. Intelligent. Life-Saving.";
  
  const handleTransform = () => {
    setShowTransformation(true);
    setShowRedVisual(false);
    setTypedText('');
    setIndex(0);
    setTimeout(() => {
      setShowUnified(true);
    }, 500);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      const newAlerts = [
        { type: "alert", text: "Patient health twin updated", location: "General Hospital", priority: "Medium" },
        { type: "resolved", text: "Risk assessment completed", location: "City Clinic", priority: "Resolved" },
      ];
      const randomAlert = newAlerts[Math.floor(Math.random() * newAlerts.length)];
      const newItem = {
        id: Date.now(),
        type: randomAlert.type,
        text: randomAlert.text,
        time: "Just now",
        location: randomAlert.location,
        priority: randomAlert.priority
      };
      setLiveFeed(prev => [newItem, ...prev].slice(0, 8));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const textToShow = showUnified ? unifiedText : fullText;
    if (index < textToShow.length) {
      const timeout = setTimeout(() => {
        setTypedText(prev => prev + textToShow[index]);
        setIndex(prev => prev + 1);
      }, 40);
      return () => clearTimeout(timeout);
    }
  }, [index, showUnified, fullText, unifiedText]);

  useEffect(() => {
    const animateValue = (start, end, duration, setter) => {
      let startTimestamp = null;
      const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        setter(Math.floor(progress * (end - start) + start));
        if (progress < 1) {
          window.requestAnimationFrame(step);
        }
      };
      window.requestAnimationFrame(step);
    };

    animateValue(0, 15247, 2000, (val) => setStats(prev => ({ ...prev, patients: val })));
    animateValue(0, 98, 2000, (val) => setStats(prev => ({ ...prev, accuracy: val })));
    animateValue(0, 156, 2000, (val) => setStats(prev => ({ ...prev, hospitals: val })));
    animateValue(0, 52, 2000, (val) => setStats(prev => ({ ...prev, savings: val })));
  }, []);

  // Interactive AI Health Predictor functionality
  useEffect(() => {
    const handleAnalyze = () => {
      const input = document.getElementById('symptomInput');
      const symptoms = input?.value.toLowerCase() || '';
      
      const spinner = document.querySelector('.demo-ai-result .result-spinner');
      const content = document.querySelector('.demo-ai-result .result-content');
      
      if (spinner) spinner.style.display = 'flex';
      if (content) content.style.opacity = '0.5';
      
      setTimeout(() => {
        let riskLevel = 'LOW';
        let riskColor = '#10b981';
        let healthScore = 85;
        let explanation = [];
        
        if (symptoms.includes('chest pain') || symptoms.includes('chest discomfort')) {
          riskLevel = 'HIGH';
          riskColor = '#ef4444';
          healthScore = 45;
          explanation = [
            '⚠️ Chest pain detected - cardiac risk elevated',
            '📋 Immediate ECG recommended',
            '💊 Schedule cardiology consultation'
          ];
        } else if (symptoms.includes('fever') && symptoms.includes('cough')) {
          riskLevel = 'MEDIUM';
          riskColor = '#eab308';
          healthScore = 65;
          explanation = [
            '📊 Fever with cough detected',
            '🫁 Possible respiratory infection',
            '💊 Rest and monitor symptoms'
          ];
        } else if (symptoms.includes('headache')) {
          riskLevel = 'LOW';
          riskColor = '#10b981';
          healthScore = 82;
          explanation = [
            '✅ Headache detected - low risk',
            '💧 Possible dehydration or stress',
            '😴 Rest recommended'
          ];
        } else {
          riskLevel = 'LOW';
          riskColor = '#10b981';
          healthScore = 90;
          explanation = [
            '✅ No significant symptoms detected',
            '📋 Regular health maintenance',
            '💪 Preventive care recommended'
          ];
        }
        
        const riskElement = document.getElementById('demoRiskValue');
        const explanationDiv = document.getElementById('demoExplanation');
        const scoreFill = document.getElementById('demoScoreFill');
        const scoreNumber = document.getElementById('demoScoreNumber');
        
        if (riskElement) {
          riskElement.textContent = riskLevel + ' RISK';
          riskElement.style.color = riskColor;
        }
        
        if (explanationDiv) {
          explanationDiv.innerHTML = explanation.map(e => `<div class="explanation-item">${e}</div>`).join('');
        }
        
        if (scoreFill) {
          scoreFill.style.width = `${healthScore}%`;
          scoreFill.style.background = `linear-gradient(90deg, ${riskColor}, ${riskColor === '#ef4444' ? '#dc2626' : riskColor === '#eab308' ? '#ca8a04' : '#10b981'})`;
        }
        
        if (scoreNumber) {
          scoreNumber.textContent = `${healthScore}/100`;
        }
        
        if (spinner) spinner.style.display = 'none';
        if (content) content.style.opacity = '1';
      }, 800);
    };
    
    const analyzeBtn = document.getElementById('demoAnalyzeBtn');
    if (analyzeBtn) {
      analyzeBtn.onclick = handleAnalyze;
    }
  }, []);

  const features = [
    { icon: <Brain size={28} />, title: "Digital Health Twin", desc: "Dynamic patient profile with real-time health scoring, risk prediction, and longitudinal trends", color: "#6366f1", metric: "98% prediction accuracy" },
    { icon: <Shield size={28} />, title: "Explainable AI", desc: "Transparent clinical insights with clear reasoning from symptoms, history, and patterns", color: "#10b981", metric: "100% traceable decisions" },
    { icon: <TestTube size={28} />, title: "Duplicate Test Detection", desc: "Intelligent system that flags unnecessary repeat tests, saving time and reducing costs", color: "#f59e0b", metric: "₹52L+ healthcare savings" },
    { icon: <Heart size={28} />, title: "Emergency Mode", desc: "Instant QR-based access to critical patient data - blood group, allergies, medications", color: "#ec4899", metric: "<30 second emergency access" },
    { icon: <Stethoscope size={28} />, title: "Clinical Decision Support", desc: "AI-powered diagnosis suggestions with risk assessment and treatment recommendations", color: "#8b5cf6", metric: "65% faster diagnosis" },
    { icon: <DollarSign size={28} />, title: "Insurance Integration", desc: "Auto-generated claim summaries with ABDM compliance and cost estimation", color: "#06b6d4", metric: "Instant claim processing" },
  ];

  return (
    <div className={`landing-page ${!showRedVisual ? 'transformed' : ''}`}>
      
      {/* Professional Medical Background */}
      <div className="medical-bg">
        {[...Array(25)].map((_, i) => (
          <div key={i} className="floating-icon" style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 15}s`,
            animationDuration: `${15 + Math.random() * 15}s`
          }}>
            {i % 4 === 0 ? <Heart size={18} /> : i % 4 === 1 ? <Activity size={18} /> : i % 4 === 2 ? <Stethoscope size={18} /> : <Brain size={18} />}
          </div>
        ))}
        
        <div className="pulse-circle" style={{ top: '15%', left: '8%' }}></div>
        <div className="pulse-circle" style={{ top: '75%', left: '88%' }}></div>
        <div className="pulse-circle" style={{ top: '45%', left: '45%' }}></div>
        <div className="pulse-circle" style={{ top: '25%', left: '78%' }}></div>
        <div className="pulse-circle" style={{ top: '85%', left: '20%' }}></div>
        
        <div className="radar-effect"></div>
        <div className="scan-line"></div>
        
        {[...Array(100)].map((_, i) => (
          <div key={i} className="particle" style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 20}s`,
            animationDuration: `${12 + Math.random() * 12}s`,
            width: `${2 + Math.random() * 4}px`,
            height: `${2 + Math.random() * 4}px`,
            background: i % 3 === 0 ? 'rgba(99,102,241,0.4)' : i % 3 === 1 ? 'rgba(16,185,129,0.3)' : 'rgba(236,72,153,0.3)'
          }}></div>
        ))}
        
        <div className="gradient-orb medical-blue"></div>
        <div className="gradient-orb medical-purple"></div>
        <div className="gradient-orb medical-teal"></div>
        
        {showRedVisual && (
          <div className="red-alert-overlay">
            <div className="red-alert-pulse"></div>
            <div className="red-alert-pulse2"></div>
            <div className="red-alert-pulse3"></div>
            <div className="alert-text-overlay">⚠️ CRITICAL: UNIFIED SYSTEM REQUIRED</div>
          </div>
        )}
      </div>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <motion.div 
            className="crisis-badge"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {showRedVisual ? <AlertTriangle size={14} /> : <CheckCircle size={14} />}
            <span>{showRedVisual ? 'MEDISYNC ALERT: DATA FRAGMENTED' : 'MEDISYNC ACTIVE: UNIFIED SYSTEM'}</span>
          </motion.div>
          
          <motion.h1 
            className="hero-title"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            {showRedVisual ? (
              <>Patient Data is <span className="highlight-red">Fragmented</span></>
            ) : (
              <>Welcome to <span className="highlight-green">Unified Intelligence</span></>
            )}
          </motion.h1>
          
          <motion.div 
            className="typing-container"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <p className="hero-subtitle">
              {showRedVisual && <AlertTriangle size={16} className="alert-icon" />}
              {typedText}<span className="cursor">|</span>
            </p>
          </motion.div>

          {showRedVisual && (
            <motion.button 
              className="transform-btn-red"
              onClick={handleTransform}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Sparkles size={18} />
              <span>Activate Unified Patient History</span>
              <ArrowRight size={18} />
            </motion.button>
          )}

          {showTransformation && (
            <motion.div 
              className="transformation-success"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
            >
              <div className="success-ring">
                <CheckCircle size={40} />
              </div>
              <p className="success-text">✓ MediSync AI Activated</p>
              <p className="success-subtext">Unified. Intelligent. Life-Saving.</p>
            </motion.div>
          )}
          
          <motion.div 
            className="hero-buttons"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <button className="btn-primary" onClick={() => window.location.href = '/register'}>
              <UserPlus size={18} />
              <span>Start Free Trial</span>
            </button>
            <button className="btn-secondary" onClick={() => window.location.href = '/login'}>
              <LogIn size={18} />
              <span>Doctor Login</span>
            </button>
            <button className="btn-outline" onClick={() => setShowDemoModal(true)}>
              <Sparkles size={18} />
              <span>Live Demo</span>
            </button>
          </motion.div>

          <motion.div 
            className="metrics-row"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <div className="metric-chip">
              <TrendingUp size={16} />
              <span className="metric-value">+94%</span>
              <span className="metric-label">Care Efficiency</span>
              <span className="metric-trend-up">↑</span>
            </div>
            <div className="metric-chip">
              <Clock size={16} />
              <span className="metric-value">-72%</span>
              <span className="metric-label">Diagnosis Time</span>
              <span className="metric-trend-down">↓</span>
            </div>
            <div className="metric-chip">
              <Users size={16} />
              <span className="metric-value">15K+</span>
              <span className="metric-label">Patients Unified</span>
              <span className="metric-trend-up">↑</span>
            </div>
            <div className="metric-chip">
              <Award size={16} />
              <span className="metric-value">98.5%</span>
              <span className="metric-label">Accuracy Rate</span>
              <span className="metric-trend-up">↑</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="section-header">
          <h2 className="section-title">Clinical <span className="highlight">Impact</span></h2>
          <p className="section-subtitle">Transforming healthcare through unified intelligence</p>
        </div>
        <div className="stats-grid">
          {[
            { icon: <Users size={28} />, value: stats.patients.toLocaleString(), label: "Patient Records Unified", trend: "+124% growth", color: "#6366f1" },
            { icon: <Target size={28} />, value: `${stats.accuracy}%`, label: "Diagnostic Precision", trend: "Industry benchmark", color: "#10b981" },
            { icon: <Hospital size={28} />, value: stats.hospitals, label: "Healthcare Networks", trend: "Rapid expansion", color: "#8b5cf6" },
            { icon: <DollarSign size={28} />, value: `₹${stats.savings}L+`, label: "Cost Savings", trend: "Through duplicate test reduction", color: "#f59e0b" },
          ].map((stat, idx) => (
            <motion.div 
              key={idx}
              className="stat-card"
              style={{ '--stat-color': stat.color }}
              whileHover={{ scale: 1.03, y: -5 }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <div className="stat-icon">{stat.icon}</div>
              <div className="stat-number">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
              <div className="stat-trend">{stat.trend}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Live Clinical Feed */}
      <section className="live-feed-section">
        <div className="section-header">
          <div className="pulse-indicator"></div>
          <h2 className="section-title">Live <span className="highlight">Clinical Intelligence</span></h2>
          <span className="live-tag">REAL-TIME</span>
        </div>
        
        <div className="feed-container">
          <div className="feed-header">
            <span>Facility</span>
            <span>Clinical Event</span>
            <span>Priority</span>
            <span>Timestamp</span>
          </div>
          {liveFeed.map((item, idx) => (
            <motion.div 
              key={item.id}
              className={`feed-row ${item.type}`}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <div className="feed-location">
                <MapPin size={12} />
                <span>{item.location}</span>
              </div>
              <div className="feed-message">{item.text}</div>
              <div className={`feed-priority priority-${item.priority?.toLowerCase() || 'medium'}`}>
                {item.priority || 'Standard'}
              </div>
              <div className="feed-timestamp">{item.time}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Core Features */}
      <section className="features-section">
        <div className="section-header">
          <h2 className="section-title">Intelligent <span className="highlight">Capabilities</span></h2>
          <p className="section-subtitle">Enterprise-grade clinical decision support system</p>
        </div>
        <div className="features-grid">
          {features.map((feature, idx) => (
            <motion.div 
              key={idx}
              className="feature-card"
              style={{ '--feature-color': feature.color }}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ y: -8 }}
            >
              <div className="feature-icon" style={{ color: feature.color }}>
                {feature.icon}
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.desc}</p>
              <div className="feature-metric">{feature.metric}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Transformation Showcase */}
      <section className="transformation-showcase">
        <div className="section-header">
          <h2 className="section-title">Traditional vs <span className="highlight">MediSync</span></h2>
          <p className="section-subtitle">The unified patient history revolution</p>
        </div>
        <div className="comparison-container">
          <div className="comparison-card before">
            <div className="comparison-icon"><AlertTriangle size={40} /></div>
            <h3>⚠️ Fragmented Healthcare</h3>
            <div className="metric-list">
              <div className="metric-item-enhanced"><div className="metric-left"><span>📋</span><span className="metric-label-catchy">Patient Records</span></div><span className="metric-value-catchy negative">SCATTERED</span></div>
              <div className="metric-item-enhanced"><div className="metric-left"><span>🔄</span><span className="metric-label-catchy">Duplicate Tests</span></div><span className="metric-value-catchy negative">37% REPEATED</span></div>
              <div className="metric-item-enhanced"><div className="metric-left"><span>⏰</span><span className="metric-label-catchy">Diagnosis Delay</span></div><span className="metric-value-catchy negative">48 HOURS</span></div>
              <div className="metric-item-enhanced"><div className="metric-left"><span>💊</span><span className="metric-label-catchy">Drug Interactions</span></div><span className="metric-value-catchy negative">MISSED</span></div>
            </div>
          </div>
          
          <div className="comparison-arrow"><ArrowRight size={32} /></div>
          
          <div className="comparison-card after">
            <div className="comparison-icon"><CheckCircle size={40} /></div>
            <h3>✨ MediSync Unified</h3>
            <div className="metric-list">
              <div className="metric-item-enhanced"><div className="metric-left"><span>🧬</span><span className="metric-label-catchy">Health Twin</span></div><span className="metric-value-catchy positive">UNIFIED</span></div>
              <div className="metric-item-enhanced"><div className="metric-left"><span>🎯</span><span className="metric-label-catchy">Smart Detection</span></div><span className="metric-value-catchy positive">98% REDUCTION</span></div>
              <div className="metric-item-enhanced"><div className="metric-left"><span>⚡</span><span className="metric-label-catchy">Rapid Diagnosis</span></div><span className="metric-value-catchy positive">2-4 HOURS</span></div>
              <div className="metric-item-enhanced"><div className="metric-left"><span>🛡️</span><span className="metric-label-catchy">AI Safety Check</span></div><span className="metric-value-catchy positive">100% COVERAGE</span></div>
            </div>
          </div>
        </div>
        
        <div className="impact-stats-enhanced">
          <div className="impact-badge-enhanced"><Zap size={18} /><span>72% Faster Care Delivery</span></div>
          <div className="impact-badge-enhanced"><Trophy size={18} /><span>98.5% Diagnostic Accuracy</span></div>
          <div className="impact-badge-enhanced"><Heart size={18} /><span>15K+ Lives Transformed</span></div>
          <div className="impact-badge-enhanced"><Star size={18} /><span>Trusted by 50+ Hospitals</span></div>
          <div className="impact-badge-enhanced"><Calendar size={18} /><span>24/7 Clinical Support</span></div>
        </div>
      </section>

      {/* Enterprise Security */}
      <section className="enterprise-section">
        <div className="enterprise-grid">
          <motion.div className="enterprise-card" initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }}>
            <Database size={32} className="enterprise-icon" /><h3>HIPAA Compliant</h3><p>Enterprise-grade security with end-to-end encryption</p>
          </motion.div>
          <motion.div className="enterprise-card" initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
            <Cloud size={32} className="enterprise-icon" /><h3>Cloud Native</h3><p>Scalable architecture with 99.9% uptime guarantee</p>
          </motion.div>
          <motion.div className="enterprise-card" initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
            <Globe size={32} className="enterprise-icon" /><h3>ABDM Integrated</h3><p>Ayushman Bharat Digital Mission compliant</p>
          </motion.div>
          <motion.div className="enterprise-card" initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}>
            <Lock size={32} className="enterprise-icon" /><h3>Privacy First</h3><p>Role-based access with complete audit trails</p>
          </motion.div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="cta-section">
        <motion.div className="cta-container" initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }}>
          <div className="cta-glow"></div>
          <Target size={48} className="cta-icon" />
          <h2 className="cta-title">Join the Unified Healthcare Revolution</h2>
          <p className="cta-subtitle">15,000+ healthcare professionals already using MediSync AI</p>
          <div className="cta-button-group">
            <button className="cta-button primary" onClick={() => window.location.href = '/register'}><UserPlus size={18} /><span>Start Free Trial</span></button>
            <button className="cta-button secondary" onClick={() => window.location.href = '/login'}><PhoneCall size={18} /><span>Schedule Demo</span></button>
          </div>
          <div className="cta-features">
            <span><CheckCircle size={14} /> No credit card required</span>
            <span><CheckCircle size={14} /> Free tier available</span>
            <span><CheckCircle size={14} /> Priority support</span>
            <span><CheckCircle size={14} /> Enterprise ready</span>
          </div>
        </motion.div>
      </section>

      {/* Live Demo Modal */}
      {showDemoModal && (
        <div className="demo-modal-overlay" onClick={() => setShowDemoModal(false)}>
          <div className="demo-modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="demo-modal-close" onClick={() => setShowDemoModal(false)}>×</button>
            
            <div className="demo-header">
              <div className="demo-icon-pulse"><Activity size={40} /></div>
              <h2>Experience <span className="gradient-text">MediSync AI</span></h2>
              <p>Try our AI symptom checker</p>
            </div>

            <div className="demo-tabs">
              <button className={`demo-tab ${activeDemoTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveDemoTab('overview')}><Activity size={16} /><span>Overview</span></button>
              <button className={`demo-tab ${activeDemoTab === 'ai' ? 'active' : ''}`} onClick={() => setActiveDemoTab('ai')}><Brain size={16} /><span>AI Insights</span></button>
              <button className={`demo-tab ${activeDemoTab === 'patients' ? 'active' : ''}`} onClick={() => setActiveDemoTab('patients')}><Users size={16} /><span>Patients</span></button>
              <button className={`demo-tab ${activeDemoTab === 'analytics' ? 'active' : ''}`} onClick={() => setActiveDemoTab('analytics')}><TrendingUp size={16} /><span>Analytics</span></button>
            </div>

            <div className="demo-tab-content">
              {activeDemoTab === 'overview' && (
                <div className="demo-overview">
                  <div className="demo-stats-grid">
                    <div className="demo-stat-card"><div className="demo-stat-icon">🧬</div><div className="demo-stat-value">15,247</div><div className="demo-stat-label">Active Patients</div></div>
                    <div className="demo-stat-card"><div className="demo-stat-icon">🤖</div><div className="demo-stat-value">98.5%</div><div className="demo-stat-label">AI Accuracy</div></div>
                    <div className="demo-stat-card"><div className="demo-stat-icon">⚡</div><div className="demo-stat-value">-65%</div><div className="demo-stat-label">Diagnosis Time</div></div>
                    <div className="demo-stat-card"><div className="demo-stat-icon">💰</div><div className="demo-stat-value">₹52L+</div><div className="demo-stat-label">Cost Saved</div></div>
                  </div>
                  <div className="demo-live-feed">
                    <div className="demo-feed-header"><div className="pulse-dot"></div><span>Live Activity Stream</span></div>
                    <div className="demo-feed-items">
                      <div className="demo-feed-item"><span className="feed-icon">🩺</span><span>New consultation added - John Doe</span><span className="feed-time">Just now</span></div>
                      <div className="demo-feed-item"><span className="feed-icon">🧪</span><span>Duplicate test prevented - ECG</span><span className="feed-time">2 min ago</span></div>
                      <div className="demo-feed-item"><span className="feed-icon">⚠️</span><span>High risk alert - Cardiac evaluation</span><span className="feed-time">5 min ago</span></div>
                    </div>
                  </div>
                </div>
              )}

              {activeDemoTab === 'ai' && (
                <div className="demo-ai">
                  <div className="demo-ai-card">
                    <div className="demo-ai-header"><Brain size={24} /><h3>AI Clinical Intelligence</h3></div>
                    <div className="demo-ai-analysis">
                      <div className="demo-symptom-input">
                        <input type="text" id="symptomInput" placeholder="Try: chest pain, fever..." defaultValue="chest pain" />
                        <button className="demo-analyze-btn" id="demoAnalyzeBtn"><Sparkles size={16} /> Analyze</button>
                      </div>
                      <div className="demo-ai-result">
                        <div className="result-spinner" style={{ display: 'none' }}><div className="spinner"></div><span>Analyzing...</span></div>
                        <div className="result-content">
                          <div className="result-risk"><span>Risk Assessment</span><span id="demoRiskValue" className="risk-high">HIGH RISK</span></div>
                          <div className="result-explanation" id="demoExplanation">
                            <div className="explanation-item">⚠️ Chest pain detected - cardiac risk elevated</div>
                            <div className="explanation-item">📋 Immediate ECG recommended</div>
                          </div>
                          <div className="result-health-score">
                            <span>Health Score</span>
                            <div className="score-bar"><div className="score-fill" id="demoScoreFill" style={{ width: '45%' }}></div></div>
                            <span className="score-value" id="demoScoreNumber">45/100</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeDemoTab === 'patients' && (
                <div className="demo-patients">
                  <div className="demo-patient-list">
                    <div className="demo-patient-card"><div className="patient-avatar" style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}>JD</div><div className="patient-info"><h4>John Doe</h4><p>Age: 58 • Last visit: 2 days ago</p><div className="patient-risk high">HIGH RISK</div></div><div className="patient-health-score"><span className="score">45%</span></div></div>
                    <div className="demo-patient-card"><div className="patient-avatar" style={{ background: 'linear-gradient(135deg, #eab308, #ca8a04)' }}>JS</div><div className="patient-info"><h4>Jane Smith</h4><p>Age: 42 • Last visit: 5 days ago</p><div className="patient-risk medium">MEDIUM RISK</div></div><div className="patient-health-score"><span className="score">65%</span></div></div>
                    <div className="demo-patient-card"><div className="patient-avatar" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>RJ</div><div className="patient-info"><h4>Robert Johnson</h4><p>Age: 35 • Last visit: 12 days ago</p><div className="patient-risk low">LOW RISK</div></div><div className="patient-health-score"><span className="score">85%</span></div></div>
                  </div>
                </div>
              )}

              {activeDemoTab === 'analytics' && (
                <div className="demo-analytics">
                  <div className="demo-chart"><div className="chart-header"><h3>Monthly Consultations</h3><span className="chart-trend up">↑ 24%</span></div><div className="chart-bars"><div className="chart-bar" style={{ height: '40px' }}><span>Week 1</span></div><div className="chart-bar" style={{ height: '65px' }}><span>Week 2</span></div><div className="chart-bar" style={{ height: '55px' }}><span>Week 3</span></div><div className="chart-bar" style={{ height: '85px' }}><span>Week 4</span></div></div></div>
                  <div className="demo-insights"><div className="insight-bullet"><span className="bullet-icon">📈</span><span>Consultations increased by 24% this month</span></div><div className="insight-bullet"><span className="bullet-icon">🩺</span><span>Top diagnosis: Respiratory infections (32%)</span></div><div className="insight-bullet"><span className="bullet-icon">⚕️</span><span>Average response time: 2.4 hours</span></div></div>
                </div>
              )}
            </div>

            <div className="demo-footer">
              <button className="demo-cta-primary" onClick={() => window.location.href = '/register'}><Sparkles size={18} /><span>Start Free Trial</span><ArrowRight size={16} /></button>
              <button className="demo-cta-secondary" onClick={() => setShowDemoModal(false)}>Close Demo</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;