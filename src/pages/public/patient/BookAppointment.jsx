import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  HeartPulse,
  CalendarDays,
  ArrowLeft,
  LogOut,
  User
} from "lucide-react";

import API from "../../../services/api";
import "./BookAppointment.css";

function BookAppointment() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    department: "",
    doctorName: "",
    appointmentDate: "",
    reason: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const bookedAppointment = null;

  const today = new Date().toLocaleDateString("en-CA");

  const departments = {
    Cardiology: ["Dr. Arun Kumar", "Dr. Priya"],
    Dermatology: ["Dr. Meena", "Dr. Karthik"],
    Neurology: ["Dr. Rajesh", "Dr. Divya"],
    Orthopedics: ["Dr. Suresh", "Dr. Nisha"],
    Pediatrics: ["Dr. Anitha", "Dr. Kumar"],
    General: ["Dr. Ravi", "Dr. Lakshmi"]
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,

      // Reset doctor when department changes
      ...(name === "department" ? { doctorName: "" } : {})
    }));

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  setError("");

  const token = sessionStorage.getItem("token");

  if (!token) {
    navigate("/login");
    return;
  }

  try {
    setLoading(true);

    await API.post(
      "/patient/book-appointment",
      formData
    );

    // Appointment is saved. Go to My Appointments.
    navigate("/patient/appointments");

  } catch (err) {
    setError(
      err.response?.data?.message ||
      "Something went wrong. Please try again."
    );
  } finally {
    setLoading(false);
  }
};

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="booking-layout">

      {/* Sidebar */}
      <aside className="booking-sidebar">

        <div className="booking-logo">
          <HeartPulse size={30} />
          <h2>QueueLess</h2>
        </div>

        <nav className="booking-nav">
          <Link to="/patient/dashboard">
            <User size={19} />
            Dashboard
          </Link>

          <Link to="/patient/appointments">
            <CalendarDays size={19} />
            My Appointments
          </Link>

          <Link
            to="/patient/book-appointment"
            className="active"
          >
            <CalendarDays size={19} />
            Book Appointment
          </Link>
        </nav>

        <button
          className="booking-logout"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          Logout
        </button>

      </aside>

      {/* Main content */}
      <main className="booking-main">

        <div className="booking-header">
          <div>
            <Link
              to="/patient/dashboard"
              className="back-link"
            >
              <ArrowLeft size={17} />
              Back to Dashboard
            </Link>

            <h1>Book an Appointment</h1>

            <p>
              Choose your department, doctor and preferred date.
            </p>
          </div>
        </div>

        <div className="booking-card">

          <div className="booking-card-heading">
            <div className="booking-icon">
              <CalendarDays size={25} />
            </div>

            <div>
              <h2>Appointment Details</h2>
              <p>Enter your details to book a hospital visit.</p>
            </div>
          </div>

          {error && (
            <div className="booking-error">
              {error}
            </div>
          )}

          {success && (
            <div className="booking-success">
                {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            {/* Department */}
            <div className="booking-field">
              <label htmlFor="department">
                Select Department *
              </label>

              <select
                id="department"
                name="department"
                value={formData.department}
                onChange={handleChange}
                required
              >
                <option value="">Choose a department</option>

                {Object.keys(departments).map((department) => (
                  <option key={department} value={department}>
                    {department}
                  </option>
                ))}
              </select>
            </div>

            {/* Doctor */}
            <div className="booking-field">
              <label htmlFor="doctorName">
                Select Doctor *
              </label>

              <select
                id="doctorName"
                name="doctorName"
                value={formData.doctorName}
                onChange={handleChange}
                disabled={!formData.department}
                required
              >
                <option value="">Choose a doctor</option>

                {formData.department &&
                  departments[formData.department].map((doctor) => (
                    <option key={doctor} value={doctor}>
                      {doctor}
                    </option>
                  ))}
              </select>
            </div>

            {/* Date */}
            <div className="booking-field">
              <label htmlFor="appointmentDate">
                Appointment Date *
              </label>

              <input
                id="appointmentDate"
                type="date"
                name="appointmentDate"
                value={formData.appointmentDate}
                onChange={handleChange}
                min={today}
                required
              />
            </div>

            {/* Reason */}
            <div className="booking-field">
              <label htmlFor="reason">
                Reason for Visit *
              </label>

              <textarea
                id="reason"
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                placeholder="Briefly describe why you need an appointment..."
                rows="4"
                maxLength="500"
                required
              />
            </div>

            <button
              type="submit"
              className="booking-submit"
              disabled={loading}
            >
              {loading ? "Booking..." : "Confirm Appointment"}
            </button>

                    </form>

          {/* Appointment Confirmation */}
          {bookedAppointment && (
            <div className="appointment-confirmation">

              <div className="confirmation-icon">
                <HeartPulse size={30} />
              </div>

              <h2>Appointment Confirmed!</h2>

              <p className="confirmation-message">
                Your appointment has been successfully booked.
              </p>

              <div className="token-display">
                <span>Your Token Number</span>
                <h1>{bookedAppointment.tokenNumber}</h1>
              </div>

              <div className="confirmation-details">

                <div>
                  <span>Department</span>
                  <strong>{bookedAppointment.department}</strong>
                </div>

                <div>
                  <span>Doctor</span>
                  <strong>{bookedAppointment.doctorName}</strong>
                </div>

                <div>
                  <span>Appointment Date</span>
                  <strong>
                    {new Date(
                      bookedAppointment.appointmentDate
                    ).toLocaleDateString("en-IN")}
                  </strong>
                </div>

                <div>
                  <span>Appointment Status</span>
                  <strong className="status-waiting">
                    {bookedAppointment.status === "waiting"
                      ? "Waiting"
                      : bookedAppointment.status}
                  </strong>
                </div>

              </div>

              <Link
                to="/patient/dashboard"
                className="confirmation-dashboard-btn"
              >
                Back to Dashboard
              </Link>

            </div>
          )}

        </div>

      </main>
    </div>
  );
}

export default BookAppointment;