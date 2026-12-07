import 'dotenv/config';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Book from '../models/Book.js';

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);

  const seedPassword = process.env.SEED_PASSWORD || 'ChangeMe123!';
  const passwordHash = await bcrypt.hash(seedPassword, 10);

  const alice = await User.findOneAndUpdate(
    { email: 'alice@example.com' },
    { email: 'alice@example.com', passwordHash, role: 'user' },
    { upsert: true, new: true }
  );

  const bob = await User.findOneAndUpdate(
    { email: 'bob@example.com' },
    { email: 'bob@example.com', passwordHash, role: 'user' },
    { upsert: true, new: true }
  );

  await Book.deleteMany({ owner: { $in: [alice._id, bob._id] } });

  await Book.insertMany([
    { owner: alice._id, title: 'Clean Code', author: 'Robert C. Martin', status: 'completed' },
    { owner: alice._id, title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', status: 'reading' },
    { owner: bob._id, title: 'Clean Code', author: 'Robert C. Martin', status: 'unread' },
  ]);

  console.log('Seeded demo users and owner-scoped books.');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
