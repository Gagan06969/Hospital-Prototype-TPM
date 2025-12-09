import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getPatient,
  listTempsForPatient,
  saveTemp,
  getCurrentUser,
  markDischargeRequested,
} from "../services/mockApi";

function isEligibleForDischarge(patient) {
  // require last 3 calendar days with measurements and all < 37.5
  const temps = listTempsForPatient(patient.id);
  if (!temps || temps.length === 0) return false;

  const today = new Date();
  const days = [1, 2, 3]; // last 3 full days (yesterday, day before, ...)
  const requiredDates = days.map((d) => {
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

  for (const rd of requiredDates) {
    if (!byDate[rd] || byDate[rd].length === 0) return false;
    // if any temp >= 37.5 in that date -> not eligible
    if (byDate[rd].some((x) => x.tempC >= 37.5)) return false;
  }
  return true;
}

function PatientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [temps, setTemps] = useState([]);
  const [tempValue, setTempValue] = useState("");
  const [method, setMethod] = useState("oral");
  const user = getCurrentUser();

  useEffect(() => {
    const p = getPatient(id);
    if (!p) {
      navigate("/");
      return;
    }
    setPatient(p);
    setTemps(listTempsForPatient(id).slice(0, 30));
    // eslint-disable-next-line
  }, [id]);

  const onSave = () => {
    if (!tempValue || isNaN(Number(tempValue))) {
      alert("Enter a valid temperature");
      return;
    }
    saveTemp(id, user?.id || "n_test", Number(tempValue), method);
    setTemps(listTempsForPatient(id));
    setTempValue("");
  };

  const onRequestDischarge = () => {
    // doctor-only action; we allow any role to click but mention rule
    if (!isEligibleForDischarge(patient)) {
      const ok = window.confirm("The system detects discharge rule not met. Override and request discharge?");
      if (!ok) return;
    }
    markDischargeRequested(patient.id, user?.id || "d_test");
    alert("Discharge requested — admin must confirm");
    navigate("/doctor");
  };

  if (!patient) return <div>Loading...</div>;

  return (
    <div className="card">
      <div className="top-row">
        <h3>{patient.name} <small className="muted">Bed {patient.bed}</small></h3>
        <div>
          <button className="link-btn" onClick={() => navigate(-1)}>Back</button>
        </div>
      </div>

      <section>
        <h4>Temperature Timeline (last entries)</h4>
        <div className="timeline">
          {temps.map((t) => (
            <div key={t.id} className="timeline-item">
              <div><strong>{t.tempC} °C</strong> <span className="muted">({t.method})</span></div>
              <div className="muted">{new Date(t.measuredAt).toLocaleString()}</div>
            </div>
          ))}
          {temps.length === 0 && <div className="muted">No temperature records yet.</div>}
        </div>
      </section>

      <section>
        <h4>Record Temperature</h4>
        <div className="form-row">
          <input value={tempValue} onChange={(e) => setTempValue(e.target.value)} placeholder="Temp in °C" />
          <select value={method} onChange={(e) => setMethod(e.target.value)}>
            <option value="oral">Oral</option>
            <option value="axillary">Axillary</option>
            <option value="rectal">Rectal</option>
          </select>
          <button className="btn" onClick={onSave}>Save</button>
        </div>
      </section>

      <section>
        <h4>Doctor Actions</h4>
        <div>
          <div>Eligible for discharge: <strong>{isEligibleForDischarge(patient) ? "YES" : "NO"}</strong></div>
          <button className="btn" onClick={onRequestDischarge}>Request Discharge (Doctor)</button>
        </div>
      </section>
    </div>
  );
}

export default PatientDetail;
