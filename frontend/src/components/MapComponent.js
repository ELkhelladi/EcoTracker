import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { useEffect, useState } from "react";
import axios from "axios";

export default function MapComponent() {
  const [wastes, setWastes] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:5000/api/waste/all")
      .then(res => setWastes(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <MapContainer center={[33.57, -7.58]} zoom={13} style={{ height: "400px" }}>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

      {wastes.map((w, i) => {
        // Convertir en nombres
        const lat = parseFloat(w.latitude);
        const lng = parseFloat(w.longitude);

        // Vérifier validité
        if (
          isNaN(lat) || isNaN(lng) ||
          lat < -90 || lat > 90 ||
          lng < -180 || lng > 180
        ) {
          console.warn("Coordonnées invalides ignorées :", w.latitude, w.longitude);
          return null; // Ne pas créer le marker
        }

        return (
          <Marker key={i} position={[lat, lng]}>
            <Popup>{w.type}</Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}