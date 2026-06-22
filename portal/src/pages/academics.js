import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Input,
  Select,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Text,
  Stack,
  Checkbox,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
} from "@chakra-ui/react";
import { useSelector, useDispatch } from "react-redux";
import {
  fetchCourses,
  addCourse,
  updateCourseById,
  deleteCourse,
} from "../features/courses/courseSlice";
import {
  fetchUnits,
  addUnit,
  updateUnitById,
  deleteUnit,
} from "../features/units/unitSlice";
import { fetchLecturers } from "../features/lecturers/lecturerSlice";

function Academics() {
  const dispatch = useDispatch();
  const { list: courses, loading: courseLoading } = useSelector(
    (state) => state.courses
  );
  const { list: units, loading: unitLoading } = useSelector(
    (state) => state.units
  );
  const { list: lecturers } = useSelector((state) => state.lecturers);

  const {
    isOpen: isCourseOpen,
    onOpen: onCourseOpen,
    onClose: onCourseClose,
  } = useDisclosure();
  const {
    isOpen: isUnitOpen,
    onOpen: onUnitOpen,
    onClose: onUnitClose,
  } = useDisclosure();

  const [editCourse, setEditCourse] = useState(null);
  const [editUnit, setEditUnit] = useState(null);

  const [courseForm, setCourseForm] = useState({ courseName: "", duration: "" });
  const [unitForm, setUnitForm] = useState({
    unitName: "",
    unitCode: "",
    desc: "",
    course: "",
    levelName: "",
    year: 1,
    semester: 1,
    isPractical: false,
    lecturerIds: [],
  });

  useEffect(() => {
    dispatch(fetchCourses());
    dispatch(fetchUnits());
    dispatch(fetchLecturers());
  }, [dispatch]);

  // ---------- COURSES ----------
  const handleCourseSave = () => {
    if (editCourse) {
      dispatch(updateCourseById({ id: editCourse._id, data: courseForm }));
    } else {
      dispatch(addCourse(courseForm));
    }
    setEditCourse(null);
    setCourseForm({ courseName: "", duration: "" });
    onCourseClose();
  };

  const handleCourseEdit = (course) => {
    setEditCourse(course);
    setCourseForm({ courseName: course.courseName, duration: course.duration });
    onCourseOpen();
  };

  const handleCourseDelete = (id) => {
    if (window.confirm("Are you sure?")) dispatch(deleteCourse(id));
  };

  // ---------- UNITS ----------
  const handleUnitSave = () => {
    if (editUnit) {
      dispatch(updateUnitById({ id: editUnit._id, data: unitForm }));
    } else {
      dispatch(addUnit(unitForm));
    }
    setEditUnit(null);
    setUnitForm({
      unitName: "",
      unitCode: "",
      desc: "",
      course: "",
      levelName: "",
      year: 1,
      semester: 1,
      isPractical: false,
      lecturerIds: [],
    });
    onUnitClose();
  };

  const handleUnitEdit = (unit) => {
    setEditUnit(unit);
    setUnitForm({
      unitName: unit.unitName,
      unitCode: unit.unitCode,
      desc: unit.desc,
      course: unit.course._id,
      levelName: unit.levelName,
      year: unit.year,
      semester: unit.semester,
      isPractical: unit.isPractical,
      lecturerIds: unit.lecturer?.map((l) => l._id) || [],
    });
    onUnitOpen();
  };

  const handleUnitDelete = (id) => {
    if (window.confirm("Are you sure?")) dispatch(deleteUnit(id));
  };

  return (
    <Box p={6}>
      <Text fontSize="2xl" fontWeight="bold" mb={4}>
        Courses
      </Text>
      <Button colorScheme="green" mb={4} onClick={onCourseOpen}>
        Add Course
      </Button>

      {courseLoading ? (
        <Text>Loading courses...</Text>
      ) : (
        <Table variant="simple" mb={6}>
          <Thead>
            <Tr>
              <Th>Name</Th>
              <Th>Duration (semesters)</Th>
              <Th>Actions</Th>
            </Tr>
          </Thead>
          <Tbody>
            {courses.map((c) => (
              <Tr key={c._id}>
                <Td>{c.courseName}</Td>
                <Td>{c.duration}</Td>
                <Td>
                  <Stack direction="row" spacing={2}>
                    <Button
                      size="sm"
                      colorScheme="blue"
                      onClick={() => handleCourseEdit(c)}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      colorScheme="red"
                      onClick={() => handleCourseDelete(c._id)}
                    >
                      Delete
                    </Button>
                  </Stack>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      )}

      {/* Units Section */}
      <Text fontSize="2xl" fontWeight="bold" mb={4}>
        Units
      </Text>
      <Button colorScheme="green" mb={4} onClick={onUnitOpen}>
        Add Unit
      </Button>

      {unitLoading ? (
        <Text>Loading units...</Text>
      ) : (
        <Table variant="simple">
          <Thead>
            <Tr>
              <Th>Name</Th>
              <Th>Code</Th>
              <Th>Course</Th>
              <Th>Level</Th>
              <Th>Year</Th>
              <Th>Semester</Th>
              <Th>Lecturers</Th>
              <Th>Actions</Th>
            </Tr>
          </Thead>
          <Tbody>
            {units.map((u) => (
              <Tr key={u._id}>
                <Td>{u.unitName}</Td>
                <Td>{u.unitCode}</Td>
                <Td>{u.course.courseName}</Td>
                <Td>{u.levelName}</Td>
                <Td>{u.year}</Td>
                <Td>{u.semester}</Td>
                <Td>
                  {u.lecturer?.map((l) => l.name).join(", ") || "-"}
                </Td>
                <Td>
                  <Stack direction="row" spacing={2}>
                    <Button
                      size="sm"
                      colorScheme="blue"
                      onClick={() => handleUnitEdit(u)}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      colorScheme="red"
                      onClick={() => handleUnitDelete(u._id)}
                    >
                      Delete
                    </Button>
                  </Stack>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      )}

      {/* ---------- COURSE MODAL ---------- */}
      <Modal isOpen={isCourseOpen} onClose={() => {
        setEditCourse(null);
        setCourseForm({ courseName: "", duration: "" });
        onCourseClose();
      }}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{editCourse ? "Edit Course" : "Add Course"}</ModalHeader>
          <ModalBody>
            <Input
              mb={3}
              placeholder="Course Name"
              value={courseForm.courseName}
              onChange={(e) =>
                setCourseForm({ ...courseForm, courseName: e.target.value })
              }
            />
            <Input
              mb={3}
              placeholder="Duration (semesters)"
              type="number"
              value={courseForm.duration}
              onChange={(e) =>
                setCourseForm({ ...courseForm, duration: e.target.value })
              }
            />
          </ModalBody>
          <ModalFooter>
            <Button colorScheme="blue" mr={3} onClick={handleCourseSave}>
              Save
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setEditCourse(null);
                setCourseForm({ courseName: "", duration: "" });
                onCourseClose();
              }}
            >
              Cancel
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* ---------- UNIT MODAL ---------- */}
      <Modal isOpen={isUnitOpen} onClose={() => {
        setEditUnit(null);
        setUnitForm({
          unitName: "",
          unitCode: "",
          desc: "",
          course: "",
          levelName: "",
          year: 1,
          semester: 1,
          isPractical: false,
          lecturerIds: [],
        });
        onUnitClose();
      }}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{editUnit ? "Edit Unit" : "Add Unit"}</ModalHeader>
          <ModalBody>
            <Input
              mb={3}
              placeholder="Unit Name"
              value={unitForm.unitName}
              onChange={(e) =>
                setUnitForm({ ...unitForm, unitName: e.target.value })
              }
            />
            <Input
              mb={3}
              placeholder="Unit Code"
              value={unitForm.unitCode}
              onChange={(e) =>
                setUnitForm({ ...unitForm, unitCode: e.target.value })
              }
            />
            <Input
              mb={3}
              placeholder="Description"
              value={unitForm.desc}
              onChange={(e) => setUnitForm({ ...unitForm, desc: e.target.value })}
            />
            <Select
              mb={3}
              placeholder="Select Course"
              value={unitForm.course}
              onChange={(e) => setUnitForm({ ...unitForm, course: e.target.value })}
            >
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.courseName}
                </option>
              ))}
            </Select>
            <Select
              mb={3}
              placeholder="Select Level"
              value={unitForm.levelName}
              onChange={(e) =>
                setUnitForm({ ...unitForm, levelName: e.target.value })
              }
            >
              <option value="Foundation">Foundation</option>
              <option value="Certificate">Certificate</option>
              <option value="Diploma">Diploma</option>
            </Select>
            <Input
              mb={3}
              placeholder="Year"
              type="number"
              value={unitForm.year}
              onChange={(e) => setUnitForm({ ...unitForm, year: e.target.value })}
            />
            <Input
              mb={3}
              placeholder="Semester"
              type="number"
              value={unitForm.semester}
              onChange={(e) =>
                setUnitForm({ ...unitForm, semester: e.target.value })
              }
            />
            <Checkbox
              mb={3}
              isChecked={unitForm.isPractical}
              onChange={(e) =>
                setUnitForm({ ...unitForm, isPractical: e.target.checked })
              }
            >
              Is Practical?
            </Checkbox>
            <Select
              mb={3}
              placeholder="Assign Lecturers (multiple)"
              multiple
              value={unitForm.lecturerIds}
              onChange={(e) =>
                setUnitForm({
                  ...unitForm,
                  lecturerIds: Array.from(e.target.selectedOptions, (opt) => opt.value),
                })
              }
            >
              {lecturers.map((l) => (
                <option key={l._id} value={l._id}>
                  {l.name}
                </option>
              ))}
            </Select>
          </ModalBody>
          <ModalFooter>
            <Button colorScheme="blue" mr={3} onClick={handleUnitSave}>
              Save
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setEditUnit(null);
                setUnitForm({
                  unitName: "",
                  unitCode: "",
                  desc: "",
                  course: "",
                  levelName: "",
                  year: 1,
                  semester: 1,
                  isPractical: false,
                  lecturerIds: [],
                });
                onUnitClose();
              }}
            >
              Cancel
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
}

export default Academics;
