import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { getUser } from "./api.js";

import SelectCompany from "./pages/student/SelectCompany.jsx";
import Roadmap from "./pages/student/Roadmap.jsx";
import Practice from "./pages/student/Practice.jsx";
import Deadlines from "./pages/student/Deadlines.jsx";
import MentorPage from "./pages/student/MentorPage.jsx";

import MentorDashboard from "./pages/mentor/MentorDashboard.jsx";
import MentorStudent from "./pages/mentor/MentorStudent.jsx";

import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminUsers from "./pages/admin/AdminUsers.jsx";
import AdminCompanies from "./pages/admin/AdminCompanies.jsx";
import AdminQuestions from "./pages/admin/AdminQuestions.jsx";
import AdminAnnouncements from "./pages/admin/AdminAnnouncements.jsx";

// Any unknown address: send each user to the home page of his own role
function Home() {
  const user = getUser();
  const to = user && user.role === "admin" ? "/admin" : user && user.role === "mentor" ? "/mentor" : "/student/roadmap";
  return <Navigate to={to} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/student/select-company" element={<SelectCompany />} />
      <Route path="/student/roadmap" element={<Roadmap />} />
      <Route path="/student/practice" element={<Practice />} />
      <Route path="/student/practice/:topicId" element={<Practice />} />
      <Route path="/student/deadlines" element={<Deadlines />} />
      <Route path="/student/mentor" element={<MentorPage />} />

      <Route path="/mentor" element={<MentorDashboard />} />
      <Route path="/mentor/students/:id" element={<MentorStudent />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/admin/users" element={<AdminUsers />} />
      <Route path="/admin/companies" element={<AdminCompanies />} />
      <Route path="/admin/questions" element={<AdminQuestions />} />
      <Route path="/admin/announcements" element={<AdminAnnouncements />} />

      <Route path="*" element={<Home />} />
    </Routes>
  );
}
