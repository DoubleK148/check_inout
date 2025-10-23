const mongoose = require('mongoose');
require('dotenv').config();

async function removeAttendanceGeoIndex() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/solarev_checkinout');
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    
    // Check if attendances collection exists
    const collections = await db.listCollections().toArray();
    const attendanceCollectionExists = collections.some(col => col.name === 'attendances');
    
    if (!attendanceCollectionExists) {
      console.log('ℹ️  Collection "attendances" does not exist yet. No indexes to remove.');
      return;
    }

    const collection = db.collection('attendances');

    // List all indexes
    const indexes = await collection.indexes();
    console.log('Current indexes:', indexes.map(idx => idx.name));

    // Remove the 2dsphere index if it exists
    try {
      await collection.dropIndex('checkinLocation.coordinates_2dsphere');
      console.log('✅ Successfully removed checkinLocation.coordinates_2dsphere index');
    } catch (error) {
      if (error.code === 27) {
        console.log('ℹ️  Index checkinLocation.coordinates_2dsphere does not exist');
      } else {
        console.error('❌ Error removing index:', error.message);
      }
    }

    // List indexes after removal
    const indexesAfter = await collection.indexes();
    console.log('Indexes after removal:', indexesAfter.map(idx => idx.name));

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

removeAttendanceGeoIndex();
