import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { formatRelativeTime } from '../../utils/formatters';

const ReportManagement = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: '', type: '' });

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/admin/reports');
      setReports(res.data.reports || []);
    } catch {
      setMessage({ text: 'Failed to load reports', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchReports(); }, [fetchReports]);

  const moderateArgument = async (debateId, argumentId, action) => {
    try {
      await axios.put(`/api/admin/debates/${debateId}/arguments/${argumentId}/moderate`, {
        action,
        reason: 'Violated community guidelines'
      });
      setMessage({ text: `Argument ${action}d successfully`, type: 'success' });
      fetchReports();
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Failed to moderate', type: 'error' });
    }
    setTimeout(() => setMessage({ text: '', type: '' }), 3000);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f9fafb', padding: '2rem 0' }}>
      <div className="container" style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 1rem' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#111827' }}>Report Management</h1>
          <p style={{ color: '#6b7280' }}>Review and moderate reported content</p>
        </div>

        {message.text && (
          <div style={{ padding: '0.75rem 1rem', borderRadius: '0.5rem', marginBottom: '1rem', background: message.type === 'success' ? '#ecfdf5' : '#fef2f2', color: message.type === 'success' ? '#059669' : '#dc2626', border: `1px solid ${message.type === 'success' ? '#a7f3d0' : '#fecaca'}` }}>
            {message.text}
          </div>
        )}

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
            <div className="spinner"></div>
          </div>
        ) : reports.length === 0 ? (
          <div style={{ background: '#fff', borderRadius: '0.75rem', padding: '3rem', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✅</div>
            <h3 style={{ color: '#111827', marginBottom: '0.5rem' }}>No reports to review</h3>
            <p style={{ color: '#6b7280' }}>All content is clean. Great community!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {reports.map((report, i) => (
              <div key={i} style={{ background: '#fff', borderRadius: '0.75rem', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderLeft: '4px solid #dc2626' }}>
                {/* Report Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div>
                    <Link to={`/debates/${report.debateId}`} style={{ color: '#2563eb', fontWeight: '600', textDecoration: 'none', fontSize: '1rem' }}>
                      {report.debateTitle}
                    </Link>
                    <div style={{ fontSize: '0.8rem', color: '#9ca3af', marginTop: '0.25rem' }}>
                      {report.argument.reports.length} report(s) · Argument by @{report.argument.author?.username}
                    </div>
                  </div>
                  <span style={{ padding: '3px 10px', background: '#fef2f2', color: '#dc2626', borderRadius: '12px', fontSize: '0.8rem', fontWeight: '600' }}>
                    🚩 {report.argument.reports.length} Reports
                  </span>
                </div>

                {/* Argument Content */}
                <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '0.5rem', padding: '1rem', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: '600', color: report.argument.side === 'for' ? '#059669' : '#dc2626', textTransform: 'uppercase' }}>
                      {report.argument.side === 'for' ? '✅ FOR' : '❌ AGAINST'}
                    </span>
                    {report.argument.isHidden && (
                      <span style={{ fontSize: '0.75rem', background: '#fef3c7', color: '#92400e', padding: '2px 8px', borderRadius: '10px' }}>Hidden</span>
                    )}
                  </div>
                  <p style={{ color: '#374151', lineHeight: '1.6', margin: 0 }}>{report.argument.content}</p>
                </div>

                {/* Reports List */}
                <div style={{ marginBottom: '1rem' }}>
                  <h4 style={{ fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>Reports:</h4>
                  {report.argument.reports.map((r, j) => (
                    <div key={j} style={{ display: 'flex', gap: '0.5rem', fontSize: '0.8rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                      <span>@{r.reportedBy?.username || 'User'}</span>
                      <span>·</span>
                      <span style={{ color: '#dc2626' }}>{r.reason}</span>
                      <span>·</span>
                      <span>{formatRelativeTime(r.reportedAt)}</span>
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  {!report.argument.isHidden ? (
                    <button
                      onClick={() => moderateArgument(report.debateId, report.argument.id, 'hide')}
                      style={{ padding: '0.5rem 1rem', background: '#fef3c7', color: '#92400e', border: '1px solid #fde68a', borderRadius: '0.375rem', cursor: 'pointer', fontWeight: '500', fontSize: '0.875rem' }}
                    >
                      🙈 Hide Argument
                    </button>
                  ) : (
                    <button
                      onClick={() => moderateArgument(report.debateId, report.argument.id, 'restore')}
                      style={{ padding: '0.5rem 1rem', background: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0', borderRadius: '0.375rem', cursor: 'pointer', fontWeight: '500', fontSize: '0.875rem' }}
                    >
                      👁️ Restore Argument
                    </button>
                  )}
                  <button
                    onClick={() => moderateArgument(report.debateId, report.argument.id, 'delete')}
                    style={{ padding: '0.5rem 1rem', background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '0.375rem', cursor: 'pointer', fontWeight: '500', fontSize: '0.875rem' }}
                  >
                    🗑️ Delete Argument
                  </button>
                  <Link
                    to={`/debates/${report.debateId}`}
                    style={{ padding: '0.5rem 1rem', background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe', borderRadius: '0.375rem', textDecoration: 'none', fontWeight: '500', fontSize: '0.875rem' }}
                  >
                    👁️ View Debate
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportManagement;