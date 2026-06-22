const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    institutionId: { type: mongoose.Schema.Types.ObjectId, ref: "Institution" },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    regNo: { type: String, required: true, unique: true },
    course: {type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true,},
    levelName: {type: String, required: true, enum: ["Diploma", "Certificate", "Foundation", "Executive Diploma"],},
    currentYear: { type: Number, required: true, min: 1 },
    currentSemester: {type: Number,required: true,min: 1 },
    password: { type: String, required: true },
    phone: { type: String, required: true },
    role: {type: String, default: "student" },
    feesPaid: {type: Boolean, default: false,},
    isActive: { type: Boolean, default: false },
    confirmationCode: { type: String, required: true },
    status: { type: String, enum: ["Pending", "Active"], default: "Pending" },
    pic: {
      type: String,
      default:
        "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg",
    },
  },
  { timestamps: true, toJSON: { virtuals: true } }
);
const Student = mongoose.model("Student", studentSchema);

module.exports = Student;
