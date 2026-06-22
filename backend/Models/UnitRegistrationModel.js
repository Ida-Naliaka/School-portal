// models/UnitRegistrationModel.js
const mongoose = require("mongoose");

const unitRegistrationSchema = new mongoose.Schema(
  {
    institutionId: { type: mongoose.Schema.Types.ObjectId, ref: "Institution" },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },

    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },

    unit: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Unit",
      required: true,
    },

    semester: {
      type: Number,
      required: true,
    },

    academicYear: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

/**
 * Prevent duplicate registration
 */
unitRegistrationSchema.index(
  { student: 1, unit: 1, semester: 1, academicYear: 1 },
  { unique: true }
);


module.exports = mongoose.model(
  "UnitRegistration",
  unitRegistrationSchema
);
