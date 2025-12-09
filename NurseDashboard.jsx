import React, { useEffect, useState } from "react";
import { listPatients, listTempsForPatient, saveTemp, getCurrentUser, logout } from "../services/mockApi";
import { Link, useNavigate } from "react-router-dom";

function needsTempToday(patient) {
  // if there is no measurement today -> needs temp
  const temps = listTempsForPatient(patient.id);
  const today = new Date().toISOString().slice(0, 10);
  return !temps.some((t) => t.measuredAt.slice(0, 10) === today);
}

function NurseDashboard() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const user = getCurrentUser();

  useEffect(() => {
    setPatients(listPatients());
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div>
      <div className="top-row">
        <h2>Nurse Dashboard</h2>
        <div>
          <span className="user-badge">{user?.name || "Nurse"}</span>
          <button className="link-btn" onClick={handleLogout}>Sign out</button>
        </div>
      </div>

      <div className="grid">
        {patients.map((p) => (
          <div key={p.id} className="patient-card">
            <div className="patient-row">
              <strong>{p.name}</strong> <span className="muted">Bed {p.bed}</span>
            </div>

            <div className="badges">
              {needsTempToday(p) ? <span className="pill warning">Needs Temp Today</span> : <span className="pill ok">Measured</span>}
              {p.status === "discharge_requested" && <span className="pill info">Discharge Requested</span>}
            </div>

            <div className="card-actions">
              <Link to={`/patient/${p.id}`} className="btn small">Open</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default NurseDashboard;
