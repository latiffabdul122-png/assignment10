import { useEffect, useState } from "react";
import { booksApi, clearSession } from "../api";

export default function BooksView({ user, onLogout }) {
  const [books, setBooks] = useState([]);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editAuthor, setEditAuthor] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadBooks() {
    setError("");
    setLoading(true);
    try {
      const data = await booksApi.list();
      setBooks(Array.isArray(data) ? data : data.books || []);
    } catch (err) {
      setError(err.message || "Failed to load books");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBooks();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    try {
      await booksApi.create({ title, author });
      setTitle("");
      setAuthor("");
      await loadBooks();
    } catch (err) {
      setError(err.message || "Failed to create book");
    }
  }

  function startEdit(book) {
    setEditingId(book._id || book.id);
    setEditTitle(book.title || "");
    setEditAuthor(book.author || "");
  }

  async function handleUpdate(e, id) {
    e.preventDefault();
    setError("");
    try {
      await booksApi.update(id, { title: editTitle, author: editAuthor });
      setEditingId(null);
      await loadBooks();
    } catch (err) {
      setError(err.message || "Failed to update book");
    }
  }

  async function handleDelete(id) {
    setError("");
    try {
      await booksApi.remove(id);
      await loadBooks();
    } catch (err) {
      setError(err.message || "Failed to delete book");
    }
  }

  function handleSignOut() {
    clearSession();
    onLogout?.();
  }

  return (
    <div style={{ maxWidth: 720, margin: "2rem auto", padding: "0 1rem" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h2>Books</h2>
          <p style={{ margin: 0, fontSize: "0.9rem" }}>
            Signed in as <strong>{user?.email}</strong> ({user?.role || "user"})
          </p>
        </div>
        <button type="button" onClick={handleSignOut}>
          Log Out
        </button>
      </header>

      <form onSubmit={handleCreate} style={{ margin: "1.5rem 0", display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
        <input
          type="text"
          placeholder="Book title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          style={{ padding: "0.5rem", flex: 1, minWidth: 180 }}
        />
        <input
          type="text"
          placeholder="Author"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          required
          style={{ padding: "0.5rem", flex: 1, minWidth: 180 }}
        />
        <button type="submit">Add Book</button>
      </form>

      {error && <p style={{ color: "crimson" }}>{error}</p>}

      {loading ? (
        <p>Loading books...</p>
      ) : books.length === 0 ? (
        <p>No books found for this account yet.</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {books.map((book) => {
            const id = book._id || book.id;
            const isEditing = editingId === id;
            return (
              <li
                key={id}
                style={{
                  border: "1px solid #ddd",
                  borderRadius: 6,
                  padding: "0.75rem 1rem",
                  marginBottom: "0.75rem",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "0.75rem",
                }}
              >
                {isEditing ? (
                  <form onSubmit={(e) => handleUpdate(e, id)} style={{ display: "flex", gap: "0.5rem", flex: 1, flexWrap: "wrap" }}>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      required
                      style={{ padding: "0.4rem", flex: 1 }}
                    />
                    <input
                      type="text"
                      value={editAuthor}
                      onChange={(e) => setEditAuthor(e.target.value)}
                      required
                      style={{ padding: "0.4rem", flex: 1 }}
                    />
                    <button type="submit">Save</button>
                    <button type="button" onClick={() => setEditingId(null)}>
                      Cancel
                    </button>
                  </form>
                ) : (
                  <>
                    <div>
                      <strong>{book.title}</strong> — {book.author}
                      {book.owner && (
                        <div style={{ fontSize: "0.8rem", opacity: 0.75 }}>
                          Owner: {typeof book.owner === "object" ? book.owner.email || book.owner._id : book.owner}
                        </div>
                      )}
                    </div>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <button type="button" onClick={() => startEdit(book)}>
                        Edit
                      </button>
                      <button type="button" onClick={() => handleDelete(id)}>
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
