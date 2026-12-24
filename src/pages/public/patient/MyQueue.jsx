import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import {
  Clock,
  Users,
  Ticket,
  RefreshCw,
  ArrowLeft,
  CheckCircle,
  Activity
} from "lucide-react";

import API from "../../../services/api";
import "./MyQueue.css";

function MyQueue() {
  const [queue, setQueue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch patient's queue information
  useEffect(() => {
    let isMounted = true;

    const fetchMyQueue = async () => {
      try {
        const response = await API.get("/queue/my");

        if (isMounted) {
          setQueue(response.data.queue);
          setError("");
        }

      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
            "Unable to load queue details"
          );
        }

      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    // Check queue immediately
    fetchMyQueue();

    // Refresh queue every 15 seconds
    const interval = setInterval(fetchMyQueue, 15000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Loading screen
  if (loading) {
    return (
      <div className="queue-loading">
        <RefreshCw className="queue-spinner" size={30} />
        <p>Loading your queue...</p>
      </div>
    );
  }

  // Error screen
  if (error) {
    return (
      <div className="queue-page">
        <div className="queue-error-card">
          <Ticket size={45} />

          <h2>No Queue Information</h2>

          <p>{error}</p>

          <Link to="/patient/dashboard">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  // Status display
  const statusInfo = {
    waiting: {
      label: "Waiting",
      className: "waiting",
      message: "Please wait until your token is called."
    },

    serving: {
      label: "Serving",
      className: "serving",
      message: "It is your turn! Please proceed to the consultation room."
    },

    completed: {
      label: "Completed",
      className: "completed",
      message: "Your consultation queue is completed."
    },

    cancelled: {
      label: "Cancelled",
      className: "cancelled",
      message: "Your queue token has been cancelled."
    },

    skipped: {
      label: "Skipped",
      className: "skipped",
      message: "Your token was skipped. Please contact the hospital desk for help."
    }
  };

  const currentStatus = statusInfo[queue.status];

  return (
    <div className="my-queue-page">

      {/* Header */}
      <div className="queue-header">

        <div>
          <Link
            to="/patient/dashboard"
            className="queue-back-link"
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </Link>

          <h1>My Queue</h1>

          <p>
            Track your hospital queue in real time.
          </p>
        </div>

        <button
          className="queue-refresh-btn"
          onClick={() => window.location.reload()}
        >
          <RefreshCw size={17} />
          Refresh
        </button>

      </div>

      {/* Main Token Card */}
      <div className="queue-token-card">

        <div className="queue-token-top">
          <span>Your Token Number</span>

          <span className={`queue-status ${currentStatus.className}`}>
            {currentStatus.label}
          </span>
        </div>

        <div className="queue-token-number">
          {queue.tokenLabel}
        </div>

        <p className="queue-department">
          {queue.department}
        </p>

        <p className="queue-date">
          Queue Date: {queue.queueDate}
        </p>

      </div>

      {/* Queue Statistics */}
      <div className="queue-stats">

        <div className="queue-stat-card">
          <div className="queue-stat-icon blue">
            <Ticket size={22} />
          </div>

          <p>Currently Serving</p>

          <h2>
            {queue.currentServingToken || "Not started"}
          </h2>
        </div>

        <div className="queue-stat-card">
          <div className="queue-stat-icon purple">
            <Users size={22} />
          </div>

          <p>Patients Ahead</p>

          <h2>{queue.patientsAhead}</h2>
        </div>

        <div className="queue-stat-card">
          <div className="queue-stat-icon orange">
            <Clock size={22} />
          </div>

          <p>Estimated Waiting Time</p>

          <h2>
            {queue.estimatedWaitingMinutes} min
          </h2>
        </div>

      </div>

      {/* Queue Progress */}
      <div className="queue-progress-card">

        <div className="queue-section-heading">
          <div>
            <h2>Queue Progress</h2>
            <p>Follow your appointment status.</p>
          </div>

          <Activity size={25} />
        </div>

        <div className="queue-progress-steps">

          <div className={`queue-step ${
            ["waiting", "serving", "completed"].includes(queue.status)
              ? "active"
              : ""
          }`}>
            <div className="queue-step-circle">
              <CheckCircle size={18} />
            </div>

            <span>Token Assigned</span>
          </div>

          <div className={`queue-step ${
            ["serving", "completed"].includes(queue.status)
              ? "active"
              : ""
          }`}>
            <div className="queue-step-circle">
              <Users size={18} />
            </div>

            <span>Serving</span>
          </div>

          <div className={`queue-step ${
            queue.status === "completed" ? "active" : ""
          }`}>
            <div className="queue-step-circle">
              <CheckCircle size={18} />
            </div>

            <span>Completed</span>
          </div>

        </div>

        <div className={`queue-message ${currentStatus.className}`}>
          {currentStatus.message}
        </div>

      </div>

      {/* Footer information */}
      <div className="queue-footer-info">
        <Clock size={18} />

        <p>
          Queue details refresh automatically every 15 seconds.
        </p>
      </div>

    </div>
  );
}

export default MyQueue;