const expressAsyncHandler = require("express-async-handler");
const Student = require("../Models/StudentModel");
const Lecturer = require("../Models/LecturerModel");
const Admin = require("../Models/AdminModel");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { log } = require("console");
require("dotenv").config();
const Counter = require("../Models/CounterModel"); 

// --- JWT Token Generation ---
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "30d" }
  );
};

// --- Helper: Find user by email across all roles ---
const findUserByEmail = async (email) => {
  const lowerEmail = email.toLowerCase();

  let user = await Student.findOne({ email: lowerEmail }).populate("course", "courseName");
  if (user) return user;

  user = await Lecturer.findOne({ email: lowerEmail });
  if (user) return user;

  user = await Admin.findOne({ email: lowerEmail });
  return user;
};

// --- Helper: Find user by confirmationCode ---
const findUserByConfirmationCode = async (code) => {
  return (
    (await Student.findOne({ confirmationCode: code })) ||
    (await Lecturer.findOne({ confirmationCode: code })) ||
    (await Admin.findOne({ confirmationCode: code }))
  );
};
//helper format response based on role
const formatUserResponse = (user, token = null) => {
  const base = {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone || null,
    pic: user.pic || null,
    status: user.status,
    confirmationCode: user.confirmationCode,
    isActive: user.isActive,
  };

  // Role-specific extensions
  let roleData = {};

  if (user.role === "student") {
    roleData = {
      regNo: user.regNo,
      course: user.course
        ? {
            id: user.course._id,
            name: user.course.courseName,
          }
        : null,
      levelName: user.levelName || null,
      currentSemester: user.currentSemester ?? null,
      currentYear: user.currentYear ?? null,
    };
  }

  if (user.role === "lecturer") {
    roleData = {
      staffID: user.staffID,
      title: user.title,
      units: user.units || [],
    };
  }

  if (user.role === "admin") {
    roleData = {
      title: user.title,
      staffID: user.staffID,
    };
  }

  return {
    ...base,
    ...roleData,
    token, // optional (only for login)
  };
};

// --- Authenticate User (All Roles) ---
const authUser = expressAsyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400);
     console.log('no email or password sent');
    throw new Error("Please fill in all the fields");
  }

  const user = await findUserByEmail(email);
  
  if (!user) {
    res.status(401);
    console.log('invalid email or password');
    
    throw new Error("Invalid email or password");
  }
  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) {
    res.status(401);
     console.log('invalid password');
    throw new Error("Invalid email or password");
  }
  

  if (user.status !== "Active") {
    res.status(401);
     console.log('user inactive');
    throw new Error("Pending account. Please verify your email!");
  }
  
  res.status(200).json(formatUserResponse(user, generateToken(user)));
});

