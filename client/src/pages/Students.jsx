import React, { useEffect, useState, useCallback } from "react";
import { Box, Paper, TextField, Button, InputAdornment, Chip, IconButton, Tooltip } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteRoundedIcon from "@mui/icons-material/DeleteRounded";
import CameraAltRoundedIcon from "@mui/icons-material/CameraAltRounded";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

import MainLayout from "../components/layout/MainLayout.jsx";
import StudentFormDialog from "../components/students/StudentFormDialog.jsx";
import { getStudents, createStudent, updateStudent, deleteStudent } from "../services/api.js";

export default function Students() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);

  const loadStudents = useCallback(async (searchTerm = "") => {
    setLoading(true);
    try {
      const res = await getStudents({ search: searchTerm, limit: 100 });
      setRows(res.data.students);
    } catch (err) {
      toast.error("Failed to load students");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  useEffect(() => {
    const t = setTimeout(() => loadStudents(search), 400);
    return () => clearTimeout(t);
  }, [search, loadStudents]);

  const handleAdd = () => {
    setEditingStudent(null);
    setDialogOpen(true);
  };

  const handleEdit = (student) => {
    setEditingStudent(student);
    setDialogOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this student? This cannot be undone.")) return;
    try {
      await deleteStudent(id);
      toast.success("Student deleted");
      loadStudents(search);
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  const handleSubmit = async (form) => {
    try {
      if (editingStudent) {
        await updateStudent(editingStudent.id, form);
        toast.success("Student updated");
      } else {
        await createStudent(form);
        toast.success("Student added");
      }
      setDialogOpen(false);
      loadStudents(search);
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    }
  };

  const columns = [
    { field: "rollNo", headerName: "Roll No", width: 130 },
    { field: "name", headerName: "Name", flex: 1, minWidth: 160 },
    { field: "branch", headerName: "Branch", width: 110 },
    { field: "semester", headerName: "Semester", width: 100 },
    { field: "email", headerName: "Email", flex: 1, minWidth: 180 },
    {
      field: "faceRegistered",
      headerName: "Face Registered",
      width: 150,
      renderCell: (params) => (
        <Chip
          label={params.value ? "Registered" : "Pending"}
          color={params.value ? "success" : "warning"}
          size="small"
        />
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 160,
      sortable: false,
      renderCell: (params) => (
        <Box>
          <Tooltip title="Register Face">
            <IconButton size="small" onClick={() => navigate("/register-face", { state: { studentId: params.row.id } })}>
              <CameraAltRoundedIcon fontSize="small" color="primary" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Edit">
            <IconButton size="small" onClick={() => handleEdit(params.row)}>
              <EditRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton size="small" onClick={() => handleDelete(params.row.id)}>
              <DeleteRoundedIcon fontSize="small" color="error" />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  return (
    <MainLayout title="Student Management">
      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3, flexWrap: "wrap", gap: 2 }}>
          <TextField
            placeholder="Search by name, roll no, or branch..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ minWidth: 300 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon fontSize="small" color="action" />
                </InputAdornment>
              ),
            }}
          />
          <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={handleAdd}>
            Add Student
          </Button>
        </Box>

        <Box sx={{ height: 560, width: "100%" }}>
          <DataGrid
            rows={rows}
            columns={columns}
            loading={loading}
            pageSizeOptions={[10, 25, 50]}
            initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
            disableRowSelectionOnClick
          />
        </Box>
      </Paper>

      <StudentFormDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSubmit={handleSubmit}
        initialData={editingStudent}
      />
    </MainLayout>
  );
}
