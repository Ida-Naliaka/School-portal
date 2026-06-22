const mongoose = require("mongoose");

const levelSchema = new mongoose.Schema({
  levelName: { type: String, required: true }, // e.g., Diploma, Certificate
  semesters: { type: Number, required: true }, // total semesters in this level
});

const courseSchema = new mongoose.Schema(
  {
    institutionId: { type: mongoose.Schema.Types.ObjectId, ref: "Institution" },
    courseName: { type: String, required: true, unique: true },
    courseCode: { type: String, required: true, unique: true },
    duration: { type: Number, required: true }, // in years
    levels: [levelSchema], // each level can have its own semesters
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual: map each year to its semesters
courseSchema.virtual("semesterStructure").get(function () {
  const structure = {};
  let yearCounter = 1;
  this.levels.forEach((level) => {
    for (let i = 0; i < level.semesters; i++) {
      structure[yearCounter] = structure[yearCounter] || [];
      structure[yearCounter].push(i + 1);
      yearCounter++;
    }
  });
  return structure; // e.g., { 1: [1], 2: [1,2], 3: [1,2,3] }
});

// Optional: virtual to get all years for easy frontend use
courseSchema.virtual("years").get(function () {
  const totalSemesters = this.levels.reduce((acc, lvl) => acc + lvl.semesters, 0);
  return Array.from({ length: totalSemesters }, (_, i) => i + 1);
});

const Course = mongoose.model("Course", courseSchema);
module.exports = Course;