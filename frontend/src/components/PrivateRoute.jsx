/**
 * @fileoverview PrivateRoute component to guard routes based on auth state and roles.
 */

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

/**
 * PrivateRoute component.
 * @param {Object} props
 * @param {React.ReactNode} props.children
 * @param {string[]} [props.roles] Optional roles allowed to access the route.
 * @return {React.JSX.Element}
 */
export const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-600" />
      </div>
    );
  }

  if (!user) {
    // Redirect to login but save the current location they were trying to access
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    // User role not authorized
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};
