const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  projectId: {
    type: String,
    required: [true, 'Project ID is required'],
    unique: true,
    trim: true,
    uppercase: true
  },
  projectName: {
    type: String,
    required: [true, 'Project name is required'],
    trim: true,
    maxlength: [200, 'Project name cannot exceed 200 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  location: {
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true
    },
    coordinates: {
      lat: {
        type: Number,
        required: [true, 'Latitude is required'],
        min: [-90, 'Invalid latitude'],
        max: [90, 'Invalid latitude']
      },
      lng: {
        type: Number,
        required: [true, 'Longitude is required'],
        min: [-180, 'Invalid longitude'],
        max: [180, 'Invalid longitude']
      }
    }
  },
  managerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Manager is required']
  },
  allowedRadius: {
    type: Number,
    default: 300, // meters
    min: [50, 'Minimum radius is 50 meters'],
    max: [1000, 'Maximum radius is 1000 meters']
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'completed', 'suspended'],
    default: 'active'
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required']
  },
  endDate: {
    type: Date
  },
  workingHours: {
    start: {
      type: String,
      default: '08:00',
      match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)']
    },
    end: {
      type: String,
      default: '17:00',
      match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)']
    }
  },
  isOfficeProject: {
    type: Boolean,
    default: false
  },
  allowedIPs: [{
    type: String,
    trim: true
  }],
  allowedWiFi: [{
    ssid: String,
    bssid: String
  }]
}, {
  timestamps: true
});

// Index for better performance
// projectSchema.index({ projectId: 1 }); // Duplicate - already has unique: true
projectSchema.index({ managerId: 1 });
projectSchema.index({ status: 1 });
// Note: 2dsphere index expects [lng, lat] format, but we store {lat, lng}
// projectSchema.index({ 'location.coordinates': '2dsphere' }); // Geospatial index

// Virtual for full location
projectSchema.virtual('fullLocation').get(function() {
  return `${this.location.address} (${this.location.coordinates.lat}, ${this.location.coordinates.lng})`;
});

// Method to check if coordinates are within allowed radius
projectSchema.methods.isWithinRadius = function(lat, lng) {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = this.location.coordinates.lat * Math.PI/180;
  const φ2 = lat * Math.PI/180;
  const Δφ = (lat - this.location.coordinates.lat) * Math.PI/180;
  const Δλ = (lng - this.location.coordinates.lng) * Math.PI/180;

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
          Math.cos(φ1) * Math.cos(φ2) *
          Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

  const distance = R * c; // Distance in meters
  return distance <= this.allowedRadius;
};

module.exports = mongoose.model('Project', projectSchema);
