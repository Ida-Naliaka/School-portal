import React, { useEffect, useState } from "react";
import {
  Box,
  Heading,
  Checkbox,
  VStack,
  Button,
  Spinner,
  Text,
  useToast,
  Progress,
} from "@chakra-ui/react";
import { useDispatch, useSelector } from "react-redux";

import {
  fetchUnits,
  fetchMyRegistrations,
  registerUnits,
  fetchFailedUnits,
} from "../features/units/unitSlice";

function StudentUnits() {
  const dispatch = useDispatch();
  const toast = useToast();

  const { list: units, registrations = [], failedUnits = [], loading } =
  useSelector((state) => state.units);

  const { user } = useSelector((state) => state.auth);
  const canRegister = user?.feesPaid;

  const courseId = user?.course;
  const currentYear = Number(user?.currentYear);
  const currentSemester = Number(user?.currentSemester);

  const [selectedUnits, setSelectedUnits] = useState([]);

  // ----------------------------
  // Helpers
  // ----------------------------
  const getAcademicYear = () => {
    const year = new Date().getFullYear();
    return `${year}/${year + 1}`;
  };

  const isPastUnit = (unit) =>
    Number(unit.year) < currentYear ||
    (Number(unit.year) === currentYear && Number(unit.semester) < currentSemester);

  const isCurrentUnit = (unit) =>
    Number(unit.year) === currentYear &&
    Number(unit.semester) === currentSemester;

    const isFutureUnit = (unit) =>
  Number(unit.year) > currentYear ||
  (Number(unit.year) === currentYear &&
    Number(unit.semester) > currentSemester);

  const isRegistered = (id) =>
    registrations?.some((r) => r.unit?._id === id);

   const isFailed = (unitId) =>
  failedUnits.some((f) => f.unit?._id === unitId);


  // ----------------------------
  // Load data
  // ----------------------------
  useEffect(() => {
    if (!courseId) return;

    dispatch(fetchUnits(courseId));
    dispatch(
      fetchMyRegistrations({
        semester: currentSemester,
        academicYear: getAcademicYear(),
      })
    );
    dispatch(fetchFailedUnits());
  }, [dispatch, courseId, currentSemester]);

  // ----------------------------
  // Selection logic
  // ----------------------------
  const handleSelect = (unitId, checked) => {
    if (checked) {
      setSelectedUnits((prev) => [...prev, unitId]);
    } else {
      setSelectedUnits((prev) => prev.filter((id) => id !== unitId));
    }
  };

  // ----------------------------
  // Submit
  // ----------------------------
  const handleSubmit = async () => {
    const result = await dispatch(
      registerUnits({
        unitIds: selectedUnits,
        semester: currentSemester,
        academicYear: getAcademicYear(),
      })
    );
    if (!user?.feesPaid) {
  return toast({
    title: "Fees not cleared",
    description: "Please clear fees before registering units",
    status: "warning",
  });
}

    if (!result.error) {
      toast({
        title: "Units registered successfully",
        status: "success",
        duration: 3000,
        isClosable: true,
      });

      setSelectedUnits([]);
      dispatch(fetchMyRegistrations({
        semester: currentSemester,
        academicYear: getAcademicYear(),
      }));
    }
  };

  // ----------------------------
  // UI
  // ----------------------------
  return (
    <Box maxW="800px" mx="auto" p={4}>
      <Heading mb={2}>My Units</Heading>
      <Box mb={4}>
  <Text fontWeight="bold">Progress</Text>

  <Progress
    value={
      units.length
        ? (registrations.length / units.length) * 100
        : 0
    }
    colorScheme="green"
  />

  <Text fontSize="sm">
    {registrations.length} / {units.length} units completed
  </Text>
</Box>

      <Text mb={4} color="gray.600">
        Year {currentYear} • Semester {currentSemester}
      </Text>

      {loading ? (
        <Spinner />
      ) : (
        <VStack align="stretch" spacing={3}>
          {units.map((unit) => {
            const past = isPastUnit(unit);
            const current = isCurrentUnit(unit);
            const registered = isRegistered(unit._id);

            return (
              <Checkbox
                key={unit._id}
                isChecked={
                  isPastUnit(unit) ||
                  isRegistered(unit._id) ||
                  selectedUnits.includes(unit._id)
                }
                isDisabled={
                  (isPastUnit(unit) && !isFailed(unit._id)) ||
                  isFutureUnit(unit)
                }
                onChange={(e) =>
                  handleSelect(unit._id, e.target.checked)
                }
              >
                {unit.unitName} ({unit.unitCode})
                {isFailed(unit._id) && " - Retake"}
              </Checkbox>
            );
          })}
        </VStack>
      )}

      <Button
        mt={6}
        colorScheme="blue"
        onClick={handleSubmit}
        isDisabled={!canRegister || selectedUnits.length === 0}
      >
        Register Units
      </Button>
    </Box>
  );
}

export default StudentUnits;