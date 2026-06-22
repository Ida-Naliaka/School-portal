const expressAsyncHandler = require("express-async-handler");
const XLSX = require("xlsx");
const Unit = require("../Models/UnitModel");
const Course = require("../Models/CourseModel");
const Lecturer = require("../Models/LecturerModel");

// CREATE UNIT (ADMIN)
const createUnit = expressAsyncHandler(async (req, res) => {
  const {
    unitName,
    unitCode,
    desc,
    course,       // Course ID
    levelName,    // Diploma, Certificate, etc.
    year,
    semester,
    isPractical,
    lecturerIds,  // optional array of lecturer IDs
  } = req.body;
console.log(req.body);

  if (!unitName || !unitCode || !desc || !course || !levelName || !year || !semester) {
    res.status(400);
    throw new Error("All required fields must be provided");
  }

  const unitExists = await Unit.findOne({ $or: [{ unitName }, { unitCode }] });
  if (unitExists) throw new Error("Unit already exists");

  const courseExists = await Course.findById(course);
  if (!courseExists) throw new Error("Course not found");

  const unit = await Unit.create({
    unitName,
    unitCode,
    desc,
    course,
    levelName,
    year,
    semester,
    isPractical,
    lecturer: lecturerIds?.length ? lecturerIds : [],
  });

  // Assign this unit to lecturers
  if (lecturerIds?.length) {
    for (const id of lecturerIds) {
      const lecturer = await Lecturer.findById(id);
      if (lecturer && !lecturer.units.includes(unit._id)) {
        lecturer.units.push(unit._id);
        await lecturer.save();
      }
    }
  }

  res.status(201).json(unit);
});

//bulk upload units (admin)
const bulkUploadUnits = expressAsyncHandler(async (req, res) => {
  //console.log(req.file);
  
  if (!req.file) {
    res.status(400);
    throw new Error("No file uploaded");
  }
  // Read file
  const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];

  const data = XLSX.utils.sheet_to_json(sheet);

  // Transform to match your model
  const formatted = data.map((row) => ({
    unitName: row.unitName,
    unitCode: row.unitCode?.toUpperCase(),
    desc: row.desc || "No description",
    course: req.body.courseId, // must come from frontend
    levelName: row.levelName,
    year: Number(row.year),
    semester: Number(row.semester),
  }));
console.log(formatted);

  try {
    const insertted= await Unit.insertMany(formatted, { ordered: false });

    res.json(insertted);
  } catch (error) {
    return res.status(207).json({
    message: "Upload completed with some duplicates skipped",
    units: inserted || [],
    error: error.message,
  });
  }
});
// GET ALL UNITS (ROLE-AWARE)
const getUnits = expressAsyncHandler(async (req, res) => {
  const user = req.user;
  let query = {};
  if (req.query.course) {
    query.course = req.query.course;
  }
  if (user.role === "student") {
    query.course = user.course;
   // query.levelName = user.levelName;
    query.year = user.currentYear;
    query.semester = user.currentSemester;
  } else if (user.role === "lecturer") {
    query.lecturer = user._id;
  }

  const units = await Unit.find(query)
    .populate("course", "courseName levels")
    .populate("lecturer", "name email")
    .sort({ year: 1, semester: 1 });

  res.status(200).json(units);
});

// GET UNIT BY ID (ROLE-AWARE)
const getUnitById = expressAsyncHandler(async (req, res) => {
  const user = req.user;
  const unit = await Unit.findById(req.params.id)
    .populate("course", "programmeName levels")
    .populate("lecturer", "name email");

  if (!unit) throw new Error("Unit not found");

  if (
    (user.role === "student" &&
      (unit.course._id.toString() !== user.course.toString() ||
        unit.levelName !== user.levelName ||
        unit.year !== user.currentYear ||
        unit.semester !== user.currentSemester)) ||
    (user.role === "lecturer" &&
      !unit.lecturer.some((l) => l._id.toString() === user._id.toString()))
  ) {
    res.status(403);
    throw new Error("Not allowed to access this unit");
  }

  res.status(200).json(unit);
});

// UPDATE UNIT (ADMIN)
const updateUnit = expressAsyncHandler(async (req, res) => {
  const unit = await Unit.findById(req.params.id);
  if (!unit) throw new Error("Unit not found");

  const { lecturerIds, ...data } = req.body;

  Object.assign(unit, data);
  if (lecturerIds) unit.lecturer = lecturerIds;

  const updated = await unit.save();

  // Update lecturers' unit lists
  if (lecturerIds) {
    const allLecturers = await Lecturer.find();
    for (const lecturer of allLecturers) {
      // Remove this unit if lecturer is not in lecturerIds
      if (!lecturerIds.includes(lecturer._id.toString()) && lecturer.units.includes(unit._id)) {
        lecturer.units = lecturer.units.filter((u) => u.toString() !== unit._id.toString());
        await lecturer.save();
      }
    }

    for (const id of lecturerIds) {
      const lecturer = await Lecturer.findById(id);
      if (lecturer && !lecturer.units.includes(unit._id)) {
        lecturer.units.push(unit._id);
        await lecturer.save();
      }
    }
  }

  res.status(200).json(updated);
});

// DELETE UNIT (ADMIN)
const deleteUnit = expressAsyncHandler(async (req, res) => {
  const unit = await Unit.findById(req.params.id);
  if (!unit) throw new Error("Unit not found");

  // Remove unit from all lecturers
  const lecturers = await Lecturer.find({ units: unit._id });
  for (const lecturer of lecturers) {
    lecturer.units = lecturer.units.filter((u) => u.toString() !== unit._id.toString());
    await lecturer.save();
  }

  await unit.deleteOne();
  res.status(200).json({ message: "Unit removed" });
});

const assignLecturerToUnit = async (req, res) => {
  try {
    const unitId = req.params.id;
    const { lecturerId } = req.body;

    if (!lecturerId) return res.status(400).json({ message: "Lecturer ID is required" });

    // Find the unit and lecturer
    const unit = await Unit.findById(unitId);
    if (!unit) return res.status(404).json({ message: "Unit not found" });

    const lecturer = await Lecturer.findById(lecturerId);
    if (!lecturer) return res.status(404).json({ message: "Lecturer not found" });

    // Assign lecturer
    unit.lecturer = lecturer._id;
    await unit.save();

    // Optional: add this unit to lecturer's list if not already
    if (!lecturer.units.includes(unit._id)) {
      lecturer.units.push(unit._id);
      await lecturer.save();
    }

    // Populate lecturer before returning
    const populatedUnit = await Unit.findById(unit._id).populate("lecturer", "name email staffID");

    res.status(200).json({ message: "Lecturer assigned", unit: populatedUnit });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
module.exports = {
  createUnit,
  bulkUploadUnits,
  getUnits,
  getUnitById,
  updateUnit,
  deleteUnit,
  assignLecturerToUnit
};