/**
 * @fileoverview AuthContext provides authentication state and actions.
 */

/* eslint-disable react-refresh/only-export-components */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API_AUTH = 'http://localhost:5000/api/auth';

/**
 * @typedef {Object} User
 * @property {number} id
 * @property {string} username
 * @property {string} role
 * @property {string} [token]
 */

/**
 * @typedef {Object} AuthContextType
 * @property {User|null} user
 * @property {boolean} loading
 * @property {function(Object): Promise<User>} login
 * @property {function(Object): Promise<User>} register
 * @property {function(): void} logout
 */

/** @type {React.Context<AuthContextType|undefined>} */
const AuthContext = createContext(undefined);

/**
 * AuthProvider component that wraps the app and provides auth state.
 * @param {Object} props
 * @param {React.ReactNode} props.children
 * @return {React.JSX.Element}
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        return JSON.parse(savedUser);
      } catch {
        localStorage.removeItem('user');
      }
    }
    return null;
  });
  const [loading, setLoading] = useState(true);

  /**
   * Logs out the current user.
   */
  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
  }, []);

  // Validar sesión al cargar
  useEffect(() => {
    const validateSession = async () => {
      if (user?.token) {
        try {
          axios.defaults.headers.common['Authorization'] = `Bearer ${user.token}`;
          const res = await axios.get('http://localhost:5000/api/auth/me');
          // Actualizar datos del usuario con los nombres exactos del backend
          const updated = { 
            ...user, 
            credits: res.data.creditos, 
            role: res.data.rol, // 'administrador' o 'cliente'
            username: res.data.nombre_usuario 
          };
          setUser(updated);
          localStorage.setItem('user', JSON.stringify(updated));
        } catch {
          logout();
        }
      }
      setLoading(false);
    };
    validateSession();
  }, [logout]);

  /**
   * Logs in a user with credentials.
   * @param {Object} credentials
   * @return {Promise<User>}
   */
  const login = async (credentials) => {
    setLoading(true);
    try {
      const response = await axios.post(`${API_AUTH}/login`, {
        correo: credentials.email, 
        contrasena: credentials.password
      });
      
      const token = response.data.token_acceso;
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      // Fetch full user data to get credits
      const meResponse = await axios.get(`${API_AUTH}/me`);
      
      const userData = {
        id: meResponse.data.id,
        username: meResponse.data.nombre_usuario,
        role: meResponse.data.rol,
        credits: meResponse.data.creditos,
        token: token
      };
      
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      return userData;
    } catch (err) {
      throw err.response?.data?.error ? new Error(err.response.data.error) : err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Registers a new user.
   * @param {Object} userData
   * @return {Promise<User>}
   */
  const register = async (userData) => {
    setLoading(true);
    try {
      await axios.post(`${API_AUTH}/registro`, {
        nombre_usuario: userData.username,
        correo: userData.email,
        contrasena: userData.password
      });
      
      // Auto-login after registration
      return login({
        email: userData.email,
        password: userData.password
      });
    } catch (err) {
      throw err.response?.data?.error ? new Error(err.response.data.error) : err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Refresca los datos del usuario desde el backend (para actualizar créditos, etc)
   */
  const refreshUser = async () => {
    if (!user?.token) return;
    try {
      const response = await axios.get('http://localhost:5000/api/auth/me');
      const updatedUser = {
        ...user,
        credits: response.data.creditos,
        role: response.data.rol,
        username: response.data.nombre_usuario
      };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (err) {
      console.error('Error al refrescar usuario', err);
    }
  };

  // Interceptor para manejar tokens expirados o inválidos
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response && error.response.status === 401) {
          logout();
        }
        return Promise.reject(error);
      }
    );

    return () => axios.interceptors.response.eject(interceptor);
  }, [logout]);

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Hook to use the auth context.
 * @return {AuthContextType}
 * @throws {Error} If used outside of AuthProvider.
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};