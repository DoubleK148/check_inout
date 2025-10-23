const mongoose = require('mongoose');
require('dotenv').config();

async function removeAllGeoIndexes() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/attendance_system');
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    
    // List all collections
    const collections = await db.listCollections().toArray();
    console.log('All collections:', collections.map(col => col.name));
    
    // Check and remove indexes for each collection
    for (const collection of collections) {
      console.log(`\n=== Collection: ${collection.name} ===`);
      const coll = db.collection(collection.name);
      
      try {
        const indexes = await coll.indexes();
        console.log('Current indexes:', indexes.map(idx => ({
          name: idx.name,
          key: idx.key,
          type: idx.type || 'regular'
        })));
        
        // Remove any 2dsphere indexes
        for (const index of indexes) {
          if (index.key && Object.values(index.key).includes('2dsphere')) {
            try {
              await coll.dropIndex(index.name);
              console.log(`✅ Removed 2dsphere index: ${index.name}`);
            } catch (error) {
              console.log(`ℹ️  Could not remove index ${index.name}: ${error.message}`);
            }
          }
        }
        
        // List indexes after cleanup
        const indexesAfter = await coll.indexes();
        console.log('Indexes after cleanup:', indexesAfter.map(idx => ({
          name: idx.name,
          key: idx.key,
          type: idx.type || 'regular'
        })));
        
      } catch (error) {
        console.log(`ℹ️  Collection ${collection.name} might not exist or be accessible`);
      }
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

removeAllGeoIndexes();
