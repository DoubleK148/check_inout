const express = require('express');
const router = express.Router();
const {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  getProjectsNearLocation,
  getProjectStats
} = require('../controllers/projectController');
const { verifyToken, isManagerOrAdmin, isAdmin, isEmployeeOrAbove } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(verifyToken);

// Public routes (for employees to see available projects)
router.get('/', isEmployeeOrAbove, getProjects);
router.get('/nearby', isEmployeeOrAbove, getProjectsNearLocation);
router.get('/:id/stats', isManagerOrAdmin, getProjectStats);
router.get('/:id', isEmployeeOrAbove, getProjectById);

// Manager/Admin routes
router.post('/', isManagerOrAdmin, createProject);
router.put('/:id', isManagerOrAdmin, updateProject);
router.delete('/:id', isAdmin, deleteProject);

module.exports = router;
