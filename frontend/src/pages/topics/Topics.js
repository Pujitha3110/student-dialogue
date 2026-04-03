import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { formatRelativeTime, getCategoryColor } from '../../utils/formatters';
import useDebounce from '../../hooks/useDebounce';

const Topics = () => {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest');
  const [pagination, setPagination] = useState({});

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'Technology', label: 'Technology' },
    { value: 'Science', label: 'Science' },
    { value: 'Politics', label: 'Politics' },
    { value: 'Ethics', label: 'Ethics' },
    { value: 'Education', label: 'Education' },
    { value: 'Open Forum', label: 'Open Forum' }
  ];

  const sortOptions = [
    { value: 'newest', label: 'Newest' },
    { value: 'popular', label: 'Most Popular' }
  ];

  const fetchTopics = useCallback(async () => {
    try {
      setLoading(true);
      const params = { category: selectedCategory, sort: sortBy, limit: 12 };
      const response = await axios.get('/api/topics', { params });
      setTopics(response.data.topics || []);
      setPagination(response.data.pagination || {});
    } catch (error) {
      console.error('Error fetching topics:', error);
      setTopics([]);
      setPagination({});
    } finally {
      setLoading(false);
    }
  }, [debouncedSearchTerm, selectedCategory, sortBy]);

  useEffect(() => {
    fetchTopics();
  }, [fetchTopics]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedCategory !== 'all') params.set('category', selectedCategory);
    if (sortBy !== 'newest') params.set('sort', sortBy);
    setSearchParams(params);
  }, [selectedCategory, sortBy, setSearchParams]);

  return (
    <div className="topics-page">
      <div className="container py-8">
        <div className="page-header mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Discussion Topics</h1>
          <p className="text-lg text-gray-600">
            Explore topics across various categories and join the conversation
          </p>
        </div>

        {/* Filters */}
        <div className="filters-section mb-8">
          <div className="filters-container bg-white rounded-lg shadow p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="form-group">
                <label className="form-label">Search Topics</label>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by title..."
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="form-select"
                >
                  {categories.map(c => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Sort By</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="form-select"
                >
                  {sortOptions.map(o => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Topics Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="spinner"></div>
          </div>
        ) : topics.length === 0 ? (
          <div className="text-center py-12">
            <div style={{ fontSize: '4rem' }}>🔍</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2 mt-4">No topics found</h3>
            <p className="text-gray-600 mb-6">No topics available in this category</p>
          </div>
        ) : (
          <div className="topics-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {topics.map(topic => (
              <Link
                key={topic._id}
                to={`/topics/${topic._id}`}
                style={{ textDecoration: 'none', color: 'inherit' }}
              >
                <div className="card" style={{ height: '100%', transition: 'box-shadow 0.2s', cursor: 'pointer' }}>
                  <div className="card-body">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                      <span
                        className="badge"
                        style={{ backgroundColor: getCategoryColor(topic.category), color: '#fff', padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem' }}
                      >
                        {topic.category}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                        {topic.statistics?.totalDebates || 0} debates
                      </span>
                    </div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: '#111827', marginBottom: '0.5rem' }}>
                      {topic.title}
                    </h3>
                    <p style={{ color: '#6b7280', fontSize: '0.9rem', lineHeight: '1.5', marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {topic.description}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#9ca3af' }}>
                      <span>{topic.statistics?.engagementScore || 0} engagement</span>
                      <span>{formatRelativeTime(topic.createdAt)}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {pagination.pages > 1 && (
          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <span style={{ color: '#6b7280' }}>
              Showing {topics.length} of {pagination.total} topics
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default Topics;