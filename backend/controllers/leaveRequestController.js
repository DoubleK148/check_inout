const LeaveRequest = require('../models/LeaveRequest');
const User = require('../models/User');
const Attendance = require('../models/Attendance');

// Create leave request
const createLeaveRequest = async (req, res) => {
  try {
    const {
      leaveType,
      startDate,
      endDate,
      reason,
      isHalfDay,
      halfDayType,
      emergencyContact,
      workHandover,
      attachments
    } = req.body;

    const userId = req.user._id;

    // Validate required fields
    if (!leaveType || !startDate || !endDate || !reason) {
      return res.status(400).json({
        success: false,
        message: 'Leave type, dates, and reason are required'
      });
    }

    // Check for date overlap with existing approved leave
    const overlappingLeave = await LeaveRequest.checkDateOverlap(
      userId,
      new Date(startDate),
      new Date(endDate)
    );

    if (overlappingLeave) {
      return res.status(400).json({
        success: false,
        message: 'You already have approved leave during this period',
        overlappingLeave: {
          id: overlappingLeave._id,
          dateRange: overlappingLeave.formattedDateRange,
          type: overlappingLeave.leaveTypeVN
        }
      });
    }

    // Create leave request
    const leaveRequest = new LeaveRequest({
      userId,
      leaveType,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      reason,
      isHalfDay: isHalfDay || false,
      halfDayType: isHalfDay ? halfDayType : undefined,
      emergencyContact,
      workHandover,
      attachments: attachments || []
    });

    await leaveRequest.save();
    await leaveRequest.populate('userId', 'fullName employeeId department');

    res.status(201).json({
      success: true,
      message: 'Leave request submitted successfully',
      data: leaveRequest
    });
  } catch (error) {
    console.error('Create leave request error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating leave request',
      error: error.message
    });
  }
};

// Get user's leave requests
const getUserLeaveRequests = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, year } = req.query;
    const userId = req.user._id;

    const query = { userId };
    
    if (status) {
      query.status = status;
    }
    
    if (year) {
      const startOfYear = new Date(year, 0, 1);
      const endOfYear = new Date(year, 11, 31);
      query.startDate = { $gte: startOfYear, $lte: endOfYear };
    }

    const leaveRequests = await LeaveRequest.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await LeaveRequest.countDocuments(query);

    res.json({
      success: true,
      data: leaveRequests,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalRecords: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get user leave requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching leave requests',
      error: error.message
    });
  }
};

// Get all leave requests (for managers)
const getAllLeaveRequests = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      status, 
      userId, 
      leaveType,
      startDate,
      endDate 
    } = req.query;

    const query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (userId) {
      query.userId = userId;
    }
    
    if (leaveType) {
      query.leaveType = leaveType;
    }
    
    if (startDate || endDate) {
      query.startDate = {};
      if (startDate) query.startDate.$gte = new Date(startDate);
      if (endDate) query.startDate.$lte = new Date(endDate);
    }

    const leaveRequests = await LeaveRequest.find(query)
      .populate('userId', 'fullName employeeId department position')
      .populate('approvedBy', 'fullName employeeId')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await LeaveRequest.countDocuments(query);

    res.json({
      success: true,
      data: leaveRequests,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalRecords: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get all leave requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching leave requests',
      error: error.message
    });
  }
};

// Approve leave request
const approveLeaveRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const managerId = req.user._id;

    const leaveRequest = await LeaveRequest.findById(requestId)
      .populate('userId', 'fullName employeeId');

    if (!leaveRequest) {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found'
      });
    }

    if (leaveRequest.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Leave request is not pending'
      });
    }

    // Update leave request
    leaveRequest.status = 'approved';
    leaveRequest.approvedBy = managerId;
    leaveRequest.approvedAt = new Date();

    await leaveRequest.save();

    // Create attendance records for approved leave days
    await createAttendanceForLeave(leaveRequest);

    res.json({
      success: true,
      message: 'Leave request approved successfully',
      data: leaveRequest
    });
  } catch (error) {
    console.error('Approve leave request error:', error);
    res.status(500).json({
      success: false,
      message: 'Error approving leave request',
      error: error.message
    });
  }
};

