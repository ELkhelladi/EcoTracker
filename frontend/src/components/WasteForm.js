import { useState } from "react";
import axios from "axios";

export default function WasteForm() {
  const [image, setImage] = useState(null);
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");

  const submit = async (e) => {
    e.preventDefault();

    // Convertir les coordonnées en nombres
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);

    // Vérifier si elles sont valides
    if (
      isNaN(latitude) ||
      isNaN(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      alert("Coordonnées invalides ! Veuillez entrer des valeurs correctes.");
      return;
    }

    if (!image) {
      alert("Veuillez sélectionner une image.");
      return;
    }

    // Préparer les données pour l'API
    const data = new FormData();
    data.append("image", image);
    data.append("latitude", latitude);
    data.append("longitude", longitude);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/waste/declare",
        data
      );
      alert("Waste type : " + res.data.type);
      // Réinitialiser le formulaire
      setImage(null);
      setLat("");
      setLng("");
    } catch (err) {
      console.error(err);
      alert("Erreur lors de l'envoi du formulaire.");
    }
  };

  return (
    <form onSubmit={submit}>
      <input
        type="file"
        accept="image/*"
        onChange={(e) => setImage(e.target.files[0])}
      />

      <input
        placeholder="Latitude (-90 à 90)"
        value={lat}
        onChange={(e) => setLat(e.target.value)}
      />

      <input
        placeholder="Longitude (-180 à 180)"
        value={lng}
        onChange={(e) => setLng(e.target.value)}
      />

      <button type="submit">Submit Waste</button>
    </form>
  );
}