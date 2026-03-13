const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const wasteController = require("../controllers/wasteController");
const authMiddleware = require("../middleware/authMiddleware");

// Multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, "../uploads/")),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage });

// Middleware JWT
router.use(authMiddleware.protect);

// Routes
router.post("/report", upload.single("image"), wasteController.reportWaste);
router.get("/score", wasteController.getUserScore);
router.get("/nearby", wasteController.getNearbyDeclarations);
router.get("/history", wasteController.getUserHistory);

module.exports = router;