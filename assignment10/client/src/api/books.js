import { request } from './http.js';

export function listBooks(query, signal) {
  return request('/api/books', { query, signal });
}

export function createBook(bookData) {
  return request('/api/books', { method: 'POST', body: bookData });
}

export function patchBook(id, updates) {
  return request(`/api/books/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: updates,
  });
}

export function updateBook(id, bookData) {
  return request(`/api/books/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: bookData,
  });
}

export function deleteBook(id) {
  return request(`/api/books/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function getStats(signal) {
  return request('/api/stats', { signal });
}
