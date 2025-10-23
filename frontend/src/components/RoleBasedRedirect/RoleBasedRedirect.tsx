import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const RoleBasedRedirect: React.FC = () => {
  const { user } = useAuth();

  // Redirect based on user role
  switch (user?.role) {
    case 'manager':
      return <Navigate to="/manager-dashboard" replace />;
    case 'admin':
      return <Navigate to="/dashboard" replace />;
    case 'employee':
    default:
      return <Navigate to="/checkin" replace />;
  }
};

export default RoleBasedRedirect;