// --- Register Student ---
const registerPerson = expressAsyncHandler(async (req, res) => {
  const { role } = req.params;
  // 🔒 Allowed roles
  const allowedRoles = ["student", "lecturer", "admin"];
  if (!allowedRoles.includes(role)) {
    res.status(400);
    throw new Error("Invalid role");
  }

  // 🔐 Restrict lecturer & admin creation
  const isPrivilegedRole = ["lecturer", "admin"].includes(role);

if (isPrivilegedRole && req.user?.role !== "admin") {
  res.status(403);
  throw new Error("Only admins can create lecturers or admins");
}
  // 📥 Common fields
  const { name, email, password, phone, pic } = req.body;

  if (!name || !email || !password || !phone) {
    res.status(400);
    throw new Error("Please fill in all required fields");
  }
  const getNextRegNo = async ({ courseCode, levelName }) => {
  const year = new Date().getFullYear();

  const counterKey = `regNo-${courseCode}-${levelName}-${year}`;

  const counter = await Counter.findOneAndUpdate(
    { name: counterKey },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  const number = counter.seq.toString().padStart(4, "0");

  return `${courseCode}/${number}/${year}`;
};
  const getNextStaffID = async () => {
  const counter = await Counter.findOneAndUpdate(
    { name: "staffID" },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  const number = counter.seq.toString().padStart(4, "0"); // 0001, 0002

  return `KCI-${new Date().getFullYear()}-${number}`;
};
  // 🔁 Role configuration
  const roleConfig = {
   student: {
  Model: Student,
  extraFields: ["course", "levelName", "currentSemester"],
  buildData: async (body) => {
    const course = await Course.findById(body.course);

    if (!course) {
      throw new Error("Course not found");
    }

    const regNo = await getNextRegNo({
      courseCode: course.courseCode,
      levelName: body.levelName,
    });

    const semestersPerYearMap = {
      Diploma: 2,
      Certificate: 3,
      Foundation: 2,
      "Executive Diploma": 3,
    };

    const semestersPerYear =
      semestersPerYearMap[body.levelName] || 2;

    const currentYear = Math.ceil(
      Number(body.currentSemester) / semestersPerYear
    );

    return {
      regNo,
      course: body.course,
      levelName: body.levelName,
      currentSemester: body.currentSemester,
      currentYear,
    };
  },
},
    lecturer: {
      Model: Lecturer,
      extraFields: ["title"],
      buildData: async (body) => {
        const staffID = await getNextStaffID();

  return {
        title: body.title,
        staffID,
      }
    },
    },
    admin: {
      Model: Admin,
      extraFields: ["title",],
      buildData: async(body) => {
        const staffID = await getNextStaffID();

  return {
        title: body.title,
        staffID,
      }
    },
    },
  };

  const { Model, extraFields, buildData } = roleConfig[role];

  // 📋 Validate role-specific fields
  for (const field of extraFields) {
    if (!req.body[field]) {
      res.status(400);
      throw new Error(`Missing required field: ${field}`);
    }
  }

  // 🔍 Check if user already exists
  const existingUser = await Model.findOne({
    email: email.toLowerCase(),
  });

  if (existingUser) {
    res.status(400);
    throw new Error(`${role} already exists`);
  }

  // 🔐 Security
  const hashedPassword = bcrypt.hashSync(password, 8);
  const confirmationCode = crypto.randomBytes(25).toString("hex");

  // 🏗 Create user
  const user = await Model.create({
    name,
    email: email.toLowerCase(),
    password: hashedPassword,
    phone,
    pic,
    ...buildData( await req.body),
    role,
    confirmationCode,
    status: "Pending",
    isActive: false,
  });

  // 📤 Response
  res.status(201).json(formatUserResponse(user));
});
/*
//bulk upload users (admin)
const bulkUploadUsers = expressAsyncHandler(async (req, res) => {
  //console.log(req.file);
  
  if (!req.file) {
    res.status(400);
    throw new Error("No file uploaded");
  }
  // Read file
  const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];

  const data = XLSX.utils.sheet_to_json(sheet);

  // Transform to match your model
  const formatted = data.map((row) => ({
     name: row.name,
     email: row.email,
     password: row.password,
     phone: row.phone,
     pic: row.pic,
     role: row.role,
     course: row.courseName,
     levelName: row.levelName,
     year: Number(row.year),
    semester: Number(row.semester),
  }));
console.log(formatted);
 const getNextRegNo = async ({ courseCode, levelName }) => {
  const year = new Date().getFullYear();

  const counterKey = `regNo-${courseCode}-${levelName}-${year}`;

  const counter = await Counter.findOneAndUpdate(
    { name: counterKey },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  const number = counter.seq.toString().padStart(4, "0");

  return `${courseCode}/${number}/${year}`;
};
  const getNextStaffID = async () => {
  const counter = await Counter.findOneAndUpdate(
    { name: "staffID" },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  const number = counter.seq.toString().padStart(4, "0"); // 0001, 0002

  return `KCI-${new Date().getFullYear()}-${number}`;
};
  // 🔁 Role configuration
  const roleConfig = {
   student: {
  Model: Student,
  extraFields: ["course", "levelName", "currentSemester"],
  buildData: async (body) => {
    const course = await Course.findById(body.course);

    if (!course) {
      throw new Error("Course not found");
    }

    const regNo = await getNextRegNo({
      courseCode: course.courseCode,
      levelName: body.levelName,
    });

    const semestersPerYearMap = {
      Diploma: 2,
      Certificate: 3,
      Foundation: 2,
      "Executive Diploma": 3,
    };

    const semestersPerYear =
      semestersPerYearMap[body.levelName] || 2;

    const currentYear = Math.ceil(
      Number(body.currentSemester) / semestersPerYear
    );

    return {
      regNo,
      course: body.course,
      levelName: body.levelName,
      currentSemester: body.currentSemester,
      currentYear,
    };
  },
},
    lecturer: {
      Model: Lecturer,
      extraFields: ["title"],
      buildData: async (body) => {
        const staffID = await getNextStaffID();

  return {
        title: body.title,
        staffID,
      }
    },
    },
    admin: {
      Model: Admin,
      extraFields: ["title",],
      buildData: async(body) => {
        const staffID = await getNextStaffID();

  return {
        title: body.title,
        staffID,
      }
    },
    },
  };

  const { Model, extraFields, buildData } = roleConfig[role];

  // 📋 Validate role-specific fields
  for (const field of extraFields) {
    if (!req.body[field]) {
      res.status(400);
      throw new Error(`Missing required field: ${field}`);
    }
  }

  // 🔍 Check if user already exists
  const existingUser = await Model.findOne({
    email: email.toLowerCase(),
  });

  if (existingUser) {
    res.status(400);
    throw new Error(`${role} already exists`);
  }

  // 🔐 Security
  const hashedPassword = bcrypt.hashSync(password, 8);
  const confirmationCode = crypto.randomBytes(25).toString("hex");

  // 🏗 Create user
  const user = await Model.create({
    name,
    email: email.toLowerCase(),
    password: hashedPassword,
    phone,
    pic,
    ...buildData( await req.body),
    role,
    confirmationCode,
    status: "Pending",
    isActive: false,
  });

  // 📤 Response
  res.status(201).json(formatUserResponse(user));
});

  try {
    const insertted= await Unit.insertMany(formatted, { ordered: false });

    res.json(insertted);
  } catch (error) {
    return res.status(207).json({
    message: "Upload completed with some duplicates skipped",
    units: inserted || [],
    error: error.message,
  });
  }
});
*/

// --- Verify User ---
const verifyUser = expressAsyncHandler(async (req, res) => {
  const { confirmationCode } = req.params;
  const user = await findUserByConfirmationCode(confirmationCode);

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  user.status = "Active";
  user.isActive = true;
  await user.save();
console.log('user verified');

  res.status(200).json({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    pic: user.pic || null,
});
})
// --- Recover Password ---
const recoverUserEmail = expressAsyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await findUserByEmail(email.toLowerCase());

  if (!user) {
    res.status(400);
    throw new Error("Email not found");
  }

  const resetToken = crypto.randomBytes(32).toString("hex");
  const hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex");

  user.resetToken = hashedToken;
  user.resetTokenExpires = Date.now() + 15 * 60 * 1000;
  await user.save();

  console.log(
    `Password reset link (DEV ONLY): http://localhost:3000/auth/resetPassword/${resetToken}`
  );

  res.status(200).json({
    message: "Recovery link generated! Check console.",
  });
});

module.exports = {
  authUser,
  registerPerson,
  verifyUser,
  recoverUserEmail,
};