const redis = require("redis");

const client = redis.createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379"
});

client.connect().catch(console.error);

// ── Ajouter la position GPS d'un déchet ────────────────────────────────────
async function addWasteLocation(wasteId, lat, lng) {
  await client.geoAdd("waste:locations", {
    longitude: parseFloat(lng),
    latitude: parseFloat(lat),
    member: wasteId
  });
}

// ── Récupérer les déchets dans un rayon (5km par défaut) ───────────────────
async function getNearbyWastes(lat, lng, radiusKm = 5) {
  try {
    const results = await client.geoSearchWith(
      "waste:locations",
      { longitude: parseFloat(lng), latitude: parseFloat(lat) },
      { radius: radiusKm, unit: "km" },
      ["WITHCOORD", "WITHDIST"]
    );
    return results;
  } catch (err) {
    console.error(" Erreur geoSearch:", err.message);
    return [];
  }
}

// ── Stocker le type d'un déchet ────────────────────────────────────────────
async function setWasteType(wasteId, type) {
  await client.set(`waste:type:${wasteId}`, type);
}

// ── Récupérer le type d'un déchet ──────────────────────────────────────────
async function getWasteType(wasteId) {
  try {
    return await client.get(`waste:type:${wasteId}`);
  } catch {
    return "unknown";
  }
}

// ── Ajouter des points à un utilisateur ───────────────────────────────────
async function addUserScore(userId, points) {
  await client.zIncrBy("user:scores", points, userId.toString());
}

// ── Récupérer le score d'un utilisateur ───────────────────────────────────
async function getUserScore(userId) {
  try {
    const score = await client.zScore("user:scores", userId.toString());
    return score ? parseFloat(score) : 0;
  } catch {
    return 0;
  }
}

module.exports = {
  addWasteLocation,
  getNearbyWastes,
  setWasteType,
  getWasteType,
  addUserScore,
  getUserScore
};