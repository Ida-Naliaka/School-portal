const expressAsyncHandler = require("express-async-handler");
const Result = require("../Models/ResultModel");
const Student = require("../Models/StudentModel");
const Unit = require("../Models/UnitModel");
const { calculateResult } = require("../Services/gradingService");

//helpers
//audit trail helper
const createHistoryEntry = ({
  userId,
  changeType,
  oldValues,
  newValues,
  reason = "",
}) => {
  return {
    changedBy: userId,
    changeType,
    oldValues,
    newValues,
    reason,
    changeDate: new Date(),
  };
};



// --- Student: view own results
const getStudentResults = expressAsyncHandler(async (req, res) => {
  const results = await Result.find({ student: req.user._id })
    .populate("course", "name code")
    .populate("unit", "unitName unitCode isPractical")
    .sort({ createdAt: -1 });

  res.json(results);
});

// --- Admin / Lecturer: view all results (optional filters)
const getAllResults = expressAsyncHandler(async (req, res) => {
  const { studentId, unitId } = req.query;
  const filter = {};

  if (studentId) filter.student = studentId;
  if (unitId) filter.unit = unitId;

  const results = await Result.find(filter)
    .populate("student", "name regNo")
    .populate("course", "name code")
    .populate("unit", "unitName unitCode isPractical")
    .sort({ createdAt: -1 });

  res.json(results);
});

// --- Lecturer/Admin: add or update result
const addOrUpdateResult = expressAsyncHandler(async (req, res) => {
  const {
    studentId,
    courseId,
    unitId,
    semester,
    academicYear,
    marks,
    reason, // optional but important for audit
  } = req.body;

  const userId = req.user._id;
  const unit = await Unit.findById(unitId);

  const gradingSystem = DEFAULT_GRADING;

  const { total, grade } = calculateResult({ marks, gradingSystem,unit,});

  result.marks = marks;
  result.total = total;
  result.grade = grade;
  let result = await Result.findOne({
    student: studentId,
    course: courseId,
    unit: unitId,
    semester,
    academicYear,
  });

  // --- CREATE
  if (!result) {
    result = new Result({
      student: studentId,
      course: courseId,
      unit: unitId,
      semester,
      academicYear,
      marks,
    });

    // push audit entry
    result.history.push(
      createHistoryEntry({
        userId,
        changeType: "create",
        oldValues: null,
        newValues: { marks },
        reason,
      })
    );

    await result.save();

    return res.status(201).json({
      message: "Result created",
      result,
    });
  }

  // --- UPDATE
  const oldValues = {
    marks: result.marks,
    total: result.total,
    grade: result.grade,
  };

  result.marks = marks;

  // save first so totals + grade recalc
  await result.save();

  const newValues = {
    marks: result.marks,
    total: result.total,
    grade: result.grade,
  };

  result.history.push(
    createHistoryEntry({
      userId,
      changeType: "update",
      oldValues,
      newValues,
      reason,
    })
  );

  await result.save();

  res.json({
    message: "Result updated",
    result,
  });
});
const getFailedUnits = expressAsyncHandler(async (req, res) => {
  const studentId = req.user.id;

  const failed = await Result.find({
    student: studentId,
    grade: "F",
  }).populate("unit");

  res.json(failed);
});

module.exports = {
  getStudentResults,
  getAllResults,
  addOrUpdateResult,
  getFailedUnits,
};
