import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";

import UnitModal from "../components/unitModal";
import AssignLecturerModal from "../components/assignLecturerModal";
import * as XLSX from "xlsx";
import {
  fetchUnits,
  addUnit,
  updateUnitById,
  deleteUnit,
  assignLecturer,
  bulkUploadUnits,
} from "../features/units/unitSlice";
import { fetchUsers } from "../features/users/userSlice";
import { fetchCourses } from "../features/courses/courseSlice";

import {
  Box,
  Heading,
  Button,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Spinner,
  HStack,
  VStack,
  Text,
  useToast,
} from "@chakra-ui/react";
import { useDropzone } from "react-dropzone";

function CourseUnits() {
  const dispatch = useDispatch();
  const { courseId } = useParams();
  const toast = useToast();

  const { list: units, loading } = useSelector((state) => state.units);
  const { list: lecturers } = useSelector((state) => state.users);
  const { list: courses } = useSelector((state) => state.courses);

  const [editUnit, setEditUnit] = useState(null);
  const [unitModalOpen, setUnitModalOpen] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchUnits(courseId));
    dispatch(fetchUsers("lecturer"));
    dispatch(fetchCourses());
  }, [dispatch, courseId]);

  const handleSaveUnit = (data) => {
    const payload = { ...data, course: courseId };
    if (editUnit) {
      dispatch(updateUnitById({ id: editUnit._id, data: payload }));
      toast({
        title: "Unit updated",
        status: "success",
        duration: 2000,
        isClosable: true,
      });
    } else {
      dispatch(addUnit(payload));
      toast({
        title: "Unit added",
        status: "success",
        duration: 2000,
        isClosable: true,
      });
    }
    setUnitModalOpen(false);
    setEditUnit(null);
  };
 // ========================
  // 1. FILE PROCESSING LOGIC
  // ========================
  const handleFileUpload = async (file) => {
    if (!file) {
      toast({ title: "No file uploaded", status: "error" });
      return;
    }

    if (!file.name.match(/\.(xlsx|xls|csv)$/)) {
      toast({ title: "Invalid file type", status: "error" });
      return;
    }

    /*const reader = new FileReader();

    reader.onload = async (evt) => {
      const data = new Uint8Array(evt.target.result);
      const workbook = XLSX.read(data, { type: "array" });

      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(sheet);

      const errors = [];
      const seenCodes = new Set();

      const formatted = jsonData.map((row, index) => {
        if (!row.unitName || !row.unitCode || !row.year || !row.semester) {
          errors.push(`Row ${index + 2}: Missing required fields`);
        }

        if (seenCodes.has(row.unitCode)) {
          errors.push(`Row ${index + 2}: Duplicate unitCode`);
        }

        seenCodes.add(row.unitCode);

        return {
          ...row,
          course: courseId,
        };
      });

      if (errors.length > 0) {
        console.log(errors);

        toast({
          title: "Validation failed",
          description: `${errors.length} errors found`,
          status: "error",
        });

        return;
      }

      dispatch(bulkUploadUnits(formatted));*/
      const formData = new FormData();
  formData.append("courseId", courseId); // MUST be "file"
  formData.append("file", file); // MUST be "file"

  dispatch(bulkUploadUnits(formData));

      toast({
        title: "Units uploaded successfully",
        status: "success",
      });
    };

   // reader.readAsArrayBuffer(file);

  // ========================
  // 2. DROP HANDLER
  // ========================
  const onDrop = (acceptedFiles) => {
    console.log("Dropped files:", acceptedFiles);

    const file = acceptedFiles?.[0];

    if (!file) {
      toast({ title: "No file selected", status: "error" });
      return;
    }

    handleFileUpload(file);
  };

  // ========================
  // 3. DROPZONE HOOK
  // ========================
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [],
      "application/vnd.ms-excel": [],
      "text/csv": [],
    },
  });
      
  
  const downloadTemplate = () => {
      const headers = [
        ["unitName", "unitCode", "levelName", "year", "semester", "desc"],
        ["Drawing 1", "IDS/101", "Diploma", "1", "1", "Basics"],
      ];

      const csvContent =
        "data:text/csv;charset=utf-8," +
        headers.map((e) => e.join(",")).join("\n");

      const link = document.createElement("a");
      link.href = encodeURI(csvContent);
      link.download = "units_template.csv";
      link.click();
    };
  const handleAssignLecturer = (lecturerId) => {
    if (!lecturerId) {
      toast({
        title: "Please select a lecturer",
        status: "warning",
        duration: 2000,
        isClosable: true,
      });
      return;
    }
    dispatch(assignLecturer({ unitId: editUnit._id, lecturerId }));
    toast({
      title: "Lecturer assigned",
      status: "success",
      duration: 2000,
      isClosable: true,
    });
    setAssignModalOpen(false);
    setEditUnit(null);
  };

  const course = courses.find((c) => c._id === courseId);

  return (
    <>
      <VStack spacing={6} align="stretch">
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Heading size="lg">
            Units for {course?.courseName || "Course"}
          </Heading>
          <Button colorScheme="green" onClick={() => setUnitModalOpen(true)}>
            Add Unit
          </Button>
         <Box display="flex" flexDirection="column" justifyContent="space-between" alignItems="center">
          
          <Box
            {...getRootProps()}
            border="2px dashed gray"
            p={6}
            textAlign="center"
            cursor="pointer"
            bg={isDragActive ? "gray.100" : "transparent"}
          >
            <input {...getInputProps()} />

            <Text>
              {isDragActive
                ? "Drop the file here..."
                : "Drag & drop Excel here, or click to upload"}
            </Text>
          </Box>
          <Button onClick={downloadTemplate} colorScheme="gray">
            Download Template
          </Button>
          </Box> 
        </Box>

        {loading ? (
          <Box textAlign="center" py={10}>
            <Spinner size="xl" />
          </Box>
        ) : (
          <Box overflowX="auto">
            <Table variant="simple" size="md" colorScheme="gray">
              <Thead bg="gray.100">
                <Tr>
                  <Th>Name</Th>
                  <Th>Code</Th>
                  <Th>Year</Th>
                  <Th>Semester</Th>
                  <Th>Lecturer</Th>
                  <Th>Actions</Th>
                </Tr>
              </Thead>
              <Tbody>
                {units.map((u) => (
                  <Tr key={u._id}>
                    <Td>{u.unitName}</Td>
                    <Td>{u.unitCode}</Td>
                    <Td>{u.year}</Td>
                    <Td>{u.semester}</Td>
                    <Td>{u.lecturer?.map((lec) => (<p key={lec._id}>{lec.name}</p>))|| "-"}</Td>
                    <Td>
                      <HStack spacing={2}>
                        <Button
                          size="sm"
                          colorScheme="blue"
                          onClick={() => {
                            setEditUnit(u);
                            setUnitModalOpen(true);
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          colorScheme="red"
                          onClick={() => {
                            if (window.confirm("Are you sure?")) {
                              dispatch(deleteUnit(u._id));
                              toast({
                                title: "Unit deleted",
                                status: "info",
                                duration: 2000,
                                isClosable: true,
                              });
                            }
                          }}
                        >
                          Delete
                        </Button>
                        <Button
                          size="sm"
                          colorScheme="yellow"
                          onClick={() => {
                            setEditUnit(u);
                            setAssignModalOpen(true);
                          }}
                        >
                          Assign
                        </Button>
                      </HStack>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </Box>
        )}

        {/* Modals */}
        <UnitModal
          isOpen={unitModalOpen}
          onClose={() => {
            setUnitModalOpen(false);
            setEditUnit(null);
          }}
          onSave={handleSaveUnit}
          courses={courses}
          unit={editUnit}
        />

        <AssignLecturerModal
          isOpen={assignModalOpen}
          onClose={() => {
            setAssignModalOpen(false);
            setEditUnit(null);
          }}
          onAssign={handleAssignLecturer}
          lecturers={lecturers}
          unit={editUnit}
        />
      </VStack>
    </>
  );
}

export default CourseUnits;