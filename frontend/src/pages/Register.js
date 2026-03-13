import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=DM+Sans:wght@300;400;500;600&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  .eco-page {
    min-height: 100vh;
    display: flex;
    font-family: 'DM Sans', sans-serif;
    background: #0a1a0f;
    overflow: hidden;
    position: relative;
  }

  /* ── Animated background ── */
  .eco-bg {
    position: fixed;
    inset: 0;
    z-index: 0;
    background:
      radial-gradient(ellipse 80% 60% at 20% 80%, rgba(34,197,94,0.15) 0%, transparent 60%),
      radial-gradient(ellipse 60% 50% at 80% 20%, rgba(16,185,129,0.12) 0%, transparent 55%),
      radial-gradient(ellipse 40% 40% at 50% 50%, rgba(6,78,59,0.3) 0%, transparent 70%),
      #0a1a0f;
  }

  .leaf {
    position: fixed;
    font-size: 1.5rem;
    opacity: 0.06;
    animation: floatLeaf linear infinite;
    pointer-events: none;
    z-index: 0;
  }

  @keyframes floatLeaf {
    0%   { transform: translateY(110vh) rotate(0deg); opacity: 0; }
    10%  { opacity: 0.06; }
    90%  { opacity: 0.06; }
    100% { transform: translateY(-10vh) rotate(360deg); opacity: 0; }
  }

  /* ── Split layout ── */
  .eco-left {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 60px;
    position: relative;
    z-index: 1;
  }

  .eco-brand {
    font-family: 'Playfair Display', serif;
    font-size: 3.5rem;
    font-weight: 800;
    color: #4ade80;
    line-height: 1.1;
    margin-bottom: 20px;
    letter-spacing: -1px;
  }

  .eco-brand span {
    display: block;
    color: #86efac;
    font-size: 1.2rem;
    font-family: 'DM Sans', sans-serif;
    font-weight: 300;
    letter-spacing: 4px;
    text-transform: uppercase;
    margin-bottom: 8px;
  }

  .eco-tagline {
    color: #4b7a5a;
    font-size: 1rem;
    line-height: 1.7;
    max-width: 320px;
    font-weight: 300;
  }

  .eco-stats {
    display: flex;
    gap: 32px;
    margin-top: 48px;
  }

  .eco-stat {
    border-left: 2px solid #166534;
    padding-left: 16px;
  }

  .eco-stat-num {
    font-family: 'Playfair Display', serif;
    font-size: 1.8rem;
    color: #4ade80;
    font-weight: 700;
  }

  .eco-stat-label {
    font-size: 0.75rem;
    color: #4b7a5a;
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  /* ── Right panel: Form ── */
  .eco-right {
    width: 460px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 40px;
    position: relative;
    z-index: 1;
  }

  .eco-card {
    width: 100%;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(74,222,128,0.15);
    border-radius: 24px;
    padding: 44px 40px;
    backdrop-filter: blur(20px);
    box-shadow:
      0 0 0 1px rgba(74,222,128,0.05),
      0 32px 64px rgba(0,0,0,0.4),
      inset 0 1px 0 rgba(255,255,255,0.05);
    animation: slideIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
  }

  @keyframes slideIn {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .eco-card-title {
    font-family: 'Playfair Display', serif;
    font-size: 1.9rem;
    color: #f0fdf4;
    font-weight: 700;
    margin-bottom: 6px;
  }

  .eco-card-sub {
    font-size: 0.85rem;
    color: #4b7a5a;
    margin-bottom: 36px;
    font-weight: 300;
  }

  .eco-field {
    margin-bottom: 20px;
    animation: fadeUp 0.5s both;
  }

  .eco-field:nth-child(1) { animation-delay: 0.1s; }
  .eco-field:nth-child(2) { animation-delay: 0.15s; }
  .eco-field:nth-child(3) { animation-delay: 0.2s; }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(12px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .eco-label {
    display: block;
    font-size: 0.72rem;
    font-weight: 600;
    color: #4ade80;
    text-transform: uppercase;
    letter-spacing: 1.5px;
    margin-bottom: 8px;
  }

  .eco-input-wrap {
    position: relative;
  }

  .eco-input-icon {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 16px;
    pointer-events: none;
  }

  .eco-input {
    width: 100%;
    padding: 13px 16px 13px 42px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(74,222,128,0.2);
    border-radius: 12px;
    color: #e2e8f0;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.95rem;
    outline: none;
    transition: all 0.25s;
  }

  .eco-input:focus {
    border-color: #4ade80;
    background: rgba(74,222,128,0.05);
    box-shadow: 0 0 0 3px rgba(74,222,128,0.1);
  }

  .eco-input::placeholder { color: #2d5a3d; }

  .eco-btn {
    width: 100%;
    padding: 14px;
    margin-top: 8px;
    background: linear-gradient(135deg, #16a34a, #4ade80);
    border: none;
    border-radius: 12px;
    color: #052e16;
    font-family: 'DM Sans', sans-serif;
    font-size: 1rem;
    font-weight: 700;
    cursor: pointer;
    letter-spacing: 0.3px;
    transition: all 0.25s;
    position: relative;
    overflow: hidden;
  }

  .eco-btn::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, rgba(255,255,255,0.15), transparent);
    opacity: 0;
    transition: opacity 0.25s;
  }

  .eco-btn:hover::after { opacity: 1; }
  .eco-btn:hover { transform: translateY(-1px); box-shadow: 0 8px 24px rgba(74,222,128,0.3); }
  .eco-btn:active { transform: translateY(0); }
  .eco-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

  .eco-divider {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 24px 0;
    color: #2d5a3d;
    font-size: 0.8rem;
  }

  .eco-divider::before,
  .eco-divider::after {
    content: '';
    flex: 1;
    height: 1px;
    background: rgba(74,222,128,0.1);
  }

  .eco-link-row {
    text-align: center;
    font-size: 0.88rem;
    color: #4b7a5a;
  }

  .eco-link {
    color: #4ade80;
    cursor: pointer;
    font-weight: 600;
    text-decoration: none;
    transition: color 0.2s;
  }

  .eco-link:hover { color: #86efac; }

  .eco-error {
    background: rgba(239,68,68,0.1);
    border: 1px solid rgba(239,68,68,0.3);
    border-radius: 10px;
    padding: 10px 14px;
    color: #fca5a5;
    font-size: 0.85rem;
    margin-bottom: 20px;
    animation: shake 0.3s ease;
  }

  @keyframes shake {
    0%,100% { transform: translateX(0); }
    25%      { transform: translateX(-6px); }
    75%      { transform: translateX(6px); }
  }

  /* Divider line between left/right */
  .eco-vline {
    width: 1px;
    background: linear-gradient(to bottom, transparent, rgba(74,222,128,0.2), transparent);
    align-self: stretch;
    margin: 40px 0;
    position: relative;
    z-index: 1;
  }
`;

export default function Register() {
  const navigate = useNavigate();
  const [name, setName]         = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/api/auth/register", { name, email, password });
      localStorage.setItem("token", res.data.token);
      navigate(res.data.redirect || "/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Erreur lors de l'inscription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="eco-page">
        <div className="eco-bg" />

        {/* Floating leaves */}
        {["🌿","🍃","🌱","♻️","🌿","🍃"].map((l, i) => (
          <div key={i} className="leaf" style={{
            left: `${10 + i * 16}%`,
            animationDuration: `${12 + i * 3}s`,
            animationDelay: `${i * 2}s`,
            fontSize: `${1 + (i % 3) * 0.5}rem`,
          }}>{l}</div>
        ))}

        {/* Left branding */}
        <div className="eco-left">
          <div className="eco-brand">
            <span>Maroc</span>
            EcoTracker
          </div>
          <p className="eco-tagline">
            Rejoignez la communauté qui transforme chaque déchet signalé en geste pour la planète. 
            Intelligence artificielle, géolocalisation, impact réel.
          </p>
          <div className="eco-stats">
            <div className="eco-stat">
              <div className="eco-stat-num">8</div>
              <div className="eco-stat-label">Villes</div>
            </div>
            <div className="eco-stat">
              <div className="eco-stat-num">AI</div>
              <div className="eco-stat-label">Détection</div>
            </div>
            <div className="eco-stat">
              <div className="eco-stat-num">∞</div>
              <div className="eco-stat-label">Impact</div>
            </div>
          </div>
        </div>

        <div className="eco-vline" />

        {/* Right form */}
        <div className="eco-right">
          <div className="eco-card">
            <div className="eco-card-title">Créer un compte</div>
            <div className="eco-card-sub">Rejoignez le mouvement éco-citoyen</div>

            {error && <div className="eco-error">⚠️ {error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="eco-field">
                <label className="eco-label">Nom complet</label>
                <div className="eco-input-wrap">
                  <span className="eco-input-icon"></span>
                  <input
                    className="eco-input" type="text" placeholder="Votre nom"
                    value={name} onChange={e => setName(e.target.value)} required
                  />
                </div>
              </div>

              <div className="eco-field">
                <label className="eco-label">Adresse email</label>
                <div className="eco-input-wrap">
                  <span className="eco-input-icon"></span>
                  <input
                    className="eco-input" type="email" placeholder="vous@exemple.com"
                    value={email} onChange={e => setEmail(e.target.value)} required
                  />
                </div>
              </div>

              <div className="eco-field">
                <label className="eco-label">Mot de passe</label>
                <div className="eco-input-wrap">
                  <span className="eco-input-icon"></span>
                  <input
                    className="eco-input" type="password" placeholder="Minimum 6 caractères"
                    value={password} onChange={e => setPassword(e.target.value)} required
                  />
                </div>
              </div>

              <button className="eco-btn" type="submit" disabled={loading}>
                {loading ? "Création en cours..." : " Créer mon compte"}
              </button>
            </form>

            <div className="eco-divider">ou</div>

            <div className="eco-link-row">
              Déjà inscrit ?{" "}
              <span className="eco-link" onClick={() => navigate("/login")}>
                Se connecter →
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
