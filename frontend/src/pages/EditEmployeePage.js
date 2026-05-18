import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getEmployeeById, updateEmployee } from '../utils/api';

const DEPARTMENTS = ['Development', 'Marketing', 'HR', 'Finance', 'Operations', 'Design', 'Sales', 'QA'];

const EditEmployeePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [skillInput, setSkillInput] = useState('');
  const [form, setForm] = useState({
    name: '', email: '', department: 'Development', skills: [], performanceScore: '', experience: '',
  });

  useEffect(() => {
    getEmployeeById(id)
      .then((res) => {
        const e = res.data;
        setForm({ name: e.name, email: e.email, department: e.department, skills: e.skills, performanceScore: e.performanceScore, experience: e.experience });
      })
      .catch(() => toast.error('Failed to load employee'))
      .finally(() => setFetching(false));
  }, [id]);

  const addSkill = () => {
    const s = skillInput.trim();
    if (s && !form.skills.includes(s)) { setForm({ ...form, skills: [...form.skills, s] }); setSkillInput(''); }
  };
  const removeSkill = (skill) => setForm({ ...form, skills: form.skills.filter((s) => s !== skill) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.skills.length === 0) return toast.error('Add at least one skill');
    setLoading(true);
    try {
      await updateEmployee(id, { ...form, performanceScore: Number(form.performanceScore), experience: Number(form.experience) });
      toast.success('Employee updated!');
      navigate('/employees');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="loading-screen"><div className="spinner"></div></div>;

  return (
    <div className="page">
      <div className="page-header"><h1 className="page-title">Edit Employee</h1></div>
      <div style={{ maxWidth: 640 }}>
        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Department</label>
              <select className="form-select" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Performance Score (0–100)</label>
                <input className="form-input" type="number" min="0" max="100" value={form.performanceScore}
                  onChange={(e) => setForm({ ...form, performanceScore: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Years of Experience</label>
                <input className="form-input" type="number" min="0" value={form.experience}
                  onChange={(e) => setForm({ ...form, experience: e.target.value })} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Skills</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input className="form-input" placeholder="Add skill" value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }} />
                <button type="button" className="btn btn-outline" onClick={addSkill}>Add</button>
              </div>
              <div style={{ marginTop: '0.75rem' }}>
                {form.skills.map((s) => (
                  <span key={s} className="skill-tag" style={{ cursor: 'pointer' }} onClick={() => removeSkill(s)}>{s} ✕</span>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
              <button className="btn btn-primary" type="submit" disabled={loading}>{loading ? 'Saving...' : '✓ Save Changes'}</button>
              <button type="button" className="btn btn-outline" onClick={() => navigate('/employees')}>Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditEmployeePage;
