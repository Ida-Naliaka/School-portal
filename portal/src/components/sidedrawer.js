import React, { useEffect } from "react";
import {
  Avatar,
  Box,
  Button,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  Menu,
  MenuButton,
  MenuDivider,
  MenuItem,
  MenuList,
  Text,
  Tooltip,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";

import {
  ViewIcon,
  CalendarIcon,
  InfoIcon,
  AtSignIcon,
  UnlockIcon,
  ExternalLinkIcon,
  SettingsIcon,
  ArrowBackIcon,
  EditIcon,
  ChevronDownIcon,
  HamburgerIcon,
} from "@chakra-ui/icons";
import { FaChalkboardTeacher } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import ProfileModal from "./profileModal";
import { logout } from "../features/auth/authSlice";

const SideDrawer = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();

  const navigate = useNavigate();
  const toast = useToast();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!user) navigate("/");
  }, [user, navigate]);

  const handleNavigate = (path) => {
    navigate(path);
    onClose();
  };

  const logoutHandler = async() => {
    onClose();
   await dispatch(logout());

    toast({
      title: "Logged out",
      status: "info",
      duration: 2000,
      isClosable: true,
    });

    navigate("/");
  };

  return (
    <>
      {/* TOP BAR */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        bg="white"
        w="100%" 
        h="100%"
        px={4}
        py={2}
        borderBottom="1px solid"
        borderColor="gray.200"
      >
        <Tooltip label="Open menu" placement="bottom-start">
          <Button variant="ghost" onClick={onOpen}>
            <HamburgerIcon />
          </Button>
        </Tooltip>

        <Text fontSize="xl" fontWeight="bold">
          Student Portal
        </Text>

        <Menu>
          <MenuButton as={Button} rightIcon={<ChevronDownIcon />} bg="white">
            <Avatar size="sm" name={user?.name} src={user?.pic} />
          </MenuButton>
          <MenuList>
            <ProfileModal user={user}>
              <MenuItem>My Profile</MenuItem>
            </ProfileModal>
            <MenuDivider />
            <MenuItem onClick={logoutHandler}>Logout</MenuItem>
          </MenuList>
        </Menu>
      </Box>

      {/* SIDEBAR DRAWER */}
      <Drawer
  placement="left"
  isOpen={isOpen}
  onClose={onClose}
  size="xs"
>
  <DrawerOverlay />
  <DrawerContent bg="white">
    <DrawerCloseButton />
          <DrawerHeader borderBottomWidth="1px">
            Portal Menu
          </DrawerHeader>

          <DrawerBody p={0}>
            <Box
              display="flex"
              flexDirection="column"
              h="100%"
              bg="white"
              px={2}
            >
              <SidebarItem
                icon={<ViewIcon />}
                label="Dashboard"
                onClick={() => handleNavigate("/dashboard")}
              />
              <SidebarItem
                icon={<AtSignIcon />}
                label="Courses & Units"
                onClick={() => handleNavigate("/courses")}
              />

              <SidebarItem
                icon={<AtSignIcon />}
                label="Results"
                onClick={() => handleNavigate("/results")}
              />

              <SidebarItem
                icon={<CalendarIcon />}
                label="Timetable"
                onClick={() => handleNavigate("/timetable")}
              />

              <SidebarItem
                icon={<InfoIcon />}
                label="Announcements / Newsletters"
                onClick={() => handleNavigate("/announcements")}
              />

              <SidebarItem
                icon={<UnlockIcon />}
                label="Fees & Payments"
                onClick={() => handleNavigate("/fees")}
              />

              <SidebarItem
                icon={<ExternalLinkIcon />}
                label="E-Learning"
                onClick={() => handleNavigate("/elearning")}
              />
              <SidebarItem
                icon={<FaChalkboardTeacher  />}
                label="Trainers"
                onClick={() => handleNavigate("/trainers")}
              />

              <SidebarItem
                icon={<EditIcon />}
                label="Profile"
                onClick={() => handleNavigate("/profile")}
              />

              <SidebarItem
                icon={<SettingsIcon />}
                label="Settings"
                onClick={() => handleNavigate("/settings")}
              />

              <Box mt="auto">
                <SidebarItem
                  icon={<ArrowBackIcon />}
                  label="Logout"
                  danger
                  onClick={logoutHandler}
                />
              </Box>
            </Box>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  );
};

const SidebarItem = ({ icon, label, onClick, danger }) => (
  <Box
    display="flex"
    alignItems="center"
    gap={3}
    px={6}
    py={4}
    cursor="pointer"
    color={danger ? "red.500" : "gray.700"}
    _hover={{ bg: danger ? "red.50" : "gray.100" }}
    onClick={onClick}
  >
    {icon}
    <Text fontSize="md" fontWeight="medium">
      {label}
    </Text>
  </Box>
);

export default SideDrawer;
