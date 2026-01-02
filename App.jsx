import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIconUrl from "leaflet/dist/images/marker-icon.png";
import markerIcon2xUrl from "leaflet/dist/images/marker-icon-2x.png";
import markerShadowUrl from "leaflet/dist/images/marker-shadow.png";

// ----- Leaflet default marker fix -----
L.Marker.prototype.options.icon = L.icon({
  iconRetinaUrl: markerIcon2xUrl,
  iconUrl: markerIconUrl,
  shadowUrl: markerShadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

// ----- LocalStorage keys -----
const LS_USERS = "nf_users";
const LS_CURRENT = "nf_current";
const LS_VEHICLES = "nf_vehicles";

// ----- Load/save users -----
function loadUsers() {
  try {
    return JSON.parse(localStorage.getItem(LS_USERS) || "[]");
  } catch (e) {
    return [];
  }
}
function saveUsers(u) {
  localStorage.setItem(LS_USERS, JSON.stringify(u));
}
function getCurrent() {
  return localStorage.getItem(LS_CURRENT);
}
function setCurrent(username) {
  localStorage.setItem(LS_CURRENT, username);
}
function clearCurrent() {
  localStorage.removeItem(LS_CURRENT);
}

// ----- Seed demo user -----
(function seed() {
  const users = loadUsers();
  if (!users.length) {
    users.push({
      username: "ravi.driver",
      password: "Password123",
      name: "Ravi Kumar",
      email: "ravi.driver@example.com",
      phone: "+91-9876543210",
      role: "Driver",
      license: "DL-0420110000001",
      vehicle: "Toyota Hiace - Diesel Van",
      aadhar: "123412341234",
      pan: "ABCDE1234F",
      dob: "1990-05-15",
      memberSince: "2023-01-15",
      addresses: [],
      location: null,
    });
    saveUsers(users);
  }
})();

// ----------------- App Component -----------------
export default function App() {
  const [route, setRoute] = useState(getCurrent() ? "dashboard" : "login");
  const [users, setUsers] = useState(loadUsers());
  const [currentUser, setCurrentUser] = useState(() => {
    const u = getCurrent();
    return u ? loadUsers().find((x) => x.username === u) : null;
  });

  useEffect(() => saveUsers(users), [users]);
  useEffect(() => {
    if (currentUser) setCurrent(currentUser.username);
    else clearCurrent();
  }, [currentUser]);

  function updateUser(updated) {
    const arr = loadUsers();
    const idx = arr.findIndex((x) => x.username === updated.username);
    if (idx >= 0) arr[idx] = updated;
    else arr.push(updated);
    saveUsers(arr);
    setUsers(arr);
    if (getCurrent() === updated.username) setCurrentUser(updated);
  }

  return (
    <div className="app-root">
      <Header
        currentUser={currentUser}
        onLogin={() => setRoute("profile")}
        onLogout={() => {
          setCurrentUser(null);
          setRoute("login");
        }}
        setRoute={setRoute}
      />
      <main className="container">
        {route === "login" && (
          <Login
            users={users}
            onSuccess={(user) => {
              setCurrentUser(user);
              setRoute("profile");
              setTimeout(() => setRoute("dashboard"), 400);
            }}
            goRegister={() => setRoute("register")}
          />
        )}
        {route === "register" && (
          <Register
            onRegister={(newUser) => {
              const arr = loadUsers();
              arr.push(newUser);
              saveUsers(arr);
              setUsers(arr);
              setRoute("login");
              alert("Registered. Now login.");
            }}
            goLogin={() => setRoute("login")}
          />
        )}
        {route === "profile" && currentUser && (
          <Profile
            user={currentUser}
            onUpdate={updateUser}
            onBack={() => setRoute("dashboard")}
          />
        )}
        {route === "dashboard" && currentUser && (
          <Dashboard
            user={currentUser}
            allUsers={users}
            refreshUser={() => {
              const u = loadUsers().find(
                (x) => x.username === currentUser.username
              );
              setCurrentUser(u);
            }}
            openProfile={() => setRoute("profile")}
          />
        )}
        {route === "fleetmanager" && currentUser && (
          <FleetManager currentUser={currentUser} users={users} />
        )}
      </main>
      <footer className="footer">
        NeuroFleetX — frontend-only demo • localStorage • Leaflet
      </footer>
    </div>
  );
}

// ----------------- Header -----------------
function Header({ currentUser, onLogin, onLogout, setRoute }) {
  return (
    <header className="topbar">
      <div className="brand">NeuroFleetX (React)</div>
      <nav>
        {currentUser ? (
          <>
            <button className="nav-btn" onClick={() => setRoute("profile")}>
              Profile
            </button>
            <button className="nav-btn" onClick={() => setRoute("dashboard")}>
              Dashboard
            </button>
            {currentUser?.role === "FleetManager" && (
              <button
                className="nav-btn"
                onClick={() => setRoute("fleetmanager")}
              >
                Fleet Manager
              </button>
            )}
            <button className="nav-btn primary" onClick={() => onLogout()}>
              Logout
            </button>
          </>
        ) : (
          <>
            <button className="nav-btn primary" onClick={() => setRoute("login")}>
              Login
            </button>
            <button className="nav-btn" onClick={() => setRoute("register")}>
              Register
            </button>
          </>
        )}
      </nav>
    </header>
  );
}

// ----------------- Login -----------------
function Login({ users, onSuccess, goRegister }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  function doLogin() {
    const u = users.find(
      (x) => x.username === username && x.password === password
    );
    if (!u) {
      alert("Invalid credentials");
      return;
    }
    onSuccess(u);
  }

  return (
    <div className="card grid-2">
      <div>
        <h2>Login</h2>
        <p className="muted">
          Demo user: <b>ravi.driver</b> / <b>Password123</b>
        </p>
        <label>Username</label>
        <input value={username} onChange={(e) => setUsername(e.target.value)} />
        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <div className="row">
          <button className="btn primary" onClick={doLogin}>
            Login
          </button>
          <button className="btn" onClick={goRegister}>
            Register
          </button>
        </div>
      </div>
      <div>
        <h3>NeuroFleetX</h3>
        <p className="muted">Fleet Manager & Vehicle Telemetry Demo</p>
      </div>
    </div>
  );
}

// ----------------- Register -----------------
function Register({ onRegister, goLogin }) {
  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    phone: "",
    password: "",
    role: "Driver",
    license: "",
    vehicle: "",
    aadhar: "",
    pan: "",
    dob: "",
  });

  function change(k, v) {
    setForm((prev) => ({ ...prev, [k]: v }));
  }

  function doRegister() {
    if (!form.username || !form.password || !form.name) {
      alert("Fill required fields");
      return;
    }
    const arr = loadUsers();
    if (arr.some((x) => x.username === form.username)) {
      alert("Username exists");
      return;
    }
    const newUser = {
      ...form,
      memberSince: new Date().toISOString().slice(0, 10),
      addresses: [],
      location: null,
    };
    onRegister(newUser);
  }

  return (
    <div className="card">
      <h2>Register</h2>
      <div className="form-grid">
        <input
          placeholder="Full name"
          value={form.name}
          onChange={(e) => change("name", e.target.value)}
        />
        <input
          placeholder="Username"
          value={form.username}
          onChange={(e) => change("username", e.target.value)}
        />
        <input
          placeholder="Phone"
          value={form.phone}
          onChange={(e) => change("phone", e.target.value)}
        />
        <input
          placeholder="Email"
          value={form.email}
          onChange={(e) => change("email", e.target.value)}
        />
        <input
          placeholder="Password"
          type="password"
          value={form.password}
          onChange={(e) => change("password", e.target.value)}
        />
        <select value={form.role} onChange={(e) => change("role", e.target.value)}>
          <option>Driver</option>
          <option>FleetManager</option>
          <option>Admin</option>
          <option>Customer</option>
        </select>
        <input
          placeholder="License (if driver)"
          value={form.license}
          onChange={(e) => change("license", e.target.value)}
        />
        <input
          placeholder="Vehicle (if driver)"
          value={form.vehicle}
          onChange={(e) => change("vehicle", e.target.value)}
        />
        <input
          placeholder="Aadhar Number"
          value={form.aadhar}
          onChange={(e) => change("aadhar", e.target.value)}
        />
        <input
          placeholder="PAN Number"
          value={form.pan}
          onChange={(e) => change("pan", e.target.value)}
        />
        <input
          placeholder="Date of Birth (YYYY-MM-DD)"
          value={form.dob}
          onChange={(e) => change("dob", e.target.value)}
        />
      </div>
      <div className="row">
        <button className="btn primary" onClick={doRegister}>
          Create
        </button>
        <button className="btn" onClick={goLogin}>
          Back to Login
        </button>
      </div>
    </div>
  );
}

