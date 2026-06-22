import React, { useState, useEffect } from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  Button,
  Select,
  Text,
  VStack,
  useToast,
  Box,
} from "@chakra-ui/react";

export default function AssignLecturerModal({
  isOpen,
  onClose,
  onAssign,
  lecturers,
  unit,
}) {
  const [selectedLecturer, setSelectedLecturer] = useState("");
  const toast = useToast();

  useEffect(() => {
    if (!isOpen) setSelectedLecturer("");
  }, [isOpen]);

  const handleAssign = () => {
    if (!selectedLecturer) {
      return toast({
        title: "Please select a lecturer",
        status: "warning",
      });
    }

    onAssign(selectedLecturer);
    setSelectedLecturer("");
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>
          Assign Lecturer
        </ModalHeader>
        <ModalCloseButton />

        <ModalBody>
          <VStack align="stretch" spacing={4}>
            {/* Unit info */}
            <Box
              p={3}
              bg="gray.50"
              borderRadius="md"
              border="1px solid"
              borderColor="gray.200"
            >
              <Text fontWeight="bold">Unit</Text>
              <Text>
                {unit?.unitName} ({unit?.unitCode})
              </Text>
            </Box>

            {/* Lecturer select */}
            <Box>
              <Text mb={2} fontWeight="medium">
                Select Lecturer
              </Text>

              <Select
                placeholder="Choose lecturer"
                value={selectedLecturer}
                onChange={(e) => setSelectedLecturer(e.target.value)}
              >
                {lecturers.map((l) => (
                  <option key={l._id} value={l._id}>
                    {l.name}
                  </option>
                ))}
              </Select>
            </Box>
          </VStack>
        </ModalBody>

        <ModalFooter>
          <Button variant="ghost" mr={3} onClick={onClose}>
            Cancel
          </Button>

          <Button colorScheme="yellow" onClick={handleAssign}>
            Assign Lecturer
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}