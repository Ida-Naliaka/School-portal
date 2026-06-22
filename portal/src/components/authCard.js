import { Box } from "@chakra-ui/react";
import { SlideFade } from "@chakra-ui/react";

const AuthCard = ({ children }) => {
  return (
    <SlideFade in offsetY="20px">
      <Box
        bg="white"
        w="100%"
        maxW="420px"
        p={8}
        borderRadius="lg"
        boxShadow="lg"
      >
        {children}
      </Box>
    </SlideFade>
  );
};

export default AuthCard;
