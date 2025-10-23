const mongoose = require('mongoose');
require('dotenv').config();

async function checkDatabaseDetailed() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/attendance_system');
    console.log('Connected to MongoDB');
    console.log('Database name:', mongoose.connection.db.databaseName);

    const db = mongoose.connection.db;
    
    // List all collections
    const collections = await db.listCollections().toArray();
    console.log('\n=== All Collections ===');
    collections.forEach(col => {
      console.log(`- ${col.name}`);
    });

    // Check each collection
    for (const collection of collections) {
      console.log(`\n=== Collection: ${collection.name} ===`);
      const coll = db.collection(collection.name);
      const count = await coll.countDocuments();
      console.log(`Count: ${count}`);
      
      if (count > 0) {
        const sample = await coll.findOne();
        console.log('Sample document:', JSON.stringify(sample, null, 2));
      }
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

checkDatabaseDetailed();
