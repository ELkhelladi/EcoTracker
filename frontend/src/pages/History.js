// src/pages/History.js
import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { MapComponent } from '../components/MapComponent';

const History = () => {
  const [declarations, setDeclarations] = useState([]);
  const [userScore, setUserScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [selectedDeclaration, setSelectedDeclaration] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, [page]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/waste/history?page=${page}&limit=10`);
      setDeclarations(response.data.declarations);
      setUserScore(response.data.userScore);
    } catch (error) {
      console.error('Erreur lors du chargement de l\'historique:', error);
    } finally {
      setLoading(false);
    }
  };

  const getWasteTypeColor = (type) => {
    const colors = {
      plastic: 'bg-red-100 text-red-800',
      glass: 'bg-green-100 text-green-800',
      paper: 'bg-blue-100 text-blue-800',
      metal: 'bg-yellow-100 text-yellow-800',
      organic: 'bg-brown-100 text-brown-800',
      electronic: 'bg-purple-100 text-purple-800'
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading && page === 1) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Mon historique</h1>
        <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-lg">
          Score total: <span className="font-bold">{userScore} points</span>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Liste des déclarations */}
        <div className="md:col-span-1">
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="divide-y">
              {declarations.map((decl) => (
                <div
                  key={decl.id}
                  className={`p-4 cursor-pointer hover:bg-gray-50 ${
                    selectedDeclaration?.id === decl.id ? 'bg-blue-50' : ''
                  }`}
                  onClick={() => setSelectedDeclaration(decl)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className={`px-2 py-1 rounded-full text-xs ${getWasteTypeColor(decl.wasteType)}`}>
                      {decl.wasteType}
                    </span>
                    <span className="text-xs text-gray-500">
                      {formatDate(decl.timestamp)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 truncate">
                    {decl.description || 'Aucune description'}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Statut: {decl.status}
                  </p>
                </div>
              ))}
            </div>

            {declarations.length === 0 && (
              <div className="p-8 text-center text-gray-500">
                Aucune déclaration pour le moment
              </div>
            )}

            {/* Pagination */}
            <div className="p-4 border-t flex justify-between">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1 border rounded text-sm disabled:opacity-50"
              >
                Précédent
              </button>
              <span className="text-sm text-gray-600">Page {page}</span>
              <button
                onClick={() => setPage(p => p + 1)}
                disabled={declarations.length < 10}
                className="px-3 py-1 border rounded text-sm disabled:opacity-50"
              >
                Suivant
              </button>
            </div>
          </div>
        </div>

        {/* Détails de la déclaration sélectionnée */}
        <div className="md:col-span-2">
          {selectedDeclaration ? (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Détails de la déclaration</h2>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-600">Type de déchet</p>
                  <p className="font-medium">{selectedDeclaration.wasteType}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Date</p>
                  <p className="font-medium">{formatDate(selectedDeclaration.timestamp)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Statut</p>
                  <p className="font-medium">{selectedDeclaration.status}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Points gagnés</p>
                  <p className="font-medium text-green-600">+10 points</p>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">Description</p>
                <p className="text-gray-800">{selectedDeclaration.description || 'Aucune description'}</p>
              </div>

              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">Localisation</p>
                <div className="h-64">
                  <MapComponent
                    location={JSON.parse(selectedDeclaration.location)}
                    readOnly={true}
                    markers={[{
                      ...JSON.parse(selectedDeclaration.location),
                      type: selectedDeclaration.wasteType
                    }]}
                  />
                </div>
              </div>

              {selectedDeclaration.imageUrl && (
                <div>
                  <p className="text-sm text-gray-600 mb-2">Image</p>
                  <img
                    src={selectedDeclaration.imageUrl}
                    alt="Déchet"
                    className="max-w-full h-auto rounded-lg border"
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
              Sélectionnez une déclaration pour voir les détails
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default History;