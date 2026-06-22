import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Input,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Select,
  VStack,
  Heading,
  useToast,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  HStack,
} from "@chakra-ui/react";
import { useSelector } from "react-redux";
import api from "../api/api";

const ResultsPage = () => {
  const { user } = useSelector((state) => state.auth);
  const toast = useToast();

  const [results, setResults] = useState([]);
  const [gradesForm, setGradesForm] = useState([]);
  const [file, setFile] = useState(null);

  const [studentQuery, setStudentQuery] = useState("");
  const [unitQuery, setUnitQuery] = useState("");
  const [units, setUnits] = useState([]);

  // Fetch all units for filter
  useEffect(() => {
  const fetchUnits = async () => {
    try {
      const { data } = await api.get("/units", { headers: { Authorization: `Bearer ${user?.token}` } });
      setUnits(data);
    } catch (err) {
      toast({ title: "Failed to fetch units", status: "error" });
    }
  };
  fetchUnits();
  fetchResults();
}, []);

  // Fetch results with optional filters
 const fetchResults = async (filters = {}) => {
  try {
    const params = {};
    if (filters.studentQuery) params.studentId = filters.studentQuery;
    if (filters.unitQuery) params.unitId = filters.unitQuery;

    const { data } = await api.get(user.role === "student" ? "/results/student" : "/results/all", { params, headers: { Authorization: `Bearer ${user?.token}` } });
    setResults(data);
    if (user.role === "lecturer") setGradesForm(data);
  } catch (err) {
    toast({ title: "Error fetching results", status: "error" });
  }
};

  // Handle CAT/exam input
  const handleGradeChange = (index, value, catIndex = null) => {
    const updated = [...gradesForm];
    if (catIndex !== null) {
      updated[index].cats[catIndex].score = Number(value);
    } else {
      updated[index].exam.score = Number(value);
    }
    setGradesForm(updated);
  };

  const submitGrades = async () => {
    try {
      for (let item of gradesForm) {
        await api.post("/results/lecturer", {
          studentId: item.student._id,
          courseId: item.course._id,
          unitId: item.unit._id,
          semester: item.semester,
          academicYear: item.academicYear,

          marks: {
            cats: item.cats,
            exam: {
              score: item.exam.score,
              maxScore: item.unit.isPractical ? 30 : 70,
            },
          },
        },
          {
            headers: { Authorization: `Bearer ${user?.token}` },
          }
        );
      }
      toast({
        title: "Grades submitted successfully",
        status: "success",
        duration: 2500,
        isClosable: true,
      });
      fetchResults();
    } catch (err) {
      toast({
        title: "Error submitting grades",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  // Generate transcript
  const generateTranscript = async (studentId) => {
    try {
      const response = await api.post(
        "/transcripts/generate-pdf",
        { studentId },
        {
          responseType: "blob",
          headers: { Authorization: `Bearer ${user?.token}` },
        }
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `transcript-${studentId || user._id}.pdf`
      );
      document.body.appendChild(link);
      link.click();
    } catch (err) {
      toast({
        title: "Failed to generate transcript",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  // Admin Excel upload
  const handleFileChange = (e) => setFile(e.target.files[0]);

  const uploadExcel = async () => {
    if (!file) return toast({ title: "No file selected", status: "warning" });

    const formData = new FormData();
    formData.append("file", file);

    try {
      await api.post("/transcripts/upload-excel", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${user?.token}`,
        },
      });
      toast({
        title: "Excel uploaded successfully",
        status: "success",
        duration: 2500,
        isClosable: true,
      });
      fetchResults();
    } catch (err) {
      toast({
        title: "Failed to upload Excel",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  return (
    <Box p={5}>
      <Heading mb={5}>Results & Transcript</Heading>
      <HStack mb={4}>
  {(user.role === "admin" || user.role === "lecturer") && (
    <>
      <Input placeholder="Student Reg No" value={studentQuery} onChange={(e) => setStudentQuery(e.target.value)} />
      <Select placeholder="Select Unit" value={unitQuery} onChange={(e) => setUnitQuery(e.target.value)}>
        {units?.map((u) => <option key={u._id} value={u._id}>{u.unitName} ({u.unitCode})</option>)}
      </Select>
      <Button onClick={() => fetchResults({ studentQuery, unitQuery })} colorScheme="brand">Search</Button>
    </>
  )}
</HStack>

      <Tabs variant="enclosed">
        <TabList>
          {user.role === "student" && <Tab>My Results</Tab>}
          {(user.role === "lecturer" || user.role === "admin") && (
            <Tab>Input / Edit Grades</Tab>
          )}
          {user.role === "admin" && <Tab>Upload Excel</Tab>}
        </TabList>

        <TabPanels>
          {/* STUDENT RESULTS */}
          {user.role === "student" && (
            <TabPanel>
              <Table variant="simple">
                <Thead>
                  <Tr>
                    <Th>Course</Th>
                    <Th>Unit</Th>
                    <Th>Semester</Th>
                    <Th>CATs</Th>
                    <Th>Exam</Th>
                    <Th>Total</Th>
                    <Th>Grade</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {results.map((r) => (
                    <Tr key={r._id}>
                      <Td>{r.course.name}</Td>
                      <Td>{r.unit.unitName}</Td>
                      <Td>{r.semester}</Td>
                      <Td>
                        {r.cats.map((c, idx) => (
                          <span key={idx}>
                            {c.name}: {c.score}{" "}
                          </span>
                        ))}
                      </Td>
                      <Td>{r.exam.score}</Td>
                      <Td>{r.total}</Td>
                      <Td>{r.grade}</Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
              <Button
                mt={4}
                colorScheme="brand"
                onClick={() => generateTranscript(user._id)}
              >
                Generate Transcript PDF
              </Button>
            </TabPanel>
          )}

          {/* LECTURER / ADMIN GRADE INPUT */}
          {(user.role === "lecturer" || user.role === "admin") && (
            <TabPanel>
              <HStack mb={4}>
                <Input
                  placeholder="Search by student regNo or name"
                  value={studentQuery}
                  onChange={(e) => setStudentQuery(e.target.value)}
                />
                <Select
                  placeholder="Filter by unit"
                  value={unitQuery}
                  onChange={(e) => setUnitQuery(e.target.value)}
                >
                  {units?.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.unitName} ({u.unitCode})
                    </option>
                  ))}
                </Select>
                <Button
                  colorScheme="brand"
                  onClick={() =>
                    fetchResults({ studentQuery, unitQuery })
                  }
                >
                  Search
                </Button>
              </HStack>

              <Table variant="simple">
                <Thead>
                  <Tr>
                    <Th>Student</Th>
                    <Th>Course</Th>
                    <Th>Unit</Th>
                    <Th>Semester</Th>
                    <Th>CATs</Th>
                    <Th>Exam</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {gradesForm.map((r, idx) => (
                    <Tr key={r._id}>
                      <Td>{r.student.name}</Td>
                      <Td>{r.course.name}</Td>
                      <Td>{r.unit.unitName}</Td>
                      <Td>{r.semester}</Td>
                      <Td>
                        {r.unit.isPractical
                          ? r.cats.map((c, cIdx) => (
                              <Input
                                key={cIdx}
                                value={c.score || ""}
                                type="number"
                                placeholder={c.name}
                                onChange={(e) =>
                                  handleGradeChange(idx, e.target.value, cIdx)
                                }
                              />
                            ))
                          : r.cats.map((c, cIdx) => (
                              <Input
                                key={cIdx}
                                value={c.score || ""}
                                type="number"
                                placeholder={`CAT ${cIdx + 1}`}
                                max={15}
                                onChange={(e) =>
                                  handleGradeChange(idx, e.target.value, cIdx)
                                }
                              />
                            ))}
                      </Td>
                      <Td>
                        <Input
                          value={r.exam.score || ""}
                          type="number"
                          max={r.unit.isPractical ? 30 : 70}
                          onChange={(e) => handleGradeChange(idx, e.target.value)}
                        />
                      </Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
              <Button mt={4} colorScheme="brand" onClick={submitGrades}>
                Submit Grades
              </Button>
            </TabPanel>
          )}

          {/* ADMIN EXCEL UPLOAD */}
          {user.role === "admin" && (
            <TabPanel>
              <VStack spacing={4} align="start">
                <Input type="file" accept=".xlsx, .xls" onChange={handleFileChange} />
                <Button colorScheme="brand" onClick={uploadExcel}>
                  Upload Excel and Populate Results
                </Button>
              </VStack>
            </TabPanel>
          )}
        </TabPanels>
      </Tabs>
    </Box>
  );
};

export default ResultsPage;
