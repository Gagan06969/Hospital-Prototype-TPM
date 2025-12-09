import React, { useEffect, useState } from "react";
import { listPatients, listTempsForPatient, markDischargeRequested, getCurrentUser, logout } from "../services/mockApi";
import { Link, useNavigate } from "react-router-dom";

function checkEligibility(patient) {
  // reuse estimation: last 3 full days with temps < 37.5
  const temps = listTempsForPatient(patient.id);
  if (!temps || temps.length === 0) return false;
  const today = new Date();
  const required = [1, 2, 3].map((d) => {
    const dt = new Date(today);
    dt.setDate(today.getDate() - d);
    return dt.toISOString().slice(0, 10);
  });
  const byDate = {};
  temps.forEach((t) => {
    const d = t.measuredAt.slice(0, 10);
    if (!byDate[d]) byDate[d] = [];
    byDate[d].push(t);
  });
  for (const r of required) {
    if (!byDate[r] || byDate[r].length === 0) return false;
    if (byDate[r].some((x) => x.tempC >= 37.5)) return false;
  }
  return true;
}

function DoctorDashboard() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const user = getCurrentUser();

  useEffect(() => {
    setPatients(listPatients());
  }, []);

  const requestDischarge = (p) => {
    if (!checkEligibility(p)) {
      if (!window.confirm("Patient does not meet automated 3-day rule. Override and request discharge?")) return;
    }
    markDischargeRequested(p.id, user?.id || "d1");
    alert("Discharge requested.");
    setPatients(listPatients());
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div>
      <div className="top-row">
        <h2>Doctor Dashboard</h2>
        <div>
          <span className="user-badge">{user?.name || "Doctor"}</span>
          <button className="link-btn" onClick={handleLogout}>Sign out</button>
        </div>
      </div>

      <div className="grid">
        {patients.map((p) => (
          <div key={p.id} className="patient-card">
            <div className="patient-row"><strong>{p.name}</strong> <span className="muted">Bed {p.bed}</span></div>
            <div className="badges">
              {checkEligibility(p) ? <span className="pill ok">Discharge Eligible</span> : <span className="pill">Not Eligible</span>}
            </div>
            <div className="card-actions">
              <Link to={`/patient/${p.id}`} className="btn small">Open</Link>
              <button className="btn small" onClick={() => requestDischarge(p)}>Request Discharge</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DoctorDashboard;
