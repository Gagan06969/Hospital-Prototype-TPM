// Simple localStorage-backed mock API for demo purposes.

const LS_KEY = "wardcare_data_v1";
const USER_KEY = "wardcare_user";

function nowISO(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString();
}

export function seedMockData() {
  if (localStorage.getItem(LS_KEY)) return;

  const patients = [
    {
      id: "p1",
      name: "Asha Sharma",
      bed: 1,
      admittedAt: nowISO(-6),
      status: "admitted",
    },
    {
      id: "p2",
      name: "Rahul Mehta",
      bed: 2,
      admittedAt: nowISO(-4),
      status: "admitted",
    },
    {
      id: "p3",
      name: "Sita Rao",
      bed: 3,
      admittedAt: nowISO(-2),
      status: "admitted",
    },
  ];

  // create some temperature entries for last several days
  const temps = [
    // p1: three days no fever -> eligible
    { id: "t1", patientId: "p1", tempC: 36.7, measuredAt: nowISO(-3), measuredBy: "n1", method: "oral" },
    { id: "t2", patientId: "p1", tempC: 36.8, measuredAt: nowISO(-2), measuredBy: "n1", method: "oral" },
    { id: "t3", patientId: "p1", tempC: 36.9, measuredAt: nowISO(-1), measuredBy: "n1", method: "oral" },

    // p2: recent fever
    { id: "t4", patientId: "p2", tempC: 38.2, measuredAt: nowISO(-1), measuredBy: "n2", method: "axillary" },

    // p3: missing day -> not eligible
    { id: "t5", patientId: "p3", tempC: 36.6, measuredAt: nowISO(-2), measuredBy: "n1", method: "oral" },
  ];

  const users = [
    { id: "n1", name: "Nurse Neha", role: "Nurse" },
    { id: "d1", name: "Dr. Karan", role: "Doctor" },
    { id: "a1", name: "Admin Amit", role: "Admin" },
  ];

  const store = { patients, temps, users };
  localStorage.setItem(LS_KEY, JSON.stringify(store));
}

function readStore() {
  const raw = localStorage.getItem(LS_KEY);
  return raw ? JSON.parse(raw) : { patients: [], temps: [], users: [] };
}

function writeStore(store) {
  localStorage.setItem(LS_KEY, JSON.stringify(store));
}

export function listPatients() {
  const s = readStore();
  return s.patients.slice().sort((a, b) => a.bed - b.bed);
}

export function getPatient(id) {
  const s = readStore();
  return s.patients.find((p) => p.id === id);
}

export function listTempsForPatient(patientId) {
  const s = readStore();
  return s.temps
    .filter((t) => t.patientId === patientId)
    .sort((a, b) => new Date(b.measuredAt) - new Date(a.measuredAt));
}

export function saveTemp(patientId, measuredBy, tempC, method) {
  const s = readStore();
  const t = {
    id: "t" + Math.random().toString(36).slice(2, 9),
    patientId,
    measuredBy,
    tempC: Number(tempC),
    measuredAt: new Date().toISOString(),
    method,
  };
  s.temps.push(t);
  writeStore(s);
  return t;
}

export function markDischargeRequested(patientId, byDoctorId) {
  const s = readStore();
  const p = s.patients.find((x) => x.id === patientId);
  if (!p) return null;
  p.status = "discharge_requested";
  p.dischargeRequestedBy = byDoctorId;
  p.dischargeRequestedAt = new Date().toISOString();
  writeStore(s);
  return p;
}

export function finalizeDischarge(patientId) {
  const s = readStore();
  const p = s.patients.find((x) => x.id === patientId);
  if (!p) return null;
  p.status = "discharged";
  p.dischargedAt = new Date().toISOString();
  writeStore(s);
  return p;
}

export function computeOccupancy() {
  const s = readStore();
  const totalBeds = 74;
  const occupied = s.patients.filter((p) => p.status === "admitted" || p.status === "discharge_requested").length;
  return { totalBeds, occupied, free: totalBeds - occupied };
}

export function setCurrentUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getCurrentUser() {
  const raw = localStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function logout() {
  localStorage.removeItem(USER_KEY);
}
