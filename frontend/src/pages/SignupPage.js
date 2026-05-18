import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { signup } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const SignupPage = () => {
  const { loginUser } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'hr' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await signup(form);
      loginUser(res.data.token, res.data.user);
      toast.success('Account created!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>⬡ HRai</div>
        <h2 style={styles.title}>Create account</h2>
        <p style={styles.sub}>Start managing your team with AI</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" placeholder="Priya Sharma" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" placeholder="priya@company.com" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" placeholder="Min 6 characters" value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={6} />
          </div>
          <div className="form-group">
            <label className="form-label">Role</label>
            <select className="form-select" value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="hr">HR Manager</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading}
            style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }}>
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>

        <p style={styles.footer}>
          Already have an account? <Link to="/login" style={styles.link}>Sign in</Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  page: {
    minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem',
    background: 'radial-gradient(ellipse at 50% 0%, rgba(0,212,170,0.08) 0%, transparent 60%)',
  },
  card: { background: '#111118', border: '1px solid #2a2a3a', borderRadius: 20, padding: '2.5rem', width: '100%', maxWidth: 420 },
  logo: { color: '#6c63ff', fontSize: '1.5rem', fontWeight: 800, marginBottom: '1.5rem' },
  title: { fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.35rem' },
  sub: { color: '#8888a0', marginBottom: '2rem', fontSize: '0.95rem' },
  footer: { marginTop: '1.5rem', textAlign: 'center', color: '#8888a0', fontSize: '0.9rem' },
  link: { color: '#6c63ff', textDecoration: 'none', fontWeight: 600 },
};

export default SignupPage;
