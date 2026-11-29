import mongoose from 'mongoose';
import { applyIdTransform } from './Author.js';

const currentYear = new Date().getFullYear();

const GENRES = [
  'fiction',
  'non-fiction',
  'science',
  'history',
  'fantasy',
  'other',
];

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [1, 'Title must be at least 1 character'],
      maxlength: [100, 'Title must be at most 100 characters'],
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Author',
      required: [true, 'Author is required'],
    },
    year: {
      type: Number,
      required: [true, 'Year is required'],
      min: [1000, 'Year must be at least 1000'],
      max: [currentYear, `Year cannot be greater than ${currentYear}`],
      validate: {
        validator: Number.isInteger,
        message: 'Year must be an integer',
      },
    },
    genre: {
      type: String,
      enum: {
        values: GENRES,
        message: 'Invalid genre',
      },
      default: 'other',
    },
    read: {
      type: Boolean,
      default: false,
    },
    rating: {
      type: Number,
      default: null,
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating must be at most 5'],
      validate: [
        {
          validator: (v) => v === null || v === undefined || Number.isInteger(v),
          message: 'Rating must be an integer or null',
        },
        {
          validator: function (v) {
            if (v === null || v === undefined) return true;
            const isRead =
              typeof this.get === 'function' ? this.get('read') : this.read;
            return Boolean(isRead);
          },
          message: 'Rating is only allowed when read is true',
        },
      ],
    },
    tags: {
      type: [
        {
          type: String,
          trim: true,
          lowercase: true,
          minlength: [1, 'Each tag must be at least 1 character'],
          maxlength: [20, 'Each tag must be at most 20 characters'],
        },
      ],
      default: [],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length <= 5,
        message: 'At most 5 tags are allowed',
      },
    },
  },
  {
    timestamps: true,
    strict: true,
    toJSON: {
      transform(doc, ret) {
        applyIdTransform(doc, ret);
        if (ret.author && typeof ret.author === 'object') {
          const authorId = ret.author._id
            ? ret.author._id.toString()
            : ret.author.id?.toString();
          ret.author = {
            id: authorId,
            name: ret.author.name,
          };
        }
        return ret;
      },
    },
    toObject: { transform: applyIdTransform },
  }
);

bookSchema.index(
  { author: 1, title: 1 },
  { unique: true, collation: { locale: 'en', strength: 2 } }
);

export { GENRES };
export const Book = mongoose.model('Book', bookSchema);
