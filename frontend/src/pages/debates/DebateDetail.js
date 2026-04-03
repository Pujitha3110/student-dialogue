import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { formatRelativeTime } from '../../utils/formatters';
import './DebateDetail.css';

const DebateDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [debate, setDebate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [argument, setArgument] = useState('');
  const [selectedSide, setSelectedSide] = useState('for');
  const [posting, setPosting] = useState(false);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchDebate = useCallback(async () => {
    try {
      const res = await axios.get(`/api/debates/${id}`);
      setDebate(res.data.debate);
    } catch {
      setError('Failed to load debate');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchDebate(); }, [fetchDebate]);

  const getUserSide = () => {
    if (!user || !debate) return null;
    if (debate.participants.for.some(p => p.user?._id === user.id || p.user === user.id)) return 'for';
    if (debate.participants.against.some(p => p.user?._id === user.id || p.user === user.id)) return 'against';
    return null;
  };

  const handleJoin = async (side) => {
    if (!isAuthenticated) return navigate('/login');
    setJoining(true);
    setError('');
    try {
      await axios.post(`/api/debates/${id}/join`, { side });
      setSuccess(`You joined the "${side}" side!`);
      fetchDebate();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to join debate');
    } finally {
      setJoining(false);
    }
  };

  const handlePostArgument = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return navigate('/login');
    if (!argument.trim()) return setError('Please write an argument');
    if (argument.trim().length < 10) return setError('Argument must be at least 10 characters');

    setPosting(true);
    setError('');
    try {
      await axios.post(`/api/debates/${id}/arguments`, {
        content: argument.trim(),
        side: selectedSide
      });
      setArgument('');
      setSuccess('Argument posted successfully!');
      fetchDebate();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post argument');
    } finally {
      setPosting(false);
    }
  };

  const handleVote = async (argumentId, voteType) => {
    if (!isAuthenticated) return navigate('/login');
    try {
      const res = await axios.post(`/api/debates/${id}/arguments/${argumentId}/vote`, { voteType });
      // Update argument score locally
      setDebate(prev => ({
        ...prev,
        arguments: prev.arguments.map(arg =>
          arg._id === argumentId
            ? { ...arg, score: res.data.score, votes: { upvotes: Array(res.data.upvotes).fill(null), downvotes: Array(res.data.downvotes).fill(null) } }
            : arg
        )
      }));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to vote');
    }
  };

  const handleReport = async (argumentId) => {
    if (!isAuthenticated) return navigate('/login');
    try {
      await axios.post(`/api/debates/${id}/arguments/${argumentId}/report`, { reason: 'inappropriate' });
      setSuccess('Argument reported to moderators');
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Failed to report argument');
    }
  };

  if (loading) return (
    <div className="debate-loading">
      <div className="spinner"></div>
      <p>Loading debate...</p>
    </div>
  );

  if (!debate) return (
    <div className="container py-8 text-center">
      <h2>Debate not found</h2>
      <button className="btn btn-primary mt-4" onClick={() => navigate('/debates')}>Back to Debates</button>
    </div>
  );

  const userSide = getUserSide();
  const forArgs = debate.arguments.filter(a => a.side === 'for' && !a.isHidden);
  const againstArgs = debate.arguments.filter(a => a.side === 'against' && !a.isHidden);

  return (
    <div className="debate-detail-page">
      <div className="container">

        {/* Header */}
        <div className="debate-header-section">
          <button className="btn btn-secondary btn-sm mb-4" onClick={() => navigate('/debates')}>
            ← Back to Debates
          </button>
          <div className="debate-meta-row">
            <span className={`badge type-${debate.type}`}>{debate.type}</span>
            <span className={`badge status-${debate.status}`}>{debate.status}</span>
            {debate.topic && <span className="topic-tag">{debate.topic.category} · {debate.topic.title}</span>}
          </div>
          <h1 className="debate-title">{debate.title}</h1>
          <p className="debate-description">{debate.description}</p>
          <div className="debate-info-row">
            <span>By <strong>{debate.creator?.username}</strong></span>
            <span>{formatRelativeTime(debate.createdAt)}</span>
            <span>{debate.statistics?.totalViews || 0} views</span>
            <span>{debate.arguments?.length || 0} arguments</span>
          </div>
        </div>

        {/* Alerts */}
        {error && <div className="alert alert-error">{error} <button onClick={() => setError('')}>×</button></div>}
        {success && <div className="alert alert-success">{success}</div>}

        {/* Participants & Join */}
        <div className="participants-section">
          <div className="side-panel for-side">
            <h3 className="side-title for-title">✅ FOR</h3>
            <div className="participants-list">
              {debate.participants.for.length === 0
                ? <p className="no-participants">No participants yet</p>
                : debate.participants.for.map((p, i) => (
                  <span key={i} className="participant-chip">{p.user?.username || 'User'}</span>
                ))
              }
            </div>
            {isAuthenticated && userSide !== 'for' && debate.status !== 'completed' && (
              <button
                className="btn btn-success btn-sm mt-2"
                onClick={() => handleJoin('for')}
                disabled={joining}
              >
                {joining ? 'Joining...' : 'Join FOR side'}
              </button>
            )}
            {userSide === 'for' && <span className="your-side-badge">✓ Your side</span>}
          </div>

          <div className="vs-divider">VS</div>

          <div className="side-panel against-side">
            <h3 className="side-title against-title">❌ AGAINST</h3>
            <div className="participants-list">
              {debate.participants.against.length === 0
                ? <p className="no-participants">No participants yet</p>
                : debate.participants.against.map((p, i) => (
                  <span key={i} className="participant-chip">{p.user?.username || 'User'}</span>
                ))
              }
            </div>
            {isAuthenticated && userSide !== 'against' && debate.status !== 'completed' && (
              <button
                className="btn btn-error btn-sm mt-2"
                onClick={() => handleJoin('against')}
                disabled={joining}
              >
                {joining ? 'Joining...' : 'Join AGAINST side'}
              </button>
            )}
            {userSide === 'against' && <span className="your-side-badge">✓ Your side</span>}
          </div>
        </div>

        {/* Post Argument Form */}
        {isAuthenticated && userSide && debate.status === 'active' && (
          <div className="post-argument-section">
            <h3 className="section-title">Post Your Argument</h3>
            <form onSubmit={handlePostArgument}>
              <div className="side-selector">
                <label className={`side-option ${selectedSide === 'for' ? 'selected-for' : ''}`}>
                  <input
                    type="radio"
                    value="for"
                    checked={selectedSide === 'for'}
                    onChange={() => setSelectedSide('for')}
                    disabled={userSide !== 'for'}
                  />
                  FOR
                </label>
                <label className={`side-option ${selectedSide === 'against' ? 'selected-against' : ''}`}>
                  <input
                    type="radio"
                    value="against"
                    checked={selectedSide === 'against'}
                    onChange={() => setSelectedSide('against')}
                    disabled={userSide !== 'against'}
                  />
                  AGAINST
                </label>
              </div>
              <textarea
                value={argument}
                onChange={(e) => setArgument(e.target.value)}
                placeholder={`Write your argument for the "${userSide}" side... (min 10 characters)`}
                className="form-textarea argument-textarea"
                rows={4}
                maxLength={2000}
              />
              <div className="textarea-footer">
                <span className="char-count">{argument.length}/2000</span>
                <button type="submit" className="btn btn-primary" disabled={posting}>
                  {posting ? 'Posting...' : 'Post Argument'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Not joined message */}
        {isAuthenticated && !userSide && debate.status === 'active' && (
          <div className="join-prompt">
            <p>Join a side above to post arguments in this debate.</p>
          </div>
        )}

        {!isAuthenticated && (
          <div className="join-prompt">
            <p>
              <button className="btn btn-primary btn-sm" onClick={() => navigate('/login')}>Login</button>
              {' '}to join this debate and post arguments.
            </p>
          </div>
        )}

        {/* Arguments Section */}
        <div className="arguments-section">
          <div className="arguments-column for-column">
            <h3 className="column-title for-title">
              ✅ FOR ({forArgs.length})
            </h3>
            {forArgs.length === 0
              ? <div className="empty-args">No arguments yet. Be the first!</div>
              : forArgs.map(arg => (
                <ArgumentCard
                  key={arg._id}
                  arg={arg}
                  currentUser={user}
                  onVote={handleVote}
                  onReport={handleReport}
                  side="for"
                />
              ))
            }
          </div>

          <div className="arguments-column against-column">
            <h3 className="column-title against-title">
              ❌ AGAINST ({againstArgs.length})
            </h3>
            {againstArgs.length === 0
              ? <div className="empty-args">No arguments yet. Be the first!</div>
              : againstArgs.map(arg => (
                <ArgumentCard
                  key={arg._id}
                  arg={arg}
                  currentUser={user}
                  onVote={handleVote}
                  onReport={handleReport}
                  side="against"
                />
              ))
            }
          </div>
        </div>

      </div>
    </div>
  );
};

const ArgumentCard = ({ arg, currentUser, onVote, onReport, side }) => {
  const isOwn = currentUser && (arg.author?._id === currentUser.id || arg.author === currentUser.id);

  return (
    <div className={`argument-card argument-${side}`}>
      <div className="argument-header">
        <div className="argument-author">
          <div className="author-avatar">
            {arg.author?.username?.[0]?.toUpperCase() || 'U'}
          </div>
          <div>
            <span className="author-name">{arg.author?.username || 'Unknown'}</span>
            <span className="argument-time">{formatRelativeTime(arg.createdAt)}</span>
          </div>
        </div>
        <span className={`side-badge side-${side}`}>{side.toUpperCase()}</span>
      </div>

      <p className="argument-content">{arg.content}</p>

      <div className="argument-footer">
        <div className="vote-buttons">
          <button
            className="vote-btn upvote-btn"
            onClick={() => onVote(arg._id, 'upvote')}
            disabled={isOwn}
            title={isOwn ? "Can't vote on your own argument" : 'Upvote'}
          >
            👍 {arg.votes?.upvotes?.length || 0}
          </button>
          <button
            className="vote-btn downvote-btn"
            onClick={() => onVote(arg._id, 'downvote')}
            disabled={isOwn}
            title={isOwn ? "Can't vote on your own argument" : 'Downvote'}
          >
            👎 {arg.votes?.downvotes?.length || 0}
          </button>
          <span className="score-badge">Score: {arg.score || 0}</span>
        </div>
        {!isOwn && currentUser && (
          <button className="report-btn" onClick={() => onReport(arg._id)} title="Report this argument">
            🚩 Report
          </button>
        )}
      </div>
    </div>
  );
};

export default DebateDetail;