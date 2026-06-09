const express = require("express");
const router = express.Router();
const { login, register, getMe } = require("../controllers/authController");
const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");

router.post("/login", login);
router.post("/register", auth, role("admin"), register);
router.get("/me", auth, getMe);

module.exports = router;
