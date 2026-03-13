import React, { useEffect, useState, useRef, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:       "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Icône GPS (position actuelle en bleu)
const gpsIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34],
});

const WASTE_COLORS = {
  plastic: "#3B82F6", paper: "#F59E0B", metal: "#6B7280",
  glass: "#10B981", organic: "#84CC16", electronic: "#8B5CF6", unknown: "#EF4444",
};

function getWasteColor(type = "") {
  const t = type.toLowerCase();
  for (const key of Object.keys(WASTE_COLORS)) {
    if (t.includes(key)) return WASTE_COLORS[key];
  }
  return WASTE_COLORS.unknown;
}

function WasteBadge({ type }) {
  return (
    <span style={{
      background: getWasteColor(type), color: "#fff", borderRadius: "12px",
      padding: "2px 10px", fontSize: "12px", fontWeight: 700,
      letterSpacing: "0.04em", textTransform: "capitalize",
    }}>
      {type || "inconnu"}
    </span>
  );
}

function MapRecenter({ lat, lng }) {
  const map = useMap();
  useEffect(() => { map.setView([lat, lng], 16, { animate: true }); }, [lat, lng, map]);
  return null;
}

const S = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg,#0f2027 0%,#203a43 50%,#2c5364 100%)",
    fontFamily: "'Segoe UI', sans-serif", color: "#e2e8f0",
  },
  topbar: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "16px 32px", background: "rgba(255,255,255,0.05)",
    borderBottom: "1px solid rgba(255,255,255,0.1)", backdropFilter: "blur(10px)",
  },
  logo:     { fontSize: "22px", fontWeight: 800, color: "#4ade80", letterSpacing: "-0.5px" },
  userInfo: { display: "flex", alignItems: "center", gap: "16px" },
  userName: { fontWeight: 600, color: "#94a3b8" },
  score: {
    background: "linear-gradient(90deg,#4ade80,#22d3ee)",
    WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
    fontWeight: 800, fontSize: "18px",
  },
  logoutBtn: {
    background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.4)",
    color: "#f87171", borderRadius: "8px", padding: "6px 16px",
    cursor: "pointer", fontWeight: 600,
  },
  body: { display: "flex", gap: "24px", padding: "24px 32px", alignItems: "flex-start" },
  card: {
    background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "16px", padding: "24px", backdropFilter: "blur(10px)",
  },
  label: {
    display: "block", fontSize: "12px", fontWeight: 600, color: "#94a3b8",
    marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.05em",
  },
  gpsBtn: {
    width: "100%", padding: "11px 16px", borderRadius: "10px", marginBottom: "14px",
    background: "linear-gradient(90deg, rgba(59,130,246,0.2), rgba(34,211,238,0.15))",
    border: "1px solid rgba(59,130,246,0.4)", color: "#93c5fd",
    fontSize: "13px", fontWeight: 700, cursor: "pointer",
    display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
    transition: "all 0.2s",
  },
  locationBox: {
    padding: "12px 14px", borderRadius: "10px", marginBottom: "14px",
    lineHeight: "1.8",
  },
  fileLabel: {
    display: "block", padding: "12px", borderRadius: "8px",
    border: "2px dashed rgba(74,222,128,0.4)", textAlign: "center",
    cursor: "pointer", marginBottom: "14px", color: "#4ade80", fontSize: "13px", fontWeight: 600,
  },
  submitBtn: {
    width: "100%", padding: "12px", borderRadius: "10px",
    background: "linear-gradient(90deg,#4ade80,#22d3ee)",
    border: "none", color: "#0f2027", fontWeight: 800, fontSize: "15px", cursor: "pointer",
  },
  sectionTitle: { fontSize: "16px", fontWeight: 700, marginBottom: "16px", color: "#e2e8f0" },
  wasteList: { marginTop: "16px", maxHeight: "160px", overflowY: "auto" },
  wasteItem: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "8px 0", borderBottom: "1px solid rgba(255,255,255,0.06)", fontSize: "13px",
  },
  status: { fontSize: "13px", color: "#4ade80", marginTop: "10px", fontWeight: 600 },
  error:  { fontSize: "13px", color: "#f87171", marginTop: "10px", fontWeight: 600 },
};

