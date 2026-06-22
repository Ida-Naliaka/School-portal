const expressAsyncHandler = require("express-async-handler");
const bcrypt = require("bcryptjs");

const Student = require("../Models/StudentModel");
const Lecturer = require("../Models/LecturerModel");
const Admin = require("../Models/AdminModel");

// Helper: get model by role
const getModelByRole = (role) => {
  switch (role) {
    case "student":
      return Student;
    case "lecturer":
      return Lecturer;
    case "admin":
      return Admin;
    default:
      throw new Error("Invalid role");
  }
};

// UPDATE USER
const updateUser = expressAsyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!role) {
    res.status(400);
    throw new Error("Role is required to update user");
  }

  const Model = getModelByRole(role);

  if (req.body.password) {
    req.body.password = bcrypt.hashSync(req.body.password, 10);
  }

  const updatedUser = await Model.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true }
  ).select("-password");

  res.status(200).json(updatedUser);
});

// DELETE USER
const deleteUser = expressAsyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!role) {
    res.status(400);
    throw new Error("Role is required to delete user");
  }
  const Model = getModelByRole(role);

  await Model.findByIdAndDelete(req.params.id);
  res.status(200).json({ message: `${role} deleted successfully` });
});

// GET SINGLE USER
const getUser = expressAsyncHandler(async (req, res) => {
  const { role } = req.query; // role passed as query param
  if (!role) {
    res.status(400);
    throw new Error("Role is required to get user");
  }

  const Model = getModelByRole(role);
  const user = await Model.findById(req.params.id).select("-password");
  if (!user) {
    res.status(404);
    throw new Error(`${role} not found`);
  }
  res.status(200).json(user);
});

// GET ALL USERS (admin only, role query required)
const getUsers = expressAsyncHandler(async (req, res) => {
  const { role } = req.query;
  if (!role) {
    res.status(400);
    throw new Error("Role is required to get users");
  }

  const Model = getModelByRole(role);
  const users = await Model.find().select("-password");
  res.status(200).json(users);
});

module.exports = {
  updateUser,
  deleteUser,
  getUser,
  getUsers,
};