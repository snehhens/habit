// src/contexts/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const skipUserFetch = useRef(false);

  // Fast Refresh boundary - this file exports both a component and a hook

  useEffect(() => {
    // Skip if we're in the middle of a login/register operation
    if (skipUserFetch.current) {
      console.log('Skipping user fetch - login/register in progress');
      setLoading(false);
      return;
    }
    
    // Only fetch user if we have a token but no user
    if (token && !user) {
      console.log('Fetching current user from token...');
      setLoading(true);
      authApi.getCurrentUser()
        .then(user => {
          console.log('Got user from API:', user);
          // Ensure user id is a string
          const formattedUser = {
            ...user,
            id: user.id ? String(user.id) : user.id
          };
          setUser(formattedUser);
          setLoading(false);
        })
        .catch((error) => {
          console.error('Failed to get current user:', error);
          // Only clear token if it's actually invalid
          if (error.message && (error.message.includes('Session expired') || error.message.includes('Unauthorized') || error.message.includes('401'))) {
            console.log('Token is invalid, clearing...');
            localStorage.removeItem('token');
            setToken(null);
            setUser(null);
          }
          setLoading(false);
        });
    } else if (!token && user) {
      // Token was removed but user still exists - clear user
      console.log('No token but user exists, clearing user');
      setUser(null);
      setLoading(false);
    } else if (!token && !user) {
      // No token and no user - just set loading to false
      console.log('No token, no user - initial state');
      setLoading(false);
    } else if (user && token) {
      // User and token are both set, we're good
      console.log('User and token both set, authenticated');
      setLoading(false);
    }
  }, [token, user]);

  const login = async (credentials) => {
    try {
      console.log('Attempting login for:', credentials.username);
      const response = await authApi.login(credentials);
      console.log('Login response received:', response);
      
      const { token: newToken, user: userData } = response;
      
      if (!newToken || !userData) {
        console.error('Invalid response:', { hasToken: !!newToken, hasUser: !!userData });
        throw new Error('Invalid response from server');
      }
      
      // Ensure user object has proper format (convert id to string if needed)
      const formattedUser = {
        ...userData,
        id: userData.id ? String(userData.id) : userData.id
      };
      
      console.log('Formatted user:', formattedUser);
      
      // Set the skip flag FIRST to prevent useEffect from interfering
      skipUserFetch.current = true;
      console.log('Skip flag set to true');
      
      // Set token first in localStorage, then in state
      localStorage.setItem('token', newToken);
      
      // Set state synchronously - user and token together
      setToken(newToken);
      setUser(formattedUser);
      setLoading(false);
      
      console.log('State updated - user set:', formattedUser);
      console.log('State updated - token saved:', newToken);
      
      // Keep the flag set to prevent useEffect from refetching
      // Reset it after a delay to allow navigation to complete
      setTimeout(() => {
        console.log('Resetting skip flag after login');
        skipUserFetch.current = false;
      }, 3000);
      
      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      skipUserFetch.current = false;
      setLoading(false);
      return { success: false, error: error.message || 'Login failed. Please check your credentials.' };
    }
  };

  const register = async (userData) => {
    try {
      const { token: newToken, user } = await authApi.register(userData);
      // Skip the useEffect fetch since we already have the user
      skipUserFetch.current = true;
      setUser(user);
      localStorage.setItem('token', newToken);
      setToken(newToken);
      setLoading(false);
      // Reset the flag after a moment
      setTimeout(() => {
        skipUserFetch.current = false;
      }, 1000);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const logout = () => {
    skipUserFetch.current = false;
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const isAuthenticated = !!user;
  
  // Debug logging
  useEffect(() => {
    console.log('Auth state changed:', { 
      hasUser: !!user, 
      hasToken: !!token, 
      isAuthenticated, 
      loading,
      userId: user?.id 
    });
  }, [user, token, isAuthenticated, loading]);

  const value = {
    user,
    login,
    register,
    logout,
    loading,
    isAuthenticated
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export { AuthProvider };