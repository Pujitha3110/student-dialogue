import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const CreateDebate = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '', description: '', topic: '', type: 'discussion',
    settings: { maxRounds: 5, timePerRound: 300 }
  });

  useEffect(() => {
    if (!isAuthenticated) navigate('/login');
    axios.get('/api/topics').then(r => setTopics(r.data.topics || [])).catch(() => {});
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('settings.')) {
      const key = name.split('.')[1];
      setForm(prev => ({ ...prev, settings: { ...prev.settings, [key]: parseInt(value) } }));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim() || !form.topic) {
      return setError('Please fill in all required fields');
    }
    setLoading(true);
    setError('');
    try {
      const res = await axios.post('/api/debates', form);
      navigate(`/debates/${res.data.debate._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create debate');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f9fafb', padding: '2rem 0' }}>
      <div className="container" style={{ maxWidth: '700px', margin: '0 auto', padding: '0 1rem' }}>
        <div style={{ background: '#fff', borderRadius: '0.75rem', padding: '2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#111827', marginBottom: '0.5rem' }}>
            Create New Debate
          </h1>
          <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
            Start a structured debate or open discussion on any topic
          </p>

          {error && (
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '0.75rem 1rem', borderRadius: '0.5rem', marginBottom: '1.5rem' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                Debate Title *
              </label>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Should AI be regulated by governments?"
                style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', fontSize: '1rem' }}
                maxLength={200}
                required
              />
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                Description *
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Provide context and background for this debate..."
                rows={4}
                style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', fontSize: '1rem', resize: 'vertical', fontFamily: 'inherit' }}
                maxLength={1000}
                required
              />
              <div style={{ fontSize: '0.8rem', color: '#9ca3af', marginTop: '0.25rem' }}>
                {form.description.length}/1000
              </div>
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                Topic *
              </label>
              <select
                name="topic"
                value={form.topic}
                onChange={handleChange}
                style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', fontSize: '1rem' }}
                required
              >
                <option value="">Select a topic...</option>
                {topics.map(t => (
                  <option key={t._id} value={t._id}>{t.title} ({t.category})</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                Debate Type *
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                {[
                  { value: 'structured', label: '⚔️ Structured Debate', desc: 'Turn-based, FOR vs AGAINST sides' },
                  { value: 'discussion', label: '💬 Open Discussion', desc: 'Free-form threaded conversation' }
                ].map(opt => (
                  <label
                    key={opt.value}
                    style={{
                      display: 'block', padding: '1rem', border: `2px solid ${form.type === opt.value ? '#2563eb' : '#e5e7eb'}`,
                      borderRadius: '0.5rem', cursor: 'pointer', background: form.type === opt.value ? '#eff6ff' : '#fff',
                      transition: 'all 0.15s'
                    }}
                  >
                    <input type="radio" name="type" value={opt.value} checked={form.type === opt.value} onChange={handleChange} style={{ display: 'none' }} />
                    <div style={{ fontWeight: '600', color: '#111827', marginBottom: '0.25rem' }}>{opt.label}</div>
                    <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>{opt.desc}</div>
                  </label>
                ))}
              </div>
            </div>

            {form.type === 'structured' && (
              <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '0.5rem', padding: '1rem', marginBottom: '1.25rem' }}>
                <h3 style={{ fontWeight: '600', color: '#374151', marginBottom: '1rem' }}>Structured Debate Settings</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.25rem' }}>
                      Max Rounds
                    </label>
                    <select
                      name="settings.maxRounds"
                      value={form.settings.maxRounds}
                      onChange={handleChange}
                      style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '0.375rem' }}
                    >
                      {[3, 5, 7, 10].map(n => <option key={n} value={n}>{n} rounds</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.25rem' }}>
                      Time Per Round
                    </label>
                    <select
                      name="settings.timePerRound"
                      value={form.settings.timePerRound}
                      onChange={handleChange}
                      style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '0.375rem' }}
                    >
                      {[{ v: 120, l: '2 min' }, { v: 300, l: '5 min' }, { v: 600, l: '10 min' }, { v: 900, l: '15 min' }].map(o => (
                        <option key={o.v} value={o.v}>{o.l}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
              <button
                type="button"
                onClick={() => navigate('/debates')}
                style={{ padding: '0.75rem 1.5rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', background: '#fff', color: '#374151', cursor: 'pointer', fontWeight: '500' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                style={{ padding: '0.75rem 1.5rem', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '0.5rem', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: '600', opacity: loading ? 0.7 : 1 }}
              >
                {loading ? 'Creating...' : 'Create Debate'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateDebate;