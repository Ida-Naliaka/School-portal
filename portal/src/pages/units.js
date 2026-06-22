import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchUnits,
  addUnit,
  updateUnitById,
  deleteUnit,
  assignLecturer,
} from "../features/units/unitSlice";
import { fetchUsers } from "../features/users/userSlice";
import { fetchCourses } from "../features/courses/courseSlice";
import Layout from "../components/layout";
import UnitModal from "../components/unitModal";
import AssignLecturerModal from "../components/assignLecturerModal";

function Units() {
  const dispatch = useDispatch();
  const { list: units, loading } = useSelector((state) => state.units);
  const { list: lecturers } = useSelector((state) => state.users);
  const { list: courses } = useSelector((state) => state.courses);

  const [editUnit, setEditUnit] = useState(null);
  const [unitModalOpen, setUnitModalOpen] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchUnits());
    dispatch(fetchUsers("lecturer"));
    dispatch(fetchCourses());
  }, [dispatch]);

  const handleSaveUnit = (data) => {
    if (editUnit) {
      dispatch(updateUnitById({ id: editUnit._id, data }));
    } else {
      dispatch(addUnit(data));
    }
    setUnitModalOpen(false);
    setEditUnit(null);
  };

  const handleAssignLecturer = (lecturerId) => {
    if (!lecturerId) return alert("Select a lecturer");
    dispatch(assignLecturer({ unitId: editUnit._id, lecturerId }));
    setAssignModalOpen(false);
    setEditUnit(null);
  };

  return (
    <>
      <h2 className="text-2xl font-bold mb-4">Units</h2>
      <button
        onClick={() => setUnitModalOpen(true)}
        className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600 mb-4"
      >
        Add Unit
      </button>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <table className="min-w-full border">
          <thead className="bg-gray-200">
            <tr>
              <th className="border p-2">Name</th>
              <th className="border p-2">Code</th>
              <th className="border p-2">Course</th>
              <th className="border p-2">Year</th>
              <th className="border p-2">Semester</th>
              <th className="border p-2">Lecturer</th>
              <th className="border p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {units.map((u) => (
              <tr key={u._id}>
                <td className="border p-2">{u.unitName}</td>
                <td className="border p-2">{u.unitCode}</td>
                <td className="border p-2">{u.course?.courseName || "-"}</td>
                <td className="border p-2">{u.year}</td>
                <td className="border p-2">{u.semester}</td>
                <td className="border p-2">{u.lecturer?.name || "-"}</td>
                <td className="border p-2 flex space-x-2">
                  <button
                    onClick={() => { setEditUnit(u); setUnitModalOpen(true); }}
                    className="bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => { if (window.confirm("Are you sure?")) dispatch(deleteUnit(u._id)); }}
                    className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600"
                  >
                    Delete
                  </button>
                  <button
                    onClick={() => { setEditUnit(u); setAssignModalOpen(true); }}
                    className="bg-yellow-500 text-white px-2 py-1 rounded hover:bg-yellow-600"
                  >
                    Assign Lecturer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <UnitModal
        isOpen={unitModalOpen}
        onClose={() => { setUnitModalOpen(false); setEditUnit(null); }}
        onSave={handleSaveUnit}
        courses={courses}
        unit={editUnit}
      />

      <AssignLecturerModal
        isOpen={assignModalOpen}
        onClose={() => { setAssignModalOpen(false); setEditUnit(null); }}
        onAssign={handleAssignLecturer}
        lecturers={lecturers}
        unit={editUnit}
      />
    </>
  );
}

export default Units;