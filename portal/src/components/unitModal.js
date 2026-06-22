import React, { useEffect, useState } from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  Button,
  FormControl,
  FormLabel,
  Input,
  Select,
  Textarea,
  VStack,
  HStack,
  useToast,
} from "@chakra-ui/react";
import { useParams } from "react-router-dom";

export default function UnitModal({
  isOpen,
  onClose,
  onSave,
  courses,
  unit,
}) {
  const toast = useToast();
  const { courseId } = useParams();

  const [formData, setFormData] = useState({
    unitName: "",
    unitCode: "",
    desc: "",
    course: "",
    levelName: "",
    year: "",
    semester: "",
  });
  const LEVEL_OPTIONS = [
    "Diploma",
    "Certificate",
    "Foundation",
    "Executive Diploma",
    "Trade Course",
    "Short Course",
    "Other",
  ];
  const [semesterOptions, setSemesterOptions] = useState([]);

  /**
   * Resolve selected course safely
   */
  const selectedCourse = courses.find(
  (c) => c._id === formData.course
);
   /**
   * Level object derived from levelName
   */
  const selectedcourseLevels = selectedCourse && selectedCourse.levels;
const handleLevelChange = (e) => {
  const levelName = e.target.value;

  setFormData({
    ...formData,
    levelName,
    year: "",
    semester: "",
  });

  const level = selectedcourseLevels?.find(
    (l) => l.levelName === levelName
  );

  if (level) {
    const semestersArray = Array.from(
      { length: level.semesters },
      (_, i) => i + 1
    );
    setSemesterOptions(semestersArray);
  } else {
    setSemesterOptions([]);
  }
};

   /* Initialize form state
   */
  useEffect(() => {
    if (!courses.length) return;

    if (unit) {
      // EDIT MODE
      setFormData({
        unitName: unit.unitName,
        unitCode: unit.unitCode,
        desc: unit.desc,
        course: unit.course._id,
        levelName: unit.levelName,
        year: unit.year,
        semester: unit.semester,
      });
    } else if (courseId) {
      // ADD FROM COURSE PAGE
      setFormData({
        unitName: "",
        unitCode: "",
        desc: "",
        course: courseId,
        levelName: '',
        year: "",
        semester: "",
      });
      
    } else {
      // ADD GENERIC
      setFormData({
        unitName: "",
        unitCode: "",
        desc: "",
        course: "",
        levelName: "",
        year: "",
        semester: "",
      });
    }
  }, [unit, courseId, courses]);


  /**
   * Save handler
   */
  const handleSave = () => {
    const required = [
      "unitName",
      "unitCode",
      "desc",
      "course",
      "levelName",
      "year",
      "semester",
    ];
console.log(formData);

    const missing = required.some((f) => !formData[f]);
    if (missing) {
      toast({
        title: "Please fill all required fields",
        status: "warning",
        duration: 2000,
        isClosable: true,
      });
      return;
    }

    onSave({
      ...formData,
      year: Number(formData.year),
      semester: Number(formData.semester),
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md" isCentered>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>{unit ? "Edit Unit" : "Add Unit"}</ModalHeader>
        <ModalCloseButton />

        <ModalBody>
          <VStack spacing={4} align="stretch">
            {/* Course */}
            <FormControl isRequired>
              <FormLabel>Course</FormLabel>
              <Select
                placeholder="Select Course"
                value={formData.course}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    course: e.target.value,
                    levelName: "",
                    year: "",
                    semester: "",
                  })
                }
              >
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.courseName}
                  </option>
                ))}
              </Select>
            </FormControl>

            {/* Level */}
            <FormControl isRequired isDisabled={!selectedCourse}>
              <FormLabel>Level</FormLabel>
              <Select
                placeholder="Select Level"
                value={formData.levelName}
                onChange={(e) =>
                  handleLevelChange(e)
                }
              >
                {selectedCourse? selectedcourseLevels.map((lvl) => (
                  <option key={lvl.levelName} value={lvl.levelName}>
                    {lvl.levelName}
                  </option>
                )):LEVEL_OPTIONS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                )) }
              </Select>
            </FormControl>

            {/* Year */}
            <FormControl isRequired isDisabled={!formData.levelName}>
              <FormLabel>Year</FormLabel>
              <Select
                placeholder="Select Year"
                value={formData.year}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    year: e.target.value,
                    semester: "",
                  })
                }
              >
                {selectedCourse &&
                  Array.from({ length: selectedCourse?.duration || 4 }).map(
                    (_, idx) => (
                      <option key={idx} value={idx + 1}>
                        {idx + 1}
                      </option>
                    )
                  )}
              </Select>
            </FormControl>

            {/* Semester */}
            <FormControl isRequired isDisabled={!formData.levelName}>
              <FormLabel>Semester</FormLabel>
              <Select
                placeholder="Select Semester"
                value={formData.semester}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    semester: e.target.value,
                  })
                }
              >
                {semesterOptions.map((sem) => (
                  <option key={sem} value={sem}>
                    {sem}
                  </option>
                ))}
              </Select>
            </FormControl>

            {/* Unit Name */}
            <FormControl isRequired>
              <FormLabel>Unit Name</FormLabel>
              <Input
                value={formData.unitName}
                onChange={(e) =>
                  setFormData({ ...formData, unitName: e.target.value })
                }
              />
            </FormControl>

            {/* Unit Code */}
            <FormControl isRequired>
              <FormLabel>Unit Code</FormLabel>
              <Input
                value={formData.unitCode}
                onChange={(e) =>
                  setFormData({ ...formData, unitCode: e.target.value })
                }
              />
            </FormControl>

            {/* Description */}
            <FormControl isRequired>
              <FormLabel>Description</FormLabel>
              <Textarea
                value={formData.desc}
                onChange={(e) =>
                  setFormData({ ...formData, desc: e.target.value })
                }
              />
            </FormControl>
          </VStack>
        </ModalBody>

        <ModalFooter>
          <HStack spacing={3}>
            <Button colorScheme="blue" onClick={handleSave}>
              Save
            </Button>
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
          </HStack>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}