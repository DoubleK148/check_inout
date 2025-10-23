const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verify JWT token
const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        message: 'Access denied. No token provided.' 
      });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    if (!token) {
      return res.status(401).json({ 
        message: 'Access denied. No token provided.' 
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Check if user still exists and is active
    const user = await User.findById(decoded.userId).select('-password');
    if (!user || !user.isActive) {
      return res.status(401).json({ 
        message: 'Token is no longer valid. User not found or inactive.' 
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        message: 'Invalid token.' 
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        message: 'Token expired.' 
      });
    }
    
    console.error('Auth middleware error:', error);
    res.status(500).json({ 
      message: 'Internal server error during authentication.' 
    });
  }
};

// Check user roles
const checkRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        message: 'Authentication required.' 
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: `Access denied. Required role: ${roles.join(' or ')}` 
      });
    }

    next();
  };
};

// Check if user is admin
const isAdmin = (req, res, next) => {
  return checkRole('admin')(req, res, next);
};

// Check if user is manager or admin
const isManagerOrAdmin = (req, res, next) => {
  return checkRole('manager', 'admin')(req, res, next);
};

// Check if user is employee, manager, or admin
const isEmployeeOrAbove = (req, res, next) => {
  return checkRole('employee', 'manager', 'admin')(req, res, next);
};

// Optional authentication (doesn't fail if no token)
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId).select('-password');
      
      if (user && user.isActive) {
        req.user = user;
      }
    }
    
    next();
  } catch (error) {
    // Continue without authentication if token is invalid
    next();
  }
};

// Check if user can access specific resource
const canAccessResource = (resourceType) => {
  return async (req, res, next) => {
    try {
      const userId = req.user._id;
      const resourceId = req.params.id || req.params.userId;

      // Admin can access everything
      if (req.user.role === 'admin') {
        return next();
      }

      // Manager can access their team's resources
      if (req.user.role === 'manager') {
        // Add logic here to check if resource belongs to manager's team
        // For now, allow access to own resources
        if (resourceId === userId.toString()) {
          return next();
        }
      }

      // Employee can only access their own resources
      if (req.user.role === 'employee') {
        if (resourceId === userId.toString()) {
          return next();
        }
      }

      return res.status(403).json({ 
        message: 'Access denied. You can only access your own resources.' 
      });
    } catch (error) {
      console.error('Resource access check error:', error);
      res.status(500).json({ 
        message: 'Internal server error during resource access check.' 
      });
    }
  };
};

module.exports = {
  verifyToken,
  checkRole,
  isAdmin,
  isManagerOrAdmin,
  isEmployeeOrAbove,
  optionalAuth,
  canAccessResource
};
