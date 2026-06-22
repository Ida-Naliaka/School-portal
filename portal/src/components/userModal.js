import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addUser, updateUserById } from "../features/users/userSlice";

import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  FormControl,
  FormLabel,
  Input,
  Button,
  VStack,
  useToast,
  Select,
} from "@chakra-ui/react";
import { fetchCourses } from "../features/courses/courseSlice";

const UserModal = ({ isOpen, onClose, role, user }) => {

const dispatch = useDispatch();
useEffect(() => {
    dispatch(fetchCourses());
  }, [dispatch]);
const toast = useToast();
const { list: courses } = useSelector((state) => state.courses);
const initialFormState = {name: "",
    email: "",
    password: "",
    phone: "",
    title: "",
    course: "",
    levelName: "",
    regNo: "",
    currentYear: "",
    currentSemester: "",};
  const [form, setForm] = useState(initialFormState);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        email: user.email || "",
        password: "",
        phone: user.phone || "",
        title: user.title || "",
        course: user.course || "",
        levelName: user.levelName || "",
        regNo: user.regNo || "",
        currentYear: user.currentYear || "",
        currentSemester: user.currentSemester || "",
      });
    } else {
      setForm({
        name: "",
        email: "",
        password: "",
        phone: "",
        title: "",
        course: "",
        levelName: "",
        regNo: "",
        currentYear: "",
        currentSemester: "",
      });
    }
  }, [user]);
const selectedCourse = courses.find((c) => c._id === form.course) || null;
const levels = selectedCourse?.levels || [];
const selectedLevel = levels.find((l) => l.levelName === form.levelName) || null;
const semesters = selectedLevel? Array.from({ length: selectedLevel.semesters }, (_, i) => i + 1): [];
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.name || !form.email) {
      return toast({
        title: "Missing required fields",
        status: "warning",
      });
    }

    if (user) {
      dispatch(updateUserById({ id: user._id, role, userData: form }));
      toast({ title: "User updated", status: "success" });
    } else {
      dispatch(addUser({ role, userData: form }));
      toast({ title: "User created", status: "success" });
    }
    setForm(initialFormState);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader textTransform="capitalize">
          {user ? "Edit" : "Add"} {role}
        </ModalHeader>
        <ModalCloseButton />

        <ModalBody>
          <VStack spacing={4}>
            <FormControl isRequired>
              <FormLabel>Name</FormLabel>
              <Input
                name="name"
                value={form.name}
                onChange={handleChange}
              />
            </FormControl>

            <FormControl isRequired>
              <FormLabel>Email</FormLabel>
              <Input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
              />
            </FormControl>

            {!user && (
              <FormControl isRequired>
                <FormLabel>Password</FormLabel>
                <Input
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                />
              </FormControl>
            )}
            {role==="student" && (
            <><FormControl isRequired>
                <FormLabel>Registration No.</FormLabel>
                <Input
                  name="regNo"
                  value={form.regNo}
                  onChange={handleChange} />
              </FormControl>
      
                {/* ✅ COURSE DROPDOWN */}
                <FormControl isRequired>
                  <FormLabel>Course</FormLabel>
                  <Select name="course" value={form.course} onChange={handleChange}>
                    <option value="">Select Course</option>
                      {courses.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.courseName}
                        </option>
                    ))}
                  </Select>
                </FormControl>
                <FormControl>
                  <Select
                    name="levelName"
                    value={form.levelName}
                    onChange={handleChange}
                  >
                    <option value="">Select Level</option>
                    {levels.map((lvl) => (
                      <option key={lvl._id} value={lvl.levelName}>
                        {lvl.levelName}
                      </option>
                    ))}
                  </Select>
                 <FormControl/>
      
                {/* ✅ NEW */}
                <FormControl isRequired>
                  <FormLabel>Current Semester</FormLabel>
                  <Select
                    name="currentSemester"
                    value={form.currentSemester}
                    onChange={handleChange}
                  >
                    <option value="">Select Semester</option>
                    {semesters.map((s) => (
                      <option key={s} value={s}>
                        Semester {s}
                      </option>
                    ))}
                  </Select>
                </FormControl>
               </FormControl>
               </>
          )}
            <FormControl>
              <FormLabel>Phone</FormLabel>
              <Input
                name="phone"
                value={form.phone}
                onChange={handleChange}
              />
            </FormControl>
            {role!=="student" && (
            <>
            <FormControl>
              <FormLabel>Title</FormLabel>
              <Input
                name="title"
                value={form.title}
                onChange={handleChange}
              />
            </FormControl>
            </>)}
          </VStack>
        </ModalBody>

        <ModalFooter>
          <Button variant="ghost" mr={3} onClick={onClose}>
            Cancel
          </Button>
          <Button colorScheme="blue" onClick={handleSubmit}>
            {user ? "Update" : "Create"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default UserModal;