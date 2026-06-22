import {
  Box,
  FormControl,
  FormLabel,
  Input,
  Button,
  InputGroup,
  InputRightElement,
  VStack,
  Heading,
  Text,
  Tooltip,
  IconButton,
  useToast,
  FormErrorMessage,
} from "@chakra-ui/react";
import { InfoIcon } from "@chakra-ui/icons";
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import AuthCard from "../components/authCard";
import { loginUser } from "../features/auth/authActions";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);

  const { loading, error } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      toast({
        title: "Missing fields",
        description: "Please enter both email and password.",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    const resultAction = await dispatch(loginUser({ email, password }));

    if (loginUser.fulfilled.match(resultAction)) {
      toast({
        title: "Login successful",
        status: "success",
        duration: 2000,
        isClosable: true,
        position: "bottom",
      });
      navigate("/dashboard");
    } else {
      toast({
        title: "Login failed",
        description: error || "Invalid credentials",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  return (
    <Box
      minH="100vh"
      display="flex"
      alignItems="center"
      justifyContent="center"
      px={4}
    >
      <AuthCard>
        <VStack spacing={6} align="stretch">
          {/* 
  LOGO PLACEHOLDER
  Uncomment when logo is ready
*/}
{/*
<Box display="flex" justifyContent="center" mb={2}>
  <Image
    src="/logo.png"
    alt="Institution Logo"
    boxSize="70px"
    objectFit="contain"
  />
</Box>
*/}

          {/* Header */}
          <Box textAlign="center">
            <Heading size="lg" mb={1}>
              Welcome Back
            </Heading>
            <Text fontSize="sm" color="gray.500">
              Sign in to access your dashboard
            </Text>
          </Box>

          {/* Email */}
          <FormControl isInvalid={!email && error}>
            <FormLabel>Email</FormLabel>
            <Input
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <FormErrorMessage>Email is required</FormErrorMessage>
          </FormControl>

          {/* Password */}
          <FormControl isInvalid={!password && error}>
            <FormLabel>Password</FormLabel>
            <InputGroup>
              <Input
                type={show ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <InputRightElement width="4.5rem">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShow(!show)}
                >
                  {show ? "Hide" : "Show"}
                </Button>
              </InputRightElement>
            </InputGroup>
            <FormErrorMessage>Password is required</FormErrorMessage>
          </FormControl>

          {/* Login */}
          <Button
            colorScheme="brand"
            size="lg"
            isLoading={loading}
            onClick={handleSubmit}
          >
            Log In
          </Button>

          {/* Footer actions */}
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
          >
            <Button
              variant="link"
              colorScheme="brand"
              onClick={() => navigate("/register")}
            >
              No account? Register
            </Button>

            <Tooltip
              label="Use demo credentials"
              placement="top"
              hasArrow
            >
              <IconButton
                icon={<InfoIcon />}
                variant="ghost"
                aria-label="Guest credentials"
                onClick={() => {
                  setEmail("idahwafula@gmail.com");
                  setPassword("12345");
                }}
              />
            </Tooltip>
             <Tooltip
              label="Use admin demo credentials"
              placement="top"
              hasArrow
            >
              <IconButton
                icon={<InfoIcon />}
                variant="ghost"
                aria-label="Guest credentials"
                onClick={() => {
                  setEmail("wafulaida@gmail.com");
                  setPassword("12345");
                }}
              />
            </Tooltip>
          </Box>
        </VStack>
      </AuthCard>
    </Box>
  );
};

export default Login;
