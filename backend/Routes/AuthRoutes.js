const express = require("express");
const router = express.Router();
const {
  authUser,
  verifyUser,
  recoverUserEmail,
  registerPerson,
} = require("../Controllers/AuthController");
const { verifyTokenAndAdmin } = require("../Controllers/VerifyToken");

// --------------------
// Auth Routes
// --------------------

// Register a new student/lecturer/admin (role specified in URL)
router.post("/register/:role", verifyTokenAndAdmin, registerPerson);

// Login (all roles)
router.post("/login", authUser);

// Verify account by confirmation code (all roles)
router.get("/verify/:confirmationCode", verifyUser);

// Recover password
router.post("/recover", recoverUserEmail);

module.exports = router;
