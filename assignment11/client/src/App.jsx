import { useState } from "react";
import { clearSession, getToken } from "./api";
import AuthForm from "./components/AuthForm";
import BooksView from "./components/BooksView";

function loadSavedUser() {
  const token = getToken();
  if (!token) return null;
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : { email: "Authenticated User", role: "user" };
  } catch {
    return { email: "Authenticated User", role: "user" };
  }
}

export default function App() {
  const [user, setUser] = useState(loadSavedUser);

  function handleLogout() {
    clearSession();
    setUser(null);
  }

  if (!user) {
    return <AuthForm onAuthSuccess={(loggedInUser) => setUser(loggedInUser)} />;
  }

  return <BooksView user={user} onLogout={handleLogout} />;
}
