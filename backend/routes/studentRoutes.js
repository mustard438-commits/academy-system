const express = require("express");
const router = express.Router();
const {
  getStudents,
  getStudent,
  addStudent,
  updateStudent,
  deleteStudent,
} = require("../controllers/studentController");
const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");

router.get("/", auth, getStudents);
router.get("/:id", auth, getStudent);
router.post("/", auth, role("admin", "teacher"), addStudent);
router.put("/:id", auth, role("admin", "teacher"), updateStudent);
router.delete("/:id", auth, role("admin"), deleteStudent);

module.exports = router;
