import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import { Author } from './models/Author.js';
import { Book, GENRES } from './models/Book.js';

const PORT = Number(process.env.PORT) || 3000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/readinglist';

const app = express();

app.use(
  cors({
    exposedHeaders: ['X-Total-Count', 'Location'],
  })
);

app.use(express.json());

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }
  return next(err);
});

function isValidObjectId(id) {
  return typeof id === 'string' && mongoose.Types.ObjectId.isValid(id);
}

function handleDbError(err, res, next) {
  if (err?.name === 'ValidationError') {
    const details = Object.values(err.errors || {}).map((e) => e.message);
    return res.status(400).json({
      error: details[0] || 'Validation failed',
      details,
    });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({
      error: `Invalid value for ${err.path || 'field'}`,
      details: [err.message],
    });
  }

  if (err?.code === 11000) {
    return res.status(409).json({
      error: 'A record with those unique values already exists',
    });
  }

  return next(err);
}

function getSingleParam(value) {
  if (Array.isArray(value)) {
    return { repeated: true, value: undefined };
  }
  return { repeated: false, value };
}

function escapeRegex(str) {
  return str.replace(/[.*+?${}()|[\]\\]/g, '\\$&');
}

// --- Authors Routes ---

app.get('/api/authors', async (req, res, next) => {
  try {
    const authors = await Author.find().sort({ name: 1 });
    return res.status(200).json(authors);
  } catch (err) {
    return handleDbError(err, res, next);
  }
});

app.get('/api/authors/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid author id' });
    }

    const author = await Author.findById(id);
    if (!author) {
      return res.status(404).json({ error: 'Author not found' });
    }

    return res.status(200).json(author);
  } catch (err) {
    return handleDbError(err, res, next);
  }
});

app.post('/api/authors', async (req, res, next) => {
  try {
    const body = req.body && typeof req.body === 'object' ? { ...req.body } : {};
    delete body.id;
    delete body._id;

    const author = new Author({
      name: body.name,
      born: body.born,
    });

    await author.save();
    res.set('Location', `/api/authors/${author.id}`);
    return res.status(201).json(author);
  } catch (err) {
    return handleDbError(err, res, next);
  }
});

app.patch('/api/authors/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid author id' });
    }

    const author = await Author.findById(id);
    if (!author) {
      return res.status(404).json({ error: 'Author not found' });
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    if (Object.prototype.hasOwnProperty.call(body, 'name')) {
      author.name = body.name;
    }
    if (Object.prototype.hasOwnProperty.call(body, 'born')) {
      author.born = body.born;
    }

    await author.save();
    return res.status(200).json(author);
  } catch (err) {
    return handleDbError(err, res, next);
  }
});

app.delete('/api/authors/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid author id' });
    }

    const author = await Author.findById(id);
    if (!author) {
      return res.status(404).json({ error: 'Author not found' });
    }

    const existingBookCount = await Book.countDocuments({ author: author._id });
    if (existingBookCount > 0) {
      return res.status(409).json({
        error: 'Cannot delete author who still has books',
      });
    }

    await Author.deleteOne({ _id: author._id });
    return res.status(204).send();
  } catch (err) {
    return handleDbError(err, res, next);
  }
});

// --- Books Routes ---

