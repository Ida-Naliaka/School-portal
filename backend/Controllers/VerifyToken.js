const jwt = require("jsonwebtoken");
const Student = require("../Models/StudentModel");
const Lecturer = require("../Models/LecturerModel");
const Admin = require("../Models/AdminModel");
const expressAsyncHandler = require("express-async-handler");
require("dotenv").config();

// Helper to get user by role and id
const getUserByRole = async (id, role) => {
  switch (role) {
    case "student":
      return await Student.findById(id).select("-password");
    case "lecturer":
      return await Lecturer.findById(id).select("-password");
    case "admin":
      return await Admin.findById(id).select("-password");
    default:
      return null;
  }
};

// Verify JWT
const verifyToken = expressAsyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith("Bearer")) {

    token = req.headers.authorization.split(" ")[1];

    try {      
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await getUserByRole(decoded.id, decoded.role);

      if (!user) {
            console.log('no user found');

        res.status(401);
        throw new Error("User not found");
      }

      // 🔑 FIX: attach role
      req.user = {
        ...user.toObject(),
        role: decoded.role,
      };
    //console.log(user);

      next();
    } catch (err) {
      res.status(401);
      throw new Error("Not authorized, token is invalid");
    }
  } else {
    res.status(401);
        console.log('no token');

    throw new Error("No token provided");
  }
});


// User can access their own data or admin can access
const verifyTokenAndAuthorization = expressAsyncHandler(async (req, res, next) => {
  await verifyToken(req, res, async () => {
    if (req.user._id.toString() === req.params.id || req.user.role === "admin") {
      next();
    } else {
      res.status(403);
      throw new Error("Not allowed to perform this action");
    }
  });
});

// Admin only access
const verifyTokenAndAdmin = expressAsyncHandler(async (req, res, next) => {
  await verifyToken(req, res, async () => {
    
    if (req.user.role === "admin") {
    //  console.log('user is admin');
      
      next();
    } else {
      res.status(403);
      console.log('user is  NOT admin');
      throw new Error("Admin access only");
    }
  });
});
const verifyTokenAndLecturer = expressAsyncHandler(async (req, res, next) => {
  await verifyToken(req, res, async () => {
    if (req.user.role === "admin" || req.user.role === "lecturer") {
      next();
    } else {
      res.status(403);
      throw new Error("Admin or Lecturer access only");
    }
  });
});

module.exports = {
  verifyToken,
  verifyTokenAndAuthorization,
  verifyTokenAndAdmin,
  verifyTokenAndLecturer
};