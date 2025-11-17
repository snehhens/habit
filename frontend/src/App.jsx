// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Header from './components/common/Header';
import Login from './pages/Login';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard';
import Analytics from './pages/Analytics';
import Insights from './pages/Insights';
import './App.css';
import Habits from './pages/Habit.jsx';
import { Toaster } from 'react-hot-toast';


const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading, user, token } = useAuth();
  const hasToken = !!token || !!localStorage.getItem('token');
  
  console.log('ProtectedRoute check:', { 
    isAuthenticated, 
    loading, 
    hasUser: !!user, 
    hasToken,
    hasTokenInState: !!token,
    userId: user?.id 
  });
  
  // Show loading while checking authentication
  if (loading) {
    console.log('ProtectedRoute: Still loading...');
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }
  
  // If we have a token but no user yet, wait a bit for user to load
  if (hasToken && !user && !loading) {
    console.log('ProtectedRoute: Has token but no user, waiting for user to load...');
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }
  
  // If authenticated (has user), allow access
  if (isAuthenticated && user) {
    console.log('ProtectedRoute: Authenticated, allowing access');
    return children;
  }
  
  // Not authenticated and no token - redirect to login
  if (!hasToken) {
    console.log('ProtectedRoute: No token, redirecting to login');
    return <Navigate to="/login" replace />;
  }
  
  // Has token but not authenticated - might be loading, show loading
  console.log('ProtectedRoute: Has token but not authenticated, showing loading...');
  return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }
  
  return !isAuthenticated ? children : <Navigate to="/dashboard" />;
};

function AppContent() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      {isAuthenticated && <Header />}
      <main className={isAuthenticated ? 'pt-16' : ''}>
        <Routes>
          <Route path="/login" element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          } />
          <Route path="/register" element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          } />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/habits" element={
            <ProtectedRoute>
              <Habits />
            </ProtectedRoute>
          } />
          <Route path="/analytics" element={
            <ProtectedRoute>
              <Analytics />
            </ProtectedRoute>
          } />
          <Route path="/insights" element={
            <ProtectedRoute>
              <Insights />
            </ProtectedRoute>
          } />
          <Route path="/" element={<Navigate to="/dashboard" />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
         <Toaster position="top-right" />
      </AuthProvider>
    </Router>
  );
}

export default App;