// ----------------- Profile Component -----------------
function Profile({ user, onUpdate, onBack }) {
  const [form, setForm] = useState({ ...user });
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  useEffect(() => {
    if (!mapRef.current) {
      const map = L.map("profile-map", { center: [20.5937, 78.9629], zoom: 5 });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
      }).addTo(map);
      mapRef.current = map;
    }
    if (form.location) {
      const { lat, lon } = form.location;
      if (!markerRef.current) markerRef.current = L.marker([lat, lon]).addTo(mapRef.current);
      else markerRef.current.setLatLng([lat, lon]);
      mapRef.current.setView([lat, lon], 10);
    }
  }, [form.location]);

  function handleChange(k, v) {
    setForm((prev) => ({ ...prev, [k]: v }));
  }

  function saveProfile() {
    onUpdate(form);
    alert("Profile saved!");
  }

  function addAddress() {
    const addr = prompt("Enter new address");
    if (!addr) return;
    const updated = { ...form, addresses: [...(form.addresses || []), addr] };
    setForm(updated);
  }

  return (
    <div>
      <div className="card header">
        <h2>Profile: {form.name}</h2>
        <button className="btn" onClick={onBack}>
          Back
        </button>
        <button className="btn primary" onClick={saveProfile}>
          Save
        </button>
      </div>
      <div className="form-grid">
        <input value={form.name} onChange={(e) => handleChange("name", e.target.value)} />
        <input value={form.email} onChange={(e) => handleChange("email", e.target.value)} />
        <input value={form.phone} onChange={(e) => handleChange("phone", e.target.value)} />
        <input value={form.vehicle} onChange={(e) => handleChange("vehicle", e.target.value)} />
        <input value={form.license} onChange={(e) => handleChange("license", e.target.value)} />
      </div>
      <div className="card">
        <h3>Addresses</h3>
        <button className="btn primary" onClick={addAddress}>
          Add Address
        </button>
        <ul>
          {form.addresses?.map((a, i) => (
            <li key={i}>{a}</li>
          ))}
        </ul>
      </div>
      <div id="profile-map" className="mapbox-profile" />
    </div>
  );
}

