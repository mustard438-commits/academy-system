const db = require("../db");
const { v4: uuidv4 } = require("uuid");

// Mark attendance (bulk)
exports.markAttendance = async (req, res) => {
  try {
    const { records, class_id, date } = req.body;
    // records = [{ student_id, status }]

    if (!records || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ message: "Attendance records required" });
    }

    const attendanceDate = date || new Date().toISOString().split("T")[0];

    // Delete existing records for that class/date to allow re-submission
    await db.query(
      "DELETE FROM attendance WHERE class_id=$1 AND DATE(date)=$2",
      [class_id, attendanceDate]
    );

    const insertPromises = records.map((r) => {
      return db.query(
        `INSERT INTO attendance (id, student_id, class_id, status, date)
         VALUES ($1, $2, $3, $4, $5)`,
        [uuidv4(), r.student_id, class_id, r.status, attendanceDate]
      );
    });

    await Promise.all(insertPromises);
    res.json({ message: "Attendance saved successfully" });
  } catch (err) {
    console.error("Mark attendance error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get attendance by class and date
exports.getAttendance = async (req, res) => {
  try {
    const { class_id, date } = req.query;
    const attendanceDate = date || new Date().toISOString().split("T")[0];

    const result = await db.query(
      `SELECT a.*, s.name AS student_name, s.father_name
       FROM attendance a
       JOIN students s ON a.student_id = s.id
       WHERE a.class_id = $1 AND DATE(a.date) = $2
       ORDER BY s.name ASC`,
      [class_id, attendanceDate]
    );

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// Get attendance summary (for admin dashboard)
exports.getAttendanceSummary = async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];

    const result = await db.query(
      `SELECT
         COUNT(*) FILTER (WHERE status = 'present') AS present_count,
         COUNT(*) FILTER (WHERE status = 'absent') AS absent_count,
         COUNT(*) AS total
       FROM attendance
       WHERE DATE(date) = $1`,
      [today]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// Get student attendance report
exports.getStudentReport = async (req, res) => {
  try {
    const { student_id } = req.params;
    const { from, to } = req.query;

    let query = `
      SELECT a.date, a.status, c.name AS class_name
      FROM attendance a
      JOIN classes c ON a.class_id = c.id
      WHERE a.student_id = $1
    `;
    const params = [student_id];

    if (from) { params.push(from); query += ` AND DATE(a.date) >= $${params.length}`; }
    if (to)   { params.push(to);   query += ` AND DATE(a.date) <= $${params.length}`; }

    query += " ORDER BY a.date DESC";

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
