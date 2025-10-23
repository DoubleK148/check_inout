const mongoose = require('mongoose');

const leaveRequestSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  leaveType: {
    type: String,
    enum: ['sick', 'personal', 'vacation', 'emergency', 'other'],
    required: [true, 'Leave type is required']
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required']
  },
  endDate: {
    type: Date,
    required: [true, 'End date is required']
  },
  totalDays: {
    type: Number,
    min: [0.5, 'Total days must be at least 0.5'],
    default: 1
  },
  reason: {
    type: String,
    required: [true, 'Reason is required'],
    maxlength: [500, 'Reason cannot exceed 500 characters']
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'cancelled'],
    default: 'pending'
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: {
    type: Date
  },
  rejectionReason: {
    type: String,
    maxlength: [500, 'Rejection reason cannot exceed 500 characters']
  },
  attachments: [{
    type: String, // URLs to uploaded files
    description: String
  }],
  isHalfDay: {
    type: Boolean,
    default: false
  },
  halfDayType: {
    type: String,
    enum: ['morning', 'afternoon'],
    required: function() {
      return this.isHalfDay;
    }
  },
  emergencyContact: {
    name: String,
    phone: String,
    relationship: String
  },
  workHandover: {
    type: String,
    maxlength: [1000, 'Work handover cannot exceed 1000 characters']
  }
}, {
  timestamps: true
});

// Indexes for better performance
leaveRequestSchema.index({ userId: 1, startDate: 1 });
leaveRequestSchema.index({ status: 1 });
leaveRequestSchema.index({ startDate: 1, endDate: 1 });
leaveRequestSchema.index({ approvedBy: 1 });

// Virtual for formatted date range
leaveRequestSchema.virtual('formattedDateRange').get(function() {
  const start = this.startDate.toLocaleDateString('vi-VN');
  const end = this.endDate.toLocaleDateString('vi-VN');
  return start === end ? start : `${start} - ${end}`;
});

// Virtual for leave type in Vietnamese
leaveRequestSchema.virtual('leaveTypeVN').get(function() {
  const types = {
    'sick': 'Nghỉ ốm',
    'personal': 'Nghỉ phép cá nhân',
    'vacation': 'Nghỉ phép năm',
    'emergency': 'Nghỉ khẩn cấp',
    'other': 'Nghỉ khác'
  };
  return types[this.leaveType] || this.leaveType;
});

// Virtual for status in Vietnamese
leaveRequestSchema.virtual('statusVN').get(function() {
  const statuses = {
    'pending': 'Chờ duyệt',
    'approved': 'Đã duyệt',
    'rejected': 'Từ chối',
    'cancelled': 'Đã hủy'
  };
  return statuses[this.status] || this.status;
});

// Method to check if dates overlap with existing approved leave
leaveRequestSchema.statics.checkDateOverlap = async function(userId, startDate, endDate, excludeId = null) {
  const query = {
    userId,
    status: 'approved',
    $or: [
      {
        startDate: { $lte: endDate },
        endDate: { $gte: startDate }
      }
    ]
  };
  
  if (excludeId) {
    query._id = { $ne: excludeId };
  }
  
  const overlappingLeave = await this.findOne(query);
  return overlappingLeave;
};

// Method to get leave summary for a user
leaveRequestSchema.statics.getUserLeaveSummary = async function(userId, year = new Date().getFullYear()) {
  const startOfYear = new Date(year, 0, 1);
  const endOfYear = new Date(year, 11, 31);
  
  const summary = await this.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        startDate: { $gte: startOfYear, $lte: endOfYear }
      }
    },
    {
      $group: {
        _id: '$leaveType',
        totalDays: { $sum: '$totalDays' },
        count: { $sum: 1 },
        approvedDays: {
          $sum: {
            $cond: [{ $eq: ['$status', 'approved'] }, '$totalDays', 0]
          }
        }
      }
    }
  ]);
  
  return summary;
};

// Pre-save middleware to calculate total days
leaveRequestSchema.pre('save', function(next) {
  console.log('Pre-save middleware running...');
  console.log('startDate:', this.startDate);
  console.log('endDate:', this.endDate);
  console.log('isHalfDay:', this.isHalfDay);
  
  if (this.startDate && this.endDate) {
    const timeDiff = this.endDate.getTime() - this.startDate.getTime();
    const daysDiff = timeDiff / (1000 * 3600 * 24) + 1; // +1 to include both start and end dates
    
    if (this.isHalfDay) {
      this.totalDays = 0.5;
    } else {
      this.totalDays = Math.ceil(daysDiff);
    }
    
    console.log('Calculated totalDays:', this.totalDays);
  } else {
    console.log('Missing startDate or endDate');
  }
  next();
});

// Pre-save middleware to validate dates
leaveRequestSchema.pre('save', function(next) {
  if (this.startDate && this.endDate) {
    if (this.startDate > this.endDate) {
      return next(new Error('Start date cannot be after end date'));
    }
    
    if (this.startDate < new Date()) {
      return next(new Error('Cannot request leave for past dates'));
    }
  }
  next();
});

module.exports = mongoose.model('LeaveRequest', leaveRequestSchema);
