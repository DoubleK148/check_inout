const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  toggleUserStatus,
  resetPassword,
  getUserStats,
  getDashboardStats
} = require('../controllers/userController');
const { verifyToken, isManagerOrAdmin, isAdmin, canAccessResource } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(verifyToken);

// Dashboard stats (Manager/Admin only)
router.get('/dashboard/stats', isManagerOrAdmin, getDashboardStats);

// User management routes
router.get('/', isManagerOrAdmin, getUsers);
router.get('/:id', isManagerOrAdmin, getUserById);
router.get('/:id/stats', isManagerOrAdmin, getUserStats);

// Admin only routes
router.post('/', isAdmin, createUser);
router.put('/:id', isManagerOrAdmin, canAccessResource('user'), updateUser);
router.delete('/:id', isAdmin, deleteUser);
router.put('/:id/toggle-status', isAdmin, toggleUserStatus);
router.put('/:id/reset-password', isAdmin, resetPassword);

module.exports = router;
