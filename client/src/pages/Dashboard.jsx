import React, { useEffect, useState } from "react";
import { Grid, Paper, Typography, Box, Chip, Divider } from "@mui/material";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import GroupRoundedIcon from "@mui/icons-material/GroupRounded";
import HowToRegRoundedIcon from "@mui/icons-material/HowToRegRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import EventAvailableRoundedIcon from "@mui/icons-material/EventAvailableRounded";

import MainLayout from "../components/layout/MainLayout.jsx";
import StatCard from "../components/dashboard/StatCard.jsx";
import Loader from "../components/common/Loader.jsx";
import { getReportSummary } from "../services/api.js";
import { toast } from "react-toastify";

const COLORS = ["#4338CA", "#0EA5E9", "#16A34A", "#F59E0B", "#DC2626", "#8B5CF6"];

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await getReportSummary();
      setSummary(res.data);
    } catch (err) {
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <MainLayout title="Dashboard">
      {loading || !summary ? (
        <Loader label="Loading dashboard..." />
      ) : (
        <>
          <Grid container spacing={3} mb={1}>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard icon={<GroupRoundedIcon />} label="Total Students" value={summary.totalStudents} color="#4338CA" />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard icon={<EventAvailableRoundedIcon />} label="Today's Attendance" value={summary.todayAttendance} color="#0EA5E9" />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard icon={<TrendingUpRoundedIcon />} label="Attendance %" value={summary.attendancePercentage} suffix="%" color="#16A34A" />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard icon={<HowToRegRoundedIcon />} label="Recent Entries" value={summary.recentAttendance.length} color="#F59E0B" />
            </Grid>
          </Grid>

          <Grid container spacing={3} mt={0.5}>
            <Grid item xs={12} md={7}>
              <Paper sx={{ p: 3, height: 360 }}>
                <Typography variant="h6" mb={2}>
                  Weekly Attendance Trend
                </Typography>
                <ResponsiveContainer width="100%" height="85%">
                  <LineChart data={summary.weeklyTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Line type="monotone" dataKey="count" stroke="#4338CA" strokeWidth={3} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>

            <Grid item xs={12} md={5}>
              <Paper sx={{ p: 3, height: 360 }}>
                <Typography variant="h6" mb={2}>
                  Students by Branch
                </Typography>
                {summary.branchDistribution.length === 0 ? (
                  <Typography color="text.secondary" variant="body2">
                    No students registered yet.
                  </Typography>
                ) : (
                  <ResponsiveContainer width="100%" height="85%">
                    <PieChart>
                      <Pie
                        data={summary.branchDistribution}
                        dataKey="count"
                        nameKey="branch"
                        cx="50%"
                        cy="50%"
                        outerRadius={90}
                        label
                      >
                        {summary.branchDistribution.map((entry, index) => (
                          <Cell key={entry.branch} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Legend />
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </Paper>
            </Grid>
          </Grid>

          <Paper sx={{ p: 3, mt: 3 }}>
            <Typography variant="h6" mb={2}>
              Recent Attendance
            </Typography>
            <Divider sx={{ mb: 2 }} />
            {summary.recentAttendance.length === 0 ? (
              <Typography color="text.secondary" variant="body2">
                No attendance marked yet. Start the camera in the Attendance page to begin.
              </Typography>
            ) : (
              summary.recentAttendance.map((r) => (
                <Box
                  key={r.id}
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    py: 1.2,
                    borderBottom: "1px solid #F1F5F9",
                  }}
                >
                  <Box>
                    <Typography fontWeight={600}>{r.studentName}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Roll No: {r.rollNo} • {r.branch}
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: "right" }}>
                    <Chip label={r.status} size="small" color="success" sx={{ mb: 0.5 }} />
                    <Typography variant="caption" display="block" color="text.secondary">
                      {r.date} {r.time}
                    </Typography>
                  </Box>
                </Box>
              ))
            )}
          </Paper>
        </>
      )}
    </MainLayout>
  );
}
