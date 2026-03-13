const User = require("../models/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const JWT_SECRET = process.env.JWT_SECRET;

// REGISTER
exports.register = async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: "Tous les champs sont requis" });

  const userExists = await User.findOne({ email });
  if (userExists) return res.status(400).json({ error: "Email déjà utilisé" });

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hashed });

  // Ajouter name dans le token
const token = jwt.sign({ userId: user._id, email, name: user.name }, JWT_SECRET, { expiresIn: "1h" });
  res.json({ message: "Utilisateur enregistré", token, redirect: "/dashboard" });
};

// LOGIN
exports.login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Email et mot de passe requis" });

  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ error: "Email ou mot de passe incorrect" });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: "Email ou mot de passe incorrect" });

  const token = jwt.sign({ userId: user._id, email }, JWT_SECRET, { expiresIn: "1h" });
  res.json({ message: "Connexion réussie", token, redirect: "/dashboard" });
};