import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getAllEmployees, searchEmployees, deleteEmployee } from '../utils/api';

const DEPARTMENTS = ['All', 'Development', 'Marketing', 'HR', 'Finance', 'Operations', 'Design', 'Sales', 'QA'];

const scoreColor = (s) => s >= 85 ? '#2ed573' : s >= 60 ? '#ffa502' : '#ff4757';
const scoreBg   = (s) => s >= 85 ? 'rgba(46,213,115,0.12)' : s >= 60 ? 'rgba(255,165,2,0.12)' : 'rgba(255,71,87,0.12)';

const EmployeeListPage = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dept, setDept] = useState('All');
  const [name, setName] = useState('');
  const [deleting, setDeleting] = useState(null);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const params = {};
      if (dept !== 'All') params.department = dept;
      if (name.trim()) params.name = name.trim();
      const res = Object.keys(params).length
        ? await searchEmployees(params)
        : await getAllEmployees();
      setEmployees(res.data.employees);
    } catch {
      toast.error('Failed to fetch employees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEmployees(); }, [dept]);

  const handleSearch = (e) => { e.preventDefault(); fetchEmployees(); };

  const handleDelete = async (id, empName) => {
    if (!window.confirm(`Delete ${empName}?`)) return;
    setDeleting(id);
    try {
      await deleteEmployee(id);
      toast.success('Employee deleted');
      fetchEmployees();
    } catch {
      toast.error('Delete failed');
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Employees</h1>
        <Link to="/employees/add" className="btn btn-primary">+ Add Employee</Link>
      </div>

      {/* Search & Filter */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <label className="form-label">Search by Name</label>
            <input className="form-input" placeholder="e.g. Aman" value={name}
              onChange={(e) => setName(e.target.value)} />
          </div>
          <div style={{ minWidth: 180 }}>
            <label className="form-label">Department</label>
            <select className="form-select" value={dept} onChange={(e) => setDept(e.target.value)}>
              {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
          <button className="btn btn-primary" type="submit">Search</button>
          <button className="btn btn-outline" type="button" onClick={() => { setName(''); setDept('All'); }}>Reset</button>
        </form>
      </div>

      {loading ? (
        <div className="loading-screen" style={{ height: 300 }}><div className="spinner"></div></div>
      ) : employees.length === 0 ? (
        <div className="empty-state">
          <h3>No employees found</h3>
          <p>Try adjusting your filters or add a new employee</p>
          <Link to="/employees/add" className="btn btn-primary" style={{ marginTop: '1rem' }}>+ Add Employee</Link>
        </div>
      ) : (
        <div>
          <p style={{ color: '#8888a0', marginBottom: '1rem', fontFamily: 'Space Mono', fontSize: '0.8rem' }}>
            {employees.length} employee{employees.length !== 1 ? 's' : ''} found
          </p>
          <div className="grid-2">
            {employees.map((emp) => (
              <div className="card" key={emp._id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <div>
                    <h3 style={{ fontWeight: 700, fontSize: '1.05rem' }}>{emp.name}</h3>
                    <p style={{ color: '#8888a0', fontSize: '0.85rem' }}>{emp.email}</p>
                  </div>
                  <span style={{
                    background: scoreBg(emp.performanceScore), color: scoreColor(emp.performanceScore),
                    padding: '0.3rem 0.7rem', borderRadius: 8, fontFamily: 'Space Mono', fontWeight: 700, fontSize: '0.9rem'
                  }}>
                    {emp.performanceScore}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                  <span className="badge badge-primary">{emp.department}</span>
                  <span className="badge badge-accent">{emp.experience}y exp</span>
                </div>

                <div style={{ marginBottom: '0.75rem' }}>
                  {emp.skills.slice(0, 4).map((s) => <span key={s} className="skill-tag">{s}</span>)}
                  {emp.skills.length > 4 && <span className="skill-tag">+{emp.skills.length - 4}</span>}
                </div>

                <div className="score-bar">
                  <div className="score-fill" style={{ width: `${emp.performanceScore}%`, background: scoreColor(emp.performanceScore) }} />
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                  <Link to={`/employees/edit/${emp._id}`} className="btn btn-outline" style={{ flex: 1, justifyContent: 'center', fontSize: '0.82rem' }}>Edit</Link>
                  <Link to="/ai/recommend" state={{ employeeId: emp._id }} className="btn btn-primary" style={{ flex: 1, justifyContent: 'center', fontSize: '0.82rem' }}>AI</Link>
                  <button className="btn btn-danger" onClick={() => handleDelete(emp._id, emp.name)}
                    disabled={deleting === emp._id} style={{ fontSize: '0.82rem' }}>
                    {deleting === emp._id ? '...' : 'Del'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeListPage;
