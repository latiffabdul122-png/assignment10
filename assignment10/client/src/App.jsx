import { useEffect, useState } from 'react';
import { createAuthor, deleteAuthor, listAuthors } from './api/authors.js';
import {
  createBook,
  deleteBook,
  getStats,
  listBooks,
  patchBook,
  updateBook,
} from './api/books.js';

const GENRES = [
  'fiction',
  'non-fiction',
  'science',
  'history',
  'fantasy',
  'other',
];

const PAGE_LIMIT = 5;

function parseTagsInput(raw) {
  return raw
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
}

function formatError(err) {
  return {
    message: err?.message || 'Unexpected error',
    details: Array.isArray(err?.details) ? err.details : [],
  };
}

export default function App() {
  const [books, setBooks] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [stats, setStats] = useState(null);
  const [totalCount, setTotalCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [authorError, setAuthorError] = useState(null);

  const [busy, setBusy] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  // Filters, sorting, pagination
  const [search, setSearch] = useState('');
  const [genreFilter, setGenreFilter] = useState('');
  const [readFilter, setReadFilter] = useState('');
  const [authorFilter, setAuthorFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('asc');
  const [page, setPage] = useState(1);

  // Add book form state
  const [newTitle, setNewTitle] = useState('');
  const [newAuthorId, setNewAuthorId] = useState('');
  const [newYear, setNewYear] = useState('');
  const [newGenre, setNewGenre] = useState('other');
  const [newRead, setNewRead] = useState(false);
  const [newRating, setNewRating] = useState('');
  const [newTags, setNewTags] = useState('');

  // Edit book state
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editAuthorId, setEditAuthorId] = useState('');
  const [editYear, setEditYear] = useState('');
  const [editGenre, setEditGenre] = useState('other');
  const [editRead, setEditRead] = useState(false);
  const [editRating, setEditRating] = useState('');
  const [editTags, setEditTags] = useState('');

  // Add author form state
  const [authorName, setAuthorName] = useState('');
  const [authorBorn, setAuthorBorn] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadAuthorsOnly() {
      try {
        const res = await listAuthors(controller.signal);
        const list = Array.isArray(res.data) ? res.data : [];
        setAuthors(list);
        if (!newAuthorId && list.length > 0) {
          setNewAuthorId(list[0].id);
        }
      } catch (err) {
        if (err.name === 'AbortError') return;
        setAuthorError(formatError(err));
      }
    }

    loadAuthorsOnly();
    return () => controller.abort();
  }, [refreshTick]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadBooksAndStats() {
      setLoading(true);
      setError(null);
      try {
        const query = {
          q: search.trim() || undefined,
          genre: genreFilter || undefined,
          read: readFilter || undefined,
          author: authorFilter || undefined,
          sort: sortBy,
          order: sortOrder,
          page,
          limit: PAGE_LIMIT,
        };

        const [booksRes, statsRes] = await Promise.all([
          listBooks(query, controller.signal),
          getStats(controller.signal),
        ]);

        const list = Array.isArray(booksRes.data) ? booksRes.data : [];
        const count =
          typeof booksRes.totalCount === 'number' && !Number.isNaN(booksRes.totalCount)
            ? booksRes.totalCount
            : list.length;

        if (list.length === 0 && page > 1 && count > 0) {
          setPage((prev) => Math.max(1, prev - 1));
          return;
        }

        setBooks(list);
        setTotalCount(count);
        setStats(statsRes.data);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(formatError(err));
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadBooksAndStats();
    return () => controller.abort();
  }, [
    search,
    genreFilter,
    readFilter,
    authorFilter,
    sortBy,
    sortOrder,
    page,
    refreshTick,
  ]);

  async function handleCreateBook(e) {
    e.preventDefault();
    setActionError(null);
    setBusy(true);

    try {
      const payload = {
        title: newTitle,
        author: newAuthorId,
        year: newYear === '' ? undefined : Number(newYear),
        genre: newGenre,
        read: newRead,
        rating: newRating === '' ? null : Number(newRating),
        tags: parseTagsInput(newTags),
      };

      await createBook(payload);
      setNewTitle('');
      setNewYear('');
      setNewGenre('other');
      setNewRead(false);
      setNewRating('');
      setNewTags('');
      setPage(1);
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setActionError(formatError(err));
    } finally {
      setBusy(false);
    }
  }

  function beginEditBook(book) {
    setActionError(null);
    setEditingId(book.id);
    setEditTitle(book.title ?? '');
    setEditAuthorId(book.author?.id || '');
    setEditYear(book.year !== undefined ? String(book.year) : '');
    setEditGenre(book.genre || 'other');
    setEditRead(Boolean(book.read));
    setEditRating(
      book.rating !== null && book.rating !== undefined ? String(book.rating) : ''
    );
    setEditTags(Array.isArray(book.tags) ? book.tags.join(', ') : '');
  }

  async function handleSaveEdit(e, bookId) {
    e.preventDefault();
    setActionError(null);
    setBusy(true);

    try {
      const payload = {
        title: editTitle,
        author: editAuthorId,
        year: editYear === '' ? undefined : Number(editYear),
        genre: editGenre,
        read: editRead,
        rating: editRating === '' ? null : Number(editRating),
        tags: parseTagsInput(editTags),
      };

      await updateBook(bookId, payload);
      setEditingId(null);
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setActionError(formatError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleRead(book) {
    setActionError(null);
    setBusy(true);
    try {
      const nextRead = !book.read;
      const body = nextRead ? { read: true } : { read: false, rating: null };
      await patchBook(book.id, body);
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setActionError(formatError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleRatingChange(book, nextRatingStr) {
    setActionError(null);
    setBusy(true);
    try {
      const nextRating = nextRatingStr === '' ? null : Number(nextRatingStr);
      await patchBook(book.id, { rating: nextRating });
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setActionError(formatError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteBook(bookId) {
    setActionError(null);
    setBusy(true);
    try {
      await deleteBook(bookId);
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setActionError(formatError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateAuthor(e) {
    e.preventDefault();
    setAuthorError(null);
    setBusy(true);
    try {
      const payload = {
        name: authorName,
        born: authorBorn === '' ? undefined : Number(authorBorn),
      };
      const created = await createAuthor(payload);
      setAuthorName('');
      setAuthorBorn('');
      if (created.data?.id) {
        setNewAuthorId(created.data.id);
      }
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setAuthorError(formatError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteAuthor(id) {
    setAuthorError(null);
    setBusy(true);
    try {
      await deleteAuthor(id);
      if (authorFilter === id) {
        setAuthorFilter('');
      }
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setAuthorError(formatError(err));
    } finally {
      setBusy(false);
    }
  }

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_LIMIT));

  return (
    <main style={{ maxWidth: 960, margin: '0 auto', padding: 24, fontFamily: 'sans-serif' }}>
      <h1>Reading List</h1>

      {stats && (
        <section style={{ border: '1px solid #ccc', padding: 12, marginBottom: 20 }}>
          <h2>Statistics</h2>
          <p>
            Books: <strong>{stats.totalBooks}</strong> | Authors:{' '}
            <strong>{stats.totalAuthors}</strong> | Read:{' '}
            <strong>{stats.readBooks}</strong> | Unread:{' '}
            <strong>{stats.unreadBooks}</strong> | Average Rating:{' '}
            <strong>{stats.averageRating === null ? 'N/A' : stats.averageRating}</strong>
          </p>
          <div>
            Genres:{' '}
            {Array.isArray(stats.byGenre) && stats.byGenre.length > 0
              ? stats.byGenre.map((g) => `${g.genre} (${g.count})`).join(', ')
              : 'None'}
          </div>
        </section>
      )}

      <section style={{ border: '1px solid #ccc', padding: 12, marginBottom: 20 }}>
        <h2>Add Book</h2>
        {actionError && (
          <div role="alert" style={{ color: 'crimson', marginBottom: 10 }}>
            <strong>{actionError.message}</strong>
            {actionError.details.length > 0 && (
              <ul>
                {actionError.details.map((d, idx) => (
                  <li key={idx}>{d}</li>
                ))}
              </ul>
            )}
          </div>
        )}
        <form onSubmit={handleCreateBook}>
          <div style={{ marginBottom: 8 }}>
            <label>
              Title:{' '}
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
              />
            </label>
          </div>
          <div style={{ marginBottom: 8 }}>
            <label>
              Author:{' '}
              <select
                value={newAuthorId}
                onChange={(e) => setNewAuthorId(e.target.value)}
                required
              >
                <option value="">-- Select author --</option>
                {authors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div style={{ marginBottom: 8 }}>
            <label>
              Year:{' '}
              <input
                type="number"
                value={newYear}
                onChange={(e) => setNewYear(e.target.value)}
                required
              />
            </label>
          </div>
          <div style={{ marginBottom: 8 }}>
            <label>
              Genre:{' '}
              <select
                value={newGenre}
                onChange={(e) => setNewGenre(e.target.value)}
              >
                {GENRES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div style={{ marginBottom: 8 }}>
            <label>
              <input
                type="checkbox"
                checked={newRead}
                onChange={(e) => setNewRead(e.target.checked)}
              />{' '}
              Read
            </label>
          </div>
          <div style={{ marginBottom: 8 }}>
            <label>
              Rating (1-5):{' '}
              <input
                type="number"
                min="1"
                max="5"
                value={newRating}
                onChange={(e) => setNewRating(e.target.value)}
              />
            </label>
          </div>
          <div style={{ marginBottom: 8 }}>
            <label>
              Tags (comma-separated):{' '}
              <input
                type="text"
                value={newTags}
                onChange={(e) => setNewTags(e.target.value)}
              />
            </label>
          </div>
          <button type="submit" disabled={busy}>
            {busy ? 'Saving...' : 'Add Book'}
          </button>
        </form>
      </section>

      <section style={{ border: '1px solid #ccc', padding: 12, marginBottom: 20 }}>
        <h2>Filter, Search & Sort</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <input
            type="search"
            placeholder="Search title..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <select
            value={genreFilter}
            onChange={(e) => {
              setGenreFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All genres</option>
            {GENRES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          <select
            value={readFilter}
            onChange={(e) => {
              setReadFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All read states</option>
            <option value="true">Read</option>
            <option value="false">Unread</option>
          </select>
          <select
            value={authorFilter}
            onChange={(e) => {
              setAuthorFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All authors</option>
            {authors.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
          >
            <option value="createdAt">Sort: Created</option>
            <option value="title">Sort: Title</option>
            <option value="year">Sort: Year</option>
            <option value="rating">Sort: Rating</option>
          </select>
          <select
            value={sortOrder}
            onChange={(e) => {
              setSortOrder(e.target.value);
              setPage(1);
            }}
          >
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </div>
      </section>

      <section style={{ border: '1px solid #ccc', padding: 12, marginBottom: 20 }}>
        <h2>Books ({totalCount})</h2>
        {loading && <p>Loading books...</p>}
        {!loading && error && (
          <div role="alert" style={{ color: 'crimson' }}>
            <strong>{error.message}</strong>
            {error.details.length > 0 && (
              <ul>
                {error.details.map((d, idx) => (
                  <li key={idx}>{d}</li>
                ))}
              </ul>
            )}
          </div>
        )}
        {!loading && !error && books.length === 0 && <p>No books found.</p>}

        {!loading && !error && books.length > 0 && (
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {books.map((book) => (
              <li
                key={book.id}
                style={{ borderBottom: '1px solid #eee', padding: '12px 0' }}
              >
                {editingId === book.id ? (
                  <form onSubmit={(e) => handleSaveEdit(e, book.id)}>
                    <div style={{ marginBottom: 6 }}>
                      <label>
                        Title:{' '}
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          required
                        />
                      </label>
                    </div>
                    <div style={{ marginBottom: 6 }}>
                      <label>
                        Author:{' '}
                        <select
                          value={editAuthorId}
                          onChange={(e) => setEditAuthorId(e.target.value)}
                          required
                        >
                          {authors.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.name}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <div style={{ marginBottom: 6 }}>
                      <label>
                        Year:{' '}
                        <input
                          type="number"
                          value={editYear}
                          onChange={(e) => setEditYear(e.target.value)}
                          required
                        />
                      </label>
                    </div>
                    <div style={{ marginBottom: 6 }}>
                      <label>
                        Genre:{' '}
                        <select
                          value={editGenre}
                          onChange={(e) => setEditGenre(e.target.value)}
                        >
                          {GENRES.map((g) => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <div style={{ marginBottom: 6 }}>
                      <label>
                        <input
                          type="checkbox"
                          checked={editRead}
                          onChange={(e) => setEditRead(e.target.checked)}
                        />{' '}
                        Read
                      </label>
                    </div>
                    <div style={{ marginBottom: 6 }}>
                      <label>
                        Rating:{' '}
                        <input
                          type="number"
                          min="1"
                          max="5"
                          value={editRating}
                          onChange={(e) => setEditRating(e.target.value)}
                        />
                      </label>
                    </div>
                    <div style={{ marginBottom: 6 }}>
                      <label>
                        Tags:{' '}
                        <input
                          type="text"
                          value={editTags}
                          onChange={(e) => setEditTags(e.target.value)}
                        />
                      </label>
                    </div>
                    <button type="submit" disabled={busy}>
                      Save
                    </button>{' '}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setEditingId(null)}
                    >
                      Cancel
                    </button>
                  </form>
                ) : (
                  <div>
                    <div>
                      <strong>{book.title}</strong> ({book.year}) —{' '}
                      <span>Author: {book.author?.name || 'Unknown'}</span> —{' '}
                      <span>Genre: {book.genre}</span>
                    </div>
                    <div style={{ marginTop: 6 }}>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleToggleRead(book)}
                      >
                        {book.read ? 'Mark Unread' : 'Mark Read'}
                      </button>{' '}
                      <label>
                        Rating:{' '}
                        <select
                          disabled={busy}
                          value={
                            book.rating !== null && book.rating !== undefined
                              ? String(book.rating)
                              : ''
                          }
                          onChange={(e) => handleRatingChange(book, e.target.value)}
                        >
                          <option value="">None</option>
                          <option value="1">1</option>
                          <option value="2">2</option>
                          <option value="3">3</option>
                          <option value="4">4</option>
                          <option value="5">5</option>
                        </select>
                      </label>{' '}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => beginEditBook(book)}
                      >
                        Edit
                      </button>{' '}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDeleteBook(book.id)}
                      >
                        Delete
                      </button>
                    </div>
                    <div style={{ marginTop: 6 }}>
                      Tags:{' '}
                      {Array.isArray(book.tags) && book.tags.length > 0
                        ? book.tags.join(', ')
                        : 'none'}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}

        <div style={{ marginTop: 12 }}>
          <button
            type="button"
            disabled={busy || page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </button>{' '}
          <span>
            Page {page} of {totalPages}
          </span>{' '}
          <button
            type="button"
            disabled={busy || page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </button>
        </div>
      </section>

      <section style={{ border: '1px solid #ccc', padding: 12 }}>
        <h2>Authors</h2>
        {authorError && (
          <div role="alert" style={{ color: 'crimson', marginBottom: 10 }}>
            <strong>{authorError.message}</strong>
            {authorError.details.length > 0 && (
              <ul>
                {authorError.details.map((d, idx) => (
                  <li key={idx}>{d}</li>
                ))}
              </ul>
            )}
          </div>
        )}
        <form onSubmit={handleCreateAuthor} style={{ marginBottom: 12 }}>
          <input
            type="text"
            placeholder="Author name"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            required
          />{' '}
          <input
            type="number"
            placeholder="Born year (optional)"
            value={authorBorn}
            onChange={(e) => setAuthorBorn(e.target.value)}
          />{' '}
          <button type="submit" disabled={busy}>
            Add Author
          </button>
        </form>
        <ul>
          {authors.map((a) => (
            <li key={a.id} style={{ marginBottom: 6 }}>
              {a.name} {a.born ? `(b. ${a.born})` : ''}{' '}
              <button
                type="button"
                disabled={busy}
                onClick={() => handleDeleteAuthor(a.id)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
