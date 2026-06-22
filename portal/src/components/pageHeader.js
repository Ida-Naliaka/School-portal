import React from "react";
import { Box, HStack } from "@chakra-ui/react";
import BackButton from "./backButton";

const PageHeader = ({showBack = true, actions,}) => {
  return (
    <Box
      mb={2}
      display="flex"
      alignItems="center"
      justifyContent="space-between"
    >
      {/* LEFT SIDE */}
      <HStack spacing={4}>
        {showBack && <BackButton />}
      </HStack>

      {/* RIGHT SIDE ACTIONS */}
      <HStack spacing={3}>
        {actions}
      </HStack>
    </Box>
  );
}

export default PageHeader