import { useEffect, useState } from "react";

import {
  Search,
  CalendarDays,
  Eye,
  XCircle,
  ClipboardList,
  CheckCircle,
  Clock,
  Ban,
  X,
  Save
} from "lucide-react";

import API from "../../../services/api";
import AdminSidebar from "./AdminSidebar";
import "./AdminDashboard.css";
import "./ManageAppointments.css";

function ManageAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [appointmentTimes, setAppointmentTimes] = useState({});

  const [search, setSearch] = useState("");
  const [date, setDate] = useState("");
  const [status, setStatus] = useState("all");

  const [selectedAppointment, setSelectedAppointment] =
    useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  // Fetch appointments from backend
  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        "/admin/appointments",
        {
          params: {
            search,
            date,
            status
          }
        }
      );

      setAppointments(response.data.appointments);
      setAppointmentTimes((currentTimes) => ({
        ...currentTimes,
        ...Object.fromEntries(
          response.data.appointments.map((appointment) => [
            appointment._id,
            currentTimes[appointment._id] ?? appointment.appointmentTime ?? ""
          ])
        )
      }));

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load appointments"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleTimeChange = (id, value) => {
    setAppointmentTimes((currentTimes) => ({
      ...currentTimes,
      [id]: value
    }));
  };

  const handleSaveTime = async (appointment) => {
    const appointmentTime = appointmentTimes[appointment._id];

    if (!appointmentTime) return;

    try {
      setError("");
      setActionMessage("");

      const response = await API.patch(
        `/admin/appointments/${appointment._id}/time`,
        { appointmentTime }
      );

      setAppointments((currentAppointments) =>
        currentAppointments.map((item) =>
          item._id === appointment._id
            ? { ...item, appointmentTime: response.data.appointment.appointmentTime }
            : item
        )
      );
      setActionMessage(response.data.message);

      if (selectedAppointment?._id === appointment._id) {
        setSelectedAppointment({
          ...selectedAppointment,
          appointmentTime: response.data.appointment.appointmentTime
        });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update appointment time"
      );
    }
  };

  // Fetch whenever a filter changes
  useEffect(() => {
    fetchAppointments();
  }, [search, date, status]);

  // View appointment details
  const handleViewDetails = async (id) => {
    try {
      const response = await API.get(
        `/admin/appointments/${id}`
      );

      setSelectedAppointment(response.data.appointment);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load appointment details"
      );
    }
  };

  // Cancel appointment
  const handleCancel = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) return;

    try {
      setActionMessage("");

      const response = await API.patch(
        `/admin/appointments/${id}/cancel`
      );

      setActionMessage(response.data.message);

      // Update appointment list
      await fetchAppointments();

      // Update details popup if it is open
      if (
        selectedAppointment &&
        selectedAppointment._id === id
      ) {
        setSelectedAppointment({
          ...selectedAppointment,
          status: "cancelled"
        });
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to cancel appointment"
      );
    }
  };

  // Mark appointment as completed
  const handleComplete = async (id) => {
    try {
      setActionMessage("");
      setError("");

      const response = await API.patch(
        `/admin/appointments/${id}/complete`
      );

      setActionMessage(response.data.message);
      await fetchAppointments();

      if (selectedAppointment?._id === id) {
        setSelectedAppointment({
          ...selectedAppointment,
          status: "completed"
        });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to complete appointment"
      );
    }
  };

  // Calculate appointment counts
  const totalAppointments = appointments.length;

  const confirmedAppointments = appointments.filter(
    (item) => item.status === "completed"
  ).length;

  const pendingAppointments = appointments.filter(
    (item) => item.status === "waiting"
  ).length;

  const cancelledAppointments = appointments.filter(
    (item) => item.status === "cancelled"
  ).length;

  // Format date
  const formatDate = (value) => {
    return new Date(value).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  // Format time
  const formatTime = (value) => {
    return new Date(value).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <div className="admin-dashboard">
      <AdminSidebar active="appointments" />
      <main className="admin-main">
        <div className="appointments-page">

      {/* Page heading */}
      <div className="appointments-heading">
        <div>
          <h1>Manage Appointments</h1>
          <p>
            View, search and manage patient appointments.
          </p>
        </div>
      </div>

      {/* Success message */}
      {actionMessage && (
        <div className="appointment-success">
          {actionMessage}
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="appointment-error">
          {error}
        </div>
      )}

      {/* Summary cards */}
      <div className="appointment-stats">

        <div className="appointment-stat-card">
          <div className="stat-icon blue">
            <ClipboardList />
          </div>
          <div>
            <h3>{totalAppointments}</h3>
            <p>Total Appointments</p>
          </div>
        </div>

        <div className="appointment-stat-card">
          <div className="stat-icon green">
            <CheckCircle />
          </div>
          <div>
            <h3>{confirmedAppointments}</h3>
            <p>Completed</p>
          </div>
        </div>

        <div className="appointment-stat-card">
          <div className="stat-icon orange">
            <Clock />
          </div>
          <div>
            <h3>{pendingAppointments}</h3>
            <p>Waiting</p>
          </div>
        </div>

        <div className="appointment-stat-card">
          <div className="stat-icon red">
            <Ban />
          </div>
          <div>
            <h3>{cancelledAppointments}</h3>
            <p>Cancelled</p>
          </div>
        </div>

      </div>

      {/* Search and filters */}
      <div className="appointment-filters">

        <div className="appointment-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search patient name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="appointment-date-filter">
          <CalendarDays size={19} />

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">All Statuses</option>
          <option value="completed">Completed</option>
          <option value="waiting">Waiting</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <button
          className="clear-filters-btn"
          onClick={() => {
            setSearch("");
            setDate("");
            setStatus("all");
          }}
        >
          Clear Filters
        </button>

      </div>

      {/* Appointments table */}
      <div className="appointments-table-container">

        <div className="table-heading">
          <h2>All Appointments</h2>
          <span>{appointments.length} records</span>
        </div>

        {loading ? (
          <div className="appointments-message">
            Loading appointments...
          </div>
        ) : appointments.length === 0 ? (
          <div className="appointments-message">
            No appointments found.
          </div>
        ) : (

          <div className="table-scroll">

            <table className="appointments-table">

              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Department</th>
                  <th>Appointment Date</th>
                  <th>Time</th>
                  <th>Token</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {appointments.map((appointment) => (

                  <tr key={appointment._id}>

                    <td>
                      <div className="patient-name">
                        {appointment.patient?.name || "Unknown"}
                      </div>
                      <div className="patient-email">
                        {appointment.patient?.email || "N/A"}
                      </div>
                    </td>

                    <td>{appointment.department}</td>

                    <td>
                      {formatDate(appointment.appointmentDate)}
                    </td>

                    <td>
                      <input
                        className="appointment-time-input"
                        type="time"
                        aria-label={`Set time for ${appointment.patient?.name || "appointment"}`}
                        value={appointmentTimes[appointment._id] ?? appointment.appointmentTime ?? ""}
                        onChange={(event) =>
                          handleTimeChange(appointment._id, event.target.value)
                        }
                      />
                    </td>

                    <td>
                      {appointment.tokenNumber ?? "—"}
                    </td>

                    <td>
                      <span
                        className={`appointment-status ${appointment.status}`}
                      >
                        {appointment.status}
                      </span>
                    </td>

                    <td>
                      <div className="appointment-actions">

                        <button
                          className="save-time-btn"
                          title="Save appointment time"
                          aria-label="Save appointment time"
                          disabled={
                            !appointmentTimes[appointment._id] ||
                            appointmentTimes[appointment._id] === (appointment.appointmentTime || "")
                          }
                          onClick={() => handleSaveTime(appointment)}
                        >
                          <Save size={17} />
                        </button>

                        <button
                          className="view-btn"
                          title="View details"
                          onClick={() =>
                            handleViewDetails(appointment._id)
                          }
                        >
                          <Eye size={17} />
                        </button>

                        {appointment.status !== "cancelled" &&
                          appointment.status !== "completed" && (
                            <button
                              className="cancel-btn"
                              title="Cancel appointment"
                              onClick={() =>
                                handleCancel(appointment._id)
                              }
                            >
                              <XCircle size={17} />
                            </button>
                          )}

                      </div>
                    </td>

                  </tr>

                ))}
              </tbody>

            </table>

          </div>
        )}

      </div>

      {/* Appointment details popup */}
      {selectedAppointment && (

        <div
          className="appointment-modal-overlay"
          onClick={() => setSelectedAppointment(null)}
        >

          <div
            className="appointment-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="modal-heading">
              <h2>Appointment Details</h2>

              <button
                onClick={() => setSelectedAppointment(null)}
                className="modal-close-btn"
              >
                <X />
              </button>
            </div>

            <div className="appointment-details">

              <div>
                <label>Patient Name</label>
                <p>
                  {selectedAppointment.patient?.name || "Unknown"}
                </p>
              </div>

              <div>
                <label>Email Address</label>
                <p>
                  {selectedAppointment.patient?.email || "N/A"}
                </p>
              </div>

              <div>
                <label>Phone Number</label>
                <p>
                  {selectedAppointment.patient?.phone || "N/A"}
                </p>
              </div>

              <div>
                <label>Department</label>
                <p>{selectedAppointment.department}</p>
              </div>

              <div>
                <label>Appointment Date</label>
                <p>
                  {formatDate(selectedAppointment.appointmentDate)}
                </p>
              </div>

              <div>
                <label>Appointment Time</label>
                <p>
                  {selectedAppointment.appointmentTime || "Not assigned"}
                </p>
              </div>

              <div>
                <label>Token Number</label>
                <p>
                  {selectedAppointment.tokenNumber ?? "Not assigned"}
                </p>
              </div>

              <div>
                <label>Status</label>
                <p>
                  <span
                    className={`appointment-status ${selectedAppointment.status}`}
                  >
                    {selectedAppointment.status}
                  </span>
                </p>
              </div>

              <div className="appointment-reason">
                <label>Reason for Appointment</label>
                <p>{selectedAppointment.reason}</p>
              </div>

            </div>

            {selectedAppointment.status !== "cancelled" &&
              selectedAppointment.status !== "completed" && (

                <button
                  className="modal-complete-btn"
                  onClick={() => handleComplete(selectedAppointment._id)}
                >
                  <CheckCircle size={18} />
                  Complete Appointment
                </button>

              )}

          </div>

        </div>

      )}

        </div>
      </main>
    </div>
  );
}

export default ManageAppointments;