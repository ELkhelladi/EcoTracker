import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=DM+Sans:wght@300;400;500;600&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  .login-page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'DM Sans', sans-serif;
    background: #0a1a0f;
    overflow: hidden;
    position: relative;
  }

  .login-bg {
    position: fixed;
    inset: 0;
    z-index: 0;
    background:
      radial-gradient(ellipse 70% 60% at 10% 90%, rgba(34,197,94,0.12) 0%, transparent 55%),
      radial-gradient(ellipse 50% 50% at 90% 10%, rgba(16,185,129,0.1) 0%, transparent 50%),
      radial-gradient(ellipse 80% 40% at 50% 50%, rgba(6,78,59,0.2) 0%, transparent 65%),
      #0a1a0f;
  }

  /* Animated ring */
  .login-ring {
    position: fixed;
    width: 600px;
    height: 600px;
    border-radius: 50%;
    border: 1px solid rgba(74,222,128,0.05);
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    animation: ringPulse 6s ease-in-out infinite;
    pointer-events: none;
    z-index: 0;
  }

  .login-ring:nth-child(2) {
    width: 800px; height: 800px;
    animation-delay: 1s;
    border-color: rgba(74,222,128,0.03);
  }

  .login-ring:nth-child(3) {
    width: 400px; height: 400px;
    animation-delay: 2s;
    border-color: rgba(74,222,128,0.07);
  }

  @keyframes ringPulse {
    0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
    50%       { transform: translate(-50%, -50%) scale(1.05); opacity: 0.5; }
  }

  .leaf-float {
    position: fixed;
    opacity: 0.05;
    animation: floatUp linear infinite;
    pointer-events: none;
    z-index: 0;
    font-size: 1.4rem;
  }

  @keyframes floatUp {
    0%   { transform: translateY(110vh) rotate(0deg); opacity: 0; }
    10%  { opacity: 0.05; }
    90%  { opacity: 0.05; }
    100% { transform: translateY(-10vh) rotate(360deg); opacity: 0; }
  }

  /* ── Card ── */
  .login-wrap {
    position: relative;
    z-index: 1;
    width: 100%;
    max-width: 420px;
    padding: 24px;
  }

  .login-logo {
    text-align: center;
    margin-bottom: 32px;
    animation: fadeDown 0.5s both;
  }

  @keyframes fadeDown {
    from { opacity: 0; transform: translateY(-16px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .login-logo-icon {
    font-size: 2.8rem;
    display: block;
    margin-bottom: 8px;
    filter: drop-shadow(0 0 20px rgba(74,222,128,0.4));
  }

  .login-logo-name {
    font-family: 'Playfair Display', serif;
    font-size: 1.6rem;
    color: #4ade80;
    font-weight: 800;
    letter-spacing: -0.5px;
  }

  .login-logo-sub {
    font-size: 0.75rem;
    color: #2d5a3d;
    letter-spacing: 3px;
    text-transform: uppercase;
    margin-top: 2px;
  }

  .login-card {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(74,222,128,0.12);
    border-radius: 24px;
    padding: 40px 36px;
    backdrop-filter: blur(24px);
    box-shadow:
      0 0 0 1px rgba(74,222,128,0.04),
      0 40px 80px rgba(0,0,0,0.5),
      inset 0 1px 0 rgba(255,255,255,0.04);
    animation: cardIn 0.7s cubic-bezier(0.16, 1, 0.3, 1) 0.1s both;
  }

  @keyframes cardIn {
    from { opacity: 0; transform: translateY(32px) scale(0.98); }
    to   { opacity: 1; transform: translateY(0) scale(1); }
  }

  .login-title {
    font-family: 'Playfair Display', serif;
    font-size: 1.75rem;
    color: #f0fdf4;
    font-weight: 700;
    margin-bottom: 4px;
    text-align: center;
  }

  .login-sub {
    text-align: center;
    font-size: 0.84rem;
    color: #4b7a5a;
    margin-bottom: 32px;
    font-weight: 300;
  }

  .login-field {
    margin-bottom: 18px;
  }

  .login-label {
    display: block;
    font-size: 0.7rem;
    font-weight: 600;
    color: #4ade80;
    text-transform: uppercase;
    letter-spacing: 1.5px;
    margin-bottom: 7px;
  }

  .login-input-wrap {
    position: relative;
  }

  .login-input-icon {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 15px;
    pointer-events: none;
  }

  .login-input {
    width: 100%;
    padding: 13px 16px 13px 42px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(74,222,128,0.18);
    border-radius: 12px;
    color: #e2e8f0;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.95rem;
    outline: none;
    transition: all 0.25s;
  }

  .login-input:focus {
    border-color: #4ade80;
    background: rgba(74,222,128,0.06);
    box-shadow: 0 0 0 3px rgba(74,222,128,0.1);
  }

  .login-input::placeholder { color: #2d5a3d; }

  .login-btn {
    width: 100%;
    padding: 14px;
    margin-top: 10px;
    background: linear-gradient(135deg, #15803d, #4ade80);
    border: none;
    border-radius: 12px;
    color: #052e16;
    font-family: 'DM Sans', sans-serif;
    font-size: 1rem;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.25s;
    position: relative;
    overflow: hidden;
    letter-spacing: 0.2px;
  }

  .login-btn::before {
    content: '';
    position: absolute;
    top: 0; left: -100%;
    width: 100%; height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
    transition: left 0.5s;
  }

  .login-btn:hover::before { left: 100%; }
  .login-btn:hover { transform: translateY(-1px); box-shadow: 0 8px 28px rgba(74,222,128,0.35); }
  .login-btn:active { transform: translateY(0); }
  .login-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

  .login-error {
    background: rgba(239,68,68,0.1);
    border: 1px solid rgba(239,68,68,0.25);
    border-radius: 10px;
    padding: 10px 14px;
    color: #fca5a5;
    font-size: 0.84rem;
    margin-bottom: 18px;
    animation: shake 0.35s ease;
    text-align: center;
  }

  @keyframes shake {
    0%,100% { transform: translateX(0); }
    20%      { transform: translateX(-8px); }
    60%      { transform: translateX(8px); }
  }

  .login-divider {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 22px 0;
    color: #2d5a3d;
    font-size: 0.78rem;
  }

  .login-divider::before,
  .login-divider::after {
    content: '';
    flex: 1;
    height: 1px;
    background: rgba(74,222,128,0.1);
  }

  .login-footer {
    text-align: center;
    font-size: 0.87rem;
    color: #4b7a5a;
  }

  .login-link {
    color: #4ade80;
    cursor: pointer;
    font-weight: 600;
    transition: color 0.2s;
  }

  .login-link:hover { color: #86efac; }

  .login-bottom-note {
    text-align: center;
    margin-top: 20px;
    font-size: 0.75rem;
    color: #1a3a25;
    font-weight: 300;
  }
`;

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", { email, password });
      localStorage.setItem("token", res.data.token);
      navigate(res.data.redirect || "/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Email ou mot de passe incorrect");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="login-page">
        <div className="login-bg" />
        <div className="login-ring" />
        <div className="login-ring" />
        <div className="login-ring" />

        {["🌿","🍃","♻️","🌱","🍃"].map((l, i) => (
          <div key={i} className="leaf-float" style={{
            left: `${8 + i * 20}%`,
            animationDuration: `${14 + i * 2.5}s`,
            animationDelay: `${i * 2.5}s`,
          }}>{l}</div>
        ))}

        <div className="login-wrap">
          {/* Logo */}
          <div className="login-logo">
            <span className="login-logo-icon">🌿</span>
            <div className="login-logo-name">EcoTracker</div>
            <div className="login-logo-sub">Maroc · Éco-Citoyen</div>
          </div>

          {/* Card */}
          <div className="login-card">
            <div className="login-title">Bon retour !</div>
            <div className="login-sub">Connectez-vous pour continuer votre mission</div>

            {error && <div className="login-error"> {error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="login-field">
                <label className="login-label">Email</label>
                <div className="login-input-wrap">
                  <span className="login-input-icon"></span>
                  <input
                    className="login-input" type="email" placeholder="vous@exemple.com"
                    value={email} onChange={e => setEmail(e.target.value)} required
                  />
                </div>
              </div>

              <div className="login-field">
                <label className="login-label">Mot de passe</label>
                <div className="login-input-wrap">
                  <span className="login-input-icon"></span>
                  <input
                    className="login-input" type="password" placeholder="••••••••"
                    value={password} onChange={e => setPassword(e.target.value)} required
                  />
                </div>
              </div>

              <button className="login-btn" type="submit" disabled={loading}>
                {loading ? "Connexion..." : " Se connecter"}
              </button>
            </form>

            <div className="login-divider">nouveau ici ?</div>

            <div className="login-footer">
              Pas encore de compte ?{" "}
              <span className="login-link" onClick={() => navigate("/register")}>
                S'inscrire gratuitement →
              </span>
            </div>
          </div>

          <div className="login-bottom-note">
             Connexion sécurisée · Données protégées
          </div>
        </div>
      </div>
    </>
  );
}
