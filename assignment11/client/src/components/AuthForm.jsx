import { useState } from "react";
import { authApi, setSession } from "../api";

export default function AuthForm({ onAuthSuccess }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data =
        mode === "login"
          ? await authApi.login(email, password)
          : await authApi.register(name, email, password);

      const token = data.token || data.accessToken || "";
      const user = data.user || { email, role: data.role || "user" };
      setSession(token, user);
      onAuthSuccess?.(user);
    } catch (err) {
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 400, margin: "2rem auto" }}>
      <h2>{mode === "login" ? "Log In" : "Create Account"}</h2>
      <form onSubmit={handleSubmit}>
        {mode === "register" && (
          <div style={{ marginBottom: "0.75rem" }}>
            <label>
              Name
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                style={{ display: "block", width: "100%", padding: "0.5rem" }}
              />
            </label>
          </div>
        )}
        <div style={{ marginBottom: "0.75rem" }}>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ display: "block", width: "100%", padding: "0.5rem" }}
            />
          </label>
        </div>
        <div style={{ marginBottom: "0.75rem" }}>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ display: "block", width: "100%", padding: "0.5rem" }}
            />
          </label>
        </div>
        {error && <p style={{ color: "crimson" }}>{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? "Please wait..." : mode === "login" ? "Log In" : "Register"}
        </button>
      </form>
      <button
        type="button"
        onClick={() => {
          setError("");
          setMode(mode === "login" ? "register" : "login");
        }}
        style={{ marginTop: "1rem" }}
      >
        {mode === "login" ? "Need an account? Register" : "Already have an account? Log In"}
      </button>
    </div>
  );
}
