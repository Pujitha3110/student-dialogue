import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import './Leaderboard.css';

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    fetchLeaderboard();
  }, [timeframe, currentPage]);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/users/leaderboard', {
        params: {
          timeframe,
          page: currentPage,
          limit: 20
        }
      });
      
      setLeaderboard(response.data.leaderboard);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTimeframeChange = (newTimeframe) => {
    setTimeframe(newTimeframe);
    setCurrentPage(1);
  };

  const getRankIcon = (rank) => {
    switch (rank) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return `#${rank}`;
    }
  };

  const getRankClass = (rank) => {
    switch (rank) {
      case 1: return 'rank-gold';
      case 2: return 'rank-silver';
      case 3: return 'rank-bronze';
      default: return 'rank-default';
    }
  };

  if (loading && leaderboard.length === 0) {
    return (
      <div className="container py-8">
        <div className="flex items-center justify-center min-h-screen">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="leaderboard-page">
      <div className="container">
        {/* Header */}
        <div className="leaderboard-header">
          <div className="header-content">
            <h1 className="page-title">Leaderboard</h1>
            <p className="page-subtitle">
              Top contributors to our community discussions and debates
            </p>
          </div>
          
          {/* Timeframe Filter */}
          <div className="timeframe-filter">
            <button
              className={`filter-btn ${timeframe === 'all' ? 'active' : ''}`}
              onClick={() => handleTimeframeChange('all')}
            >
              All Time
            </button>
            <button
              className={`filter-btn ${timeframe === 'monthly' ? 'active' : ''}`}
              onClick={() => handleTimeframeChange('monthly')}
            >
              This Month
            </button>
            <button
              className={`filter-btn ${timeframe === 'weekly' ? 'active' : ''}`}
              onClick={() => handleTimeframeChange('weekly')}
            >
              This Week
            </button>
          </div>
        </div>

        {/* Top 3 Podium */}
        {leaderboard.length >= 3 && currentPage === 1 && (
          <div className="podium">
            <div className="podium-container">
              {/* Second Place */}
              <div className="podium-position second">
                <div className="podium-user">
                  <Link to={`/profile/${leaderboard[1]._id}`} className="user-link">
                    <div className="user-avatar">
                      {leaderboard[1].avatar ? (
                        <img src={leaderboard[1].avatar} alt={leaderboard[1].username} />
                      ) : (
                        <span>{leaderboard[1].firstName?.[0]}{leaderboard[1].lastName?.[0]}</span>
                      )}
                    </div>
                    <h3 className="user-name">{leaderboard[1].username}</h3>
                    <p className="user-points">{leaderboard[1].reputation.points} points</p>
                    <span className="user-rank">{leaderboard[1].reputation.rank}</span>
                  </Link>
                </div>
                <div className="podium-base second-place">
                  <span className="position-number">2</span>
                </div>
              </div>

              {/* First Place */}
              <div className="podium-position first">
                <div className="podium-crown">👑</div>
                <div className="podium-user">
                  <Link to={`/profile/${leaderboard[0]._id}`} className="user-link">
                    <div className="user-avatar champion">
                      {leaderboard[0].avatar ? (
                        <img src={leaderboard[0].avatar} alt={leaderboard[0].username} />
                      ) : (
                        <span>{leaderboard[0].firstName?.[0]}{leaderboard[0].lastName?.[0]}</span>
                      )}
                    </div>
                    <h3 className="user-name">{leaderboard[0].username}</h3>
                    <p className="user-points">{leaderboard[0].reputation.points} points</p>
                    <span className="user-rank">{leaderboard[0].reputation.rank}</span>
                  </Link>
                </div>
                <div className="podium-base first-place">
                  <span className="position-number">1</span>
                </div>
              </div>

              {/* Third Place */}
              <div className="podium-position third">
                <div className="podium-user">
                  <Link to={`/profile/${leaderboard[2]._id}`} className="user-link">
                    <div className="user-avatar">
                      {leaderboard[2].avatar ? (
                        <img src={leaderboard[2].avatar} alt={leaderboard[2].username} />
                      ) : (
                        <span>{leaderboard[2].firstName?.[0]}{leaderboard[2].lastName?.[0]}</span>
                      )}
                    </div>
                    <h3 className="user-name">{leaderboard[2].username}</h3>
                    <p className="user-points">{leaderboard[2].reputation.points} points</p>
                    <span className="user-rank">{leaderboard[2].reputation.rank}</span>
                  </Link>
                </div>
                <div className="podium-base third-place">
                  <span className="position-number">3</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Full Leaderboard Table */}
        <div className="leaderboard-table">
          <div className="table-header">
            <h2 className="table-title">
              {timeframe === 'all' ? 'All Time Rankings' : 
               timeframe === 'monthly' ? 'Monthly Rankings' : 'Weekly Rankings'}
            </h2>
          </div>

          <div className="table-container">
            <table className="leaderboard-list">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>User</th>
                  <th>Reputation</th>
                  <th>Debates</th>
                  <th>Win Rate</th>
                  <th>Arguments</th>
                  <th>Badges</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((user, index) => (
                  <tr key={user._id} className={`leaderboard-row ${getRankClass(user.rank)}`}>
                    <td className="rank-cell">
                      <span className="rank-indicator">
                        {getRankIcon(user.rank)}
                      </span>
                    </td>
                    <td className="user-cell">
                      <Link to={`/profile/${user._id}`} className="user-info">
                        <div className="user-avatar-small">
                          {user.avatar ? (
                            <img src={user.avatar} alt={user.username} />
                          ) : (
                            <span>{user.firstName?.[0]}{user.lastName?.[0]}</span>
                          )}
                        </div>
                        <div className="user-details">
                          <span className="username">{user.username}</span>
                          <span className="user-title">{user.reputation.rank}</span>
                        </div>
                      </Link>
                    </td>
                    <td className="reputation-cell">
                      <div className="reputation-info">
                        <span className="points">{user.reputation.points.toLocaleString()}</span>
                        <span className="points-label">points</span>
                      </div>
                    </td>
                    <td className="debates-cell">
                      <div className="debate-stats">
                        <span className="total-debates">{user.statistics.totalDebates}</span>
                        <div className="debate-breakdown">
                          <span className="wins text-success">{user.statistics.debatesWon}W</span>
                          <span className="losses text-error">
                            {user.statistics.totalDebates - user.statistics.debatesWon}L
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="winrate-cell">
                      <div className="win-rate">
                        {user.statistics.totalDebates > 0 ? (
                          <>
                            <span className="percentage">
                              {Math.round((user.statistics.debatesWon / user.statistics.totalDebates) * 100)}%
                            </span>
                            <div className="win-rate-bar">
                              <div 
                                className="win-rate-fill"
                                style={{
                                  width: `${(user.statistics.debatesWon / user.statistics.totalDebates) * 100}%`
                                }}
                              ></div>
                            </div>
                          </>
                        ) : (
                          <span className="no-data">-</span>
                        )}
                      </div>
                    </td>
                    <td className="arguments-cell">
                      <span className="argument-count">{user.statistics.argumentsPosted}</span>
                    </td>
                    <td className="badges-cell">
                      <div className="badge-list">
                        {user.badges.slice(0, 3).map((badge, badgeIndex) => (
                          <span 
                            key={badgeIndex} 
                            className="badge badge-sm"
                            title={badge.description}
                          >
                            {badge.name}
                          </span>
                        ))}
                        {user.badges.length > 3 && (
                          <span className="badge-more">+{user.badges.length - 3}</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="pagination">
              <button
                className={`pagination-item ${currentPage === 1 ? 'disabled' : ''}`}
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Previous
              </button>
              
              {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                const page = i + 1;
                return (
                  <button
                    key={page}
                    className={`pagination-item ${currentPage === page ? 'active' : ''}`}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                );
              })}
              
              <button
                className={`pagination-item ${currentPage === pagination.pages ? 'disabled' : ''}`}
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === pagination.pages}
              >
                Next
              </button>
            </div>
          )}
        </div>

        {/* Stats Summary */}
        <div className="stats-summary">
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-icon">👥</div>
              <div className="stat-info">
                <span className="stat-number">{pagination.total}</span>
                <span className="stat-label">Total Users</span>
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-icon">🏆</div>
              <div className="stat-info">
                <span className="stat-number">
                  {leaderboard[0]?.reputation.points.toLocaleString() || 0}
                </span>
                <span className="stat-label">Top Score</span>
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-icon">📈</div>
              <div className="stat-info">
                <span className="stat-number">
                  {Math.round(leaderboard.reduce((sum, user) => sum + user.reputation.points, 0) / leaderboard.length) || 0}
                </span>
                <span className="stat-label">Average Score</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;