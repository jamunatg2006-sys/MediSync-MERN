import React, { useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { Stethoscope, FileText, Beaker, Plus, X, AlertTriangle, Loader } from 'lucide-react';

const ConsultationForm = ({ patientId, onConsultationAdded, onTestAdded }) => {
  const { token } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    symptoms: '',
    notes: '',
    tests: []
  });
  const [currentTest, setCurrentTest] = useState('');
  const [aiResult, setAiResult] = useState(null);

  const API_URL = 'http://localhost:5000/api';

  const addTest = () => {
    if (currentTest.trim()) {
      if (onTestAdded) onTestAdded(currentTest.trim());
      setFormData({
        ...formData,
        tests: [...formData.tests, currentTest.trim()]
      });
      setCurrentTest('');
    }
  };

  const removeTest = (index) => {
    setFormData({
      ...formData,
      tests: formData.tests.filter((_, i) => i !== index)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAiResult(null);

    try {
      const symptomsArray = formData.symptoms.split(',').map(s => s.trim());
      const response = await axios.post(`${API_URL}/doctor/consultation`, {
        patientId,
        symptoms: symptomsArray,
        notes: formData.notes,
        tests: formData.tests.map(t => ({ testName: t, date: new Date() }))
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setAiResult(response.data.analysis);
        setTimeout(() => {
          setAiResult(null);
          setFormData({ symptoms: '', notes: '', tests: [] });
          setIsOpen(false);
          if (onConsultationAdded) onConsultationAdded();
        }, 3000);
      }
    } catch (error) {
      console.error('Error adding consultation:', error);
      alert('Failed to add consultation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button className="add-consultation-btn" onClick={() => setIsOpen(true)}>
        <Stethoscope size={18} />
        <span>Add Consultation</span>
      </button>

      {isOpen && (
        <div className="consultation-modal-overlay" onClick={() => setIsOpen(false)}>
          <motion.div 
            className="consultation-modal"
            initial={{ scale: 1, opacity: 1 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3>Add New Consultation</h3>
              <button className="close-btn" onClick={() => setIsOpen(false)}>×</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Symptoms (comma separated)</label>
                <input
                  type="text"
                  value={formData.symptoms}
                  onChange={(e) => setFormData({...formData, symptoms: e.target.value})}
                  placeholder="e.g., chest pain, fever, cough"
                  required
                />
              </div>

              <div className="form-group">
                <label>Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  placeholder="Additional observations..."
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label>Tests</label>
                <div className="test-input-group">
                  <input
                    type="text"
                    value={currentTest}
                    onChange={(e) => setCurrentTest(e.target.value)}
                    placeholder="e.g., ECG, CBC, X-Ray"
                    onKeyPress={(e) => e.key === 'Enter' && addTest()}
                  />
                  <button type="button" onClick={addTest} className="add-test-btn">
                    <Plus size={16} />
                  </button>
                </div>
                <div className="tests-list">
                  {formData.tests.map((test, idx) => (
                    <span key={idx} className="test-badge">
                      {test}
                      <button type="button" onClick={() => removeTest(idx)}>
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {aiResult && (
                <motion.div 
                  className="ai-result"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div className="ai-result-header">
                    <span>🤖 AI Analysis Result</span>
                  </div>
                  <div className="ai-risk" style={{ 
                    color: aiResult.riskLevel === 'HIGH' ? '#ef4444' : 
                           aiResult.riskLevel === 'MEDIUM' ? '#eab308' : '#10b981' 
                  }}>
                    Risk Level: {aiResult.riskLevel}
                  </div>
                  <div className="ai-explanation">
                    {aiResult.explanation?.map((exp, i) => (
                      <div key={i}>• {exp}</div>
                    ))}
                  </div>
                </motion.div>
              )}

              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? <Loader size={18} className="spinner" /> : <FileText size={18} />}
                <span>{loading ? 'Processing...' : 'Save Consultation'}</span>
              </button>
            </form>
          </motion.div>
        </div>
      )}

      <style>{`
        .add-consultation-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.8rem;
          background: linear-gradient(135deg, #6366f1, #4f46e5);
          border: none;
          border-radius: 0.75rem;
          color: white;
          font-weight: 600;
          cursor: pointer;
          margin-top: 1rem;
          transition: all 0.3s ease;
        }

        .add-consultation-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(99,102,241,0.4);
        }

        .consultation-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.8);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .consultation-modal {
          background: rgba(15,15,45,0.98);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(99,102,241,0.3);
          border-radius: 1.5rem;
          width: 90%;
          max-width: 550px;
          max-height: 85vh;
          overflow-y: auto;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem;
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }

        .modal-header h3 {
          font-size: 1.2rem;
        }

        .close-btn {
          background: none;
          border: none;
          color: white;
          font-size: 1.5rem;
          cursor: pointer;
        }

        form {
          padding: 1.5rem;
        }

        .form-group {
          margin-bottom: 1rem;
        }

        .form-group label {
          display: block;
          font-size: 0.8rem;
          color: #94a3b8;
          margin-bottom: 0.3rem;
        }

        .form-group input, .form-group textarea {
          width: 100%;
          padding: 0.7rem;
          background: rgba(0,0,0,0.4);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 0.75rem;
          color: white;
          outline: none;
        }

        .form-group input:focus, .form-group textarea:focus {
          border-color: #6366f1;
        }

        .test-input-group {
          display: flex;
          gap: 0.5rem;
        }

        .test-input-group input {
          flex: 1;
        }

        .add-test-btn {
          background: rgba(99,102,241,0.2);
          border: 1px solid rgba(99,102,241,0.3);
          border-radius: 0.75rem;
          padding: 0 0.8rem;
          cursor: pointer;
        }

        .tests-list {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          margin-top: 0.5rem;
        }

        .test-badge {
          display: flex;
          align-items: center;
          gap: 0.3rem;
          background: rgba(16,185,129,0.15);
          border: 1px solid rgba(16,185,129,0.3);
          padding: 0.2rem 0.5rem;
          border-radius: 20px;
          font-size: 0.7rem;
        }

        .test-badge button {
          background: none;
          border: none;
          color: #10b981;
          cursor: pointer;
        }

        .ai-result {
          background: rgba(99,102,241,0.1);
          border: 1px solid rgba(99,102,241,0.3);
          border-radius: 0.75rem;
          padding: 1rem;
          margin-bottom: 1rem;
        }

        .ai-result-header {
          font-size: 0.8rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
        }

        .ai-risk {
          font-weight: bold;
          margin-bottom: 0.5rem;
        }

        .ai-explanation {
          font-size: 0.8rem;
          color: #cbd5e1;
        }

        .submit-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.8rem;
          background: linear-gradient(135deg, #6366f1, #4f46e5);
          border: none;
          border-radius: 0.75rem;
          color: white;
          font-weight: 600;
          cursor: pointer;
        }

        .spinner {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
};

export default ConsultationForm;