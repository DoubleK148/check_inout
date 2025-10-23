const mongoose = require('mongoose');
require('dotenv').config();

// Import models to see what happens when they're loaded
const Attendance = require('../models/Attendance');
const Project = require('../models/Project');
const User = require('../models/User');

async function debugGeoError() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/solarev_checkinout');
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    
    // List all collections
    const collections = await db.listCollections().toArray();
    console.log('All collections:', collections.map(col => col.name));
    
    // Check indexes for each collection
    for (const collection of collections) {
      console.log(`\n=== Collection: ${collection.name} ===`);
      const coll = db.collection(collection.name);
      const indexes = await coll.indexes();
      console.log('Indexes:', indexes.map(idx => ({
        name: idx.name,
        key: idx.key,
        type: idx.type || 'regular'
      })));
    }

    // Try to create a test document to see what happens
    console.log('\n=== Testing document creation ===');
    try {
      const testDoc = {
        userId: new mongoose.Types.ObjectId(),
        projectId: new mongoose.Types.ObjectId(),
        date: new Date(),
        checkinTime: new Date(),
        checkinLocation: {
          coordinates: {
            lat: 10.86591317884555,
            lng: 106.7279360089558
          },
          address: "Test address",
          accuracy: 111
        },
        checkinPhoto: "test.jpg",
        workStatus: "in_progress",
        isLateCheckin: true,
        isEarlyCheckout: false,
        isWithinRadius: {
          checkin: true
        },
        deviceInfo: {
          userAgent: "Test",
          platform: "Test",
          browser: "Test"
        },
        status: "checked_in"
      };
      
      const result = await Attendance.create(testDoc);
      console.log('✅ Test document created successfully:', result._id);
      
      // Clean up
      await Attendance.deleteOne({ _id: result._id });
      console.log('✅ Test document cleaned up');
      
    } catch (error) {
      console.error('❌ Error creating test document:', error.message);
      console.error('Error code:', error.code);
      console.error('Error name:', error.name);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

debugGeoError();
