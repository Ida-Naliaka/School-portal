const express = require("express");
const router = express.Router();
const {
  createUnit,
  getUnits,
  getUnitById,
  assignLecturerToUnit,
  updateUnit,
  deleteUnit,
  bulkUploadUnits
} = require("../Controllers/UnitController");
const { verifyTokenAndAdmin, verifyToken } = require("../Controllers/VerifyToken");
const multer = require("multer");

// store file in memory
const storage = multer.memoryStorage();
const upload = multer({ storage });

// --------------------
// Unit Routes
// --------------------

// Create a new unit (Admin only)
router.post("/", verifyTokenAndAdmin, createUnit);
router.post("/bulk", verifyTokenAndAdmin, upload.single("file"), bulkUploadUnits);
// Get all units (accessible by all authenticated users)
// Optional query param: ?course=courseId
router.get("/", verifyToken, getUnits);

// Get a single unit by ID
router.get("/:id", verifyToken, getUnitById);

// Assign a lecturer to a unit (Admin only)
router.put("/:id/assignLecturer", verifyTokenAndAdmin, assignLecturerToUnit);

// Update a unit (Admin only)
router.put("/:id", verifyTokenAndAdmin, updateUnit);

// Delete a unit (Admin only)
router.delete("/:id", verifyTokenAndAdmin, deleteUnit);

module.exports = router;
