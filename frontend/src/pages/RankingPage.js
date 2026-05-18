import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { rankEmployees } from '../utils/api';

const badgeStyle = (badge) => {
  const map = {
    'Top Performer': { bg: 'rgba(46,213,115,0.15)', color: '#2ed573', border: 'rgba(46,213,115,0.3)' },
    'Rising Star':   { bg: 'rgba(0,212,170,0.15)',  color: '#00d4aa', border: 'rgba(0,212,170,0.3)' },
    'On Track':      { bg: 'rgba(108,99,255,0.15)', color: '#8b85ff', border: 'rgba(108,99,255,0.3)' },
    'Needs Growth':  { bg: 'rgba(255,71,87,0.15)',  color: '#ff4757', border: 'rgba(255,71,87,0.3)' },
  };
  return map[badge] || map['On Track'];
};

const medalEmoji = (rank) => ({ 1: '🥇', 2: '🥈', 3: '🥉' }[rank] || `#${rank}`);

const RankingPage = () => {
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);

  const fetchRankings = async () => {
    setLoading(true);
    try {
      const res = await rankEmployees();
      setRankings(Array.isArray(res.data.rankings) ? res.data.rankings : []);
      setTotal(res.data.totalEmployees);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to fetch rankings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">AI Rankings</h1>
        <button className="btn btn-accent" onClick={fetchRankings} disabled={loading}>
          {loading ? '🤖 Ranking...' : '🏆 Generate AI Rankings'}
        </button>
      </div>

      {!rankings.length && !loading && (
        <div className="empty-state">
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏆</div>
          <h3>No rankings yet</h3>
          <p>Click "Generate AI Rankings" to rank all employees using AI</p>
        </div>
      )}

      {loading && (
        <div className="empty-state">
          <div style={{ fontSize: '3rem', marginBottom: '1rem', animation: 'spin 1s linear infinite', display: 'inline-block' }}>🤖</div>
          <h3>AI is analyzing {total} employees...</h3>
          <p style={{ color: '#8888a0' }}>This may take a few seconds</p>
        </div>
      )}

      {rankings.length > 0 && (
        <div>
          <p style={{ color: '#8888a0', marginBottom: '1.5rem', fontFamily: 'Space Mono', fontSize: '0.8rem' }}>
            {total} employees ranked by AI
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {rankings.map((emp, i) => {
              const bs = badgeStyle(emp.badge);
              return (
                <div key={i} className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1.25rem 1.5rem' }}>
                  <div style={{ fontSize: i < 3 ? '2rem' : '1.2rem', minWidth: 45, textAlign: 'center', fontFamily: 'Space Mono', fontWeight: 700, color: '#8888a0' }}>
                    {medalEmoji(emp.rank || i + 1)}
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 700, fontSize: '1.05rem' }}>{emp.name}</span>
                      <span style={{
                        padding: '0.2rem 0.65rem', borderRadius: 999, fontSize: '0.72rem', fontWeight: 700, fontFamily: 'Space Mono',
                        background: bs.bg, color: bs.color, border: `1px solid ${bs.border}`
                      }}>
                        {emp.badge || 'On Track'}
                      </span>
                    </div>
                    {emp.evaluation && (
                      <p style={{ color: '#8888a0', fontSize: '0.88rem', marginTop: '0.35rem', lineHeight: 1.5 }}>{emp.evaluation}</p>
                    )}
                  </div>

                  <div style={{ textAlign: 'right', minWidth: 60 }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'Space Mono', color: emp.score >= 85 ? '#2ed573' : emp.score >= 60 ? '#ffa502' : '#ff4757' }}>
                      {emp.score ?? emp.performanceScore}
                    </div>
                    <div style={{ color: '#8888a0', fontSize: '0.75rem' }}>score</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default RankingPage;
