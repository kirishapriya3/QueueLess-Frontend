import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import {
  Users,
  CalendarDays,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw
} from "lucide-react";

import API from "../../../services/api";
import "./AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalPatients: 0,
    todayAppointments: 0,
    waitingPatients: 0,
    completedAppointments: 0,
    cancelledAppointments: 0
  });

  const [dailyStats, setDailyStats] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch dashboard data
  const fetchDashboard = useCallback(async () => {
    try {
      setError("");

      const response = await API.get("/admin/dashboard");

      setStats(response.data.stats);
      setDailyStats(response.data.dailyStats);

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
        "Unable to load dashboard"
      );

    } finally {
      setLoading(false);
    }
  }, [navigate]);

  const handleRefresh = () => {
    setLoading(true);
    fetchDashboard();
  };

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    let user;
    try {
      user = JSON.parse(sessionStorage.getItem("user") || "null");
    } catch {
      user = null;
    }

    if (!token || !user || user.role !== "admin") {
      navigate("/login");
      return;
    }

    const timeoutId = window.setTimeout(() => {
      void fetchDashboard();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [fetchDashboard, navigate]);

  // Format date for chart
  const formatDate = (date) => {
    return new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short"
      }
    );
  };

  const cards = [
    {
      title: "Total Patients",
      value: stats.totalPatients,
      icon: Users,
      color: "blue"
    },
    {
      title: "Today's Appointments",
      value: stats.todayAppointments,
      icon: CalendarDays,
      color: "purple"
    },
    {
      title: "Waiting Patients",
      value: stats.waitingPatients,
      icon: Clock,
      color: "orange"
    },
    {
      title: "Completed",
      value: stats.completedAppointments,
      icon: CheckCircle,
      color: "green"
    },
    {
      title: "Cancelled",
      value: stats.cancelledAppointments,
      icon: XCircle,
      color: "red"
    }
  ];

  return (
    <div className="admin-dashboard">

      {/* Sidebar */}
      <AdminSidebar active="dashboard" />

      {/* Main Content */}
      <main className="admin-main">

        {/* Header */}
        <header className="admin-header">

          <div>
            <h1>Admin Dashboard</h1>
            <p>Welcome back! Here's your hospital overview.</p>
          </div>

          <button
            className="refresh-btn"
            onClick={handleRefresh}
            disabled={loading}
          >
            <RefreshCw size={17} className={loading ? "refresh-spinning" : ""} />
            {loading ? "Updating..." : "Refresh"}
          </button>

        </header>

        {error && (
          <div className="dashboard-error">
            {error}
          </div>
        )}

        {/* Statistics Cards */}
        <section className="stats-grid">

          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <div className="stats-card" key={card.title}>

                <div className={`stats-icon ${card.color}`}>
                  <Icon size={24} />
                </div>

                <div>
                  <p>{card.title}</p>
                  <h2>{loading ? "—" : card.value}</h2>
                </div>

              </div>
            );
          })}

        </section>

        {/* Daily Appointment Statistics */}
        <section className="chart-section">

          <div className="chart-header">
            <div>
              <h2>Daily Appointment Statistics</h2>
              <p>Appointment overview for the last 7 days</p>
            </div>
          </div>

          {loading && dailyStats.length === 0 ? (
            <p className="empty-chart">Loading appointment statistics...</p>
          ) : dailyStats.length === 0 ? (
            <p className="empty-chart">
              No appointment statistics available.
            </p>
          ) : (
            <div className="daily-chart">

              {dailyStats.map((day) => {
                const maxValue = Math.max(
                  1,
                  ...dailyStats.map((item) => item.total)
                );

                const height = (day.total / maxValue) * 100;

                return (
                  <div
                    className="chart-column"
                    key={day.date}
                  >

                    <div className="bar-area">

                      <span className="bar-value">
                        {day.total}
                      </span>

                      <div
                        className="bar"
                        style={{
                          height: `${Math.max(height, 3)}%`
                        }}
                      />

                    </div>

                    <span className="bar-date">
                      {formatDate(day.date)}
                    </span>

                  </div>
                );
              })}

            </div>
          )}

        </section>

        {/* Appointment Status Summary */}
        <section className="status-section">

          <h2>Today's Appointment Summary</h2>

          <div className="status-grid">

            <div className="status-item">
              <span className="status-dot waiting-dot"></span>
              <span>Waiting</span>
              <strong>{loading ? "—" : stats.waitingPatients}</strong>
            </div>

            <div className="status-item">
              <span className="status-dot completed-dot"></span>
              <span>Completed</span>
              <strong>{loading ? "—" : stats.completedAppointments}</strong>
            </div>

            <div className="status-item">
              <span className="status-dot cancelled-dot"></span>
              <span>Cancelled</span>
              <strong>{loading ? "—" : stats.cancelledAppointments}</strong>
            </div>

          </div>

        </section>

      </main>

    </div>
  );
}

export default AdminDashboard;