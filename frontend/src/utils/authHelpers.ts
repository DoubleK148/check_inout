// Helper functions for authentication
import type { User } from '../types/User';

export const hasRole = (user: User | null, roles: string[]): boolean => {
  return user ? roles.includes(user.role) : false;
};

export const isAdmin = (user: User | null): boolean => {
  return hasRole(user, ['admin']);
};

export const isManager = (user: User | null): boolean => {
  return hasRole(user, ['manager', 'admin']);
};

export const isEmployee = (user: User | null): boolean => {
  return hasRole(user, ['employee']);
};

export const canManageUsers = (user: User | null): boolean => {
  return hasRole(user, ['admin']);
};

export const canViewReports = (user: User | null): boolean => {
  return hasRole(user, ['manager', 'admin']);
};
