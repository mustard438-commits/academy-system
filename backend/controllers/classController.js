const db = require("../db");
const { v4: uuidv4 } = require("uuid");

exports.getClasses = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT c.*, COUNT(s.id) AS student_count
      FROM classes c
      LEFT JOIN students s ON s.class_id = c.id AND s.status = 'active'
      GROUP BY c.id
      ORDER BY c.name ASC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.addClass = async (req, res) => {
  try {
    const { name, section } = req.body;
    if (!name) return res.status(400).json({ message: "Class name required" });

    const id = uuidv4();
    const result = await db.query(
      "INSERT INTO classes (id, name, section) VALUES ($1,$2,$3) RETURNING *",
      [id, name, section || null]
    );
    res.status(201).json({ message: "Class added", class: result.rows[0] });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.deleteClass = async (req, res) => {
  try {
    const result = await db.query(
      "DELETE FROM classes WHERE id=$1 RETURNING id",
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: "Class not found" });
    res.json({ message: "Class deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