// ----------------- Dashboard Component -----------------
function Dashboard({ user, allUsers, refreshUser, openProfile }) {
  const [vehicles, setVehicles] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(LS_VEHICLES) || "[]");
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(LS_VEHICLES, JSON.stringify(vehicles));
  }, [vehicles]);

  const [alerts, setAlerts] = useState([]);

  function checkAlerts(vehicle) {
    const newAlerts = [];
    if ((vehicle.speed ?? 0) > 80)
      newAlerts.push(`⚠️ ${vehicle.name} speed ${vehicle.speed} km/h exceeds limit!`);
    if ((vehicle.battery ?? 0) < 20)
      newAlerts.push(`⚠️ ${vehicle.name} battery low (${vehicle.battery}%)`);
    if ((vehicle.fuel ?? 0) < 10)
      newAlerts.push(`⚠️ ${vehicle.name} fuel low (${vehicle.fuel}%)`);
    setAlerts((prev) => [...prev, ...newAlerts]);
  }

  function simulateTelemetry(v) {
    const updated = vehicles.map((veh) => {
      if (veh.id === v.id) {
        const speed = Math.floor(Math.random() * 120);
        const fuel = Math.max(0, (veh.fuel ?? 100) - Math.random() * 5);
        const battery = Math.max(0, (veh.battery ?? 100) - Math.random() * 2);
        const lat = 19 + Math.random() * 10;
        const lon = 75 + Math.random() * 10;
        const updatedVeh = { ...veh, speed, fuel, battery, location: { lat, lon } };
        checkAlerts(updatedVeh);
        return updatedVeh;
      }
      return veh;
    });
    setVehicles(updated);
  }

  function addVehicle() {
    const form = {
      id: Date.now(),
      name: prompt("Vehicle Name") || "New Vehicle",
      type: prompt("Vehicle Type (Truck/Van/Car)") || "Truck",
      driver: prompt("Driver Name") || "Unassigned",
      license: prompt("Driver License") || "",
      engine: prompt("Engine Status") || "Good",
      tires: prompt("Tire Status") || "Good",
      battery: 100,
      fuel: 100,
      speed: 0,
      status: "Available",
      location: null,
    };
    setVehicles([...vehicles, form]);
  }

  function deleteVehicle(id) {
    if (!confirm("Delete vehicle?")) return;
    setVehicles(vehicles.filter((v) => v.id !== id));
  }

  return (
    <div>
      <div className="card header">
        <h2>Fleet Dashboard</h2>
        <button className="btn primary" onClick={addVehicle}>
          Add Vehicle
        </button>
        <button className="btn" onClick={openProfile}>
          Profile
        </button>
      </div>

      <div className="alerts">
        {alerts.map((a, i) => (
          <div key={i} className="alert">
            {a}
          </div>
        ))}
      </div>

      <div className="vehicle-grid">
        {vehicles.map((v) => (
          <VehicleCard
            key={v.id}
            vehicle={v}
            onSimulate={() => simulateTelemetry(v)}
            onDelete={() => deleteVehicle(v.id)}
          />
        ))}
      </div>
    </div>
  );
}

