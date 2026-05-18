import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllEmployees } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const DashboardPage = () => {
  const { user } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllEmployees()
      .then((res) => setEmployees(res.data.employees))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const avgScore = employees.length
    ? Math.round(employees.reduce((s, e) => s + e.performanceScore, 0) / employees.length)
    : 0;

  const deptData = employees.reduce((acc, emp) => {
    const existing = acc.find((d) => d.dept === emp.department);
    if (existing) existing.count++;
    else acc.push({ dept: emp.department, count: 1 });
    return acc;
  }, []);

  const topPerformers = [...employees].sort((a, b) => b.performanceScore - a.performanceScore).slice(0, 5);

  const scoreColor = (s) => s >= 85 ? '#2ed573' : s >= 60 ? '#ffa502' : '#ff4757';

  const stats = [
    { label: 'Total Employees', value: employees.length, icon: '👥', color: '#6c63ff' },
    { label: 'Avg Performance', value: `${avgScore}%`, icon: '📊', color: '#00d4aa' },
    { label: 'Departments', value: deptData.length, icon: '🏢', color: '#ffa502' },
    { label: 'Top Performers (≥85)', value: employees.filter((e) => e.performanceScore >= 85).length, icon: '🏆', color: '#2ed573' },
  ];

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p style={{ color: '#8888a0', marginTop: '0.25rem' }}>Welcome back, {user?.name} 👋</p>
        </div>
        <Link to="/employees/add" className="btn btn-primary">+ Add Employee</Link>
      </div>

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom: '2rem' }}>
        {stats.map((s) => (
          <div className="card" key={s.label} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{s.icon}</div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ color: '#8888a0', fontSize: '0.85rem', marginTop: '0.25rem' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        {/* Dept chart */}
        <div className="card">
          <h3 style={{ marginBottom: '1.25rem', fontWeight: 700 }}>Employees by Department</h3>
          {deptData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={deptData}>
                <XAxis dataKey="dept" tick={{ fill: '#8888a0', fontSize: 11 }} />
                <YAxis tick={{ fill: '#8888a0', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#1a1a24', border: '1px solid #2a2a3a', borderRadius: 8, color: '#e8e8f0' }} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {deptData.map((_, i) => (
                    <Cell key={i} fill={['#6c63ff', '#00d4aa', '#ffa502', '#2ed573', '#ff4757', '#ff6b81'][i % 6]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="empty-state"><p>No data yet</p></div>}
        </div>

        {/* Top performers */}
        <div className="card">
          <h3 style={{ marginBottom: '1.25rem', fontWeight: 700 }}>Top Performers</h3>
          {topPerformers.length === 0 ? (
            <div className="empty-state"><p>No employees yet</p></div>
          ) : (
            topPerformers.map((e, i) => (
              <div key={e._id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.85rem' }}>
                <span style={{ color: '#8888a0', fontFamily: 'Space Mono', fontSize: '0.8rem', width: 20 }}>#{i + 1}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{e.name}</div>
                  <div style={{ color: '#8888a0', fontSize: '0.8rem' }}>{e.department}</div>
                </div>
                <span style={{ fontWeight: 700, color: scoreColor(e.performanceScore), fontFamily: 'Space Mono', fontSize: '0.9rem' }}>
                  {e.performanceScore}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <Link to="/ai/recommend" className="btn btn-accent">🤖 AI Recommendations</Link>
        <Link to="/ai/rankings" className="btn btn-outline">🏆 View Rankings</Link>
        <Link to="/employees" className="btn btn-outline">👥 All Employees</Link>
      </div>
    </div>
  );
};

export default DashboardPage;
