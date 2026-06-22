const mongoose = require("mongoose");

const UnitSchema = new mongoose.Schema(
  {
    institutionId: { type: mongoose.Schema.Types.ObjectId, ref: "Institution" },
    unitName: {
      type: String,
      required: true,
      trim: true,
    },

    unitCode: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      unique: true,
    },

    desc: {
      type: String,
      required: true,
      trim: true,
    },

    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },

    levelName: {
      type: String,
      required: true,
      trim: true,
    },

    year: {
      type: Number,
      required: true,
      min: 1,
    },

    semester: {
      type: Number,
      required: true,
      min: 1,
    },

    // THEORY vs PRACTICAL
    isPractical: {
      type: Boolean,
      default: false,
    },

    // Only meaningful if isPractical === true
    numberOfCATs: {
      type: Number,
      min: 1,
    },

    lecturer: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Lecturer",
      },
    ],
  },
  { timestamps: true }
);

UnitSchema.index(
  { course: 1, levelName: 1, year: 1, semester: 1 },
  { unique: false }
);

module.exports = mongoose.model("Unit", UnitSchema);
