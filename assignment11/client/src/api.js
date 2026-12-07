const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api"\;

export function getToken() {
  return localStorage.getItem("token") || "";
}

export function setSession(token, user) {
  if (token) localStorage.setItem("token", token);
  if (user) localStorage.setItem("user", JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || data.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const authApi = {
  login: (email, password) =>
    request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  register: (name, email, password) =>
    request("/auth/register", { method: "POST", body: JSON.stringify({ name, email, password }) }),
};

export const booksApi = {
  list: () => request("/books"),
  create: (payload) => request("/books", { method: "POST", body: JSON.stringify(payload) }),
  update: (id, payload) => request(`/books/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  remove: (id) => request(`/books/${id}`, { method: "DELETE" }),
};
