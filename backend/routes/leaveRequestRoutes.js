const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const { managerAuth } = require('../middleware/managerAuth');
const {
  createLeaveRequest,
  getUserLeaveRequests,
  getAllLeaveRequests,
  approveLeaveRequest,
  rejectLeaveRequest,
  cancelLeaveRequest,
  getLeaveSummary
} = require('../controllers/leaveRequestController');

// User routes (require authentication)
router.use(verifyToken);

// Create leave request
router.post('/', createLeaveRequest);

// Get user's own leave requests
router.get('/my-requests', getUserLeaveRequests);

// Get leave summary for user
router.get('/summary', getLeaveSummary);

// Cancel own leave request
router.put('/:requestId/cancel', cancelLeaveRequest);

// Manager routes (require manager or admin role)
router.use(managerAuth);

// Get all leave requests (for managers)
router.get('/', getAllLeaveRequests);

// Approve leave request
router.put('/:requestId/approve', approveLeaveRequest);

// Reject leave request
router.put('/:requestId/reject', rejectLeaveRequest);

module.exports = router;
