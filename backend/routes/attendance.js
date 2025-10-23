const express = require('express');
const router = express.Router();
const {
  checkIn,
  checkOut,
  getTodayStatus,
  getMyRecords,
  getAllRecords,
  getSummary
} = require('../controllers/attendanceController');
const { verifyToken, isManagerOrAdmin, isEmployeeOrAbove } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(verifyToken);

// Employee routes
router.post('/checkin', isEmployeeOrAbove, checkIn);
router.put('/checkout/:attendanceId', isEmployeeOrAbove, checkOut);
router.get('/today-status', isEmployeeOrAbove, getTodayStatus);
router.get('/my-records', isEmployeeOrAbove, getMyRecords);
router.get('/summary', isEmployeeOrAbove, getSummary);

// Manager/Admin routes
router.get('/records', isManagerOrAdmin, getAllRecords);
router.get('/summary/:userId', isManagerOrAdmin, getSummary);

module.exports = router;
