import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import { ArrowLeft, UserPlus } from "lucide-react";

export default function Register() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await api.post("register/", { username, password });
      alert("Account created! Please log in.");
      navigate("/login");
    } catch (err) {
      setError("Username already taken or invalid data.");
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      
      <div className="card fade-in" style={{ width: "100%", maxWidth: "400px" }}>
        
        {/* Header with Back Button */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
          <Link to="/" style={{ color: "var(--text-muted)", display: "flex", alignItems: "center" }}>
            <ArrowLeft size={24} />
          </Link>
          <h1 style={{ margin: 0, fontSize: "2rem" }}>Register</h1>
        </div>

        <form onSubmit={handleRegister}>
          <div style={{ marginBottom: 15 }}>
            <label style={{ display: "block", marginBottom: 5, color: "var(--text-muted)" }}>Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Choose a username"
              required
            />
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", marginBottom: 5, color: "var(--text-muted)" }}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Choose a password"
              required
            />
          </div>

          {error && <p style={{ color: "var(--danger)", marginBottom: 15 }}>{error}</p>}

          <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
            <UserPlus size={18} /> Create Account
          </button>
        </form>

        <div style={{ marginTop: 20, textAlign: "center", fontSize: "0.9rem", color: "var(--text-muted)" }}>
          Already have an account? <Link to="/login" style={{ color: "var(--primary-color)", fontWeight: "bold" }}>Login</Link>
        </div>
      </div>
    </div>
  );
}