import { ViewIcon } from "@chakra-ui/icons";
import {
  Button,
  IconButton,
  Image,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
  VStack,
  useDisclosure,
} from "@chakra-ui/react";
import React from "react";

const ProfileModal = ({ user, children }) => {
  const { isOpen, onOpen, onClose } = useDisclosure();

  return (
    <>
      {children ? (
        <span onClick={onOpen}>{children}</span>
      ) : (
        <IconButton
          display={{ base: "flex" }}
          icon={<ViewIcon />}
          onClick={onOpen}
          aria-label="View Profile"
        />
      )}

      <Modal size="md" onClose={onClose} isOpen={isOpen} isCentered>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader
            fontSize="2xl"
            fontWeight="bold"
            display="flex"
            justifyContent="center"
          >
            {user.name}
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4} align="center">
              {user.pic && (
                <Image
                  borderRadius="full"
                  boxSize="120px"
                  src={user.pic}
                  alt={user.name}
                />
              )}
              <Text fontSize="md">
                <strong>Email:</strong> {user.email}
              </Text>
              {user.role && (
                <Text fontSize="md">
                  <strong>Role:</strong> {user.role}
                </Text>
              )}
              {user.phone && (
                <Text fontSize="md">
                  <strong>Phone:</strong> {user.phone}
                </Text>
              )}
              {user.regNo && (
                <Text fontSize="md">
                  <strong>Reg No:</strong> {user.regNo}
                </Text>
              )}
              {user.course && (
                <Text fontSize="md">
                  <strong>Course:</strong> {user.course}
                </Text>
              )}
              {user.currentYear && (
                <Text fontSize="md">
                  <strong>Year:</strong> {user.currentYear}
                </Text>
              )}
            </VStack>
          </ModalBody>

          <ModalFooter>
            <Button colorScheme="blue" onClick={onClose}>
              Close
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
};

export default ProfileModal;
