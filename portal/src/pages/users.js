import UserModal from "../components/userModal";
import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchUsers, deleteUser } from "../features/users/userSlice";

import {
  Box,
  Heading,
  Select,
  Button,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Spinner,
  Text,
  HStack,
  VStack,
} from "@chakra-ui/react";

const Users = () => {
  const [role, setRole] = useState("student");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const { list, loading, error } = useSelector((state) => state.users);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchUsers(role));
  }, [role, dispatch]);

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      dispatch(deleteUser({ id, role }));
    }
  };

  const handleEdit = (user) => {
    setSelectedUser(user);
    setModalOpen(true);
  };

  const handleAdd = () => {
    setSelectedUser(null);
    setModalOpen(true);
  };

  return (
    <VStack spacing={6} align="stretch">
      {/* HEADER */}
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Heading size="lg">
          {role.charAt(0).toUpperCase() + role.slice(1)} Management
        </Heading>

        <HStack>
          <Select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            width="180px"
          >
            <option value="student">Students</option>
            <option value="lecturer">Lecturers</option>
            <option value="admin">Admins</option>
          </Select>

          <Button colorScheme="green" onClick={handleAdd}>
            Add {role}
          </Button>
        </HStack>
      </Box>

      {/* CONTENT */}
      <Box bg="white" p={4} borderRadius="lg" shadow="sm">
        {loading ? (
          <Box textAlign="center" py={10}>
            <Spinner size="lg" />
          </Box>
        ) : error ? (
          <Text color="red.500">{error}</Text>
        ) : list.length === 0 ? (
          <Text textAlign="center" color="gray.500">
            No {role}s found
          </Text>
        ) : (
          <Table variant="simple" size="md">
            <Thead bg="gray.100">
              <Tr>
                <Th>Name</Th>
                <Th>Email</Th>
                <Th>Role</Th>
                <Th textAlign="right">Actions</Th>
              </Tr>
            </Thead>

            <Tbody>
              {list.map((user) => (
                <Tr key={user._id} _hover={{ bg: "gray.50" }}>
                  <Td fontWeight="medium">{user.name}</Td>
                  <Td>{user.email}</Td>
                  <Td textTransform="capitalize">{user.role}</Td>

                  <Td>
                    <HStack justify="flex-end">
                      <Button
                        size="sm"
                        colorScheme="blue"
                        onClick={() => handleEdit(user)}
                      >
                        Edit
                      </Button>

                      <Button
                        size="sm"
                        colorScheme="red"
                        onClick={() => handleDelete(user._id)}
                      >
                        Delete
                      </Button>
                    </HStack>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        )}
      </Box>

      {/* MODAL */}
      <UserModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        role={role}
        user={selectedUser}
      />
    </VStack>
  );
};

export default Users;