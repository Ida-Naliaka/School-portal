import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Heading,
  Input,
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  Spinner,
  IconButton,
  Flex,
  Text,
  Select,
  useToast,
} from "@chakra-ui/react";
import { AddIcon, DeleteIcon } from "@chakra-ui/icons";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchCourses,
  addCourse,
  updateCourseById,
  deleteCourse,
  clearCourseError,
} from "../features/courses/courseSlice";
import { useNavigate } from "react-router-dom";

function Courses() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();

  const { list: courses, loading, error } = useSelector((state) => state.courses);

  const { isOpen, onOpen, onClose } = useDisclosure();
  const [editCourse, setEditCourse] = useState(null);

  const [formData, setFormData] = useState({ courseName: "", levels: [] });
  const [levelInput, setLevelInput] = useState({ levelName: "", customLevelName: "", semesters: 1 });
  const [saving, setSaving] = useState(false);

  const LEVEL_OPTIONS = [
    "Diploma",
    "Certificate",
    "Foundation",
    "Executive Diploma",
    "Trade Course",
    "Short Course",
    "Other",
  ];

  const LEVEL_SEMESTER_MAP = {
    Diploma: 6,
    Certificate: 4,
    Foundation: 2,
    "Executive Diploma": 4,
    "Trade Course": 2,
    "Short Course": 1,
  };

  // Fetch courses
  useEffect(() => {
    dispatch(fetchCourses());
  }, [dispatch]);

  // Show toast on error
  useEffect(() => {
    if (error) {
      toast({
        title: "Action failed",
        description: error,
        status: "error",
        duration: 5000,
        isClosable: true,
        position: "top-right",
      });
      dispatch(clearCourseError());
    }
  }, [error, toast, dispatch]);

  // Add a level to the course
  const handleAddLevel = () => {
    let finalLevelName =
      levelInput.levelName === "Other"
        ? levelInput.customLevelName.trim()
        : levelInput.levelName;

    if (!finalLevelName || !levelInput.semesters) return;

    if (formData.levels.some((l) => l.levelName === finalLevelName)) {
      toast({
        title: "Duplicate level",
        description: "This level already exists",
        status: "warning",
        duration: 3000,
        isClosable: true,
        position: "top-right",
      });
      return;
    }

    setFormData({
      ...formData,
      levels: [...formData.levels, { levelName: finalLevelName, semesters: levelInput.semesters }],
    });

    setLevelInput({ levelName: "", customLevelName: "", semesters: 1 });
  };

  const handleRemoveLevel = (index) => {
    const newLevels = formData.levels.filter((_, i) => i !== index);
    setFormData({ ...formData, levels: newLevels });
  };

  const handleSave = async () => {
    if (formData.levels.length === 0) return;

    setSaving(true);

    const action = editCourse
      ? updateCourseById({ id: editCourse._id, data: formData })
      : addCourse(formData);

    const result = await dispatch(action);

    setSaving(false);

    if (!result.error) {
      toast({
        title: editCourse ? "Course updated" : "Course created",
        status: "success",
        duration: 3000,
        isClosable: true,
        position: "top-right",
      });
      onClose();
      setEditCourse(null);
      setFormData({ courseName: "", levels: [] });
    }
  };

  const handleEdit = (course) => {
    setEditCourse(course);
    setFormData({ courseName: course.courseName, levels: course.levels });
    onOpen();
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure?")) dispatch(deleteCourse(id));
  };

  return (
    <Box>
      <Heading mb={4}>Courses / Programmes</Heading>
      <Button colorScheme="green" mb={4} onClick={onOpen}>
        Add Course
      </Button>

      {loading ? (
        <Spinner />
      ) : (
        <Table variant="simple">
          <Thead>
            <Tr>
              <Th>Name</Th>
              <Th>Levels</Th>
              <Th>Actions</Th>
            </Tr>
          </Thead>
          <Tbody>
            {courses?.map((c) => (
              <Tr key={c._id}>
                <Td>{c.courseName}</Td>
                <Td>
                  {c.levels.map((l, i) => (
                    <Text key={i}>
                      {l.levelName} ({l.semesters} semesters)
                    </Text>
                  ))}
                </Td>
                <Td>
                  <Button size="sm" colorScheme="blue" mr={2} onClick={() => handleEdit(c)}>
                    Edit
                  </Button>
                  <Button size="sm" colorScheme="red" mr={2} onClick={() => handleDelete(c._id)}>
                    Delete
                  </Button>
                  <Button size="sm" colorScheme="teal" onClick={() => navigate(`/academics/units/${c._id}`)}>
                    View Units
                  </Button>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      )}

      {/* Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{editCourse ? "Edit Course" : "Add Course"}</ModalHeader>
          <ModalCloseButton isDisabled={saving} />
          <ModalBody>
            <Input
              placeholder="Course Name"
              mb={3}
              value={formData.courseName}
              onChange={(e) => setFormData({ ...formData, courseName: e.target.value })}
              isDisabled={saving}
            />

            <Flex mb={3} gap={2}>
              <Select
                placeholder="Select Level"
                value={levelInput.levelName}
                onChange={(e) => {
                  const selectedLevel = e.target.value;
                  setLevelInput({
                    ...levelInput,
                    levelName: selectedLevel,
                    semesters: LEVEL_SEMESTER_MAP[selectedLevel] ?? levelInput.semesters,
                  });
                }}
                isDisabled={saving}
              >
                {LEVEL_OPTIONS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </Select>

              {levelInput.levelName === "Other" && (
                <Input
                  placeholder="Enter custom level name"
                  value={levelInput.customLevelName}
                  onChange={(e) => setLevelInput({ ...levelInput, customLevelName: e.target.value })}
                  isDisabled={saving}
                />
              )}

              <Input
                placeholder="Semesters"
                type="number"
                min={1}
                value={levelInput.semesters}
                isDisabled={levelInput.levelName !== "Other" || saving}
                onChange={(e) => setLevelInput({ ...levelInput, semesters: Number(e.target.value) })}
              />

              <IconButton
                icon={<AddIcon />}
                colorScheme="green"
                onClick={handleAddLevel}
                isDisabled={
                  saving ||
                  !levelInput.levelName ||
                  (levelInput.levelName === "Other" && !levelInput.customLevelName)
                }
              />
            </Flex>

            <Text fontSize="sm" color="gray.500">
              Semester count is auto-filled based on level. Custom levels can be adjusted.
            </Text>

            {/* Display levels added */}
            {formData.levels.length > 0 && (
              <Box border="1px" borderColor="gray.200" p={2} borderRadius="md" mb={3}>
                {formData.levels.map((l, i) => (
                  <Flex key={i} justify="space-between" align="center" mb={1}>
                    <Text>
                      {l.levelName} ({l.semesters} semesters)
                    </Text>
                    <IconButton size="sm" icon={<DeleteIcon />} colorScheme="red" onClick={() => handleRemoveLevel(i)} isDisabled={saving} />
                  </Flex>
                ))}
              </Box>
            )}
          </ModalBody>

          <ModalFooter>
            <Button
              colorScheme="blue"
              mr={3}
              onClick={handleSave}
              isDisabled={formData.levels.length === 0 || saving}
              isLoading={saving}
            >
              Save
            </Button>
            <Button onClick={onClose} isDisabled={saving}>
              Cancel
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
}

export default Courses;