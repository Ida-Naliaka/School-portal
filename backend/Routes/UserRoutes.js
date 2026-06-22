const express = require("express");
const router = express.Router();
const {
  updateUser,
  deleteUser,
  getUser,
  getUsers,
} = require("../Controllers/UserController");
const {
  verifyToken,
  verifyTokenAndAuthorization,
  verifyTokenAndAdmin,
} = require("../Controllers/VerifyToken");

// --------------------
// Routes
// --------------------

// Get all users (admin only) – optionally filter by role using query ?role=student|lecturer|admin
router.get("/", verifyTokenAndAdmin, getUsers);

// Get single user by ID – pass role as query param ?role=student|lecturer|admin
router.get("/:id", verifyTokenAndAuthorization, getUser);

// Update user by ID – pass role in body { role: "student|lecturer|admin" }
router.put("/:id", verifyTokenAndAuthorization, updateUser);

// Delete user by ID – pass role in body { role: "student|lecturer|admin" }
router.delete("/:id", verifyTokenAndAdmin, deleteUser);

module.exports = router;