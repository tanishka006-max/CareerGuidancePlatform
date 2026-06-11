// src/services/api.js
import axios from "axios";

const BASE_URL = process.env.REACT_APP_API_URL
  ? `${process.env.REACT_APP_API_URL}/api`
  : "/api";

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  // ❌ Removed withCredentials: true — causes CORS error with wildcard origin
});

// ── AUTO-ATTACH JWT TOKEN ─────────────────────────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── AUTO-HANDLE 401 ───────────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// ── AUTH ──────────────────────────────────────────────────────
export const authAPI = {
  register:       (data) => api.post("/auth/register", data),
  login:          (data) => api.post("/auth/login", data),
  verifyOTP:      (data) => api.post("/auth/verify-otp", data),
  getMe:          ()     => api.get("/auth/me"),
  updateProfile:  (data) => api.put("/auth/update-profile", data),
  changePassword: (data) => api.put("/auth/change-password", data),
};

// ── ADMIN ─────────────────────────────────────────────────────
export const adminAPI = {
  getStats:              ()            => api.get("/admin/stats"),
  getMentorApplications: (status)      => api.get("/admin/mentor-applications", { params: { status } }),
  approveMentor:         (id, status)  => api.put(`/admin/mentor-applications/${id}`, { status }),
  getUsers:              (params)      => api.get("/admin/users", { params }),
  updateUserStatus:      (id, status)  => api.put(`/admin/users/${id}/status`, { status }),
  getMonthlyReport:      (month, year) => api.get("/admin/reports", { params: { month, year } }),
  triggerAIRetrain:      ()            => api.post("/admin/retrain-ai"),
};

// ── MENTORS ───────────────────────────────────────────────────
export const mentorAPI = {
  getAll:            (params) => api.get("/mentors", { params }),
  getById:           (id)     => api.get(`/mentors/${id}`),
  getDashboard:      ()       => api.get("/mentors/me/dashboard"),
  updateAvailability:(data)   => api.put("/mentors/me/availability", data),
  getStudentResults: (id)     => api.get(`/mentors/me/student-results/${id}`),
  uploadDocument:    (form)   => api.post("/mentors/me/upload-document", form, {
    headers: { "Content-Type": "multipart/form-data" },
  }),
};

// ── STUDENTS ──────────────────────────────────────────────────
export const studentAPI = {
  getDashboard:   ()     => api.get("/student/dashboard"),
  getProfile:     ()     => api.get("/student/profile"),
  updateRoadmap:  (data) => api.put("/student/roadmap-progress", data),
  toggleBookmark: (id)   => api.put(`/student/bookmarks/${id}`),
  getBookings:    ()     => api.get("/student/bookings"),
  createBooking:  (data) => api.post("/student/bookings", data),
  cancelBooking:  (id)   => api.put(`/student/bookings/${id}/cancel`),
};

// ── SESSIONS ──────────────────────────────────────────────────
export const sessionAPI = {
  book:     (data)             => api.post("/sessions", data),
  getMine:  (status)           => api.get("/sessions", { params: { status } }),
  respond:  (id, status)       => api.put(`/sessions/${id}/respond`, { status }),
  complete: (id)               => api.put(`/sessions/${id}/complete`),
  cancel:   (id, cancelReason) => api.put(`/sessions/${id}/cancel`, { cancelReason }),
};

// ── QUIZ ──────────────────────────────────────────────────────
export const quizAPI = {
  getQuestions: ()           => api.get("/quiz/questions"),
  submit:       (answers)    => api.post("/quiz/submit", { answers }),
  createQ:      (data)       => api.post("/quiz/questions", data),
  updateQ:      (id, data)   => api.put(`/quiz/questions/${id}`, data),
  deleteQ:      (id)         => api.delete(`/quiz/questions/${id}`),
};

// ── CATEGORIES ── fixed to /admin/categories ──────────────────
export const categoryAPI = {
  getAll:  ()          => api.get("/admin/categories"),
  create:  (data)      => api.post("/admin/categories", data),
  update:  (id, data)  => api.put(`/admin/categories/${id}`, data),
  delete:  (id)        => api.delete(`/admin/categories/${id}`),
};

// ── BLOG ──────────────────────────────────────────────────────
export const blogAPI = {
  getPosts: (params)   => api.get("/blog", { params }),
  getPost:  (id)       => api.get(`/blog/${id}`),
  create:   (data)     => api.post("/blog", data),
  update:   (id, data) => api.put(`/blog/${id}`, data),
  delete:   (id)       => api.delete(`/blog/${id}`),
};

// ── NOTIFICATIONS ─────────────────────────────────────────────
export const notificationAPI = {
  getMine:     ()   => api.get("/notifications"),
  markRead:    (id) => api.put(`/notifications/${id}/read`),
  markAllRead: ()   => api.put("/notifications/mark-all-read"),
  delete:      (id) => api.delete(`/notifications/${id}`),
};

// ── RESOURCES ─────────────────────────────────────────────────
export const resourceAPI = {
  getAll:  ()     => api.get("/resources"),
  upload:  (form) => api.post("/resources", form, {
    headers: { "Content-Type": "multipart/form-data" },
  }),
  delete:  (id)   => api.delete(`/resources/${id}`),
};

// ── RATINGS ───────────────────────────────────────────────────
export const ratingAPI = {
  submit:           (data) => api.post("/ratings", data),
  getMyRatings:     ()     => api.get("/ratings/me"),
  getMentorRatings: (id)   => api.get(`/ratings/mentor/${id}`),
};

export default api;