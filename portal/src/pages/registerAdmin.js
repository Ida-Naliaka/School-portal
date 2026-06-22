import React, { useState } from "react";
import {
  Box,
  FormControl,
  FormLabel,
  Input,
  Button,
  VStack,
  Heading,
  Text,
  useToast,
  InputGroup,
  InputRightElement,
} from "@chakra-ui/react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import AuthCard from "../components/authCard";
import { registerAdmin, verifyUser } from "../features/auth/authActions";

const RegisterAdmin = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    title: "",
    location: "",
  });

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [show, setShow] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();
  const { loading } = useSelector((state) => state.auth);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast({
        title: "Passwords do not match",
        status: "warning",
        duration: 2000,
        isClosable: true,
        position: "bottom",
      });
      return;
    }

    const payload = {
      ...form,
      password,
    };

    const missing = Object.values(payload).some((v) => !v);
    if (missing) {
      toast({
        title: "Incomplete form",
        description: "Please fill in all required fields",
        status: "warning",
        duration: 2500,
        isClosable: true,
      });
      return;
    }

    const resultAction = await dispatch(registerAdmin(payload));
    const code = resultAction.payload.confirmationCode;
    
      const verification= await dispatch(verifyUser(code))

    if (registerAdmin.fulfilled.match(resultAction)) {
      if (verifyUser.fulfilled.match(verification)) {
              console.log('verification done');
      toast({
        title: "Admin registered and verified successfully",
        description: "Account pending activation",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      navigate("/login");
    } else {
    toast({
        title: "Verification failed",
        description: "Something went wrong. Admin Verification failed",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
    } else {
      toast({
        title: "Registration failed",
        description: resultAction.payload || "Something went wrong",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  return (
    <Box minH="100vh" display="flex" alignItems="center" justifyContent="center" px={4}>
      <AuthCard>
        <VStack spacing={5} align="stretch">
          <Box textAlign="center">
            <Heading size="lg">Register Admin</Heading>
            <Text fontSize="sm" color="gray.500">
              Create an administrator account
            </Text>
          </Box>

          <FormControl isRequired>
            <FormLabel>Full Name</FormLabel>
            <Input name="name" value={form.name} onChange={handleChange} />
          </FormControl>

          <FormControl isRequired>
            <FormLabel>Email</FormLabel>
            <Input type="email" name="email" value={form.email} onChange={handleChange} />
          </FormControl>

          <FormControl isRequired>
            <FormLabel>Phone</FormLabel>
            <Input name="phone" value={form.phone} onChange={handleChange} />
          </FormControl>

          <FormControl isRequired>
            <FormLabel>Title</FormLabel>
            <Input
              name="title"
              placeholder="e.g. Academic Director"
              value={form.title}
              onChange={handleChange}
            />
          </FormControl>

          <FormControl isRequired>
            <FormLabel>Location</FormLabel>
            <Input
              name="location"
              placeholder="e.g. Nairobi Campus"
              value={form.location}
              onChange={handleChange}
            />
          </FormControl>

          <FormControl isRequired>
            <FormLabel>Password</FormLabel>
            <InputGroup>
              <Input
                type={show ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <InputRightElement width="4.5rem">
                <Button size="sm" onClick={() => setShow(!show)}>
                  {show ? "Hide" : "Show"}
                </Button>
              </InputRightElement>
            </InputGroup>
          </FormControl>

          <FormControl isRequired>
            <FormLabel>Confirm Password</FormLabel>
            <InputGroup>
            <Input
              type={show ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <InputRightElement width="4.5rem">
                <Button size="sm" onClick={() => setShow(!show)}>
                  {show ? "Hide" : "Show"}
                </Button>
              </InputRightElement>
              </InputGroup>
          </FormControl>

          <Button
            colorScheme="purple"
            size="lg"
            isLoading={loading}
            onClick={handleSubmit}
          >
            Create Admin
          </Button>

          <Button variant="link" onClick={() => navigate("/login")}>
            Already have an account? Log in
          </Button>
        </VStack>
      </AuthCard>
    </Box>
  );
};

export default RegisterAdmin;