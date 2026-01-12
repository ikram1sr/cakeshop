const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { sql, poolPromise } = require("./db.js");
const cors = require("cors");
const tokenBlacklist = require("./tokenBlacklist"); 


const app = express();
app.use(express.json());
app.use(cors());


const router = express.Router();

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Champs manquants" });
  }

  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input("Email", sql.NVarChar, email)
      .query("SELECT * FROM Admins WHERE Email = @Email");

    if (result.recordset.length === 0) {
      return res.status(401).json({ success: false, message: "Utilisateur introuvable" });
    }

    const admin = result.recordset[0];

    // comparer le mot de passe
    const validPassword = await bcrypt.compare(password, admin.PasswordHash);
    if (!validPassword) {
      return res.status(401).json({ success: false, message: "Mot de passe incorrect" });
    }

    // créer un token JWT
    const token = jwt.sign(
      { id: admin.AdminID, email: admin.Email },
      process.env.JWT_SECRET || "secret_key_default",
      { expiresIn: "2h" }
    );

    res.json({
      success: true,
      message: "Connexion réussie",
      token
    });

  } catch (error) {
    console.error("POST /api/login error:", error);
    res.status(500).json({ success: false, message: "Erreur serveur" });
  }
});

router.post("/logout", (req, res) => {
  // token attendu dans Authorization: Bearer <token>
  const auth = req.headers.authorization || "";
  const token = auth.split(" ")[1];
  if (!token) return res.status(400).json({ success:false, message:"Token manquant" });

  tokenBlacklist.add(token); // invalide le token en mémoire
  return res.json({ success: true, message: "Déconnexion OK" });
});

module.exports = router;

