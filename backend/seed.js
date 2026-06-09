/**
 * Run this once to create the first admin user:
 *   node seed.js
 */
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
const db = require("./db");
require("dotenv").config();

async function seed() {
  const username = "admin";
  const password = "admin123";
  const hashed = await bcrypt.hash(password, 10);

  await db.query(
    "INSERT INTO users (id, username, password, role) VALUES ($1,$2,$3,'admin') ON CONFLICT (username) DO NOTHING",
    [uuidv4(), username, hashed]
  );

  console.log(`Admin user created: ${username} / ${password}`);
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
