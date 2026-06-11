import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import "./App.css";

// Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import StudentDashboard from "./pages/StudentDashboard";


// Admin
import ManageMentors from "./admin/ManageMentors";
import ManageUsers from "./admin/ManageUsers";
import ManageCategories from "./admin/ManageCategories";
import MentorApproval from "./admin/MentorApproval";
import BlogManager from "./admin/BlogManager";
import Reports from "./admin/Reports";
import AptitudeTestConfig from "./admin/AptitudeTestConfig";
import HealthMonitor from "./admin/HealthMonitor";

// Student
import MentorList from "./student/MentorList";
import BookSession from "./student/BookSession";
import MyBookings from "./student/MyBookings";
import GiveRating from "./student/GiveRating";
import CareerRoadmap from "./student/CareerRoadmap";
import CareerTracker from "./student/CareerTracker";
import AssessmentQuiz from "./student/AssessmentQuiz";
import Chatbot from "./student/Chatbot";
import Notifications from "./student/Notifications";

// Mentor
import MentorDashboard from "./Mentor/MentorDashboard";
import SessionRequests from "./Mentor/SessionRequests";
import ApprovedSessions from "./Mentor/ApprovedSessions";
import UpdateAvailability from "./Mentor/UpdateAvailability";
import ChatModule from "./Mentor/ChatModule";
import ResourceUpload from "./Mentor/ResourceUpload";
import MentorRatings from "./Mentor/MentorRatings";
import StudentResults from "./Mentor/StudentResults";
import AiAssistant from "./Mentor/AiAssistant";

function App() {
  return (
    <Router>
      <Routes>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Admin */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/mentors" element={<ManageMentors />} />
        <Route path="/admin/users" element={<ManageUsers />} />
        <Route path="/admin/categories" element={<ManageCategories />} />
        <Route path="/admin/mentor-approval" element={<MentorApproval />} />
        <Route path="/admin/blog" element={<BlogManager />} />
        <Route path="/admin/reports" element={<Reports />} />
        <Route path="/admin/quiz-config" element={<AptitudeTestConfig />} />
        <Route path="/admin/health" element={<HealthMonitor />} />

        {/* Student */}
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/student/mentors" element={<MentorList />} />
        <Route path="/student/book/:mentorId" element={<BookSession />} />
        <Route path="/student/bookings" element={<MyBookings />} />
        <Route path="/student/rate/:sessionId" element={<GiveRating />} />
        <Route path="/student/roadmap" element={<CareerRoadmap />} />
        <Route path="/student/tracker" element={<CareerTracker />} />
        <Route path="/student/quiz" element={<AssessmentQuiz />} />
        <Route path="/student/chatbot" element={<Chatbot />} />
        <Route path="/student/notifications" element={<Notifications />} />

        {/* Mentor */}
        <Route path="/mentor" element={<MentorDashboard />} />
        <Route path="/mentor/requests" element={<SessionRequests />} />
        <Route path="/mentor/sessions" element={<ApprovedSessions />} />
        <Route path="/mentor/availability" element={<UpdateAvailability />} />
        <Route path="/mentor/chat" element={<ChatModule />} />
        <Route path="/mentor/resources" element={<ResourceUpload />} />
        <Route path="/mentor/ratings" element={<MentorRatings />} />
        <Route path="/mentor/student-results" element={<StudentResults />} />
        <Route path="/mentor/ai-assistant" element={<AiAssistant />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;