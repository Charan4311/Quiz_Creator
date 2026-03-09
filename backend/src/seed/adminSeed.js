require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB...');

    const existing = await User.findOne({ email: 'admin@quiz.com' });
    if (existing) {
      console.log('Admin already exists:', existing.email);
      process.exit(0);
    }

    const admin = await User.create({
      name: 'Admin',
      email: 'admin@quiz.com',
      password: 'Admin@123',
      role: 'admin',
      status: 'active',
    });

    console.log('Admin seeded successfully!');
    console.log('  Email   :', admin.email);
    console.log('  Password: Admin@123');
    console.log('  Role    :', admin.role);
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
};

seedAdmin();
