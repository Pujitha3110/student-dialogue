import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/admin/dashboard')
      .then(r => setStats(r.data.stats))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
      <div className="spinner"></div>
    </div>
  );

  const cards = [
    { title: 'Total Users', value: stats?.users?.total || 0, sub: `${stats?.users?.active || 0} active this week`, color: '#2563eb', icon: '👥', link: '/admin/users' },
    { title: 'Total Debates', value: stats?.debates?.total || 0, sub: `${stats?.debates?.active || 0} currently active`, color: '#059669', icon: '💬', link: '/debates' },
    { title: 'Topics', value: stats?.topics?.total || 0, sub: 'Active discussion topics', color: '#8b5cf6', icon: '📚', link: '/topics' },
    { title: 'Pending Reports', value: stats?.reports?.pending || 0, sub: 'Awaiting moderation', color: stats?.reports?.pending > 0 ? '#dc2626' : '#6b7280', icon: '🚩', link: '/admin/reports' }
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#f9fafb', padding: '2rem 0' }}>
      <div className="container" style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 1rem' }}>

        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#111827' }}>Admin Dashboard</h1>
          <p style={{ color: '#6b7280' }}>Platform overview and management</p>
        </div>

        {/* Stats Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          {cards.map(card => (
            <Link key={card.title} to={card.link} style={{ textDecoration: 'none' }}>
              <div style={{ background: '#fff', borderRadius: '0.75rem', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderLeft: `4px solid ${card.color}`, transition: 'box-shadow 0.2s', cursor: 'pointer' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0, textTransform: 'uppercase', letterSpacing: '0.025em' }}>{card.title}</p>
                    <p style={{ fontSize: '2rem', fontWeight: '700', color: card.color, margin: '0.25rem 0' }}>{card.value}</p>
                    <p style={{ fontSize: '0.8rem', color: '#9ca3af', margin: 0 }}>{card.sub}</p>
                  </div>
                  <span style={{ fontSize: '2rem' }}>{card.icon}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Quick Actions */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          <div style={{ background: '#fff', borderRadius: '0.75rem', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#111827', marginBottom: '1rem' }}>Quick Actions</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {[
                { label: '👥 Manage Users', link: '/admin/users', color: '#2563eb' },
                { label: '🚩 Review Reports', link: '/admin/reports', color: '#dc2626' },
                { label: '📊 View Analytics', link: '/admin/analytics', color: '#059669' },
                { label: '📚 Manage Topics', link: '/topics', color: '#8b5cf6' }
              ].map(action => (
                <Link
                  key={action.label}
                  to={action.link}
                  style={{ display: 'block', padding: '0.75rem 1rem', background: '#f9fafb', borderRadius: '0.5rem', textDecoration: 'none', color: action.color, fontWeight: '500', border: '1px solid #e5e7eb', transition: 'background 0.15s' }}
                >
                  {action.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Category Distribution */}
          {stats?.categories && (
            <div style={{ background: '#fff', borderRadius: '0.75rem', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#111827', marginBottom: '1rem' }}>Topics by Category</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {stats.categories.map(cat => (
                  <div key={cat._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid #f3f4f6' }}>
                    <span style={{ color: '#374151', fontWeight: '500' }}>{cat._id}</span>
                    <span style={{ background: '#eff6ff', color: '#2563eb', padding: '2px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: '600' }}>
                      {cat.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;