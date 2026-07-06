import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("abes_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("abes_token");
      localStorage.removeItem("abes_user");
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// ---------- Auth ----------
export const loginApi = (email, password) => api.post("/auth/login", { email, password });
export const meApi = () => api.get("/auth/me");

// ---------- Students ----------
export const getStudents = (params) => api.get("/students", { params });
export const getStudent = (id) => api.get(`/students/${id}`);
export const createStudent = (data) => api.post("/students", data);
export const updateStudent = (id, data) => api.put(`/students/${id}`, data);
export const deleteStudent = (id) => api.delete(`/students/${id}`);

// ---------- Face ----------
export const captureFace = (studentId, image, imageIndex) =>
  api.post("/capture", { studentId, image, imageIndex });
export const trainModel = () => api.post("/train");

// ---------- Attendance ----------
export const recognizeFace = (image) => api.post("/attendance/recognize", { image });
export const getAttendance = (params) => api.get("/attendance", { params });
export const markManual = (studentId) => api.post("/attendance/mark-manual", { studentId });

// ---------- Reports ----------
export const getReportSummary = () => api.get("/reports/summary");
export const getReport = (params) => api.get("/reports", { params });
export const exportCsvUrl = (params) => `${API_BASE_URL}/reports/export/csv?${new URLSearchParams(params)}`;
export const exportExcelUrl = (params) => `${API_BASE_URL}/reports/export/excel?${new URLSearchParams(params)}`;
