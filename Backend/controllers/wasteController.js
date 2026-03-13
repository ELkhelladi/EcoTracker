const Waste = require("../models/Waste");
const classifyImage = require("../services/aiClassifier");
const geoService = require("../services/geoServices");

// ── Déclarer un déchet ─────────────────────────────────────────────────────
exports.reportWaste = async (req, res) => {
  try {
    const { lat, lng } = req.body;
    const image = req.file;
    if (!image) return res.status(400).json({ error: "Image obligatoire" });

    // 1. Classifier l'image avec MobileNet
    const type = await classifyImage(image.path);

    // 2. Sauvegarder dans MongoDB (avec type + localisation)
    const waste = await Waste.create({
      userId: req.user.userId,
      imageUrl: image.filename,
      lat: parseFloat(lat),
      lng: parseFloat(lng),
      type
    });

    const wasteId = waste._id.toString();

    // 3. Stocker la localisation dans Redis GEO
    await geoService.addWasteLocation(wasteId, lat, lng);

    // 4. Stocker le type dans Redis (clé séparée)
    await geoService.setWasteType(wasteId, type);

    // 5. Ajouter les points au score Redis
    await geoService.addUserScore(req.user.userId, 10);

    res.json({ message: "Déchet déclaré", waste });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// ── Récupérer score ────────────────────────────────────────────────────────
exports.getUserScore = async (req, res) => {
  try {
    const score = await geoService.getUserScore(req.user.userId);
    res.json({ userId: req.user.userId, score });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ── Récupérer déchets proches (Redis GEO + type Redis) ─────────────────────
exports.getNearbyDeclarations = async (req, res) => {
  try {
    const { lat, lng } = req.query;

    // 1. Récupérer positions depuis Redis GEO
    const results = await geoService.getNearbyWastes(lat, lng);
    if (!results || results.length === 0) return res.json([]);

    // 2. Enrichir avec le type stocké dans Redis
    const enriched = await Promise.all(
      results.map(async (w) => {
        const wasteId = w.member || w.name;
        const type = await geoService.getWasteType(wasteId);
        return {
          ...w,
          type: type || "unknown",
        };
      })
    );

    res.json(enriched);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// ── Historique utilisateur ─────────────────────────────────────────────────
exports.getUserHistory = async (req, res) => {
  try {
    const wastes = await Waste.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    res.json(wastes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};