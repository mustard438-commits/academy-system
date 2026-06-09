const db = require("../db");
const { v4: uuidv4 } = require("uuid");

// Get all students (with optional class filter)
exports.getStudents = async (req, res) => {
  try {
    const { class_id, search } = req.query;
    let query = `
      SELECT s.*, c.name AS class_name
      FROM students s
      LEFT JOIN classes c ON s.class_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (class_id) {
      params.push(class_id);
      query += ` AND s.class_id = $${params.length}`;
    }

    if (search) {
      params.push(`%${search}%`);
      params.push(`%${search}%`);
      query += ` AND (s.name ILIKE $${params.length - 1} OR s.father_name ILIKE $${params.length})`;
    }

    query += " ORDER BY s.name ASC";

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error("Get students error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get single student
exports.getStudent = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT s.*, c.name AS class_name
       FROM students s
       LEFT JOIN classes c ON s.class_id = c.id
       WHERE s.id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Student not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// Add student
exports.addStudent = async (req, res) => {
  try {
    const { name, father_name, class_id, phone, address } = req.body;

    if (!name || !class_id) {
      return res.status(400).json({ message: "Name and class are required" });
    }

    const id = uuidv4();
    const result = await db.query(
      `INSERT INTO students (id, name, father_name, class_id, phone, address, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'active') RETURNING *`,
      [id, name, father_name, class_id, phone || null, address || null]
    );

    res.status(201).json({ message: "Student added", student: result.rows[0] });
  } catch (err) {
    console.error("Add student error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Update student
exports.updateStudent = async (req, res) => {
  try {
    const { name, father_name, class_id, phone, address, status } = req.body;
    const { id } = req.params;

    const result = await db.query(
      `UPDATE students
       SET name=$1, father_name=$2, class_id=$3, phone=$4, address=$5, status=$6
       WHERE id=$7 RETURNING *`,
      [name, father_name, class_id, phone, address, status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json({ message: "Student updated", student: result.rows[0] });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// Delete student
exports.deleteStudent = async (req, res) => {
  try {
    const result = await db.query(
      "DELETE FROM students WHERE id=$1 RETURNING id",
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Student not found" });
    }
    res.json({ message: "Student deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
