import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, Mail, Phone, RefreshCw, Search, Users } from "lucide-react";

import API from "../../../services/api";
import AdminSidebar from "./AdminSidebar";
import "./AdminDashboard.css";
import "./ManagePatients.css";

function ManagePatients() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPatients = useCallback(async (searchTerm = "") => {
    try {
      setLoading(true);
      setError("");
      const response = await API.get("/admin/patients", {
        params: searchTerm.trim() ? { search: searchTerm.trim() } : {}
      });
      setPatients(response.data.patients || []);
    } catch (err) {
      if ([401, 403].includes(err.response?.status)) {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");
        navigate("/login");
        return;
      }
      setError(err.response?.data?.message || "Unable to load patients");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    let user;
    try {
      user = JSON.parse(sessionStorage.getItem("user") || "null");
    } catch {
      user = null;
    }

    if (!token || user?.role !== "admin") {
      navigate("/login");
      return;
    }

    const timeoutId = window.setTimeout(() => {
      void fetchPatients("");
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [fetchPatients, navigate]);

  const formatDate = (date) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const handleSearch = (event) => {
    event.preventDefault();
    fetchPatients(search);
  };

  return (
    <div className="admin-dashboard">
      <AdminSidebar active="patients" />
      <main className="admin-main patients-admin-main">
        <header className="admin-header patients-page-header">
          <div>
            <h1>Patients</h1>
            <p>All registered patients and their appointment history.</p>
          </div>
          <button type="button" className="refresh-btn" onClick={() => fetchPatients(search)} disabled={loading}>
            <RefreshCw size={17} /> Refresh
          </button>
        </header>

        <section className="patients-summary-card">
          <span className="patients-summary-icon"><Users size={23} /></span>
          <div><p>Total registered patients</p><strong>{patients.length}</strong></div>
        </section>

        <section className="patients-list-card">
          <div className="patients-list-header">
            <div><h2>All Patients</h2><p>{patients.length} {patients.length === 1 ? "record" : "records"}</p></div>
            <form className="patients-search" onSubmit={handleSearch}>
              <Search size={18} />
              <input
                type="search"
                placeholder="Search name, email or phone"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <button type="submit">Search</button>
            </form>
          </div>

          {error && <div className="patients-error" role="alert">{error}</div>}
          {loading ? (
            <div className="patients-empty-state"><RefreshCw size={20} /> Loading patients...</div>
          ) : patients.length === 0 ? (
            <div className="patients-empty-state">No patients found.</div>
          ) : (
            <div className="patients-table-scroll">
              <table className="patients-table">
                <thead>
                  <tr><th>Patient</th><th>Contact</th><th>Appointments</th><th>Registered</th></tr>
                </thead>
                <tbody>
                  {patients.map((patient) => (
                    <tr key={patient._id}>
                      <td>
                        <div className="patient-identity">
                          <span className="patient-avatar">{patient.name?.trim()?.[0]?.toUpperCase() || "P"}</span>
                          <div><strong>{patient.name}</strong><small>Patient</small></div>
                        </div>
                      </td>
                      <td>
                        <div className="patient-contact"><Mail size={15} /><span>{patient.email || "—"}</span></div>
                        <div className="patient-contact"><Phone size={15} /><span>{patient.phone || "—"}</span></div>
                      </td>
                      <td><span className="patient-appointment-count">{patient.appointmentCount}</span></td>
                      <td><span className="patient-registered-date"><CalendarDays size={15} />{formatDate(patient.createdAt)}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default ManagePatients;
