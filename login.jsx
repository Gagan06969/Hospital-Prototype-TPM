import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { setCurrentUser } from "../services/mockApi";

function Login() {
  const navigate = useNavigate();
  const [name, setName] = useState("");

  const loginAs = (role) => {
    const map = {
      Nurse: { id: "n1", name: name || "Nurse User", role: "Nurse" },
      Doctor: { id: "d1", name: name || "Doctor User", role: "Doctor" },
      Admin: { id: "a1", name: name || "Admin User", role: "Admin" },
    };
    setCurrentUser(map[role]);
    navigate(`/${role.toLowerCase()}`);
  };

  return (
    <div className="card">
      <h2>Sign in (choose role)</h2>
      <label>
        Display name:
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name (optional)"
        />
      </label>

      <div className="role-buttons" style={{ marginTop: 12 }}>
        <button onClick={() => loginAs("Nurse")}>Sign in as Nurse</button>
        <button onClick={() => loginAs("Doctor")}>Sign in as Doctor</button>
        <button onClick={() => loginAs("Admin")}>Sign in as Admin</button>
      </div>

      <p className="muted">
        Note: This prototype uses localStorage for data. Use the app to add temperature entries and run discharge flows.
      </p>
    </div>
  );
}

export default Login;