export default function Dashboard() {
  const navigate = useNavigate();
  const token    = localStorage.getItem("token");
  const fileRef  = useRef(null);

  const [userName, setUserName]   = useState("");
  const [score, setScore]         = useState(0);
  const [wastes, setWastes]       = useState([]);
  const [status, setStatus]       = useState("");
  const [err, setErr]             = useState("");
  const [loading, setLoading]     = useState(false);
  const [fileName, setFileName]   = useState("Choisir une image");

  // Localisation
  const [lat, setLat]             = useState(31.6295);
  const [lng, setLng]             = useState(-7.9811);
  const [address, setAddress]     = useState(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError]   = useState("");
  const [gpsUsed, setGpsUsed]     = useState(false);

  // ── Auth ────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      setUserName(payload.name || payload.email || "Utilisateur");
    } catch { setUserName("Utilisateur"); }
  }, []);

  // ── Fetch score ────────────────────────────────────────────────────────
  const fetchScore = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/waste/score", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setScore(res.data.score || 0);
    } catch {}
  }, [token]);

  // ── Fetch déchets proches ──────────────────────────────────────────────
  const fetchNearby = useCallback(async (clat, clng) => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/waste/nearby?lat=${clat}&lng=${clng}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const normalized = (res.data || []).map(w => ({
        id:   w.member || w.name || Math.random(),
        type: w.type || "unknown",
        lat:  w.coordinates?.latitude  ? parseFloat(w.coordinates.latitude)  : clat,
        lng:  w.coordinates?.longitude ? parseFloat(w.coordinates.longitude) : clng,
        dist: w.distance ? parseFloat(w.distance).toFixed(2) : "?",
      }));
      setWastes(normalized);
    } catch {}
  }, [token]);

  useEffect(() => { fetchScore(); fetchNearby(lat, lng); }, []);

  // ── Reverse geocoding (OpenStreetMap Nominatim) ────────────────────────
  const reverseGeocode = async (clat, clng) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${clat}&lon=${clng}&format=json&accept-language=fr`
      );
      const data = await res.json();
      const a = data.address || {};
      setAddress({
        road:        a.road || a.pedestrian || a.street || "Rue inconnue",
        suburb:      a.suburb || a.quarter || a.neighbourhood || "",
        city:        a.city || a.town || a.village || a.county || "",
        postcode:    a.postcode || "",
        country:     a.country || "Maroc",
        displayName: data.display_name || "",
      });
    } catch {
      setAddress(null);
    }
  };

  // ── GPS ────────────────────────────────────────────────────────────────
  const handleGPS = () => {
    setGpsError("");
    if (!navigator.geolocation) {
      setGpsError("GPS non supporté par ce navigateur.");
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setLat(latitude);
        setLng(longitude);
        setGpsUsed(true);
        await reverseGeocode(latitude, longitude);
        fetchNearby(latitude, longitude);
        setGpsLoading(false);
      },
      (error) => {
        setGpsLoading(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setGpsError(" Permission GPS refusée. Autorisez la localisation dans votre navigateur.");
            break;
          case error.POSITION_UNAVAILABLE:
            setGpsError(" Position GPS indisponible.");
            break;
          case error.TIMEOUT:
            setGpsError(" Délai GPS dépassé. Réessayez.");
            break;
          default:
            setGpsError(" Erreur GPS inconnue.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // ── Envoi formulaire ───────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!gpsUsed) {
      setErr(" Veuillez d'abord obtenir votre position GPS.");
      return;
    }
    setErr(""); setStatus(""); setLoading(true);
    const formData = new FormData();
    formData.append("image", fileRef.current.files[0]);
    formData.append("lat", lat);
    formData.append("lng", lng);
    try {
      const res = await axios.post("http://localhost:5000/api/waste/report", formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStatus(` Déchet déclaré : ${res.data.waste?.type || "détecté"} — +10 pts`);
      e.target.reset();
      setFileName("Choisir une image");
      fetchScore();
      fetchNearby(lat, lng);
    } catch (error) {
      setErr(error.response?.data?.error || "Erreur lors de l'envoi");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => { localStorage.removeItem("token"); navigate("/login"); };

  return (
    <div style={S.page}>

      {/* Topbar */}
      <div style={S.topbar}>
        <div style={S.logo}>🌿 EcoTracker</div>
        <div style={S.userInfo}>
          <span style={S.userName}>👤 {userName}</span>
          <span style={S.score}>⭐ {score} pts</span>
          <button style={S.logoutBtn} onClick={handleLogout}>Déconnexion</button>
        </div>
      </div>

      <div style={S.body}>

        {/* Formulaire */}
        <div style={{ ...S.card, width: "320px", flexShrink: 0 }}>
          <div style={S.sectionTitle}> Déclarer un déchet</div>
          <form onSubmit={handleSubmit}>

            {/* Bouton GPS */}
            <label style={S.label}>Ma position</label>
            <button
              type="button"
              style={S.gpsBtn}
              onClick={handleGPS}
              disabled={gpsLoading}
            >
              {gpsLoading
                ? <><span>⏳</span> Localisation en cours...</>
                : gpsUsed
                  ? <><span></span> Position obtenue — Actualiser</>
                  : <><span></span> Obtenir ma position GPS</>
              }
            </button>

            {gpsError && (
              <div style={{ ...S.error, marginTop: "-8px", marginBottom: "12px" }}>
                {gpsError}
              </div>
            )}

            {/* Adresse affichée après GPS */}
            {gpsUsed && (
              <div style={{
                ...S.locationBox,
                background: "rgba(74,222,128,0.06)",
                border: "1px solid rgba(74,222,128,0.25)",
              }}>
                {address ? (
                  <>
                    <div style={{ fontSize: "13px", color: "#86efac", fontWeight: 700 }}>
                       {address.road}
                    </div>
                    {address.suburb && (
                      <div style={{ fontSize: "12px", color: "#4ade80", marginTop: "2px" }}>
                         {address.suburb}
                      </div>
                    )}
                    <div style={{ fontSize: "12px", color: "#4b7a5a", marginTop: "2px" }}>
                       {address.city}{address.postcode ? ` ${address.postcode}` : ""}, {address.country}
                    </div>
                    <div style={{ fontSize: "11px", color: "#2d5a3d", marginTop: "3px", fontFamily: "monospace" }}>
                       {lat.toFixed(6)}° N · {Math.abs(lng).toFixed(6)}° O
                    </div>
                  </>
                ) : (
                  <div style={{ fontSize: "12px", color: "#4b7a5a" }}>
                     {lat.toFixed(6)}° N · {Math.abs(lng).toFixed(6)}° O
                  </div>
                )}
              </div>
            )}

            {/* Image */}
            <label style={S.label}>Photo du déchet</label>
            <label style={S.fileLabel}>
               {fileName}
              <input
                type="file" name="image" accept="image/*" ref={fileRef} required
                style={{ display: "none" }}
                onChange={e => setFileName(e.target.files[0]?.name || "Choisir une image")}
              />
            </label>

            <button
              style={{ ...S.submitBtn, opacity: loading ? 0.6 : 1 }}
              type="submit" disabled={loading}
            >
              {loading ? "Envoi en cours..." : " Envoyer"}
            </button>

            {status && <div style={S.status}>{status}</div>}
            {err    && <div style={S.error}>{err}</div>}
          </form>

          {wastes.length > 0 && (
            <div style={S.wasteList}>
              <div style={{ ...S.sectionTitle, marginTop: "16px" }}>Déchets proches</div>
              {wastes.map((w, i) => (
                <div key={i} style={S.wasteItem}>
                  <WasteBadge type={w.type} />
                  <span style={{ color: "#64748b", fontSize: "12px" }}>{w.dist} km</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Carte */}
        <div style={{ ...S.card, flex: 1 }}>
          <div style={S.sectionTitle}>
            🗺️ Carte{address ? ` — ${address.city}` : ""}
          </div>
          <MapContainer
            center={[lat, lng]} zoom={15}
            style={{ height: "520px", width: "100%", borderRadius: "12px" }}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <MapRecenter lat={lat} lng={lng} />

            {/* Marqueur position actuelle */}
            {gpsUsed && (
              <Marker position={[lat, lng]} icon={gpsIcon}>
                <Popup>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontWeight: 700, marginBottom: "4px" }}>📡 Ma position</div>
                    {address && (
                      <div style={{ fontSize: "12px", color: "#555" }}>
                        {address.road}<br/>
                        {address.city}
                      </div>
                    )}
                    <div style={{ fontSize: "11px", color: "#999", marginTop: "4px" }}>
                      {lat.toFixed(5)}, {lng.toFixed(5)}
                    </div>
                  </div>
                </Popup>
              </Marker>
            )}

            {/* Marqueurs déchets */}
            {wastes.map((w, i) => (
              <Marker key={i} position={[w.lat, w.lng]}>
                <Popup>
                  <div style={{ textAlign: "center", minWidth: "100px" }}>
                    <div style={{ fontWeight: 700, marginBottom: "6px" }}>🗑️ Déchet détecté</div>
                    <span style={{
                      background: getWasteColor(w.type), color: "#fff",
                      borderRadius: "10px", padding: "2px 10px",
                      fontSize: "13px", fontWeight: 700, textTransform: "capitalize",
                    }}>
                      {w.type}
                    </span>
                    <div style={{ marginTop: "6px", color: "#888", fontSize: "12px" }}>
                       {w.dist} km
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

      </div>
    </div>
  );
}
