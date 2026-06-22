const express = require("express");
const router = express.Router();
const {
  createCourse,
  getCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
} = require("../Controllers/CourseController");

const { verifyTokenAndAdmin } = require("../Controllers/VerifyToken");

// Create a new course (Admin only)
router.post("/", verifyTokenAndAdmin, createCourse);

// Get all courses (all authenticated users)
router.get("/", getCourses);

// Get a single course by ID
router.get("/:id", getCourseById);

// Update a course (Admin only)
router.put("/:id", verifyTokenAndAdmin, updateCourse);

// Delete a course (Admin only)
router.delete("/:id", verifyTokenAndAdmin, deleteCourse);

module.exports = router;