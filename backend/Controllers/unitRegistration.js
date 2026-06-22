const expressAsyncHandler = require("express-async-handler");
const UnitRegistration = require("../Models/UnitRegistrationModel");
const Student = require("../Models/StudentModel");

// REGISTER
const registerUnits = expressAsyncHandler(async (req, res) => {
  if (!student.feesPaid) {
  res.status(403);
  throw new Error("Fees not cleared");
}
  const studentId = req.user.id;
  const { unitIds, semester, academicYear } = req.body;

  if (!Array.isArray(unitIds) || unitIds.length === 0) {
    res.status(400);
    throw new Error("No units selected");
  }

  const student = await Student.findById(studentId);
  if (!student) {
    res.status(404);
    throw new Error("Student not found");
  }

  await UnitRegistration.deleteMany({
    student: studentId,
    semester,
    academicYear,
  });

  const registrations = unitIds.map((unitId) => ({
    student: studentId,
    course: student.course,
    unit: unitId,
    semester,
    academicYear,
  }));

  await UnitRegistration.insertMany(registrations);

  const populated = await UnitRegistration.find({
    student: studentId,
    semester,
    academicYear,
  }).populate("unit");

  res.status(200).json(populated);
});

// GET MY REGISTRATIONS
const getMyRegistrations = expressAsyncHandler(async (req, res) => {
  const studentId = req.user.id;
  const { semester, academicYear } = req.query;

  const registrations = await UnitRegistration.find({
    student: studentId,
    semester,
    academicYear,
  }).populate("unit");

  res.json(registrations);
});

module.exports = {
  registerUnits,
  getMyRegistrations,
};