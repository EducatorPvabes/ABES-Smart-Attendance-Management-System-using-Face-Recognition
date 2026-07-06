import React, { useRef, useState, useEffect, useCallback } from "react";
import Webcam from "react-webcam";
import {
  Box,
  Paper,
  Typography,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  LinearProgress,
  Alert,
  Grid,
  Chip,
} from "@mui/material";
import CameraAltRoundedIcon from "@mui/icons-material/CameraAltRounded";
import ModelTrainingRoundedIcon from "@mui/icons-material/ModelTrainingRounded";
import { useLocation } from "react-router-dom";
import { toast } from "react-toastify";

import MainLayout from "../components/layout/MainLayout.jsx";
import { getStudents, captureFace, trainModel } from "../services/api.js";

const TARGET_IMAGES = 50;
const CAPTURE_INTERVAL_MS = 250;

export default function RegisterFace() {
  const location = useLocation();
  const webcamRef = useRef(null);
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(location.state?.studentId || "");
  const [capturing, setCapturing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [training, setTraining] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    getStudents({ limit: 200 })
      .then((res) => setStudents(res.data.students))
      .catch(() => toast.error("Failed to load students"));
  }, []);

  const captureLoop = useCallback(async () => {
    if (!selectedStudent) {
      toast.warning("Please select a student first");
      return;
    }
    setCapturing(true);
    setProgress(0);
    setStatus("Starting capture...");

    for (let i = 1; i <= TARGET_IMAGES; i++) {
      const imageSrc = webcamRef.current?.getScreenshot();
      if (!imageSrc) continue;

      try {
        const res = await captureFace(selectedStudent, imageSrc, i);
        setProgress(res.data.savedCount);
        setStatus(`Captured ${res.data.savedCount} / ${TARGET_IMAGES} images`);
        if (res.data.complete) {
          toast.success("All images captured! Now click 'Train Model'.");
          break;
        }
      } catch (err) {
        // No face detected in this frame — just skip and continue
      }
      // eslint-disable-next-line no-await-in-loop
      await new Promise((resolve) => setTimeout(resolve, CAPTURE_INTERVAL_MS));
    }

    setCapturing(false);
  }, [selectedStudent]);

  const handleTrain = async () => {
    setTraining(true);
    try {
      const res = await trainModel();
      toast.success(`Model trained on ${res.data.trainedOn} images from ${res.data.students} student(s)`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Training failed");
    } finally {
      setTraining(false);
    }
  };

  return (
    <MainLayout title="Face Registration">
      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" mb={2}>
              Live Camera
            </Typography>
            <Box
              sx={{
                borderRadius: 3,
                overflow: "hidden",
                bgcolor: "#0F172A",
                display: "flex",
                justifyContent: "center",
              }}
            >
              <Webcam
                ref={webcamRef}
                audio={false}
                screenshotFormat="image/jpeg"
                mirrored
                width={480}
                videoConstraints={{ width: 480, height: 360, facingMode: "user" }}
              />
            </Box>

            {capturing && (
              <Box mt={2}>
                <LinearProgress variant="determinate" value={(progress / TARGET_IMAGES) * 100} sx={{ height: 8, borderRadius: 4 }} />
                <Typography variant="body2" color="text.secondary" mt={1}>
                  {status}
                </Typography>
              </Box>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" mb={2}>
              Registration Steps
            </Typography>

            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Select Student</InputLabel>
              <Select
                value={selectedStudent}
                label="Select Student"
                onChange={(e) => setSelectedStudent(e.target.value)}
              >
                {students.map((s) => (
                  <MenuItem key={s.id} value={s.id}>
                    {s.name} ({s.rollNo}) {s.faceRegistered ? "✓" : ""}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Alert severity="info" sx={{ mb: 2 }}>
              Look directly at the camera and slowly move your head slightly left/right for varied angles while
              capturing.
            </Alert>

            <Button
              fullWidth
              variant="contained"
              size="large"
              startIcon={<CameraAltRoundedIcon />}
              disabled={capturing || !selectedStudent}
              onClick={captureLoop}
              sx={{ mb: 2 }}
            >
              {capturing ? "Capturing..." : `Capture ${TARGET_IMAGES} Images`}
            </Button>

            <Button
              fullWidth
              variant="outlined"
              size="large"
              startIcon={<ModelTrainingRoundedIcon />}
              disabled={training}
              onClick={handleTrain}
            >
              {training ? "Training Model..." : "Train AI Model"}
            </Button>

            <Box mt={3}>
              <Typography variant="subtitle2" mb={1}>
                Workflow
              </Typography>
              {["Open Webcam", "Capture Images", "Save Images", "Generate Face Encoding"].map((step, i) => (
                <Chip key={step} label={`${i + 1}. ${step}`} size="small" sx={{ mr: 1, mb: 1 }} />
              ))}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </MainLayout>
  );
}
