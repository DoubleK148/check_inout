const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: [true, 'Project ID is required']
  },
  date: {
    type: Date,
    required: [true, 'Date is required'],
    default: Date.now
  },
  checkinTime: {
    type: Date,
    required: [true, 'Check-in time is required']
  },
  checkinLocation: {
    coordinates: {
      lat: {
        type: Number,
        required: [true, 'Check-in latitude is required'],
        min: [-90, 'Invalid latitude'],
        max: [90, 'Invalid latitude']
      },
      lng: {
        type: Number,
        required: [true, 'Check-in longitude is required'],
        min: [-180, 'Invalid longitude'],
        max: [180, 'Invalid longitude']
      }
    },
    address: String,
    accuracy: Number // GPS accuracy in meters
  },
  checkinPhoto: {
    type: String, // Cloudinary URL
    required: [true, 'Check-in photo is required']
  },
  checkoutTime: {
    type: Date
  },
  checkoutLocation: {
    coordinates: {
      lat: Number,
      lng: Number
    },
    address: String,
    accuracy: Number
  },
  checkoutPhoto: {
    type: String // Cloudinary URL
  },
  workStatus: {
    type: String,
    enum: ['in_progress', 'completed', 'paused', 'cancelled'],
    default: 'in_progress'
  },
  checkinNote: {
    type: String,
    maxlength: [500, 'Check-in note cannot exceed 500 characters']
  },
  checkoutNote: {
    type: String,
    maxlength: [500, 'Check-out note cannot exceed 500 characters']
  },
  workDuration: {
    type: Number, // in hours
    min: [0, 'Work duration cannot be negative']
  },
  isLateCheckin: {
    type: Boolean,
    default: false
  },
  isEarlyCheckout: {
    type: Boolean,
    default: false
  },
  isWithinRadius: {
    checkin: {
      type: Boolean,
      required: true
    },
    checkout: Boolean
  },
  deviceInfo: {
    userAgent: String,
    platform: String,
    browser: String
  },
  status: {
    type: String,
    enum: ['checked_in', 'checked_out', 'missed', 'on_leave'],
    default: 'checked_in'
  },
  leaveType: {
    type: String,
    enum: ['sick', 'personal', 'vacation', 'emergency', 'other']
  },
  halfDayType: {
    type: String,
    enum: ['morning', 'afternoon']
  }
}, {
  timestamps: true
});

// Index for better performance
attendanceSchema.index({ userId: 1, date: 1 });
attendanceSchema.index({ projectId: 1, date: 1 });
attendanceSchema.index({ date: 1 });
attendanceSchema.index({ status: 1 });
// attendanceSchema.index({ 'checkinLocation.coordinates': '2dsphere' }); // Commented out due to coordinate format {lat, lng}

// Virtual for formatted date
attendanceSchema.virtual('formattedDate').get(function() {
  return this.date.toISOString().split('T')[0];
});

// Virtual for work duration in hours
attendanceSchema.virtual('calculatedWorkDuration').get(function() {
  if (!this.checkoutTime || !this.checkinTime) return 0;
  return (this.checkoutTime - this.checkinTime) / (1000 * 60 * 60); // Convert to hours
});

// Pre-save middleware to calculate work duration
attendanceSchema.pre('save', function(next) {
  if (this.checkoutTime && this.checkinTime) {
    this.workDuration = this.calculatedWorkDuration;
  }
  next();
});

// Method to check if user has already checked in today
attendanceSchema.statics.hasCheckedInToday = async function(userId, date = new Date()) {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);
  
  const attendance = await this.findOne({
    userId,
    date: { $gte: startOfDay, $lte: endOfDay },
    status: { $in: ['checked_in', 'checked_out'] }
  });
  
  return attendance;
};

// Method to get attendance summary for a user
attendanceSchema.statics.getUserSummary = async function(userId, startDate, endDate) {
  const summary = await this.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        date: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: null,
        totalDays: { $sum: 1 },
        totalHours: { $sum: '$workDuration' },
        lateCheckins: { $sum: { $cond: ['$isLateCheckin', 1, 0] } },
        earlyCheckouts: { $sum: { $cond: ['$isEarlyCheckout', 1, 0] } },
        completedTasks: { $sum: { $cond: [{ $eq: ['$workStatus', 'completed'] }, 1, 0] } }
      }
    }
  ]);
  
  return summary[0] || {
    totalDays: 0,
    totalHours: 0,
    lateCheckins: 0,
    earlyCheckouts: 0,
    completedTasks: 0
  };
};

module.exports = mongoose.model('Attendance', attendanceSchema);
