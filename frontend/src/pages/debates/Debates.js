import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { formatRelativeTime } from '../../utils/formatters';
import './Debates.css';

const Debates = () => {
  const [debates, setDebates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  const fetchDebates = useCallback(async () => {
    try {
      setLoading(true);
      const params = { status: selectedStatus, type: selectedType, sort: sortBy, limit: 20 };
      const response = await axios.get('/api/debates', { params });
      setDebates(response.data.debates || []);
    } catch (error) {
      console.error('Error fetching debates:', error);
      setDebates([]);
    } finally {
      setLoading(false);
    }
  }, [selectedStatus, selectedType, sortBy]);

  useEffect(() => {
    fetchDebates();
  }, [fetchDebates]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'status-active';
      case 'waiting': return 'status-waiting';
      case 'completed': return 'status-completed';
      default: return 'status-default';
    }
  };

  const getTypeColor = (type) => {
    return type === 'structured' ? 'type-structured' : 'type-discussion';
  };

  if (loading) {
    return (
      <div className="container py-8">
        <div className="flex items-center justify-center min-h-screen">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="debates-page">
      <div className="container py-8">
        {/* Header */}
        <div className="page-header mb-8">
          <div className="header-content">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Debates</h1>
            <p className="text-lg text-gray-600">
              Join active debates or start your own discussion
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="filters-section mb-8">
          <div className="filters-container bg-white rounded-lg shadow p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Status Filter */}
              <div className="form-group">
                <label className="form-label">Status</label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="form-select"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="waiting">Waiting</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              {/* Type Filter */}
              <div className="form-group">
                <label className="form-label">Type</label>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="form-select"
                >
                  <option value="all">All Types</option>
                  <option value="structured">Structured</option>
                  <option value="discussion">Discussion</option>
                </select>
              </div>

              {/* Sort */}
              <div className="form-group">
                <label className="form-label">Sort By</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="form-select"
                >
                  <option value="newest">Newest</option>
                  <option value="popular">Most Popular</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Debates List */}
        {debates.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">💬</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No debates found</h3>
            <p className="text-gray-600 mb-6">
              Be the first to start a debate!
            </p>
            <Link to="/debates/create" className="btn btn-primary">
              Create Debate
            </Link>
          </div>
        ) : (
          <div className="debates-list">
            {debates.map(debate => (
              <Link
                key={debate._id}
                to={`/debates/${debate._id}`}
                className="debate-card card hover:shadow-lg transition-shadow"
              >
                <div className="card-body">
                  {/* Header */}
                  <div className="debate-header flex justify-between items-start mb-3 flex-wrap gap-2">
                    <div className="debate-meta flex gap-2 items-center">
                      <span className={`badge ${getTypeColor(debate.type)}`}>
                        {debate.type === 'structured' ? 'Structured' : 'Discussion'}
                      </span>
                      <span className={`badge ${getStatusColor(debate.status)}`}>
                        {debate.status}
                      </span>
                    </div>
                    <div className="debate-topic text-sm text-gray-500">
                      {debate.topic?.category}
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className="debate-title text-xl font-semibold text-gray-900 mb-2">
                    {debate.title}
                  </h3>

                  {/* Description */}
                  <p className="debate-description text-gray-600 mb-4 line-clamp-2">
                    {debate.description}
                  </p>

                  {/* Topic */}
                  <div className="debate-topic-link mb-4">
                    <span className="text-sm text-gray-500">Topic: </span>
                    <span className="text-sm font-medium text-primary-color">
                      {debate.topic?.title}
                    </span>
                  </div>

                  {/* Footer */}
                  <div className="debate-footer flex justify-between items-center flex-wrap gap-4">
                    {/* Participants */}
                    <div className="debate-participants flex gap-4">
                      <div className="participant-side for">
                        <span className="side-label text-success font-medium">For:</span>
                        <span className="participant-count ml-1 font-semibold">
                          {debate.participants?.for?.length || 0}
                        </span>
                      </div>
                      <div className="participant-side against">
                        <span className="side-label text-error font-medium">Against:</span>
                        <span className="participant-count ml-1 font-semibold">
                          {debate.participants?.against?.length || 0}
                        </span>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="debate-stats flex gap-4 text-sm text-gray-500">
                      <span>{debate.arguments?.length || 0} arguments</span>
                      <span>{debate.statistics?.totalViews || 0} views</span>
                      <span>{formatRelativeTime(debate.createdAt)}</span>
                    </div>
                  </div>

                  {/* Creator */}
                  <div className="debate-creator mt-3 pt-3 border-t border-gray-200">
                    <span className="text-sm text-gray-500">
                      Created by{' '}
                      <span className="font-medium text-gray-700">
                        {debate.creator?.username || 'Unknown'}
                      </span>
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Debates;