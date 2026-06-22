const mongoose = require("mongoose");

const lecturerSchema = new mongoose.Schema(
  {
    institutionId: { type: mongoose.Schema.Types.ObjectId, ref: "Institution" },
    name: { type: String, required: true },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },

    password: { type: String, required: true },

    staffID: { type: String, unique: true },

    units: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Unit",
      },
    ],

    phone: { type: String, required: true },

    role: { type: String, default: "lecturer" },
    title: { type: String, default: "lecturer" },
    isActive: { type: Boolean, default: false },

    confirmationCode: { type: String, required: true },

    status: {
      type: String,
      enum: ["Pending", "Active"],
      default: "Pending",
    },

    pic: {
      type: String,
      default:
        "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg",
    },
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

// ✅ Prevent OverwriteModelError
const Lecturer =
  mongoose.models.Lecturer || mongoose.model("Lecturer", lecturerSchema);

module.exports = Lecturer;
