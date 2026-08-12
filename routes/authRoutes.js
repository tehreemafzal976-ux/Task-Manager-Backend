// routes/authRoutes.js
// Defines the URLs for authentication and connects them to
// the functions in authController.js

const express = require("express");
const router = express.Router();
const { register, login } = require("../controllers/authController");

router.post("/register", register);
router.post("/login", login);

module.exports = router;
