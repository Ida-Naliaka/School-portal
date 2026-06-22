const mongoose = require("mongoose");

const gradingSystemSchema = new mongoose.Schema({
  institutionId: { type: mongoose.Schema.Types.ObjectId, ref: "Institution", required: true },
  name: { type: String, default: "Default" },
  bands: [
    { grade: "A", min: 70 },
    { grade: "B", min: 60 },
    { grade: "C", min: 50 },
    { grade: "D", min: 40 },
    { grade: "F", min: 0 },
  ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Result", resultSchema);
