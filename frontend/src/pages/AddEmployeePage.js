import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { addEmployee } from '../utils/api';

const DEPARTMENTS = ['Development', 'Marketing', 'HR', 'Finance', 'Operations', 'Design', 'Sales', 'QA'];

const AddEmployeePage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [form, setForm] = useState({
    name: '', email: '', department: 'Development',
    skills: [], performanceScore: '', experience: '',
  });

  const addSkill = () => {
    const s = skillInput.trim();
    if (s && !form.skills.includes(s)) {
      setForm({ ...form, skills: [...form.skills, s] });
      setSkillInput('');
    }
  };

  const removeSkill = (skill) => setForm({ ...form, skills: form.skills.filter((s) => s !== skill) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.skills.length === 0) return toast.error('Add at least one skill');
    setLoading(true);
    try {
      await addEmployee({ ...form, performanceScore: Number(form.performanceScore), experience: Number(form.experience) });
      toast.success('Employee added successfully!');
      navigate('/employees');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add employee');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Add Employee</h1>
      </div>

      <div style={{ maxWidth: 640 }}>
        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" placeholder="Aman Verma" value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" type="email" placeholder="aman@company.com" value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Department</label>
              <select className="form-select" value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}>
                {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Performance Score (0–100)</label>
                <input className="form-input" type="number" min="0" max="100" placeholder="85"
                  value={form.performanceScore}
                  onChange={(e) => setForm({ ...form, performanceScore: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Years of Experience</label>
                <input className="form-input" type="number" min="0" placeholder="3"
                  value={form.experience}
                  onChange={(e) => setForm({ ...form, experience: e.target.value })} required />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Skills</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input className="form-input" placeholder="e.g. React" value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }} />
                <button type="button" className="btn btn-outline" onClick={addSkill}>Add</button>
              </div>
              <div style={{ marginTop: '0.75rem', minHeight: 36 }}>
                {form.skills.map((s) => (
                  <span key={s} className="skill-tag" style={{ cursor: 'pointer' }} onClick={() => removeSkill(s)}>
                    {s} ✕
                  </span>
                ))}
                {form.skills.length === 0 && <span style={{ color: '#8888a0', fontSize: '0.85rem' }}>No skills added yet</span>}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
              <button className="btn btn-primary" type="submit" disabled={loading}>
                {loading ? 'Adding...' : '✓ Add Employee'}
              </button>
              <button type="button" className="btn btn-outline" onClick={() => navigate('/employees')}>Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddEmployeePage;
