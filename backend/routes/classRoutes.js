const express = require("express");
const router = express.Router();
const { getClasses, addClass, deleteClass } = require("../controllers/classController");
const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");

router.get("/", auth, getClasses);
router.post("/", auth, role("admin"), addClass);
router.delete("/:id", auth, role("admin"), deleteClass);

module.exports = router;
