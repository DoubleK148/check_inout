const Attendance = require('../models/Attendance');
const Project = require('../models/Project');
const User = require('../models/User');
const { uploadToCloudinary } = require('../config/cloudinary');

// Check-in function
const checkIn = async (req, res) => {
  try {
    // Check if user is manager - managers don't need to check in
    if (req.user.role === 'manager') {
      return res.status(403).json({
        message: 'Managers do not need to check in/out'
      });
    }

    const {
      projectId,
      checkinLocation,
      checkinPhoto,
      checkinNote,
      deviceInfo
    } = req.body;

    const userId = req.user._id;
    const currentDate = new Date();

    // Validate required fields
    if (!projectId || !checkinLocation || !checkinPhoto) {
      return res.status(400).json({
        message: 'Project ID, location, and photo are required'
      });
    }

    // Check if user has already checked in today
    const existingAttendance = await Attendance.hasCheckedInToday(userId, currentDate);
    if (existingAttendance) {
      return res.status(400).json({
        message: 'You have already checked in today',
        existingAttendance: {
          id: existingAttendance._id,
          checkinTime: existingAttendance.checkinTime,
          projectId: existingAttendance.projectId
        }
      });
    }

    // Check if user is on approved leave today
    const LeaveRequest = require('../models/LeaveRequest');
    const todayStart = new Date(currentDate);
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(currentDate);
    todayEnd.setHours(23, 59, 59, 999);

    const approvedLeave = await LeaveRequest.findOne({
      userId,
      status: 'approved',
      startDate: { $lte: todayEnd },
      endDate: { $gte: todayStart }
    });

    if (approvedLeave) {
      return res.status(400).json({
        message: 'You are on approved leave today and do not need to check in',
        leaveInfo: {
          type: approvedLeave.leaveType,
          dateRange: approvedLeave.formattedDateRange
        }
      });
    }

    // Get project details
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({
        message: 'Project not found'
      });
    }

    if (project.status !== 'active') {
      return res.status(400).json({
        message: 'Project is not active'
      });
    }

    // Validate GPS location
    const isWithinRadius = project.isWithinRadius(
      checkinLocation.coordinates.lat,
      checkinLocation.coordinates.lng
    );

    if (!isWithinRadius) {
      return res.status(400).json({
        message: `You are outside the allowed radius (${project.allowedRadius}m) for this project`,
        distance: 'Please move closer to the project location'
      });
    }

    // Upload photo to Cloudinary
    let photoUrl;
    try {
      photoUrl = await uploadToCloudinary(
        checkinPhoto,
        `attendance/${userId}/${currentDate.toISOString().split('T')[0]}/checkin`
      );
    } catch (uploadError) {
      console.error('Photo upload error:', uploadError);
      return res.status(500).json({
        message: 'Failed to upload photo'
      });
    }

    // Check if check-in is late
    const workingStartTime = new Date(currentDate);
    const [hours, minutes] = project.workingHours.start.split(':');
    workingStartTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

    const isLateCheckin = currentDate > workingStartTime;
    
    // Generate automatic notes based on conditions
    let automaticNotes = [];
    if (isLateCheckin) {
      const lateMinutes = Math.floor((currentDate - workingStartTime) / (1000 * 60));
      automaticNotes.push(`Đi trễ ${lateMinutes} phút (giờ bắt đầu: ${project.workingHours.start})`);
    }
    
    // Combine automatic and manual notes
    const finalCheckinNote = [
      ...automaticNotes,
      ...(checkinNote ? [checkinNote] : [])
    ].join(' | ');

    // Create attendance record
    const attendance = new Attendance({
      userId,
      projectId,
      date: currentDate,
      checkinTime: currentDate,
      checkinLocation: {
        coordinates: checkinLocation.coordinates,
        address: checkinLocation.address,
        accuracy: checkinLocation.accuracy
      },
      checkinPhoto: photoUrl,
      checkinNote: finalCheckinNote || undefined,
      isLateCheckin,
      isWithinRadius: {
        checkin: true
      },
      deviceInfo: deviceInfo || {},
      status: 'checked_in'
    });

    await attendance.save();

    // Populate project details
    await attendance.populate('projectId', 'projectName projectId location');

    res.status(201).json({
      message: 'Check-in successful',
      attendance: {
        id: attendance._id,
        checkinTime: attendance.checkinTime,
        project: attendance.projectId,
        isLateCheckin: attendance.isLateCheckin,
        location: attendance.checkinLocation
      }
    });
  } catch (error) {
    console.error('Check-in error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        message: 'Validation error',
        errors
      });
    }

    res.status(500).json({
      message: 'Internal server error during check-in'
    });
  }
};

