import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './Home.css';

const Home = () => {
  const { isAuthenticated } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalDebates: 0,
    totalTopics: 0,
    activeDebates: 0
  });
  const [trendingTopics, setTrendingTopics] = useState([]);
  const [recentDebates, setRecentDebates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [topicsRes, debatesRes] = await Promise.all([
          axios.get('/api/topics?limit=6'),
          axios.get('/api/debates?limit=6&sort=newest')
        ]);

        setTrendingTopics(topicsRes.data.topics || []);
        setRecentDebates(debatesRes.data.debates || []);

        // Mock stats for demo (in real app, you'd have a stats endpoint)
        setStats({
          totalUsers: 1247,
          totalDebates: 892,
          totalTopics: 156,
          activeDebates: 34
        });
      } catch (error) {
        console.error('Error fetching home data:', error);
        setTrendingTopics([]);
        setRecentDebates([]);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-background">
          <div className="hero-pattern"></div>
        </div>
        <div className="container">
          <div className="hero-content">
            <div className="hero-text">
              <h1 className="hero-title">
                Welcome to <span className="text-primary">Student Dialogue</span>
              </h1>
              <p className="hero-subtitle">
                Engage in structured debates, share ideas, and develop critical thinking skills 
                in a safe and moderated environment designed for academic excellence.
              </p>
              <div className="hero-actions">
                {isAuthenticated ? (
                  <>
                    <Link to="/debates/create" className="btn btn-primary btn-lg">
                      Start a Debate
                    </Link>
                    <Link to="/topics" className="btn btn-outline btn-lg">
                      Browse Topics
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/register" className="btn btn-primary btn-lg">
                      Join the Discussion
                    </Link>
                    <Link to="/debates" className="btn btn-outline btn-lg">
                      Explore Debates
                    </Link>
                  </>
                )}
              </div>
            </div>
            <div className="hero-stats">
              <div className="stat-card">
                <div className="stat-number">{stats.totalUsers.toLocaleString()}</div>
                <div className="stat-label">Active Users</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.totalDebates.toLocaleString()}</div>
                <div className="stat-label">Total Debates</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.totalTopics.toLocaleString()}</div>
                <div className="stat-label">Discussion Topics</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.activeDebates}</div>
                <div className="stat-label">Live Debates</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Why Choose Student Dialogue?</h2>
            <p className="section-subtitle">
              Our platform is designed to foster meaningful discussions and develop critical thinking skills
            </p>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🎯</div>
              <h3 className="feature-title">Structured Debates</h3>
              <p className="feature-description">
                Engage in organized debates with clear rules, time limits, and turn-based arguments 
                that promote thoughtful discourse.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🛡️</div>
              <h3 className="feature-title">Safe Environment</h3>
              <p className="feature-description">
                Our moderation system ensures respectful discussions by preventing toxic behavior 
                and maintaining academic standards.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3 className="feature-title">Real-time Interaction</h3>
              <p className="feature-description">
                Experience live debates with real-time updates, voting, and instant feedback 
                from the community.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🏆</div>
              <h3 className="feature-title">Reputation System</h3>
              <p className="feature-description">
                Build your reputation through quality arguments, earn badges, and climb the 
                leaderboard as you improve your skills.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📚</div>
              <h3 className="feature-title">Diverse Topics</h3>
              <p className="feature-description">
                Explore discussions across technology, science, politics, ethics, education, 
                and many other academic subjects.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">👥</div>
              <h3 className="feature-title">Community Driven</h3>
              <p className="feature-description">
                Join a community of students, educators, and thinkers committed to learning 
                and intellectual growth.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Topics */}
      <section className="trending-topics">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Trending Topics</h2>
            <p className="section-subtitle">
              Join the most popular discussions happening right now
            </p>
          </div>
          <div className="topics-grid">
            {trendingTopics.map(topic => (
              <Link 
                key={topic._id} 
                to={`/topics/${topic._id}`} 
                className="topic-card"
              >
                <div className="topic-header">
                  <span className={`topic-category category-${topic.category.toLowerCase().replace(' ', '-')}`}>
                    {topic.category}
                  </span>
                  <div className="topic-stats">
                    <span className="topic-debates">{topic.statistics.totalDebates} debates</span>
                  </div>
                </div>
                <h3 className="topic-title">{topic.title}</h3>
                <p className="topic-description">{topic.description}</p>
                <div className="topic-footer">
                  <div className="topic-engagement">
                    <span className="engagement-score">
                      {topic.statistics.engagementScore} engagement
                    </span>
                  </div>
                  <div className="topic-trending">
                    <span className="trending-indicator">🔥 Trending</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <div className="section-footer">
            <Link to="/topics" className="btn btn-outline">
              View All Topics
            </Link>
          </div>
        </div>
      </section>

      {/* Recent Debates */}
      <section className="recent-debates">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Recent Debates</h2>
            <p className="section-subtitle">
              Check out the latest debates and join the conversation
            </p>
          </div>
          <div className="debates-list">
            {recentDebates.map(debate => (
              <Link 
                key={debate._id} 
                to={`/debates/${debate._id}`} 
                className="debate-card"
              >
                <div className="debate-header">
                  <div className="debate-meta">
                    <span className={`debate-type type-${debate.type}`}>
                      {debate.type === 'structured' ? 'Structured' : 'Discussion'}
                    </span>
                    <span className={`debate-status status-${debate.status}`}>
                      {debate.status}
                    </span>
                  </div>
                  <div className="debate-topic">
                    <span className="topic-name">{debate.topic.title}</span>
                  </div>
                </div>
                <h3 className="debate-title">{debate.title}</h3>
                <p className="debate-description">{debate.description}</p>
                <div className="debate-footer">
                  <div className="debate-participants">
                    <div className="participant-side for">
                      <span className="side-label">For:</span>
                      <span className="participant-count">{debate.participants.for.length}</span>
                    </div>
                    <div className="participant-side against">
                      <span className="side-label">Against:</span>
                      <span className="participant-count">{debate.participants.against.length}</span>
                    </div>
                  </div>
                  <div className="debate-stats">
                    <span className="argument-count">{debate.arguments.length} arguments</span>
                    <span className="view-count">{debate.statistics.totalViews} views</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <div className="section-footer">
            <Link to="/debates" className="btn btn-outline">
              View All Debates
            </Link>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      {!isAuthenticated && (
        <section className="cta">
          <div className="container">
            <div className="cta-content">
              <h2 className="cta-title">Ready to Join the Conversation?</h2>
              <p className="cta-subtitle">
                Create your account today and start participating in meaningful debates 
                that will enhance your critical thinking skills.
              </p>
              <div className="cta-actions">
                <Link to="/register" className="btn btn-primary btn-lg">
                  Get Started Free
                </Link>
                <Link to="/login" className="btn btn-outline btn-lg">
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;