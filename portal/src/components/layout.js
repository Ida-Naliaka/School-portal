import { Outlet } from "react-router-dom";
import { Box } from "@chakra-ui/react";
import SideDrawer from "./sidedrawer";

const Layout = () => {
  return (
    <Box minH="100vh" bg="gray.50">
      {/* SideDrawer includes the top bar and drawer itself */}
      <SideDrawer />

      {/* Main page content */}
      <Box as="main" mt="60px" p={4}>
        <Outlet />
      </Box>
    </Box>
  );
};

export default Layout;
