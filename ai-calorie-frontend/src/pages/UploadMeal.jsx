import { useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";
import { Camera, Upload, ArrowRight } from "lucide-react";

function UploadMeal() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleFile = (e) => {
    if (e.target.files[0]) {
      setImage(e.target.files[0]);
      setPreview(URL.createObjectURL(e.target.files[0]));
      setResult(null);
    }
  };

  const handleUpload = async () => {
    const formData = new FormData();
    formData.append("image", image);
    setLoading(true);
    try {
      const res = await api.post("meals/upload/", formData, { headers: { "Content-Type": "multipart/form-data" } });
      setResult(res.data);
      if (res.data.gamification?.new_badges?.length) alert("New Badge Unlocked!");
    } catch {
      alert("Error uploading");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="container fade-in">
        <h1>Add Meal</h1>

        {!result ? (
          <div className="card" style={{ textAlign: 'center', borderStyle: 'dashed', borderWidth: 2, borderColor: '#334155' }}>
            <input type="file" accept="image/*" id="file" hidden onChange={handleFile} />
            <label htmlFor="file" style={{ cursor: 'pointer', display: 'block', padding: 40 }}>
              {preview ? (
                <img src={preview} style={{ maxWidth: '100%', borderRadius: 12, maxHeight: 300 }} />
              ) : (
                <div style={{ color: 'var(--text-muted)' }}>
                  <Camera size={48} style={{ marginBottom: 10 }} />
                  <p>Tap to take photo or upload</p>
                </div>
              )}
            </label>
            
            {preview && (
              <button onClick={handleUpload} disabled={loading} className="btn btn-primary" style={{ width: '100%', marginTop: 20 }}>
                {loading ? "Analyzing..." : <><Upload size={18} /> Analyze Food</>}
              </button>
            )}
          </div>
        ) : (
          <div className="card fade-in">
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: '3rem', color: 'var(--primary-color)', margin: 0 }}>{result.calories}</h2>
              <span style={{ color: 'var(--text-muted)' }}>Calories detected</span>
            </div>

            <div style={{ background: '#0f172a', padding: 15, borderRadius: 12, marginBottom: 20 }}>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, textAlign: 'left' }}>
                {result.foods.map((f, i) => (
                  <li key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #1e293b' }}>
                    <span style={{ color: 'white' }}>{f.food}</span>
                    <span style={{ color: '#94a3b8' }}>{f.grams}g ({f.calories} kcal)</span>
                  </li>
                ))}
              </ul>
            </div>

            <button onClick={() => navigate('/dashboard')} className="btn btn-ghost" style={{ width: '100%' }}>
              Continue <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </>
  );
}
export default UploadMeal;