import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

function Landing() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, textAlign: 'center' }}>
      <div className="fade-in" style={{ maxWidth: 500 }}>
        
        <div style={{ marginBottom: 30 }}>
            {/* Logo Placeholder */}
            <div style={{ background: 'linear-gradient(135deg, #10b981, #3b82f6)', width: 80, height: 80, borderRadius: 20, margin: '0 auto 20px', boxShadow: '0 0 30px rgba(16, 185, 129, 0.4)' }}></div>
            <h1 style={{ fontSize: '3.5rem', margin: 0, lineHeight: 1.1 }}>AI-Calorie</h1>
            <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)', marginTop: 10 }}>
              Track your diet with the power of AI.
            </p>
        </div>

        <div style={{ display: "flex", gap: 15, justifyContent: "center" }}>
          <Link to="/login" className="btn btn-primary" style={{ padding: '15px 30px', fontSize: '1.1rem' }}>
            Login
          </Link>
          <Link to="/register" className="btn btn-ghost" style={{ padding: '15px 30px', fontSize: '1.1rem', border: '1px solid rgba(255,255,255,0.1)' }}>
            Register <ArrowRight size={18} />
          </Link>
        </div>

      </div>
    </div>
  );
}

export default Landing;