import React, { useState, useEffect } from "react";
import {
  Box,
  FormControl,
  FormLabel,
  Input,
  Button,
  VStack,
  Heading,
  useToast,
  Select,
  InputRightElement,
  InputGroup,
} from "@chakra-ui/react";

import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import AuthCard from "../components/authCard";
import { registerStudent, verifyUser } from "../features/auth/authActions";
import { fetchCourses } from "../features/courses/courseSlice";

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();

  const { loading } = useSelector((state) => state.auth);
  const { list: courses } = useSelector((state) => state.courses);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    regNo: "",
    course: "",
    currentYear: "",
    currentSemester: "",
  });

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [show, setShow] = useState(false);

  useEffect(() => {
    dispatch(fetchCourses());
  }, [dispatch]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      return toast({
        title: "Passwords do not match",
        status: "warning",
      });
    }

    const payload = { ...form, password };

    if (Object.values(payload).some((v) => !v)) {
      return toast({
        title: "All fields are required",
        status: "warning",
      });
    }

    const result = await dispatch(registerStudent(payload));
    console.log(result);
    
    if (!result.error) {
      const code = result.payload.confirmationCode;

      const verify = await dispatch(verifyUser(code));

      if (!verify.error) {
        toast({
          title: "Account created successfully",
          status: "success",
        });
        navigate("/");
      } else {
        toast({
          title: "Verification failed",
          status: "error",
        });
      }
    } else {
      toast({
        title: result.payload || "Registration failed",
        status: "error",
      });
    }
  };

  return (
    <Box minH="100vh" display="flex" alignItems="center" justifyContent="center">
      <AuthCard>
        <VStack spacing={5}>
          <Heading size="lg">Create Account</Heading>

          <FormControl isRequired>
            <FormLabel>Full Name</FormLabel>
            <Input name="name" value={form.name} onChange={handleChange} />
          </FormControl>

          <FormControl isRequired>
            <FormLabel>Email</FormLabel>
            <Input name="email" type="email" onChange={handleChange} />
          </FormControl>

          <FormControl isRequired>
            <FormLabel>Password</FormLabel>
            <InputGroup>
              <Input
                type={show ? "text" : "password"}
                onChange={(e) => setPassword(e.target.value)}
              />
              <InputRightElement>
                <Button size="sm" onClick={() => setShow(!show)}>
                  {show ? "Hide" : "Show"}
                </Button>
              </InputRightElement>
            </InputGroup>
          </FormControl>

          <FormControl isRequired>
            <FormLabel>Confirm Password</FormLabel>
            <Input
              type="password"
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </FormControl>

          <FormControl isRequired>
            <FormLabel>Phone</FormLabel>
            <Input name="phone" onChange={handleChange} />
          </FormControl>

          <FormControl isRequired>
            <FormLabel>Registration Number</FormLabel>
            <Input name="regNo" onChange={handleChange} />
          </FormControl>

          {/* ✅ COURSE DROPDOWN */}
          <FormControl isRequired>
            <FormLabel>Course</FormLabel>
            <Select name="course" onChange={handleChange}>
              <option value="">Select Course</option>
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.courseName}
                </option>
              ))}
            </Select>
          </FormControl>

          <FormControl isRequired>
            <FormLabel>Current Year</FormLabel>
            <Select name="currentYear" onChange={handleChange}>
              <option value="">Select</option>
              <option value="1">Year 1</option>
              <option value="2">Year 2</option>
              <option value="3">Year 3</option>
            </Select>
          </FormControl>

          {/* ✅ NEW */}
          <FormControl isRequired>
            <FormLabel>Current Semester</FormLabel>
            <Select
              name="currentSemester"
              placeholder="Select semester"
              value={form.currentSemester}
              onChange={handleChange}
            >
              <option value="1">Semester 1</option>
              <option value="2">Semester 2</option>
              <option value="3">Semester 3</option>
            </Select>
          </FormControl>
          <Button isLoading={loading} onClick={handleSubmit}>
            Register
          </Button>
        </VStack>
      </AuthCard>
    </Box>
  );
};

export default Register;