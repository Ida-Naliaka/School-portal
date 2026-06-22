const expressAsyncHandler = require("express-async-handler");
const Course = require("../Models/CourseModel");

// CREATE COURSE (ADMIN)
const createCourse = expressAsyncHandler(async (req, res) => {
  const { courseName, levels } = req.body;
  if (!courseName || !Array.isArray(levels) || levels.length === 0) {
    res.status(400);
    throw new Error("Course name and at least one level are required");
  }

  const semestersArray = levels
    .map(l => Number(l.semesters))
    .filter(s => !isNaN(s) && s > 0);

  if (semestersArray.length === 0) {
    res.status(400);
    throw new Error("Invalid semester values");
  }

  const normalizedName = courseName.trim().toLowerCase();

  const existing = await Course.findOne({ courseName: normalizedName });
  if (existing) {
    res.status(400);
    throw new Error("Course already exists");
  }

  const totalSemesters = Math.max(...semestersArray);
  const duration = Number((totalSemesters / 3).toFixed(2));

  const course = await Course.create({
    courseName: normalizedName,
    levels,
    duration,
  });
  res.status(201).json(course);
});


// GET ALL COURSES
const getCourses = expressAsyncHandler(async (req, res) => {
  const courses = await Course.find().sort({ createdAt: -1 });
  res.status(200).json(courses);
});

// GET SINGLE COURSE
const getCourseById = expressAsyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) {
    res.status(404);
    throw new Error("Course not found");
  }
  res.status(200).json(course);
});

// UPDATE COURSE (ADMIN)
const updateCourse = expressAsyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) {
    res.status(404);
    throw new Error("Course not found");
  }

  const { courseName, duration, levels } = req.body;
  if (courseName) course.courseName = courseName;
  if (duration) course.duration = duration;
  if (levels) course.levels = levels;

  const updatedCourse = await course.save();
  res.status(200).json(updatedCourse);
});

// DELETE COURSE (ADMIN)
const deleteCourse = expressAsyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) {
    res.status(404);
    throw new Error("Course not found");
  }

  await course.deleteOne();
  res.status(200).json({ message: "Course removed" });
});

module.exports = {
  createCourse,
  getCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
};