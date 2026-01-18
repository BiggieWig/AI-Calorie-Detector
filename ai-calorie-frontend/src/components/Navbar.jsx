import { Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, PlusCircle, History, LogOut } from "lucide-react";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(15, 23, 42, 0.8)',
      backdropFilter: 'blur(10px)',
      borderBottom: '1px solid rgba(255,255,255,0.1)'
    }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 20px', margin: '0 auto' }}>
        
        <Link to="/dashboard" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ background: 'linear-gradient(135deg, #10b981, #3b82f6)', width: 32, height: 32, borderRadius: 8 }}></div>
          <span style={{ fontWeight: 800, fontSize: '1.2rem', color: 'white', letterSpacing: '-0.5px' }}>
            AI-Calorie
          </span>
        </Link>

        <div style={{ display: 'flex', gap: '5px' }}>
          <Link to="/dashboard" className={`btn btn-ghost ${isActive('/dashboard') ? 'active' : ''}`}>
            <LayoutDashboard size={20} />
          </Link>
          <Link to="/upload" className={`btn btn-ghost ${isActive('/upload') ? 'active' : ''}`}>
            <PlusCircle size={20} color={isActive('/upload') ? '#10b981' : 'currentColor'} />
          </Link>
          <Link to="/history" className={`btn btn-ghost ${isActive('/history') ? 'active' : ''}`}>
            <History size={20} />
          </Link>
          <button onClick={handleLogout} className="btn btn-ghost" style={{ color: '#ef4444' }}>
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;