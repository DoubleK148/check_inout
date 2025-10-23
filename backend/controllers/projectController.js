const Project = require('../models/Project');
const User = require('../models/User');
const Attendance = require('../models/Attendance');

// Get all projects
const getProjects = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, managerId } = req.query;

    const query = {};
    if (status) query.status = status;
    if (managerId) query.managerId = managerId;

    const projects = await Project.find(query)
      .populate('managerId', 'fullName email employeeId')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Project.countDocuments(query);

    res.json({
      projects,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalRecords: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({
      message: 'Internal server error while fetching projects'
    });
  }
};

// Get project by ID
const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    const project = await Project.findById(id)
      .populate('managerId', 'fullName email employeeId position');

    if (!project) {
      return res.status(404).json({
        message: 'Project not found'
      });
    }

    res.json({
      project
    });
  } catch (error) {
    console.error('Get project by ID error:', error);
    res.status(500).json({
      message: 'Internal server error while fetching project'
    });
  }
};

// Create new project
const createProject = async (req, res) => {
  try {
    console.log('Create project request body:', req.body);
    
    const {
      projectId,
      projectName,
      description,
      location,
      managerId,
      allowedRadius,
      startDate,
      endDate,
      workingHours,
      isOfficeProject,
      allowedIPs,
      allowedWiFi
    } = req.body;

    // Check if project ID already exists
    const existingProject = await Project.findOne({ projectId });
    if (existingProject) {
      return res.status(400).json({
        message: 'Project ID already exists'
      });
    }

    // If no managerId provided, use the current user as manager
    let finalManagerId = managerId;
    if (!managerId || managerId === '') {
      finalManagerId = req.user.id;
    }

    // Verify manager exists and has manager role
    const manager = await User.findById(finalManagerId);
    if (!manager) {
      return res.status(404).json({
        message: 'Manager not found'
      });
    }

    if (!['manager', 'admin'].includes(manager.role)) {
      return res.status(400).json({
        message: 'Selected user is not a manager or admin'
      });
    }

    const project = new Project({
      projectId,
      projectName,
      description,
      location,
      managerId: finalManagerId,
      allowedRadius: allowedRadius || 300,
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : undefined,
      workingHours: workingHours || { start: '08:00', end: '17:00' },
      isOfficeProject: isOfficeProject || false,
      allowedIPs: allowedIPs || [],
      allowedWiFi: allowedWiFi || []
    });

    await project.save();
    await project.populate('managerId', 'fullName email employeeId');

    res.status(201).json({
      message: 'Project created successfully',
      project
    });
  } catch (error) {
    console.error('Create project error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        message: 'Validation error',
        errors
      });
    }

    res.status(500).json({
      message: 'Internal server error while creating project'
    });
  }
};

// Update project
const updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Remove fields that shouldn't be updated directly
    delete updateData._id;
    delete updateData.createdAt;
    delete updateData.updatedAt;

    // If managerId is being updated, verify the new manager
    if (updateData.managerId) {
      const manager = await User.findById(updateData.managerId);
      if (!manager) {
        return res.status(404).json({
          message: 'Manager not found'
        });
      }

      if (!['manager', 'admin'].includes(manager.role)) {
        return res.status(400).json({
          message: 'Selected user is not a manager or admin'
        });
      }
    }

    // Convert date strings to Date objects
    if (updateData.startDate) {
      updateData.startDate = new Date(updateData.startDate);
    }
    if (updateData.endDate) {
      updateData.endDate = new Date(updateData.endDate);
    }

    const project = await Project.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate('managerId', 'fullName email employeeId');

    if (!project) {
      return res.status(404).json({
        message: 'Project not found'
      });
    }

    res.json({
      message: 'Project updated successfully',
      project
    });
  } catch (error) {
    console.error('Update project error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        message: 'Validation error',
        errors
      });
    }

    res.status(500).json({
      message: 'Internal server error while updating project'
    });
  }
};

// Delete project
const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if project has attendance records
    const attendanceCount = await Attendance.countDocuments({ projectId: id });
    if (attendanceCount > 0) {
      return res.status(400).json({
        message: 'Cannot delete project with existing attendance records. Consider deactivating instead.'
      });
    }

    const project = await Project.findByIdAndDelete(id);
    if (!project) {
      return res.status(404).json({
        message: 'Project not found'
      });
    }

    res.json({
      message: 'Project deleted successfully'
    });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({
      message: 'Internal server error while deleting project'
    });
  }
};

// Get projects near location
const getProjectsNearLocation = async (req, res) => {
  try {
    const { lat, lng, radius = 1000 } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({
        message: 'Latitude and longitude are required'
      });
    }

    const projects = await Project.find({
      status: 'active',
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: parseInt(radius)
        }
      }
    }).populate('managerId', 'fullName email employeeId');

    res.json({
      projects,
      count: projects.length
    });
  } catch (error) {
    console.error('Get projects near location error:', error);
    res.status(500).json({
      message: 'Internal server error while fetching nearby projects'
    });
  }
};

// Get project statistics
const getProjectStats = async (req, res) => {
  try {
    const { id } = req.params;

    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({
        message: 'Project not found'
      });
    }

    // Get attendance statistics for this project
    const stats = await Attendance.aggregate([
      { $match: { projectId: project._id } },
      {
        $group: {
          _id: null,
          totalCheckIns: { $sum: 1 },
          totalWorkHours: { $sum: '$workDuration' },
          averageWorkHours: { $avg: '$workDuration' },
          lateCheckIns: { $sum: { $cond: ['$isLateCheckin', 1, 0] } },
          earlyCheckOuts: { $sum: { $cond: ['$isEarlyCheckout', 1, 0] } },
          uniqueUsers: { $addToSet: '$userId' }
        }
      },
      {
        $project: {
          totalCheckIns: 1,
          totalWorkHours: { $round: ['$totalWorkHours', 2] },
          averageWorkHours: { $round: ['$averageWorkHours', 2] },
          lateCheckIns: 1,
          earlyCheckOuts: 1,
          uniqueUserCount: { $size: '$uniqueUsers' }
        }
      }
    ]);

    // Get recent attendance records
    const recentAttendance = await Attendance.find({ projectId: id })
      .populate('userId', 'fullName employeeId')
      .sort({ checkinTime: -1 })
      .limit(10);

    res.json({
      project: {
        id: project._id,
        projectId: project.projectId,
        projectName: project.projectName,
        status: project.status
      },
      statistics: stats[0] || {
        totalCheckIns: 0,
        totalWorkHours: 0,
        averageWorkHours: 0,
        lateCheckIns: 0,
        earlyCheckOuts: 0,
        uniqueUserCount: 0
      },
      recentAttendance
    });
  } catch (error) {
    console.error('Get project stats error:', error);
    res.status(500).json({
      message: 'Internal server error while fetching project statistics'
    });
  }
};

module.exports = {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  getProjectsNearLocation,
  getProjectStats
};
