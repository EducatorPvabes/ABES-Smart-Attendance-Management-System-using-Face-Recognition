import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Grid,
} from "@mui/material";

const emptyForm = { name: "", rollNo: "", branch: "", semester: "", email: "" };

export default function StudentFormDialog({ open, onClose, onSubmit, initialData }) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    setForm(initialData || emptyForm);
  }, [initialData, open]);

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = () => {
    onSubmit(form);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{initialData ? "Edit Student" : "Add Student"}</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} mt={0.5}>
          <Grid item xs={12} sm={6}>
            <TextField label="Full Name" fullWidth value={form.name} onChange={handleChange("name")} required />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField label="Roll Number" fullWidth value={form.rollNo} onChange={handleChange("rollNo")} required />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField label="Branch" fullWidth value={form.branch} onChange={handleChange("branch")} required placeholder="e.g. CSE" />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField label="Semester" fullWidth value={form.semester} onChange={handleChange("semester")} required placeholder="e.g. 5" />
          </Grid>
          <Grid item xs={12}>
            <TextField label="Email" type="email" fullWidth value={form.email} onChange={handleChange("email")} />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button onClick={handleSubmit} variant="contained">
          {initialData ? "Save Changes" : "Add Student"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
