import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const { user, token, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated && token && user) {
      // Initialize socket connection
      const newSocket = io(process.env.REACT_APP_SERVER_URL || 'http://localhost:5000', {
        auth: {
          token: token
        }
      });

      newSocket.on('connect', () => {
        console.log('Connected to server');
        setSocket(newSocket);
      });

      newSocket.on('disconnect', () => {
        console.log('Disconnected from server');
        setSocket(null);
      });

      newSocket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
      });

      // Handle notifications
      newSocket.on('notification', (notification) => {
        setNotifications(prev => [notification, ...prev.slice(0, 9)]); // Keep last 10
      });

      return () => {
        newSocket.close();
        setSocket(null);
      };
    } else {
      // Clean up socket if not authenticated
      if (socket) {
        socket.close();
        setSocket(null);
      }
    }
  }, [isAuthenticated, token, user]);

  const joinDebate = (debateId) => {
    if (socket) {
      socket.emit('join-debate', debateId);
    }
  };

  const leaveDebate = (debateId) => {
    if (socket) {
      socket.emit('leave-debate', debateId);
    }
  };

  const postArgument = (debateId, content, side) => {
    if (socket) {
      socket.emit('new-argument', { debateId, content, side });
    }
  };

  const voteOnArgument = (debateId, argumentId, voteType) => {
    if (socket) {
      socket.emit('vote-argument', { debateId, argumentId, voteType });
    }
  };

  const startTyping = (debateId) => {
    if (socket) {
      socket.emit('typing-start', debateId);
    }
  };

  const stopTyping = (debateId) => {
    if (socket) {
      socket.emit('typing-stop', debateId);
    }
  };

  const moderateDebate = (debateId, action) => {
    if (socket) {
      socket.emit('debate-control', { debateId, action });
    }
  };

  const addNotification = (notification) => {
    setNotifications(prev => [
      {
        id: Date.now(),
        timestamp: new Date(),
        ...notification
      },
      ...prev.slice(0, 9)
    ]);
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const value = {
    socket,
    onlineUsers,
    notifications,
    joinDebate,
    leaveDebate,
    postArgument,
    voteOnArgument,
    startTyping,
    stopTyping,
    moderateDebate,
    addNotification,
    removeNotification,
    clearNotifications,
    setOnlineUsers
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};