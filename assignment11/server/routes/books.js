import { Router } from 'express';
import Book from '../models/Book.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { owner: req.user.id };
    const books = await Book.find(filter).sort({ createdAt: -1 });
    return res.json(books);
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { title, author, status } = req.body;
    const book = await Book.create({
      owner: req.user.id,
      title,
      author,
      status,
    });
    return res.status(201).json(book);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'You already have a book with this title' });
    }
    return next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin'
      ? { _id: req.params.id }
      : { _id: req.params.id, owner: req.user.id };
    const book = await Book.findOneAndUpdate(filter, req.body, {
      new: true,
      runValidators: true,
    });
    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }
    return res.json(book);
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin'
      ? { _id: req.params.id }
      : { _id: req.params.id, owner: req.user.id };
    const deleted = await Book.findOneAndDelete(filter);
    if (!deleted) {
      return res.status(404).json({ error: 'Book not found' });
    }
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
});

export default router;
