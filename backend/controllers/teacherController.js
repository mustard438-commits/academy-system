const db = require("../db");
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");

// Get all teachers
exports.getTeachers = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT t.*, u.username
       FROM teachers t
       JOIN users u ON t.user_id = u.id
       ORDER BY t.name ASC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// Add teacher (creates user account + teacher record)
exports.addTeacher = async (req, res) => {
  try {
    const { name, username, password, subject, phone } = req.body;

    if (!name || !username || !password) {
      return res.status(400).json({ message: "Name, username, password required" });
    }

    const exists = await db.query("SELECT id FROM users WHERE username=$1", [username]);
    if (exists.rows.length > 0) {
      return res.status(409).json({ message: "Username already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);
    const userId = uuidv4();
    const teacherId = uuidv4();

    await db.query(
      "INSERT INTO users (id, username, password, role) VALUES ($1,$2,$3,'teacher')",
      [userId, username, hashed]
    );

    const result = await db.query(
      "INSERT INTO teachers (id, user_id, name, subject, phone) VALUES ($1,$2,$3,$4,$5) RETURNING *",
      [teacherId, userId, name, subject || null, phone || null]
    );

    res.status(201).json({ message: "Teacher added", teacher: result.rows[0] });
  } catch (err) {
    console.error("Add teacher error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Delete teacher
exports.deleteTeacher = async (req, res) => {
  try {
    const teacher = await db.query("SELECT user_id FROM teachers WHERE id=$1", [req.params.id]);
    if (teacher.rows.length === 0) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    await db.query("DELETE FROM teachers WHERE id=$1", [req.params.id]);
    await db.query("DELETE FROM users WHERE id=$1", [teacher.rows[0].user_id]);

    res.json({ message: "Teacher deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
