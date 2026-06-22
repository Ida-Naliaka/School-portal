const mongoose = require("mongoose");

const resultSchema = new mongoose.Schema(
  {
    institutionId: { type: mongoose.Schema.Types.ObjectId, ref: "Institution" },
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    unit: { type: mongoose.Schema.Types.ObjectId, ref: "Unit", required: true },
    semester: { type: Number, required: true },
    academicYear: { type: String, required: true },
    status: { type: String, enum: ["draft", "published"], default: "draft"},

    // Marks: dynamic CATs + Exam
    marks: {
      cats: [
        {
          catNumber: { type: Number, required: true },
          score: { type: Number, default: 0 },
          maxScore: { type: Number, required: true },
        },
      ],
      exam: {
        score: { type: Number, default: 0 },
        maxScore: { type: Number, required: true },
      },
    },

    total: { type: Number, default: 0 }, // sum of cats + exam
    grade: { type: String, default: "" },
     //audit trail
    history: [
      {
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, 
        changeType: { type: String, enum: ["create", "update",  "publish", "unpublish"] },
        changeDate: { type: Date, default: Date.now },
        oldValues: { type: mongoose.Schema.Types.Mixed },
        newValues: { type: mongoose.Schema.Types.Mixed },
        reason: { type: String },
      },
    ],
  },
  { timestamps: true }
);

// Pre-save hook to calculate total and grade
resultSchema.pre("save", async function (next) {
  const unit = await mongoose.model("Unit").findById(this.unit);
  if (!unit) return next();

  let catMax = unit.isPractical ? 70 : 30; // total CATs max
  let examMax = unit.isPractical ? 30 : 70; // exam max

  const totalCats = this.marks.cats.reduce((sum, cat) => sum + cat.score, 0);
  const total = totalCats + this.marks.exam.score;

  this.total = total;

  // Simple grading logic
  const percentage = (total / (catMax + examMax)) * 100;

  if (percentage >= 70) this.grade = "A";
  else if (percentage >= 60) this.grade = "B";
  else if (percentage >= 50) this.grade = "C";
  else if (percentage >= 40) this.grade = "D";
  else this.grade = "F";

  next();
});

module.exports = mongoose.model("Result", resultSchema);