app.get('/api/books', async (req, res, next) => {
  try {
    const genreParam = getSingleParam(req.query.genre);
    const readParam = getSingleParam(req.query.read);
    const authorParam = getSingleParam(req.query.author);
    const tagParam = getSingleParam(req.query.tag);
    const qParam = getSingleParam(req.query.q);
    const sortParam = getSingleParam(req.query.sort);
    const orderParam = getSingleParam(req.query.order);
    const limitParam = getSingleParam(req.query.limit);
    const pageParam = getSingleParam(req.query.page);

    if (
      genreParam.repeated ||
      readParam.repeated ||
      authorParam.repeated ||
      tagParam.repeated ||
      qParam.repeated ||
      sortParam.repeated ||
      orderParam.repeated ||
      limitParam.repeated ||
      pageParam.repeated
    ) {
      return res.status(400).json({ error: 'Repeated query parameters are not allowed' });
    }

    const filter = {};

    if (genreParam.value !== undefined) {
      if (!GENRES.includes(genreParam.value)) {
        return res.status(400).json({ error: 'Invalid genre query parameter' });
      }
      filter.genre = genreParam.value;
    }

    if (readParam.value !== undefined) {
      if (readParam.value === 'true') {
        filter.read = true;
      } else if (readParam.value === 'false') {
        filter.read = false;
      } else {
        return res.status(400).json({ error: 'Invalid read query parameter' });
      }
    }

    if (authorParam.value !== undefined) {
      if (!isValidObjectId(authorParam.value)) {
        return res.status(400).json({ error: 'Invalid author query parameter' });
      }
      filter.author = new mongoose.Types.ObjectId(authorParam.value);
    }

    if (tagParam.value !== undefined) {
      const normalizedTag = String(tagParam.value).trim().toLowerCase();
      if (!normalizedTag) {
        return res.status(400).json({ error: 'Invalid tag query parameter' });
      }
      filter.tags = normalizedTag;
    }

    if (qParam.value !== undefined) {
      const escaped = escapeRegex(String(qParam.value));
      filter.title = new RegExp(escaped, 'i');
    }

    const allowedSortFields = ['title', 'year', 'rating', 'createdAt'];
    const sortField =
      sortParam.value !== undefined ? sortParam.value : 'createdAt';
    if (!allowedSortFields.includes(sortField)) {
      return res.status(400).json({ error: 'Invalid sort query parameter' });
    }

    const orderValue =
      orderParam.value !== undefined ? orderParam.value : 'asc';
    if (orderValue !== 'asc' && orderValue !== 'desc') {
      return res.status(400).json({ error: 'Invalid order query parameter' });
    }
    const direction = orderValue === 'desc' ? -1 : 1;

    let limit = 10;
    if (limitParam.value !== undefined) {
      if (!/\d+$/.test(limitParam.value)) {
        return res.status(400).json({ error: 'Invalid limit query parameter' });
      }
      limit = Number(limitParam.value);
      if (limit < 1 || limit > 50) {
        return res.status(400).json({
          error: 'Limit must be an integer between 1 and 50',
        });
      }
    }

    let page = 1;
    if (pageParam.value !== undefined) {
      if (!/\d+$/.test(pageParam.value)) {
        return res.status(400).json({ error: 'Invalid page query parameter' });
      }
      page = Number(pageParam.value);
      if (page < 1) {
        return res.status(400).json({
          error: 'Page must be an integer greater than or equal to 1',
        });
      }
    }

    const skip = (page - 1) * limit;
    const sortSpec =
      sortField === 'createdAt'
        ? { createdAt: direction, _id: direction }
        : { [sortField]: direction, _id: 1 };

    const [books, totalCount] = await Promise.all([
      Book.find(filter)
        .populate('author', 'name')
        .sort(sortSpec)
        .skip(skip)
        .limit(limit),
      Book.countDocuments(filter),
    ]);

    res.set('X-Total-Count', String(totalCount));
    return res.status(200).json(books);
  } catch (err) {
    return handleDbError(err, res, next);
  }
});

app.get('/api/books/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid book id' });
    }

    const book = await Book.findById(id).populate('author', 'name');
    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }

    return res.status(200).json(book);
  } catch (err) {
    return handleDbError(err, res, next);
  }
});

app.post('/api/books', async (req, res, next) => {
  try {
    const body = req.body && typeof req.body === 'object' ? { ...req.body } : {};
    delete body.id;
    delete body._id;

    if (!body.author || !isValidObjectId(String(body.author))) {
      return res.status(400).json({
        error: 'Author must be a valid existing author id',
        details: ['Author must be a valid existing author id'],
      });
    }

    const existingAuthor = await Author.findById(body.author);
    if (!existingAuthor) {
      return res.status(400).json({
        error: 'Referenced author does not exist',
        details: ['Referenced author does not exist'],
      });
    }

    const book = new Book({
      title: body.title,
      author: existingAuthor._id,
      year: body.year,
      genre: body.genre,
      read: body.read,
      rating: body.rating,
      tags: body.tags,
    });

    await book.save({
      collation: { locale: 'en', strength: 2 },
    });
    await book.populate('author', 'name');

    res.set('Location', `/api/books/${book.id}`);
    return res.status(201).json(book);
  } catch (err) {
    return handleDbError(err, res, next);
  }
});

