const bcrypt = require("bcryptjs");
const { sql, poolPromise } = require('./db.js');

async function createAdmin(name , email, password ) {
  const hashedPassword = await bcrypt.hash(password, 10);

  const pool = await poolPromise;
  await pool.request()
    .input("Name", sql.NVarChar, name)
    .input("Email", sql.NVarChar, email)
    .input("PasswordHash", sql.NVarChar, hashedPassword)
    .query("INSERT INTO Admins (Name, Email, PasswordHash) VALUES (@Name, @Email, @PasswordHash)");
}

createAdmin("admin","admin@gmail.com", "123456"); // ⚠️ à exécuter une seule fois
