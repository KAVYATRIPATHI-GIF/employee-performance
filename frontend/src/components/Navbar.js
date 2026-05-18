import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  const navLinks = [
    { path: '/', label: 'Dashboard' },
    { path: '/employees', label: 'Employees' },
    { path: '/employees/add', label: '+ Add' },
    { path: '/ai/recommend', label: 'AI Insights' },
    { path: '/ai/rankings', label: 'Rankings' },
  ];

  return (
    <nav style={styles.nav}>
      <div style={styles.inner}>
        <Link to="/" style={styles.logo}>
          <span style={styles.logoIcon}>⬡</span> HRai
        </Link>

        <div style={{ ...styles.links, ...(menuOpen ? styles.linksOpen : {}) }}>
          {navLinks.map((l) => (
            <Link
              key={l.path}
              to={l.path}
              style={{
                ...styles.link,
                ...(location.pathname === l.path ? styles.linkActive : {}),
              }}
              onClick={() => setMenuOpen(false)}
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div style={styles.right}>
          <span style={styles.userChip}>{user?.name?.split(' ')[0]}</span>
          <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
          <button style={styles.hamburger} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    background: 'rgba(17,17,24,0.95)',
    backdropFilter: 'blur(12px)',
    borderBottom: '1px solid #2a2a3a',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  inner: {
    maxWidth: 1200,
    margin: '0 auto',
    padding: '0 1.5rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 60,
  },
  logo: {
    color: '#6c63ff',
    textDecoration: 'none',
    fontWeight: 800,
    fontSize: '1.3rem',
    fontFamily: "'Syne', sans-serif",
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
  },
  logoIcon: { fontSize: '1.5rem' },
  links: {
    display: 'flex',
    gap: '0.25rem',
    alignItems: 'center',
  },
  link: {
    color: '#8888a0',
    textDecoration: 'none',
    padding: '0.4rem 0.85rem',
    borderRadius: 8,
    fontSize: '0.9rem',
    fontWeight: 600,
    transition: 'all 0.2s',
  },
  linkActive: {
    color: '#e8e8f0',
    background: 'rgba(108,99,255,0.15)',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  userChip: {
    background: 'rgba(108,99,255,0.2)',
    color: '#8b85ff',
    padding: '0.3rem 0.75rem',
    borderRadius: 999,
    fontSize: '0.8rem',
    fontWeight: 700,
  },
  logoutBtn: {
    background: 'transparent',
    border: '1px solid #2a2a3a',
    color: '#8888a0',
    padding: '0.35rem 0.85rem',
    borderRadius: 8,
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontFamily: "'Syne', sans-serif",
    fontWeight: 600,
    transition: 'all 0.2s',
  },
  hamburger: {
    display: 'none',
    background: 'none',
    border: 'none',
    color: '#e8e8f0',
    fontSize: '1.2rem',
    cursor: 'pointer',
  },
};

export default Navbar;
