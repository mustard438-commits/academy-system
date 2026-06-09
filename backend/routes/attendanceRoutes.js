const express = require("express");
const router = express.Router();
const {
  markAttendance,
  getAttendance,
  getAttendanceSummary,
  getStudentReport,
} = require("../controllers/attendanceController");
const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");

router.post("/", auth, role("admin", "teacher"), markAttendance);
router.get("/", auth, getAttendance);
router.get("/summary", auth, getAttendanceSummary);
router.get("/report/:student_id", auth, getStudentReport);

module.exports = router;
