import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getAllEmployees, getAIRecommendation, getTrainingSuggestions } from '../utils/api';

const priorityColor = (p) => ({ High: '#ff4757', Medium: '#ffa502', Low: '#2ed573' }[p] || '#8888a0');

const AIRecommendationPage = () => {
  const location = useLocation();
  const [employees, setEmployees] = useState([]);
  const [selectedId, setSelectedId] = useState(location.state?.employeeId || '');
  const [result, setResult] = useState(null);
  const [training, setTraining] = useState(null);
  const [loading, setLoading] = useState(false);
  const [trainingLoading, setTrainingLoading] = useState(false);

  useEffect(() => {
    getAllEmployees().then((res) => setEmployees(res.data.employees)).catch(console.error);
  }, []);

  useEffect(() => {
    if (location.state?.employeeId) {
      setSelectedId(location.state.employeeId);
    }
  }, [location.state]);

  const handleRecommend = async () => {
    if (!selectedId) return toast.error('Select an employee');
    setLoading(true); setResult(null); setTraining(null);
    try {
      const res = await getAIRecommendation(selectedId);
      setResult(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI request failed');
    } finally {
      setLoading(false);
    }
  };

  const handleTraining = async () => {
    if (!selectedId) return toast.error('Select an employee');
    setTrainingLoading(true); setTraining(null);
    try {
      const res = await getTrainingSuggestions(selectedId);
      setTraining(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Training request failed');
    } finally {
      setTrainingLoading(false);
    }
  };

  const selectedEmp = employees.find((e) => e._id === selectedId);

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">AI Recommendations</h1>
      </div>

      <div style={{ maxWidth: 760 }}>
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <label className="form-label">Select Employee</label>
          <select className="form-select" value={selectedId} onChange={(e) => { setSelectedId(e.target.value); setResult(null); setTraining(null); }}>
            <option value="">-- Choose an employee --</option>
            {employees.map((e) => (
              <option key={e._id} value={e._id}>{e.name} — {e.department} (Score: {e.performanceScore})</option>
            ))}
          </select>

          {selectedEmp && (
            <div style={{ marginTop: '1rem', padding: '0.85rem', background: 'rgba(108,99,255,0.06)', borderRadius: 10, border: '1px solid rgba(108,99,255,0.2)' }}>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span className="badge badge-primary">{selectedEmp.department}</span>
                <span className="badge badge-accent">{selectedEmp.experience}y exp</span>
                <span className="badge" style={{ background: 'rgba(255,255,255,0.05)', color: '#e8e8f0', border: '1px solid #2a2a3a' }}>
                  Score: {selectedEmp.performanceScore}/100
                </span>
              </div>
              <div style={{ marginTop: '0.5rem' }}>
                {selectedEmp.skills.map((s) => <span key={s} className="skill-tag">{s}</span>)}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
            <button className="btn btn-accent" onClick={handleRecommend} disabled={loading || !selectedId}>
              {loading ? '🤖 Analyzing...' : '🤖 Get Recommendation'}
            </button>
            <button className="btn btn-outline" onClick={handleTraining} disabled={trainingLoading || !selectedId}>
              {trainingLoading ? '📚 Loading...' : '📚 Training Plan'}
            </button>
          </div>
        </div>

        {/* Recommendation result */}
        {result && (
          <div className="ai-card" style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontWeight: 700 }}>AI Recommendation for {result.employee?.name}</h3>
              <span style={{ color: priorityColor(result.aiRecommendation?.priority), fontFamily: 'Space Mono', fontSize: '0.8rem', fontWeight: 700 }}>
                ● {result.aiRecommendation?.priority} Priority
              </span>
            </div>

            <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: 10, padding: '1rem', marginBottom: '1rem' }}>
              <p style={{ fontWeight: 600, color: '#00d4aa', marginBottom: '0.5rem' }}>📋 Recommendation</p>
              <p style={{ lineHeight: 1.6 }}>{result.aiRecommendation?.recommendation}</p>
            </div>

            <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: 10, padding: '1rem', marginBottom: '1rem' }}>
              <p style={{ fontWeight: 600, color: '#8b85ff', marginBottom: '0.5rem' }}>💡 Reason</p>
              <p style={{ lineHeight: 1.6, color: '#c8c8d8' }}>{result.aiRecommendation?.reason}</p>
            </div>

            {result.aiRecommendation?.actionItems?.length > 0 && (
              <div>
                <p style={{ fontWeight: 600, color: '#ffa502', marginBottom: '0.75rem' }}>✅ Action Items</p>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {result.aiRecommendation.actionItems.map((item, i) => (
                    <li key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', color: '#c8c8d8', fontSize: '0.95rem' }}>
                      <span style={{ color: '#6c63ff', fontWeight: 700, minWidth: 20 }}>{i + 1}.</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Training result */}
        {training && (
          <div className="ai-card">
            <h3 style={{ fontWeight: 700, marginBottom: '1rem' }}>📚 Training Plan for {training.employee}</h3>

            {training.trainingSuggestions?.skillGaps?.length > 0 && (
              <div style={{ marginBottom: '1.25rem' }}>
                <p style={{ fontWeight: 600, color: '#ff4757', marginBottom: '0.5rem' }}>Skill Gaps</p>
                <div>{training.trainingSuggestions.skillGaps.map((s) => (
                  <span key={s} style={{ display: 'inline-block', margin: '0.2rem', padding: '0.25rem 0.6rem', background: 'rgba(255,71,87,0.1)', color: '#ff4757', border: '1px solid rgba(255,71,87,0.3)', borderRadius: 6, fontSize: '0.8rem', fontFamily: 'Space Mono' }}>{s}</span>
                ))}</div>
              </div>
            )}

            {training.trainingSuggestions?.suggestedCourses?.length > 0 && (
              <div style={{ marginBottom: '1.25rem' }}>
                <p style={{ fontWeight: 600, color: '#00d4aa', marginBottom: '0.75rem' }}>Suggested Courses</p>
                {training.trainingSuggestions.suggestedCourses.map((c, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.65rem 0.85rem', background: 'rgba(0,0,0,0.2)', borderRadius: 8, marginBottom: '0.5rem' }}>
                    <div>
                      <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{c.courseName}</span>
                      <span style={{ color: '#8888a0', fontSize: '0.82rem', marginLeft: '0.5rem' }}>{c.platform}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      {c.duration && <span style={{ color: '#8888a0', fontSize: '0.8rem', fontFamily: 'Space Mono' }}>{c.duration}</span>}
                      <span style={{ color: priorityColor(c.priority), fontSize: '0.75rem', fontFamily: 'Space Mono', fontWeight: 700 }}>{c.priority}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {training.trainingSuggestions?.estimatedImpact && (
              <div style={{ background: 'rgba(46,213,115,0.08)', border: '1px solid rgba(46,213,115,0.2)', borderRadius: 10, padding: '0.85rem' }}>
                <p style={{ color: '#2ed573', fontWeight: 600, marginBottom: '0.35rem' }}>Expected Impact</p>
                <p style={{ color: '#c8c8d8', fontSize: '0.9rem' }}>{training.trainingSuggestions.estimatedImpact}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AIRecommendationPage;
