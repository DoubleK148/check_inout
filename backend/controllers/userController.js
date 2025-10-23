const User = require('../models/User');
const Attendance = require('../models/Attendance');
const EmailService = require('../services/emailService');

// Get all users
const getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, role, department, isActive } = req.query;

    const query = {};
    if (role) query.role = role;
    if (department) query.department = department;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const users = await User.find(query)
      .select('-password -refreshTokens')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.json({
      users,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalRecords: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      message: 'Internal server error while fetching users'
    });
  }
};

// Get user by ID
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id).select('-password -refreshTokens');
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    res.json({
      user
    });
  } catch (error) {
    console.error('Get user by ID error:', error);
    res.status(500).json({
      message: 'Internal server error while fetching user'
    });
  }
};

// Create new user (Admin only)
const createUser = async (req, res) => {
  try {
    const {
      email,
      password,
      fullName,
      position,
      department,
      role,
      employeeId,
      phoneNumber
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { employeeId }]
    });

    if (existingUser) {
      return res.status(400).json({
        message: existingUser.email === email 
          ? 'Email already exists' 
          : 'Employee ID already exists'
      });
    }

    const user = new User({
      email,
      password,
      fullName,
      position,
      department,
      role: role || 'employee',
      employeeId,
      phoneNumber
    });

    await user.save();

    // Send welcome email
    try {
      await EmailService.sendWelcomeEmail({
        email: user.email,
        fullName: user.fullName,
        position: user.position,
        department: user.department,
        role: user.role,
        employeeId: user.employeeId,
        password: password // Include password in welcome email
      });
    } catch (emailError) {
      console.error('Failed to send welcome email:', emailError);
      // Don't fail user creation if email fails
    }

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: user._id,
        email: user.email,
        fullName: user.fullName,
        position: user.position,
        department: user.department,
        role: user.role,
        employeeId: user.employeeId,
        phoneNumber: user.phoneNumber,
        isActive: user.isActive,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('Create user error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        message: 'Validation error',
        errors
      });
    }

    res.status(500).json({
      message: 'Internal server error while creating user'
    });
  }
};

// Update user
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Remove fields that shouldn't be updated directly
    delete updateData._id;
    delete updateData.password;
    delete updateData.refreshTokens;
    delete updateData.createdAt;
    delete updateData.updatedAt;

    // If email or employeeId is being updated, check for duplicates
    if (updateData.email || updateData.employeeId) {
      const existingUser = await User.findOne({
        _id: { $ne: id },
        $or: [
          updateData.email ? { email: updateData.email } : {},
          updateData.employeeId ? { employeeId: updateData.employeeId } : {}
        ]
      });

      if (existingUser) {
        return res.status(400).json({
          message: existingUser.email === updateData.email 
            ? 'Email already exists' 
            : 'Employee ID already exists'
        });
      }
    }

    const user = await User.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password -refreshTokens');

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    res.json({
      message: 'User updated successfully',
      user
    });
  } catch (error) {
    console.error('Update user error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        message: 'Validation error',
        errors
      });
    }

    res.status(500).json({
      message: 'Internal server error while updating user'
    });
  }
};

// Delete user
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user has attendance records
    const attendanceCount = await Attendance.countDocuments({ userId: id });
    if (attendanceCount > 0) {
      return res.status(400).json({
        message: 'Cannot delete user with attendance records. Consider deactivating instead.'
      });
    }

    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    res.json({
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      message: 'Internal server error while deleting user'
    });
  }
};

// Toggle user active status
const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.json({
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        isActive: user.isActive
      }
    });
  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({
      message: 'Internal server error while updating user status'
    });
  }
};

// Reset user password (Admin only)
const resetPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        message: 'New password must be at least 6 characters long'
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    user.password = newPassword;
    await user.save();

    res.json({
      message: 'Password reset successfully'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      message: 'Internal server error while resetting password'
    });
  }
};

// Get user statistics
const getUserStats = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id).select('-password -refreshTokens');
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    // Get attendance summary for the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const summary = await Attendance.getUserSummary(id, thirtyDaysAgo, new Date());

    // Get recent attendance records
    const recentAttendance = await Attendance.find({ userId: id })
      .populate('projectId', 'projectName projectId')
      .sort({ checkinTime: -1 })
      .limit(5);

    // Get projects worked on
    const projects = await Attendance.distinct('projectId', { userId: id });

    res.json({
      user,
      statistics: {
        ...summary,
        projectsWorkedOn: projects.length
      },
      recentAttendance
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      message: 'Internal server error while fetching user statistics'
    });
  }
};

// Get dashboard statistics (Manager/Admin only)
const getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

    // Get today's statistics
    const todayStats = await Attendance.aggregate([
      {
        $match: {
          date: { $gte: startOfDay, $lt: endOfDay }
        }
      },
      {
        $group: {
          _id: null,
          totalCheckIns: { $sum: 1 },
          checkedInUsers: { $addToSet: '$userId' },
          checkedOutUsers: {
            $addToSet: {
              $cond: [{ $eq: ['$status', 'checked_out'] }, '$userId', null]
            }
          }
        }
      },
      {
        $project: {
          totalCheckIns: 1,
          activeUsers: { $size: '$checkedInUsers' },
          completedUsers: {
            $size: {
              $filter: {
                input: '$checkedOutUsers',
                cond: { $ne: ['$$this', null] }
              }
            }
          }
        }
      }
    ]);

    // Get total users count
    const totalUsers = await User.countDocuments({ isActive: true });

    // Get total projects count
    const totalProjects = await require('../models/Project').countDocuments({ status: 'active' });

    // Get recent attendance
    const recentAttendance = await Attendance.find({
      date: { $gte: startOfDay, $lt: endOfDay }
    })
      .populate('userId', 'fullName employeeId')
      .populate('projectId', 'projectName projectId')
      .sort({ checkinTime: -1 })
      .limit(10);

    res.json({
      dashboard: {
        totalUsers,
        totalProjects,
        todayCheckIns: todayStats[0]?.totalCheckIns || 0,
        activeUsers: todayStats[0]?.activeUsers || 0,
        completedUsers: todayStats[0]?.completedUsers || 0
      },
      recentAttendance
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      message: 'Internal server error while fetching dashboard statistics'
    });
  }
};

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  toggleUserStatus,
  resetPassword,
  getUserStats,
  getDashboardStats
};
