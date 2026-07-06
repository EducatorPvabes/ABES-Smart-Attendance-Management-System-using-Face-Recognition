import React, { useState, useEffect, useCallback } from "react";
import {
  Paper,
  Grid,
  TextField,
  MenuItem,
  Button,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Typography,
  Box,
  Chip,
} from "@mui/material";
import FileDownloadRoundedIcon from "@mui/icons-material/FileDownloadRounded";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { toast } from "react-toastify";

import MainLayout from "../components/layout/MainLayout.jsx";
import { getReport, exportCsvUrl, exportExcelUrl } from "../services/api.js";

const todayStr = () => new Date().toISOString().slice(0, 10);
const monthStr = () => new Date().toISOString().slice(0, 7);

export default function Reports() {
  const [type, setType] = useState("daily");
  const [date, setDate] = useState(todayStr());
  const [month, setMonth] = useState(monthStr());
  const [branch, setBranch] = useState("");
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);

  const params = { type, ...(type === "daily" ? { date } : {}), ...(type === "monthly" ? { month } : {}), ...(branch ? { branch } : {}) };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getReport(params);
      setRecords(res.data.records);
    } catch (err) {
      toast.error("Failed to load report");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, date, month, branch]);

  useEffect(() => {
    load();
  }, [load]);

  const branchChartData = Object.values(
    records.reduce((acc, r) => {
      acc[r.branch] = acc[r.branch] || { branch: r.branch, count: 0 };
      acc[r.branch].count += 1;
      return acc;
    }, {})
  );

  return (
    <MainLayout title="Reports">
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={3}>
            <TextField select fullWidth label="Report Type" value={type} onChange={(e) => setType(e.target.value)}>
              <MenuItem value="daily">Daily</MenuItem>
              <MenuItem value="monthly">Monthly</MenuItem>
              <MenuItem value="branch">Subject / Branch-wise</MenuItem>
            </TextField>
          </Grid>

          {type === "daily" && (
            <Grid item xs={12} sm={3}>
              <TextField fullWidth type="date" label="Date" InputLabelProps={{ shrink: true }} value={date} onChange={(e) => setDate(e.target.value)} />
            </Grid>
          )}
          {type === "monthly" && (
            <Grid item xs={12} sm={3}>
              <TextField fullWidth type="month" label="Month" InputLabelProps={{ shrink: true }} value={month} onChange={(e) => setMonth(e.target.value)} />
            </Grid>
          )}

          <Grid item xs={12} sm={3}>
            <TextField fullWidth label="Filter by Branch (optional)" placeholder="e.g. CSE" value={branch} onChange={(e) => setBranch(e.target.value)} />
          </Grid>

          <Grid item xs={12} sm={3}>
            <Box sx={{ display: "flex", gap: 1 }}>
              <Button
                variant="outlined"
                startIcon={<FileDownloadRoundedIcon />}
                fullWidth
                onClick={() => window.open(exportCsvUrl(params), "_blank")}
              >
                CSV
              </Button>
              <Button
                variant="outlined"
                startIcon={<FileDownloadRoundedIcon />}
                fullWidth
                onClick={() => window.open(exportExcelUrl(params), "_blank")}
              >
                Excel
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3, height: 360 }}>
            <Typography variant="h6" mb={2}>
              Attendance by Branch
            </Typography>
            {branchChartData.length === 0 ? (
              <Typography color="text.secondary" variant="body2">
                No data for the selected filters.
              </Typography>
            ) : (
              <ResponsiveContainer width="100%" height="85%">
                <BarChart data={branchChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="branch" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#4338CA" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" mb={2}>
              Records ({records.length})
            </Typography>
            <Box sx={{ maxHeight: 300, overflow: "auto" }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Roll No</TableCell>
                    <TableCell>Branch</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell>Time</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {records.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell>{r.studentName}</TableCell>
                      <TableCell>{r.rollNo}</TableCell>
                      <TableCell>{r.branch}</TableCell>
                      <TableCell>{r.date}</TableCell>
                      <TableCell>{r.time}</TableCell>
                      <TableCell>
                        <Chip label={r.status} size="small" color="success" />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
            {records.length === 0 && !loading && (
              <Typography variant="body2" color="text.secondary" mt={2}>
                No records found for the selected filters.
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>
    </MainLayout>
  );
}
