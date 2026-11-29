import mongoose from 'mongoose';
import { Author } from './models/Author.js';
import { Book } from './models/Book.js';

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/readinglist';

const authorsData = [
  { name: 'Ursula K. Le Guin', born: 1929 },
  { name: 'Carl Sagan', born: 1934 },
  { name: 'Barbara Tuchman', born: 1914 },
  { name: 'Octavia E. Butler', born: 1947 },
];

async function runSeed() {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    await Promise.all([Author.init(), Book.init()]);

    await Promise.all([Book.deleteMany({}), Author.deleteMany({})]);

    const createdAuthors = await Author.insertMany(authorsData);
    const [leGuin, sagan, tuchman, butler] = createdAuthors;

    const booksData = [
      {
        title: 'The Left Hand of Darkness',
        author: leGuin._id,
        year: 1969,
        genre: 'science',
        read: true,
        rating: 5,
        tags: ['classic', 'sci-fi', 'winter'],
      },
      {
        title: 'A Wizard of Earthsea',
        author: leGuin._id,
        year: 1968,
        genre: 'fantasy',
        read: true,
        rating: 4,
        tags: ['magic', 'coming-of-age'],
      },
      {
        title: 'The Dispossessed',
        author: leGuin._id,
        year: 1974,
        genre: 'science',
        read: false,
        rating: null,
        tags: ['anarchism', 'utopia'],
      },
      {
        title: 'Cosmos',
        author: sagan._id,
        year: 1980,
        genre: 'science',
        read: true,
        rating: 5,
        tags: ['astronomy', 'science'],
      },
      {
        title: 'Pale Blue Dot',
        author: sagan._id,
        year: 1994,
        genre: 'non-fiction',
        read: false,
        rating: null,
        tags: ['space'],
      },
      {
        title: 'The Guns of August',
        author: tuchman._id,
        year: 1962,
        genre: 'history',
        read: false,
        rating: null,
        tags: [],
      },
      {
        title: 'Kindred',
        author: butler._id,
        year: 1979,
        genre: 'fantasy',
        read: true,
        rating: 5,
        tags: ['time-travel', 'classic'],
      },
      {
        title: 'Parable of the Sower',
        author: butler._id,
        year: 1993,
        genre: 'fiction',
        read: false,
        rating: null,
        tags: ['dystopian'],
      },
    ];

    await Book.insertMany(booksData);
    console.log(
      `Seeded ${createdAuthors.length} authors and ${booksData.length} books.`
    );
  } catch (err) {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

runSeed();
