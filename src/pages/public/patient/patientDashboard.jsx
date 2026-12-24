import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  HeartPulse,
  CalendarCheck,
  CalendarClock,
  Ticket,
  Activity,
  PlusCircle,
  LogOut,
  User
} from "lucide-react";

import API from "../../../services/api";
import "./patientDashboard.css";

function PatientDashboard() {
  const navigate = useNavigate();

  const [user] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    const savedUser = sessionStorage.getItem("user");

    if (!token || !savedUser) {
      navigate("/login");
      return;
    }

    let loggedInUser;

    try {
      loggedInUser = JSON.parse(savedUser);
    } catch {
      sessionStorage.removeItem("user");
      sessionStorage.removeItem("token");
      navigate("/login");
      return;
    }

    if (loggedInUser.role !== "patient") {
      navigate("/login");
      return;
    }

    const fetchDashboard = async () => {
      try {
        const response = await API.get("/patient/dashboard");

        setDashboard(response.data);
      } catch (err) {
        if (
          err.response?.status === 401 ||
          err.response?.status === 403
        ) {
          sessionStorage.removeItem("token");
          sessionStorage.removeItem("user");
          navigate("/login");
        } else {
          setError(
            err.response?.data?.message ||
            "Unable to load dashboard"
          );
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [navigate]);

  // Logout function
  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    navigate("/login");
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        Loading your dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-loading">
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }

  const appointment = dashboard?.upcomingAppointment;

  const queueStatus =
    dashboard?.queueStatus === "in-progress"
      ? "In Progress"
      : dashboard?.queueStatus === "waiting"
      ? "Waiting"
      : "Not in Queue";

  return (
    <div className="patient-dashboard">

      {/* Sidebar */}
      <aside className="dashboard-sidebar">

        <Link to="/" className="dashboard-logo">
          <HeartPulse size={30} />
          QueueLess
        </Link>

        <nav className="dashboard-nav">

          <Link
            to="/patient/dashboard"
            className="active"
          >
            <Activity size={19} />
            Dashboard
          </Link>

          <Link to="/patient/appointments">
            <CalendarCheck size={19} />
            My Appointments
          </Link>

          <Link to="/patient/book-appointment">
            <PlusCircle size={18} />
            Book Appointment
          </Link>

        </nav>

      </aside>

      <button
        type="button"
        className="logout-btn"
        onClick={handleLogout}
      >
        <LogOut size={19} />
        Logout
      </button>

      {/* Main dashboard */}
      <main className="dashboard-main">

        {/* Header */}
        <header className="dashboard-header">

          <div>
            <h1>Patient Dashboard</h1>
            <p>Manage your appointments and queue.</p>
          </div>

          <div className="dashboard-profile">
            <User size={20} />
            <span>{user?.name}</span>
          </div>

        </header>

        {/* Welcome section */}
        <section className="welcome-section">

          <div>
            <h2>Welcome back, {user?.name}!</h2>

            <p>
              Here's an overview of your hospital visits.
            </p>
          </div>

          <HeartPulse size={55} />

        </section>

        {/* Dashboard statistics */}
        <section className="dashboard-stats">

          <div className="stat-card">
            <div className="stat-icon blue">
              <CalendarCheck size={24} />
            </div>

            <div>
              <p>Total Appointments</p>
              <h2>{dashboard?.totalAppointments ?? 0}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <CalendarClock size={24} />
            </div>

            <div>
              <p>Upcoming Appointment</p>

              <h2 className="stat-text">
                {appointment
                  ? new Date(
                      appointment.appointmentDate
                    ).toLocaleDateString()
                  : "None"}
              </h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon purple">
              <Ticket size={24} />
            </div>

            <div>
              <p>Current Token</p>

              <h2>
                {dashboard?.currentToken ?? "—"}
              </h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              <Activity size={24} />
            </div>

            <div>
              <p>Queue Status</p>
              <h2 className="stat-text">{queueStatus}</h2>
            </div>
          </div>

        </section>

        {/* Upcoming appointment */}
        <section className="appointment-section">

          <div className="section-heading">

            <div>
              <h2>Upcoming Appointment</h2>
              <p>Your next scheduled hospital visit.</p>
            </div>

            <Link to="/patient/appointments">
              View All
            </Link>

          </div>

          {appointment ? (

            <div className="appointment-card">

              <div className="appointment-info">

                <h3>{appointment.department}</h3>

                <p>
                  Doctor: {appointment.doctorName}
                </p>

                <p>
                  Date:{" "}
                  {new Date(
                    appointment.appointmentDate
                  ).toLocaleString()}
                </p>

              </div>

              <div className="appointment-token">
                <span>Token Number</span>

                <h2>#{appointment.tokenNumber}</h2>
              </div>

            </div>

          ) : (

            <div className="empty-appointment">

              <CalendarClock size={35} />

              <h3>No Upcoming Appointments</h3>

              <p>
                You haven't booked an appointment yet.
              </p>

              <Link to="/patient/book-appointment">
                Book Appointment
              </Link>

            </div>

          )}

        </section>

        {/* Quick booking */}
        <section className="quick-booking">

          <div>
            <h2>Need to visit a doctor?</h2>

            <p>
              Book your appointment and avoid long waiting queues.
            </p>
          </div>

          <Link to="/patient/book-appointment">
            <PlusCircle size={19} />
            Book Appointment
          </Link>

        </section>

      </main>
    </div>
  );
}

export default PatientDashboard;
