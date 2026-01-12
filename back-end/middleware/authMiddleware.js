// middleware/authMiddleware.js
const jwt = require("jsonwebtoken");
const tokenBlacklist = require("../tokenBlacklist");

function verifyToken(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ message: "Authorization header missing" });

  const token = auth.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Token missing" });

  if (tokenBlacklist.has(token)) {
    return res.status(401).json({ message: "Token invalidated (logout)" });
  }

  jwt.verify(token, process.env.JWT_SECRET || "secret_key_default", (err, decoded) => {
    if (err) return res.status(401).json({ message: "Token invalide" });
    req.user = decoded; // id, email...
    next();
  });
}

module.exports = verifyToken;
