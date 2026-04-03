import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { formatDate } from '../../utils/formatters';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [message, setMessage] = useState({ text: '', type: '' });
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/admin/users', {
        params: { search, status: statusFilter, role: roleFilter, page, limit: 15 }
      });
      setUsers(res.data.users || []);
      setPagination(res.data.pagination || {});
    } catch {
      setMessage({ text: 'Failed to load users', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, roleFilter, page]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const updateStatus = async (userId, status) => {
    try {
      await axios.put(`/api/admin/users/${userId}/status`, { status });
      setMessage({ text: `User ${status} successfully`, type: 'success' });
      fetchUsers();
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Failed to update status', type: 'error' });
    }
    setTimeout(() => setMessage({ text: '', type: '' }), 3000);
  };

  const updateRole = async (userId, role) => {
    try {
      await axios.put(`/api/admin/users/${userId}/role`, { role });
      setMessage({ text: 'Role updated successfully', type: 'success' });
      fetchUsers();
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Failed to update role', type: 'error' });
    }
    setTimeout(() => setMessage({ text: '', type: '' }), 3000);
  };

  const statusColor = { active: '#059669', suspended: '#f59e0b', banned: '#dc2626' };
  const roleColor = { user: '#6b7280', moderator: '#2563eb', admin: '#7c3aed' };

  return (
    <div style={{ minHeight: '100vh', background: '#f9fafb', padding: '2rem 0' }}>
      <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#111827' }}>User Management</h1>
          <p style={{ color: '#6b7280' }}>Manage user accounts, roles, and status</p>
        </div>

        {message.text && (
          <div style={{ padding: '0.75rem 1rem', borderRadius: '0.5rem', marginBottom: '1rem', background: message.type === 'success' ? '#ecfdf5' : '#fef2f2', color: message.type === 'success' ? '#059669' : '#dc2626', border: `1px solid ${message.type === 'success' ? '#a7f3d0' : '#fecaca'}` }}>
            {message.text}
          </div>
        )}

        {/* Filters */}
        <div style={{ background: '#fff', borderRadius: '0.75rem', padding: '1.25rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="Search by name, username, email..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            style={{ flex: 1, minWidth: '200px', padding: '0.5rem 1rem', border: '1px solid #d1d5db', borderRadius: '0.375rem' }}
          />
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} style={{ padding: '0.5rem 1rem', border: '1px solid #d1d5db', borderRadius: '0.375rem' }}>
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="banned">Banned</option>
          </select>
          <select value={roleFilter} onChange={e => { setRoleFilter(e.target.value); setPage(1); }} style={{ padding: '0.5rem 1rem', border: '1px solid #d1d5db', borderRadius: '0.375rem' }}>
            <option value="all">All Roles</option>
            <option value="user">User</option>
            <option value="moderator">Moderator</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        {/* Users Table */}
        <div style={{ background: '#fff', borderRadius: '0.75rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
              <div className="spinner"></div>
            </div>
          ) : users.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>No users found</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                    {['User', 'Email', 'Role', 'Status', 'Reputation', 'Joined', 'Actions'].map(h => (
                      <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.025em' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user._id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#2563eb', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '0.875rem', flexShrink: 0 }}>
                            {user.firstName?.[0]}{user.lastName?.[0]}
                          </div>
                          <div>
                            <div style={{ fontWeight: '600', color: '#111827', fontSize: '0.875rem' }}>{user.firstName} {user.lastName}</div>
                            <div style={{ color: '#9ca3af', fontSize: '0.8rem' }}>@{user.username}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '0.875rem 1rem', color: '#6b7280', fontSize: '0.875rem' }}>{user.email}</td>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <select
                          value={user.role}
                          onChange={e => updateRole(user._id, e.target.value)}
                          style={{ padding: '3px 8px', border: `1px solid ${roleColor[user.role]}`, borderRadius: '12px', color: roleColor[user.role], fontSize: '0.8rem', fontWeight: '600', background: '#fff', cursor: 'pointer' }}
                        >
                          <option value="user">User</option>
                          <option value="moderator">Moderator</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <span style={{ padding: '3px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: '600', background: `${statusColor[user.status]}20`, color: statusColor[user.status] }}>
                          {user.status}
                        </span>
                      </td>
                      <td style={{ padding: '0.875rem 1rem', color: '#2563eb', fontWeight: '600', fontSize: '0.875rem' }}>
                        {user.reputation?.points || 0}
                      </td>
                      <td style={{ padding: '0.875rem 1rem', color: '#9ca3af', fontSize: '0.8rem' }}>
                        {formatDate(user.createdAt)}
                      </td>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          {user.status !== 'active' && (
                            <button onClick={() => updateStatus(user._id, 'active')} style={{ padding: '4px 10px', background: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0', borderRadius: '0.375rem', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '500' }}>
                              Activate
                            </button>
                          )}
                          {user.status === 'active' && (
                            <button onClick={() => updateStatus(user._id, 'suspended')} style={{ padding: '4px 10px', background: '#fef3c7', color: '#92400e', border: '1px solid #fde68a', borderRadius: '0.375rem', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '500' }}>
                              Suspend
                            </button>
                          )}
                          {user.status !== 'banned' && (
                            <button onClick={() => updateStatus(user._id, 'banned')} style={{ padding: '4px 10px', background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '0.375rem', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '500' }}>
                              Ban
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', padding: '1rem', borderTop: '1px solid #e5e7eb' }}>
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} style={{ padding: '0.5rem 1rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', background: '#fff', cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? 0.5 : 1 }}>
                Previous
              </button>
              <span style={{ padding: '0.5rem 1rem', color: '#6b7280' }}>Page {page} of {pagination.pages}</span>
              <button onClick={() => setPage(p => Math.min(pagination.pages, p + 1))} disabled={page === pagination.pages} style={{ padding: '0.5rem 1rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', background: '#fff', cursor: page === pagination.pages ? 'not-allowed' : 'pointer', opacity: page === pagination.pages ? 0.5 : 1 }}>
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserManagement;