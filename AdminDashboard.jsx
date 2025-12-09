import React, { useEffect, useState } from "react";
import { computeOccupancy, listPatients, finalizeDischarge, getCurrentUser, logout } from "../services/mockApi";
import { useNavigate, Link } from "react-router-dom";

function AdminDashboard() {
  const navigate = useNavigate();
  const [occupancy, setOccupancy] = useState({ totalBeds: 74, occupied: 0, free: 74 });
  const [patients, setPatients] = useState([]);
  const user = getCurrentUser();

  useEffect(() => {
    setOccupancy(computeOccupancy());
    setPatients(listPatients());
  }, []);

  const confirmDischarge = (p) => {
    if (!window.confirm(`Confirm final discharge for ${p.name}? This will free bed ${p.bed}.`)) return;
    finalizeDischarge(p.id);
    setPatients(listPatients());
    setOccupancy(computeOccupancy());
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div>
      <div className="top-row">
        <h2>Admin Dashboard</h2>
        <div>
          <span className="user-badge">{user?.name || "Admin"}</span>
          <button className="link-btn" onClick={handleLogout}>Sign out</button>
        </div>
      </div>

      <div className="card">
        <h4>Occupancy</h4>
        <div className="occupancy">
          <div>Total Beds: <strong>{occupancy.totalBeds}</strong></div>
          <div>Occupied: <strong>{occupancy.occupied}</strong></div>
          <div>Free: <strong>{occupancy.free}</strong></div>
        </div>
      </div>

      <section>
        <h4>Discharge Confirmations</h4>
        <div className="grid">
          {patients.filter(p => p.status === "discharge_requested").map((p) => (
            <div key={p.id} className="patient-card">
              <div><strong>{p.name}</strong> <span className="muted">Bed {p.bed}</span></div>
              <div className="card-actions">
                <Link to={`/patient/${p.id}`} className="btn small">Open</Link>
                <button className="btn small" onClick={() => confirmDischarge(p)}>Confirm Discharge</button>
              </div>
            </div>
          ))}
          {patients.filter(p => p.status === "discharge_requested").length === 0 && <div className="muted">No pending discharges.</div>}
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;
