const mongoose = require('mongoose');
require('dotenv').config();

async function checkAllIndexes() {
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

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

checkAllIndexes();
