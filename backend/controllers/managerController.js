const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Project = require('../models/Project');

// Get all users (Manager can view all)
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, department, role } = req.query;
    
    const query = {};
    
    // Search by name or employee ID
    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Filter by department
    if (department) {
      query.department = department;
    }
    
    // Filter by role
    if (role) {
      query.role = role;
    }

    const users = await User.find(query)
      .select('-password -refreshTokens')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      data: users,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalRecords: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message
    });
  }
};

// Get all attendance records (Manager can view all)
const getAllAttendanceRecords = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      startDate, 
      endDate, 
      userId, 
      projectId,
      status 
    } = req.query;
    
    const query = {};
    
    // Date range filter
    if (startDate || endDate) {
      query.checkinTime = {};
      if (startDate) query.checkinTime.$gte = new Date(startDate);
      if (endDate) query.checkinTime.$lte = new Date(endDate);
    }
    
    // User filter
    if (userId) {
      query.userId = userId;
    }
    
    // Project filter
    if (projectId) {
      query.projectId = projectId;
    }
    
    // Status filter
    if (status) {
      query.status = status;
    }

    const attendances = await Attendance.find(query)
      .populate('userId', 'fullName employeeId department position')
      .populate('projectId', 'name location')
      .sort({ checkinTime: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Attendance.countDocuments(query);

    res.json({
      success: true,
      data: attendances,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalRecords: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get all attendance records error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching attendance records',
      error: error.message
    });
  }
};

// Get all projects (Manager can view all)
const getAllProjects = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status } = req.query;
    
    const query = {};
    
    // Search by name or description
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status) {
      query.status = status;
    }

    const projects = await Project.find(query)
      .populate('managerId', 'fullName employeeId')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Project.countDocuments(query);

    res.json({
      success: true,
      data: projects,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalRecords: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get all projects error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching projects',
      error: error.message
    });
  }
};

// Get dashboard statistics (Manager view)
const getManagerDashboard = async (req, res) => {
  try {
    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));

    // Total users
    const totalUsers = await User.countDocuments({ isActive: true });
    
    // Total projects
    const totalProjects = await Project.countDocuments();
    
    // Today's check-ins
    const todayCheckins = await Attendance.countDocuments({
      checkinTime: { $gte: startOfDay, $lte: endOfDay }
    });
    
    // Today's check-outs
    const todayCheckouts = await Attendance.countDocuments({
      checkoutTime: { $gte: startOfDay, $lte: endOfDay }
    });
    
    // Active users (checked in today)
    const activeUsers = await Attendance.countDocuments({
      checkinTime: { $gte: startOfDay, $lte: endOfDay },
      status: 'checked-in'
    });
    
    // Department breakdown
    const departmentStats = await User.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$department', count: { $sum: 1 } } }
    ]);
    
    // Recent activities
    const recentActivities = await Attendance.find()
      .populate('userId', 'fullName employeeId')
      .populate('projectId', 'name')
      .sort({ checkinTime: -1 })
      .limit(10);

    res.json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalProjects,
          todayCheckins,
          todayCheckouts,
          activeUsers
        },
        departmentStats,
        recentActivities
      }
    });
  } catch (error) {
    console.error('Get manager dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard data',
      error: error.message
    });
  }
};

// Get user details (Manager can view any user)
const getUserDetails = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId).select('-password -refreshTokens');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get user's attendance summary
    const attendanceSummary = await Attendance.aggregate([
      { $match: { userId: user._id } },
      {
        $group: {
          _id: null,
          totalCheckins: { $sum: 1 },
          totalHours: { $sum: '$totalHours' },
          averageHours: { $avg: '$totalHours' }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        user,
        attendanceSummary: attendanceSummary[0] || {
          totalCheckins: 0,
          totalHours: 0,
          averageHours: 0
        }
      }
    });
  } catch (error) {
    console.error('Get user details error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user details',
      error: error.message
    });
  }
};

module.exports = {
  getAllUsers,
  getAllAttendanceRecords,
  getAllProjects,
  getManagerDashboard,
  getUserDetails
};





