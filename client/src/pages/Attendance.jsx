import React, { useRef, useState, useEffect, useCallback } from "react";
import Webcam from "react-webcam";
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  Alert,
} from "@mui/material";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import StopRoundedIcon from "@mui/icons-material/StopRounded";
import { toast } from "react-toastify";

import MainLayout from "../components/layout/MainLayout.jsx";
import { recognizeFace, getAttendance } from "../services/api.js";

const RECOGNITION_INTERVAL_MS = 2000;

export default function Attendance() {
  const webcamRef = useRef(null);
  const intervalRef = useRef(null);
  const [running, setRunning] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [todayList, setTodayList] = useState([]);

  const loadToday = useCallback(async () => {
    const today = new Date().toISOString().slice(0, 10);
    try {
      const res = await getAttendance({ date: today });
      setTodayList(res.data.attendance);
    } catch (err) {
      // silent
    }
  }, []);

  useEffect(() => {
    loadToday();
  }, [loadToday]);

  const runRecognition = useCallback(async () => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (!imageSrc) return;

    try {
      const res = await recognizeFace(imageSrc);
      if (res.data.success) {
        setLastResult({ type: res.data.duplicate ? "info" : "success", message: res.data.message });
        if (!res.data.duplicate) {
          toast.success(res.data.message);
          loadToday();
        }
      } else {
        setLastResult({ type: "warning", message: res.data.message });
      }
    } catch (err) {
      setLastResult({ type: "error", message: err.response?.data?.message || "Recognition error" });
    }
  }, [loadToday]);

  const start = () => {
    setRunning(true);
    intervalRef.current = setInterval(runRecognition, RECOGNITION_INTERVAL_MS);
  };

  const stop = () => {
    setRunning(false);
    clearInterval(intervalRef.current);
  };

  useEffect(() => () => clearInterval(intervalRef.current), []);

  return (
    <MainLayout title="Attendance">
      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" mb={2}>
              Live Recognition Camera
            </Typography>
            <Box sx={{ borderRadius: 3, overflow: "hidden", bgcolor: "#0F172A", display: "flex", justifyContent: "center" }}>
              <Webcam
                ref={webcamRef}
                audio={false}
                screenshotFormat="image/jpeg"
                mirrored
                width={520}
                videoConstraints={{ width: 520, height: 390, facingMode: "user" }}
              />
            </Box>

            <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
              {!running ? (
                <Button variant="contained" startIcon={<PlayArrowRoundedIcon />} onClick={start} fullWidth>
                  Start Camera
                </Button>
              ) : (
                <Button variant="outlined" color="error" startIcon={<StopRoundedIcon />} onClick={stop} fullWidth>
                  Stop Camera
                </Button>
              )}
            </Box>

            {lastResult && (
              <Alert severity={lastResult.type} sx={{ mt: 2 }}>
                {lastResult.message}
              </Alert>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3, height: "100%" }}>
            <Typography variant="h6" mb={2}>
              Today's Attendance ({todayList.length})
            </Typography>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Roll No</TableCell>
                  <TableCell>Time</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {todayList.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.studentName}</TableCell>
                    <TableCell>{r.rollNo}</TableCell>
                    <TableCell>{r.time}</TableCell>
                    <TableCell>
                      <Chip label={r.status} color="success" size="small" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {todayList.length === 0 && (
              <Typography variant="body2" color="text.secondary" mt={2}>
                No attendance marked yet today.
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>
    </MainLayout>
  );
}
