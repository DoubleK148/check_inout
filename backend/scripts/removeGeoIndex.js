const mongoose = require('mongoose');
require('dotenv').config({ path: '../.env' });

const removeGeoIndex = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/attendance_system', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;
    const collection = db.collection('projects');
    
    // List all indexes
    const indexes = await collection.indexes();
    console.log('Current indexes:', indexes);
    
    // Remove the 2dsphere index if it exists
    try {
      await collection.dropIndex('location.coordinates_2dsphere');
      console.log('✅ Removed 2dsphere index');
    } catch (error) {
      console.log('ℹ️ 2dsphere index not found or already removed');
    }
    
    // List indexes again to confirm
    const newIndexes = await collection.indexes();
    console.log('Updated indexes:', newIndexes);

  } catch (error) {
    console.error('Error removing geo index:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

removeGeoIndex();

