import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ProtectedRoute from './components/auth/ProtectedRoute';
import AdminRoute from './components/auth/AdminRoute';
import ModeratorRoute from './components/auth/ModeratorRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Profile from './pages/user/Profile';
import EditProfile from './pages/user/EditProfile';
import Topics from './pages/topics/Topics';
import TopicDetail from './pages/topics/TopicDetail';
import CreateTopic from './pages/topics/CreateTopic';
import Debates from './pages/debates/Debates';
import DebateDetail from './pages/debates/DebateDetail';
import CreateDebate from './pages/debates/CreateDebate';
import Leaderboard from './pages/Leaderboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import ReportManagement from './pages/admin/ReportManagement';
import Analytics from './pages/admin/Analytics';

import './styles/App.css';

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <div className="App">
            <Navbar />
            <main className="main-content">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/topics" element={<Topics />} />
                <Route path="/topics/:id" element={<TopicDetail />} />
                <Route path="/debates" element={<Debates />} />
                <Route path="/debates/:id" element={<DebateDetail />} />
                <Route path="/leaderboard" element={<Leaderboard />} />
                <Route path="/profile/:id" element={<Profile />} />

                {/* Protected Routes */}
                <Route path="/profile/edit" element={
                  <ProtectedRoute>
                    <EditProfile />
                  </ProtectedRoute>
                } />
                <Route path="/debates/create" element={
                  <ProtectedRoute>
                    <CreateDebate />
                  </ProtectedRoute>
                } />

                {/* Moderator Routes */}
                <Route path="/topics/create" element={
                  <ModeratorRoute>
                    <CreateTopic />
                  </ModeratorRoute>
                } />

                {/* Admin Routes */}
                <Route path="/admin" element={
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                } />
                <Route path="/admin/users" element={
                  <AdminRoute>
                    <UserManagement />
                  </AdminRoute>
                } />
                <Route path="/admin/reports" element={
                  <ModeratorRoute>
                    <ReportManagement />
                  </ModeratorRoute>
                } />
                <Route path="/admin/analytics" element={
                  <AdminRoute>
                    <Analytics />
                  </AdminRoute>
                } />

                {/* Catch all route */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;