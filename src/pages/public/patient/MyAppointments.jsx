import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  HeartPulse,
  CalendarDays,
  User,
  LogOut,
  ArrowLeft,
  CheckCircle,
  Clock,
  Ticket,
  Stethoscope,
  Eye,
  X
} from "lucide-react";

import API from "../../../services/api";
import "./MyAppointments.css";

function MyAppointments() {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  useEffect(() => {
    const fetchAppointments = async () => {
      const token = sessionStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await API.get("/patient/appointments");

        setAppointments(response.data.appointments || []);

      } catch (err) {
        if (
          err.response?.status === 401 ||
          err.response?.status === 403
        ) {
          sessionStorage.removeItem("token");
          sessionStorage.removeItem("user");
          navigate("/login");
          return;
        }

        setError(
          err.response?.data?.message ||
          "Unable to load your appointments."
        );

      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [navigate]);

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/login");
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });
  };

  const formatTime = (time) => {
    if (!time) return "Not assigned";
    const [hours, minutes] = time.split(":").map(Number);
    return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const formatStatus = (status) => {
    if (status === "waiting") return "Waiting";
    if (status === "in-progress") return "In Progress";
    if (status === "completed") return "Completed";
    if (status === "cancelled") return "Cancelled";
    if (status === "skipped") return "Skipped";

    return status;
  };

  return (
    <div className="my-appointments-layout">

      {/* Sidebar */}
      <aside className="my-appointments-sidebar">

        <div className="my-appointments-logo">
          <HeartPulse size={30} />
          <h2>QueueLess</h2>
        </div>

        <nav className="my-appointments-nav">

          <Link to="/patient/dashboard">
            <User size={19} />
            Dashboard
          </Link>

          <Link
            to="/patient/appointments"
            className="active"
          >
            <CalendarDays size={19} />
            My Appointments
          </Link>

          <Link to="/patient/book-appointment">
            <CalendarDays size={19} />
            Book Appointment
          </Link>

        </nav>

        <button
          className="my-appointments-logout"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          Logout
        </button>

      </aside>

      {/* Main content */}
      <main className="my-appointments-main">

        <div className="my-appointments-header">

          <div>
            <Link
              to="/patient/dashboard"
              className="appointments-back-link"
            >
              <ArrowLeft size={17} />
              Back to Dashboard
            </Link>

            <h1>My Appointments</h1>

            <p>
              View your hospital appointments and queue details.
            </p>
          </div>

          <Link
            to="/patient/book-appointment"
            className="new-appointment-btn"
          >
            + Book Appointment
          </Link>

        </div>

        {loading && (
          <div className="appointments-message">
            Loading your appointments...
          </div>
        )}

        {error && (
          <div className="appointments-error">
            {error}
          </div>
        )}

        {!loading && !error && appointments.length === 0 && (
          <div className="appointments-empty">

            <CalendarDays size={55} />

            <h2>No Appointments Yet</h2>

            <p>
              You haven't booked any appointments.
              Book your first hospital visit now.
            </p>

            <Link to="/patient/book-appointment">
              Book an Appointment
            </Link>

          </div>
        )}

        {!loading && !error && appointments.length > 0 && (
          <div className="appointments-table-card">
            <div className="appointments-table-scroll">
              <table className="patient-appointments-table">
                <thead>
                  <tr>
                    <th>Token</th>
                    <th>Department</th>
                    <th>Doctor</th>
                    <th>Date &amp; Time</th>
                    <th>Status</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((appointment) => (
                    <tr key={appointment._id}>
                      <td><strong className="patient-appointment-token">#{appointment.tokenNumber}</strong></td>
                      <td>{appointment.department}</td>
                      <td>{appointment.doctorName}</td>
                      <td>
                        <strong>{formatDate(appointment.appointmentDate)}</strong>
                        <small>{formatTime(appointment.appointmentTime)}</small>
                      </td>
                      <td>
                        <span className={`appointment-status status-${appointment.status}`}>
                          {formatStatus(appointment.status)}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="appointment-open-btn"
                          onClick={() => setSelectedAppointment(appointment)}
                          aria-label={`Open appointment details for token ${appointment.tokenNumber}`}
                        >
                          <Eye size={16} /> Open
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {selectedAppointment && (
          <div
            className="patient-appointment-modal-overlay"
            onClick={() => setSelectedAppointment(null)}
          >
            <section
              className="patient-appointment-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="patient-appointment-modal-title"
              onClick={(event) => event.stopPropagation()}
            >
              <header className="patient-appointment-modal-header">
                <div>
                  <span>Appointment details</span>
                  <h2 id="patient-appointment-modal-title">Token #{selectedAppointment.tokenNumber}</h2>
                </div>
                <button
                  type="button"
                  className="patient-appointment-modal-close"
                  onClick={() => setSelectedAppointment(null)}
                  aria-label="Close appointment details"
                >
                  <X size={21} />
                </button>
              </header>

              <div className="appointment-details-grid">
                <div className="appointment-detail">
                  <span><Stethoscope size={16} /> Department</span>
                  <strong>{selectedAppointment.department}</strong>
                </div>
                <div className="appointment-detail">
                  <span><User size={16} /> Doctor</span>
                  <strong>{selectedAppointment.doctorName}</strong>
                </div>
                <div className="appointment-detail">
                  <span><CalendarDays size={16} /> Appointment Date</span>
                  <strong>{formatDate(selectedAppointment.appointmentDate)}</strong>
                </div>
                <div className="appointment-detail">
                  <span><Clock size={16} /> Appointment Time</span>
                  <strong>{formatTime(selectedAppointment.appointmentTime)}</strong>
                </div>
                <div className="appointment-detail">
                  <span><CheckCircle size={16} /> Status</span>
                  <strong>{formatStatus(selectedAppointment.status)}</strong>
                </div>
                <div className="appointment-detail appointment-reason">
                  <span><Ticket size={16} /> Reason for Visit</span>
                  <strong>{selectedAppointment.reason || "—"}</strong>
                </div>
              </div>
            </section>
          </div>
        )}

      </main>
    </div>
  );
}

export default MyAppointments;