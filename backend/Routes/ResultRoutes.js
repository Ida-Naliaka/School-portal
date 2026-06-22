const express = require("express");
const router = express.Router();
const { getStudentResults, getAllResults, addOrUpdateResult, getFailedUnits } = require("../Controllers/ResultsController");
const { verifyToken, verifyTokenAndLecturer, verifyTokenAndAdmin } = require("../Controllers/VerifyToken");

// Student sees own results
router.get("/student", verifyToken, getStudentResults);

// Lecturer/Admin input/update results
router.post("/lecturer", verifyTokenAndLecturer, addOrUpdateResult);

// Admin sees all results (with optional filters)
router.get("/all", verifyTokenAndAdmin, getAllResults);

//get units that student has failed
router.get("/failed", verifyToken, getFailedUnits);

module.exports = router;