// Check-out function
const checkOut = async (req, res) => {
  try {
    // Check if user is manager - managers don't need to check in
    if (req.user.role === 'manager') {
      return res.status(403).json({
        message: 'Managers do not need to check in/out'
      });
    }

    const { attendanceId } = req.params;
    const {
      checkoutLocation,
      checkoutPhoto,
      workStatus,
      checkoutNote
    } = req.body;

    const userId = req.user._id;

    // Validate required fields
    if (!checkoutLocation || !checkoutPhoto) {
      return res.status(400).json({
        message: 'Checkout location and photo are required'
      });
    }

    // Find attendance record
    const attendance = await Attendance.findOne({
      _id: attendanceId,
      userId,
      status: 'checked_in'
    }).populate('projectId');

    if (!attendance) {
      return res.status(404).json({
        message: 'No active check-in found for today'
      });
    }

    // Upload checkout photo to Cloudinary
    let photoUrl;
    try {
      photoUrl = await uploadToCloudinary(
        checkoutPhoto,
        `attendance/${userId}/${attendance.date.toISOString().split('T')[0]}/checkout`
      );
    } catch (uploadError) {
      console.error('Photo upload error:', uploadError);
      return res.status(500).json({
        message: 'Failed to upload checkout photo'
      });
    }

    const checkoutTime = new Date();

    // Check if checkout is early
    const workingEndTime = new Date(attendance.date);
    const [hours, minutes] = attendance.projectId.workingHours.end.split(':');
    workingEndTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

    const isEarlyCheckout = checkoutTime < workingEndTime;

    // Validate GPS location for checkout
    const isWithinRadius = attendance.projectId.isWithinRadius(
      checkoutLocation.coordinates.lat,
      checkoutLocation.coordinates.lng
    );

    // Update attendance record
    attendance.checkoutTime = checkoutTime;
    attendance.checkoutLocation = {
      coordinates: checkoutLocation.coordinates,
      address: checkoutLocation.address,
      accuracy: checkoutLocation.accuracy
    };
    attendance.checkoutPhoto = photoUrl;
    attendance.workStatus = workStatus || 'completed';
    attendance.checkoutNote = checkoutNote;
    attendance.isEarlyCheckout = isEarlyCheckout;
    attendance.isWithinRadius.checkout = isWithinRadius;
    attendance.status = 'checked_out';

    await attendance.save();

    res.json({
      message: 'Check-out successful',
      attendance: {
        id: attendance._id,
        checkinTime: attendance.checkinTime,
        checkoutTime: attendance.checkoutTime,
        workDuration: attendance.workDuration,
        workStatus: attendance.workStatus,
        isEarlyCheckout: attendance.isEarlyCheckout,
        project: attendance.projectId
      }
    });
  } catch (error) {
    console.error('Check-out error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        message: 'Validation error',
        errors
      });
    }

    res.status(500).json({
      message: 'Internal server error during check-out'
    });
  }
};

// Get current day attendance status
const getTodayStatus = async (req, res) => {
  try {
    const userId = req.user._id;
    const currentDate = new Date();

    const attendance = await Attendance.findOne({
      userId,
      date: {
        $gte: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate()),
        $lt: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + 1)
      }
    }).populate('projectId', 'projectName projectId location workingHours');

    if (!attendance) {
      return res.json({
        hasCheckedIn: false,
        attendance: null
      });
    }

    res.json({
      hasCheckedIn: true,
      attendance: {
        id: attendance._id,
        checkinTime: attendance.checkinTime,
        checkoutTime: attendance.checkoutTime,
        status: attendance.status,
        project: attendance.projectId,
        workDuration: attendance.workDuration,
        workStatus: attendance.workStatus,
        isLateCheckin: attendance.isLateCheckin,
        isEarlyCheckout: attendance.isEarlyCheckout
      }
    });
  } catch (error) {
    console.error('Get today status error:', error);
    res.status(500).json({
      message: 'Internal server error while fetching today status'
    });
  }
};

// Get user's attendance history
const getMyRecords = async (req, res) => {
  try {
    const userId = req.user._id;
    const { page = 1, limit = 10, startDate, endDate } = req.query;

    const query = { userId };
    
    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const attendances = await Attendance.find(query)
      .populate('projectId', 'projectName projectId')
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Attendance.countDocuments(query);

    res.json({
      attendances,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalRecords: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get my records error:', error);
    res.status(500).json({
      message: 'Internal server error while fetching attendance records'
    });
  }
};

// Get all attendance records (Manager/Admin only)
const getAllRecords = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      userId, 
      projectId, 
      startDate, 
      endDate,
      status 
    } = req.query;

    const query = {};
    
    if (userId) query.userId = userId;
    if (projectId) query.projectId = projectId;
    if (status) query.status = status;
    
    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const attendances = await Attendance.find(query)
      .populate('userId', 'fullName employeeId position department')
      .populate('projectId', 'projectName projectId')
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Attendance.countDocuments(query);

    res.json({
      attendances,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalRecords: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get all records error:', error);
    res.status(500).json({
      message: 'Internal server error while fetching attendance records'
    });
  }
};

// Get attendance summary
const getSummary = async (req, res) => {
  try {
    const { userId, startDate, endDate } = req.query;
    const targetUserId = userId || req.user._id;

    const start = new Date(startDate || new Date().setMonth(new Date().getMonth() - 1));
    const end = new Date(endDate || new Date());

    const summary = await Attendance.getUserSummary(targetUserId, start, end);

    // Get additional statistics
    const totalProjects = await Attendance.distinct('projectId', {
      userId: targetUserId,
      date: { $gte: start, $lte: end }
    });

    const averageHours = summary.totalDays > 0 ? summary.totalHours / summary.totalDays : 0;

    res.json({
      summary: {
        ...summary,
        totalProjects: totalProjects.length,
        averageHours: Math.round(averageHours * 100) / 100
      },
      period: {
        startDate: start,
        endDate: end
      }
    });
  } catch (error) {
    console.error('Get summary error:', error);
    res.status(500).json({
      message: 'Internal server error while fetching summary'
    });
  }
};

module.exports = {
  checkIn,
  checkOut,
  getTodayStatus,
  getMyRecords,
  getAllRecords,
  getSummary
};
