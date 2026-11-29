import { request } from './http.js';

export function listAuthors(signal) {
  return request('/api/authors', { signal });
}

export function createAuthor(authorData) {
  return request('/api/authors', { method: 'POST', body: authorData });
}

export function deleteAuthor(id) {
  return request(`/api/authors/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
