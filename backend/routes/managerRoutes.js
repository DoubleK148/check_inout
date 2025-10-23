const express = require('express');
const router = express.Router();
const { managerAuth } = require('../middleware/managerAuth');
const {
  getAllUsers,
  getAllAttendanceRecords,
  getAllProjects,
  getManagerDashboard,
  getUserDetails
} = require('../controllers/managerController');

// All routes require Manager or Admin role
router.use(managerAuth);

// Dashboard
router.get('/dashboard', getManagerDashboard);

// Users management (view only)
router.get('/users', getAllUsers);
router.get('/users/:userId', getUserDetails);

// Attendance records (view only)
router.get('/attendance', getAllAttendanceRecords);

// Projects (view only)
router.get('/projects', getAllProjects);

module.exports = router;
