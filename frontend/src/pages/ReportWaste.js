// src/pages/ReportWaste.js
import React, { useState } from 'react';
import { MapComponent } from '../components/MapComponent';
import { api } from '../api';

const ReportWaste = () => {
  const [formData, setFormData] = useState({
    description: '',
    location: null,
    image: null
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleImageChange = (e) => {
    setFormData({ ...formData, image: e.target.files[0] });
  };

  const handleLocationSelect = (location) => {
    setFormData({ ...formData, location });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('image', formData.image);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('location', JSON.stringify(formData.location));

      const response = await api.post('/waste/report', formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setResult(response.data);
      
      // Réinitialiser le formulaire
      setFormData({
        description: '',
        location: null,
        image: null
      });

    } catch (err) {
      setError(err.response?.data?.message || 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Signaler un déchet</h1>
      
      <div className="grid md:grid-cols-2 gap-8">
        {/* Formulaire */}
        <div className="bg-white rounded-lg shadow p-6">
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-gray-700 mb-2">
                Photo du déchet
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                required
                className="w-full p-2 border rounded"
              />
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full p-2 border rounded"
                rows="4"
                placeholder="Décrivez le déchet..."
              />
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 mb-2">
                Localisation
              </label>
              <MapComponent onLocationSelect={handleLocationSelect} />
              {formData.location && (
                <p className="text-sm text-green-600 mt-2">
                  Localisation sélectionnée
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !formData.image || !formData.location}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Traitement...' : 'Signaler le déchet'}
            </button>
          </form>

          {error && (
            <div className="mt-4 p-3 bg-red-100 text-red-700 rounded">
              {error}
            </div>
          )}
        </div>

        {/* Résultat */}
        {result && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Résultat de la détection</h2>
            
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded">
              <p className="text-lg">
                Type de déchet détecté:{' '}
                <span className="font-bold text-green-700">{result.wasteType}</span>
              </p>
            </div>

            <div className="mb-4">
              <p className="text-gray-700">
                Votre score actuel: <span className="font-bold">{result.userScore} points</span>
              </p>
            </div>

            <div className="mb-4">
              <h3 className="font-semibold mb-2">Localisation</h3>
              <MapComponent 
                location={formData.location} 
                readOnly={true}
                markers={[{
                  lat: formData.location.lat,
                  lng: formData.location.lng,
                  type: result.wasteType
                }]}
              />
            </div>

            <p className="text-sm text-gray-500 mt-2">
              ID de déclaration: {result.declarationId}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportWaste;