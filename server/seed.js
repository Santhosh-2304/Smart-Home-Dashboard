/**
 * server/seed.js
 * Run `npm run seed` from server to populate or update demo data.
 * ⚡ This version preserves existing home IDs and does NOT delete histories.
 */
const mongoose = require('mongoose');
const Home = require('./models/Home');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smart-home';

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected to MongoDB for seeding');

  const homesToDelete = ['']; // <-- add any names you want to remove
  if (homesToDelete.length) {
    const deleted = await Home.deleteMany({ name: { $in: homesToDelete } });
    console.log(`Deleted ${deleted.deletedCount} homes: ${homesToDelete.join(', ')}`);
  }

  // Data set
  const homesData = [
    {
      name: 'Home 1',
      lights: [
        { name: 'Living Room', on: true },
        { name: 'Kitchen', on: false },
        { name: 'Hallway', on: true },
        { name: 'Bedroom 1', on: true },
        { name: 'Bedroom 2', on: false },
        { name: 'Balcony', on: true },
        { name: 'Bathroom', on: false },
        { name: 'Study', on: false },
        { name: 'Porch', on: false },
        { name: 'Garage', on: false },
      ],
    },
    {
      name: 'Home 2',
      lights: [
        { name: 'Living', on: true },
        { name: 'Kitchen', on: false },
        { name: 'Study', on: false },
        { name: 'Balcony', on: true },
        { name: 'Workspace', on: true },
        { name: 'Bathroom', on: false },
        { name: 'Garage', on: false },
      ],
    },
    {
      name: 'Home 3',
      lights: [
        { name: 'Studio', on: false },
        { name: 'Hall', on: true },
        { name: 'Porch', on: true },
        { name: 'Bathroom', on: false },
        { name: 'Garage', on: false },
      ],
    },
  

  ];

  for (const homeData of homesData) {
    const existing = await Home.findOne({ name: homeData.name });

    if (existing) {
      // Update existing home (preserve same _id)
      existing.lights = homeData.lights;
      await existing.save();
    } else {
      // Create new one if missing
      await Home.create(homeData);
      
    }
  }

  console.log('✅ Seeding complete (no deletions, histories preserved)');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('❌ Error during seeding:', err);
  mongoose.disconnect();
});
