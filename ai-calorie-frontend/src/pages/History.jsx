import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../api/axios";
import { Trash2, Calendar } from "lucide-react";

function History() {
  const [meals, setMeals] = useState([]);

  useEffect(() => {
    api.get("meals/").then(res => setMeals(res.data));
  }, []);

  const handleDelete = (id) => {
    if (confirm("Delete this meal?")) {
      api.delete(`meals/${id}/`).then(() => setMeals(meals.filter(m => m.id !== id)));
    }
  };

  return (
    <>
      <Navbar />
      <div className="container fade-in">
        <h1>History</h1>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
          {meals.map(meal => (
            <div key={meal.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ height: 180, overflow: 'hidden', position: 'relative' }}>
                <img src={`http://127.0.0.1:8000${meal.image}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 10, background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)' }}>
                  <h3 style={{ margin: 0 }}>{meal.calories} kcal</h3>
                </div>
              </div>
              
              <div style={{ padding: 15 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                   <span style={{ fontSize: '0.9rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 5 }}>
                     <Calendar size={14} /> {new Date(meal.created_at).toLocaleDateString()}
                   </span>
                   <button onClick={() => handleDelete(meal.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}>
                     <Trash2 size={18} />
                   </button>
                </div>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                  {meal.detected_foods.map((f, i) => (
                    <span key={i} style={{ fontSize: '0.8rem', background: '#334155', padding: '2px 8px', borderRadius: 4 }}>
                      {f.food} ({f.grams}g)
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
export default History;