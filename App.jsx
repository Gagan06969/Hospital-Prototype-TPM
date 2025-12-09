import React, { useEffect } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import Login from "./components/login.jsx";
import NurseDashboard from "./components/NurseDashboard";
import PatientDetail from "./components/PatientDetail.jsx";
import DoctorDashboard from "./components/DoctorDashboard.jsx";
import AdminDashboard from "./components/AdminDashboard";
import { seedMockData, getCurrentUser } from "./services/mockApi";

function App() {
  const navigate = useNavigate();

  useEffect(() => {
    // seed sample data once
    seedMockData();
    const user = getCurrentUser();
    if (user) {
      navigate(`/${user.role.toLowerCase()}`);
    }
    // eslint-disable-next-line
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1>WardCare Prototype</h1>
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/nurse" element={<NurseDashboard />} />
          <Route path="/doctor" element={<DoctorDashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/patient/:id" element={<PatientDetail />} />
        </Routes>
      </main>
      <footer className="app-footer">Prototype — uses localStorage as mock DB</footer>
    </div>
  );
}

export default App;
