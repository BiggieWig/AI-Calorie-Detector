import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../api/axios";
import { Trophy, Flame, Target, Edit2 } from "lucide-react";

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [editing, setEditing] = useState(false);
  const [newGoal, setNewGoal] = useState(2000);
  const [newType, setNewType] = useState("LOSE");

  const loadStats = () => {
    api.get("dashboard/").then(res => {
      setStats(res.data);
      setNewGoal(res.data.calorie_goal);
      setNewType(res.data.goal_type);
    });
  };

  useEffect(() => { loadStats(); }, []);

  const handleUpdate = () => {
    api.put("profile/update/", { daily_calorie_goal: newGoal, goal_type: newType })
      .then(res => {
        setStats({ ...stats, ...res.data.profile, ...res.data.gamification });
        setEditing(false);
        loadStats();
      });
  };

  if (!stats) return <div className="container">Loading...</div>;

  const progress = Math.min((stats.calories_today / stats.calorie_goal) * 100, 100);
  const isOver = stats.calories_today > (stats.calorie_goal + 100) && stats.goal_type === 'LOSE';

  return (
    <>
      <Navbar />
      <div className="container fade-in">
        
        {/* HERO SECTION (Date Only) */}
        <div style={{ textAlign: 'center', marginTop: 20, marginBottom: 30 }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', fontWeight: 500, margin: 0 }}>
            {stats.date}
          </p>
        </div>

        {/* MAIN STATS GRID */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 15, marginBottom: 30 }}>
          
          <div className="card" style={{ textAlign: 'center', background: 'linear-gradient(135deg, #1e293b, #0f172a)' }}>
            <Flame size={32} color="#fb923c" style={{ marginBottom: 10 }} />
            <div style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>{stats.streak}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Day Streak</div>
          </div>

          <div className="card" style={{ textAlign: 'center' }}>
            <Target size={32} color="#3b82f6" style={{ marginBottom: 10 }} />
            <div style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>{stats.calorie_goal}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Daily Target</div>
          </div>

        </div>

        {/* PROGRESS CARD */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h2 style={{ margin: 0 }}>Calories Today</h2>
            <button onClick={() => setEditing(!editing)} className="btn btn-ghost" style={{ padding: 5 }}>
              <Edit2 size={16} />
            </button>
          </div>

          {editing ? (
            <div className="fade-in" style={{ background: '#0f172a', padding: 15, borderRadius: 12 }}>
              <select value={newType} onChange={e => setNewType(e.target.value)}>
                <option value="LOSE">Lose Weight (Deficit)</option>
                <option value="GAIN">Gain Weight (Surplus)</option>
              </select>
              <input type="number" value={newGoal} onChange={e => setNewGoal(e.target.value)} />
              <button onClick={handleUpdate} className="btn btn-primary" style={{ width: '100%' }}>Save Goal</button>
            </div>
          ) : (
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '3.5rem', fontWeight: 800, color: isOver ? '#ef4444' : 'var(--primary-color)' }}>
                {stats.calories_today}
              </div>
              <p style={{ color: 'var(--text-muted)' }}>kcal consumed</p>

              <div style={{ height: 12, background: '#334155', borderRadius: 6, margin: '20px 0', overflow: 'hidden' }}>
                <div style={{ width: `${progress}%`, height: '100%', background: isOver ? '#ef4444' : 'var(--primary-color)', borderRadius: 6, transition: 'width 1s ease' }}></div>
              </div>
              
              <p style={{ color: isOver ? '#ef4444' : 'var(--text-muted)', fontSize: '0.9rem' }}>
                {isOver ? "⚠️ You are over your limit!" : "You are on track."}
              </p>
            </div>
          )}
        </div>

        {/* BADGES */}
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Trophy size={20} color="#fbbf24" /> Achievements
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {stats.badges.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No badges yet. Start logging!</p>}
          {stats.badges.map((b, i) => (
            <div key={i} style={{ 
              background: 'rgba(251, 191, 36, 0.1)', color: '#fbbf24', 
              border: '1px solid rgba(251, 191, 36, 0.2)',
              padding: '8px 16px', borderRadius: 20, fontSize: '0.9rem', fontWeight: 600 
            }}>
              {b}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export default Dashboard;