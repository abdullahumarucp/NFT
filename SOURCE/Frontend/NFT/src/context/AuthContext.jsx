import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const userData = JSON.parse(localStorage.getItem('user'));
      setUser(userData);
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      setError(null);
      const response = await axios.post('http://localhost:4000/api/v1/user/login', {
        email,
        password
      }, {
        withCredentials: true
      });

      const { user, token } = response.data.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      setUser(user);
      return { success: true };
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred during login');
      return { success: false, error: err.response?.data?.message || 'An error occurred during login' };
    }
  };

  const signup = async (formData) => {
    try {
      setError(null);
      const form = new FormData();
      form.append('fullname', formData.fullName);
      form.append('email', formData.email);
      form.append('password', formData.password);
      if (formData.profile) {
        form.append('profile', formData.profile);
      }

      const response = await axios.post('http://localhost:4000/api/v1/user/signup', form, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        withCredentials: true,
      });

      return { success: true, data: response.data };
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred during signup');
      return { success: false, error: err.response?.data?.message || 'An error occurred during signup' };
    }
  };

  const logout = async () => {
    try {
      // Call logout endpoint to clear server-side session
      await axios.post('http://localhost:4000/api/v1/user/logout', {}, {
        withCredentials: true
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear all local storage items
      localStorage.clear();
      
      // Clear all cookies
      document.cookie.split(";").forEach(function(c) { 
        document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/"); 
      });
      
      // Reset user state
      setUser(null);
    }
  };

  const value = {
    user,
    loading,
    error,
    login,
    signup,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}; 