import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatRelativeTime } from '../../utils/formatters';

const Profile = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(`/api/users/profile/${id}`);
        setProfile(res.data.user);
      } catch {
        setError('User not found');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id]);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
      <div className="spinner"></div>
    </div>
  );

  if (error || !profile) return (
    <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
      <div style={{ fontSize: '4rem' }}>😕</div>
      <h2 style={{ marginTop: '1rem', color: '#111827' }}>User not found</h2>
      <Link to="/" style={{ color: '#2563eb', marginTop: '1rem', display: 'inline-block' }}>Go Home</Link>
    </div>
  );

  const isOwnProfile = currentUser?.id === profile._id;
  const winRate = profile.statistics?.totalDebates > 0
    ? Math.round((profile.statistics.debatesWon / profile.statistics.totalDebates) * 100)
    : 0;

  return (
    <div style={{ minHeight: '100vh', background: '#f9fafb', padding: '2rem 0' }}>
      <div className="container" style={{ maxWidth: '900px', margin: '0 auto', padding: '0 1rem' }}>

        {/* Profile Header */}
        <div style={{ background: '#fff', borderRadius: '0.75rem', padding: '2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
            {/* Avatar */}
            <div style={{
              width: '80px', height: '80px', borderRadius: '50%', background: '#2563eb',
              color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2rem', fontWeight: '700', flexShrink: 0
            }}>
              {profile.firstName?.[0]}{profile.lastName?.[0]}
            </div>

            {/* Info */}
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', margin: 0 }}>
                    {profile.firstName} {profile.lastName}
                  </h1>
                  <p style={{ color: '#6b7280', margin: '0.25rem 0' }}>@{profile.username}</p>
                  <span style={{
                    background: '#eff6ff', color: '#2563eb', padding: '2px 10px',
                    borderRadius: '12px', fontSize: '0.8rem', fontWeight: '600'
                  }}>
                    {profile.reputation?.rank || 'Newcomer'}
                  </span>
                </div>
                {isOwnProfile && (
                  <Link
                    to="/profile/edit"
                    style={{ padding: '0.5rem 1rem', background: '#f3f4f6', color: '#374151', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '500', fontSize: '0.875rem' }}
                  >
                    Edit Profile
                  </Link>
                )}
              </div>

              {profile.bio && (
                <p style={{ color: '#4b5563', marginTop: '0.75rem', lineHeight: '1.6' }}>{profile.bio}</p>
              )}

              <div style={{ display: 'flex', gap: '1.5rem', marginTop: '0.75rem', fontSize: '0.85rem', color: '#9ca3af', flexWrap: 'wrap' }}>
                <span>Joined {formatDate(profile.createdAt)}</span>
                {profile.lastActive && <span>Last active {formatRelativeTime(profile.lastActive)}</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
          {[
            { label: 'Reputation', value: profile.reputation?.points || 0, color: '#2563eb' },
            { label: 'Total Debates', value: profile.statistics?.totalDebates || 0, color: '#059669' },
            { label: 'Debates Won', value: profile.statistics?.debatesWon || 0, color: '#10b981' },
            { label: 'Win Rate', value: `${winRate}%`, color: '#f59e0b' },
            { label: 'Arguments', value: profile.statistics?.argumentsPosted || 0, color: '#8b5cf6' }
          ].map(stat => (
            <div key={stat.label} style={{ background: '#fff', borderRadius: '0.75rem', padding: '1.25rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: '700', color: stat.color }}>{stat.value}</div>
              <div style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.025em' }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Badges */}
        {profile.badges?.length > 0 && (
          <div style={{ background: '#fff', borderRadius: '0.75rem', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#111827', marginBottom: '1rem' }}>🏆 Badges</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              {profile.badges.map((badge, i) => (
                <div key={i} style={{ background: '#fef3c7', border: '1px solid #fde68a', borderRadius: '0.5rem', padding: '0.5rem 1rem' }}>
                  <div style={{ fontWeight: '600', color: '#92400e', fontSize: '0.875rem' }}>{badge.name}</div>
                  <div style={{ fontSize: '0.75rem', color: '#b45309' }}>{badge.description}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Role Badge */}
        {profile.role && profile.role !== 'user' && (
          <div style={{ background: '#fff', borderRadius: '0.75rem', padding: '1rem 1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '1.5rem' }}>{profile.role === 'admin' ? '👑' : '🛡️'}</span>
            <div>
              <div style={{ fontWeight: '600', color: '#111827', textTransform: 'capitalize' }}>{profile.role}</div>
              <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                {profile.role === 'admin' ? 'Platform Administrator' : 'Content Moderator'}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;