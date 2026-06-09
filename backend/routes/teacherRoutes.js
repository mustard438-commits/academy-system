const express = require("express");
const router = express.Router();
const { getTeachers, addTeacher, deleteTeacher } = require("../controllers/teacherController");
const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");

router.get("/", auth, getTeachers);
router.post("/", auth, role("admin"), addTeacher);
router.delete("/:id", auth, role("admin"), deleteTeacher);

module.exports = router;