app.patch('/api/books/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid book id' });
    }

    const book = await Book.findById(id);
    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }

    const body = req.body && typeof req.body === 'object' ? body : {};

    if (Object.prototype.hasOwnProperty.call(body, 'author')) {
      if (!body.author || !isValidObjectId(String(body.author))) {
        return res.status(400).json({
          error: 'Author must be a valid existing author id',
          details: ['Author must be a valid existing author id'],
        });
      }
      const existingAuthor = await Author.findById(body.author);
      if (!existingAuthor) {
        return res.status(400).json({
          error: 'Referenced author does not exist',
          details: ['Referenced author does not exist'],
        });
      }
      book.author = existingAuthor._id;
    }

    if (Object.prototype.hasOwnProperty.call(body, 'title')) {
      book.title = body.title;
    }
    if (Object.prototype.hasOwnProperty.call(body, 'year')) {
      book.year = body.year;
    }
    if (Object.prototype.hasOwnProperty.call(body, 'genre')) {
      book.genre = body.genre;
    }
    if (Object.prototype.hasOwnProperty.call(body, 'read')) {
      book.read = body.read;
    }
    if (Object.prototype.hasOwnProperty.call(body, 'rating')) {
      book.rating = body.rating;
    }
    if (Object.prototype.hasOwnProperty.call(body, 'tags')) {
      book.tags = body.tags;
    }

    await book.save({
      collation: { locale: 'en', strength: 2 },
    });
    await book.populate('author', 'name');

    return res.status(200).json(book);
  } catch (err) {
    return handleDbError(err, res, next);
  }
});

app.put('/api/books/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid book id' });
    }

    const book = await Book.findById(id);
    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};

    if (!body.author || !isValidObjectId(String(body.author))) {
      return res.status(400).json({
        error: 'Author must be a valid existing author id',
        details: ['Author must be a valid existing author id'],
      });
    }

    const existingAuthor = await Author.findById(body.author);
    if (!existingAuthor) {
      return res.status(400).json({
        error: 'Referenced author does not exist',
        details: ['Referenced author does not exist'],
      });
    }

    book.title = body.title;
    book.author = existingAuthor._id;
    book.year = body.year;
    book.genre =
      Object.prototype.hasOwnProperty.call(body, 'genre') && body.genre !== undefined
        ? body.genre
        : 'other';
    book.read =
      Object.prototype.hasOwnProperty.call(body, 'read') && body.read !== undefined
        ? body.read
        : false;
    book.rating =
      Object.prototype.hasOwnProperty.call(body, 'rating') && body.rating !== undefined
        ? body.rating
        : null;
    book.tags =
      Object.prototype.hasOwnProperty.call(body, 'tags') && body.tags !== undefined
        ? body.tags
        : [];

    await book.save({
      collation: { locale: 'en', strength: 2 },
    });
    await book.populate('author', 'name');

    return res.status(200).json(book);
  } catch (err) {
    return handleDbError(err, res, next);
  }
});

app.delete('/api/books/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid book id' });
    }

    const deleted = await Book.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Book not found' });
    }

    return res.status(204).send();
  } catch (err) {
    return handleDbError(err, res, next);
  }
});

// --- Stats Route ---

app.get('/api/stats', async (req, res, next) => {
  try {
    const [allBooks, totalAuthors] = await Promise.all([
      Book.find().lean(),
      Author.countDocuments(),
    ]);

    const totalBooks = allBooks.length;
    const readBooks = allBooks.filter((b) => b.read === true).length;
    const unreadBooks = totalBooks - readBooks;

    const rated = allBooks.filter(
      (b) => typeof b.rating === 'number' && !Number.isNaN(b.rating)
    );
    const averageRating =
      rated.length > 0
        ? Number(
            (
              rated.reduce((sum, b) => sum + b.rating, 0) / rated.length
            ).toFixed(2)
          )
        : null;

    const genreCountsMap = new Map();
    for (const b of allBooks) {
      const g = b.genre || 'other';
      genreCountsMap.set(g, (genreCountsMap.get(g) || 0) + 1);
    }

    const byGenre = Array.from(genreCountsMap.entries()).map(([genre, count]) => ({
      genre,
      count,
    }));

    return res.status(200).json({
      totalBooks,
      totalAuthors,
      readBooks,
      unreadBooks,
      ratedBooks: rated.length,
      averageRating,
      byGenre,
    });
  } catch (err) {
    return handleDbError(err, res, next);
  }
});

// --- Unmatched /api Routes & Error Middleware ---

app.use('/api', (req, res) => {
  return res.status(404).json({ error: 'Not found' });
});

app.use((err, req, res, next) => {
  console.error(err);
  return res.status(500).json({ error: 'Something went wrong' });
});

async function startServer() {
  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    await Promise.all([Author.init(), Book.init()]);

    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to connect to MongoDB or start server:', err.message);
    process.exit(1);
  }
}

startServer();
