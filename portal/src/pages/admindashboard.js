import { Box, Flex, Heading, Text, SimpleGrid } from "@chakra-ui/react";
import React from 'react'
import { useSelector } from "react-redux";

const Admindashboard = () => {
  const { user } = useSelector((state) => state.auth);

  return (
    <>
      <Flex minH="100vh" bg="gray.100">
        <Box flex="1" p={8}>
          <Heading size="lg" mb={2}>
            Welcome, {user?.name}
          </Heading>
          {/*}
          <Text color="gray.600" mb={6}>
            Here’s a snapshot of your academic activity.
          </Text>

          
          <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6} mb={10}>
            <Box bg="white" p={6} borderRadius="md" shadow="sm">
              <Heading size="sm" mb={2}>
                Current Course
              </Heading>
              <Text color="gray.500">{user.course? user.course.name:'Interior Design'}</Text>
            </Box>

            <Box bg="white" p={6} borderRadius="md" shadow="sm">
              <Heading size="sm" mb={2}>
                Year
              </Heading>
              <Text color="gray.500">{user? user.currentYear:'Year 2'}</Text>
            </Box>

            <Box bg="white" p={6} borderRadius="md" shadow="sm">
              <Heading size="sm" mb={2}>
                Fee Balance
              </Heading>
              <Text color="red.500" fontWeight="bold">
                KES 45,000
              </Text>
            </Box>
          </SimpleGrid>*/}

          {/* Announcements */}
          <Box bg="white" p={6} borderRadius="md" shadow="sm">
            <Heading size="md" mb={4}>
              Announcements
            </Heading>
            <Text color="gray.500">
              No announcements at the moment.
            </Text>
          </Box>
        </Box>
      </Flex>
    </>
  );
}

export default Admindashboard