// ----------------- VehicleCard -----------------
function VehicleCard({ vehicle, onSimulate, onDelete }) {
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  useEffect(() => {
    if (!mapRef.current) {
      const map = L.map(`map-${vehicle.id}`, { center: [20.5937, 78.9629], zoom: 5 });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
      }).addTo(map);
      mapRef.current = map;
    }
    if (vehicle.location) {
      const { lat, lon } = vehicle.location;
      if (!markerRef.current) markerRef.current = L.marker([lat, lon]).addTo(mapRef.current);
      else markerRef.current.setLatLng([lat, lon]);
      mapRef.current.setView([lat, lon], 10);
    }
  }, [vehicle.location]);

  return (
    <div className="card vehicle-card">
      <h3>{vehicle.name}</h3>
      <div className="kv"><div className="k">Type</div><div className="v">{vehicle.type}</div></div>
      <div className="kv"><div className="k">Driver</div><div className="v">{vehicle.driver}</div></div>
      <div className="kv"><div className="k">License</div><div className="v">{vehicle.license || "—"}</div></div>
      <div className="kv"><div className="k">Speed</div><div className="v">{vehicle.speed ?? 0} km/h</div></div>
      <div className="kv"><div className="k">Fuel</div><div className="v">{vehicle.fuel ?? 0}%</div></div>
      <div className="kv"><div className="k">Battery</div><div className="v">{vehicle.battery ?? 0}%</div></div>
      <div className="kv"><div className="k">Engine</div><div className="v">{vehicle.engine}</div></div>
      <div className="kv"><div className="k">Tires</div><div className="v">{vehicle.tires}</div></div>
      <div className="kv"><div className="k">Status</div><div className="v">{vehicle.status}</div></div>
      <div id={`map-${vehicle.id}`} className="mapbox-small" />
      <div className="row">
        <button className="btn success" onClick={onSimulate}>Simulate Telemetry</button>
        <button className="btn danger" onClick={onDelete}>Delete</button>
      </div>
    </div>
  );
}

// ----------------- FleetManager -----------------
function FleetManager({ currentUser, users }) {
  const [vehicles, setVehicles] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(LS_VEHICLES) || "[]");
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(LS_VEHICLES, JSON.stringify(vehicles));
  }, [vehicles]);

  return (
    <div>
      <div className="card header">
        <h2>Fleet Manager Panel</h2>
        <div>Total Vehicles: {vehicles.length}</div>
      </div>

      <div className="vehicle-grid">
        {vehicles.map((v) => (
          <div key={v.id} className="card vehicle-card">
            <h3>{v.name}</h3>
            <div className="kv"><div className="k">Driver</div><div className="v">{v.driver}</div></div>
            <div className="kv"><div className="k">License</div><div className="v">{v.license || "—"}</div></div>
            <div className="kv"><div className="k">Status</div><div className="v">{v.status}</div></div>
            <div id={`fleet-map-${v.id}`} className="mapbox-small" />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ----------------- CSS (App.css) ----------------- */
/*
.app-root { font-family: 'Segoe UI', sans-serif; background: #f9fafb; min-height: 100vh; }
.topbar { display: flex; justify-content: space-between; align-items: center; padding: 1rem; background: #1e293b; color: #fff; }
.nav-btn { margin-left: 0.5rem; padding: 0.4rem 0.8rem; border: none; cursor: pointer; border-radius: 4px; }
.nav-btn.primary { background: #3b82f6; color: white; }
.card { background: white; padding: 1rem; margin: 1rem 0; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
.grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; }
.vehicle-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1rem; }
.vehicle-card { position: relative; }
.mapbox-small { height: 150px; width: 100%; margin-top: 0.5rem; border-radius: 4px; }
.mapbox-profile { height: 300px; width: 100%; border-radius: 4px; margin-top: 1rem; }
.alerts { margin: 1rem 0; }
.alert { padding: 0.5rem; background: #fef3c7; border-left: 4px solid #f59e0b; margin-bottom: 0.5rem; }
.row { display: flex; gap: 0.5rem; margin-top: 0.5rem; flex-wrap: wrap; }
.btn { padding: 0.3rem 0.8rem; cursor: pointer; border-radius: 4px; border: none; }
.btn.primary { background: #3b82f6; color: white; }
.btn.success { background: #10b981; color: white; }
.btn.danger { background: #ef4444; color: white; }
.kv { display: flex; justify-content: space-between; margin: 0.3rem 0; }
.k { font-weight: bold; }
.v { font-weight: normal; }
.footer { text-align: center; padding: 1rem; color: #6b7280; }
*/