// Reject leave request
const rejectLeaveRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { rejectionReason } = req.body;
    const managerId = req.user._id;

    const leaveRequest = await LeaveRequest.findById(requestId)
      .populate('userId', 'fullName employeeId');

    if (!leaveRequest) {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found'
      });
    }

    if (leaveRequest.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Leave request is not pending'
      });
    }

    // Update leave request
    leaveRequest.status = 'rejected';
    leaveRequest.approvedBy = managerId;
    leaveRequest.approvedAt = new Date();
    leaveRequest.rejectionReason = rejectionReason;

    await leaveRequest.save();

    res.json({
      success: true,
      message: 'Leave request rejected',
      data: leaveRequest
    });
  } catch (error) {
    console.error('Reject leave request error:', error);
    res.status(500).json({
      success: false,
      message: 'Error rejecting leave request',
      error: error.message
    });
  }
};

// Cancel leave request (by user)
const cancelLeaveRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const userId = req.user._id;

    const leaveRequest = await LeaveRequest.findOne({
      _id: requestId,
      userId
    });

    if (!leaveRequest) {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found'
      });
    }

    if (leaveRequest.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending leave requests can be cancelled'
      });
    }

    // Update leave request
    leaveRequest.status = 'cancelled';
    await leaveRequest.save();

    res.json({
      success: true,
      message: 'Leave request cancelled successfully',
      data: leaveRequest
    });
  } catch (error) {
    console.error('Cancel leave request error:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling leave request',
      error: error.message
    });
  }
};

// Get leave summary for user
const getLeaveSummary = async (req, res) => {
  try {
    const { year } = req.query;
    const userId = req.user._id;
    const currentYear = year ? parseInt(year) : new Date().getFullYear();

    const summary = await LeaveRequest.getUserLeaveSummary(userId, currentYear);

    res.json({
      success: true,
      data: {
        year: currentYear,
        summary
      }
    });
  } catch (error) {
    console.error('Get leave summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching leave summary',
      error: error.message
    });
  }
};

// Helper function to create attendance records for approved leave
const createAttendanceForLeave = async (leaveRequest) => {
  try {
    const { userId, startDate, endDate, leaveType, isHalfDay, halfDayType } = leaveRequest;
    
    const currentDate = new Date(startDate);
    const endDateObj = new Date(endDate);
    
    while (currentDate <= endDateObj) {
      // Skip weekends (optional - you can remove this if you want to include weekends)
      if (currentDate.getDay() !== 0 && currentDate.getDay() !== 6) {
        // Check if attendance record already exists for this date
        const existingAttendance = await Attendance.findOne({
          userId,
          date: {
            $gte: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate()),
            $lt: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + 1)
          }
        });

        if (!existingAttendance) {
          // Create attendance record for leave
          const attendance = new Attendance({
            userId,
            projectId: null, // No project for leave days
            date: new Date(currentDate),
            checkinTime: null,
            checkoutTime: null,
            status: 'on_leave',
            leaveType,
            isHalfDay,
            halfDayType,
            workDuration: isHalfDay ? 4 : 8, // 4 hours for half day, 8 hours for full day
            checkinNote: `Nghỉ phép: ${leaveRequest.leaveType}`
          });

          await attendance.save();
        }
      }
      
      currentDate.setDate(currentDate.getDate() + 1);
    }
  } catch (error) {
    console.error('Error creating attendance for leave:', error);
  }
};

module.exports = {
  createLeaveRequest,
  getUserLeaveRequests,
  getAllLeaveRequests,
  approveLeaveRequest,
  rejectLeaveRequest,
  cancelLeaveRequest,
  getLeaveSummary
};

